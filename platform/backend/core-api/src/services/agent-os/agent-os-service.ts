/**
 * Agent OS (CP-K1): one read-only view over agents, teams, models and routing.
 * The route-selection rules mirror the "Pick model" node of
 * platform/services/n8n-workflows/model-router.json.
 */
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

import { deriveGuardrails, loadTeams } from '@ultra-ai/agent-teams';

import { ENGINE_CAPABILITIES } from '../engines/engine-matrix';
import type { ModelPolicy, ZooCandidate } from '../models/model-policy-store';
import { ModelPolicyStore } from '../models/model-policy-store';

export const FAMILY_RE = /^[a-z0-9-]{2,24}$/;

/** Mirrors KNOWN_ENGINES in src/index.ts (id -> TCP port). */
export const ENGINE_PORTS: Record<string, number> = {
  ollama: 11434,
  '9router': 20128,
  openclaw: 18789,
  openhands: 3300,
  langflow: 7860,
  'openvscode-server': 8443,
  dify: 5001,
  n8n: 5678,
  airllm: 8090,
  'open-webui': 8080,
  hermes: 9119,
  'hermes-dashboard': 9120,
  obsidian: 27123,
};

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
}

/** Pure model selection. */
export function selectModel(
  entries: Pick<
    ZooCandidate,
    'id' | 'family' | 'enabled' | 'available' | 'tier' | 'priority'
  >[],
  policy: ModelPolicy,
  req: RouteRequest
): RouteResult {
  const task = req.task ?? '';
  const rule = policy.rules.find((r) => r.family === req.family);
  const eligible = entries.filter(
    (e) =>
      e.family === req.family &&
      e.enabled &&
      e.available &&
      !(rule?.localOnly && e.tier !== 'local')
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
  const chosen = preferred ?? eligible[0];
  return {
    family: req.family,
    task,
    model: chosen?.id ?? null,
    tier: chosen?.tier ?? null,
    reason: chosen
      ? preferred
        ? 'rule-prefer'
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
