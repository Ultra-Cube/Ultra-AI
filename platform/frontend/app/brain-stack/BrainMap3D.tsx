'use client';

// Interactive 3D view of the Brain-Stack graph (three.js via @react-three/fiber).
// Orbit/pan/zoom controls are implemented here (no drei dependency).
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import Link from 'next/link';
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import './brain-map-3d.css';
import {
  ACCENT_3D,
  EDGE_COLOR_3D,
  TYPE_COLORS_3D,
  boundingSphere,
  clamp,
  fitDistance,
  formatClock,
  graphSignature,
  layoutGraph3D,
  nodeRadius3D,
  type Vec3,
} from './brain-map-3d';
import {
  NODE_TYPES,
  buildAdjacency,
  matchSet,
  type GraphData,
  type GraphNode,
  type MetaValue,
  type NodeType,
} from './brain-map-layout';

const GRAPH_URL = '/api/core/brain-stack/graph';
const MEMORY_URL = '/api/core/brain-stack/memory-file';
const POLL_MS = 15000;
const NODE_CAP = 4096;
const EDGE_CAP = 20000;
const DEFAULT_THETA = 0.6;
const DEFAULT_PHI = 1.25;
const FALLBACK_BG = '#14161a';

function metaStr(n: GraphNode, key: string): string {
  const v = n.meta?.[key];
  if (v === undefined || v === null) return '';
  return Array.isArray(v) ? v.join(', ') : String(v);
}

function metaList(n: GraphNode, key: string): string[] {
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

/* ------------------------------------------------------------------ scene */

interface SceneApi {
  reset(): void;
  fit(): void;
  flyTo(id: string): void;
  rotate(dTheta: number, dPhi: number): void;
  zoom(factor: number): void;
}

interface SceneProps {
  graph: GraphData | null;
  visibleTypes: Set<NodeType>;
  matches: Set<string>;
  searchActive: boolean;
  selectedId: string | null;
  adjacency: Map<string, Set<string>>;
  reducedMotion: boolean;
  apiRef: MutableRefObject<SceneApi | null>;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

interface Item {
  id: string;
  type: NodeType;
  r: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  s: number;
  leaving: boolean;
}

function readBackground(): THREE.Color {
  try {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg')
      .trim();
    return new THREE.Color(raw || FALLBACK_BG);
  } catch {
    return new THREE.Color(FALLBACK_BG);
  }
}

function Scene(props: SceneProps) {
  const { gl, camera, scene } = useThree();
  const P = useRef(props);
  P.current = props;

  const items = useRef<Map<string, Item>>(new Map());
  const edgePairs = useRef<Array<[string, string]>>([]);
  const sig = useRef({ nodes: '', edges: '' });
  const hoverRef = useRef<string | null>(null);
  const bg = useRef(new THREE.Color(FALLBACK_BG));
  const slots = useRef<Item[][]>(NODE_TYPES.map(() => []));

  const cam = useRef({
    theta: DEFAULT_THETA,
    phi: DEFAULT_PHI,
    dist: 220,
    gDist: 220,
    target: new THREE.Vector3(),
    gTarget: new THREE.Vector3(),
    interacted: false,
    px: 0,
    py: 0,
    inside: false,
    dirty: false,
    drag: null as null | {
      x: number;
      y: number;
      sx: number;
      sy: number;
      pan: boolean;
      moved: boolean;
    },
  });

  const objs = useMemo(() => {
    const group = new THREE.Group();
    const geo = new THREE.SphereGeometry(1, 18, 14);
    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.45,
      metalness: 0.05,
    });
    const meshes = NODE_TYPES.map(() => {
      const mesh = new THREE.InstancedMesh(geo, mat, NODE_CAP);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.setColorAt(0, new THREE.Color('#ffffff'));
      mesh.count = 0;
      mesh.frustumCulled = false;
      // Instances move every frame; a huge static sphere keeps raycasting valid.
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
      group.add(mesh);
      return mesh;
    });
    const lineGeo = new THREE.BufferGeometry();
    const linePos = new THREE.BufferAttribute(
      new Float32Array(EDGE_CAP * 6),
      3
    );
    const lineCol = new THREE.BufferAttribute(
      new Float32Array(EDGE_CAP * 6),
      3
    );
    linePos.setUsage(THREE.DynamicDrawUsage);
    lineCol.setUsage(THREE.DynamicDrawUsage);
    lineGeo.setAttribute('position', linePos);
    lineGeo.setAttribute('color', lineCol);
    lineGeo.setDrawRange(0, 0);
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    lines.frustumCulled = false;
    group.add(lines);
    const haloGeo = new THREE.SphereGeometry(1, 24, 16);
    const haloMat = new THREE.MeshBasicMaterial({
      color: ACCENT_3D,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.visible = false;
    halo.raycast = () => undefined;
    group.add(halo);
    return {
      group,
      geo,
      mat,
      meshes,
      lineGeo,
      lineMat,
      lines,
      haloGeo,
      haloMat,
      halo,
    };
  }, []);

  useEffect(() => {
    return () => {
      objs.geo.dispose();
      objs.mat.dispose();
      objs.lineGeo.dispose();
      objs.lineMat.dispose();
      objs.haloGeo.dispose();
      objs.haloMat.dispose();
      for (const m of objs.meshes) m.dispose();
    };
  }, [objs]);

  useEffect(() => {
    const c = readBackground();
    bg.current = c;
    scene.background = c;
  }, [scene]);

  const computeFit = useCallback(() => {
    const p = P.current;
    const pts: Array<Vec3 & { r: number }> = [];
    items.current.forEach((it) => {
      if (it.leaving || !p.visibleTypes.has(it.type)) return;
      pts.push({ x: it.tx, y: it.ty, z: it.tz, r: it.r });
    });
    const bs = boundingSphere(pts);
    const persp = camera as THREE.PerspectiveCamera;
    const aspect =
      gl.domElement.clientWidth / Math.max(1, gl.domElement.clientHeight);
    return {
      center: new THREE.Vector3(bs.cx, bs.cy, bs.cz),
      dist: fitDistance(bs.r, persp.fov || 50, aspect),
    };
  }, [camera, gl]);

  const fitTo = useCallback(
    (snap: boolean) => {
      const f = computeFit();
      const c = cam.current;
      c.gTarget.copy(f.center);
      c.gDist = f.dist;
      if (snap) {
        c.target.copy(f.center);
        c.dist = f.dist;
      }
    },
    [computeFit]
  );

  /* ---- sync graph -> items (new / removed nodes animate) ---- */
  const graph = props.graph;
  useEffect(() => {
    if (!graph) return;
    const map = items.current;
    const s = graphSignature(graph.nodes, graph.edges);
    const nodesChanged = s.nodes !== sig.current.nodes;
    sig.current = s;
    const valid = new Set(graph.nodes.map((n) => n.id));
    edgePairs.current = graph.edges
      .filter((e) => e.from !== e.to && valid.has(e.from) && valid.has(e.to))
      .map((e) => [e.from, e.to] as [string, string]);
    if (!nodesChanged) return;

    const first = map.size === 0;
    const prev = new Map<string, Vec3>();
    map.forEach((it) => {
      if (!it.leaving) prev.set(it.id, { x: it.tx, y: it.ty, z: it.tz });
    });
    const pos = layoutGraph3D(graph.nodes, graph.edges, prev);
    let added = 0;
    let removed = 0;
    for (const n of graph.nodes) {
      const p = pos.get(n.id) ?? { x: 0, y: 0, z: 0 };
      const ex = map.get(n.id);
      if (ex) {
        ex.tx = p.x;
        ex.ty = p.y;
        ex.tz = p.z;
        ex.type = n.type;
        ex.r = nodeRadius3D(n.size);
        ex.leaving = false;
      } else {
        added++;
        map.set(n.id, {
          id: n.id,
          type: n.type,
          r: nodeRadius3D(n.size),
          x: p.x,
          y: p.y,
          z: p.z,
          tx: p.x,
          ty: p.y,
          tz: p.z,
          s: first ? 1 : 0,
          leaving: false,
        });
      }
    }
    map.forEach((it) => {
      if (!valid.has(it.id) && !it.leaving) {
        it.leaving = true;
        removed++;
      }
    });
    if (first) {
      map.forEach((it) => {
        it.x = it.tx;
        it.y = it.ty;
        it.z = it.tz;
      });
      fitTo(true);
    } else if (added + removed > Math.max(8, graph.nodes.length * 0.25)) {
      fitTo(false);
    }
  }, [graph, fitTo]);

  /* ---- picking ---- */
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const pick = useCallback(
    (px: number, py: number): Item | null => {
      const w = gl.domElement.clientWidth || 1;
      const h = gl.domElement.clientHeight || 1;
      ndc.set((px / w) * 2 - 1, -(py / h) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      let bestD = Infinity;
      let best: Item | null = null;
      for (let t = 0; t < objs.meshes.length; t++) {
        const mesh = objs.meshes[t];
        if (mesh.count === 0) continue;
        const hits = raycaster.intersectObject(mesh, false);
        const h0 = hits[0];
        if (h0 && h0.instanceId !== undefined && h0.distance < bestD) {
          const it = slots.current[t][h0.instanceId];
          if (it) {
            bestD = h0.distance;
            best = it;
          }
        }
      }
      return best;
    },
    [gl, camera, raycaster, ndc, objs]
  );

  /* ---- DOM controls ---- */
  useEffect(() => {
    const el = gl.domElement;
    const c = cam.current;
    el.style.touchAction = 'none';
    const rel = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      const q = rel(e);
      c.drag = {
        x: e.clientX,
        y: e.clientY,
        sx: e.clientX,
        sy: e.clientY,
        pan: e.button === 2 || e.button === 1 || e.shiftKey,
        moved: false,
      };
      c.px = q.x;
      c.py = q.y;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };
    const onMove = (e: PointerEvent) => {
      const q = rel(e);
      c.px = q.x;
      c.py = q.y;
      c.inside = true;
      c.dirty = true;
      const d = c.drag;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 4)
        return;
      d.moved = true;
      c.interacted = true;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
      el.style.cursor = 'grabbing';
      if (d.pan) {
        const persp = camera as THREE.PerspectiveCamera;
        const k =
          (2 * c.dist * Math.tan(((persp.fov || 50) * Math.PI) / 360)) /
          Math.max(1, el.clientHeight);
        const right = new THREE.Vector3().setFromMatrixColumn(
          camera.matrixWorld,
          0
        );
        const up = new THREE.Vector3().setFromMatrixColumn(
          camera.matrixWorld,
          1
        );
        const shift = right
          .multiplyScalar(-dx * k)
          .add(up.multiplyScalar(dy * k));
        c.target.add(shift);
        c.gTarget.add(shift);
      } else {
        c.theta -= dx * 0.006;
        c.phi = clamp(c.phi - dy * 0.006, 0.05, Math.PI - 0.05);
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = c.drag;
      c.drag = null;
      el.style.cursor = hoverRef.current ? 'pointer' : 'grab';
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (d && !d.moved && e.button === 0) {
        const q = rel(e);
        const it = pick(q.x, q.y);
        P.current.onSelect(it ? it.id : null);
      }
    };
    const onLeave = () => {
      c.inside = false;
      if (hoverRef.current !== null) {
        hoverRef.current = null;
        P.current.onHover(null);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      c.interacted = true;
      c.gDist = clamp(c.gDist * Math.exp(e.deltaY * 0.0012), 4, 6000);
    };
    const onCtx = (e: Event) => e.preventDefault();
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('contextmenu', onCtx);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('contextmenu', onCtx);
    };
  }, [gl, camera, pick]);

  /* ---- imperative API ---- */
  useEffect(() => {
    const c = cam.current;
    props.apiRef.current = {
      reset() {
        c.theta = DEFAULT_THETA;
        c.phi = DEFAULT_PHI;
        c.interacted = false;
        fitTo(false);
      },
      fit() {
        fitTo(false);
      },
      flyTo(id: string) {
        const it = items.current.get(id);
        if (!it) return;
        c.interacted = true;
        c.gTarget.set(it.tx, it.ty, it.tz);
        c.gDist = clamp(Math.min(c.gDist, 70), 20, 6000);
      },
      rotate(dTheta: number, dPhi: number) {
        c.interacted = true;
        c.theta += dTheta;
        c.phi = clamp(c.phi + dPhi, 0.05, Math.PI - 0.05);
      },
      zoom(factor: number) {
        c.interacted = true;
        c.gDist = clamp(c.gDist * factor, 4, 6000);
      },
    };
    const ref = props.apiRef;
    return () => {
      ref.current = null;
    };
  }, [fitTo, props.apiRef]);

  /* ---- per-frame update ---- */
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const baseColors = useMemo(
    () => NODE_TYPES.map((t) => new THREE.Color(TYPE_COLORS_3D[t])),
    []
  );
  const edgeBase = useMemo(() => new THREE.Color(EDGE_COLOR_3D), []);
  const accent = useMemo(() => new THREE.Color(ACCENT_3D), []);
  const white = useMemo(() => new THREE.Color('#ffffff'), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = P.current;
    const c = cam.current;
    const elapsed = state.clock.elapsedTime;

    if (!c.interacted && !p.reducedMotion && !c.drag) c.theta += dt * 0.08;
    const k = 1 - Math.exp(-dt * 6);
    c.dist += (c.gDist - c.dist) * k;
    c.target.lerp(c.gTarget, k);
    const sp = Math.sin(c.phi);
    camera.position.set(
      c.target.x + c.dist * sp * Math.sin(c.theta),
      c.target.y + c.dist * Math.cos(c.phi),
      c.target.z + c.dist * sp * Math.cos(c.theta)
    );
    camera.lookAt(c.target);
    camera.updateMatrixWorld();

    // Animate items.
    const e = 1 - Math.exp(-dt * 5);
    const map = items.current;
    const dead: string[] = [];
    map.forEach((it) => {
      it.x += (it.tx - it.x) * e;
      it.y += (it.ty - it.y) * e;
      it.z += (it.tz - it.z) * e;
      it.s += ((it.leaving ? 0 : 1) - it.s) * Math.min(1, e * 1.3);
      if (it.leaving && it.s < 0.02) dead.push(it.id);
    });
    for (const id of dead) map.delete(id);

    // Fill instance buffers.
    const sel = p.selectedId;
    const nb = sel ? p.adjacency.get(sel) : undefined;
    const hov = hoverRef.current;
    const arrs = slots.current;
    for (const a of arrs) a.length = 0;
    map.forEach((it) => {
      if (!p.visibleTypes.has(it.type)) return;
      const ti = NODE_TYPES.indexOf(it.type);
      if (ti >= 0 && arrs[ti].length < NODE_CAP) arrs[ti].push(it);
    });
    let selItem: Item | null = null;
    for (let t = 0; t < NODE_TYPES.length; t++) {
      const mesh = objs.meshes[t];
      const arr = arrs[t];
      for (let i = 0; i < arr.length; i++) {
        const it = arr[i];
        const isSel = it.id === sel;
        const isHit = p.searchActive && p.matches.has(it.id);
        let scale = it.r * it.s;
        if (isSel) {
          scale *= 1.5;
          selItem = it;
        } else if (it.id === hov) scale *= 1.25;
        else if (isHit) scale *= 1.2;
        dummy.position.set(it.x, it.y, it.z);
        dummy.scale.setScalar(Math.max(scale, 0.0001));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        let dim = 1;
        if (p.searchActive && !isHit) dim = 0.16;
        else if (sel && !isSel && !(nb && nb.has(it.id))) dim = 0.45;
        tmp.copy(baseColors[t]);
        if (isSel) tmp.lerp(white, 0.45);
        if (dim < 1) tmp.lerp(bg.current, 1 - dim);
        mesh.setColorAt(i, tmp);
      }
      mesh.count = arr.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Selection halo.
    const halo = objs.halo;
    if (selItem) {
      const pulse = p.reducedMotion ? 0 : Math.sin(elapsed * 3) * 0.08;
      halo.visible = true;
      halo.position.set(selItem.x, selItem.y, selItem.z);
      halo.scale.setScalar(selItem.r * selItem.s * (2.3 + pulse));
    } else {
      halo.visible = false;
    }

    // Edges.
    const pos = objs.lineGeo.getAttribute('position') as THREE.BufferAttribute;
    const col = objs.lineGeo.getAttribute('color') as THREE.BufferAttribute;
    const pa = pos.array as Float32Array;
    const ca = col.array as Float32Array;
    let ne = 0;
    const pairs = edgePairs.current;
    for (let i = 0; i < pairs.length && ne < EDGE_CAP; i++) {
      const a = map.get(pairs[i][0]);
      const b = map.get(pairs[i][1]);
      if (!a || !b) continue;
      if (!p.visibleTypes.has(a.type) || !p.visibleTypes.has(b.type)) continue;
      const o = ne * 6;
      pa[o] = a.x;
      pa[o + 1] = a.y;
      pa[o + 2] = a.z;
      pa[o + 3] = b.x;
      pa[o + 4] = b.y;
      pa[o + 5] = b.z;
      let f = 0.55;
      let useAccent = false;
      if (sel) {
        if (a.id === sel || b.id === sel) {
          useAccent = true;
          f = 1;
        } else f = 0.2;
      } else if (p.searchActive) {
        const ma = p.matches.has(a.id);
        const mb = p.matches.has(b.id);
        f = ma && mb ? 0.9 : ma || mb ? 0.5 : 0.12;
      }
      tmp.copy(useAccent ? accent : edgeBase);
      const r = tmp.r * f + bg.current.r * (1 - f);
      const g = tmp.g * f + bg.current.g * (1 - f);
      const bl = tmp.b * f + bg.current.b * (1 - f);
      ca[o] = ca[o + 3] = r;
      ca[o + 1] = ca[o + 4] = g;
      ca[o + 2] = ca[o + 5] = bl;
      ne++;
    }
    objs.lineGeo.setDrawRange(0, ne * 2);
    pos.needsUpdate = true;
    col.needsUpdate = true;

    // Hover picking.
    if (c.dirty && c.inside && !c.drag?.moved) {
      c.dirty = false;
      const it = pick(c.px, c.py);
      const id = it ? it.id : null;
      if (id !== hoverRef.current) {
        hoverRef.current = id;
        gl.domElement.style.cursor = id ? 'pointer' : 'grab';
        p.onHover(id);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[60, 90, 120]} intensity={1.5} />
      <directionalLight position={[-80, -40, -60]} intensity={0.35} />
      <primitive object={objs.group} />
    </>
  );
}

/* --------------------------------------------------------- error boundary */

class CanvasBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* swallow: the fallback message is shown instead */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/* -------------------------------------------------------------- component */

type MemState =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'error'; error: string }
  | { state: 'ok'; text: string; bytes: number; truncated: boolean };

export default function BrainMap3D() {
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [includeDevin, setIncludeDevin] = useState(false);
  const [graph, setGraph] = useState<GraphData | null>(null);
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

  const apiRef = useRef<SceneApi | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setMounted(true);
    setReduced(prefersReducedMotion());
    setWebgl(webglAvailable());
  }, []);

  const load = useCallback(
    async (silent: boolean) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      const seq = ++seqRef.current;
      if (!silent) setBusy(true);
      try {
        const res = await fetch(
          `${GRAPH_URL}?includeDevin=${includeDevin ? 1 : 0}`,
          { signal: ac.signal, cache: 'no-store' }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as GraphData;
        if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) {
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
    const m = new Map<string, GraphNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);
  const adjacency = useMemo(() => buildAdjacency(graph?.edges ?? []), [graph]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const n of nodes) c[n.type] = (c[n.type] || 0) + 1;
    return c;
  }, [nodes]);
  const searchActive = search.trim().length > 0;
  const matches = useMemo(() => matchSet(nodes, search), [nodes, search]);

  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;
  const hovered = hoverId ? (byId.get(hoverId) ?? null) : null;

  useEffect(() => {
    if (selectedId && graph && !byId.has(selectedId)) setSelectedId(null);
  }, [selectedId, graph, byId]);

  const connected = useMemo(() => {
    if (!selected) return [] as GraphNode[];
    const out: GraphNode[] = [];
    adjacency.get(selected.id)?.forEach((id) => {
      const n = byId.get(id);
      if (n) out.push(n);
    });
    return out.sort((a, b) => a.label.localeCompare(b.label));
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

  const toggleType = useCallback((t: NodeType) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  }, []);

  const onSceneSelect = useCallback(
    (id: string | null) => setSelectedId(id),
    []
  );
  const onSceneHover = useCallback((id: string | null) => setHoverId(id), []);
  const selectFromPanel = useCallback((id: string) => {
    setSelectedId(id);
    apiRef.current?.flyTo(id);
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

  const onCanvasMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const tip = tipRef.current;
    const wrap = canvasWrapRef.current;
    if (!tip || !wrap) return;
    const r = wrap.getBoundingClientRect();
    const x = Math.min(e.clientX - r.left + 14, Math.max(0, r.width - 200));
    const y = Math.max(0, e.clientY - r.top + 14);
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }, []);

  const onKeyDown = useCallback((e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      setSelectedId(null);
      return;
    }
    if (e.target !== canvasWrapRef.current) return;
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
        api.rotate(0, step);
        break;
      case 'ArrowDown':
        api.rotate(0, -step);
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

  const shown = nodes.filter((n) => enabled.has(n.type)).length;
  const empty = status === 'ready' && nodes.length === 0;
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
        or Shift-drag to pan.
      </p>
    </aside>
  ) : (
    <aside className="b3d-panel" aria-label={`Details for ${selected.label}`}>
      <h3>
        {selected.icon ? (
          <span aria-hidden="true">{selected.icon} </span>
        ) : null}
        {selected.label}
      </h3>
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
            <dd>{metaStr(selected, 'name') || selected.label}</dd>
            <dt>Description</dt>
            <dd>{metaStr(selected, 'description') || '—'}</dd>
            <dt>Source</dt>
            <dd>{metaStr(selected, 'source') || '—'}</dd>
            <dt>Icon</dt>
            <dd>{selected.icon || '—'}</dd>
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
            href={`/skills?q=${encodeURIComponent(selected.label)}`}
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
                  aria-label={`Fly to ${c.type} ${c.label}`}
                >
                  <span
                    className="b3d-swatch"
                    style={{ background: TYPE_COLORS_3D[c.type] }}
                  />
                  {c.label}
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
        Selected {selected.type} {selected.label}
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
          ref={canvasWrapRef}
          tabIndex={0}
          role="application"
          aria-label="3D graph. Arrow keys rotate, plus and minus zoom, Escape clears selection."
          onPointerMove={onCanvasMove}
        >
          {mounted && webgl === true && (
            <CanvasBoundary fallback={fallback}>
              <Canvas
                dpr={[1, 2]}
                frameloop="always"
                camera={{
                  fov: 50,
                  near: 0.5,
                  far: 30000,
                  position: [0, 0, 220],
                }}
                gl={{ antialias: true, powerPreference: 'default' }}
              >
                <Scene
                  graph={graph}
                  visibleTypes={enabled}
                  matches={matches}
                  searchActive={searchActive}
                  selectedId={selectedId}
                  adjacency={adjacency}
                  reducedMotion={reduced}
                  apiRef={apiRef}
                  onHover={onSceneHover}
                  onSelect={onSceneSelect}
                />
              </Canvas>
            </CanvasBoundary>
          )}
          {mounted && webgl === false && fallback}

          <div
            ref={tipRef}
            className="b3d-tip"
            role="tooltip"
            style={{ display: hovered ? 'block' : 'none' }}
          >
            {hovered ? (
              <>
                {hovered.label}
                <small>{hovered.type}</small>
              </>
            ) : null}
          </div>

          {(!mounted || (status === 'loading' && !graph)) &&
            webgl !== false && (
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
          <div className="b3d-hint" aria-hidden="true">
            drag: rotate · wheel: zoom · right/Shift-drag: pan
          </div>
        </div>
        {panel}
      </div>
    </section>
  );
}
