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

import { useT } from '../i18n/LanguageProvider';

interface Asset {
  name: string | null;
  size: number | null;
  url: string | null;
}
interface Release {
  tag: string | null;
  name: string | null;
  publishedAt: string | null;
  url: string | null;
  assets: Asset[];
}
interface Overview {
  sources: { github: 'ok' | 'cached' | 'offline'; git: 'ok' | 'error' };
  repo: {
    name: string;
    description: string | null;
    stars: number | null;
    forks: number | null;
    openIssues: number | null;
    defaultBranch: string | null;
    url: string;
    pushedAt: string | null;
  } | null;
  latestRelease: Release | null;
  releases: Release[];
  commits: Array<{
    sha: string | null;
    message: string;
    author: string | null;
    date: string | null;
    url: string | null;
  }>;
  packages: { npm: string[]; container: string };
  workflows: Array<{
    name: string | null;
    status: string | null;
    conclusion: string | null;
    url: string | null;
    updatedAt: string | null;
  }>;
  local: {
    branch: string | null;
    head: string | null;
    aheadBehind: { ahead: number; behind: number } | null;
    dirty: boolean | null;
    version: string | null;
  };
  phases: {
    done: number;
    partial: number;
    notStarted: number;
    blocked: number;
    total: number;
  } | null;
  branch: string;
  generatedAt: string;
}

const REPO_URL = 'https://github.com/Ultra-Cube/Ultra-AI';
const STATUS_DOC = `${REPO_URL}/blob/Release/Dev/docs/audit/prompt-phase-status.md`;
const REFRESH_MS = 10 * 60 * 1000;

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
}

function fmtSize(n: number | null): string {
  if (n == null) return '';
  if (n > 1048576) return `${(n / 1048576).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

function ciColor(status: string | null, conclusion: string | null): string {
  if (status !== 'completed') return 'var(--accent-2)';
  if (conclusion === 'success') return 'var(--accent)';
  if (conclusion === 'failure' || conclusion === 'timed_out')
    return 'var(--bad)';
  return 'var(--muted)';
}

function Ext({ href, children }: { href: string | null; children: string }) {
  if (!href) return <span>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default function ProjectPage() {
  const t = useT();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/core/project/overview', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData((await res.json()) as Overview);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'request failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const repoUrl = data?.repo?.url ?? REPO_URL;
  const ph = data?.phases;
  const phTotal = ph?.total || 1;
  const ab = data?.local.aheadBehind;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{t('project.title')}</h1>
          <p className="muted">
            <a href={repoUrl} target="_blank" rel="noreferrer">
              {data?.repo?.name ?? 'Ultra-Cube/Ultra-AI'}
            </a>
            {data?.local.version && <> · v{data.local.version}</>}
            {data?.local.branch && (
              <>
                {' '}
                · <span className="mono">{data.local.branch}</span>
                {data.local.head && <> @ {data.local.head}</>}
                {ab && (
                  <>
                    {' '}
                    · ↑{ab.ahead} ↓{ab.behind}
                  </>
                )}
                {data.local.dirty && <> · uncommitted changes</>}
              </>
            )}
          </p>
          {data && (
            <p className="small muted">
              GitHub: {data.sources.github} · git: {data.sources.git}
              {data.repo && (
                <>
                  {' '}
                  · ★ {data.repo.stars ?? 0} · forks {data.repo.forks ?? 0} ·
                  open issues {data.repo.openIssues ?? 0}
                </>
              )}
              {' · '}updated {fmtDate(data.generatedAt)}
            </p>
          )}
        </div>
        <div className="detail-actions">
          <a
            className="btn-link"
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            {t('project.repository')}
          </a>
          <button
            className="secondary"
            onClick={() => void refresh()}
            disabled={loading}
          >
            {loading ? t('common.refreshing') : t('common.refresh')}
          </button>
        </div>
      </header>

      {error && (
        <div
          className="card"
          style={{
            borderInlineStart: '3px solid var(--bad)',
            marginBottom: 16,
          }}
        >
          {t('project.loadError')}: {error}
        </div>
      )}
      {data?.sources.github === 'offline' && (
        <div
          className="card"
          style={{
            borderInlineStart: '3px solid var(--accent-2)',
            marginBottom: 16,
          }}
        >
          {t('project.githubOffline')}
        </div>
      )}

      <div
        className="grid"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          alignItems: 'start',
        }}
      >
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.latestRelease')}
          </h2>
          {data?.latestRelease ? (
            <>
              <div>
                <Ext href={data.latestRelease.url}>
                  {data.latestRelease.name ?? data.latestRelease.tag ?? ''}
                </Ext>{' '}
                <span className="small muted">
                  {fmtDate(data.latestRelease.publishedAt)}
                </span>
              </div>
              <div className="detail-actions" style={{ marginTop: 10 }}>
                {data.latestRelease.assets.map((a) => (
                  <a
                    key={a.name}
                    className="btn-link"
                    href={a.url ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ⬇ {a.name} {fmtSize(a.size)}
                  </a>
                ))}
                {data.latestRelease.assets.length === 0 && (
                  <span className="small muted">{t('project.noAssets')}</span>
                )}
              </div>
            </>
          ) : (
            <div className="small muted">{t('project.noRelease')}</div>
          )}
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.phaseProgress')}
          </h2>
          {ph && ph.total > 0 ? (
            <>
              <div
                style={{
                  display: 'flex',
                  height: 12,
                  borderRadius: 6,
                  overflow: 'hidden',
                  background: 'var(--border, #2a3140)',
                }}
                role="img"
                aria-label={t('project.phaseDistribution')}
              >
                {[
                  [ph.done, 'var(--accent)'],
                  [ph.partial, 'var(--accent-2)'],
                  [ph.blocked, 'var(--muted)'],
                  [ph.notStarted, 'var(--bad)'],
                ].map(([n, c], i) => (
                  <div
                    key={i}
                    style={{
                      width: `${((n as number) / phTotal) * 100}%`,
                      background: c as string,
                    }}
                  />
                ))}
              </div>
              <p className="small" style={{ marginBottom: 6 }}>
                ✅ {ph.done} · 🟡 {ph.partial} · 🔴 {ph.notStarted} · ⛔{' '}
                {ph.blocked} of {ph.total} items
              </p>
              <a href={STATUS_DOC} target="_blank" rel="noreferrer">
                {t('project.statusDoc')}
              </a>
            </>
          ) : (
            <div className="small muted">{t('project.noPhases')}</div>
          )}
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.ci')}
          </h2>
          <div className="stack-list">
            {data?.workflows.map((w) => (
              <a
                key={w.name}
                className="list-item"
                href={w.url ?? '#'}
                target="_blank"
                rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 10 }}
              >
                <span
                  className="svc-dot"
                  style={{ background: ciColor(w.status, w.conclusion) }}
                />
                <span style={{ flex: 1 }}>{w.name}</span>
                <span className="small muted mono">
                  {w.status === 'completed' ? w.conclusion : w.status}
                </span>
              </a>
            ))}
            {data && data.workflows.length === 0 && (
              <div className="small muted">{t('project.noRuns')}</div>
            )}
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.commits')}
          </h2>
          <div className="stack-list">
            {data?.commits.map((c) => (
              <a
                key={c.sha}
                className="list-item"
                href={c.url ?? '#'}
                target="_blank"
                rel="noreferrer"
              >
                <div style={{ fontWeight: 600 }}>{c.message}</div>
                <div className="small muted mono">
                  {c.sha?.slice(0, 7)} · {c.author ?? 'unknown'} ·{' '}
                  {fmtDate(c.date)}
                </div>
              </a>
            ))}
            {data && data.commits.length === 0 && (
              <div className="small muted">{t('project.noCommits')}</div>
            )}
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.history')}
          </h2>
          <div className="stack-list">
            {data?.releases.map((r) => (
              <a
                key={r.tag}
                className="list-item"
                href={r.url ?? '#'}
                target="_blank"
                rel="noreferrer"
              >
                <div style={{ fontWeight: 600 }}>{r.name ?? r.tag}</div>
                <div className="small muted">
                  {fmtDate(r.publishedAt)} · {r.assets.length} asset
                  {r.assets.length === 1 ? '' : 's'}
                </div>
              </a>
            ))}
            {data && data.releases.length === 0 && (
              <div className="small muted">{t('project.noReleases')}</div>
            )}
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.packages')}
          </h2>
          <p className="small muted">{t('project.packagesHint')}</p>
          <pre className="mono small" style={{ whiteSpace: 'pre-wrap' }}>
            {`# .npmrc\n@ultra-cube:registry=https://npm.pkg.github.com\n`}
          </pre>
          <div className="stack-list">
            {data?.packages.npm.map((p) => (
              <div key={p} className="list-item mono small">
                npm install {p}
              </div>
            ))}
            {data && (
              <div className="list-item mono small">
                docker pull {data.packages.container}:latest
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>
            {t('project.links')}
          </h2>
          <div className="stack-list">
            <a
              className="list-item"
              href={`${REPO_URL}#readme`}
              target="_blank"
              rel="noreferrer"
            >
              README ↗
            </a>
            <a
              className="list-item"
              href="https://ultra-cube.github.io/Ultra-AI/"
              target="_blank"
              rel="noreferrer"
            >
              {t('project.site')}
            </a>
            <a
              className="list-item"
              href={`${REPO_URL}/issues`}
              target="_blank"
              rel="noreferrer"
            >
              Issues ↗
            </a>
            <a
              className="list-item"
              href={`${REPO_URL}/discussions`}
              target="_blank"
              rel="noreferrer"
            >
              Discussions ↗
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
