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

# Glossary

| Term           | Meaning                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| Brain-Stack    | `brain-stack/`: agents, skills, models, memory, prompts, registry                                                 |
| core-api       | Fastify backend on :4000 (`platform/backend/core-api`)                                                            |
| desktop-bridge | JSON-RPC process on :19477 that runs engine lifecycle calls                                                       |
| Engine         | An external app managed by `engine-supervisor` (manifest in `manifests.ts`)                                       |
| Team           | One of five agent teams declared in `brain-stack/agents/teams/*.yaml`: Dot, Muse, GrokBot, SkillTree, AnyModelBot |
| Profile        | Generated Hermes agent profile for a team (`brain-stack/agents/profiles/hermes/`)                                 |
| Guardrails     | Per-team rate limit, allow-list, and dry-run policy (`platform/services/agent-teams`)                             |
| Model zoo      | Registry of model families (`brain-stack/models/model-zoo.yaml`)                                                  |
| Model policy   | Editable routing rules stored by core-api (`GET/PUT /models/policy`)                                              |
| CP-\*          | Completion phase codes (`docs/audit/completion-phases.md`)                                                        |
| Gate G0–G6     | Phase acceptance gates (`docs/audit/g0-g6-gates-v31.md`)                                                          |
| DCS            | Directory-Control-Systems (`control/directory-control-systems`)                                                   |
| SUL            | n8n Sustainable Use License; forbids vendoring, so n8n stays connect-only                                         |
