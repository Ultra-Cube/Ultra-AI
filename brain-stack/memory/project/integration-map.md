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

# Integration map — external apps and how Ultra-AI controls them

Detail per engine: `docs/audit/capability-matrix.md`. Live view: `GET /engines/matrix`.

| App                                 | Role              | Control channel                  | Deployment                  | Status                      |
| ----------------------------------- | ----------------- | -------------------------------- | --------------------------- | --------------------------- |
| Open WebUI                          | chat shell        | `/webui` rewrite, SSO headers    | Docker container            | live                        |
| n8n                                 | automation        | REST + container lifecycle       | Docker container            | live                        |
| Ollama                              | local models      | container lifecycle, `/api/tags` | Docker container            | live                        |
| OpenClaw                            | agent backend     | native CLI, gateway :18789       | local clone                 | live                        |
| Hermes                              | agent runtime     | native CLI `hermes serve`        | not deployed                | blocked on runtime decision |
| OmniRoute                           | model router      | native CLI                       | build fails (OOM at 7.5 GB) | retry with 12 GB            |
| Obsidian                            | vault memory      | Local REST API                   | detect-only (proprietary)   | policy                      |
| Grafana / Prometheus / Alertmanager | observability     | compose                          | Docker                      | live                        |
| Ultra-Core                          | blockchain bridge | `ultra-core-bridge`              | needs URL and credentials   | owner-blocked (C-013)       |

Policies: n8n is connect-only (SUL license, C-009); Obsidian is never auto-installed (C-010).
