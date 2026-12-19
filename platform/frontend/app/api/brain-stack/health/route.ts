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

import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const API_URL = process.env.API_URL || 'http://127.0.0.1:4000';
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://127.0.0.1:4100';
const HERMES_URL = process.env.HERMES_URL || 'http://127.0.0.1:9119';

type Status = 'up' | 'down' | 'library';
interface Check {
  status: Status;
  detail: string;
}

async function getJson(url: string): Promise<{ ok: boolean; body: any }> {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    return { ok: res.ok, body: await res.json().catch(() => null) };
  } catch {
    return { ok: false, body: null };
  }
}

const LIBRARY = (pkg: string): Check => ({
  status: 'library',
  detail: `${pkg} (library, no runtime service)`,
});

/**
 * Brain-Stack section health (CP-L). Checked server-side against the real
 * source of each section, instead of browser probes that cannot reach other
 * origins. Libraries are reported separately and not counted as down.
 */
export async function GET() {
  const [health, graph, skills, gateway, hermes, zeroai, engines] =
    await Promise.all([
      getJson(`${API_URL}/health`),
      getJson(`${API_URL}/brain-stack/graph`),
      getJson(`${API_URL}/skills?q=__count_only__`),
      getJson(`${GATEWAY_URL}/health`),
      getJson(`${HERMES_URL}/api/health`),
      getJson(`${API_URL}/zeroai/state`),
      getJson(`${API_URL}/engines`),
    ]);
  const memoryFiles = graph.body?.stats?.byType?.memory ?? 0;
  const skillTotal = skills.body?.counts?.total ?? 0;

  const checks: Record<string, Check> = {
    core: health.ok
      ? { status: 'up', detail: 'core-api :4000 healthy' }
      : { status: 'down', detail: 'core-api :4000 not answering' },
    memory:
      graph.ok && memoryFiles > 0
        ? { status: 'up', detail: `${memoryFiles} memory files indexed` }
        : { status: 'down', detail: 'memory graph unavailable' },
    skills:
      skills.ok && skillTotal > 0
        ? { status: 'up', detail: `${skillTotal} skills registered` }
        : { status: 'down', detail: 'skills registry unavailable' },
    gateway: gateway.ok
      ? { status: 'up', detail: 'gateway :4100 healthy' }
      : {
          status: 'down',
          detail: 'gateway :4100 not running (start: scripts/dev-stack.sh up)',
        },
    hermes: hermes.ok
      ? {
          status: 'up',
          detail: `hermes serve :9119 v${hermes.body?.version ?? '?'}`,
        }
      : { status: 'down', detail: 'hermes :9119 not answering' },
    zeroai: zeroai.ok
      ? { status: 'up', detail: 'ZeroAI state served by core-api' }
      : { status: 'down', detail: 'ZeroAI state unavailable' },
    supervisor:
      engines.ok && engines.body?.connected
        ? { status: 'up', detail: 'engine supervisor via desktop-bridge' }
        : {
            status: 'down',
            detail:
              'desktop-bridge :19477 offline; engine list from static catalog',
          },
    mcp: LIBRARY('@ultra-ai/mcp-hub'),
    bridge: LIBRARY('ultra-core-bridge'),
    edge: LIBRARY('@ultra-ai/edge-proxy'),
    ports: LIBRARY('@ultra-ai/port-registry'),
    secrets: LIBRARY('@ultra-ai/secrets-vault'),
  };
  return NextResponse.json({ generatedAt: new Date().toISOString(), checks });
}
