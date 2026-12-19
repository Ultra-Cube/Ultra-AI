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
 */

import { explainRoute, getCapabilities, resolveRoute } from '@ultra-ai/core';
import type { FastifyInstance } from 'fastify';

export interface RouteOptions {
  repoRoot: string;
}

const DATA_CLASSES = ['public', 'internal', 'confidential'] as const;

/**
 * Brain-stack routing (CP-W / W-5): thin HTTP wrapper over @ultra-ai/core.
 * POST /route resolves a free-text request into a RouteDecision
 * (skill domain, complexity band, environment, model pick, subagents)
 * and appends it to the route ledger unless `log: false`.
 */
export async function routeRoutes(app: FastifyInstance, opts: RouteOptions) {
  const { repoRoot } = opts;

  app.post('/route', async (request, reply) => {
    const body = (request.body ?? {}) as Record<string, unknown>;
    const task =
      typeof body.task === 'string'
        ? body.task
        : typeof body.request === 'string'
          ? body.request
          : null;
    if (task === null || task.trim().length === 0) {
      return reply
        .code(400)
        .send({ error: 'task (or request) must be a non-empty string' });
    }
    if (task.length > 2000) {
      return reply
        .code(400)
        .send({ error: 'task must be a string up to 2000 chars' });
    }
    if (
      body.domain !== undefined &&
      (typeof body.domain !== 'string' || body.domain.length > 100)
    ) {
      return reply
        .code(400)
        .send({ error: 'domain must be a string up to 100 chars' });
    }
    if (
      body.dataClass !== undefined &&
      (typeof body.dataClass !== 'string' ||
        !(DATA_CLASSES as readonly string[]).includes(body.dataClass))
    ) {
      return reply
        .code(400)
        .send({ error: 'dataClass must be public, internal or confidential' });
    }
    if (body.log !== undefined && typeof body.log !== 'boolean') {
      return reply.code(400).send({ error: 'log must be boolean' });
    }

    return resolveRoute(task, {
      repoRoot,
      domain: body.domain as string | undefined,
      dataClass: body.dataClass as
        | 'public'
        | 'internal'
        | 'confidential'
        | undefined,
      log: body.log as boolean | undefined,
    });
  });

  app.get('/route/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!id || id.length > 100) {
      return reply
        .code(400)
        .send({ error: 'id must be a string up to 100 chars' });
    }
    const decision = explainRoute(repoRoot, id);
    if (!decision) {
      return reply.code(404).send({ error: 'route decision not found' });
    }
    return { decision };
  });

  app.get('/capabilities', async (_request, reply) => {
    const map = getCapabilities(repoRoot);
    if (!map) {
      return reply.code(404).send({ error: 'capability map not found' });
    }
    return map;
  });
}
