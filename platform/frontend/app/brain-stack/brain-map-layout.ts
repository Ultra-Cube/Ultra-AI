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

// Pure layout + helpers for the Brain-Stack map. No React, no DOM.
// Deterministic force-directed layout: grid-bucketed repulsion, springs,
// centre gravity, cooling schedule.

export type NodeType =
  | 'memory'
  | 'skill'
  | 'agent'
  | 'team'
  | 'component'
  | 'engine';

export const NODE_TYPES: NodeType[] = [
  'memory',
  'skill',
  'agent',
  'team',
  'component',
  'engine',
];

export type MetaValue = string | number | boolean | string[];

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  group: string;
  size: number;
  color?: string;
  icon?: string;
  meta: Record<string, MetaValue>;
}

export interface GraphEdge {
  from: string;
  to: string;
  kind: string;
}

export interface GraphStats {
  nodes: number;
  edges: number;
  byType: Record<string, number>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  stats: GraphStats;
}

export interface SimNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pinned: boolean;
}

export interface Layout {
  nodes: SimNode[];
  index: Map<string, number>;
  links: Array<[number, number]>;
  alpha: number;
  iteration: number;
  grid: Map<number, number[]>;
}

export interface LayoutParams {
  repulsion: number;
  cutoff: number;
  spring: number;
  restLength: number;
  gravity: number;
  damping: number;
  maxSpeed: number;
  maxPerCell: number;
  alphaDecay: number;
  alphaMin: number;
  energyMin: number;
}

export const DEFAULT_PARAMS: LayoutParams = {
  repulsion: 2400,
  cutoff: 280,
  spring: 0.05,
  restLength: 64,
  gravity: 0.008,
  damping: 0.6,
  maxSpeed: 30,
  maxPerCell: 48,
  alphaDecay: 0.985,
  alphaMin: 0.03,
  energyMin: 0.01,
};

export interface Transform {
  x: number;
  y: number;
  k: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function nodeRadius(size: number): number {
  const s = Number.isFinite(size) ? Math.min(20, Math.max(4, size)) : 6;
  return s;
}

/** Build a layout. `prev` positions (by id) seed continuity between filter changes. */
export function createLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  prev?: Map<string, { x: number; y: number }>
): Layout {
  const index = new Map<string, number>();
  const sim: SimNode[] = nodes.map((n, i) => {
    index.set(n.id, i);
    const p = prev?.get(n.id);
    const rnd = mulberry32(hash32(n.id));
    let x: number;
    let y: number;
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
      x = p.x;
      y = p.y;
    } else {
      const ang = i * 2.399963 + rnd() * 0.5;
      const rad = 16 * Math.sqrt(i + 1) + rnd() * 6;
      x = Math.cos(ang) * rad;
      y = Math.sin(ang) * rad;
    }
    return {
      id: n.id,
      x,
      y,
      vx: 0,
      vy: 0,
      r: nodeRadius(n.size),
      pinned: false,
    };
  });
  const links: Array<[number, number]> = [];
  const seen = new Set<string>();
  for (const e of edges) {
    const a = index.get(e.from);
    const b = index.get(e.to);
    if (a === undefined || b === undefined || a === b) continue;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seen.has(key)) continue;
    seen.add(key);
    links.push([a, b]);
  }
  return { nodes: sim, index, links, alpha: 1, iteration: 0, grid: new Map() };
}

export function reheat(layout: Layout, alpha = 0.3): void {
  layout.alpha = Math.max(layout.alpha, alpha);
}

export function isSettled(
  layout: Layout,
  p: LayoutParams = DEFAULT_PARAMS
): boolean {
  return layout.alpha < p.alphaMin;
}

function cellKey(cx: number, cy: number): number {
  return (cx + 32768) * 65536 + (cy + 32768);
}

/** One simulation step. Returns mean node speed (energy proxy). */
export function stepLayout(
  layout: Layout,
  p: LayoutParams = DEFAULT_PARAMS
): number {
  const { nodes, links, grid } = layout;
  const n = nodes.length;
  if (n === 0) {
    layout.alpha = 0;
    return 0;
  }
  const alpha = layout.alpha;
  const cell = p.cutoff;
  const cutoff2 = cell * cell;

  grid.clear();
  for (let i = 0; i < n; i++) {
    const nd = nodes[i];
    const key = cellKey(Math.floor(nd.x / cell), Math.floor(nd.y / cell));
    const bucket = grid.get(key);
    if (bucket) bucket.push(i);
    else grid.set(key, [i]);
  }

  // Repulsion (neighbouring cells only, bounded per cell).
  for (let i = 0; i < n; i++) {
    const a = nodes[i];
    const cx = Math.floor(a.x / cell);
    const cy = Math.floor(a.y / cell);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const bucket = grid.get(cellKey(cx + ox, cy + oy));
        if (!bucket) continue;
        const lim = Math.min(bucket.length, p.maxPerCell);
        for (let t = 0; t < lim; t++) {
          const j = bucket[t];
          if (j <= i) continue;
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          if (d2 >= cutoff2) continue;
          if (d2 < 0.01) {
            dx = ((i * 7919 + j) % 13) - 6 || 1;
            dy = ((i + j * 104729) % 11) - 5 || 1;
            d2 = dx * dx + dy * dy;
          }
          const d = Math.sqrt(d2);
          const minD = a.r + b.r + 2;
          let f = (p.repulsion / Math.max(d2, 25)) * alpha;
          if (d < minD) f += (minD - d) * 0.3;
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }
    }
  }

  // Springs.
  for (let k = 0; k < links.length; k++) {
    const a = nodes[links[k][0]];
    const b = nodes[links[k][1]];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
    const rest = p.restLength + a.r + b.r;
    const f = ((d - rest) / d) * p.spring * Math.max(alpha, 0.2);
    const fx = dx * f;
    const fy = dy * f;
    a.vx += fx;
    a.vy += fy;
    b.vx -= fx;
    b.vy -= fy;
  }

  // Gravity, integrate.
  let energy = 0;
  for (let i = 0; i < n; i++) {
    const nd = nodes[i];
    if (nd.pinned) {
      nd.vx = 0;
      nd.vy = 0;
      continue;
    }
    nd.vx -= nd.x * p.gravity * alpha;
    nd.vy -= nd.y * p.gravity * alpha;
    nd.vx *= p.damping;
    nd.vy *= p.damping;
    const sp = Math.sqrt(nd.vx * nd.vx + nd.vy * nd.vy);
    if (sp > p.maxSpeed) {
      nd.vx = (nd.vx / sp) * p.maxSpeed;
      nd.vy = (nd.vy / sp) * p.maxSpeed;
    }
    nd.x += nd.vx;
    nd.y += nd.vy;
    if (!Number.isFinite(nd.x) || !Number.isFinite(nd.y)) {
      nd.x = 0;
      nd.y = 0;
      nd.vx = 0;
      nd.vy = 0;
    }
    energy += Math.abs(nd.vx) + Math.abs(nd.vy);
  }
  layout.iteration++;
  layout.alpha *= p.alphaDecay;
  const mean = energy / n;
  if (mean < p.energyMin && layout.iteration > 20) layout.alpha = 0;
  return mean;
}

/** Run up to `maxIter` steps (or until settled). Returns iterations executed. */
export function runLayout(
  layout: Layout,
  maxIter = 400,
  p: LayoutParams = DEFAULT_PARAMS
): number {
  let it = 0;
  while (it < maxIter && !isSettled(layout, p)) {
    stepLayout(layout, p);
    it++;
  }
  return it;
}

export function computeBounds(nodes: SimNode[]): Bounds {
  if (nodes.length === 0) return { minX: -50, minY: -50, maxX: 50, maxY: 50 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    if (n.x - n.r < minX) minX = n.x - n.r;
    if (n.y - n.r < minY) minY = n.y - n.r;
    if (n.x + n.r > maxX) maxX = n.x + n.r;
    if (n.y + n.r > maxY) maxY = n.y + n.r;
  }
  return { minX, minY, maxX, maxY };
}

export function fitTransform(
  b: Bounds,
  w: number,
  h: number,
  pad = 40
): Transform {
  const bw = Math.max(b.maxX - b.minX, 1);
  const bh = Math.max(b.maxY - b.minY, 1);
  const k = Math.min(
    4,
    Math.max(0.05, Math.min((w - pad * 2) / bw, (h - pad * 2) / bh))
  );
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return { k, x: w / 2 - cx * k, y: h / 2 - cy * k };
}

export function centerOn(
  x: number,
  y: number,
  w: number,
  h: number,
  k: number
): Transform {
  return { k, x: w / 2 - x * k, y: h / 2 - y * k };
}

export function zoomAt(
  t: Transform,
  factor: number,
  px: number,
  py: number
): Transform {
  const k = Math.min(8, Math.max(0.05, t.k * factor));
  const f = k / t.k;
  return { k, x: px - (px - t.x) * f, y: py - (py - t.y) * f };
}

export function buildAdjacency(edges: GraphEdge[]): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  const add = (a: string, b: string) => {
    let s = adj.get(a);
    if (!s) {
      s = new Set();
      adj.set(a, s);
    }
    s.add(b);
  };
  for (const e of edges) {
    if (e.from === e.to) continue;
    add(e.from, e.to);
    add(e.to, e.from);
  }
  return adj;
}

export function nodeSearchText(n: GraphNode): string {
  const parts: string[] = [n.label, n.id, n.group, n.type];
  for (const v of Object.values(n.meta || {})) {
    parts.push(Array.isArray(v) ? v.join(' ') : String(v));
  }
  return parts.join(' ').toLowerCase();
}

export function matchSet(nodes: GraphNode[], query: string): Set<string> {
  const q = query.trim().toLowerCase();
  const out = new Set<string>();
  if (!q) return out;
  for (const n of nodes) if (nodeSearchText(n).includes(q)) out.add(n.id);
  return out;
}

export function groupByType(
  nodes: GraphNode[]
): Array<[NodeType, GraphNode[]]> {
  const m = new Map<NodeType, GraphNode[]>();
  for (const n of nodes) {
    const arr = m.get(n.type);
    if (arr) arr.push(n);
    else m.set(n.type, [n]);
  }
  return NODE_TYPES.filter((t) => m.has(t)).map((t) => [
    t,
    (m.get(t) as GraphNode[])
      .slice()
      .sort((a, b) => a.label.localeCompare(b.label)),
  ]);
}
