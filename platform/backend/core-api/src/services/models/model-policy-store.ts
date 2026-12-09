/**
 * Model routing policy + editable model entries (CP-B1 / Workstream B.3).
 *
 * The model registry (brain-stack/models/model-zoo.yaml) stays the source of
 * truth for what exists. This store holds the editable layer: per-model
 * overrides (display name, enabled, notes, priority) and a routing policy.
 */
import fs from 'node:fs';
import path from 'node:path';

import { parse } from 'yaml';

export interface RoutingRule {
  id: string;
  family: string;
  prefer: string[];
  fallback: string[];
  localOnly: boolean;
  maxCostUsdPerMTok?: number;
}

export interface ModelPolicy {
  defaultFamily: string;
  localFirst: boolean;
  blockResearchOnly: boolean;
  rules: RoutingRule[];
}

export interface ModelEntryOverride {
  displayName?: string;
  enabled?: boolean;
  notes?: string;
  priority?: number;
}

interface StoreFile {
  policy: ModelPolicy;
  entries: Record<string, ModelEntryOverride>;
}

export interface ZooCandidate {
  id: string;
  family: string;
  provider: string;
  license: string;
  status: string;
  weights?: string;
  harness?: string;
  tier: 'local' | 'cloud';
  displayName: string;
  enabled: boolean;
  notes: string;
  priority: number;
  overridden: boolean;
}

const DEFAULT_POLICY: ModelPolicy = {
  defaultFamily: 'llm',
  localFirst: true,
  blockResearchOnly: true,
  rules: [],
};

const FAMILY_RE = /^[a-z0-9-]{2,24}$/;

export function validatePolicy(input: unknown): {
  policy?: ModelPolicy;
  error?: string;
} {
  if (!input || typeof input !== 'object')
    return { error: 'policy must be an object' };
  const p = input as Record<string, unknown>;
  if (typeof p.defaultFamily !== 'string' || !FAMILY_RE.test(p.defaultFamily))
    return { error: 'defaultFamily invalid' };
  if (typeof p.localFirst !== 'boolean')
    return { error: 'localFirst must be boolean' };
  if (typeof p.blockResearchOnly !== 'boolean')
    return { error: 'blockResearchOnly must be boolean' };
  if (!Array.isArray(p.rules) || p.rules.length > 50)
    return { error: 'rules must be an array of up to 50 items' };
  const ids = new Set<string>();
  const rules: RoutingRule[] = [];
  for (const r of p.rules as Record<string, unknown>[]) {
    if (!r || typeof r !== 'object') return { error: 'rule must be an object' };
    if (
      typeof r.id !== 'string' ||
      !/^[a-z0-9-]{1,40}$/.test(r.id) ||
      ids.has(r.id)
    )
      return { error: `rule id invalid or duplicate: ${String(r.id)}` };
    ids.add(r.id);
    if (typeof r.family !== 'string' || !FAMILY_RE.test(r.family))
      return { error: `rule ${r.id}: family invalid` };
    const lists = ['prefer', 'fallback'] as const;
    for (const k of lists) {
      if (
        !Array.isArray(r[k]) ||
        (r[k] as unknown[]).some((x) => typeof x !== 'string' || x.length > 80)
      ) {
        return { error: `rule ${r.id}: ${k} must be an array of strings` };
      }
    }
    if (typeof r.localOnly !== 'boolean')
      return { error: `rule ${r.id}: localOnly must be boolean` };
    if (
      r.maxCostUsdPerMTok !== undefined &&
      (typeof r.maxCostUsdPerMTok !== 'number' || r.maxCostUsdPerMTok < 0)
    ) {
      return {
        error: `rule ${r.id}: maxCostUsdPerMTok must be a non-negative number`,
      };
    }
    rules.push({
      id: r.id,
      family: r.family,
      prefer: r.prefer as string[],
      fallback: r.fallback as string[],
      localOnly: r.localOnly,
      maxCostUsdPerMTok: r.maxCostUsdPerMTok as number | undefined,
    });
  }
  return {
    policy: {
      defaultFamily: p.defaultFamily,
      localFirst: p.localFirst,
      blockResearchOnly: p.blockResearchOnly,
      rules,
    },
  };
}

export function validateEntry(input: unknown): {
  entry?: ModelEntryOverride;
  error?: string;
} {
  if (!input || typeof input !== 'object')
    return { error: 'body must be an object' };
  const p = input as Record<string, unknown>;
  const entry: ModelEntryOverride = {};
  if (p.displayName !== undefined) {
    if (
      typeof p.displayName !== 'string' ||
      !p.displayName.trim() ||
      p.displayName.length > 80
    )
      return { error: 'displayName must be 1-80 chars' };
    entry.displayName = p.displayName.trim();
  }
  if (p.enabled !== undefined) {
    if (typeof p.enabled !== 'boolean')
      return { error: 'enabled must be boolean' };
    entry.enabled = p.enabled;
  }
  if (p.notes !== undefined) {
    if (typeof p.notes !== 'string' || p.notes.length > 500)
      return { error: 'notes must be up to 500 chars' };
    entry.notes = p.notes;
  }
  if (p.priority !== undefined) {
    if (
      typeof p.priority !== 'number' ||
      !Number.isInteger(p.priority) ||
      p.priority < 0 ||
      p.priority > 1000
    )
      return { error: 'priority must be an integer 0-1000' };
    entry.priority = p.priority;
  }
  return { entry };
}

const LOCAL_PROVIDERS = new Set([
  'meta',
  'ollama',
  'microsoft',
  'google',
  'alibaba',
  'mistral',
  'research',
]);

export class ModelPolicyStore {
  private data: StoreFile = { policy: DEFAULT_POLICY, entries: {} };

  constructor(
    private readonly zooFile: string,
    private readonly storeFile: string
  ) {
    this.load();
  }

  private load(): void {
    try {
      const raw = JSON.parse(
        fs.readFileSync(this.storeFile, 'utf8')
      ) as Partial<StoreFile>;
      const v = raw.policy ? validatePolicy(raw.policy) : {};
      this.data = {
        policy: v.policy ?? DEFAULT_POLICY,
        entries: raw.entries ?? {},
      };
    } catch {
      this.data = { policy: DEFAULT_POLICY, entries: {} };
    }
  }

  private save(): void {
    fs.mkdirSync(path.dirname(this.storeFile), { recursive: true });
    fs.writeFileSync(this.storeFile, JSON.stringify(this.data, null, 2));
  }

  getPolicy(): ModelPolicy {
    return this.data.policy;
  }

  setPolicy(input: unknown): { policy?: ModelPolicy; error?: string } {
    const v = validatePolicy(input);
    if (v.policy) {
      this.data.policy = v.policy;
      this.save();
    }
    return v;
  }

  /** Registry candidates merged with editable overrides. */
  entries(): ZooCandidate[] {
    let doc: {
      families?: Record<string, { candidates?: Record<string, string>[] }>;
    } = {};
    try {
      doc = parse(fs.readFileSync(this.zooFile, 'utf8')) ?? {};
    } catch {
      return [];
    }
    const out: ZooCandidate[] = [];
    for (const [family, def] of Object.entries(doc.families ?? {})) {
      for (const c of def.candidates ?? []) {
        const o = this.data.entries[c.id];
        const tier: 'local' | 'cloud' =
          c.harness === 'offline' || c.weights === 'open'
            ? 'local'
            : LOCAL_PROVIDERS.has(c.provider)
              ? 'local'
              : 'cloud';
        out.push({
          id: c.id,
          family,
          provider: c.provider,
          license: c.license,
          status: c.status,
          weights: c.weights,
          harness: c.harness,
          tier,
          displayName: o?.displayName ?? c.id,
          enabled: o?.enabled ?? c.status === 'registered',
          notes: o?.notes ?? '',
          priority: o?.priority ?? 100,
          overridden: Boolean(o),
        });
      }
    }
    return out;
  }

  updateEntry(
    id: string,
    input: unknown
  ): { entry?: ZooCandidate; error?: string } {
    const current = this.entries().find((e) => e.id === id);
    if (!current) return { error: 'unknown model entry' };
    const v = validateEntry(input);
    if (v.error || !v.entry) return { error: v.error };
    if (
      v.entry.enabled === true &&
      ['research-only', 'gated'].includes(current.status) &&
      this.data.policy.blockResearchOnly
    ) {
      return {
        error: `entry ${id} has status ${current.status}; disable blockResearchOnly in the policy first`,
      };
    }
    this.data.entries[id] = { ...(this.data.entries[id] ?? {}), ...v.entry };
    this.save();
    return { entry: this.entries().find((e) => e.id === id) };
  }
}
