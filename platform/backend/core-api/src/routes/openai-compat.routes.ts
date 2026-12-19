// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

/**
 * OpenAI-compatible surface (CP-M1) so Open WebUI and other OpenAI clients can
 * use Ultra AI as a model provider. Models are routed by the Ultra-AI model
 * policy (selectModel in agent-os-service).
 *
 * Auth: if env ULTRA_AI_API_KEY is set, every request must send
 * `Authorization: Bearer <key>` (401 otherwise). If unset, requests are
 * allowed (local development only).
 */
import path from 'node:path';
import { Readable } from 'node:stream';

import type { FastifyInstance, FastifyReply } from 'fastify';

import { selectModel } from '../services/agent-os/agent-os-service';
import {
  ModelPolicyStore,
  type ZooCandidate,
} from '../services/models/model-policy-store';
import {
  AUTO_MODEL,
  MAX_TOKENS_CAP,
  MODEL_PREFIX,
  authorized,
  errorBody,
  validateChatBody,
} from '../services/openai-compat/helpers';

export interface OpenAiCompatOptions {
  repoRoot: string;
  dataDir: string;
  /** Injectable fetch used for the Ollama call (tests). */
  fetchImpl?: typeof fetch;
  /** Injectable Ollama tag lookup passed to ModelPolicyStore (tests). */
  listOllamaTags?: () => Promise<string[]>;
}

interface Resolved {
  entry: ZooCandidate;
  family: string;
  reason: string;
}

export async function openAiCompatRoutes(
  app: FastifyInstance,
  opts: OpenAiCompatOptions
) {
  const store = new ModelPolicyStore(
    path.join(opts.repoRoot, 'brain-stack', 'models', 'model-zoo.yaml'),
    path.join(opts.dataDir, 'model-policy.json'),
    opts.listOllamaTags
  );
  const doFetch = opts.fetchImpl ?? fetch;

  const fail = (
    reply: FastifyReply,
    status: number,
    type: string,
    message: string
  ) => reply.code(status).send(errorBody(message, type));

  app.addHook('onRequest', async (req, reply) => {
    if (!authorized(req.headers.authorization, process.env.ULTRA_AI_API_KEY)) {
      return fail(
        reply,
        401,
        'invalid_api_key',
        'Missing or invalid API key (Authorization: Bearer <key>)'
      );
    }
  });

  app.get('/v1/models', async () => {
    await store.refreshInstalled();
    const entries = store.entries();
    const created = Math.floor(Date.now() / 1000);
    const ids = [AUTO_MODEL];
    for (const f of new Set(entries.map((e) => e.family)))
      ids.push(`${MODEL_PREFIX}${f}`);
    for (const e of entries) if (e.available) ids.push(e.id);
    return {
      object: 'list',
      data: [...new Set(ids)].map((id) => ({
        id,
        object: 'model',
        created,
        owned_by: 'ultra-ai',
      })),
    };
  });

  app.post('/v1/chat/completions', async (req, reply) => {
    const v = validateChatBody(req.body);
    if (!v.ok) return fail(reply, 400, 'invalid_request_error', v.error);
    const body = v.body;

    await store.refreshInstalled();
    const entries = store.entries();
    const policy = store.getPolicy();

    let resolved: Resolved;
    if (body.model === AUTO_MODEL || body.model.startsWith(MODEL_PREFIX)) {
      const family =
        body.model === AUTO_MODEL
          ? policy.defaultFamily
          : body.model.slice(MODEL_PREFIX.length);
      if (
        body.model !== AUTO_MODEL &&
        !entries.some((e) => e.family === family)
      ) {
        return fail(
          reply,
          404,
          'model_not_found',
          `Unknown model '${body.model}'`
        );
      }
      const sel = selectModel(entries, policy, { family });
      const entry = entries.find((e) => e.id === sel.model);
      if (!entry) {
        return fail(
          reply,
          503,
          'no_eligible_model',
          `No eligible model for family '${family}'`
        );
      }
      resolved = { entry, family, reason: sel.reason };
    } else {
      const entry = entries.find((e) => e.id === body.model);
      if (!entry) {
        return fail(
          reply,
          404,
          'model_not_found',
          `Unknown model '${body.model}'`
        );
      }
      if (!entry.available) {
        return fail(
          reply,
          503,
          'no_eligible_model',
          entry.requiresEnv && !process.env[entry.requiresEnv]
            ? `Model '${entry.id}' needs the ${entry.requiresEnv} environment variable`
            : `Model '${entry.id}' is not available on this host`
        );
      }
      resolved = { entry, family: entry.family, reason: 'explicit' };
    }

    const { entry } = resolved;
    if (
      entry.tier !== 'local' ||
      entry.runtime !== 'ollama' ||
      !entry.ollamaTag
    ) {
      return fail(
        reply,
        503,
        'no_eligible_model',
        entry.requiresEnv
          ? `Model '${entry.id}' needs the ${entry.requiresEnv} environment variable`
          : `Model '${entry.id}' has no runnable backend on this host`
      );
    }

    const route = `${resolved.family}/${entry.id}/${resolved.reason}`;
    const upstream: Record<string, unknown> = {
      model: entry.ollamaTag,
      messages: body.messages,
      stream: body.stream === true,
    };
    if (body.temperature !== undefined) upstream.temperature = body.temperature;
    if (body.max_tokens !== undefined)
      upstream.max_tokens = Math.min(body.max_tokens, MAX_TOKENS_CAP);

    const base = process.env.OLLAMA_URL ?? 'http://127.0.0.1:11434';
    let res: Response;
    try {
      res = await doFetch(`${base}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(upstream),
      });
    } catch (err) {
      return fail(
        reply,
        502,
        'upstream_error',
        `Ollama unreachable: ${err instanceof Error ? err.message : 'error'}`
      );
    }
    reply.header('x-ultra-ai-route', route);

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return fail(
        reply,
        res.status >= 500 ? 502 : res.status,
        'upstream_error',
        `Ollama returned ${res.status}: ${text.slice(0, 300)}`
      );
    }

    if (body.stream === true && res.body) {
      reply
        .code(200)
        .header('content-type', 'text/event-stream')
        .header('cache-control', 'no-cache');
      return reply.send(
        Readable.fromWeb(res.body as Parameters<typeof Readable.fromWeb>[0])
      );
    }

    const json = (await res.json()) as Record<string, unknown>;
    return reply.send({
      ...json,
      ultra_ai: {
        route,
        family: resolved.family,
        model: entry.id,
        reason: resolved.reason,
      },
    });
  });
}
