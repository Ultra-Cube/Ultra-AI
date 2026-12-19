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

import { selectModel } from '../services/agent-os/agent-os-service';

import { agentOsRoutes } from './agent-os.routes';

function write(file: string, text: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

describe('agent-os routes', () => {
  let root: string;
  let app: FastifyInstance;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-aos-'));
    write(
      path.join(root, 'brain-stack/agents/a01-archivist.md'),
      '---\nname: archivist\ndescription: keeps memory\n---\n# body\n'
    );
    write(path.join(root, 'brain-stack/agents/a02-smith.md'), '# no front\n');
    write(
      path.join(root, 'brain-stack/agents/teams/muse.yaml'),
      [
        'id: muse',
        'name: Muse',
        'role: personal-assistant',
        'status: declared',
        'runtime: hermes',
        'trigger: { type: on-demand }',
        'members: [a01-archivist]',
        'capabilities: [notes]',
        'outputs: [chat]',
        'policies: { internal_only: true }',
      ].join('\n')
    );
    write(
      path.join(root, 'brain-stack/models/model-zoo.yaml'),
      [
        'families:',
        '  llm:',
        '    candidates:',
        '      - { id: llama-3.2-1b, provider: meta, license: llama, weights: open, harness: offline, tier: local, runtime: ollama, ollama_tag: "llama3.2:1b", status: registered }',
        '  vision:',
        '    candidates:',
        '      - { id: sam-3, provider: research, license: research-only, status: research-only }',
      ].join('\n')
    );
    app = Fastify();
    await app.register(agentOsRoutes, {
      repoRoot: root,
      dataDir: path.join(root, 'data'),
      listOllamaTags: async () => ['llama3.2:1b'],
      probe: async (port: number) => port === 5678,
    });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('returns the overview shape', async () => {
    const res = await app.inject({ method: 'GET', url: '/agent-os/overview' });
    expect(res.statusCode).toBe(200);
    const b = res.json();
    expect(typeof b.generatedAt).toBe('string');
    expect(b.agents.total).toBe(2);
    expect(b.agents.items[0]).toMatchObject({
      id: 'a01-archivist',
      name: 'archivist',
    });
    expect(b.teams.total).toBe(1);
    expect(b.teams.items[0]).toMatchObject({
      id: 'muse',
      members: ['a01-archivist'],
      dryRunDefault: true,
    });
    expect(b.models).toMatchObject({
      families: 2,
      entries: 2,
      available: 1,
      localFirst: true,
    });
    expect(b.models.byFamily.llm).toEqual({ entries: 1, available: 1 });
    expect(b.engines.total).toBeGreaterThan(0);
    expect(b.engines.running).toBe(1);
    expect(b.engines.controllable).toBeGreaterThan(0);
  });

  it('lists agents with their teams', async () => {
    const res = await app.inject({ method: 'GET', url: '/agent-os/agents' });
    expect(res.json().agents).toEqual([
      { id: 'a01-archivist', name: 'archivist', teams: ['muse'] },
      { id: 'a02-smith', name: 'a02-smith', teams: [] },
    ]);
  });

  it('routes a task to an available model', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/agent-os/route',
      payload: { family: 'llm', task: 'summarise' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      family: 'llm',
      task: 'summarise',
      model: 'llama-3.2-1b',
      tier: 'local',
      reason: 'priority',
      alternatives: [],
    });
  });

  it('reports no eligible model', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/agent-os/route',
      payload: { family: 'vision' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      model: null,
      tier: null,
      reason: 'no-eligible-model',
    });
  });

  it('rejects a bad family', async () => {
    for (const family of ['LLM!', 'x', 42, undefined]) {
      const res = await app.inject({
        method: 'POST',
        url: '/agent-os/route',
        payload: { family },
      });
      expect(res.statusCode).toBe(400);
    }
  });
});

describe('selectModel', () => {
  const e = (
    id: string,
    tier: 'local' | 'cloud',
    priority: number,
    extra: Partial<Parameters<typeof selectModel>[0][number]> = {}
  ): Parameters<typeof selectModel>[0][number] => ({
    id,
    family: 'llm',
    enabled: true,
    available: true,
    tier,
    priority,
    ...extra,
  });
  const entries = [e('cloud-a', 'cloud', 1), e('local-b', 'local', 50)];
  const policy = {
    defaultFamily: 'llm',
    localFirst: false,
    blockResearchOnly: true,
    rules: [],
  };

  it('sorts by priority when not local-first', () => {
    expect(selectModel(entries, policy, { family: 'llm' }).model).toBe(
      'cloud-a'
    );
  });

  it('puts local first with preferOffline', () => {
    const r = selectModel(entries, policy, {
      family: 'llm',
      preferOffline: true,
    });
    expect(r.model).toBe('local-b');
    expect(r.alternatives).toEqual([
      { id: 'cloud-a', tier: 'cloud', priority: 1 },
    ]);
  });

  it('honours rule prefer and localOnly', () => {
    const prefer = {
      ...policy,
      rules: [
        {
          id: 'r',
          family: 'llm',
          prefer: ['local-b'],
          fallback: [],
          localOnly: false,
        },
      ],
    };
    expect(selectModel(entries, prefer, { family: 'llm' })).toMatchObject({
      model: 'local-b',
      reason: 'rule-prefer',
    });
    const only = {
      ...policy,
      rules: [
        { id: 'r', family: 'llm', prefer: [], fallback: [], localOnly: true },
      ],
    };
    expect(selectModel(entries, only, { family: 'llm' }).model).toBe('local-b');
  });

  it('prefers a candidate whose specialties match the request', () => {
    const spec = [
      e('cloud-a', 'cloud', 1),
      e('local-b', 'local', 50, { specialties: ['security-audit'] }),
    ];
    expect(
      selectModel(spec, policy, {
        family: 'llm',
        specialty: 'security-audit',
      })
    ).toMatchObject({ model: 'local-b', reason: 'specialty-match' });
  });

  it('filters candidates below the required complexity', () => {
    const mixed = [
      e('small', 'local', 1, { maxComplexity: 'low' }),
      e('big', 'cloud', 2, { maxComplexity: 'high' }),
    ];
    expect(
      selectModel(mixed, policy, { family: 'llm', complexity: 80 })
    ).toMatchObject({ model: 'big' });
    expect(
      selectModel(mixed, policy, { family: 'llm', complexity: 10 })
    ).toMatchObject({ model: 'small' });
  });

  it('filters candidates not cleared for the data class', () => {
    const cleared = [
      e('public-only', 'local', 1, { dataClass: 'public' }),
      e('cleared', 'cloud', 2, { dataClass: 'confidential' }),
    ];
    expect(
      selectModel(cleared, policy, { family: 'llm', dataClass: 'internal' })
    ).toMatchObject({ model: 'cleared' });
    expect(
      selectModel(cleared, policy, { family: 'llm', dataClass: 'confidential' })
    ).toMatchObject({ model: 'cleared' });
  });
});
