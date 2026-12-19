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

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

import type { FastifyPluginAsync } from 'fastify';

const execFileAsync = promisify(execFile);

const GH_REPO = 'Ultra-Cube/Ultra-AI';
const GH_API = `https://api.github.com/repos/${GH_REPO}`;
const BRANCH = 'Release/Dev';
const CACHE_TTL_MS = 10 * 60 * 1000;
const RETRY_AFTER_FAILURE_MS = 30 * 1000;
const TIMEOUT_MS = 5000;

const NPM_PACKAGES = [
  '@ultra-cube/ultra-ai-core',
  '@ultra-cube/ultra-ai-skills',
  '@ultra-cube/ultra-ai-openwebui-bundle',
  '@ultra-cube/ultra-ai-agent-teams-config',
];
const CONTAINER = 'ghcr.io/ultra-cube/ultra-ai-openwebui';

export interface ProjectRoutesOptions {
  repoRoot: string;
  /** Test seam: replaces global fetch. */
  fetchFn?: typeof fetch;
  /** Test seam: runs git with fixed args in the repo root, returns stdout. */
  gitFn?: (args: string[]) => Promise<string>;
}

interface GhData {
  repo?: unknown;
  releases?: unknown;
  commits?: unknown;
  runs?: unknown;
}

type Obj = Record<string, unknown>;
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' ? v : null);
const arr = (v: unknown): Obj[] => (Array.isArray(v) ? (v as Obj[]) : []);

function mapRelease(r: Obj) {
  return {
    tag: str(r.tag_name),
    name: str(r.name) ?? str(r.tag_name),
    publishedAt: str(r.published_at),
    url: str(r.html_url),
    assets: arr(r.assets).map((a) => ({
      name: str(a.name),
      size: num(a.size),
      url: str(a.browser_download_url),
    })),
  };
}

/** Counts status emojis in the second cell of every table row of the phase status doc. */
export function parsePhaseCounts(markdown: string) {
  const counts = { done: 0, partial: 0, notStarted: 0, blocked: 0 };
  for (const line of markdown.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cell = (line.split('|')[2] ?? '').trim();
    if (cell.startsWith('✅')) counts.done++;
    else if (cell.startsWith('🟡')) counts.partial++;
    else if (cell.startsWith('🔴')) counts.notStarted++;
    else if (cell.startsWith('⛔')) counts.blocked++;
  }
  const total =
    counts.done + counts.partial + counts.notStarted + counts.blocked;
  return { ...counts, total };
}

/** GET /project/overview: repository, releases, commits, CI, packages and local git state. */
export const projectRoutes: FastifyPluginAsync<ProjectRoutesOptions> = async (
  app,
  opts
) => {
  const doFetch = opts.fetchFn ?? fetch;
  const git =
    opts.gitFn ??
    (async (args: string[]) => {
      const { stdout } = await execFileAsync('git', args, {
        cwd: opts.repoRoot,
        timeout: TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
      });
      return stdout.trim();
    });

  let cache: { data: GhData; ts: number } | null = null;
  let failedAt = 0;

  async function ghGet(pathAndQuery: string): Promise<unknown> {
    const headers: Record<string, string> = {
      accept: 'application/vnd.github+json',
      'user-agent': 'ultra-ai-core-api',
      'x-github-api-version': '2022-11-28',
    };
    const token = process.env.GITHUB_TOKEN;
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await doFetch(`${GH_API}${pathAndQuery}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`github ${res.status}`);
    return res.json();
  }

  async function loadGithub(): Promise<{
    data: GhData;
    status: 'ok' | 'cached' | 'offline';
  }> {
    const now = Date.now();
    if (cache && now - cache.ts < CACHE_TTL_MS) {
      return { data: cache.data, status: 'ok' };
    }
    if (failedAt && now - failedAt < RETRY_AFTER_FAILURE_MS) {
      return cache
        ? { data: cache.data, status: 'cached' }
        : { data: {}, status: 'offline' };
    }
    const keys = ['repo', 'releases', 'commits', 'runs'] as const;
    const results = await Promise.allSettled([
      ghGet(''),
      ghGet('/releases?per_page=10'),
      ghGet(`/commits?sha=${encodeURIComponent(BRANCH)}&per_page=20`),
      ghGet('/actions/runs?per_page=30'),
    ]);
    const next: GhData = { ...(cache?.data ?? {}) };
    let okCount = 0;
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        next[keys[i]] = r.value;
        okCount++;
      }
    });
    if (okCount > 0) {
      cache = { data: next, ts: now };
      failedAt = okCount < keys.length ? now : 0;
      return { data: next, status: 'ok' };
    }
    failedAt = now;
    return cache
      ? { data: cache.data, status: 'cached' }
      : { data: {}, status: 'offline' };
  }

  async function loadLocal() {
    let version: string | null = null;
    try {
      const pkg = JSON.parse(
        fs.readFileSync(path.join(opts.repoRoot, 'package.json'), 'utf8')
      ) as { version?: string };
      version = pkg.version ?? null;
    } catch {
      // version stays null
    }
    try {
      const branch = await git(['rev-parse', '--abbrev-ref', 'HEAD']);
      const head = await git(['rev-parse', '--short', 'HEAD']);
      const dirty = (await git(['status', '--porcelain'])).length > 0;
      let aheadBehind: { ahead: number; behind: number } | null = null;
      try {
        const [ahead, behind] = (
          await git(['rev-list', '--left-right', '--count', 'HEAD...@{u}'])
        )
          .split(/\s+/)
          .map(Number);
        if (Number.isFinite(ahead) && Number.isFinite(behind)) {
          aheadBehind = { ahead, behind };
        }
      } catch {
        // no upstream configured
      }
      return {
        local: { branch, head, aheadBehind, dirty, version },
        gitStatus: 'ok' as const,
      };
    } catch {
      return {
        local: {
          branch: null,
          head: null,
          aheadBehind: null,
          dirty: null,
          version,
        },
        gitStatus: 'error' as const,
      };
    }
  }

  function loadPhases() {
    try {
      const md = fs.readFileSync(
        path.join(opts.repoRoot, 'docs/audit/prompt-phase-status.md'),
        'utf8'
      );
      return parsePhaseCounts(md);
    } catch {
      return null;
    }
  }

  app.get('/project/overview', async () => {
    const [gh, localRes] = await Promise.all([loadGithub(), loadLocal()]);
    const d = gh.data;
    const repo = d.repo as Obj | undefined;
    const releases = arr(d.releases).filter((r) => r.draft !== true);

    const seen = new Set<unknown>();
    const workflows: Array<{
      name: string | null;
      status: string | null;
      conclusion: string | null;
      url: string | null;
      updatedAt: string | null;
    }> = [];
    const runs = (d.runs as Obj | undefined)?.workflow_runs;
    for (const r of arr(runs)) {
      if (seen.has(r.workflow_id)) continue;
      seen.add(r.workflow_id);
      workflows.push({
        name: str(r.name),
        status: str(r.status),
        conclusion: str(r.conclusion),
        url: str(r.html_url),
        updatedAt: str(r.updated_at),
      });
    }

    return {
      sources: { github: gh.status, git: localRes.gitStatus },
      repo: repo
        ? {
            name: str(repo.full_name) ?? GH_REPO,
            description: str(repo.description),
            stars: num(repo.stargazers_count),
            forks: num(repo.forks_count),
            openIssues: num(repo.open_issues_count),
            defaultBranch: str(repo.default_branch),
            url: str(repo.html_url) ?? `https://github.com/${GH_REPO}`,
            pushedAt: str(repo.pushed_at),
          }
        : null,
      latestRelease: releases[0] ? mapRelease(releases[0]) : null,
      releases: releases.slice(0, 10).map(mapRelease),
      commits: arr(d.commits)
        .slice(0, 20)
        .map((c) => {
          const commit = (c.commit ?? {}) as Obj;
          const author = (commit.author ?? {}) as Obj;
          return {
            sha: str(c.sha),
            message: (str(commit.message) ?? '').split('\n')[0],
            author: str(author.name),
            date: str(author.date),
            url: str(c.html_url),
          };
        }),
      packages: { npm: NPM_PACKAGES, container: CONTAINER },
      workflows,
      local: localRes.local,
      phases: loadPhases(),
      branch: BRANCH,
      generatedAt: new Date().toISOString(),
    };
  });
};
