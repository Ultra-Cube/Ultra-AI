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

interface Entry {
  id: string;
  family: string;
  provider: string;
  license: string;
  status: string;
  tier: 'local' | 'cloud';
  requiresEnv?: string;
  ollamaTag?: string;
  available: boolean;
  displayName: string;
  enabled: boolean;
  notes: string;
  priority: number;
  overridden: boolean;
}

interface Rule {
  id: string;
  family: string;
  prefer: string[];
  fallback: string[];
  localOnly: boolean;
  maxCostUsdPerMTok?: number;
}

interface Policy {
  defaultFamily: string;
  localFirst: boolean;
  blockResearchOnly: boolean;
  rules: Rule[];
}

const list = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

export default function ModelPolicyPanel() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [family, setFamily] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [newRule, setNewRule] = useState({
    id: '',
    family: 'llm',
    prefer: '',
    fallback: '',
    localOnly: true,
  });

  const load = useCallback(async () => {
    try {
      const [e, p] = await Promise.all([
        fetch('/api/core/models/entries', { cache: 'no-store' }).then((r) =>
          r.json()
        ),
        fetch('/api/core/models/policy', { cache: 'no-store' }).then((r) =>
          r.json()
        ),
      ]);
      setEntries(e.entries ?? []);
      setPolicy(p.policy ?? null);
    } catch {
      setMsg('core-api unreachable');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const savePolicy = async (next: Policy) => {
    setBusy(true);
    setMsg('');
    const res = await fetch('/api/core/models/policy', {
      method: 'PUT',
      body: JSON.stringify(next),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(body?.error ?? `HTTP ${res.status}`);
    else {
      setPolicy(body.policy);
      setMsg('Policy saved');
    }
    setBusy(false);
  };

  const patchEntry = async (id: string, patch: Partial<Entry>) => {
    setBusy(true);
    setMsg('');
    const res = await fetch(
      `/api/core/models/entries/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(patch),
      }
    );
    const body = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(body?.error ?? `HTTP ${res.status}`);
    else setEntries((cur) => cur.map((e) => (e.id === id ? body.entry : e)));
    setBusy(false);
  };

  const addRule = () => {
    if (!policy) return;
    void savePolicy({
      ...policy,
      rules: [
        ...policy.rules,
        {
          id: newRule.id.trim(),
          family: newRule.family.trim(),
          prefer: list(newRule.prefer),
          fallback: list(newRule.fallback),
          localOnly: newRule.localOnly,
        },
      ],
    });
    setNewRule({
      id: '',
      family: 'llm',
      prefer: '',
      fallback: '',
      localOnly: true,
    });
  };

  const families = Array.from(new Set(entries.map((e) => e.family)));
  const shown = entries.filter((e) => !family || e.family === family);

  return (
    <section className="card" aria-label="Model zoo and routing policy">
      <h2>Model Zoo and routing policy</h2>
      {msg && (
        <p className="badge info" role="status">
          {msg}
        </p>
      )}

      {policy && (
        <div
          style={{
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 12,
          }}
        >
          <label className="ua-check">
            <input
              type="checkbox"
              checked={policy.localFirst}
              disabled={busy}
              onChange={(e) =>
                void savePolicy({ ...policy, localFirst: e.target.checked })
              }
            />{' '}
            Local first
          </label>
          <label className="ua-check">
            <input
              type="checkbox"
              checked={policy.blockResearchOnly}
              disabled={busy}
              onChange={(e) =>
                void savePolicy({
                  ...policy,
                  blockResearchOnly: e.target.checked,
                })
              }
            />{' '}
            Block research-only and gated models
          </label>
          <label>
            Default family{' '}
            <select
              value={policy.defaultFamily}
              disabled={busy}
              onChange={(e) =>
                void savePolicy({ ...policy, defaultFamily: e.target.value })
              }
            >
              {families.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      <h3>Routing rules</h3>
      {policy && policy.rules.length === 0 && (
        <p className="muted">
          No rules yet. The default family and local-first flag apply.
        </p>
      )}
      <ul className="ua-plain-list">
        {policy?.rules.map((r) => (
          <li key={r.id}>
            <strong>{r.id}</strong> ({r.family}): prefer{' '}
            {r.prefer.join(', ') || 'any'}; fallback{' '}
            {r.fallback.join(', ') || 'none'};{' '}
            {r.localOnly ? 'local only' : 'cloud allowed'}{' '}
            <button
              className="secondary"
              disabled={busy}
              onClick={() =>
                void savePolicy({
                  ...policy,
                  rules: policy.rules.filter((x) => x.id !== r.id),
                })
              }
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}
      >
        <input
          aria-label="Rule id"
          placeholder="rule id"
          value={newRule.id}
          onChange={(e) => setNewRule({ ...newRule, id: e.target.value })}
        />
        <select
          aria-label="Rule model family"
          value={newRule.family}
          onChange={(e) => setNewRule({ ...newRule, family: e.target.value })}
        >
          {families.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <input
          aria-label="Preferred model ids"
          placeholder="prefer: id, id"
          value={newRule.prefer}
          onChange={(e) => setNewRule({ ...newRule, prefer: e.target.value })}
        />
        <input
          aria-label="Fallback model ids"
          placeholder="fallback: id, id"
          value={newRule.fallback}
          onChange={(e) => setNewRule({ ...newRule, fallback: e.target.value })}
        />
        <label className="ua-check">
          <input
            type="checkbox"
            checked={newRule.localOnly}
            onChange={(e) =>
              setNewRule({ ...newRule, localOnly: e.target.checked })
            }
          />{' '}
          local only
        </label>
        <button disabled={busy || !newRule.id.trim()} onClick={addRule}>
          Add rule
        </button>
      </div>

      <h3>Registry entries ({shown.length})</h3>
      <div
        style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}
      >
        <button
          className={`chip${family === '' ? ' on' : ''}`}
          onClick={() => setFamily('')}
        >
          all
        </button>
        {families.map((f) => (
          <button
            key={f}
            className={`chip${family === f ? ' on' : ''}`}
            onClick={() => setFamily(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'start' }}>
              <th>Name</th>
              <th>Family</th>
              <th>Tier</th>
              <th>License</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Enabled</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => (
              <tr key={e.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td>
                  <input
                    aria-label={`Display name for ${e.id}`}
                    defaultValue={e.displayName}
                    onBlur={(ev) =>
                      ev.target.value !== e.displayName &&
                      void patchEntry(e.id, { displayName: ev.target.value })
                    }
                  />
                </td>
                <td>{e.family}</td>
                <td>
                  {e.tier}
                  {e.ollamaTag ? ` · ollama pull ${e.ollamaTag}` : ''}
                  {e.requiresEnv ? ` · key ${e.requiresEnv}` : ''}
                </td>
                <td className="muted">{e.license}</td>
                <td>
                  <span
                    className={
                      e.status === 'registered' ? 'badge ok' : 'badge warn'
                    }
                  >
                    {e.status}
                  </span>
                </td>
                <td>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    aria-label={`Priority for ${e.id}`}
                    defaultValue={e.priority}
                    style={{ width: 70 }}
                    onBlur={(ev) =>
                      Number(ev.target.value) !== e.priority &&
                      void patchEntry(e.id, {
                        priority: Number(ev.target.value),
                      })
                    }
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Enable ${e.id}`}
                    checked={e.enabled}
                    disabled={busy || !e.available}
                    title={
                      e.available
                        ? undefined
                        : `Not available (${e.status}${e.requiresEnv ? `, set ${e.requiresEnv}` : ''})`
                    }
                    onChange={(ev) =>
                      void patchEntry(e.id, { enabled: ev.target.checked })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
