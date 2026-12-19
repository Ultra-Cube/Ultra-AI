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
 * Unified policy evaluator. Combines the model routing policy, team
 * guardrails (@ultra-ai/agent-teams) and team status into one decision.
 * Pure: callers pass the policy, model entries and teams.
 */
import {
  checkAction,
  deriveGuardrails,
  type AgentTeam,
} from '@ultra-ai/agent-teams';

import type { ModelPolicy, ZooCandidate } from '../models/model-policy-store';

export const SUBJECT_TYPES = ['team', 'agent', 'user'] as const;
export const ACTIONS = [
  'dispatch',
  'model.select',
  'write',
  'external-call',
] as const;
export const DATA_CLASSES = ['public', 'internal', 'confidential'] as const;

export type SubjectType = (typeof SUBJECT_TYPES)[number];
export type PolicyAction = (typeof ACTIONS)[number];

export interface PolicyRequest {
  subject: { type: SubjectType; id: string };
  action: PolicyAction;
  resource?: string;
  dataClass?: (typeof DATA_CLASSES)[number];
}

export interface PolicyDecision {
  allow: boolean;
  reasons: string[];
  matchedRules: string[];
}

export interface PolicyContext {
  policy: ModelPolicy;
  entries: Pick<
    ZooCandidate,
    'id' | 'family' | 'status' | 'tier' | 'dataClass'
  >[];
  teams: AgentTeam[];
}

const DATA_RANK: Record<string, number> = {
  public: 0,
  internal: 1,
  confidential: 2,
};

export function parsePolicyRequest(input: unknown): {
  request?: PolicyRequest;
  error?: string;
} {
  if (!input || typeof input !== 'object')
    return { error: 'body must be an object' };
  const b = input as Record<string, unknown>;
  const s = b.subject as Record<string, unknown> | undefined;
  if (
    !s ||
    typeof s !== 'object' ||
    !SUBJECT_TYPES.includes(s.type as SubjectType) ||
    typeof s.id !== 'string' ||
    !/^[\w.:@/-]{1,120}$/.test(s.id)
  )
    return { error: 'subject must be {type: team|agent|user, id}' };
  if (!ACTIONS.includes(b.action as PolicyAction))
    return { error: `action must be one of ${ACTIONS.join(', ')}` };
  if (
    b.resource !== undefined &&
    (typeof b.resource !== 'string' || b.resource.length > 500)
  )
    return { error: 'resource must be a string up to 500 chars' };
  if (
    b.dataClass !== undefined &&
    !DATA_CLASSES.includes(b.dataClass as (typeof DATA_CLASSES)[number])
  )
    return { error: `dataClass must be one of ${DATA_CLASSES.join(', ')}` };
  return {
    request: {
      subject: { type: s.type as SubjectType, id: s.id },
      action: b.action as PolicyAction,
      resource: b.resource as string | undefined,
      dataClass: b.dataClass as PolicyRequest['dataClass'],
    },
  };
}

export function evaluatePolicy(
  req: PolicyRequest,
  ctx: PolicyContext
): PolicyDecision {
  const reasons: string[] = [];
  const matchedRules: string[] = [];
  let allow = true;
  const deny = (rule: string, reason: string) => {
    allow = false;
    matchedRules.push(rule);
    reasons.push(reason);
  };
  const note = (rule: string, reason: string) => {
    matchedRules.push(rule);
    reasons.push(reason);
  };

  const team =
    req.subject.type === 'team'
      ? ctx.teams.find((t) => t.id === req.subject.id)
      : undefined;
  const isTeam = req.subject.type === 'team';

  if (isTeam && !team) {
    deny('team.exists', `unknown team ${req.subject.id}`);
    return { allow, reasons, matchedRules };
  }

  switch (req.action) {
    case 'dispatch': {
      if (team) {
        const g = deriveGuardrails(team);
        if (team.status !== 'active' || g.dryRunDefault) {
          deny(
            'team.status',
            `team ${team.id} has status ${team.status}; only active teams may dispatch live`
          );
        } else {
          note('team.status', `team ${team.id} is active`);
        }
      } else {
        note('dispatch.non-team', 'no team guardrails apply to this subject');
      }
      break;
    }
    case 'model.select': {
      const res = req.resource;
      if (!res) {
        deny('model.resource', 'resource (model id or family) is required');
        break;
      }
      const entry = ctx.entries.find((e) => e.id === res);
      const family = entry?.family ?? res;
      const rule = ctx.policy.rules.find((r) => r.family === family);
      if (!entry && !ctx.entries.some((e) => e.family === res)) {
        deny('model.known', `unknown model or family ${res}`);
        break;
      }
      if (rule)
        note(
          `model-policy:${rule.id}`,
          `rule ${rule.id} applies to family ${family}`
        );
      if (
        entry &&
        ctx.policy.blockResearchOnly &&
        ['research-only', 'gated'].includes(entry.status)
      )
        deny(
          'model-policy:blockResearchOnly',
          `model ${entry.id} is ${entry.status} and blockResearchOnly is on`
        );
      if (entry && rule?.localOnly && entry.tier !== 'local')
        deny(
          `model-policy:${rule.id}`,
          `family ${family} is local-only; ${entry.id} is ${entry.tier}`
        );
      if (
        entry &&
        req.dataClass &&
        (DATA_RANK[entry.dataClass ?? 'public'] ?? 0) < DATA_RANK[req.dataClass]
      )
        deny(
          'model-policy:dataClass',
          `model ${entry.id} is not cleared for ${req.dataClass} data`
        );
      break;
    }
    case 'write':
    case 'external-call': {
      if (!req.resource) {
        deny('resource.required', `resource is required for ${req.action}`);
        break;
      }
      if (req.action === 'external-call' && req.dataClass === 'confidential')
        deny(
          'dataClass.confidential',
          'confidential data must not leave local services'
        );
      if (team) {
        const d = checkAction(deriveGuardrails(team), {
          kind: req.action === 'write' ? 'write' : 'api',
          target: req.resource,
        });
        (d.allowed ? note : deny)(`guardrails:${d.rule}`, d.reason);
      } else if (allow) {
        note('subject.non-team', 'no team guardrails apply to this subject');
      }
      break;
    }
  }
  return { allow, reasons, matchedRules };
}

/** Flattened view of every effective rule (model policy + team guardrails). */
export function listEffectiveRules(ctx: PolicyContext) {
  return {
    model: {
      defaultFamily: ctx.policy.defaultFamily,
      localFirst: ctx.policy.localFirst,
      blockResearchOnly: ctx.policy.blockResearchOnly,
      rules: ctx.policy.rules,
    },
    teams: ctx.teams.map((t) => ({
      id: t.id,
      status: t.status,
      canDispatchLive: t.status === 'active',
      guardrails: deriveGuardrails(t),
    })),
  };
}
