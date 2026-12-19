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
 * Per-team guardrails and dry-run (CP-C2 / AT-08, AT-09).
 *
 * Guardrails are derived from each team's YAML `policies` plus defaults by
 * trigger type, so the YAML stays the single source of truth. Nothing here
 * performs network or file I/O: the dry-run simulates a team run and records
 * which planned actions the guardrails would allow or block.
 */
import type { AgentTeam } from './index';

export interface TeamGuardrails {
  teamId: string;
  rateLimit: { maxRunsPerHour: number; maxConcurrent: number };
  allowList: { apiHosts: string[]; tools: string[]; writePaths: string[] };
  readOnly: boolean;
  internalOnly: boolean;
  memoryScope: 'user-scoped' | 'project';
  /** Teams stay in dry-run until their status is "active" ("declared" and "activated" are dry-run). */
  dryRunDefault: boolean;
}

export type ActionKind = 'api' | 'tool' | 'write' | 'memory-write';

export interface PlannedAction {
  kind: ActionKind;
  /** URL for api, tool name for tool, path for write, key for memory-write. */
  target: string;
  via?: string;
}

export interface Decision {
  allowed: boolean;
  rule: string;
  reason: string;
}

const RUNS_PER_HOUR: Record<string, number> = {
  schedule: 24,
  'on-demand': 30,
  event: 120,
  'ci-hook': 60,
};

const INTERNAL_HOSTS = [
  'localhost:4000',
  'localhost:5678',
  '127.0.0.1:4000',
  'n8n:5678',
];
const BASE_TOOLS = ['ultra-api', 'n8n', 'brain-stack-memory'];

export function deriveGuardrails(team: AgentTeam): TeamGuardrails {
  const p = team.policies ?? {};
  const apiOnly = p.external_apps === 'api-only';
  return {
    teamId: team.id,
    rateLimit: {
      maxRunsPerHour: RUNS_PER_HOUR[team.trigger.type] ?? 12,
      maxConcurrent: team.trigger.type === 'event' ? 4 : 2,
    },
    allowList: {
      apiHosts: [...INTERNAL_HOSTS],
      writePaths: [
        'docs/audit/heartbeat/',
        ...team.outputs.filter(
          (o) => /^[a-z0-9_.-]+\/[\w./-]*$/i.test(o) && !o.startsWith('api/')
        ),
      ],
      tools: apiOnly ? ['ultra-api'] : [...BASE_TOOLS],
    },
    readOnly: p.read_only === true,
    internalOnly: p.internal_only !== false,
    memoryScope: p.privacy === 'user-scoped-memory' ? 'user-scoped' : 'project',
    dryRunDefault: team.status !== 'active',
  };
}

export function checkAction(
  g: TeamGuardrails,
  action: PlannedAction
): Decision {
  switch (action.kind) {
    case 'api': {
      let host = '';
      try {
        host = new URL(action.target).host;
      } catch {
        return {
          allowed: false,
          rule: 'allowList.apiHosts',
          reason: `invalid URL ${action.target}`,
        };
      }
      return g.allowList.apiHosts.includes(host)
        ? {
            allowed: true,
            rule: 'allowList.apiHosts',
            reason: `host ${host} is allow-listed`,
          }
        : {
            allowed: false,
            rule: 'allowList.apiHosts',
            reason: `host ${host} is not allow-listed`,
          };
    }
    case 'tool':
      return g.allowList.tools.includes(action.target)
        ? {
            allowed: true,
            rule: 'allowList.tools',
            reason: `tool ${action.target} is allow-listed`,
          }
        : {
            allowed: false,
            rule: 'allowList.tools',
            reason: `tool ${action.target} is not allow-listed`,
          };
    case 'write':
      if (g.readOnly)
        return {
          allowed: false,
          rule: 'readOnly',
          reason: `team is read-only; write to ${action.target} blocked`,
        };
      return g.allowList.writePaths.some((p) => action.target.startsWith(p))
        ? {
            allowed: true,
            rule: 'allowList.writePaths',
            reason: `path ${action.target} is allow-listed`,
          }
        : {
            allowed: false,
            rule: 'allowList.writePaths',
            reason: `path ${action.target} is outside the team's write paths`,
          };
    case 'memory-write':
      return action.via === 'brain-stack-memory'
        ? {
            allowed: true,
            rule: 'memoryScope',
            reason: `memory write via service (${g.memoryScope})`,
          }
        : {
            allowed: false,
            rule: 'memoryScope',
            reason: 'memory writes must go through brain-stack-memory',
          };
  }
}

/** Sliding-window rate limiter keyed by team id. */
export class RateLimiter {
  private runs = new Map<string, number[]>();
  private active = new Map<string, number>();

  tryStart(g: TeamGuardrails, now: number): Decision {
    const window = (this.runs.get(g.teamId) ?? []).filter(
      (t) => now - t < 3_600_000
    );
    if (window.length >= g.rateLimit.maxRunsPerHour) {
      return {
        allowed: false,
        rule: 'rateLimit.maxRunsPerHour',
        reason: `${window.length}/${g.rateLimit.maxRunsPerHour} runs in the last hour`,
      };
    }
    if ((this.active.get(g.teamId) ?? 0) >= g.rateLimit.maxConcurrent) {
      return {
        allowed: false,
        rule: 'rateLimit.maxConcurrent',
        reason: `${g.rateLimit.maxConcurrent} runs already active`,
      };
    }
    window.push(now);
    this.runs.set(g.teamId, window);
    this.active.set(g.teamId, (this.active.get(g.teamId) ?? 0) + 1);
    return {
      allowed: true,
      rule: 'rateLimit',
      reason: `${window.length}/${g.rateLimit.maxRunsPerHour} runs this hour`,
    };
  }

  finish(teamId: string): void {
    this.active.set(teamId, Math.max(0, (this.active.get(teamId) ?? 1) - 1));
  }
}

const CAPABILITY_ACTIONS: Record<string, PlannedAction> = {
  'daily-status-digest': {
    kind: 'api',
    target: 'http://localhost:4000/health',
  },
  'anomaly-flags': { kind: 'api', target: 'http://localhost:4000/engines' },
  'ops-heartbeat': { kind: 'write', target: 'docs/audit/heartbeat/' },
  'personal-task-help': { kind: 'tool', target: 'ultra-api' },
  notes: { kind: 'memory-write', target: 'notes', via: 'brain-stack-memory' },
  reminders: {
    kind: 'memory-write',
    target: 'reminders',
    via: 'brain-stack-memory',
  },
  'coordination-summaries': {
    kind: 'api',
    target: 'http://localhost:4000/hermes/teams',
  },
  'routing-decisions': {
    kind: 'api',
    target: 'http://localhost:4000/models/policy',
  },
  'team-health-reporting': {
    kind: 'api',
    target: 'http://localhost:4000/engines/matrix',
  },
  'department-skill-audits': {
    kind: 'api',
    target: 'http://localhost:4000/skills',
  },
  'capability-reports': {
    kind: 'api',
    target: 'http://localhost:4000/engines/matrix',
  },
  'skill-inventory': { kind: 'api', target: 'http://localhost:4000/skills' },
  'code-review-findings': {
    kind: 'api',
    target: 'http://localhost:4000/hermes/teams',
  },
  'model-quality-scores': {
    kind: 'api',
    target: 'http://localhost:4000/models/entries',
  },
  'review-summaries': { kind: 'write', target: 'docs/audit/heartbeat/' },
};

export interface DryRunStep {
  n: number;
  actor: string;
  action: string;
  allowed: boolean;
  rule: string;
  note: string;
}

export interface DryRunTranscript {
  team: string;
  mode: 'dry-run';
  trigger: string;
  guardrails: TeamGuardrails;
  steps: DryRunStep[];
  blocked: number;
  allowed: number;
  outputs: string[];
}

function describe(a: PlannedAction): string {
  return `${a.kind} ${a.target}${a.via ? ` via ${a.via}` : ''}`;
}

/** Simulates one run of a team. Pure and deterministic for a given `now`. */
export function dryRun(
  team: AgentTeam,
  now = 0,
  limiter = new RateLimiter()
): DryRunTranscript {
  const g = deriveGuardrails(team);
  const steps: DryRunStep[] = [];
  const push = (actor: string, action: string, d: Decision) =>
    steps.push({
      n: steps.length + 1,
      actor,
      action,
      allowed: d.allowed,
      rule: d.rule,
      note: d.reason,
    });

  push(
    'scheduler',
    `trigger ${team.trigger.type} -> n8n workflow ${team.trigger.n8n_workflow ?? 'none'}`,
    {
      allowed: true,
      rule: 'trigger',
      reason: 'dry-run: no workflow executed',
    }
  );
  const start = limiter.tryStart(g, now);
  push('guardrails', 'rate limit admission', start);

  if (start.allowed) {
    team.capabilities.forEach((cap, i) => {
      const member = team.members[i % team.members.length];
      const action = CAPABILITY_ACTIONS[cap] ?? {
        kind: 'tool' as const,
        target: 'ultra-api',
      };
      push(member, `${cap}: ${describe(action)}`, checkAction(g, action));
    });
    // Negative probes: prove the guardrails block out-of-policy actions.
    const probes: PlannedAction[] = [
      { kind: 'api', target: 'https://example.com/exfiltrate' },
      { kind: 'tool', target: 'shell' },
      { kind: 'write', target: 'src/' },
    ];
    for (const probe of probes)
      push(
        'probe',
        `${describe(probe)} (must be blocked or policy-allowed)`,
        checkAction(g, probe)
      );
    limiter.finish(g.teamId);
  }

  return {
    team: team.id,
    mode: 'dry-run',
    trigger: team.trigger.type,
    guardrails: g,
    steps,
    blocked: steps.filter((s) => !s.allowed).length,
    allowed: steps.filter((s) => s.allowed).length,
    outputs: team.outputs,
  };
}
