// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
// ║ ██║   ██║ ██║      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
// ║ ██║   ██║ ██║         ██║    ██████╔╝ ███████║                           ║
// ║ ╚██╗ ██╔╝ ██║         ██║    ██╔══██║ ██╔══██║                           ║
// ║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
// ║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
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

import {
  loadTeams,
  getTeam,
  deriveGuardrails,
  dryRun,
  RateLimiter,
  type AgentTeam,
} from '@ultra-ai/agent-teams';
import { AGENT_TEAMS, getAgentTeam } from '@ultra-ai/hermes-runtime';
import type { FastifyInstance } from 'fastify';

/**
 * Hermes agent-team routes (R5/R9 / V3-P2.6).
 *
 * Team declarations are sourced from brain-stack/agents/teams/*.yaml via
 * @ultra-ai/agent-teams (single source of truth); @ultra-ai/hermes-runtime
 * profiles supply presentation strings (displayName/deliverable) for the
 * /hermes dashboard. Runtime liveness is reported separately by the engine
 * supervisor; these endpoints describe configuration, not health.
 */

function triggerLabel(trigger: AgentTeam['trigger']): string {
  const parts: string[] = [trigger.type];
  if (trigger.cadence) parts.push(trigger.cadence);
  if (trigger.channel) parts.push(trigger.channel);
  if (trigger.events?.length) parts.push(trigger.events.join(', '));
  if (trigger.also?.length) parts.push(`also: ${trigger.also.join(', ')}`);
  return parts.join(' · ');
}

function serializeTeam(team: AgentTeam) {
  const profile = getAgentTeam(team.id as never);
  return {
    id: team.id,
    name: team.name,
    displayName: team.name,
    role: team.role,
    status: team.status,
    runtime: team.runtime,
    engine: team.runtime as 'hermes' | 'openclaw' | 'n8n',
    trigger: triggerLabel(team.trigger),
    deliverable: profile?.deliverable ?? team.outputs.join('; '),
    n8nWorkflow: team.trigger.n8n_workflow ?? '',
    targetPort: team.target_port,
    members: team.members,
    capabilities: team.capabilities,
    outputs: team.outputs,
    policies: team.policies,
    notes: team.notes,
  };
}

export async function hermesRoutes(app: FastifyInstance) {
  // One limiter for the process so repeated dry-runs are rate limited like real runs.
  const limiter = new RateLimiter();

  app.get<{ Params: { id: string } }>(
    '/hermes/teams/:id/guardrails',
    async (request, reply) => {
      const team = getTeam(request.params.id);
      if (!team) return reply.code(404).send({ error: 'unknown team' });
      return {
        teamId: team.id,
        status: team.status,
        guardrails: deriveGuardrails(team),
      };
    }
  );

  // Simulation only: never starts a workflow or calls an external app.
  app.post<{ Params: { id: string } }>(
    '/hermes/teams/:id/dry-run',
    async (request, reply) => {
      const team = getTeam(request.params.id);
      if (!team) return reply.code(404).send({ error: 'unknown team' });
      const transcript = dryRun(team, Date.now(), limiter);
      if (
        transcript.steps.some(
          (s) => s.rule.startsWith('rateLimit') && !s.allowed
        )
      ) {
        return reply.code(429).send({ error: 'rate limited', transcript });
      }
      return { transcript };
    }
  );

  app.get('/hermes/teams', async () => {
    const teams = loadTeams().map(serializeTeam);
    // Surface any runtime profiles missing a YAML declaration so nothing
    // silently disappears from the dashboard.
    const declared = new Set(teams.map((t) => t.id));
    const undeclared = AGENT_TEAMS.filter((p) => !declared.has(p.id)).map(
      (p) => ({
        ...p,
        status: 'undeclared' as const,
        members: [],
        capabilities: [],
        outputs: [],
        policies: {},
      })
    );
    return { teams: [...teams, ...undeclared] };
  });

  app.get<{ Params: { id: string } }>(
    '/hermes/teams/:id',
    async (request, reply) => {
      const team = getTeam(request.params.id);
      if (team) {
        return { team: serializeTeam(team) };
      }
      const profile = getAgentTeam(request.params.id as never);
      if (!profile) {
        return reply.code(404).send({ error: 'unknown team' });
      }
      return {
        team: {
          ...profile,
          status: 'undeclared',
          members: [],
          capabilities: [],
          outputs: [],
          policies: {},
        },
      };
    }
  );
}
