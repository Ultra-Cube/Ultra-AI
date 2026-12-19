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
 * Brain-stack registry loaders — read-only parsers for the YAML/markdown
 * artifacts under `brain-stack/`. No caching across calls; registries are
 * small enough that fresh reads keep behaviour predictable.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { parse as parseYaml } from 'yaml';

export interface EnvironmentSpec {
  /** File stem, e.g. "development". */
  name: string;
  /** Absolute path of the source markdown file. */
  path: string;
  domain?: string;
  skills_whitelist?: string[];
  skills_blacklist?: string[];
  token_budget?: number;
  model_prefs?: Record<string, unknown>;
  workflow?: string[];
  device_budget?: Record<string, unknown>;
  apps?: string[];
  gates?: string[];
}

export interface ModelCandidate {
  id: string;
  family: string;
  provider?: string;
  tier?: string;
  runtime?: string;
  status?: string;
  strengths?: string[];
  specialties?: string[];
  max_complexity?: string;
  cost_tier?: string;
  data_class?: string;
  requires_env?: string;
  ollama_tag?: string;
}

export interface ModelZoo {
  default_family: string;
  /** family name → candidates */
  families: Record<string, ModelCandidate[]>;
}

export interface CapabilityEntry {
  id: string;
  capability?: string;
  skills?: string[];
  agents?: string[];
  environments?: string[];
  models?: string[];
  tools?: string[];
  routes?: string[];
  [key: string]: unknown;
}

export interface CapabilityMap {
  schema_version?: string;
  updated?: string;
  entries: CapabilityEntry[];
}

function parseFrontmatter(file: string): Record<string, unknown> {
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const parsed = parseYaml(m[1]);
  return parsed && typeof parsed === 'object'
    ? (parsed as Record<string, unknown>)
    : {};
}

function asStringArray(v: unknown): string[] | undefined {
  return Array.isArray(v)
    ? v.filter((x): x is string => typeof x === 'string')
    : undefined;
}

function asNumber(v: unknown): number | undefined {
  return typeof v === 'number' ? v : undefined;
}

/** Load one environment spec from brain-stack/environments/<name>.md. */
export function loadEnvironment(
  repoRoot: string,
  name: string
): EnvironmentSpec | null {
  const path = join(repoRoot, 'brain-stack', 'environments', `${name}.md`);
  if (!existsSync(path)) return null;
  const fm = parseFrontmatter(path);
  const spec: EnvironmentSpec = { name, path };
  if (typeof fm.domain === 'string') spec.domain = fm.domain;
  const wl = asStringArray(fm.skills_whitelist);
  if (wl) spec.skills_whitelist = wl;
  const bl = asStringArray(fm.skills_blacklist);
  if (bl) spec.skills_blacklist = bl;
  const tb = asNumber(fm.token_budget);
  if (tb !== undefined) spec.token_budget = tb;
  if (fm.model_prefs && typeof fm.model_prefs === 'object') {
    spec.model_prefs = fm.model_prefs as Record<string, unknown>;
  }
  const wf = asStringArray(fm.workflow);
  if (wf) spec.workflow = wf;
  if (fm.device_budget && typeof fm.device_budget === 'object') {
    spec.device_budget = fm.device_budget as Record<string, unknown>;
  }
  const apps = asStringArray(fm.apps);
  if (apps) spec.apps = apps;
  const gates = asStringArray(fm.gates);
  if (gates) spec.gates = gates;
  return spec;
}

/** List all environment names available under brain-stack/environments/. */
export function listEnvironments(repoRoot: string): string[] {
  const dir = join(repoRoot, 'brain-stack', 'environments');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort();
}

/** Load model-zoo.yaml into a flat family→candidates map. */
export function loadModelZoo(repoRoot: string): ModelZoo | null {
  const path = join(repoRoot, 'brain-stack', 'models', 'model-zoo.yaml');
  if (!existsSync(path)) return null;
  const doc = parseYaml(readFileSync(path, 'utf8')) as {
    families?: Record<string, { candidates?: Record<string, unknown>[] }>;
    routing?: { default_family?: string };
  };
  if (!doc?.families) return null;
  const families: Record<string, ModelCandidate[]> = {};
  for (const [name, fam] of Object.entries(doc.families)) {
    families[name] = (fam.candidates ?? []).map((c) => ({
      id: String(c.id ?? ''),
      family: name,
      provider: typeof c.provider === 'string' ? c.provider : undefined,
      tier: typeof c.tier === 'string' ? c.tier : undefined,
      runtime: typeof c.runtime === 'string' ? c.runtime : undefined,
      status: typeof c.status === 'string' ? c.status : undefined,
      strengths: asStringArray(c.strengths),
      specialties: asStringArray(c.specialties),
      max_complexity:
        typeof c.max_complexity === 'string' ? c.max_complexity : undefined,
      cost_tier: typeof c.cost_tier === 'string' ? c.cost_tier : undefined,
      data_class: typeof c.data_class === 'string' ? c.data_class : undefined,
      requires_env:
        typeof c.requires_env === 'string' ? c.requires_env : undefined,
      ollama_tag: typeof c.ollama_tag === 'string' ? c.ollama_tag : undefined,
    }));
  }
  return {
    default_family: doc.routing?.default_family ?? 'llm',
    families,
  };
}

/** Load capability-map.yaml (hand-authored initial artifact, CP-W6). */
export function loadCapabilityMap(repoRoot: string): CapabilityMap | null {
  const path = join(
    repoRoot,
    'brain-stack',
    'capabilities',
    'capability-map.yaml'
  );
  if (!existsSync(path)) return null;
  const doc = parseYaml(readFileSync(path, 'utf8')) as Record<string, unknown>;
  const entries = doc?.entries ?? doc?.capabilities;
  const list = Array.isArray(entries)
    ? (entries as CapabilityEntry[])
    : entries && typeof entries === 'object'
      ? Object.entries(entries as Record<string, unknown>).map(([id, v]) => ({
          id,
          ...(v && typeof v === 'object' ? (v as object) : {}),
        }))
      : [];
  return {
    schema_version:
      typeof doc?.schema_version === 'string' ? doc.schema_version : undefined,
    updated: typeof doc?.updated === 'string' ? doc.updated : undefined,
    entries: list,
  };
}
