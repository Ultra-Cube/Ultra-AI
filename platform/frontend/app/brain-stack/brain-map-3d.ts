// Pure helpers for the 3D Brain-Stack view. No React, no three.js, no DOM.
// Deterministic 3D force layout (O(n^2) repulsion with typed arrays, springs,
// gravity, per-type z "layer" attraction) plus small camera/colour helpers.
import { BRAIN_TYPE_COLORS } from './brain-palette';
import {
  hash32,
  type GraphEdge,
  type GraphNode,
  type NodeType,
} from './brain-map-layout';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Shared Brain-Stack palette (brain-palette.ts). */
export const TYPE_COLORS_3D: Record<NodeType, string> = BRAIN_TYPE_COLORS;

/** Slight z offsets so each type forms its own shell/layer. */
export const TYPE_LAYER_Z: Record<NodeType, number> = {
  memory: -22,
  agent: -11,
  team: 0,
  skill: 11,
  component: 22,
  engine: 33,
};

export const ACCENT_3D = '#f97316';
export const EDGE_COLOR_3D = '#6b7280';

/** World-space sphere radius for a node `size` (4..20). */
export function nodeRadius3D(size: number): number {
  const s = Number.isFinite(size) ? Math.min(20, Math.max(4, size)) : 6;
  return 0.6 + s * 0.1;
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

export interface Layout3DOptions {
  repulsion?: number;
  spring?: number;
  restLength?: number;
  gravity?: number;
  layerGravity?: number;
  iterations?: number;
}

const DEFAULTS = {
  repulsion: 70,
  spring: 0.08,
  restLength: 9,
  gravity: 0.02,
  layerGravity: 0.05,
};

/**
 * Compute 3D positions. If `prev` contains positions for some ids and the
 * number of new nodes is not larger than the number of known ones, known nodes
 * stay pinned and only new nodes are placed (near their neighbours) and
 * relaxed. Otherwise a full run is done, seeded from `prev` where available.
 */
export function layoutGraph3D(
  nodes: GraphNode[],
  edges: GraphEdge[],
  prev?: Map<string, Vec3>,
  opts: Layout3DOptions = {}
): Map<string, Vec3> {
  const n = nodes.length;
  const out = new Map<string, Vec3>();
  if (n === 0) return out;
  const o = { ...DEFAULTS, ...opts };

  const index = new Map<string, number>();
  for (let i = 0; i < n; i++) index.set(nodes[i].id, i);

  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const z = new Float64Array(n);
  const vx = new Float64Array(n);
  const vy = new Float64Array(n);
  const vz = new Float64Array(n);
  const fx = new Float64Array(n);
  const fy = new Float64Array(n);
  const fz = new Float64Array(n);
  const rad = new Float64Array(n);
  const zt = new Float64Array(n);
  const have = new Uint8Array(n);
  let existing = 0;
  for (let i = 0; i < n; i++) {
    rad[i] = nodeRadius3D(nodes[i].size);
    zt[i] = TYPE_LAYER_Z[nodes[i].type] ?? 0;
    const p = prev?.get(nodes[i].id);
    if (
      p &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      Number.isFinite(p.z)
    ) {
      x[i] = p.x;
      y[i] = p.y;
      z[i] = p.z;
      have[i] = 1;
      existing++;
    }
  }

  // Links (deduplicated) and adjacency for neighbour placement.
  const linkA: number[] = [];
  const linkB: number[] = [];
  const nbrs: number[][] = Array.from({ length: n }, () => []);
  const seen = new Set<number>();
  for (const e of edges) {
    const a = index.get(e.from);
    const b = index.get(e.to);
    if (a === undefined || b === undefined || a === b) continue;
    const key = a < b ? a * 1048576 + b : b * 1048576 + a;
    if (seen.has(key)) continue;
    seen.add(key);
    linkA.push(a);
    linkB.push(b);
    nbrs[a].push(b);
    nbrs[b].push(a);
  }
  const m = linkA.length;

  const newCount = n - existing;
  const incremental = existing > 0 && newCount <= existing;
  if (incremental && newCount === 0) {
    for (let i = 0; i < n; i++)
      out.set(nodes[i].id, { x: x[i], y: y[i], z: z[i] });
    return out;
  }
  const pinned = new Uint8Array(n);
  if (incremental) for (let i = 0; i < n; i++) pinned[i] = have[i];

  // Place nodes without a position: near placed neighbours, else on a shell.
  const placed = Uint8Array.from(have);
  const r0 = 14 * Math.cbrt(n);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      if (placed[i]) continue;
      const rnd = mulberry32(hash32(nodes[i].id));
      let cx = 0;
      let cy = 0;
      let cz = 0;
      let c = 0;
      for (const j of nbrs[i]) {
        if (!placed[j]) continue;
        cx += x[j];
        cy += y[j];
        cz += z[j];
        c++;
      }
      const u = rnd() * 2 - 1;
      const th = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      if (c > 0) {
        const j = 5 + rnd() * 3;
        x[i] = cx / c + s * Math.cos(th) * j;
        y[i] = cy / c + s * Math.sin(th) * j;
        z[i] = cz / c + u * j;
        placed[i] = 1;
      } else if (pass === 1 || nbrs[i].length === 0) {
        const rr = r0 * (0.4 + 0.6 * rnd());
        x[i] = s * Math.cos(th) * rr;
        y[i] = s * Math.sin(th) * rr;
        z[i] = u * rr * 0.5 + zt[i] * 0.5;
        placed[i] = 1;
      }
    }
  }

  const iters =
    opts.iterations ??
    (incremental ? 90 : n <= 200 ? 260 : n <= 600 ? 160 : 100);
  let alpha = incremental ? 0.5 : 1;
  const decay = Math.pow(0.02 / alpha, 1 / Math.max(1, iters));
  const cut2 = 160 * 160;
  const damping = 0.6;
  const maxSpeed = 6;

  for (let it = 0; it < iters; it++) {
    fx.fill(0);
    fy.fill(0);
    fz.fill(0);
    for (let i = 0; i < n; i++) {
      const xi = x[i];
      const yi = y[i];
      const zi = z[i];
      const ri = rad[i];
      const pi = pinned[i];
      for (let j = i + 1; j < n; j++) {
        if (pi && pinned[j]) continue;
        const dx = x[j] - xi;
        const dy = y[j] - yi;
        const dz = z[j] - zi;
        const d2 = dx * dx + dy * dy + dz * dz + 0.01;
        if (d2 > cut2) continue;
        const d = Math.sqrt(d2);
        let f = (o.repulsion * alpha) / Math.max(d2, 1);
        const minD = ri + rad[j] + 1.5;
        if (d < minD) f += (minD - d) * 0.4;
        const k = f / d;
        const ax = dx * k;
        const ay = dy * k;
        const az = dz * k;
        fx[i] -= ax;
        fy[i] -= ay;
        fz[i] -= az;
        fx[j] += ax;
        fy[j] += ay;
        fz[j] += az;
      }
    }
    const sa = Math.max(alpha, 0.3);
    for (let l = 0; l < m; l++) {
      const a = linkA[l];
      const b = linkB[l];
      const dx = x[b] - x[a];
      const dy = y[b] - y[a];
      const dz = z[b] - z[a];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
      const rest = o.restLength + rad[a] + rad[b];
      const k = ((d - rest) / d) * o.spring * sa;
      fx[a] += dx * k;
      fy[a] += dy * k;
      fz[a] += dz * k;
      fx[b] -= dx * k;
      fy[b] -= dy * k;
      fz[b] -= dz * k;
    }
    for (let i = 0; i < n; i++) {
      if (pinned[i]) continue;
      fx[i] -= x[i] * o.gravity;
      fy[i] -= y[i] * o.gravity;
      fz[i] -= (z[i] - zt[i]) * o.layerGravity;
      let ux = (vx[i] + fx[i]) * damping;
      let uy = (vy[i] + fy[i]) * damping;
      let uz = (vz[i] + fz[i]) * damping;
      const sp = Math.sqrt(ux * ux + uy * uy + uz * uz);
      if (sp > maxSpeed) {
        const q = maxSpeed / sp;
        ux *= q;
        uy *= q;
        uz *= q;
      }
      vx[i] = ux;
      vy[i] = uy;
      vz[i] = uz;
      x[i] += ux;
      y[i] += uy;
      z[i] += uz;
    }
    alpha *= decay;
  }

  // Centre a full run on the origin.
  if (!incremental) {
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (let i = 0; i < n; i++) {
      mx += x[i];
      my += y[i];
      mz += z[i];
    }
    mx /= n;
    my /= n;
    mz /= n;
    for (let i = 0; i < n; i++) {
      x[i] -= mx;
      y[i] -= my;
      z[i] -= mz;
    }
  }
  for (let i = 0; i < n; i++) {
    const ok =
      Number.isFinite(x[i]) && Number.isFinite(y[i]) && Number.isFinite(z[i]);
    out.set(
      nodes[i].id,
      ok ? { x: x[i], y: y[i], z: z[i] } : { x: 0, y: 0, z: 0 }
    );
  }
  return out;
}

export interface BoundingSphere {
  cx: number;
  cy: number;
  cz: number;
  r: number;
}

/** Cheap bounding sphere (centroid + max distance, plus per-point padding). */
export function boundingSphere(
  points: Array<Vec3 & { r?: number }>
): BoundingSphere {
  if (points.length === 0) return { cx: 0, cy: 0, cz: 0, r: 50 };
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (const p of points) {
    cx += p.x;
    cy += p.y;
    cz += p.z;
  }
  cx /= points.length;
  cy /= points.length;
  cz /= points.length;
  let r = 0;
  for (const p of points) {
    const d = Math.hypot(p.x - cx, p.y - cy, p.z - cz) + (p.r ?? 0);
    if (d > r) r = d;
  }
  return { cx, cy, cz, r: Math.max(r, 5) };
}

/** Camera distance so a sphere of radius `r` fits the view. */
export function fitDistance(r: number, fovDeg: number, aspect: number): number {
  const vf = (fovDeg * Math.PI) / 180;
  const hf = 2 * Math.atan(Math.tan(vf / 2) * Math.max(aspect, 0.2));
  const half = Math.min(vf, hf) / 2;
  return Math.min(6000, Math.max(8, (r / Math.sin(half)) * 1.08));
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Signatures to detect whether node ids / edges changed between polls. */
export function graphSignature(
  nodes: GraphNode[],
  edges: GraphEdge[]
): { nodes: string; edges: string } {
  const ids = nodes.map((n) => n.id).sort();
  const es = edges.map((e) => `${e.from}>${e.to}`).sort();
  return { nodes: ids.join('\u0001'), edges: es.join('\u0001') };
}

export function formatClock(d: Date): string {
  const p = (v: number) => String(v).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
