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

import { useCallback, useEffect, useMemo, useState } from 'react';

type Source = 'agent' | 'brain-stack' | 'devin';
type Status = 'active' | 'disabled' | 'deprecated';

interface Skill {
  id: string;
  name: string;
  source: Source;
  description: string;
  path: string;
  status: Status;
  tags: string[];
  overridden: boolean;
}

interface SkillsResponse {
  counts: Record<string, number>;
  total: number;
  skills: Skill[];
}

const SOURCES: Array<{ key: '' | Source; label: string }> = [
  { key: '', label: 'All' },
  { key: 'brain-stack', label: 'Brain-Stack' },
  { key: 'agent', label: 'Agents' },
  { key: 'devin', label: 'Devin' },
];

const STATUS_BADGE: Record<Status, string> = {
  active: 'badge ok',
  disabled: 'badge off',
  deprecated: 'badge warn',
};

export default function SkillsPage() {
  const [data, setData] = useState<SkillsResponse | null>(null);
  const [q, setQ] = useState('');
  const [source, setSource] = useState<'' | Source>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [draft, setDraft] = useState({
    description: '',
    status: 'active' as Status,
    tags: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (source) params.set('source', source);
      const res = await fetch(`/api/core/skills?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData((await res.json()) as SkillsResponse);
      setError('');
    } catch (e) {
      setError(
        `Could not load skills: ${e instanceof Error ? e.message : 'unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  }, [q, source]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
  }, [load]);

  const reload = async () => {
    setError('');
    const res = await fetch('/api/core/skills/reload', { method: 'POST' });
    if (!res.ok) setError(`Reload failed: HTTP ${res.status}`);
    await load();
  };

  const startEdit = (s: Skill) => {
    setEditing(s);
    setDraft({
      description: s.description,
      status: s.status,
      tags: s.tags.join(', '),
    });
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const tags = draft.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await fetch(
        `/api/core/skills/${encodeURIComponent(editing.id)}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            description: draft.description,
            status: draft.status,
            tags,
          }),
        }
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
      setEditing(null);
      await load();
    } catch (e) {
      setError(
        `Save failed: ${e instanceof Error ? e.message : 'unknown error'}`
      );
    } finally {
      setSaving(false);
    }
  };

  const counts = data?.counts ?? {};
  const rows = useMemo(() => data?.skills ?? [], [data]);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Skills</h1>
          <p className="muted">
            {counts.total ?? '…'} skills: {counts['brain-stack'] ?? 0}{' '}
            Brain-Stack, {counts.agent ?? 0} agents, {counts.devin ?? 0} Devin.
            Edits change metadata only; SKILL.md files are not rewritten.
          </p>
        </div>
        <button className="secondary" onClick={() => void reload()}>
          Reload from disk
        </button>
      </header>

      <section className="card">
        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <input
            aria-label="Search skills"
            placeholder="Search name, description, tag"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ minWidth: 260 }}
          />
          {SOURCES.map((s) => (
            <button
              key={s.key || 'all'}
              className={`chip${source === s.key ? ' on' : ''}`}
              onClick={() => setSource(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
        {error && (
          <p className="badge err" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="card" aria-busy={loading}>
        <p className="muted">
          {loading
            ? 'Loading…'
            : `${data?.total ?? 0} matches${(data?.total ?? 0) > rows.length ? ` (showing ${rows.length})` : ''}`}
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'start' }}>
                <th>Name</th>
                <th>Source</th>
                <th>Description</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td>
                    <strong>{s.name}</strong>
                    {s.tags.map((t) => (
                      <span
                        key={t}
                        className="badge info"
                        style={{ marginInlineStart: 6 }}
                      >
                        {t}
                      </span>
                    ))}
                  </td>
                  <td className="muted">{s.source}</td>
                  <td className="muted" style={{ maxWidth: 480 }}>
                    {s.description}
                  </td>
                  <td>
                    <span className={STATUS_BADGE[s.status]}>{s.status}</span>
                  </td>
                  <td>
                    <button className="secondary" onClick={() => startEdit(s)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <section className="card" aria-label={`Edit ${editing.name}`}>
          <h2>Edit {editing.name}</h2>
          <p className="muted mono">{editing.path}</p>
          <label className="field">
            Description
            <textarea
              rows={3}
              maxLength={400}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </label>
          <label className="field">
            Status
            <select
              value={draft.status}
              onChange={(e) =>
                setDraft({ ...draft, status: e.target.value as Status })
              }
            >
              <option value="active">active</option>
              <option value="disabled">disabled</option>
              <option value="deprecated">deprecated</option>
            </select>
          </label>
          <label className="field">
            Tags (comma separated)
            <input
              value={draft.tags}
              onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
            />
          </label>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button disabled={saving} onClick={() => void save()}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button className="secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
