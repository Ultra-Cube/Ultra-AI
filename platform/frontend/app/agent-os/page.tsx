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
import { useCallback, useEffect, useState, type FormEvent } from 'react';

/** Agent OS (CP-K1): agents, teams, models and routing in one view. */

interface Overview {
  generatedAt: string;
  agents: {
    total: number;
    items: { id: string; name: string; file: string }[];
  };
  teams: {
    total: number;
    items: {
      id: string;
      name: string;
      role: string;
      status: string;
      runtime: string;
      members: string[];
      capabilities: string[];
      dryRunDefault: boolean;
    }[];
  };
  models: {
    families: number;
    entries: number;
    available: number;
    localFirst: boolean;
    byFamily: Record<string, { entries: number; available: number }>;
  };
  engines: { total: number; running: number | null; controllable: number };
}

interface TrailEntry {
  dispatchId: string;
  at: string;
  event: string;
  detail?: string;
}
interface RouteResult {
  family: string;
  task: string;
  model: string | null;
  tier: 'local' | 'cloud' | null;
  reason: string;
  alternatives: { id: string; tier: string; priority: number }[];
}

function statusClass(status: string): string {
  if (status === 'active') return 'ok';
  if (status === 'declared' || status === 'activated' || status === 'paused')
    return 'warn';
  return 'err';
}

export default function AgentOsPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [family, setFamily] = useState('');
  const [task, setTask] = useState('');
  const [preferOffline, setPreferOffline] = useState(false);
  const [routing, setRouting] = useState(false);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [trails, setTrails] = useState<TrailEntry[]>([]);
  const [trailsConnected, setTrailsConnected] = useState(true);
  const [routeError, setRouteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/core/agent-os/overview', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as Overview;
      setData(body);
      try {
        const tr = await fetch('/api/core/work/trails', { cache: 'no-store' });
        const tb = (await tr.json()) as {
          connected?: boolean;
          trails?: TrailEntry[];
        };
        setTrailsConnected(tb.connected !== false);
        setTrails(
          Array.isArray(tb.trails) ? tb.trails.slice(-50).reverse() : []
        );
      } catch {
        setTrailsConnected(false);
        setTrails([]);
      }
      const families = Object.keys(body.models?.byFamily ?? {});
      setFamily((cur) =>
        cur && families.includes(cur) ? cur : (families[0] ?? '')
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!family) return;
    setRouting(true);
    setRouteError(null);
    setRoute(null);
    try {
      const res = await fetch('/api/core/agent-os/route', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          family,
          ...(task.trim() ? { task: task.trim() } : {}),
          preferOffline,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
      setRoute(body as RouteResult);
    } catch (e) {
      setRouteError(e instanceof Error ? e.message : 'Routing failed');
    } finally {
      setRouting(false);
    }
  }

  const families = Object.entries(data?.models.byFamily ?? {});

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>Agent OS</h1>
          <p className="muted">
            Agents, teams, models and routing in one control view.
          </p>
        </div>
        <button
          type="button"
          className="secondary"
          onClick={() => void load()}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error && (
        <div className="card" role="alert">
          <p>
            <span className="badge err">error</span> Could not load the
            overview: {error}
          </p>
          <button
            type="button"
            className="secondary"
            onClick={() => void load()}
          >
            Retry
          </button>
        </div>
      )}

      {loading && !data && !error && (
        <div className="card" role="status" aria-live="polite">
          <p className="muted">Loading Agent OS…</p>
        </div>
      )}

      {data && (
        <>
          <section
            aria-label="Summary"
            style={{
              display: 'grid',
              gap: '1rem',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            }}
          >
            <div className="card">
              <p className="muted">Agents</p>
              <h2>{data.agents.total}</h2>
            </div>
            <div className="card">
              <p className="muted">Teams</p>
              <h2>{data.teams.total}</h2>
            </div>
            <div className="card">
              <p className="muted">Models available / total</p>
              <h2>
                {data.models.available} / {data.models.entries}
              </h2>
            </div>
            <div className="card">
              <p className="muted">Engines running / controllable</p>
              <h2>
                {data.engines.running ?? '?'} / {data.engines.controllable}
              </h2>
            </div>
          </section>

          <section className="card" aria-labelledby="teams-h">
            <h2 id="teams-h">Teams</h2>
            {data.teams.items.length === 0 ? (
              <p className="muted">No teams declared.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Team
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Status
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Members
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Capabilities
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Dry-run
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.teams.items.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <strong>{t.name}</strong>
                          <div className="muted">
                            {t.role} · {t.runtime}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${statusClass(t.status)}`}>
                            {t.status}
                          </span>
                        </td>
                        <td>{t.members.join(', ') || '—'}</td>
                        <td>{t.capabilities.join(', ') || '—'}</td>
                        <td>
                          <span
                            className={`badge ${t.dryRunDefault ? 'warn' : 'ok'}`}
                          >
                            {t.dryRunDefault ? 'dry-run' : 'live'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card" aria-labelledby="models-h">
            <h2 id="models-h">Models by family</h2>
            <p className="muted">
              Routing policy:{' '}
              {data.models.localFirst ? 'local first' : 'priority only'}
            </p>
            {families.length === 0 ? (
              <p className="muted">No models in the registry.</p>
            ) : (
              <ul className="ua-plain-list">
                {families.map(([name, f]) => (
                  <li key={name}>
                    <strong>{name}</strong>{' '}
                    <span
                      className={`badge ${f.available > 0 ? 'ok' : 'warn'}`}
                    >
                      {f.available} / {f.entries} available
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card" aria-labelledby="trails-h">
            <h2 id="trails-h">Dispatch trails</h2>
            <p className="muted">
              Per-dispatch audit trail from the work dispatcher (last 50 events,
              newest first).
            </p>
            {!trailsConnected ? (
              <p className="muted">
                <span className="badge warn">offline</span> Desktop bridge not
                connected; no trails available.
              </p>
            ) : trails.length === 0 ? (
              <p className="muted">No dispatches recorded yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Time
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Dispatch
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Event
                      </th>
                      <th scope="col" style={{ textAlign: 'start' }}>
                        Detail
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {trails.map((e, i) => (
                      <tr key={`${e.dispatchId}-${e.at}-${i}`}>
                        <td>{new Date(e.at).toLocaleString()}</td>
                        <td>{e.dispatchId}</td>
                        <td>
                          <span
                            className={`badge ${e.event === 'failed' || e.event === 'denied' ? 'err' : e.event === 'completed' ? 'ok' : 'warn'}`}
                          >
                            {e.event}
                          </span>
                        </td>
                        <td>{e.detail ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="card" aria-labelledby="route-h">
            <h2 id="route-h">Route a task</h2>
            <form className="form" onSubmit={(e) => void submit(e)}>
              <label htmlFor="aos-family">
                Model family
                <select
                  id="aos-family"
                  value={family}
                  onChange={(e) => setFamily(e.target.value)}
                  disabled={families.length === 0}
                >
                  {families.map(([name]) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label htmlFor="aos-task">
                Task (optional)
                <textarea
                  id="aos-task"
                  rows={2}
                  value={task}
                  maxLength={2000}
                  onChange={(e) => setTask(e.target.value)}
                />
              </label>
              <label
                htmlFor="aos-offline"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <input
                  id="aos-offline"
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={preferOffline}
                  onChange={(e) => setPreferOffline(e.target.checked)}
                />
                Prefer offline (local models first)
              </label>
              <button type="submit" disabled={routing || !family}>
                {routing ? 'Routing…' : 'Route'}
              </button>
            </form>

            <div aria-live="polite">
              {routeError && (
                <p role="alert">
                  <span className="badge err">error</span> {routeError}
                </p>
              )}
              {route && (
                <div className="result">
                  <p>
                    Model: <strong>{route.model ?? 'none'}</strong>{' '}
                    {route.tier && (
                      <span
                        className={`badge ${route.tier === 'local' ? 'ok' : 'warn'}`}
                      >
                        {route.tier}
                      </span>
                    )}
                  </p>
                  <p className="muted">Reason: {route.reason}</p>
                  {route.alternatives.length > 0 ? (
                    <>
                      <p>Alternatives</p>
                      <ul className="ua-plain-list">
                        {route.alternatives.map((a) => (
                          <li key={a.id}>
                            {a.id} · {a.tier} · priority {a.priority}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="muted">No alternatives.</p>
                  )}
                </div>
              )}
            </div>
          </section>

          <p className="muted">
            Generated {new Date(data.generatedAt).toLocaleString()}
          </p>
        </>
      )}
    </main>
  );
}
