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

/**
 * Engine capability matrix (CP-B1 / Workstream B.1).
 *
 * Static capability metadata per engine id (mirrors
 * platform/services/engine-supervisor/src/manifests.ts) merged with the live
 * state returned by GET /engines. Pure functions so they can be unit tested.
 */

export type LifecycleType =
  | 'dockerContainer'
  | 'dockerCompose'
  | 'native'
  | 'detect-only';

export type EngineOperation = 'start' | 'stop' | 'restart' | 'probe';

export interface EngineCapability {
  type: LifecycleType;
  category:
    | 'llm'
    | 'agent'
    | 'automation'
    | 'ide'
    | 'memory'
    | 'ui'
    | 'observability';
  operations: EngineOperation[];
  managed: boolean;
  notes?: string;
}

const ALL_OPS: EngineOperation[] = ['start', 'stop', 'restart', 'probe'];

export const ENGINE_CAPABILITIES: Record<string, EngineCapability> = {
  ollama: {
    type: 'dockerContainer',
    category: 'llm',
    operations: ALL_OPS,
    managed: true,
  },
  '9router': {
    type: 'native',
    category: 'llm',
    operations: ALL_OPS,
    managed: true,
    notes:
      'C-002 resolved: OmniRoute runs from the prebuilt Docker image (container ultra-ai-omniroute, scripts/omniroute.sh); the native preset is kept for non-Docker hosts',
  },
  openclaw: {
    type: 'native',
    category: 'agent',
    operations: ALL_OPS,
    managed: true,
  },
  openhands: {
    type: 'native',
    category: 'agent',
    operations: ALL_OPS,
    managed: true,
  },
  langflow: {
    type: 'native',
    category: 'automation',
    operations: ALL_OPS,
    managed: true,
  },
  'openvscode-server': {
    type: 'native',
    category: 'ide',
    operations: ALL_OPS,
    managed: true,
  },
  dify: {
    type: 'dockerCompose',
    category: 'automation',
    operations: ALL_OPS,
    managed: false,
    notes: 'opt-in only',
  },
  n8n: {
    type: 'dockerContainer',
    category: 'automation',
    operations: ALL_OPS,
    managed: true,
    notes: 'SUL: connect-only',
  },
  airllm: {
    type: 'native',
    category: 'llm',
    operations: ALL_OPS,
    managed: true,
    notes: 'install needs owner consent',
  },
  'open-webui': {
    type: 'dockerContainer',
    category: 'ui',
    operations: ALL_OPS,
    managed: true,
  },
  hermes: {
    type: 'native',
    category: 'agent',
    operations: ALL_OPS,
    managed: true,
    notes: 'not deployed yet',
  },
  'hermes-dashboard': {
    type: 'native',
    category: 'agent',
    operations: ALL_OPS,
    managed: true,
  },
  obsidian: {
    type: 'detect-only',
    category: 'memory',
    operations: ['probe'],
    managed: false,
    notes: 'proprietary; never auto-installed',
  },
};

export interface LiveEngine {
  id: string;
  label?: string;
  state?: string;
  port?: number;
  healthOk?: boolean;
  lastError?: string;
  [k: string]: unknown;
}

export interface MatrixRow extends Partial<EngineCapability> {
  id: string;
  label: string;
  port?: number;
  state: string;
  healthOk: boolean;
  lastError?: string;
  known: boolean;
  /** true when start/stop/restart are allowed in the current state. */
  canStart: boolean;
  canStop: boolean;
}

export function buildMatrix(engines: LiveEngine[]): MatrixRow[] {
  return engines.map((e) => {
    const cap = ENGINE_CAPABILITIES[e.id];
    const running = e.state === 'running' || e.state === 'starting';
    const controllable = Boolean(cap && cap.operations.includes('start'));
    return {
      ...(cap ?? {}),
      id: e.id,
      label: e.label ?? e.id,
      port: e.port,
      state: e.state ?? 'unknown',
      healthOk: Boolean(e.healthOk),
      lastError: e.lastError,
      known: Boolean(cap),
      canStart: controllable && !running,
      canStop: controllable && running,
    };
  });
}

export function summarize(rows: MatrixRow[]) {
  return {
    total: rows.length,
    running: rows.filter((r) => r.state === 'running').length,
    healthy: rows.filter((r) => r.healthOk).length,
    controllable: rows.filter((r) => r.operations?.includes('start')).length,
    byType: rows.reduce<Record<string, number>>((acc, r) => {
      const t = r.type ?? 'unknown';
      acc[t] = (acc[t] ?? 0) + 1;
      return acc;
    }, {}),
  };
}
