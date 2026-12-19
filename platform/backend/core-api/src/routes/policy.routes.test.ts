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

import type { AgentTeam } from '@ultra-ai/agent-teams';
import Fastify, { type FastifyInstance } from 'fastify';

import {
  DEFAULT_RULES,
  validatePolicy,
} from '../services/models/model-policy-store';

import { policyRoutes } from './policy.routes';

const team = (id: string, status: string, extra: object = {}): AgentTeam =>
  ({
    id,
    name: id,
    role: 'test',
    status,
    runtime: 'hermes',
    trigger: { type: 'on-demand' },
    members: [],
    capabilities: [],
    outputs: [],
    policies: {},
    ...extra,
  }) as unknown as AgentTeam;

describe('policy routes', () => {
  let root: string;
  let app: FastifyInstance;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-pol-'));
    fs.mkdirSync(path.join(root, 'brain-stack/models'), { recursive: true });
    fs.writeFileSync(
      path.join(root, 'brain-stack/models/model-zoo.yaml'),
      [
        'families:',
        '  mlm:',
        '    candidates:',
        '      - { id: bge-m3, provider: research, license: mit, tier: local, status: registered, data_class: confidential }',
        '      - { id: cloud-embed, provider: acme, license: mit, tier: cloud, status: registered, data_class: internal }',
        '  sam:',
        '    candidates:',
        '      - { id: sam-3, provider: research, license: research-only, tier: local, status: research-only }',
      ].join('\n')
    );
    app = Fastify();
    await app.register(policyRoutes, {
      repoRoot: root,
      dataDir: path.join(root, 'data'),
      loadTeams: () => [team('live', 'active'), team('draft', 'declared')],
    });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  const evaluate = async (body: unknown) => {
    const res = await app.inject({
      method: 'POST',
      url: '/policy/evaluate',
      payload: body as object,
    });
    return { status: res.statusCode, body: res.json() };
  };

  it('seeds valid default rules that pass policy validation', () => {
    const v = validatePolicy({
      defaultFamily: 'llm',
      localFirst: true,
      blockResearchOnly: true,
      rules: DEFAULT_RULES,
    });
    expect(v.error).toBeUndefined();
    expect(DEFAULT_RULES.find((r) => r.family === 'mlm')?.localOnly).toBe(true);
  });

  it('allows dispatch only for active teams and denies unknown ones', async () => {
    const dispatch = (id: string) =>
      evaluate({ subject: { type: 'team', id }, action: 'dispatch' });
    expect((await dispatch('live')).body.allow).toBe(true);
    const draft = await dispatch('draft');
    expect(draft.body.allow).toBe(false);
    expect(draft.body.matchedRules).toContain('team.status');
    const ghost = await dispatch('ghost');
    expect(ghost.body).toMatchObject({
      allow: false,
      matchedRules: ['team.exists'],
    });
  });

  it('applies model rules: local-only, research-only and data class', async () => {
    const select = (resource: string, dataClass?: string) =>
      evaluate({
        subject: { type: 'user', id: 'u1' },
        action: 'model.select',
        resource,
        dataClass,
      });
    expect((await select('bge-m3', 'confidential')).body.allow).toBe(true);
    const cloud = await select('cloud-embed');
    expect(cloud.body.allow).toBe(false);
    expect(cloud.body.matchedRules).toContain(
      'model-policy:mlm-embedding-local'
    );
    expect((await select('sam-3')).body.allow).toBe(false);
    expect((await select('nope')).body.allow).toBe(false);
  });

  it('enforces team guardrails on writes and external calls', async () => {
    const call = (action: string, resource: string, dataClass?: string) =>
      evaluate({
        subject: { type: 'team', id: 'live' },
        action,
        resource,
        dataClass,
      });
    expect((await call('write', 'docs/audit/heartbeat/x.md')).body.allow).toBe(
      true
    );
    expect((await call('write', '/etc/passwd')).body.allow).toBe(false);
    expect(
      (await call('external-call', 'http://localhost:4000/health')).body.allow
    ).toBe(true);
    expect(
      (await call('external-call', 'https://evil.example/x')).body.allow
    ).toBe(false);
    expect(
      (await call('external-call', 'http://localhost:4000/x', 'confidential'))
        .body.allow
    ).toBe(false);
  });

  it('rejects malformed input and lists effective rules', async () => {
    expect(
      (
        await evaluate({
          subject: { type: 'robot', id: 'x' },
          action: 'dispatch',
        })
      ).status
    ).toBe(400);
    expect(
      (await evaluate({ subject: { type: 'user', id: 'x' }, action: 'fly' }))
        .status
    ).toBe(400);
    const rules = (
      await app.inject({ method: 'GET', url: '/policy/rules' })
    ).json();
    expect(rules.model.rules.length).toBeGreaterThan(0);
    expect(rules.teams.map((t: { id: string }) => t.id)).toEqual([
      'live',
      'draft',
    ]);
  });
});
