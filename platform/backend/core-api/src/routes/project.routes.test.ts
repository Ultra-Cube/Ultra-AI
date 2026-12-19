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

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import Fastify, { type FastifyInstance } from 'fastify';

import { parsePhaseCounts, projectRoutes } from './project.routes';

const json = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: async () => body }) as never;

function ghFetch(overrides: Record<string, unknown> = {}) {
  return jest.fn((url: string) => {
    if (url.includes('/releases'))
      return json(
        overrides.releases ?? [
          {
            tag_name: 'v1.2.3',
            name: 'v1.2.3',
            published_at: '2026-12-01T00:00:00Z',
            html_url: 'https://github.com/x/y/releases/v1.2.3',
            assets: [
              {
                name: 'setup.exe',
                size: 10,
                browser_download_url: 'https://dl/setup.exe',
              },
            ],
          },
        ]
      );
    if (url.includes('/commits'))
      return json([
        {
          sha: 'abc1234',
          html_url: 'https://github.com/x/y/commit/abc1234',
          commit: {
            message: 'feat: first line\n\nbody',
            author: { name: 'Dev', date: '2026-12-02T00:00:00Z' },
          },
        },
      ]);
    if (url.includes('/actions/runs'))
      return json({
        workflow_runs: [
          {
            workflow_id: 1,
            name: 'CI',
            status: 'completed',
            conclusion: 'success',
            html_url: 'u1',
            updated_at: 't1',
          },
          {
            workflow_id: 1,
            name: 'CI',
            status: 'completed',
            conclusion: 'failure',
            html_url: 'u0',
            updated_at: 't0',
          },
        ],
      });
    return json({
      full_name: 'Ultra-Cube/Ultra-AI',
      description: 'd',
      stargazers_count: 5,
      forks_count: 2,
      open_issues_count: 3,
      default_branch: 'main',
      html_url: 'https://github.com/Ultra-Cube/Ultra-AI',
      pushed_at: 'p',
    });
  });
}

const gitOk = jest.fn(async (args: string[]) => {
  if (args[0] === 'rev-list') return '2\t1';
  if (args[0] === 'status') return ' M file.ts';
  if (args.includes('--abbrev-ref')) return 'Release/Dev';
  return 'abc1234';
});

describe('project routes', () => {
  let root: string;
  let app: FastifyInstance;

  const build = async (fetchFn: unknown, gitFn = gitOk) => {
    app = Fastify();
    await app.register(projectRoutes, {
      repoRoot: root,
      fetchFn: fetchFn as typeof fetch,
      gitFn,
    });
    await app.ready();
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-proj-'));
    fs.writeFileSync(path.join(root, 'package.json'), '{"version":"9.9.9"}');
    fs.mkdirSync(path.join(root, 'docs/audit'), { recursive: true });
    fs.writeFileSync(
      path.join(root, 'docs/audit/prompt-phase-status.md'),
      '| Item | Status | Ev |\n| --- | --- | --- |\n| a | ✅ | x |\n| b | 🟡 | x |\n| **c** | ✅ | x |\n| d | ⛔ | x |\n| e | 🔴 | x |\n'
    );
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('aggregates github, git, packages and phase data', async () => {
    await build(ghFetch());
    const res = await app.inject({ method: 'GET', url: '/project/overview' });
    const body = res.json();
    expect(res.statusCode).toBe(200);
    expect(body.sources).toEqual({ github: 'ok', git: 'ok' });
    expect(body.repo.stars).toBe(5);
    expect(body.latestRelease.tag).toBe('v1.2.3');
    expect(body.latestRelease.assets[0].url).toBe('https://dl/setup.exe');
    expect(body.commits[0].message).toBe('feat: first line');
    expect(body.workflows).toHaveLength(1);
    expect(body.workflows[0].conclusion).toBe('success');
    expect(body.packages.container).toBe(
      'ghcr.io/ultra-cube/ultra-ai-openwebui'
    );
    expect(body.local).toMatchObject({
      branch: 'Release/Dev',
      dirty: true,
      version: '9.9.9',
      aheadBehind: { ahead: 2, behind: 1 },
    });
    expect(body.phases).toEqual({
      done: 2,
      partial: 1,
      notStarted: 1,
      blocked: 1,
      total: 5,
    });
  });

  it('serves the in-memory cache for 10 minutes', async () => {
    const f = ghFetch();
    await build(f);
    await app.inject({ method: 'GET', url: '/project/overview' });
    const calls = f.mock.calls.length;
    await app.inject({ method: 'GET', url: '/project/overview' });
    expect(f.mock.calls.length).toBe(calls);
  });

  it('returns partial data with github offline when fetch fails', async () => {
    const f = jest.fn(() => Promise.reject(new Error('network down')));
    await build(f);
    const body = (
      await app.inject({ method: 'GET', url: '/project/overview' })
    ).json();
    expect(body.sources.github).toBe('offline');
    expect(body.repo).toBeNull();
    expect(body.commits).toEqual([]);
    expect(body.local.version).toBe('9.9.9');
  });

  it('falls back to stale cache when github fails after a success', async () => {
    const realNow = Date.now();
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(realNow);
    try {
      const good = ghFetch();
      let fail = false;
      const f = jest.fn((url: string) =>
        fail ? Promise.reject(new Error('down')) : good(url)
      );
      await build(f);
      await app.inject({ method: 'GET', url: '/project/overview' });
      fail = true;
      nowSpy.mockReturnValue(realNow + 11 * 60 * 1000);
      const body = (
        await app.inject({ method: 'GET', url: '/project/overview' })
      ).json();
      expect(body.sources.github).toBe('cached');
      expect(body.repo.stars).toBe(5);
    } finally {
      nowSpy.mockRestore();
    }
  });

  it('reports git error without failing the request', async () => {
    await build(
      ghFetch(),
      jest.fn(async () => {
        throw new Error('not a repo');
      })
    );
    const body = (
      await app.inject({ method: 'GET', url: '/project/overview' })
    ).json();
    expect(body.sources.git).toBe('error');
    expect(body.local.branch).toBeNull();
  });
});

describe('parsePhaseCounts', () => {
  it('ignores non-table lines', () => {
    expect(parsePhaseCounts('✅ legend\n| a | ✅ |')).toMatchObject({
      done: 1,
    });
  });
});
