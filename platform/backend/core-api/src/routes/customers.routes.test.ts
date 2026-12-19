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

import { customersRoutes } from './customers.routes';

const valid = {
  version: 2,
  clients: [{ id: 'c1', name: 'Acme', teams: 1 }],
  teams: [
    {
      id: 't1',
      name: 'Ops',
      client: 'c1',
      tasks: ['chat'],
      schedule: '0 9 * * *',
      monthlyTokenBudget: 1000,
    },
  ],
};

describe('customers routes', () => {
  let root: string;
  let app: FastifyInstance;

  const build = async () => {
    app = Fastify();
    await app.register(customersRoutes, { dataDir: path.join(root, 'data') });
    await app.ready();
  };

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-cust-'));
    await build();
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('reports exists:false before anything is saved', async () => {
    const body = (
      await app.inject({ method: 'GET', url: '/customers' })
    ).json();
    expect(body).toMatchObject({
      exists: false,
      version: 2,
      clients: [],
      teams: [],
    });
  });

  it('stores normalized data atomically and survives a restart', async () => {
    const put = await app.inject({
      method: 'PUT',
      url: '/customers',
      payload: valid,
    });
    expect(put.statusCode).toBe(200);
    expect(put.json().teams[0]).toMatchObject({
      model: 'auto',
      enabled: true,
      dataClass: 'internal',
    });
    const dir = path.join(root, 'data');
    expect(fs.readdirSync(dir)).toEqual(['customers.json']);
    await app.close();
    await build();
    const got = (await app.inject({ method: 'GET', url: '/customers' })).json();
    expect(got.exists).toBe(true);
    expect(got.clients[0]).toMatchObject({
      id: 'c1',
      plan: 'standard',
      locale: 'en',
    });
    expect(typeof got.updatedAt).toBe('string');
  });

  it.each([
    ['wrong version', { ...valid, version: 1 }],
    ['non-array clients', { ...valid, clients: {} }],
    [
      'bad cron',
      { ...valid, teams: [{ ...valid.teams[0], schedule: 'every day' }] },
    ],
    [
      'bad dataClass',
      { ...valid, teams: [{ ...valid.teams[0], dataClass: 'secret' }] },
    ],
    [
      'duplicate client id',
      { ...valid, clients: [valid.clients[0], valid.clients[0]] },
    ],
    [
      'negative budget',
      { ...valid, teams: [{ ...valid.teams[0], monthlyTokenBudget: -1 }] },
    ],
    ['missing name', { ...valid, clients: [{ id: 'c2' }] }],
  ])('rejects %s with 400 and keeps stored data', async (_n, payload) => {
    await app.inject({ method: 'PUT', url: '/customers', payload: valid });
    const res = await app.inject({ method: 'PUT', url: '/customers', payload });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toEqual(expect.any(String));
    const got = (await app.inject({ method: 'GET', url: '/customers' })).json();
    expect(got.clients).toHaveLength(1);
    expect(got.clients[0].name).toBe('Acme');
  });

  it('treats a corrupt file as empty', async () => {
    const dir = path.join(root, 'data');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'customers.json'), '{not json');
    const got = (await app.inject({ method: 'GET', url: '/customers' })).json();
    expect(got.exists).toBe(false);
  });
});
