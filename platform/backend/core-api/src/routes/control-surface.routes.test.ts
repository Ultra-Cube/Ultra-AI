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

import { buildMatrix } from '../services/engines/engine-matrix';

import { controlSurfaceRoutes } from './control-surface.routes';

function write(file: string, text: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

describe('control-surface routes', () => {
  let root: string;
  let app: FastifyInstance;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-cs-'));
    write(
      path.join(root, 'brain-stack/agents/a01-archivist.md'),
      '---\nname: archivist\ndescription: keeps memory\n---\n# body\n'
    );
    write(
      path.join(root, 'brain-stack/skills/ai-engineering/rag/SKILL.md'),
      '---\nname: ultra-ai-rag\ndescription: "RAG pipelines"\nicon: search\ncolor: "#f97316"\n---\n# rag\n'
    );
    write(
      path.join(root, '.devin/skills/tdd-workflow/SKILL.md'),
      '---\nname: tdd-workflow\ndescription: red green refactor\n---\n<!-- banner -->\n'
    );
    write(
      path.join(root, 'brain-stack/models/model-zoo.yaml'),
      [
        'families:',
        '  llm:',
        '    candidates:',
        '      - { id: llama-3.2-1b, provider: meta, license: llama, weights: open, harness: offline, tier: local, runtime: ollama, ollama_tag: "llama3.2:1b", status: registered }',
        '      - { id: sam-3, provider: research, license: research-only, status: research-only }',
        '      - { id: kimi-test, provider: moonshot, license: modified-mit, tier: cloud, runtime: api, requires_env: UA_TEST_MISSING_KEY, status: needs-key }',
      ].join('\n')
    );
    app = Fastify();
    app.get('/engines', async () => ({
      connected: false,
      bridge: 'offline',
      engines: [
        {
          id: 'n8n',
          label: 'n8n',
          port: 5678,
          state: 'running',
          healthOk: true,
        },
        {
          id: 'obsidian',
          label: 'Obsidian',
          state: 'stopped',
          healthOk: false,
        },
        { id: 'mystery', state: 'stopped', healthOk: false },
      ],
    }));
    app.post('/engines/:id/stop', async () => ({ ok: true }));
    app.post('/engines/:id/start', async () => ({ ok: true }));
    await app.register(controlSurfaceRoutes, {
      repoRoot: root,
      dataDir: path.join(root, 'data'),
      listOllamaTags: async () => ['llama3.2:1b'],
    });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('builds the engine capability matrix', async () => {
    const res = await app.inject({ method: 'GET', url: '/engines/matrix' });
    const body = res.json();
    expect(body.summary.total).toBe(3);
    const n8n = body.engines.find((e: { id: string }) => e.id === 'n8n');
    expect(n8n).toMatchObject({
      type: 'dockerContainer',
      canStop: true,
      canStart: false,
    });
    const obsidian = body.engines.find(
      (e: { id: string }) => e.id === 'obsidian'
    );
    expect(obsidian).toMatchObject({
      type: 'detect-only',
      canStart: false,
      canStop: false,
    });
    expect(
      body.engines.find((e: { id: string }) => e.id === 'mystery').known
    ).toBe(false);
  });

  it('marks unknown engines as not controllable', () => {
    const [row] = buildMatrix([{ id: 'zzz', state: 'stopped' }]);
    expect(row.canStart).toBe(false);
  });

  it('restarts an engine through stop then start', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/engines/n8n/restart',
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ stopped: true });
  });

  it('aggregates skills from all three sources and filters', async () => {
    const all = (await app.inject({ method: 'GET', url: '/skills' })).json();
    expect(all.counts).toMatchObject({
      total: 3,
      agent: 1,
      'brain-stack': 1,
      devin: 1,
    });
    const rag = (
      await app.inject({ method: 'GET', url: '/skills?q=rag' })
    ).json();
    expect(rag.total).toBe(1);
    expect(rag.skills[0].id).toBe('brain-stack:ai-engineering/rag');
    expect(rag.skills[0]).toMatchObject({ icon: 'search', color: '#f97316' });
    const devin = (
      await app.inject({ method: 'GET', url: '/skills?source=devin' })
    ).json();
    expect(devin.skills[0].description).toBe('red green refactor');
  });

  it('edits skill metadata, persists the override, and rejects bad input', async () => {
    const id = encodeURIComponent('brain-stack:ai-engineering/rag');
    const ok = await app.inject({
      method: 'PUT',
      url: `/skills/${id}`,
      payload: { status: 'disabled', tags: ['ai'], color: 'orange' },
    });
    expect(ok.statusCode).toBe(200);
    expect(ok.json().skill).toMatchObject({
      status: 'disabled',
      tags: ['ai'],
      overridden: true,
    });
    expect(fs.existsSync(path.join(root, 'data/skills-overrides.json'))).toBe(
      true
    );
    const bad = await app.inject({
      method: 'PUT',
      url: `/skills/${id}`,
      payload: { status: 'nope' },
    });
    expect(bad.statusCode).toBe(400);
    const missing = await app.inject({
      method: 'PUT',
      url: '/skills/devin:none',
      payload: {},
    });
    expect(missing.statusCode).toBe(404);
    const reload = (
      await app.inject({ method: 'POST', url: '/skills/reload' })
    ).json();
    expect(reload.count).toBe(3);
  });

  it('validates and stores the routing policy', async () => {
    const bad = await app.inject({
      method: 'PUT',
      url: '/models/policy',
      payload: { defaultFamily: 'LLM!' },
    });
    expect(bad.statusCode).toBe(400);
    const policy = {
      defaultFamily: 'llm',
      localFirst: true,
      blockResearchOnly: true,
      rules: [
        {
          id: 'chat-local',
          family: 'llm',
          prefer: ['llama-3.2-1b'],
          fallback: [],
          localOnly: true,
        },
      ],
    };
    const ok = await app.inject({
      method: 'PUT',
      url: '/models/policy',
      payload: policy,
    });
    expect(ok.statusCode).toBe(200);
    expect(
      (await app.inject({ method: 'GET', url: '/models/policy' })).json().policy
        .rules
    ).toHaveLength(1);
    const dup = await app.inject({
      method: 'PUT',
      url: '/models/policy',
      payload: { ...policy, rules: [policy.rules[0], policy.rules[0]] },
    });
    expect(dup.statusCode).toBe(400);
  });

  it('edits model entries but refuses to enable research-only ones', async () => {
    const list = (
      await app.inject({ method: 'GET', url: '/models/entries' })
    ).json();
    expect(list.total).toBe(3);
    const kimi = list.entries.find((e: { id: string }) => e.id === 'kimi-test');
    expect(kimi).toMatchObject({
      tier: 'cloud',
      runtime: 'api',
      available: false,
      enabled: false,
      requiresEnv: 'UA_TEST_MISSING_KEY',
    });
    const noKey = await app.inject({
      method: 'PUT',
      url: '/models/entries/kimi-test',
      payload: { enabled: true },
    });
    expect(noKey.statusCode).toBe(400);
    expect(noKey.json().error).toContain('UA_TEST_MISSING_KEY');
    expect(list.entries[0]).toMatchObject({
      id: 'llama-3.2-1b',
      tier: 'local',
      enabled: true,
    });
    const edit = await app.inject({
      method: 'PUT',
      url: '/models/entries/llama-3.2-1b',
      payload: { displayName: 'Llama 1B', priority: 5 },
    });
    expect(edit.json().entry).toMatchObject({
      displayName: 'Llama 1B',
      priority: 5,
      overridden: true,
    });
    const blocked = await app.inject({
      method: 'PUT',
      url: '/models/entries/sam-3',
      payload: { enabled: true },
    });
    expect(blocked.statusCode).toBe(400);
    const unknown = await app.inject({
      method: 'PUT',
      url: '/models/entries/ghost',
      payload: { enabled: false },
    });
    expect(unknown.statusCode).toBe(404);
  });
});
