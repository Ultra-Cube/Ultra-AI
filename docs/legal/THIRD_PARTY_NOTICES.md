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

# THIRD-PARTY NOTICES — Ultra AI

> Generated inventory of third-party components integrated into Ultra AI.
> Primary source: `docs/v2/legal-licensing.md` (full 20-component matrix).
> Ultra AI itself is **proprietary** — see `LICENSE` at repository root.

## Open-source components

| Component                                    | License                                                 | Integration mode                                                                               | Notes                                                                         |
| -------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Hermes Agent (Nous Research)                 | MIT                                                     | Brain / engine                                                                                 | Keep copyright + licence notice                                               |
| OpenClaw                                     | MIT                                                     | Background assistant (:18789)                                                                  | Notices; pairing required                                                     |
| Ollama                                       | MIT                                                     | Local model runtime (:11434)                                                                   | Model weights carry own licences                                              |
| 9router / OmniRoute                          | MIT                                                     | Provider router (:20128)                                                                       | OAuth pooling disabled by default                                             |
| Langflow                                     | MIT                                                     | Flow builder                                                                                   | Default flow engine (Dify is SUL-adjacent)                                    |
| Open WebUI                                   | BSD-3 + branding clause                                 | UI shell (:8080)                                                                               | No white-labelling; branding intact                                           |
| n8n                                          | Sustainable Use License                                 | Workflow automation (:5678)                                                                    | **Connect-only** — never bundled/hosted                                       |
| Dify                                         | Apache-2.0 + conditions                                 | Single-tenant engine                                                                           | No multi-tenant operation                                                     |
| AirLLM                                       | Apache-2.0                                              | Large-model inference                                                                          | —                                                                             |
| LiteLLM                                      | MIT                                                     | LLM gateway patterns                                                                           | —                                                                             |
| Agent Mirror (gnufoo/agent-mirror @4f28b921) | No LICENSE file; README says MIT, package.json says ISC | Connect-only: gitignored clone, run by `scripts/agent-mirror.sh`, Brain-Stack Live tab (:3008) | Not redistributed; ask upstream to add a LICENSE before any vendoring (CP-N1) |
| three.js 0.160.0                             | MIT                                                     | npm dependency (frontend 3D view; local copy for Agent Mirror)                                 | Keep copyright notice                                                         |
| 3d-force-graph 1.73.4                        | MIT                                                     | Local copy inside the Agent Mirror clone (no CDN)                                              | Keep copyright notice                                                         |

## Restricted / conditional components

| Component       | License         | Constraint                                                                         |
| --------------- | --------------- | ---------------------------------------------------------------------------------- |
| Skales          | BSL 1.1         | Personal/learning only; excluded from builds; converts to Apache-2.0 on 2030-04-19 |
| AI-Models_Biome | GPL-3.0         | Separate-process use only; never link into Ultra AI code                           |
| Kimi K2.x       | Modified MIT    | Display model name if >100M MAU or >$20M monthly revenue                           |
| Kimi K3         | Kimi K3 License | Display trigger + MaaS agreement required for reselling hosted inference           |
| DeepSeek models | MIT (weights)   | Model weights open; verify per-variant                                             |

## Proprietary (detect-only, not redistributed)

| Component | Status                                                             |
| --------- | ------------------------------------------------------------------ |
| Obsidian  | Proprietary — detected at runtime, never bundled or auto-installed |
| Manus     | Closed commercial API — optional connector with user key only      |

## Additional components (from `docs/v2/legal-licensing.md` matrix)

| Component                          | License                                                                | Stance / notes                                                    |
| ---------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| OpenManus (FoundationAgents)       | MIT                                                                    | Open agent framework; notices                                     |
| DeepSeek V4 weights (Pro/Flash)    | MIT (verify per-checkpoint; earlier code models used DeepSeek License) | Notices; per-model check                                          |
| DeepSeek Harness (dsh)             | MIT (preview)                                                          | Notices; maturity + licence check pending                         |
| DeepSeek DeepSpec                  | MIT (SpecForge Apache-2.0, DFlash MIT)                                 | Keep upstream notices; pin SHA                                    |
| GLM-5 / 5.1 / 5.2 (Z.ai)           | MIT                                                                    | Notices; Z.ai API has own terms                                   |
| Code-OSS / VSCodium build scripts  | MIT                                                                    | "Ultra Studio" optional; no Microsoft binaries/branding/telemetry |
| AionUi                             | Apache-2.0                                                             | Reference UI; NOTICE + changes stated                             |
| OpenHands                          | MIT core; `enterprise/` source-available (PolyForm)                    | Exclude `enterprise/` from bundles                                |
| Claude Code Game Studios           | MIT                                                                    | Pattern source; keep notice/credit if text copied                 |
| AI-Models_Biome (orphan import)    | GPL-3.0                                                                | Separate-process only; never link into Ultra AI code              |
| AI-Tools_quant-mind (orphan)       | MIT                                                                    | Notices                                                           |
| Tools_godmodeanimation (orphan)    | Apache-2.0                                                             | NOTICE                                                            |
| Directory-Control-Systems (orphan) | MIT per package.json; no LICENSE file                                  | Add LICENSE (pending)                                             |
| project-template (orphan)          | MIT per package.json; no LICENSE file                                  | Add LICENSE (pending)                                             |

## Bundled skills inventory

All skills under `.devin/skills/` retain their original licences; see
`external/mdskills-catalog/security-scan-report.json` and per-skill
`LICENSE*` files where present. The full authoritative matrix (L-01…L-26)
with per-component obligations and statuses lives in
`docs/v2/legal-licensing.md`.
