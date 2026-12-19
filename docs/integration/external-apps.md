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

# External Apps Integration Facades (v3.1 M2 / R7 / R22–R26)

Policy: external apps stay upstream-updated, controlled via dashboard API only — connect-only sidecars, never forked (Q3=A).

## Facades

| App                       | Facade                                                               | Status                          |
| ------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| Open WebUI                | `/webui` proxy + Tools/Functions API + SSO (`app/_lib/webui-sso.ts`) | Q1=A decided; runtime verify P7 |
| Hermes                    | engine-supervisor registration, `/api/apps` live status              | PARTIAL (C-014)                 |
| OpenClaw                  | Hermes sub-agent bridge spec                                         | BLOCKED C-008                   |
| n8n                       | connect-only sidecar :5678 (SUL)                                     | OPEN C-016                      |
| OmniRoute                 | OpenAI-compatible provider for Open WebUI                            | OPEN C-002                      |
| Obsidian                  | detect-only system app                                               | DECIDED Q7=A                    |
| Ollama / AirLLM           | local inference providers                                            | install w/ consent Q7=A         |
| Directory-Control-Systems | backend wiring + README repair                                       | OPEN R22                        |

## Runbook

- Add app → register in engine supervisor catalog → expose `/api/apps/<name>/status` → surface in `/settings` Apps tab.
- Never vendor upstream code; pin versions; record license in THIRD_PARTY_NOTICES.
