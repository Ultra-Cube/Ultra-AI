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

import { useCallback, useEffect, useState } from 'react';

interface Team {
  id: string;
  displayName: string;
  role: string;
  status: string;
  engine: string;
  trigger: string;
  deliverable: string;
  n8nWorkflow: string;
  members: string[];
  capabilities: string[];
  policies: Record<string, unknown>;
}

interface Guardrails {
  rateLimit: { maxRunsPerHour: number; maxConcurrent: number };
  allowList: { apiHosts: string[]; tools: string[]; writePaths: string[] };
  readOnly: boolean;
  internalOnly: boolean;
  memoryScope: string;
  dryRunDefault: boolean;
}

interface Step {
  n: number;
  actor: string;
  action: string;
  allowed: boolean;
  rule: string;
  note: string;
}

interface Transcript {
  allowed: number;
  blocked: number;
  steps: Step[];
}

export default function TeamsPanel() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [hermesState, setHermesState] = useState('unknown');
  const [open, setOpen] = useState<string | null>(null);
  const [guards, setGuards] = useState<Record<string, Guardrails>>({});
  const [runs, setRuns] = useState<
    Record<string, Transcript | { error: string }>
  >({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [t, m] = await Promise.all([
        fetch('/api/core/hermes/teams', { cache: 'no-store' }).then((r) =>
          r.json()
        ),
        fetch('/api/core/engines/matrix', { cache: 'no-store' }).then((r) =>
          r.json()
        ),
      ]);
      setTeams(t.teams ?? []);
      const h = (m.engines ?? []).find(
        (e: { id: string }) => e.id === 'hermes'
      );
      setHermesState(
        h ? `${h.state}${h.healthOk ? ' (healthy)' : ''}` : 'unknown'
      );
    } catch {
      setTeams([]);
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 30000);
    return () => clearInterval(t);
  }, [load]);

  const expand = async (id: string) => {
    setOpen(open === id ? null : id);
    if (!guards[id]) {
      const res = await fetch(`/api/core/hermes/teams/${id}/guardrails`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const body = await res.json();
        setGuards((g) => ({ ...g, [id]: body.guardrails }));
      }
    }
  };

  const dryRun = async (id: string) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/core/hermes/teams/${id}/dry-run`, {
        method: 'POST',
        body: '{}',
      });
      const body = await res.json().catch(() => ({}));
      setRuns((r) => ({
        ...r,
        [id]: res.ok
          ? body.transcript
          : { error: body?.error ?? `HTTP ${res.status}` },
      }));
    } finally {
      setBusy(null);
    }
  };

  if (teams.length === 0) return null;

  return (
    <section className="hermes-alerts card" aria-label="Agent teams">
      <h2>Agent Teams</h2>
      <p className="muted">
        Hermes engine: {hermesState}. Teams run in dry-run until their status is
        active.
      </p>
      <ul className="ua-plain-list">
        {teams.map((t) => {
          const run = runs[t.id];
          const g = guards[t.id];
          return (
            <li key={t.id} className="ua-team" style={{ display: 'block' }}>
              <div
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <span className="alert-sev">{t.engine}</span>
                <strong>{t.displayName}</strong>
                <span
                  className={t.status === 'active' ? 'badge ok' : 'badge warn'}
                >
                  {t.status}
                </span>
                <span className="muted">
                  {t.role} · {t.trigger}
                </span>
                <span style={{ flex: 1 }} />
                <button className="secondary" onClick={() => void expand(t.id)}>
                  {open === t.id ? 'Hide' : 'Details'}
                </button>
                <button
                  disabled={busy === t.id}
                  onClick={() => void dryRun(t.id)}
                >
                  {busy === t.id ? 'Running…' : 'Dry-run'}
                </button>
              </div>
              <p className="muted">{t.deliverable}</p>
              {run && 'error' in run && (
                <p className="badge err" role="alert">
                  {run.error}
                </p>
              )}
              {run && 'steps' in run && (
                <p className="muted">
                  Last dry-run: {run.allowed} allowed, {run.blocked} blocked
                  (blocked steps are expected: they are the guardrail probes).
                </p>
              )}
              {open === t.id && (
                <div style={{ marginTop: 8 }}>
                  <p>
                    <strong>Members:</strong> {t.members.join(', ')}
                  </p>
                  <p>
                    <strong>Capabilities:</strong> {t.capabilities.join(', ')}
                  </p>
                  <p>
                    <strong>Policies:</strong>{' '}
                    {Object.entries(t.policies)
                      .map(([k, v]) => `${k}=${String(v)}`)
                      .join(', ') || 'none'}
                  </p>
                  <p>
                    <strong>n8n workflow:</strong> <code>{t.n8nWorkflow}</code>
                  </p>
                  {g && (
                    <p>
                      <strong>Guardrails:</strong> {g.rateLimit.maxRunsPerHour}{' '}
                      runs/hour, {g.rateLimit.maxConcurrent} concurrent; tools{' '}
                      {g.allowList.tools.join(', ')};{' '}
                      {g.readOnly
                        ? 'read-only'
                        : `writes to ${g.allowList.writePaths.join(', ')}`}
                      ; memory {g.memoryScope}.
                    </p>
                  )}
                  {run && 'steps' in run && (
                    <table
                      style={{ width: '100%', borderCollapse: 'collapse' }}
                    >
                      <thead>
                        <tr style={{ textAlign: 'start' }}>
                          <th>#</th>
                          <th>Actor</th>
                          <th>Action</th>
                          <th>Result</th>
                          <th>Why</th>
                        </tr>
                      </thead>
                      <tbody>
                        {run.steps.map((s) => (
                          <tr
                            key={s.n}
                            style={{ borderTop: '1px solid var(--border)' }}
                          >
                            <td>{s.n}</td>
                            <td>{s.actor}</td>
                            <td>{s.action}</td>
                            <td>
                              <span
                                className={s.allowed ? 'badge ok' : 'badge err'}
                              >
                                {s.allowed ? 'allow' : 'block'}
                              </span>
                            </td>
                            <td className="muted">{s.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
