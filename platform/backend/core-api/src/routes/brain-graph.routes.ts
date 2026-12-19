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
import path from 'node:path';

import type { FastifyInstance } from 'fastify';

import {
  BRAIN_NODE_TYPES,
  buildGraph,
  type BrainGraph,
  toForceGraph,
  type BrainNodeType,
} from '../services/brain/graph-builder';

export interface BrainGraphOptions {
  repoRoot: string;
  dataDir: string;
}

const CACHE_MS = 15_000;
const MAX_BYTES = 64 * 1024;
const ALLOWED_EXT = ['.md', '.json', '.txt', '.mmd'];

export async function brainGraphRoutes(
  app: FastifyInstance,
  opts: BrainGraphOptions
) {
  const cache = new Map<string, { at: number; graph: BrainGraph }>();

  app.get('/brain-stack/graph', async (req) => {
    const q = req.query as {
      types?: string;
      includeDevin?: string;
      format?: string;
    };
    const force = q.format === 'force';
    const types = (q.types ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter((t): t is BrainNodeType =>
        (BRAIN_NODE_TYPES as string[]).includes(t)
      );
    const includeDevin = q.includeDevin === '1' || q.includeDevin === 'true';
    const key = `${[...types].sort().join(',')}|${includeDevin ? 1 : 0}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) {
      return force ? toForceGraph(hit.graph) : hit.graph;
    }
    const graph = buildGraph(opts.repoRoot, {
      types,
      includeDevin,
      dataDir: opts.dataDir,
    });
    cache.set(key, { at: Date.now(), graph });
    return force ? toForceGraph(graph) : graph;
  });

  app.get('/brain-stack/memory-file', async (req, reply) => {
    const rel = (req.query as { path?: string }).path;
    if (
      typeof rel !== 'string' ||
      !rel ||
      rel.includes('\0') ||
      rel.includes('..') ||
      path.isAbsolute(rel) ||
      path.win32.isAbsolute(rel) ||
      !ALLOWED_EXT.includes(path.extname(rel).toLowerCase())
    ) {
      return reply.code(400).send({ error: 'invalid path' });
    }
    const base = path.resolve(opts.repoRoot, 'brain-stack', 'memory');
    const target = path.resolve(base, rel);
    if (!target.startsWith(base + path.sep)) {
      return reply.code(400).send({ error: 'invalid path' });
    }
    let real: string;
    let realBase: string;
    try {
      realBase = fs.realpathSync(base);
      real = fs.realpathSync(target);
    } catch {
      return reply.code(404).send({ error: 'not found' });
    }
    if (!real.startsWith(realBase + path.sep)) {
      return reply.code(400).send({ error: 'invalid path' });
    }
    try {
      const st = fs.statSync(real);
      if (!st.isFile()) return reply.code(404).send({ error: 'not found' });
      const fd = fs.openSync(real, 'r');
      try {
        const buf = Buffer.alloc(Math.min(st.size, MAX_BYTES));
        fs.readSync(fd, buf, 0, buf.length, 0);
        return {
          path: rel,
          bytes: st.size,
          truncated: st.size > MAX_BYTES,
          text: buf.toString('utf8'),
        };
      } finally {
        fs.closeSync(fd);
      }
    } catch {
      return reply.code(404).send({ error: 'not found' });
    }
  });
}
