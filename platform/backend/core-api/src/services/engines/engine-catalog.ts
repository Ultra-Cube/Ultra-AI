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
 * Static engine catalogue (id, label, port, health path).
 *
 * Single in-process copy used by GET /engines (offline fallback) and by the
 * Agent OS TCP probes. core-api must work without the desktop bridge, so it
 * cannot import the supervisor at runtime. The upstream source of truth is
 * platform/services/engine-supervisor/src/manifests.ts (ENGINE_PRESETS);
 * engine-catalog.test.ts fails when the two drift.
 */
export interface EngineCatalogEntry {
  id: string;
  label: string;
  port: number;
  healthPath?: string;
}

export const ENGINE_CATALOG: readonly EngineCatalogEntry[] = [
  { id: 'ollama', label: 'Ollama', port: 11434, healthPath: '/api/tags' },
  {
    id: '9router',
    label: '9router / OmniRoute',
    port: 20128,
    healthPath: '/health',
  },
  { id: 'openclaw', label: 'OpenClaw', port: 18789, healthPath: '/health' },
  {
    id: 'openhands',
    label: 'OpenHands (agentic coding workspace)',
    port: 3300,
    healthPath: '/health',
  },
  { id: 'langflow', label: 'Langflow', port: 7860, healthPath: '/health' },
  {
    id: 'openvscode-server',
    label: 'Ultra Studio (Code-OSS web IDE, Open VSX)',
    port: 8443,
    healthPath: '/',
  },
  { id: 'dify', label: 'Dify', port: 5001, healthPath: '/health' },
  { id: 'n8n', label: 'n8n', port: 5678, healthPath: '/healthz' },
  {
    id: 'airllm',
    label: 'airllm (low-VRAM LLM inference)',
    port: 8090,
    healthPath: '/health',
  },
  {
    id: 'open-webui',
    label: 'Open WebUI (chat surface)',
    port: 8080,
    healthPath: '/',
  },
  {
    id: 'hermes',
    label: 'Hermes Agent backend (JSON-RPC/WebSocket gateway)',
    port: 9119,
  },
  {
    id: 'hermes-dashboard',
    label: 'Hermes Dashboard (web UI, isolated)',
    port: 9120,
    healthPath: '/api/health',
  },
  {
    id: 'obsidian',
    label: 'Obsidian (detect-only vault memory)',
    port: 27123,
  },
];
