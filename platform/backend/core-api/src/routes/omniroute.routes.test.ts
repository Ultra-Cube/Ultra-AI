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

import Fastify from 'fastify';

import { omniRouteRoutes, readOmniRouteKey } from './omniroute.routes';

function tmpRepo(envText?: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'omni-'));
  if (envText !== undefined) {
    const dir = path.join(root, 'control/config/docker/omniroute');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '.env'), envText);
  }
  return root;
}

const fakeFetch = (handler: (url: string, init?: RequestInit) => Response) =>
  (async (url: string | URL | Request, init?: RequestInit) =>
    handler(String(url), init)) as unknown as typeof fetch;

describe('omniroute routes', () => {
  const saved = process.env.OMNIROUTE_API_KEY;
  beforeEach(() => {
    delete process.env.OMNIROUTE_API_KEY;
  });
  afterAll(() => {
    if (saved !== undefined) process.env.OMNIROUTE_API_KEY = saved;
  });

  it('reads the key from the env file', () => {
    expect(
      readOmniRouteKey(tmpRepo('FOO=1\nOMNIROUTE_API_KEY="sk-abc"\n'))
    ).toBe('sk-abc');
    expect(readOmniRouteKey(tmpRepo())).toBeNull();
  });

  it('returns 503 for /models when no key is configured', async () => {
    const app = Fastify();
    await app.register(omniRouteRoutes, {
      repoRoot: tmpRepo(),
      fetchImpl: fakeFetch(() => new Response('{}')),
    });
    const res = await app.inject({ method: 'GET', url: '/omniroute/models' });
    expect(res.statusCode).toBe(503);
  });

  it('lists models with the bearer key and never leaks it', async () => {
    let auth = '';
    const app = Fastify();
    await app.register(omniRouteRoutes, {
      repoRoot: tmpRepo('OMNIROUTE_API_KEY=sk-secret\n'),
      baseUrl: 'http://omni:20128',
      fetchImpl: fakeFetch((url, init) => {
        auth = String(
          (init?.headers as Record<string, string>)?.authorization ?? ''
        );
        expect(url).toBe('http://omni:20128/v1/models');
        return new Response(
          JSON.stringify({
            data: [{ id: 'ollama/llama3.2:1b', owned_by: 'ollama' }, { x: 1 }],
          })
        );
      }),
    });
    const res = await app.inject({ method: 'GET', url: '/omniroute/models' });
    expect(res.statusCode).toBe(200);
    expect(auth).toBe('Bearer sk-secret');
    expect(res.json()).toEqual({
      up: true,
      count: 1,
      models: [{ id: 'ollama/llama3.2:1b', owned_by: 'ollama' }],
    });
    expect(res.body).not.toContain('sk-secret');
  });

  it('reports health down when OmniRoute is unreachable', async () => {
    const app = Fastify();
    await app.register(omniRouteRoutes, {
      repoRoot: tmpRepo(),
      baseUrl: 'http://omni:20128',
      fetchImpl: fakeFetch(() => {
        throw new Error('ECONNREFUSED');
      }),
    });
    const res = await app.inject({ method: 'GET', url: '/omniroute/health' });
    expect(res.json()).toEqual({
      up: false,
      status: 0,
      url: 'http://omni:20128',
    });
  });
});
