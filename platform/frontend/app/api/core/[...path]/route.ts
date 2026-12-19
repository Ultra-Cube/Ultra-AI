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

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const API_URL = process.env.API_URL || 'http://localhost:4000';

/**
 * Allow-listed proxy to core-api for the control-surface pages (CP-B2).
 * Only the listed path prefixes and methods are forwarded; everything else
 * returns 404 so this cannot be used as an open relay to :4000.
 */
const ALLOW: Array<{ re: RegExp; methods: string[] }> = [
  { re: /^engines\/matrix$/, methods: ['GET'] },
  { re: /^engines\/[a-z0-9-]+\/restart$/, methods: ['POST'] },
  { re: /^skills(\/.*)?$/, methods: ['GET', 'PUT', 'POST'] },
  { re: /^brain-stack\/(graph|memory-file)$/, methods: ['GET'] },
  { re: /^agent-os\/(overview|agents|route)$/, methods: ['GET', 'POST'] },
  { re: /^work\/trails$/, methods: ['GET'] },
  { re: /^customers$/, methods: ['GET', 'PUT'] },
  { re: /^models\/(policy|entries(\/.*)?)$/, methods: ['GET', 'PUT'] },
  { re: /^policy\/rules$/, methods: ['GET'] },
  { re: /^project\/overview$/, methods: ['GET'] },
  { re: /^policy\/evaluate$/, methods: ['POST'] },
  {
    re: /^hermes\/teams(\/[a-z0-9-]+(\/(guardrails|dry-run))?)?$/,
    methods: ['GET', 'POST'],
  },
];

async function forward(req: NextRequest, parts: string[]) {
  const path = parts.map(decodeURIComponent).join('/');
  const rule = ALLOW.find((r) => r.re.test(path));
  if (!rule || !rule.methods.includes(req.method)) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  const url = `${API_URL}/${parts.join('/')}${req.nextUrl.search}`;
  const reqBody =
    req.method !== 'GET' && req.method !== 'HEAD' ? await req.text() : '';
  try {
    // Fastify rejects application/json with an empty body, so the header is
    // only sent when there is a body (e.g. the Restart button posts nothing).
    const res = await fetch(url, {
      method: req.method,
      headers: reqBody ? { 'content-type': 'application/json' } : undefined,
      body: reqBody || undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        'content-type': res.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch (err) {
    console.error('[api/core proxy]', req.method, url, err);
    return NextResponse.json(
      { error: 'core-api unreachable' },
      { status: 502 }
    );
  }
}

type Ctx = { params: { path: string[] } };

export async function GET(req: NextRequest, ctx: Ctx) {
  return forward(req, ctx.params.path);
}
export async function PUT(req: NextRequest, ctx: Ctx) {
  return forward(req, ctx.params.path);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  return forward(req, ctx.params.path);
}
