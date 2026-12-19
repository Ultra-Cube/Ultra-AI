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

import type { FastifyInstance } from 'fastify';

import {
  AgentOsService,
  FAMILY_RE,
  type AgentOsServiceOptions,
} from '../services/agent-os/agent-os-service';

export interface AgentOsOptions {
  repoRoot: string;
  dataDir: string;
  listOllamaTags?: () => Promise<string[]>;
  probe?: AgentOsServiceOptions['probe'];
}

/** Agent OS (CP-K1): unified read view of agents, teams, models, routing. */
export async function agentOsRoutes(
  app: FastifyInstance,
  opts: AgentOsOptions
) {
  const service = new AgentOsService(opts);

  app.get('/agent-os/overview', async () => service.overview());

  app.get('/agent-os/agents', async () => ({ agents: service.agents() }));

  app.post('/agent-os/route', async (request, reply) => {
    const body = (request.body ?? {}) as Record<string, unknown>;
    if (typeof body.family !== 'string' || !FAMILY_RE.test(body.family)) {
      return reply
        .code(400)
        .send({ error: 'family must match [a-z0-9-]{2,24}' });
    }
    if (
      body.task !== undefined &&
      (typeof body.task !== 'string' || body.task.length > 2000)
    ) {
      return reply
        .code(400)
        .send({ error: 'task must be a string up to 2000 chars' });
    }
    if (
      body.preferOffline !== undefined &&
      typeof body.preferOffline !== 'boolean'
    ) {
      return reply.code(400).send({ error: 'preferOffline must be boolean' });
    }
    for (const key of ['specialty', 'domain', 'dataClass'] as const) {
      const value = body[key];
      if (
        value !== undefined &&
        (typeof value !== 'string' || value.length > 100)
      ) {
        return reply
          .code(400)
          .send({ error: `${key} must be a string up to 100 chars` });
      }
    }
    if (
      body.complexity !== undefined &&
      typeof body.complexity !== 'number' &&
      typeof body.complexity !== 'string'
    ) {
      return reply
        .code(400)
        .send({ error: 'complexity must be a number or string' });
    }
    return service.route({
      family: body.family,
      task: body.task as string | undefined,
      preferOffline: body.preferOffline as boolean | undefined,
      specialty: body.specialty as string | undefined,
      domain: body.domain as string | undefined,
      complexity: body.complexity as number | string | undefined,
      dataClass: body.dataClass as string | undefined,
    });
  });
}
