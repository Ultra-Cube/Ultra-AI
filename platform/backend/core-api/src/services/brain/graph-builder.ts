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
 * Brain-Stack graph builder (CP-J1).
 *
 * Reads brain-stack/** from disk and produces a node/edge graph of memory
 * files, skills, agents, teams, components and engines.
 */
import fs from 'node:fs';
import path from 'node:path';

import { parse as parseYaml } from 'yaml';

import { ENGINE_CAPABILITIES } from '../engines/engine-matrix';
import { SkillsService } from '../skills/skills-service';

export type BrainNodeType =
  | 'memory'
  | 'skill'
  | 'agent'
  | 'team'
  | 'component'
  | 'engine';

export const BRAIN_NODE_TYPES: BrainNodeType[] = [
  'memory',
  'skill',
  'agent',
  'team',
  'component',
  'engine',
];

export type MetaValue = string | number | boolean | string[];

export interface BrainNode {
  id: string;
  label: string;
  type: BrainNodeType;
  group: string;
  size: number;
  color?: string;
  icon?: string;
  meta: Record<string, MetaValue>;
}

export interface BrainEdge {
  from: string;
  to: string;
  kind: string;
}

export interface BrainGraph {
  nodes: BrainNode[];
  edges: BrainEdge[];
  stats: { nodes: number; edges: number; byType: Record<string, number> };
}

export interface BuildOptions {
  types?: BrainNodeType[];
  includeDevin?: boolean;
  dataDir?: string;
}

export interface ForceNode {
  id: string;
  name: string;
  group: string;
  type: BrainNodeType;
  val: number;
  color: string;
  meta: Record<string, MetaValue>;
}

export interface ForceLink {
  source: string;
  target: string;
  kind: string;
}

export interface ForceGraph {
  nodes: ForceNode[];
  links: ForceLink[];
}

export const TYPE_COLORS: Record<BrainNodeType, string> = {
  memory: '#3fb950',
  skill: '#f97316',
  agent: '#fb923c',
  team: '#fbbf24',
  component: '#58a6ff',
  engine: '#a371f7',
};

const DEVIN_CAP = 300;

const clamp = (n: number) => Math.max(4, Math.min(20, Math.round(n)));

function toPosix(p: string): string {
  return p.split(path.sep).join('/');
}

function walkFiles(dir: string, recursive: boolean, depth = 0): string[] {
  if (depth > 6) return [];
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, e.name);
    if (e.isFile()) out.push(full);
    else if (e.isDirectory() && recursive)
      out.push(...walkFiles(full, true, depth + 1));
  }
  return out;
}

function readText(file: string): string {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

/** Adapter for 3d-force-graph style viewers: from/to -> source/target, size -> val, label -> name. */
export function toForceGraph(graph: BrainGraph): ForceGraph {
  return {
    nodes: graph.nodes.map((n) => ({
      id: n.id,
      name: n.label,
      group: n.group,
      type: n.type,
      val: n.size,
      color: n.color ?? TYPE_COLORS[n.type],
      meta: n.meta,
    })),
    links: graph.edges.map((e) => ({
      source: e.from,
      target: e.to,
      kind: e.kind,
    })),
  };
}

export function buildGraph(
  repoRoot: string,
  opts: BuildOptions = {}
): BrainGraph {
  const nodes = new Map<string, BrainNode>();
  const edges: BrainEdge[] = [];
  const addNode = (n: BrainNode) => {
    if (!nodes.has(n.id)) nodes.set(n.id, n);
  };
  const brain = path.join(repoRoot, 'brain-stack');
  const memRoot = path.join(brain, 'memory');

  // --- memory ---------------------------------------------------------
  const groups: Array<{ group: string; dir: string; recursive: boolean }> = [
    { group: 'project', dir: path.join(memRoot, 'project'), recursive: true },
    {
      group: 'planning',
      dir: path.join(memRoot, 'planning'),
      recursive: false,
    },
    { group: 'ops', dir: path.join(memRoot, 'ops'), recursive: true },
  ];
  const memFiles: Array<{ id: string; file: string }> = [];
  for (const g of groups) {
    const files = walkFiles(g.dir, g.recursive);
    if (files.length === 0) continue;
    const gid = `memory:${g.group}`;
    addNode({
      id: gid,
      label: g.group,
      type: 'memory',
      group: g.group,
      size: clamp(8 + Math.log2(files.length + 1) * 2),
      color: TYPE_COLORS.memory,
      meta: { files: files.length, synthetic: true },
    });
    for (const file of files) {
      const rel = toPosix(path.relative(memRoot, file));
      const id = `memory:${rel}`;
      let bytes = 0;
      try {
        bytes = fs.statSync(file).size;
      } catch {
        /* ignore */
      }
      addNode({
        id,
        label: path.basename(file),
        type: 'memory',
        group: g.group,
        size: clamp(4 + Math.log2(bytes + 1) / 1.5),
        color: TYPE_COLORS.memory,
        meta: { path: rel, bytes },
      });
      edges.push({ from: gid, to: id, kind: 'contains' });
      memFiles.push({ id, file });
    }
  }
  const byBase = new Map<string, string[]>();
  for (const m of memFiles) {
    const b = path.basename(m.file);
    byBase.set(b, [...(byBase.get(b) ?? []), m.id]);
  }
  for (const m of memFiles) {
    if (!m.file.endsWith('.md')) continue;
    const seen = new Set<string>();
    for (const match of readText(m.file).matchAll(/`([^`\n]+)`/g)) {
      const base = path.basename(match[1].trim());
      const targets = byBase.get(base);
      if (!targets || targets.length !== 1) continue;
      const to = targets[0];
      if (to === m.id || seen.has(to)) continue;
      seen.add(to);
      edges.push({ from: m.id, to, kind: 'links' });
    }
  }

  // --- skills ---------------------------------------------------------
  const skillsSvc = new SkillsService(
    repoRoot,
    path.join(opts.dataDir ?? repoRoot, 'skills-overrides.json')
  );
  const addSkills = (source: 'brain-stack' | 'devin', cap: number) => {
    for (const s of skillsSvc.list({ source }).slice(0, cap)) {
      const group =
        source === 'devin'
          ? 'devin'
          : (s.id.replace(/^brain-stack:/, '').split('/')[0] ?? 'skills');
      addNode({
        id: `skill:${s.id}`,
        label: s.name,
        type: 'skill',
        group,
        size: 6,
        color: s.color || TYPE_COLORS.skill,
        icon: s.icon,
        meta: {
          source,
          path: s.path,
          description: s.description,
          status: s.status,
          tags: s.tags,
        },
      });
    }
  };
  addSkills('brain-stack', Number.MAX_SAFE_INTEGER);
  if (opts.includeDevin) addSkills('devin', DEVIN_CAP);

  // --- agents ---------------------------------------------------------
  const agentsDir = path.join(brain, 'agents');
  for (const file of walkFiles(agentsDir, false)) {
    const name = path.basename(file);
    if (!name.endsWith('.md') || name === 'teams.md') continue;
    const slug = name.replace(/\.md$/, '');
    addNode({
      id: `agent:${slug}`,
      label: slug,
      type: 'agent',
      group: 'agent',
      size: 12,
      color: TYPE_COLORS.agent,
      meta: { path: toPosix(path.relative(repoRoot, file)) },
    });
  }

  // --- engines --------------------------------------------------------
  for (const [id, cap] of Object.entries(ENGINE_CAPABILITIES)) {
    addNode({
      id: `engine:${id}`,
      label: id,
      type: 'engine',
      group: cap.category,
      size: 12,
      color: TYPE_COLORS.engine,
      meta: { type: cap.type, category: cap.category },
    });
  }

  // --- teams ----------------------------------------------------------
  for (const file of walkFiles(path.join(agentsDir, 'teams'), false)) {
    if (!file.endsWith('.yaml')) continue;
    let doc: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = parseYaml(readText(file));
      if (parsed && typeof parsed === 'object')
        doc = parsed as Record<string, unknown>;
    } catch {
      doc = null;
    }
    if (!doc) continue;
    const slug = path.basename(file).replace(/\.yaml$/, '');
    const id = `team:${typeof doc.id === 'string' ? doc.id : slug}`;
    const strs = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string')
        : [];
    const trigger = doc.trigger as Record<string, unknown> | undefined;
    const members = strs(doc.members);
    addNode({
      id,
      label: typeof doc.name === 'string' ? doc.name : slug,
      type: 'team',
      group: 'team',
      size: clamp(12 + members.length),
      color: TYPE_COLORS.team,
      meta: {
        capabilities: strs(doc.capabilities),
        trigger: typeof trigger?.type === 'string' ? trigger.type : 'none',
        status: typeof doc.status === 'string' ? doc.status : 'unknown',
        runtime: typeof doc.runtime === 'string' ? doc.runtime : '',
      },
    });
    for (const m of members)
      edges.push({ from: id, to: `agent:${m}`, kind: 'member' });
    if (typeof doc.runtime === 'string')
      edges.push({ from: id, to: `engine:${doc.runtime}`, kind: 'runtime' });
  }

  // --- components -----------------------------------------------------
  try {
    const graph = JSON.parse(
      readText(path.join(memRoot, 'project', 'project.graph.json'))
    ) as {
      nodes?: Array<{ id?: string; path?: string }>;
      edges?: Array<{ from?: string; to?: string }>;
    };
    for (const n of graph.nodes ?? []) {
      if (!n.id) continue;
      addNode({
        id: `component:${n.id}`,
        label: n.id,
        type: 'component',
        group: (n.path ?? '').split('/').slice(0, 2).join('/') || 'component',
        size: 8,
        color: TYPE_COLORS.component,
        meta: { path: n.path ?? '' },
      });
    }
    for (const e of graph.edges ?? []) {
      if (e.from && e.to)
        edges.push({
          from: `component:${e.from}`,
          to: `component:${e.to}`,
          kind: 'depends',
        });
    }
  } catch {
    /* optional */
  }

  // --- filter + finalize ----------------------------------------------
  const allow = new Set<BrainNodeType>(
    opts.types && opts.types.length ? opts.types : BRAIN_NODE_TYPES
  );
  const outNodes = [...nodes.values()].filter((n) => allow.has(n.type));
  const ids = new Set(outNodes.map((n) => n.id));
  const edgeSeen = new Set<string>();
  const outEdges = edges.filter((e) => {
    if (!ids.has(e.from) || !ids.has(e.to)) return false;
    const k = `${e.from}\u0000${e.to}\u0000${e.kind}`;
    if (edgeSeen.has(k)) return false;
    edgeSeen.add(k);
    return true;
  });
  const byType: Record<string, number> = {};
  for (const n of outNodes) byType[n.type] = (byType[n.type] ?? 0) + 1;
  return {
    nodes: outNodes,
    edges: outEdges,
    stats: { nodes: outNodes.length, edges: outEdges.length, byType },
  };
}
