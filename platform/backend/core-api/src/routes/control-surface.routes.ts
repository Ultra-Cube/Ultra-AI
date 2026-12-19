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
 * Dashboard control-surface routes (CP-B1 / Workstream B).
 *
 *   GET  /engines/matrix            capability matrix + live state
 *   POST /engines/:id/restart       stop then start (same RPC chain as start/stop)
 *   GET  /skills                    aggregated skills (?q=&source=&status=)
 *   GET  /skills/*                  one skill by id (ids contain ':' and '/')
 *   PUT  /skills/*                  edit metadata overrides
 *   POST /skills/reload             rescan disk
 *   GET/PUT /models/policy          routing policy
 *   GET  /models/entries            registry entries merged with overrides
 *   PUT  /models/entries/*          edit one entry
 */
import path from 'node:path';

import type { FastifyInstance } from 'fastify';

import {
  buildMatrix,
  summarize,
  type LiveEngine,
} from '../services/engines/engine-matrix';
import { ModelPolicyStore } from '../services/models/model-policy-store';
import { SkillsService } from '../services/skills/skills-service';

export interface ControlSurfaceOptions {
  repoRoot: string;
  dataDir: string;
  /** Test hook: replaces the Ollama /api/tags lookup. */
  listOllamaTags?: () => Promise<string[]>;
}

export async function controlSurfaceRoutes(
  app: FastifyInstance,
  opts: ControlSurfaceOptions
) {
  const skills = new SkillsService(
    opts.repoRoot,
    path.join(opts.dataDir, 'skills-overrides.json')
  );
  const models = new ModelPolicyStore(
    path.join(opts.repoRoot, 'brain-stack', 'models', 'model-zoo.yaml'),
    path.join(opts.dataDir, 'model-policy.json'),
    opts.listOllamaTags
  );

  const splat = (request: { params: unknown }) =>
    decodeURIComponent((request.params as { '*': string })['*'] ?? '');

  // ---- engines ----------------------------------------------------------
  app.get('/engines/matrix', async () => {
    const res = await app.inject({ method: 'GET', url: '/engines' });
    const body = res.json() as {
      connected?: boolean;
      bridge?: string;
      engines?: LiveEngine[];
    };
    const rows = buildMatrix(body.engines ?? []);
    return {
      connected: Boolean(body.connected),
      bridge: body.bridge ?? 'unknown',
      summary: summarize(rows),
      engines: rows,
    };
  });

  app.post<{ Params: { id: string } }>(
    '/engines/:id/restart',
    async (request, reply) => {
      const id = encodeURIComponent(request.params.id);
      const stop = await app.inject({
        method: 'POST',
        url: `/engines/${id}/stop`,
      });
      if (stop.statusCode >= 400 && stop.statusCode !== 409) {
        return reply
          .code(stop.statusCode)
          .send({ error: 'stop failed', detail: stop.json() });
      }
      const start = await app.inject({
        method: 'POST',
        url: `/engines/${id}/start`,
      });
      return reply
        .code(start.statusCode)
        .send({ stopped: stop.statusCode < 400, start: start.json() });
    }
  );

  // ---- skills -----------------------------------------------------------
  app.get('/skills', async (request) => {
    const q = request.query as { q?: string; source?: string; status?: string };
    const list = skills.list(q);
    return {
      counts: skills.counts(),
      total: list.length,
      skills: list.slice(0, 500),
    };
  });

  app.post('/skills/reload', async () => ({
    reloaded: true,
    ...skills.reload(),
  }));

  app.get('/skills/*', async (request, reply) => {
    const skill = skills.get(splat(request));
    return skill ? { skill } : reply.code(404).send({ error: 'unknown skill' });
  });

  app.put('/skills/*', async (request, reply) => {
    const result = skills.update(splat(request), request.body);
    if (result.error)
      return reply
        .code(result.error === 'unknown skill' ? 404 : 400)
        .send({ error: result.error });
    return { skill: result.record };
  });

  // ---- models -----------------------------------------------------------
  app.get('/models/policy', async () => ({ policy: models.getPolicy() }));

  app.put('/models/policy', async (request, reply) => {
    const result = models.setPolicy(request.body);
    return result.error
      ? reply.code(400).send({ error: result.error })
      : { policy: result.policy };
  });

  app.get('/models/entries', async (request) => {
    await models.refreshInstalled();
    const q = request.query as { family?: string };
    const entries = models
      .entries()
      .filter((e) => !q.family || e.family === q.family);
    return { total: entries.length, entries };
  });

  app.put('/models/entries/*', async (request, reply) => {
    await models.refreshInstalled();
    const result = models.updateEntry(splat(request), request.body);
    if (result.error)
      return reply
        .code(result.error === 'unknown model entry' ? 404 : 400)
        .send({ error: result.error });
    return { entry: result.entry };
  });
}
