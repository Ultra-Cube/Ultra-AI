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

# API catalogue (pointer)

The canonical, complete endpoint list is `docs/audit/api-catalogue.md`. This file records what changed after it
was generated, so agents reading project memory do not miss new routes.

| Added in | Method and path                                                      | Purpose                                                                |
| -------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| CP-B1    | `GET /engines/matrix`                                                | capability matrix: lifecycle type, operations, live state              |
| CP-B1    | `GET /skills`, `GET /skills/:id`                                     | aggregated skills (agents YAML, `.devin` skills, `brain-stack` skills) |
| CP-B1    | `PUT /skills/:id`, `POST /skills/reload`                             | edit metadata overrides, rescan disk                                   |
| CP-B1    | `GET/PUT /models/policy`, `PUT /models/entries/:id`                  | routing policy and editable model fields                               |
| CP-C2    | `GET /hermes/teams/:id/guardrails`, `POST /hermes/teams/:id/dry-run` | guardrails and dry-run                                                 |
