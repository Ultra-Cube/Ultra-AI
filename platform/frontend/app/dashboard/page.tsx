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

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { useT } from '../i18n/LanguageProvider';

interface Service {
  id: string;
  name: string;
  url?: string;
  port: number;
  up: boolean;
  httpStatus: number | null;
  latencyMs: number | null;
}

interface Engine {
  id: string;
  label: string;
  category: string;
  url: string;
  port: number;
  up: boolean;
  latencyMs: number | null;
}

interface HostStats {
  cpu?: number;
  memory?: number;
  disk?: number;
  uptime?: number;
}

interface AppStatus {
  id: string;
  name: string;
  category: string;
  status: 'online' | 'degraded' | 'offline';
  latencyMs: number | null;
}

const APP_STATUS_COLOR: Record<string, string> = {
  online: 'var(--accent)',
  degraded: 'var(--accent-2)',
  offline: 'var(--muted)',
};

function pct(v: number | undefined): string {
  return typeof v === 'number' && Number.isFinite(v) ? `${v.toFixed(1)}%` : '—';
}

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  cpu: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9z',
  mem: 'M5 7h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2zM9 3v4m6-4v4',
  svc: 'M4 6h16M4 12h16M4 18h10',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  chat: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z',
  brain:
    'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
};

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function DashboardPage() {
  const t = useT();
  const [services, setServices] = useState<Service[]>([]);
  const [engines, setEngines] = useState<Engine[]>([]);
  const [host, setHost] = useState<HostStats>({
    cpu: 0,
    memory: 0,
    disk: 0,
    uptime: 0,
  });
  const [loading, setLoading] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [apps, setApps] = useState<AppStatus[]>([]);

  const refresh = useCallback(async () => {
    try {
      const [sysRes, engRes, appsRes] = await Promise.all([
        fetch('/api/system/status', { cache: 'no-store' }),
        fetch('/api/engines', { cache: 'no-store' }),
        fetch('/api/apps', { cache: 'no-store' }),
      ]);
      const sys = await sysRes.json();
      const eng = await engRes.json();
      const appsData = await appsRes.json();
      setServices(sys.services ?? []);
      setEngines(eng.engines ?? []);
      setApps(appsData.apps ?? []);
      if (sys.host) setHost(sys.host);
      setLastCheck(new Date());
    } catch {
      // keep last known state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 10000);
    return () => clearInterval(t);
  }, [refresh]);

  const upCount = services.filter((s) => s.up).length;
  const engineUp = engines.filter((e) => e.up).length;
  const offline = services.filter((s) => !s.up);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{t('dash.title')}</h1>
          <p className="muted">
            {t('dash.subtitle')}
            {lastCheck && (
              <>
                {' '}
                {t('dash.lastCheck', { time: lastCheck.toLocaleTimeString() })}
              </>
            )}
          </p>
        </div>
        <div className="detail-actions">
          <Link className="btn-link" href="/services">
            {t('dash.allServices')}
          </Link>
          <Link className="btn-link" href="/chat">
            {t('dash.openChat')}
          </Link>
          <button
            className="secondary"
            onClick={() => void refresh()}
            disabled={loading}
          >
            {loading ? t('common.refreshing') : t('common.refresh')}
          </button>
        </div>
      </header>

      {/* Open WebUI-style prompt bar — chat is the primary action */}
      <div
        className="card"
        style={{
          padding: '14px 16px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 18 }} aria-hidden>
          💬
        </span>
        <input
          readOnly
          aria-label={t('dash.askLabel')}
          placeholder={t('dash.askPlaceholder')}
          onClick={() => {
            window.location.href = '/chat';
          }}
          style={{
            flex: '1 1 280px',
            background: 'var(--bg-secondary, #1a1f27)',
            border: '1px solid var(--border, #2a3140)',
            borderRadius: 10,
            padding: '10px 14px',
            color: 'inherit',
            cursor: 'pointer',
          }}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            [t('dash.chip.status'), '/chat'],
            [t('dash.chip.engines'), '/services'],
            [t('dash.chip.docs'), '/about'],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="btn-link"
              style={{ fontSize: 12, padding: '4px 10px' }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Host metrics strip */}
      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          marginBottom: 20,
        }}
      >
        {[
          {
            label: t('dash.cpu'),
            value: pct(host.cpu),
            icon: ICONS.cpu,
            warn: (host.cpu ?? 0) > 80,
          },
          {
            label: t('dash.memory'),
            value: pct(host.memory),
            icon: ICONS.mem,
            warn: (host.memory ?? 0) > 85,
          },
          {
            label: t('dash.disk'),
            value: pct(host.disk),
            icon: ICONS.svc,
            warn: (host.disk ?? 0) > 90,
          },
          {
            label: t('dash.uptime'),
            value:
              typeof host.uptime === 'number' && Number.isFinite(host.uptime)
                ? formatUptime(host.uptime)
                : '—',
            icon: ICONS.clock,
            warn: false,
          },
          {
            label: t('dash.coreServices'),
            value: `${upCount}/${services.length}`,
            icon: ICONS.svc,
            warn: upCount < services.length,
          },
          {
            label: t('dash.enginesOnline'),
            value: `${engineUp}/${engines.length}`,
            icon: ICONS.bolt,
            warn: engineUp < engines.length,
          },
        ].map((m) => (
          <div key={m.label} className="card" style={{ padding: 16 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: 'var(--muted, #8a8a8a)',
              }}
            >
              <Icon d={m.icon} size={15} />
              <span className="small">{m.label}</span>
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                marginTop: 6,
                color: m.warn ? 'var(--bad)' : 'inherit',
              }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Attention strip */}
      {offline.length > 0 && (
        <div
          className="card"
          style={{
            borderInlineStart: '3px solid var(--bad)',
            marginBottom: 20,
          }}
        >
          <strong>{t('dash.attention', { n: offline.length })}</strong>{' '}
          <span className="muted">
            {offline.map((s) => s.name).join(', ')}. {t('dash.attentionSee')}{' '}
            <Link href="/services">{t('dash.services')}</Link>{' '}
            {t('dash.attentionDetails')}
          </span>
        </div>
      )}

      <div className="split" style={{ alignItems: 'flex-start' }}>
        {/* Core services */}
        <section style={{ flex: 1, minWidth: 0 }}>
          <h2
            className="svc-group-title"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Icon d={ICONS.svc} size={16} /> {t('dash.coreServicesTitle')}
            <span className="svc-count">
              {t('dash.up', { up: upCount, total: services.length })}
            </span>
          </h2>
          <div className="stack-list">
            {services.map((s) => (
              <div
                key={s.id}
                className="list-item"
                style={{ display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <span className={`svc-dot${s.up ? ' on' : ''}`} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{s.name}</div>
                  <div className="small muted mono">
                    :{s.port}
                    {s.latencyMs != null ? ` · ${s.latencyMs}ms` : ''}
                  </div>
                </div>
                {s.up && s.url && (
                  <a
                    className="ghost-link"
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('common.open')}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Quick actions + Hermes */}
        <aside style={{ width: 300, flexShrink: 0 }}>
          <div className="card">
            <h3
              style={{
                marginTop: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon d={ICONS.bolt} size={16} /> {t('dash.quick')}
            </h3>
            <div className="stack-list">
              <Link className="list-item" href="/chat">
                <Icon d={ICONS.chat} size={15} /> {t('dash.quick.chat')}
              </Link>
              <Link className="list-item" href="/brain-stack">
                <Icon d={ICONS.brain} size={15} /> {t('dash.quick.brain')}
              </Link>
              <Link className="list-item" href="/models">
                <Icon d={ICONS.cpu} size={15} /> {t('dash.quick.models')}
              </Link>
              <Link className="list-item" href="/hermes/agent">
                <Icon d={ICONS.chart} size={15} /> {t('dash.quick.hermes')}
              </Link>
              <Link className="list-item" href="/services">
                <Icon d={ICONS.svc} size={15} /> {t('dash.quick.services')}
              </Link>
              <Link className="list-item" href="/customers">
                <Icon d={ICONS.mem} size={15} /> {t('dash.quick.customers')}
              </Link>
              <Link className="list-item" href="/project">
                <Icon d={ICONS.chart} size={15} /> {t('dash.quick.project')}
              </Link>
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3
              style={{
                marginTop: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon d={ICONS.chart} size={16} /> {t('dash.observability')}
            </h3>
            <div className="kv">
              <span>Prometheus</span>
              <span className="mono">:9090</span>
              <span>Grafana</span>
              <span className="mono">:3001</span>
              <span>n8n</span>
              <span className="mono">:5678</span>
              <span>OmniRoute</span>
              <span className="mono">:20128</span>
            </div>
            <div className="detail-actions" style={{ marginTop: 12 }}>
              <a
                className="btn-link"
                href="http://localhost:3001"
                target="_blank"
                rel="noreferrer"
              >
                Grafana ↗
              </a>
              <a
                className="btn-link"
                href="http://localhost:5678"
                target="_blank"
                rel="noreferrer"
              >
                n8n ↗
              </a>
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3
              style={{
                marginTop: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Icon d={ICONS.bolt} size={16} /> {t('dash.externalApps')}
              <span className="svc-count">
                {t('dash.up', {
                  up: apps.filter((a) => a.status === 'online').length,
                  total: apps.length,
                })}
              </span>
            </h3>
            <div className="stack-list">
              {apps.map((a) => (
                <Link key={a.id} className="list-item" href="/integrations">
                  <span
                    className="svc-dot"
                    style={{
                      background: APP_STATUS_COLOR[a.status] ?? 'var(--muted)',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{a.name}</div>
                    <div className="small muted">{a.category}</div>
                  </div>
                  <span className="small muted mono">
                    {a.status}
                    {a.latencyMs != null ? ` · ${a.latencyMs}ms` : ''}
                  </span>
                </Link>
              ))}
              {apps.length === 0 && (
                <div className="small muted">{t('dash.noApps')}</div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
