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
 * Agent OS (CP-K1): one read-only view over agents, teams, models and routing.
 * The route-selection rules mirror the "Pick model" node of
 * platform/services/n8n-workflows/model-router.json.
 */
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

import { deriveGuardrails, loadTeams } from '@ultra-ai/agent-teams';

import { ENGINE_CATALOG } from '../engines/engine-catalog';
import { ENGINE_CAPABILITIES } from '../engines/engine-matrix';
import type { ModelPolicy, ZooCandidate } from '../models/model-policy-store';
import { ModelPolicyStore } from '../models/model-policy-store';

export const FAMILY_RE = /^[a-z0-9-]{2,24}$/;

/** id -> TCP port, derived from the shared ENGINE_CATALOG. */
export const ENGINE_PORTS: Record<string, number> = Object.fromEntries(
  ENGINE_CATALOG.map((e) => [e.id, e.port])
);
export interface RouteAlternative {
  id: string;
  tier: 'local' | 'cloud';
  priority: number;
}

export interface RouteResult {
  family: string;
  task: string;
  model: string | null;
  tier: 'local' | 'cloud' | null;
  reason: string;
  alternatives: RouteAlternative[];
}

export interface RouteRequest {
  family: string;
  task?: string;
  preferOffline?: boolean;
  /** Skill-domain specialty from the classifier (e.g. `backend`, `security-audit`). */
  specialty?: string;
  /** Alias for specialty — the classifier emits `domain`. */
  domain?: string;
  /**
   * Task complexity: either a 0-100 score (complexity-evaluator bands
   * trivial 0-30 / standard 31-65 / complex 66-100) or a level
   * `low|medium|high`. Used against each candidate's `max_complexity`.
   */
  complexity?: number | string;
  /** Data sensitivity of the request; candidates must be cleared for it. */
  dataClass?: string;
}

const COMPLEXITY_RANK: Record<string, number> = { low: 0, medium: 1, high: 2 };
const DATA_RANK: Record<string, number> = {
  public: 0,
  internal: 1,
  confidential: 2,
};
const COMPLEXITY_LEVELS = new Set(['low', 'medium', 'high']);
const DATA_CLASSES = new Set(['public', 'internal', 'confidential']);

function requiredComplexity(req: RouteRequest): string | undefined {
  const c = req.complexity;
  if (typeof c === 'number' && Number.isFinite(c)) {
    return c <= 30 ? 'low' : c <= 65 ? 'medium' : 'high';
  }
  if (typeof c === 'string' && COMPLEXITY_LEVELS.has(c)) return c;
  return undefined;
}

/** Pure model selection. */
export function selectModel(
  entries: Pick<
    ZooCandidate,
    | 'id'
    | 'family'
    | 'enabled'
    | 'available'
    | 'tier'
    | 'priority'
    | 'specialties'
    | 'maxComplexity'
    | 'dataClass'
  >[],
  policy: ModelPolicy,
  req: RouteRequest
): RouteResult {
  const task = req.task ?? '';
  const rule = policy.rules.find((r) => r.family === req.family);
  const needComplexity = requiredComplexity(req);
  const needData =
    req.dataClass && DATA_CLASSES.has(req.dataClass)
      ? req.dataClass
      : undefined;
  const eligible = entries.filter(
    (e) =>
      e.family === req.family &&
      e.enabled &&
      e.available &&
      !(rule?.localOnly && e.tier !== 'local') &&
      (needComplexity === undefined ||
        (COMPLEXITY_RANK[e.maxComplexity ?? 'high'] ?? 2) >=
          COMPLEXITY_RANK[needComplexity]) &&
      (needData === undefined ||
        (DATA_RANK[e.dataClass ?? 'public'] ?? 0) >= DATA_RANK[needData])
  );
  const localFirst = policy.localFirst || req.preferOffline === true;
  eligible.sort((a, b) =>
    localFirst && a.tier !== b.tier
      ? a.tier === 'local'
        ? -1
        : 1
      : a.priority - b.priority
  );
  const preferred = rule
    ? eligible.find((e) => rule.prefer.includes(e.id))
    : undefined;
  const needle = (req.specialty ?? req.domain ?? '').toLowerCase();
  const specialtyMatch =
    !preferred && needle
      ? eligible.find((e) =>
          e.specialties?.some((s) => s.toLowerCase() === needle)
        )
      : undefined;
  const chosen = preferred ?? specialtyMatch ?? eligible[0];
  return {
    family: req.family,
    task,
    model: chosen?.id ?? null,
    tier: chosen?.tier ?? null,
    reason: chosen
      ? preferred
        ? 'rule-prefer'
        : specialtyMatch
          ? 'specialty-match'
          : 'priority'
      : 'no-eligible-model',
    alternatives: eligible
      .filter((e) => e !== chosen)
      .map((e) => ({ id: e.id, tier: e.tier, priority: e.priority })),
  };
}

function probeTcp(port: number, timeoutMs = 400): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

export interface AgentOsServiceOptions {
  repoRoot: string;
  dataDir: string;
  listOllamaTags?: () => Promise<string[]>;
  probe?: (port: number) => Promise<boolean>;
}

interface AgentFile {
  id: string;
  name: string;
  file: string;
}

export class AgentOsService {
  private readonly store: ModelPolicyStore;
  private readonly probe: (port: number) => Promise<boolean>;

  constructor(private readonly opts: AgentOsServiceOptions) {
    this.store = new ModelPolicyStore(
      path.join(opts.repoRoot, 'brain-stack', 'models', 'model-zoo.yaml'),
      path.join(opts.dataDir, 'model-policy.json'),
      opts.listOllamaTags
    );
    this.probe = opts.probe ?? probeTcp;
  }

  listAgentFiles(): AgentFile[] {
    const dir = path.join(this.opts.repoRoot, 'brain-stack', 'agents');
    let files: string[] = [];
    try {
      files = fs.readdirSync(dir);
    } catch {
      return [];
    }
    return files
      .filter((f) => /^a.*\.md$/.test(f))
      .sort()
      .map((f) => {
        const id = f.replace(/\.md$/, '');
        let name = id;
        try {
          const head = fs.readFileSync(path.join(dir, f), 'utf8');
          const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(head);
          const n = m && /^name:\s*["']?(.+?)["']?\s*$/m.exec(m[1]);
          if (n) name = n[1];
        } catch {
          /* keep id */
        }
        return { id, name, file: `brain-stack/agents/${f}` };
      });
  }

  private teams() {
    try {
      return loadTeams(
        path.join(this.opts.repoRoot, 'brain-stack', 'agents', 'teams')
      );
    } catch {
      return [];
    }
  }

  agents() {
    const teams = this.teams();
    return this.listAgentFiles().map((a) => ({
      id: a.id,
      name: a.name,
      teams: teams
        .filter((t) => t.members.includes(a.id) || t.members.includes(a.name))
        .map((t) => t.id),
    }));
  }

  private async models() {
    await this.store.refreshInstalled();
    return this.store.entries();
  }

  async route(req: RouteRequest): Promise<RouteResult> {
    return selectModel(await this.models(), this.store.getPolicy(), req);
  }

  async overview() {
    const agentFiles = this.listAgentFiles();
    const teams = this.teams();
    const entries = await this.models();
    const byFamily: Record<string, { entries: number; available: number }> = {};
    for (const e of entries) {
      const f = (byFamily[e.family] ??= { entries: 0, available: 0 });
      f.entries += 1;
      if (e.available) f.available += 1;
    }
    const ids = Object.keys(ENGINE_CAPABILITIES);
    const probes = await Promise.all(
      ids.map(async (id) => {
        const port = ENGINE_PORTS[id];
        return port ? this.probe(port) : false;
      })
    );
    return {
      generatedAt: new Date().toISOString(),
      agents: {
        total: agentFiles.length,
        items: agentFiles,
      },
      teams: {
        total: teams.length,
        items: teams.map((t) => ({
          id: t.id,
          name: t.name,
          role: t.role,
          status: t.status,
          runtime: t.runtime,
          members: t.members,
          capabilities: t.capabilities,
          dryRunDefault: deriveGuardrails(t).dryRunDefault,
        })),
      },
      models: {
        families: Object.keys(byFamily).length,
        entries: entries.length,
        available: entries.filter((e) => e.available).length,
        localFirst: this.store.getPolicy().localFirst,
        byFamily,
      },
      engines: {
        total: ids.length,
        running: probes.filter(Boolean).length,
        controllable: ids.filter((id) =>
          ENGINE_CAPABILITIES[id].operations.includes('start')
        ).length,
      },
    };
  }
}
