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

import { useEffect, useState } from 'react';

import { useT } from '../i18n/LanguageProvider';

interface Team {
  id: string;
  name: string;
  client: string;
  model: string;
  tasks: string[];
  schedule: string;
  notes: string;
  enabled: boolean;
  dataClass: string;
  monthlyTokenBudget: number;
}

interface Client {
  id: string;
  name: string;
  plan: string;
  teams: number;
  contact: string;
  locale: string;
  defaultModel: string;
  status: string;
  notes: string;
}

const STORAGE_KEY = 'ultra-customers';
const STORAGE_VERSION = 2;
const DATA_CLASSES = ['public', 'internal', 'confidential', 'restricted'];
const LOCALES = ['en', 'ar'];
const CLIENT_STATUS = ['active', 'paused'];

/** "manual" or a 5-field cron expression (minute hour day month weekday). */
function isValidSchedule(value: string): boolean {
  const v = value.trim();
  if (v === 'manual') return true;
  const parts = v.split(/\s+/);
  return parts.length === 5 && parts.every((p) => /^[0-9*/,-]+$/.test(p));
}

/** Fill fields added in v2 so data saved by earlier versions keeps loading. */
function normalizeClient(c: Partial<Client>): Client {
  return {
    id: String(c.id ?? `c${Date.now()}`),
    name: c.name ?? 'Client',
    plan: c.plan ?? 'standard',
    teams: c.teams ?? 0,
    contact: c.contact ?? '',
    locale: c.locale ?? 'en',
    defaultModel: c.defaultModel ?? 'auto',
    status: c.status ?? 'active',
    notes: c.notes ?? '',
  };
}

function normalizeTeam(t: Partial<Team>): Team {
  return {
    id: String(t.id ?? `t${Date.now()}`),
    name: t.name ?? 'Team',
    client: t.client ?? '',
    model: t.model ?? 'auto',
    tasks: Array.isArray(t.tasks) ? t.tasks : [],
    schedule: t.schedule ?? 'manual',
    notes: t.notes ?? '',
    enabled: t.enabled ?? true,
    dataClass: t.dataClass ?? 'internal',
    monthlyTokenBudget: Number(t.monthlyTokenBudget ?? 0) || 0,
  };
}

const MODELS = ['hermes-agent', 'omniroute', 'ollama', 'openrouter', 'auto'];
const TASKS = ['chat', 'automation', 'research', 'code', 'vision', 'scheduled'];

export default function CustomersPage() {
  const tr = useT();
  const [clients, setClients] = useState<Client[]>([
    normalizeClient({
      id: 'c1',
      name: 'Ultra Cube Internal',
      plan: 'enterprise',
      teams: 2,
      contact: 'ops@ucubetech.com',
    }),
  ]);
  const [teams, setTeams] = useState<Team[]>([
    normalizeTeam({
      id: 't1',
      name: 'Platform Ops',
      client: 'c1',
      model: 'hermes-agent',
      tasks: ['automation', 'scheduled'],
      schedule: '0 9 * * *',
      notes: 'Daily health sweep + incident triage',
    }),
    normalizeTeam({
      id: 't2',
      name: 'R&D Agents',
      client: 'c1',
      model: 'omniroute',
      tasks: ['research', 'code'],
      schedule: 'manual',
      notes: 'Exploration + prototyping workloads',
    }),
  ]);
  const [sel, setSel] = useState<string | null>(teams[0].id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Team | null>(null);
  const [clientDraft, setClientDraft] = useState<Client | null>(null);

  // 'server' = persisted in core-api (/customers); 'local' = browser-only fallback.
  const [storage, setStorage] = useState<'loading' | 'server' | 'local'>(
    'loading'
  );

  useEffect(() => {
    let cancelled = false;
    const readLocal = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };
    const apply = (d: { clients?: unknown; teams?: unknown } | null) => {
      if (!d) return;
      if (Array.isArray(d.clients)) setClients(d.clients.map(normalizeClient));
      if (Array.isArray(d.teams)) setTeams(d.teams.map(normalizeTeam));
    };
    (async () => {
      try {
        const res = await fetch('/api/core/customers', { cache: 'no-store' });
        if (!res.ok) throw new Error(String(res.status));
        const doc = await res.json();
        if (cancelled) return;
        if (doc.exists) {
          apply(doc);
        } else {
          // First run against the server: import what this browser had saved.
          apply(readLocal());
        }
        setStorage('server');
      } catch {
        if (cancelled) return;
        apply(readLocal());
        setStorage('local');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (storage === 'loading') return;
    const body = JSON.stringify({
      version: STORAGE_VERSION,
      clients: clients.map(normalizeClient),
      teams: teams.map(normalizeTeam),
    });
    localStorage.setItem(STORAGE_KEY, body);
    if (storage !== 'server') return;
    const t = setTimeout(() => {
      fetch('/api/core/customers', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body,
      })
        .then((r) => {
          if (!r.ok) setStorage('local');
        })
        .catch(() => setStorage('local'));
    }, 400);
    return () => clearTimeout(t);
  }, [clients, teams, storage]);

  const scheduleError =
    draft && !isValidSchedule(draft.schedule)
      ? 'Use "manual" or a 5-field cron expression, e.g. 0 9 * * *'
      : null;

  const exportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ version: STORAGE_VERSION, clients, teams }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ultra-customers.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteTeam = (id: string) => {
    if (!window.confirm(tr('customers.confirmTeam'))) return;
    const rest = teams.filter((t) => t.id !== id);
    setTeams(rest);
    setSel(rest[0]?.id ?? null);
    setEditing(false);
    setDraft(null);
  };

  const current = teams.find((t) => t.id === sel) || null;

  const saveClient = () => {
    if (!clientDraft) return;
    setClients((prev) =>
      prev.some((c) => c.id === clientDraft.id)
        ? prev.map((c) => (c.id === clientDraft.id ? clientDraft : c))
        : [...prev, clientDraft]
    );
    setClientDraft(null);
  };

  const deleteClient = (id: string) => {
    if (!window.confirm(tr('customers.confirmClient'))) return;
    setClients((prev) => prev.filter((c) => c.id !== id));
    setTeams((prev) =>
      prev.map((t) => (t.client === id ? { ...t, client: '' } : t))
    );
  };

  const save = () => {
    if (!draft || !isValidSchedule(draft.schedule)) return;
    setTeams((prev) => prev.map((t) => (t.id === draft.id ? draft : t)));
    setEditing(false);
    setDraft(null);
  };

  const toggleTask = (task: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      tasks: draft.tasks.includes(task)
        ? draft.tasks.filter((t) => t !== task)
        : [...draft.tasks, task],
    });
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{tr('customers.title')}</h1>
          <p className="muted">
            {tr('customers.summary', {
              clients: clients.length,
              teams: teams.length,
            })}
          </p>
        </div>
        <button
          className="btn primary"
          onClick={() => {
            const t: Team = normalizeTeam({
              id: `t${Date.now()}`,
              name: 'New Team',
              client: clients[0]?.id || '',
              model: clients[0]?.defaultModel || 'auto',
            });
            setTeams((p) => [...p, t]);
            setSel(t.id);
            setDraft(t);
            setEditing(true);
          }}
        >
          {tr('customers.newTeam')}
        </button>
        <button
          className="btn"
          onClick={() =>
            setClientDraft(
              normalizeClient({ id: `c${Date.now()}`, name: 'New Client' })
            )
          }
        >
          {tr('customers.newClient')}
        </button>
        <button className="btn" onClick={exportJson}>
          {tr('customers.export')}
        </button>
        <span
          className="muted"
          title={
            storage === 'server'
              ? tr('customers.savedTitle')
              : tr('customers.localTitle')
          }
        >
          {storage === 'server'
            ? tr('customers.savedOnServer')
            : storage === 'local'
              ? tr('customers.browserOnly')
              : tr('common.loading')}
        </span>
      </header>

      <div className="split">
        <aside className="panel list">
          <h3 aria-level={2}>{tr('customers.clients')}</h3>
          {clients.map((c) => (
            <div key={c.id} className="list-item">
              <strong>{c.name}</strong>
              <span className="muted small">
                {c.plan} · {teams.filter((t) => t.client === c.id).length} teams
                {c.status === 'paused' ? ' · paused' : ''}
              </span>{' '}
              <button
                className="btn-link muted small"
                onClick={() =>
                  setClientDraft({
                    ...c,
                    teams: teams.filter((t) => t.client === c.id).length,
                  })
                }
              >
                edit
              </button>
            </div>
          ))}
          <h3 aria-level={2}>{tr('customers.teams')}</h3>
          {teams.map((t) => (
            <button
              key={t.id}
              className={`list-item btn-link ${sel === t.id ? 'on' : ''}`}
              onClick={() => {
                setSel(t.id);
                setEditing(false);
                setDraft(null);
              }}
            >
              <strong>{t.name}</strong>
              <span className="muted small">
                {t.model} · {t.tasks.length} tasks
                {t.enabled ? '' : ' · disabled'}
              </span>
            </button>
          ))}
        </aside>

        <section className="panel detail">
          {!current && <p className="muted">{tr('customers.selectTeam')}</p>}
          {current && !editing && (
            <>
              <div className="detail-head">
                <h2>{current.name}</h2>
                <button
                  className="btn"
                  onClick={() => {
                    setDraft({ ...current });
                    setEditing(true);
                  }}
                >
                  {tr('common.edit')}
                </button>
                <button
                  className="btn"
                  style={{ color: 'var(--bad)' }}
                  onClick={() => deleteTeam(current.id)}
                >
                  {tr('common.delete')}
                </button>
              </div>
              <dl className="kv">
                <dt>{tr('customers.client')}</dt>
                <dd>
                  {clients.find((c) => c.id === current.client)?.name ||
                    current.client}
                </dd>
                <dt>{tr('customers.model')}</dt>
                <dd>
                  <code>{current.model}</code>
                </dd>
                <dt>{tr('customers.tasks')}</dt>
                <dd>{current.tasks.join(', ') || '—'}</dd>
                <dt>{tr('customers.schedule')}</dt>
                <dd>
                  <code>{current.schedule}</code>
                </dd>
                <dt>{tr('customers.status')}</dt>
                <dd>
                  {current.enabled
                    ? tr('customers.enabled')
                    : tr('customers.disabled')}
                </dd>
                <dt>{tr('customers.dataClass')}</dt>
                <dd>{current.dataClass}</dd>
                <dt>{tr('customers.budget')}</dt>
                <dd>
                  {current.monthlyTokenBudget > 0
                    ? current.monthlyTokenBudget.toLocaleString()
                    : tr('customers.unlimited')}
                </dd>
                <dt>{tr('customers.notes')}</dt>
                <dd>{current.notes || '—'}</dd>
              </dl>
            </>
          )}
          {current && editing && draft && (
            <>
              <h2>{tr('customers.editTeam')}</h2>
              <label>
                Name
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
              <label>
                Client
                <select
                  value={draft.client}
                  onChange={(e) =>
                    setDraft({ ...draft, client: e.target.value })
                  }
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Model
                <select
                  value={draft.model}
                  onChange={(e) =>
                    setDraft({ ...draft, model: e.target.value })
                  }
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              <label>Tasks</label>
              <div className="chips">
                {TASKS.map((t) => (
                  <button
                    key={t}
                    className={`chip ${draft.tasks.includes(t) ? 'on' : ''}`}
                    onClick={() => toggleTask(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <label>
                Schedule (cron or "manual")
                <input
                  value={draft.schedule}
                  onChange={(e) =>
                    setDraft({ ...draft, schedule: e.target.value })
                  }
                />
              </label>
              {scheduleError && (
                <p className="muted small" style={{ color: 'var(--bad)' }}>
                  {scheduleError}
                </p>
              )}
              <label>
                Data class
                <select
                  value={draft.dataClass}
                  onChange={(e) =>
                    setDraft({ ...draft, dataClass: e.target.value })
                  }
                >
                  {DATA_CLASSES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Monthly token budget (0 = unlimited)
                <input
                  type="number"
                  min={0}
                  value={draft.monthlyTokenBudget}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      monthlyTokenBudget: Math.max(
                        0,
                        Number(e.target.value) || 0
                      ),
                    })
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(e) =>
                    setDraft({ ...draft, enabled: e.target.checked })
                  }
                />{' '}
                Enabled
              </label>
              <label>
                Notes
                <textarea
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft({ ...draft, notes: e.target.value })
                  }
                  rows={4}
                />
              </label>
              <div className="modal-actions">
                <button
                  className="btn"
                  onClick={() => {
                    setEditing(false);
                    setDraft(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn primary"
                  onClick={save}
                  disabled={Boolean(scheduleError)}
                >
                  Save
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {clientDraft && (
        <div
          className="uai-modal-backdrop"
          onClick={() => setClientDraft(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>
              {clients.some((c) => c.id === clientDraft.id)
                ? 'Edit Client'
                : 'New Client'}
            </h3>
            <label>
              Name
              <input
                value={clientDraft.name}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, name: e.target.value })
                }
              />
            </label>
            <label>
              Plan
              <select
                value={clientDraft.plan}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, plan: e.target.value })
                }
              >
                {['standard', 'pro', 'enterprise'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Contact
              <input
                value={clientDraft.contact}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, contact: e.target.value })
                }
              />
            </label>
            <label>
              Default model
              <select
                value={clientDraft.defaultModel}
                onChange={(e) =>
                  setClientDraft({
                    ...clientDraft,
                    defaultModel: e.target.value,
                  })
                }
              >
                {MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Locale
              <select
                value={clientDraft.locale}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, locale: e.target.value })
                }
              >
                {LOCALES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select
                value={clientDraft.status}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, status: e.target.value })
                }
              >
                {CLIENT_STATUS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Notes
              <textarea
                rows={3}
                value={clientDraft.notes}
                onChange={(e) =>
                  setClientDraft({ ...clientDraft, notes: e.target.value })
                }
              />
            </label>
            <div className="modal-actions">
              {clients.some((c) => c.id === clientDraft.id) && (
                <button
                  className="btn"
                  style={{ color: 'var(--bad)' }}
                  onClick={() => deleteClient(clientDraft.id)}
                >
                  Delete
                </button>
              )}
              <button className="btn" onClick={() => setClientDraft(null)}>
                Cancel
              </button>
              <button className="btn primary" onClick={saveClient}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
