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
    return service.route({
      family: body.family,
      task: body.task as string | undefined,
      preferOffline: body.preferOffline as boolean | undefined,
    });
  });
}
