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
 * Unified policy routes.
 *
 *   POST /policy/evaluate   {subject, action, resource?, dataClass?} -> decision
 *   GET  /policy/rules      effective model rules + team guardrails
 */
import path from 'node:path';

import { loadTeams, type AgentTeam } from '@ultra-ai/agent-teams';
import type { FastifyInstance } from 'fastify';

import { ModelPolicyStore } from '../services/models/model-policy-store';
import {
  evaluatePolicy,
  listEffectiveRules,
  parsePolicyRequest,
  type PolicyContext,
} from '../services/policy/policy-evaluator';

export interface PolicyRoutesOptions {
  repoRoot: string;
  dataDir: string;
  /** Test hook: replaces team loading. */
  loadTeams?: () => AgentTeam[];
}

export async function policyRoutes(
  app: FastifyInstance,
  opts: PolicyRoutesOptions
) {
  // A fresh store per call so PUT /models/policy edits apply immediately.
  const context = (): PolicyContext => {
    const store = new ModelPolicyStore(
      path.join(opts.repoRoot, 'brain-stack', 'models', 'model-zoo.yaml'),
      path.join(opts.dataDir, 'model-policy.json')
    );
    let teams: AgentTeam[] = [];
    try {
      teams = (opts.loadTeams ?? (() => loadTeams()))();
    } catch {
      teams = [];
    }
    return { policy: store.getPolicy(), entries: store.entries(), teams };
  };

  app.post('/policy/evaluate', async (request, reply) => {
    const parsed = parsePolicyRequest(request.body);
    if (!parsed.request) return reply.code(400).send({ error: parsed.error });
    return evaluatePolicy(parsed.request, context());
  });

  app.get('/policy/rules', async () => listEffectiveRules(context()));
}
