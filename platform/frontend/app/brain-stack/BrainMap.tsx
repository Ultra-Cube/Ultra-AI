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

import { BRAIN_TYPE_COLORS } from './brain-palette';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './brain-map.css';
import {
  NODE_TYPES,
  buildAdjacency,
  centerOn,
  computeBounds,
  createLayout,
  fitTransform,
  groupByType,
  isSettled,
  matchSet,
  reheat,
  runLayout,
  stepLayout,
  zoomAt,
  type GraphData,
  type GraphNode,
  type Layout,
  type MetaValue,
  type NodeType,
  type Transform,
} from './brain-map-layout';

const TYPE_COLORS: Record<NodeType, string> = BRAIN_TYPE_COLORS;

const GRAPH_URL = '/api/core/brain-stack/graph';
const MEMORY_URL = '/api/core/brain-stack/memory-file';
const LIST_CAP = 200;
const IDENTITY: Transform = { x: 0, y: 0, k: 1 };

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

function Highlight({ text, q }: { text: string; q: string }) {
  const needle = q.trim().toLowerCase();
  if (!needle) return <>{text}</>;
  const i = text.toLowerCase().indexOf(needle);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + needle.length)}</mark>
      {text.slice(i + needle.length)}
    </>
  );
}

interface DragState {
  mode: 'pan' | 'node';
  id?: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  moved: boolean;
}

export default function BrainMap() {
  const [data, setData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [includeDevin, setIncludeDevin] = useState(false);
  const [enabled, setEnabled] = useState<Set<NodeType>>(
    () => new Set(NODE_TYPES)
  );
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [transform, setTransform] = useState<Transform>(IDENTITY);
  const [panning, setPanning] = useState(false);
  const [, setTick] = useState(0);
  const [expanded, setExpanded] = useState<Set<NodeType>>(() => new Set());
  const [memText, setMemText] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    text: string;
    truncated: boolean;
    bytes: number;
    error: string;
  }>({ state: 'idle', text: '', truncated: false, bytes: 0, error: '' });
  const [copied, setCopied] = useState('');

  const layoutRef = useRef<Layout | null>(null);
  const rafRef = useRef(0);
  const tRef = useRef<Transform>(IDENTITY);
  const dragRef = useRef<DragState | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const autoFitRef = useRef(true);
  const pendingCenterRef = useRef<string | null>(null);
  const posCacheRef = useRef(new Map<string, { x: number; y: number }>());
  const reducedRef = useRef(false);

  const applyTransform = useCallback((t: Transform) => {
    tRef.current = t;
    setTransform(t);
  }, []);

  // ── fetch graph ──
  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    setError('');
    const qs = `types=${NODE_TYPES.join(',')}&includeDevin=${includeDevin ? 1 : 0}`;
    fetch(`${GRAPH_URL}?${qs}`, { signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as Partial<GraphData>;
      })
      .then((d) => {
        const nodes = Array.isArray(d.nodes) ? d.nodes : [];
        const edges = Array.isArray(d.edges) ? d.edges : [];
        const byType: Record<string, number> = { ...(d.stats?.byType || {}) };
        if (!d.stats?.byType)
          for (const n of nodes) byType[n.type] = (byType[n.type] || 0) + 1;
        setData({
          nodes,
          edges,
          stats: { nodes: nodes.length, edges: edges.length, byType },
        });
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (ac.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'network error');
        setLoading(false);
      });
    return () => ac.abort();
  }, [includeDevin, reload]);

  const nodeById = useMemo(() => {
    const m = new Map<string, GraphNode>();
    for (const n of data?.nodes || []) m.set(n.id, n);
    return m;
  }, [data]);

  const adjacency = useMemo(() => buildAdjacency(data?.edges || []), [data]);

  const visibleNodes = useMemo(
    () => (data?.nodes || []).filter((n) => enabled.has(n.type)),
    [data, enabled]
  );

  const visibleEdges = useMemo(() => {
    const ids = new Set(visibleNodes.map((n) => n.id));
    return (data?.edges || []).filter((e) => ids.has(e.from) && ids.has(e.to));
  }, [data, visibleNodes]);

  const matches = useMemo(
    () => matchSet(visibleNodes, search),
    [visibleNodes, search]
  );
  const searching = search.trim().length > 0;

  // ── simulation loop ──
  const fit = useCallback(() => {
    const l = layoutRef.current;
    const el = wrapRef.current;
    if (!l || !el) return;
    const r = el.getBoundingClientRect();
    applyTransform(
      fitTransform(computeBounds(l.nodes), r.width || 800, r.height || 560)
    );
  }, [applyTransform]);

  const startLoop = useCallback(() => {
    if (rafRef.current || reducedRef.current) return;
    const frame = () => {
      rafRef.current = 0;
      const l = layoutRef.current;
      if (!l) return;
      for (let i = 0; i < 6 && !isSettled(l); i++) stepLayout(l);
      setTick((x) => x + 1);
      if (!isSettled(l)) rafRef.current = requestAnimationFrame(frame);
      else if (autoFitRef.current) fit();
    };
    rafRef.current = requestAnimationFrame(frame);
  }, [fit]);

  // Rebuild layout when the visible set changes.
  useEffect(() => {
    reducedRef.current = prefersReducedMotion();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const old = layoutRef.current;
    if (old)
      for (const n of old.nodes)
        posCacheRef.current.set(n.id, { x: n.x, y: n.y });
    const l = createLayout(visibleNodes, visibleEdges, posCacheRef.current);
    layoutRef.current = l;
    autoFitRef.current = true;
    if (reducedRef.current) {
      runLayout(l, 500);
      fit();
    } else {
      runLayout(l, 60);
      fit();
      startLoop();
    }
    setTick((x) => x + 1);
    const pend = pendingCenterRef.current;
    if (pend) {
      pendingCenterRef.current = null;
      centerOnNode(pend);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleNodes, visibleEdges, fit, startLoop]);

  function centerOnNode(id: string) {
    const l = layoutRef.current;
    const el = wrapRef.current;
    if (!l || !el) return;
    const i = l.index.get(id);
    if (i === undefined) return;
    const r = el.getBoundingClientRect();
    autoFitRef.current = false;
    applyTransform(
      centerOn(
        l.nodes[i].x,
        l.nodes[i].y,
        r.width || 800,
        r.height || 560,
        Math.max(tRef.current.k, 1)
      )
    );
  }

  // Re-fit when returning to the map view.
  useEffect(() => {
    if (view === 'map' && autoFitRef.current) fit();
  }, [view, fit]);

  // ── wheel zoom (non-passive) ──
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      autoFitRef.current = false;
      applyTransform(
        zoomAt(
          tRef.current,
          e.deltaY < 0 ? 1.15 : 1 / 1.15,
          e.clientX - r.left,
          e.clientY - r.top
        )
      );
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [applyTransform, view, loading, error, data]);

  const zoomBy = (f: number) => {
    const el = wrapRef.current;
    const r = el?.getBoundingClientRect();
    autoFitRef.current = false;
    applyTransform(
      zoomAt(tRef.current, f, (r?.width || 800) / 2, (r?.height || 560) / 2)
    );
  };

  const resetView = () => {
    autoFitRef.current = true;
    posCacheRef.current.clear();
    const l = createLayout(visibleNodes, visibleEdges);
    layoutRef.current = l;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    if (reducedRef.current) {
      runLayout(l, 500);
      fit();
    } else {
      runLayout(l, 60);
      fit();
      startLoop();
    }
    setTick((x) => x + 1);
    setSelectedId(null);
    setHoverId(null);
  };

  // ── selection ──
  const selectNode = (id: string, center = false) => {
    const n = nodeById.get(id);
    if (!n) return;
    setSelectedId(id);
    if (!center) return;
    if (!enabled.has(n.type)) {
      pendingCenterRef.current = id;
      setEnabled((prev) => new Set(prev).add(n.type));
    } else if (view === 'map') {
      centerOnNode(id);
    }
  };

  const selected = selectedId ? nodeById.get(selectedId) || null : null;

  // ── memory file ──
  useEffect(() => {
    if (!selected || selected.type !== 'memory') {
      setMemText({
        state: 'idle',
        text: '',
        truncated: false,
        bytes: 0,
        error: '',
      });
      return;
    }
    const path = metaStr(selected, 'path');
    if (!path) {
      setMemText({
        state: 'error',
        text: '',
        truncated: false,
        bytes: 0,
        error: 'No path in meta',
      });
      return;
    }
    const ac = new AbortController();
    setMemText({
      state: 'loading',
      text: '',
      truncated: false,
      bytes: 0,
      error: '',
    });
    fetch(`${MEMORY_URL}?path=${encodeURIComponent(path)}`, {
      signal: ac.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as {
          text?: string;
          truncated?: boolean;
          bytes?: number;
        };
      })
      .then((d) =>
        setMemText({
          state: 'ok',
          text: d.text || '',
          truncated: !!d.truncated,
          bytes: d.bytes || 0,
          error: '',
        })
      )
      .catch((e: unknown) => {
        if (ac.signal.aborted) return;
        setMemText({
          state: 'error',
          text: '',
          truncated: false,
          bytes: 0,
          error: e instanceof Error ? e.message : 'failed',
        });
      });
    return () => ac.abort();
  }, [selected]);

  const copyPath = (p: string) => {
    const done = (msg: string) => {
      setCopied(msg);
      window.setTimeout(() => setCopied(''), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(p).then(
        () => done('Path copied'),
        () => done('Copy failed')
      );
    } else done('Copy unavailable');
  };

  // ── pointer interaction ──
  const onSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      mode: 'pan',
      sx: e.clientX,
      sy: e.clientY,
      tx: tRef.current.x,
      ty: tRef.current.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPanning(true);
  };

  const onNodePointerDown = (
    e: React.PointerEvent<SVGGElement>,
    id: string
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    dragRef.current = {
      mode: 'node',
      id,
      sx: e.clientX,
      sy: e.clientY,
      tx: 0,
      ty: 0,
      moved: false,
    };
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    autoFitRef.current = false;
    if (d.mode === 'pan') {
      applyTransform({ ...tRef.current, x: d.tx + dx, y: d.ty + dy });
      return;
    }
    const l = layoutRef.current;
    const i = d.id !== undefined ? l?.index.get(d.id) : undefined;
    if (!l || i === undefined) return;
    const r = e.currentTarget.getBoundingClientRect();
    const t = tRef.current;
    const nd = l.nodes[i];
    nd.pinned = true;
    nd.x = (e.clientX - r.left - t.x) / t.k;
    nd.y = (e.clientY - r.top - t.y) / t.k;
    if (reducedRef.current) setTick((x) => x + 1);
    else {
      reheat(l, 0.3);
      startLoop();
    }
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    setPanning(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d) return;
    if (d.mode === 'node' && d.id) {
      const l = layoutRef.current;
      const i = l?.index.get(d.id);
      if (l && i !== undefined) l.nodes[i].pinned = false;
      if (!d.moved) selectNode(d.id);
    } else if (!d.moved) {
      setSelectedId(null);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const step = 40;
    const t = tRef.current;
    autoFitRef.current = false;
    switch (e.key) {
      case 'ArrowLeft':
        applyTransform({ ...t, x: t.x + step });
        break;
      case 'ArrowRight':
        applyTransform({ ...t, x: t.x - step });
        break;
      case 'ArrowUp':
        applyTransform({ ...t, y: t.y + step });
        break;
      case 'ArrowDown':
        applyTransform({ ...t, y: t.y - step });
        break;
      case '+':
      case '=':
        zoomBy(1.25);
        break;
      case '-':
        zoomBy(1 / 1.25);
        break;
      case 'Escape':
        setSelectedId(null);
        return;
      default:
        return;
    }
    e.preventDefault();
  };

  // ── derived render data ──
  const toggleType = (t: NodeType) =>
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  const focusId = hoverId ?? selectedId;
  const focusSet = useMemo(() => {
    if (!focusId) return null;
    const s = new Set<string>([focusId]);
    adjacency.get(focusId)?.forEach((x) => s.add(x));
    return s;
  }, [focusId, adjacency]);

  const layout = layoutRef.current;
  const byType = data?.stats.byType || {};
  const connected = useMemo(() => {
    if (!selected) return [];
    return Array.from(adjacency.get(selected.id) || [])
      .map((id) => nodeById.get(id))
      .filter((n): n is GraphNode => !!n)
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [selected, adjacency, nodeById]);

  const listNodes = useMemo(
    () =>
      searching ? visibleNodes.filter((n) => matches.has(n.id)) : visibleNodes,
    [visibleNodes, matches, searching]
  );
  const listGroups = useMemo(() => groupByType(listNodes), [listNodes]);

  const renderEdges = () => {
    if (!layout) return null;
    let normal = '';
    let hi = '';
    for (const [a, b] of layout.links) {
      const na = layout.nodes[a];
      const nb = layout.nodes[b];
      const seg = `M${na.x.toFixed(1)} ${na.y.toFixed(1)}L${nb.x.toFixed(1)} ${nb.y.toFixed(1)}`;
      if (focusId && (na.id === focusId || nb.id === focusId)) hi += seg;
      else normal += seg;
    }
    return (
      <>
        <path
          className="bmap-edge"
          d={normal}
          opacity={focusId || searching ? 0.12 : 0.35}
        />
        {hi && <path className="bmap-edge hi" d={hi} />}
      </>
    );
  };

  const renderNodes = () => {
    if (!layout) return null;
    return layout.nodes.map((sn) => {
      const n = nodeById.get(sn.id);
      if (!n) return null;
      const isSel = sn.id === selectedId;
      const isMatch = searching && matches.has(sn.id);
      const dim = (focusSet && !focusSet.has(sn.id)) || (searching && !isMatch);
      const showLabel =
        isSel ||
        sn.id === hoverId ||
        isMatch ||
        (focusSet?.has(sn.id) && !!focusId) ||
        (transform.k > 1.6 && sn.r >= 12);
      return (
        <g
          key={sn.id}
          className="bmap-node"
          transform={`translate(${sn.x.toFixed(1)} ${sn.y.toFixed(1)})`}
          opacity={dim ? 0.15 : 1}
          onPointerDown={(e) => onNodePointerDown(e, sn.id)}
          onMouseEnter={() => setHoverId(sn.id)}
          onMouseLeave={() => setHoverId((h) => (h === sn.id ? null : h))}
        >
          <title>{`${n.type}: ${n.label}`}</title>
          <circle
            r={sn.r}
            fill={TYPE_COLORS[n.type] || 'var(--muted)'}
            stroke={
              isSel ? 'var(--accent)' : isMatch ? 'var(--ink)' : 'var(--bg)'
            }
            strokeWidth={isSel ? 3 : isMatch ? 2 : 1}
          />
          {showLabel && (
            <text className="bmap-label" x={sn.r + 3} y={4}>
              {n.label}
            </text>
          )}
        </g>
      );
    });
  };

  const renderDetail = () => {
    if (!selected) {
      return (
        <aside className="bmap-panel" aria-label="Node details">
          <p className="bmap-muted">Select a node to see details.</p>
        </aside>
      );
    }
    const n = selected;
    const path = metaStr(n, 'path');
    return (
      <aside className="bmap-panel" aria-label={`Details for ${n.label}`}>
        <h3>
          {n.icon ? <span aria-hidden="true">{n.icon} </span> : null}
          {n.label}
        </h3>
        <div className="bmap-muted">
          <span
            className="bmap-swatch"
            style={{ background: TYPE_COLORS[n.type] }}
          />{' '}
          {n.type} · {n.group}
        </div>

        {n.type === 'memory' && (
          <>
            <dl>
              <dt>Path</dt>
              <dd>
                <code>{path || '—'}</code>
              </dd>
            </dl>
            {path && (
              <button
                className="btn"
                type="button"
                onClick={() => copyPath(path)}
                aria-label="Copy memory path"
              >
                Copy path
              </button>
            )}
            {memText.state === 'loading' && (
              <p className="bmap-muted">Loading file…</p>
            )}
            {memText.state === 'error' && (
              <p className="bmap-err">Could not load file: {memText.error}</p>
            )}
            {memText.state === 'ok' && (
              <>
                {memText.truncated && (
                  <p className="bmap-muted">
                    Truncated; showing the first part of {memText.bytes} bytes.
                  </p>
                )}
                <pre
                  className="bmap-pre"
                  tabIndex={0}
                  aria-label="Memory file contents"
                >
                  {memText.text || '(empty)'}
                </pre>
              </>
            )}
          </>
        )}

        {n.type === 'skill' && (
          <>
            <dl>
              <dt>Name</dt>
              <dd>{metaStr(n, 'name') || n.label}</dd>
              <dt>Description</dt>
              <dd>{metaStr(n, 'description') || '—'}</dd>
              <dt>Source</dt>
              <dd>{metaStr(n, 'source') || '—'}</dd>
              <dt>Icon</dt>
              <dd>{n.icon || '—'}</dd>
              <dt>Colour</dt>
              <dd>
                {n.color ? (
                  <>
                    <span
                      className="bmap-swatch"
                      style={{ background: n.color }}
                    />{' '}
                    {n.color}
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </dl>
            <Link
              className="btn"
              href={`/skills?q=${encodeURIComponent(n.label)}`}
            >
              Open in Skills →
            </Link>
          </>
        )}

        {(n.type === 'agent' || n.type === 'team') && (
          <dl>
            <dt>Members</dt>
            <dd>{metaList(n, 'members').join(', ') || '—'}</dd>
            <dt>Capabilities</dt>
            <dd>{metaList(n, 'capabilities').join(', ') || '—'}</dd>
          </dl>
        )}

        {n.type === 'component' && (
          <dl>
            <dt>Package</dt>
            <dd>
              <code>{metaStr(n, 'path') || metaStr(n, 'package') || '—'}</code>
            </dd>
          </dl>
        )}

        {n.type === 'engine' && (
          <dl>
            <dt>Category</dt>
            <dd>{metaStr(n, 'category') || n.group || '—'}</dd>
            <dt>Type</dt>
            <dd>{metaStr(n, 'type') || '—'}</dd>
          </dl>
        )}

        <div style={{ marginTop: 10 }}>
          <strong>Connected ({connected.length})</strong>
          {connected.length === 0 ? (
            <p className="bmap-muted">No connections.</p>
          ) : (
            <ul className="bmap-links">
              {connected.slice(0, 100).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="bmap-item"
                    onClick={() => selectNode(c.id, true)}
                    aria-label={`Select ${c.type} ${c.label}`}
                  >
                    <span
                      className="bmap-swatch"
                      style={{ background: TYPE_COLORS[c.type] }}
                    />
                    {c.label}
                    <span className="bmap-muted"> {c.type}</span>
                  </button>
                </li>
              ))}
              {connected.length > 100 && (
                <li className="bmap-muted">+{connected.length - 100} more</li>
              )}
            </ul>
          )}
        </div>
        <div className="bmap-sr" role="status" aria-live="polite">
          {copied}
        </div>
        {copied && <p className="bmap-muted">{copied}</p>}
      </aside>
    );
  };

  const empty = !loading && !error && visibleNodes.length === 0;
  const matchCount = searching ? matches.size : 0;

  return (
    <section className="bmap" aria-label="Brain stack map">
      <div className="bmap-bar" role="group" aria-label="Filters">
        {NODE_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            className="bmap-chip"
            aria-pressed={enabled.has(t)}
            aria-label={`Toggle ${t} nodes, ${byType[t] || 0} total`}
            onClick={() => toggleType(t)}
          >
            <span
              className="bmap-swatch"
              style={{ background: TYPE_COLORS[t] }}
            />
            {t} ({byType[t] || 0})
          </button>
        ))}
        <input
          className="bmap-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search label, id, meta…"
          aria-label="Search nodes"
        />
        <span className="bmap-count" role="status" aria-live="polite">
          {searching ? `${matchCount} matches` : `${visibleNodes.length} nodes`}
        </span>
        <label className="bmap-check">
          <input
            type="checkbox"
            checked={includeDevin}
            onChange={(e) => setIncludeDevin(e.target.checked)}
          />
          include Devin skills
        </label>
        <div
          role="group"
          aria-label="View mode"
          style={{ display: 'flex', gap: 6, marginInlineStart: 'auto' }}
        >
          {(['map', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={`btn ${view === v ? 'primary' : ''}`}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === 'map' ? 'Map' : 'List'}
            </button>
          ))}
        </div>
      </div>

      <div className="bmap-body">
        {view === 'map' ? (
          <div className="bmap-canvas" ref={wrapRef}>
            <svg
              ref={svgRef}
              className={`bmap-svg ${panning ? 'panning' : ''}`}
              role="application"
              aria-label="Brain stack graph. Arrow keys pan, plus and minus zoom, Escape clears selection. Use List view for a text alternative."
              tabIndex={0}
              onPointerDown={onSvgPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
            >
              <g
                transform={`translate(${transform.x.toFixed(1)} ${transform.y.toFixed(1)}) scale(${transform.k.toFixed(3)})`}
              >
                {renderEdges()}
                {renderNodes()}
              </g>
            </svg>
            <div className="bmap-zoom">
              <button
                className="btn"
                type="button"
                aria-label="Zoom in"
                onClick={() => zoomBy(1.25)}
              >
                +
              </button>
              <button
                className="btn"
                type="button"
                aria-label="Zoom out"
                onClick={() => zoomBy(1 / 1.25)}
              >
                −
              </button>
              <button
                className="btn"
                type="button"
                aria-label="Fit to screen"
                onClick={() => {
                  autoFitRef.current = true;
                  fit();
                }}
              >
                Fit to screen
              </button>
              <button
                className="btn"
                type="button"
                aria-label="Reset layout and view"
                onClick={resetView}
              >
                Reset
              </button>
            </div>
            {loading && (
              <div className="bmap-overlay" role="status">
                Loading graph…
              </div>
            )}
            {error && (
              <div className="bmap-overlay" role="alert">
                <span className="bmap-err">Could not load graph: {error}</span>
                <button
                  className="btn primary"
                  type="button"
                  onClick={() => setReload((x) => x + 1)}
                >
                  Retry
                </button>
              </div>
            )}
            {empty && (
              <div className="bmap-overlay" role="status">
                {data && data.nodes.length > 0
                  ? 'All node types are hidden. Enable a type above.'
                  : 'No nodes returned by the graph API.'}
              </div>
            )}
          </div>
        ) : (
          <div className="bmap-list" aria-label="Brain stack nodes by type">
            {loading && <p role="status">Loading graph…</p>}
            {error && (
              <p role="alert">
                <span className="bmap-err">Could not load graph: {error}</span>{' '}
                <button
                  className="btn primary"
                  type="button"
                  onClick={() => setReload((x) => x + 1)}
                >
                  Retry
                </button>
              </p>
            )}
            {empty && <p className="bmap-muted">No nodes to show.</p>}
            {!loading && !error && !empty && listNodes.length === 0 && (
              <p className="bmap-muted">No nodes match “{search}”.</p>
            )}
            {listGroups.map(([type, nodes]) => {
              const all = expanded.has(type);
              const shown = all ? nodes : nodes.slice(0, LIST_CAP);
              return (
                <div key={type}>
                  <h3>
                    <span
                      className="bmap-swatch"
                      style={{ background: TYPE_COLORS[type] }}
                    />{' '}
                    {type} ({nodes.length})
                  </h3>
                  <ul className="bmap-links">
                    {shown.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          className="bmap-item"
                          aria-pressed={n.id === selectedId}
                          onClick={() => selectNode(n.id)}
                        >
                          <Highlight text={n.label} q={search} />
                          <span className="bmap-muted"> {n.group}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {nodes.length > LIST_CAP && !all && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setExpanded((p) => new Set(p).add(type))}
                    >
                      Show all {nodes.length}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {renderDetail()}
      </div>
    </section>
  );
}
