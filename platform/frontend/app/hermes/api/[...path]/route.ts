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

import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { NextRequest, NextResponse } from 'next/server';

const HERMES_API = process.env.HERMES_API_URL || 'http://127.0.0.1:8642';
// Key resolution (server-side only): env, then the api_server key file written by
// scripts/hermes.sh (~/.config/ultra-ai/hermes-api.env), then the old spike default.
function hermesKey(): string {
  if (process.env.HERMES_API_KEY) return process.env.HERMES_API_KEY;
  try {
    const raw = readFileSync(
      join(homedir(), '.config/ultra-ai/hermes-api.env'),
      'utf8'
    );
    const m = raw.match(
      /^\s*(?:HERMES_API_KEY|API_SERVER_KEY)\s*=\s*"?([^"\r\n]+)"?\s*$/m
    );
    if (m) return m[1].trim();
  } catch {
    /* no key file */
  }
  return 'ultra-spike-local-key';
}
const HERMES_KEY = hermesKey();

async function proxy(req: NextRequest, path: string[]) {
  const target = `${HERMES_API}/${path.join('/')}${req.nextUrl.search}`;
  const headers: Record<string, string> = {
    'content-type': req.headers.get('content-type') || 'application/json',
    authorization: `Bearer ${HERMES_KEY}`,
  };
  const upstream =
    req.method === 'GET' || req.method === 'HEAD'
      ? await fetch(target, { headers, cache: 'no-store' })
      : await fetch(target, {
          method: req.method,
          headers,
          body: await req.text(),
        });
  const body = await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      'content-type':
        upstream.headers.get('content-type') || 'application/json',
    },
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    return await proxy(req, params.path);
  } catch {
    return NextResponse.json(
      { error: 'hermes-api unreachable' },
      { status: 502 }
    );
  }
}
export async function POST(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    return await proxy(req, params.path);
  } catch {
    return NextResponse.json(
      { error: 'hermes-api unreachable' },
      { status: 502 }
    );
  }
}
