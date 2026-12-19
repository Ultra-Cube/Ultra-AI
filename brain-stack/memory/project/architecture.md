<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
║                                                                          ║
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

# Architecture — verified runtime layout

Sources: `platform/backend/core-api/src/index.ts`, `platform/services/engine-supervisor/src/manifests.ts`,
`platform/frontend/next.config.js`, `docs/audit/capability-matrix.md`.

## Layers

```mermaid
flowchart LR
  U[Browser] --> FE[Next.js frontend :3000]
  FE -->|/api/* proxies| API[core-api Fastify :4000]
  FE -->|/webui rewrite| WUI[Open WebUI :8080]
  API -->|JSON-RPC| BR[desktop-bridge :19477]
  BR --> SUP[engine-supervisor]
  SUP --> DK[Docker: n8n, ollama, open-webui]
  SUP --> NAT[Native: openclaw, hermes, omniroute]
  API --> YAML[brain-stack YAML and SKILL.md]
  API --> N8N[n8n :5678]
```

## Rules that hold today

- The frontend never talks to engines directly; every call goes through core-api (`app/api/**` proxies).
- core-api controls engines only through the desktop-bridge JSON-RPC (`engines.*`). When the bridge is down,
  `GET /engines` falls back to a static catalog with TCP probes and reports `bridge: "offline"`.
- Team, skill, and model declarations live in files (`brain-stack/agents/teams/*.yaml`,
  `.devin/skills/*/SKILL.md`, `brain-stack/models/model-zoo.yaml`). The API reads them; it does not own them.
- External apps (Hermes, OpenClaw, n8n, OmniRoute, Obsidian) are backend-only and updatable separately (ADR-004).

## Ports

3000 frontend, 4000 core-api, 5678 n8n, 8080 Open WebUI, 9090 Prometheus, 9093 Alertmanager, 3001 Grafana,
11434 Ollama, 18789 OpenClaw, 19477 desktop-bridge, 9119 Hermes (not deployed), 20128 OmniRoute (build blocked).
Probe all with `bash scripts/port-matrix.sh`.
