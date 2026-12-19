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
 * Read-only OmniRoute bridge (B5.4): lets n8n and the dashboard see OmniRoute's
 * health and model list without holding the OmniRoute API key themselves.
 * The key is read server-side from OMNIROUTE_API_KEY or from
 * control/config/docker/omniroute/.env (gitignored). No completions are proxied.
 *
 *   GET /omniroute/health   -> { up, status, url }
 *   GET /omniroute/models   -> { up, count, models: [{ id, owned_by }] }
 */
import fs from 'node:fs';
import path from 'node:path';

import type { FastifyPluginAsync } from 'fastify';

export interface OmniRouteRoutesOptions {
  repoRoot: string;
  /** Base URL without /v1, default http://127.0.0.1:20128 */
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export function readOmniRouteKey(repoRoot: string): string | null {
  if (process.env.OMNIROUTE_API_KEY) return process.env.OMNIROUTE_API_KEY;
  try {
    const raw = fs.readFileSync(
      path.join(repoRoot, 'control/config/docker/omniroute/.env'),
      'utf8'
    );
    const m = raw.match(/^\s*OMNIROUTE_API_KEY\s*=\s*"?([^"\r\n]+)"?\s*$/m);
    return m ? m[1].trim() : null;
  } catch {
    return null;
  }
}

export const omniRouteRoutes: FastifyPluginAsync<
  OmniRouteRoutesOptions
> = async (app, opts) => {
  const base = (
    opts.baseUrl ||
    process.env.OMNIROUTE_URL ||
    'http://127.0.0.1:20128'
  ).replace(/\/+$/, '');
  const doFetch = opts.fetchImpl || fetch;
  const timeoutMs = opts.timeoutMs ?? 5000;

  const get = async (p: string, key?: string | null) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await doFetch(`${base}${p}`, {
        headers: key ? { authorization: `Bearer ${key}` } : {},
        signal: ctrl.signal,
      });
    } finally {
      clearTimeout(t);
    }
  };

  app.get('/omniroute/health', async () => {
    try {
      const r = await get('/api/health');
      return { up: r.ok, status: r.status, url: base };
    } catch {
      return { up: false, status: 0, url: base };
    }
  });

  app.get('/omniroute/models', async (_req, reply) => {
    const key = readOmniRouteKey(opts.repoRoot);
    if (!key)
      return reply
        .code(503)
        .send({ up: false, error: 'OMNIROUTE_API_KEY not configured' });
    try {
      const r = await get('/v1/models', key);
      if (!r.ok) return reply.code(502).send({ up: false, status: r.status });
      const body = (await r.json()) as {
        data?: Array<{ id?: string; owned_by?: string }>;
      };
      const models = (body.data ?? [])
        .filter((m) => typeof m.id === 'string')
        .map((m) => ({ id: m.id as string, owned_by: m.owned_by ?? null }));
      return { up: true, count: models.length, models };
    } catch {
      return reply.code(502).send({ up: false, status: 0 });
    }
  });
};
