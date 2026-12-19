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

'use client';

// Interactive 3D view of the Brain-Stack graph, rendered with 3d-force-graph
// (three.js + d3-force-3d). The library touches `window`, so it is imported
// dynamically on the client only.
import type { ForceGraph3DInstance } from '3d-force-graph';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import * as THREE from 'three';

import './brain-map-3d.css';
import {
  ACCENT_3D,
  LINK_COLORS_3D,
  LINK_COLOR_FALLBACK,
  TYPE_COLORS_3D,
  clamp,
  formatClock,
  nodeRadius3D,
} from './brain-map-3d';
import { NODE_TYPES, type MetaValue, type NodeType } from './brain-map-layout';

type NodeObject = object;
type LinkObject = object;

const GRAPH_URL = '/api/core/brain-stack/graph';
const MEMORY_URL = '/api/core/brain-stack/memory-file';
const POLL_MS = 15000;
const FALLBACK_BG = '#14161a';
const INK = '#e8eaf0';
const AUTO_ROTATE_RAD_PER_S = 0.05;

interface ForceNode {
  id: string;
  name: string;
  group: string;
  type: NodeType;
  val: number;
  color?: string;
  meta?: Record<string, MetaValue>;
}
interface ForceLinkIn {
  source: string;
  target: string;
  kind?: string;
}
interface ForceData {
  nodes: ForceNode[];
  links: ForceLinkIn[];
}
/** Node as held by the force engine (positions are added by the library). */
type UNode = ForceNode & { x?: number; y?: number; z?: number };

function metaStr(n: ForceNode, key: string): string {
  const v = n.meta?.[key];
  if (v === undefined || v === null) return '';
  return Array.isArray(v) ? v.join(', ') : String(v);
}

function metaList(n: ForceNode, key: string): string[] {
  const v: MetaValue | undefined = n.meta?.[key];
  if (v === undefined || v === null || v === '') return [];
  return Array.isArray(v) ? v.map(String) : [String(v)];
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function readBackground(): string {
  try {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg')
      .trim();
    return raw || FALLBACK_BG;
  } catch {
    return FALLBACK_BG;
  }
}

function rgba(hex: string, alpha: number): string {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${alpha})`;
}

function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch] ?? ch
  );
}

function nodeColor(n: ForceNode): string {
  return TYPE_COLORS_3D[n.type] ?? n.color ?? '#9ca3af';
}

function asUNode(n: NodeObject): UNode {
  return n as unknown as UNode;
}

function endOf(v: unknown, lookup: Map<string, UNode>): UNode | undefined {
  if (v && typeof v === 'object') return v as UNode;
  return typeof v === 'string' ? lookup.get(v) : undefined;
}

function graphSignature(d: ForceData): string {
  const n = d.nodes
    .map((x) => `${x.id}|${x.type}|${x.val}|${x.color ?? ''}|${x.name}`)
    .sort()
    .join('\n');
  const l = d.links
    .map((x) => `${x.source}>${x.target}|${x.kind ?? ''}`)
    .sort()
    .join('\n');
  return `${n}\n#\n${l}`;
}

function makeLabel(
  text: string,
  color: string
): { sprite: THREE.Sprite; dispose: () => void } {
  const label = text.length > 30 ? `${text.slice(0, 29)}…` : text;
  const scale = 2;
  const font = `${13 * scale}px system-ui, -apple-system, Segoe UI, sans-serif`;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let w = 64;
  const h = 24 * scale;
  if (ctx) {
    ctx.font = font;
    w = Math.ceil(ctx.measureText(label).width) + 16 * scale;
  }
  canvas.width = w;
  canvas.height = h;
  if (ctx) {
    ctx.font = font;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20,22,26,0.82)';
    ctx.strokeStyle = rgba(color, 0.9);
    ctx.lineWidth = 2;
    const r = 8 * scale;
    ctx.beginPath();
    ctx.moveTo(r, 1);
    ctx.arcTo(w - 1, 1, w - 1, h - 1, r);
    ctx.arcTo(w - 1, h - 1, 1, h - 1, r);
    ctx.arcTo(1, h - 1, 1, 1, r);
    ctx.arcTo(1, 1, w - 1, 1, r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText(label, 8 * scale, h / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const worldH = 9;
  sprite.scale.set((w / h) * worldH, worldH, 1);
  sprite.renderOrder = 20;
  return {
    sprite,
    dispose: () => {
      tex.dispose();
      mat.dispose();
    },
  };
}

interface NodeObj {
  group: THREE.Group;
  core: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  glow: THREE.Mesh;
  glowMat: THREE.MeshBasicMaterial;
  r: number;
  label: null | { sprite: THREE.Sprite; dispose: () => void };
}

interface StyleState {
  selectedId: string | null;
  hoverId: string | null;
  matches: Set<string>;
  searchActive: boolean;
  enabled: Set<NodeType>;
  adjacency: Map<string, Set<string>>;
  reduced: boolean;
}

interface SceneApi {
  reset(): void;
  fit(): void;
  flyTo(id: string): void;
  rotate(dTheta: number, dPhi: number): void;
  zoom(factor: number): void;
}

type MemState =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'error'; error: string }
  | { state: 'ok'; text: string; bytes: number; truncated: boolean };

export default function BrainMap3D() {
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [engineFailed, setEngineFailed] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [includeDevin, setIncludeDevin] = useState(false);
  const [graph, setGraph] = useState<ForceData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const [error, setError] = useState('');
  const [pollError, setPollError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [enabled, setEnabled] = useState<Set<NodeType>>(
    () => new Set<NodeType>(NODE_TYPES)
  );
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mem, setMem] = useState<MemState>({ state: 'idle' });
  const [copied, setCopied] = useState('');

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<ForceGraph3DInstance | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);
  const [retryTick, setRetryTick] = useState(0);

  // Imperative engine state (kept out of React state on purpose).
  const nodeMap = useRef<Map<string, UNode>>(new Map());
  const objs = useRef<Map<string, NodeObj>>(new Map());
  const sigRef = useRef('');
  const fittedRef = useRef(false);
  const rotateRef = useRef(true);
  const flyUntil = useRef(0);
  const styleRef = useRef<StyleState | null>(null);
  const restyleRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    setMounted(true);
    setReduced(prefersReducedMotion());
    setWebgl(webglAvailable());
  }, []);

  /* ------------------------------------------------------------- data */
  const load = useCallback(
    async (silent: boolean) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      const seq = ++seqRef.current;
      if (!silent) setBusy(true);
      try {
        const res = await fetch(
          `${GRAPH_URL}?format=force&includeDevin=${includeDevin ? 1 : 0}`,
          { signal: ac.signal, cache: 'no-store' }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ForceData;
        if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.links)) {
          throw new Error('Unexpected response');
        }
        if (seq !== seqRef.current) return;
        setGraph(data);
        setStatus('ready');
        setError('');
        setPollError(false);
        setUpdatedAt(new Date());
      } catch (err) {
        if (ac.signal.aborted || seq !== seqRef.current) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (silent) setPollError(true);
        else {
          setError(msg);
          setStatus((s) => (s === 'ready' ? s : 'error'));
          setPollError(true);
        }
      } finally {
        if (seq === seqRef.current) setBusy(false);
      }
    },
    [includeDevin]
  );

  useEffect(() => {
    if (!mounted) return;
    void load(false);
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void load(true);
    }, POLL_MS);
    return () => {
      window.clearInterval(id);
      abortRef.current?.abort();
    };
  }, [mounted, load, retryTick]);

  const retry = useCallback(() => {
    setStatus('loading');
    setError('');
    setRetryTick((t) => t + 1);
  }, []);

  const nodes = useMemo(() => graph?.nodes ?? [], [graph]);
  const byId = useMemo(() => {
    const m = new Map<string, ForceNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);
  const adjacency = useMemo(() => {
    const m = new Map<string, Set<string>>();
    const add = (a: string, b: string) => {
      let s = m.get(a);
      if (!s) {
        s = new Set();
        m.set(a, s);
      }
      s.add(b);
    };
    for (const l of graph?.links ?? []) {
      if (l.source === l.target) continue;
      add(l.source, l.target);
      add(l.target, l.source);
    }
    return m;
  }, [graph]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const n of nodes) c[n.type] = (c[n.type] || 0) + 1;
    return c;
  }, [nodes]);
  const searchActive = search.trim().length > 0;
  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = new Set<string>();
    if (!q) return out;
    for (const n of nodes) {
      if (
        n.name.toLowerCase().includes(q) ||
        n.id.toLowerCase().includes(q) ||
        n.group.toLowerCase().includes(q) ||
        n.type.includes(q)
      )
        out.add(n.id);
    }
    return out;
  }, [nodes, search]);

  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;

  useEffect(() => {
    if (selectedId && graph && !byId.has(selectedId)) setSelectedId(null);
  }, [selectedId, graph, byId]);

  const connected = useMemo(() => {
    if (!selected) return [] as ForceNode[];
    const out: ForceNode[] = [];
    adjacency.get(selected.id)?.forEach((id) => {
      const n = byId.get(id);
      if (n) out.push(n);
    });
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }, [selected, adjacency, byId]);

  // Memory file preview.
  const memPath = selected?.type === 'memory' ? metaStr(selected, 'path') : '';
  useEffect(() => {
    if (!memPath) {
      setMem({ state: 'idle' });
      return;
    }
    const ac = new AbortController();
    setMem({ state: 'loading' });
    fetch(`${MEMORY_URL}?path=${encodeURIComponent(memPath)}`, {
      signal: ac.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as {
          text?: string;
          bytes?: number;
          truncated?: boolean;
        };
        setMem({
          state: 'ok',
          text: j.text ?? '',
          bytes: j.bytes ?? 0,
          truncated: !!j.truncated,
        });
      })
      .catch((err: unknown) => {
        if (ac.signal.aborted) return;
        setMem({
          state: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
      });
    return () => ac.abort();
  }, [memPath]);

  /* ----------------------------------------------------------- engine */
  // Keep the latest style inputs where the engine callbacks can read them.
  styleRef.current = {
    selectedId,
    hoverId,
    matches,
    searchActive,
    enabled,
    adjacency,
    reduced,
  };

  useEffect(() => {
    if (!mounted || webgl !== true) return;
    const stage = stageRef.current;
    if (!stage) return;
    let cancelled = false;
    let raf = 0;
    let ro: ResizeObserver | null = null;
    let fg: ForceGraph3DInstance | null = null;
    const sphere = new THREE.SphereGeometry(1, 24, 18);
    const objMap = objs.current;

    const ensureObj = (n: UNode): NodeObj => {
      const have = objMap.get(n.id);
      if (have) return have;
      const color = new THREE.Color(nodeColor(n));
      const r = nodeRadius3D(n.val);
      const coreMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.05,
        transparent: true,
      });
      const core = new THREE.Mesh(sphere, coreMat);
      core.scale.setScalar(r);
      const glowMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glow = new THREE.Mesh(sphere, glowMat);
      glow.scale.setScalar(r * 1.9);
      glow.raycast = () => undefined;
      const group = new THREE.Group();
      group.add(glow);
      group.add(core);
      const o: NodeObj = {
        group,
        core,
        coreMat,
        glow,
        glowMat,
        r,
        label: null,
      };
      objMap.set(n.id, o);
      return o;
    };

    const disposeObj = (o: NodeObj) => {
      o.coreMat.dispose();
      o.glowMat.dispose();
      o.label?.dispose();
    };

    const restyle = () => {
      const s = styleRef.current;
      if (!s) return;
      const nb = s.selectedId ? s.adjacency.get(s.selectedId) : undefined;
      nodeMap.current.forEach((n, id) => {
        const o = ensureObj(n);
        const visible = s.enabled.has(n.type);
        o.group.visible = visible;
        const isSel = id === s.selectedId;
        const isHover = id === s.hoverId;
        const isNb = !!nb && nb.has(id);
        const isHit = s.searchActive && s.matches.has(id);
        let dim = 1;
        if (s.searchActive && !isHit) dim = 0.14;
        else if (s.selectedId && !isSel && !isNb) dim = 0.3;
        o.coreMat.opacity = dim;
        o.coreMat.emissiveIntensity = isSel
          ? 1.5
          : isHover || isHit
            ? 1
            : isNb
              ? 0.65
              : 0.35;
        o.glowMat.opacity =
          (isSel ? 0.38 : isHover || isHit ? 0.26 : isNb ? 0.16 : 0.08) * dim;
        o.core.scale.setScalar(
          o.r * (isSel ? 1.3 : isHover || isHit ? 1.15 : 1)
        );
        o.glow.scale.setScalar(o.r * (isSel ? 2.7 : 1.9));
        const wantLabel =
          isSel ||
          isHover ||
          isHit ||
          ((n.type === 'team' || n.type === 'engine') && dim > 0.3);
        if (wantLabel && !o.label) {
          o.label = makeLabel(n.name, nodeColor(n));
          o.label.sprite.position.set(0, o.r + 7, 0);
          o.group.add(o.label.sprite);
        }
        if (o.label) {
          o.label.sprite.visible = wantLabel && visible;
          o.label.sprite.material.opacity = Math.max(dim, 0.5);
        }
      });
    };
    restyleRef.current = restyle;

    const isEnabled = (n: UNode | undefined) =>
      !!n && !!styleRef.current?.enabled.has(n.type);

    const linkAlpha = (a: UNode | undefined, b: UNode | undefined) => {
      const s = styleRef.current;
      if (!s || !a || !b) return 0.35;
      if (s.selectedId)
        return a.id === s.selectedId || b.id === s.selectedId ? 0.95 : 0.08;
      if (s.searchActive) {
        const ma = s.matches.has(a.id);
        const mb = s.matches.has(b.id);
        return ma && mb ? 0.85 : ma || mb ? 0.4 : 0.06;
      }
      return 0.7;
    };
    const touchesSel = (a: UNode | undefined, b: UNode | undefined) => {
      const sel = styleRef.current?.selectedId;
      return !!sel && (a?.id === sel || b?.id === sel);
    };

    const applyLinkStyle = (g: ForceGraph3DInstance) => {
      const ends = (l: LinkObject) => {
        const lk = l as unknown as { source: unknown; target: unknown };
        return [
          endOf(lk.source, nodeMap.current),
          endOf(lk.target, nodeMap.current),
        ] as const;
      };
      g.linkVisibility((l) => {
        const [a, b] = ends(l);
        return isEnabled(a) && isEnabled(b);
      })
        .linkColor((l) => {
          const [a, b] = ends(l);
          const kind = (l as unknown as { kind?: string }).kind ?? '';
          if (touchesSel(a, b)) return rgba(ACCENT_3D, 0.95);
          return rgba(
            LINK_COLORS_3D[kind] ?? LINK_COLOR_FALLBACK,
            linkAlpha(a, b)
          );
        })
        .linkWidth((l) => {
          const [a, b] = ends(l);
          return touchesSel(a, b) ? 3.2 : 1.6;
        })
        .linkDirectionalParticles((l) => {
          const [a, b] = ends(l);
          return touchesSel(a, b) ? 4 : 0;
        });
    };

    const orbit = (dTheta: number, dPhi: number) => {
      const g = fg;
      if (!g) return;
      const cam = g.camera();
      const ctl = g.controls() as unknown as { target: THREE.Vector3 };
      const v = cam.position.clone().sub(ctl.target);
      const sph = new THREE.Spherical().setFromVector3(v);
      sph.theta += dTheta;
      sph.phi = clamp(sph.phi + dPhi, 0.05, Math.PI - 0.05);
      v.setFromSpherical(sph).add(ctl.target);
      g.cameraPosition({ x: v.x, y: v.y, z: v.z });
    };

    const fit = (ms: number) => {
      fg?.zoomToFit(ms, 20, (n) => isEnabled(asUNode(n)));
    };

    let last = performance.now();
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const s = styleRef.current;
      if (!s) return;
      if (rotateRef.current && !s.reduced && t > flyUntil.current) {
        orbit(AUTO_ROTATE_RAD_PER_S * dt, 0);
      }
      if (s.selectedId && !s.reduced) {
        const o = objMap.get(s.selectedId);
        if (o) o.glow.scale.setScalar(o.r * (2.7 + Math.sin(t / 330) * 0.18));
      }
    };

    void import('3d-force-graph')
      .then((mod) => {
        if (cancelled) return;
        const Ctor = mod.default;
        let g: ForceGraph3DInstance;
        try {
          g = Ctor({
            controlType: 'trackball',
            rendererConfig: { antialias: true, powerPreference: 'default' },
          })(stage);
        } catch {
          setEngineFailed(true);
          return;
        }
        fg = g;
        fgRef.current = g;
        g.backgroundColor(readBackground())
          .showNavInfo(false)
          .width(stage.clientWidth || 600)
          .height(stage.clientHeight || 400)
          .nodeId('id')
          .nodeRelSize(1)
          .nodeVal(1)
          .nodeResolution(12)
          .nodeOpacity(1)
          .nodeVisibility((n) => isEnabled(asUNode(n)))
          .nodeThreeObject((n) => ensureObj(asUNode(n)).group)
          .nodeLabel((n) => {
            const u = asUNode(n);
            return `<div class="b3d-tip">${escapeHtml(u.name)}<small>${escapeHtml(u.type)}</small></div>`;
          })
          .linkOpacity(1)
          .linkResolution(6)
          .linkDirectionalParticleWidth(2.4)
          .linkDirectionalParticleSpeed(0.008)
          .linkDirectionalParticleColor(() => ACCENT_3D)
          .d3AlphaDecay(0.03)
          .d3VelocityDecay(0.32)
          .warmupTicks(60)
          .cooldownTime(9000)
          .onNodeHover((n) => {
            setHoverId(n ? asUNode(n).id : null);
            stage.style.cursor = n ? 'pointer' : 'grab';
          })
          .onNodeClick((n) => setSelectedId(asUNode(n).id))
          .onBackgroundClick(() => setSelectedId(null))
          .onEngineStop(() => {
            if (!fittedRef.current) {
              fittedRef.current = true;
              fit(700);
            }
          });
        // Cluster tuning: stronger repulsion, short "contains" springs.
        const charge = g.d3Force('charge') as
          | {
              strength: (v: number) => unknown;
              distanceMax?: (v: number) => unknown;
            }
          | undefined;
        charge?.strength(-28);
        charge?.distanceMax?.(160);
        const link = g.d3Force('link') as
          | {
              distance: (f: (l: object) => number) => unknown;
              strength: (f: (l: object) => number) => unknown;
            }
          | undefined;
        const kindOf = (l: object) => (l as { kind?: string }).kind;
        link?.distance((l) => (kindOf(l) === 'contains' ? 14 : 30));
        link?.strength((l) => (kindOf(l) === 'contains' ? 0.9 : 0.25));
        applyLinkStyle(g);

        const stopRotate = () => {
          rotateRef.current = false;
        };
        stage.addEventListener('pointerdown', stopRotate);
        stage.addEventListener('wheel', stopRotate, { passive: true });
        ro = new ResizeObserver(() => {
          g.width(stage.clientWidth || 600).height(stage.clientHeight || 400);
        });
        ro.observe(stage);

        apiRef.current = {
          reset() {
            rotateRef.current = true;
            fit(700);
          },
          fit() {
            fit(600);
          },
          flyTo(id: string) {
            const n = nodeMap.current.get(id);
            if (!n || n.x === undefined) return;
            rotateRef.current = false;
            const x = n.x;
            const y = n.y ?? 0;
            const z = n.z ?? 0;
            const d = Math.hypot(x, y, z);
            const k = d > 1 ? 1 + 85 / d : 1;
            flyUntil.current = performance.now() + 1100;
            g.cameraPosition(
              d > 1 ? { x: x * k, y: y * k, z: z * k } : { x, y, z: z + 85 },
              { x, y, z },
              900
            );
          },
          rotate(dTheta, dPhi) {
            rotateRef.current = false;
            orbit(dTheta, dPhi);
          },
          zoom(factor) {
            rotateRef.current = false;
            const cam = g.camera();
            const ctl = g.controls() as unknown as { target: THREE.Vector3 };
            const v = cam.position
              .clone()
              .sub(ctl.target)
              .multiplyScalar(factor)
              .add(ctl.target);
            g.cameraPosition({ x: v.x, y: v.y, z: v.z });
          },
        };
        raf = requestAnimationFrame(tick);
        setEngineReady(true);
      })
      .catch(() => {
        if (!cancelled) setEngineFailed(true);
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      apiRef.current = null;
      restyleRef.current = () => undefined;
      setEngineReady(false);
      sigRef.current = '';
      fittedRef.current = false;
      if (fg) {
        try {
          fg.pauseAnimation();
          fg.graphData({ nodes: [], links: [] });
          const r = fg.renderer();
          r.dispose();
          r.forceContextLoss();
        } catch {
          /* ignore */
        }
        fg._destructor?.();
      }
      fgRef.current = null;
      objMap.forEach(disposeObj);
      objMap.clear();
      nodeMap.current.clear();
      sphere.dispose();
      stage.replaceChildren();
    };
  }, [mounted, webgl]);

  // Push graph data into the engine (keeps positions of existing nodes).
  useEffect(() => {
    const g = fgRef.current;
    if (!engineReady || !g || !graph) return;
    const map = nodeMap.current;
    const incoming = new Set<string>();
    const nextNodes: UNode[] = [];
    for (const n of graph.nodes) {
      incoming.add(n.id);
      const have = map.get(n.id);
      if (have) {
        Object.assign(have, n);
        nextNodes.push(have);
      } else {
        const fresh: UNode = { ...n };
        map.set(n.id, fresh);
        nextNodes.push(fresh);
      }
    }
    map.forEach((_, id) => {
      if (incoming.has(id)) return;
      map.delete(id);
      const o = objs.current.get(id);
      if (o) {
        o.coreMat.dispose();
        o.glowMat.dispose();
        o.label?.dispose();
        objs.current.delete(id);
      }
    });
    const sig = graphSignature(graph);
    if (sig === sigRef.current) return;
    sigRef.current = sig;
    // Rebuild objects of nodes whose look changed.
    objs.current.forEach((o, id) => {
      const n = map.get(id);
      if (!n) return;
      const wantR = nodeRadius3D(n.val);
      if (
        wantR !== o.r ||
        o.coreMat.color.getHexString() !==
          new THREE.Color(nodeColor(n)).getHexString()
      ) {
        o.coreMat.dispose();
        o.glowMat.dispose();
        o.label?.dispose();
        objs.current.delete(id);
      }
    });
    const links = graph.links
      .filter((l) => incoming.has(l.source) && incoming.has(l.target))
      .map((l) => ({ source: l.source, target: l.target, kind: l.kind }));
    g.nodeThreeObject(g.nodeThreeObject());
    g.graphData({ nodes: nextNodes as unknown as NodeObject[], links });
    restyleRef.current();
  }, [graph, engineReady]);

  // Restyle on selection / hover / search / filter changes.
  useEffect(() => {
    const g = fgRef.current;
    if (!engineReady || !g) return;
    restyleRef.current();
    g.linkColor(g.linkColor())
      .linkWidth(g.linkWidth())
      .linkVisibility(g.linkVisibility());
  }, [engineReady, selectedId, hoverId, matches, searchActive, enabled, graph]);

  useEffect(() => {
    const g = fgRef.current;
    if (!engineReady || !g) return;
    g.linkDirectionalParticles(g.linkDirectionalParticles());
    g.nodeVisibility(g.nodeVisibility());
  }, [engineReady, selectedId, enabled]);

  // Fly to a node chosen via click (the panel flies explicitly).
  useEffect(() => {
    if (selectedId) apiRef.current?.flyTo(selectedId);
  }, [selectedId]);

  /* ------------------------------------------------------------- ui */
  const toggleType = useCallback((t: NodeType) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  }, []);

  const selectFromPanel = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const copyPath = useCallback((p: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(p)
        .then(() => setCopied('Path copied'))
        .catch(() => setCopied('Copy failed'));
      window.setTimeout(() => setCopied(''), 1500);
    }
  }, []);

  const onKeyDown = useCallback((e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      setSelectedId(null);
      return;
    }
    if (e.target !== wrapRef.current) return;
    const api = apiRef.current;
    if (!api) return;
    const step = 0.14;
    switch (e.key) {
      case 'ArrowLeft':
        api.rotate(step, 0);
        break;
      case 'ArrowRight':
        api.rotate(-step, 0);
        break;
      case 'ArrowUp':
        api.rotate(0, -step);
        break;
      case 'ArrowDown':
        api.rotate(0, step);
        break;
      case '+':
      case '=':
        api.zoom(0.85);
        break;
      case '-':
      case '_':
        api.zoom(1.18);
        break;
      default:
        return;
    }
    e.preventDefault();
  }, []);

  const hovered = hoverId ? (byId.get(hoverId) ?? null) : null;
  const shown = nodes.filter((n) => enabled.has(n.type)).length;
  const empty = status === 'ready' && nodes.length === 0;
  const noGl = webgl === false || engineFailed;
  const fallback = (
    <div className="b3d-overlay" role="alert">
      <span className="b3d-err">
        3D view is unavailable (WebGL could not start).
      </span>
      <span>Use the 2D Map tab to explore the Brain Stack graph instead.</span>
    </div>
  );

  const panel = !selected ? (
    <aside className="b3d-panel" aria-label="Node details">
      <p className="b3d-muted">
        Click a node to see details. Drag to rotate, scroll to zoom, right-drag
        to pan.
      </p>
    </aside>
  ) : (
    <aside className="b3d-panel" aria-label={`Details for ${selected.name}`}>
      <h3>{selected.name}</h3>
      <div className="b3d-muted">
        <span
          className="b3d-swatch"
          style={{ background: TYPE_COLORS_3D[selected.type] }}
        />{' '}
        {selected.type} · {selected.group}
      </div>

      {selected.type === 'memory' && (
        <>
          <dl>
            <dt>Path</dt>
            <dd>
              <code>{memPath || '—'}</code>
            </dd>
          </dl>
          {memPath && (
            <button
              className="b3d-btn"
              type="button"
              onClick={() => copyPath(memPath)}
              aria-label="Copy memory path"
            >
              Copy path
            </button>
          )}
          {mem.state === 'loading' && (
            <p className="b3d-muted">Loading file…</p>
          )}
          {mem.state === 'error' && (
            <p className="b3d-err">Could not load file: {mem.error}</p>
          )}
          {mem.state === 'ok' && (
            <>
              {mem.truncated && (
                <p className="b3d-muted">
                  Truncated; showing the first part of {mem.bytes} bytes.
                </p>
              )}
              <pre
                className="b3d-pre"
                tabIndex={0}
                aria-label="Memory file contents"
              >
                {mem.text || '(empty)'}
              </pre>
            </>
          )}
        </>
      )}

      {selected.type === 'skill' && (
        <>
          <dl>
            <dt>Name</dt>
            <dd>{metaStr(selected, 'name') || selected.name}</dd>
            <dt>Description</dt>
            <dd>{metaStr(selected, 'description') || '—'}</dd>
            <dt>Source</dt>
            <dd>{metaStr(selected, 'source') || '—'}</dd>
            <dt>Colour</dt>
            <dd>
              {selected.color ? (
                <>
                  <span
                    className="b3d-swatch"
                    style={{ background: selected.color }}
                  />{' '}
                  {selected.color}
                </>
              ) : (
                '—'
              )}
            </dd>
          </dl>
          <Link
            className="b3d-btn"
            href={`/skills?q=${encodeURIComponent(selected.name)}`}
          >
            Open in Skills →
          </Link>
        </>
      )}

      {(selected.type === 'agent' || selected.type === 'team') && (
        <dl>
          <dt>Members</dt>
          <dd>{metaList(selected, 'members').join(', ') || '—'}</dd>
          <dt>Capabilities</dt>
          <dd>{metaList(selected, 'capabilities').join(', ') || '—'}</dd>
        </dl>
      )}

      {selected.type === 'component' && (
        <dl>
          <dt>Package</dt>
          <dd>
            <code>
              {metaStr(selected, 'path') || metaStr(selected, 'package') || '—'}
            </code>
          </dd>
        </dl>
      )}

      {selected.type === 'engine' && (
        <dl>
          <dt>Category</dt>
          <dd>{metaStr(selected, 'category') || selected.group || '—'}</dd>
          <dt>Type</dt>
          <dd>{metaStr(selected, 'type') || '—'}</dd>
        </dl>
      )}

      <div style={{ marginTop: 10 }}>
        <strong>Connected ({connected.length})</strong>
        {connected.length === 0 ? (
          <p className="b3d-muted">No connections.</p>
        ) : (
          <ul className="b3d-links">
            {connected.slice(0, 100).map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="b3d-item"
                  onClick={() => selectFromPanel(c.id)}
                  aria-label={`Fly to ${c.type} ${c.name}`}
                >
                  <span
                    className="b3d-swatch"
                    style={{ background: TYPE_COLORS_3D[c.type] }}
                  />
                  {c.name}
                  <span className="b3d-muted"> {c.type}</span>
                </button>
              </li>
            ))}
            {connected.length > 100 && (
              <li className="b3d-muted">+{connected.length - 100} more</li>
            )}
          </ul>
        )}
      </div>
      <div className="b3d-sr" role="status" aria-live="polite">
        Selected {selected.type} {selected.name}
      </div>
      {copied && <p className="b3d-muted">{copied}</p>}
    </aside>
  );

  return (
    <section
      className="b3d"
      aria-label="Brain stack 3D map"
      onKeyDown={onKeyDown}
    >
      <div className="b3d-bar" role="group" aria-label="3D map filters">
        {NODE_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            className="b3d-chip"
            aria-pressed={enabled.has(t)}
            aria-label={`${t} nodes, ${counts[t] || 0}`}
            onClick={() => toggleType(t)}
          >
            <span
              className="b3d-swatch"
              style={{ background: TYPE_COLORS_3D[t] }}
            />
            {t} {counts[t] || 0}
          </button>
        ))}
        <input
          className="b3d-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search nodes…"
          aria-label="Search nodes"
        />
        <span className="b3d-muted" role="status" aria-live="polite">
          {searchActive
            ? `${matches.size} match${matches.size === 1 ? '' : 'es'}`
            : `${shown} of ${nodes.length} nodes`}
        </span>
        <button
          type="button"
          className="b3d-btn"
          onClick={() => apiRef.current?.reset()}
          aria-label="Reset view"
        >
          Reset view
        </button>
        <button
          type="button"
          className="b3d-btn"
          onClick={() => apiRef.current?.fit()}
          aria-label="Fit graph to view"
        >
          Fit
        </button>
        <label className="b3d-check">
          <input
            type="checkbox"
            checked={includeDevin}
            onChange={(e) => setIncludeDevin(e.target.checked)}
          />
          include Devin skills
        </label>
        <span
          className={`b3d-live${pollError || status !== 'ready' ? ' off' : ''}`}
          role="status"
          aria-live="off"
        >
          <span className="b3d-dot" aria-hidden="true" />
          {pollError && updatedAt
            ? `Live paused · last update ${formatClock(updatedAt)}`
            : updatedAt
              ? `Live · updated ${formatClock(updatedAt)}`
              : 'Live'}
          {busy ? ' · loading…' : ''}
        </span>
      </div>

      <div className="b3d-body">
        <div
          className="b3d-canvas"
          ref={wrapRef}
          tabIndex={0}
          role="application"
          aria-label="3D graph. Arrow keys rotate, plus and minus zoom, Escape clears selection."
        >
          {!noGl && <div className="b3d-stage" ref={stageRef} />}
          {mounted && noGl && fallback}

          {(!mounted || (status === 'loading' && !graph)) && !noGl && (
            <div className="b3d-overlay" role="status">
              Loading 3D graph…
            </div>
          )}
          {status === 'error' && !graph && (
            <div className="b3d-overlay" role="alert">
              <span className="b3d-err">Could not load graph: {error}</span>
              <button type="button" className="b3d-btn" onClick={retry}>
                Retry
              </button>
            </div>
          )}
          {empty && (
            <div className="b3d-overlay" role="status">
              No nodes to show.
            </div>
          )}
          {hovered && (
            <span className="b3d-sr" aria-live="off">
              {hovered.name} {hovered.type}
            </span>
          )}
          <div className="b3d-hint" aria-hidden="true">
            drag: rotate · wheel: zoom · right-drag: pan · click: select
          </div>
        </div>
        {panel}
      </div>
    </section>
  );
}
