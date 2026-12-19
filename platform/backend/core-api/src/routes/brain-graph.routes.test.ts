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

import { brainGraphRoutes } from './brain-graph.routes';

function write(file: string, text: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

describe('brain-graph routes', () => {
  let root: string;
  let outside: string;
  let app: FastifyInstance;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-bg-'));
    outside = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-bg-out-'));
    const mem = path.join(root, 'brain-stack/memory');
    write(
      path.join(mem, 'project/state.md'),
      '# State\nSee `architecture.md` and `missing.md`.\n'
    );
    write(path.join(mem, 'project/architecture.md'), '# Arch\n');
    write(
      path.join(mem, 'project/project.graph.json'),
      JSON.stringify({
        nodes: [
          { id: '@ultra-ai/api', path: 'platform/backend/core-api' },
          { id: '@ultra-ai/shared', path: 'platform/shared' },
        ],
        edges: [
          { from: '@ultra-ai/api', to: '@ultra-ai/shared' },
          { from: '@ultra-ai/api', to: '@ultra-ai/ghost' },
        ],
      })
    );
    write(path.join(mem, 'planning/phases.md'), '# phases\n');
    write(path.join(mem, 'planning/notes/deep.md'), 'not top-level\n');
    write(path.join(mem, 'ops/status.md'), '# status\n');
    write(path.join(mem, 'diagrams/x.mmd'), 'graph TD\n');
    write(path.join(mem, 'big.txt'), 'a'.repeat(70 * 1024));
    write(path.join(outside, 'secret.md'), 'secret');
    fs.symlinkSync(path.join(outside, 'secret.md'), path.join(mem, 'link.md'));
    write(
      path.join(root, 'brain-stack/agents/a01-archivist.md'),
      '---\nname: archivist\n---\n# a\n'
    );
    write(path.join(root, 'brain-stack/agents/teams.md'), '# teams\n');
    write(
      path.join(root, 'brain-stack/agents/teams/dot.yaml'),
      'id: dot\nname: Dot\nruntime: n8n\ntrigger:\n  type: schedule\nmembers:\n  - a01-archivist\n  - a99-ghost\ncapabilities:\n  - digest\n'
    );
    write(
      path.join(root, 'brain-stack/skills/ai-engineering/rag/SKILL.md'),
      '---\nname: rag\ndescription: RAG\ncolor: "#f97316"\n---\n# rag\n'
    );
    write(
      path.join(root, '.devin/skills/tdd/SKILL.md'),
      '---\nname: tdd\ndescription: tdd\n---\n'
    );
    app = Fastify();
    await app.register(brainGraphRoutes, {
      repoRoot: root,
      dataDir: path.join(root, 'data'),
    });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  });

  const graph = async (qs = '') =>
    (
      await app.inject({ method: 'GET', url: `/brain-stack/graph${qs}` })
    ).json();

  it('returns every node type with consistent stats', async () => {
    const g = await graph();
    const types = new Set(g.nodes.map((n: { type: string }) => n.type));
    for (const t of ['memory', 'skill', 'agent', 'team', 'component', 'engine'])
      expect(types.has(t)).toBe(true);
    expect(g.stats.nodes).toBe(g.nodes.length);
    expect(g.stats.edges).toBe(g.edges.length);
    const ids = g.nodes.map((n: { id: string }) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('memory:project/state.md');
    expect(ids).toContain('team:dot');
    expect(ids).toContain('agent:a01-archivist');
    expect(ids).not.toContain('agent:teams');
    expect(ids).not.toContain('memory:planning/notes/deep.md');
    expect(ids.some((i: string) => i.includes('diagrams'))).toBe(false);
    expect(ids.some((i: string) => i.startsWith('skill:devin:'))).toBe(false);
    for (const n of g.nodes) {
      expect(n.size).toBeGreaterThanOrEqual(4);
      expect(n.size).toBeLessThanOrEqual(20);
    }
  });

  it('only emits edges between existing nodes and the expected kinds', async () => {
    const g = await graph();
    const ids = new Set(g.nodes.map((n: { id: string }) => n.id));
    for (const e of g.edges) {
      expect(ids.has(e.from)).toBe(true);
      expect(ids.has(e.to)).toBe(true);
    }
    const has = (from: string, to: string, kind: string) =>
      g.edges.some(
        (e: { from: string; to: string; kind: string }) =>
          e.from === from && e.to === to && e.kind === kind
      );
    expect(has('memory:project', 'memory:project/state.md', 'contains')).toBe(
      true
    );
    expect(
      has('memory:project/state.md', 'memory:project/architecture.md', 'links')
    ).toBe(true);
    expect(has('team:dot', 'agent:a01-archivist', 'member')).toBe(true);
    expect(has('team:dot', 'engine:n8n', 'runtime')).toBe(true);
    expect(
      has('component:@ultra-ai/api', 'component:@ultra-ai/shared', 'depends')
    ).toBe(true);
    expect(g.edges.some((e: { to: string }) => e.to.includes('ghost'))).toBe(
      false
    );
  });

  it('filters by types', async () => {
    const g = await graph('?types=team,agent');
    expect(new Set(g.nodes.map((n: { type: string }) => n.type))).toEqual(
      new Set(['team', 'agent'])
    );
    expect(g.edges.every((e: { kind: string }) => e.kind === 'member')).toBe(
      true
    );
  });

  it('includes devin skills only on request', async () => {
    const g = await graph('?types=skill&includeDevin=1');
    expect(
      g.nodes.some((n: { id: string }) => n.id.startsWith('skill:devin:'))
    ).toBe(true);
  });

  it('format=force renames fields for 3d-force-graph', async () => {
    const base = await graph();
    const f = await graph('?format=force');
    expect(Object.keys(f).sort()).toEqual(['links', 'nodes']);
    expect(f.nodes).toHaveLength(base.nodes.length);
    expect(f.links).toHaveLength(base.edges.length);
    const state = f.nodes.find(
      (n: { id: string }) => n.id === 'memory:project/state.md'
    );
    const srcNode = base.nodes.find(
      (n: { id: string }) => n.id === 'memory:project/state.md'
    );
    expect(state).toEqual({
      id: srcNode.id,
      name: srcNode.label,
      group: srcNode.group,
      type: srcNode.type,
      val: srcNode.size,
      color: srcNode.color,
      meta: srcNode.meta,
    });
    for (const n of f.nodes) {
      expect(typeof n.color).toBe('string');
      expect(n).not.toHaveProperty('label');
      expect(n).not.toHaveProperty('size');
    }
    expect(f.links).toEqual(
      base.edges.map((e: { from: string; to: string; kind: string }) => ({
        source: e.from,
        target: e.to,
        kind: e.kind,
      }))
    );
  });

  it('format=force honours types filter and ignores unknown formats', async () => {
    const f = await graph('?types=team,agent&format=force');
    expect(new Set(f.nodes.map((n: { type: string }) => n.type))).toEqual(
      new Set(['team', 'agent'])
    );
    const d = await graph('?format=bogus');
    expect(d).toHaveProperty('edges');
    expect(d).toHaveProperty('stats');
  });

  it('default response stays identical after a force request (cache)', async () => {
    const before = JSON.stringify(await graph());
    await graph('?format=force');
    expect(JSON.stringify(await graph())).toBe(before);
  });

  const file = (p: string) =>
    app.inject({
      method: 'GET',
      url: `/brain-stack/memory-file?path=${encodeURIComponent(p)}`,
    });

  it('reads a memory file', async () => {
    const res = await file('project/state.md');
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.path).toBe('project/state.md');
    expect(body.truncated).toBe(false);
    expect(body.text).toContain('# State');
  });

  it('truncates at 64 KB', async () => {
    const body = (await file('big.txt')).json();
    expect(body.truncated).toBe(true);
    expect(body.bytes).toBe(70 * 1024);
    expect(body.text.length).toBe(64 * 1024);
  });

  it('rejects traversal, absolute paths and symlink escapes', async () => {
    expect((await file('../x.md')).statusCode).toBe(400);
    expect((await file('project/../../x.md')).statusCode).toBe(400);
    expect((await file(path.join(outside, 'secret.md'))).statusCode).toBe(400);
    expect((await file('link.md')).statusCode).toBe(400);
  });

  it('rejects disallowed extensions and missing path', async () => {
    write(path.join(root, 'brain-stack/memory/a.sh'), 'x');
    expect((await file('a.sh')).statusCode).toBe(400);
    const res = await app.inject({
      method: 'GET',
      url: '/brain-stack/memory-file',
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 404 for missing files', async () => {
    expect((await file('project/nope.md')).statusCode).toBe(404);
  });
});
