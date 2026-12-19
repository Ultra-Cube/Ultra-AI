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

# ULTRA AI — Audit Run decisions (v3.1 intake)

Date: 2026-11-21 · Branch: `autopilot/2026-11-21` · Owner answer: "take the best options based on our plan" → all ⭐ defaults adopted, with Q15 overridden to match the project's proprietary posture.

| Q   | Decision            | Choice                                                                            | Rationale                                                                                                                                                                                              |
| --- | ------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Q1  | Dashboard shell     | A — spike then decide                                                             | Evidence-based; fixed matrix tie-break                                                                                                                                                                 |
| Q2  | Open WebUI branding | A — comply, rebrand only our pages                                                | License-safe default                                                                                                                                                                                   |
| Q3  | Internal-first      | A — no SaaS deps; OSS as pinned sidecars                                          | Matches internal-first plan                                                                                                                                                                            |
| Q4  | Logo reference      | A — inspect Ultra Zone site; fallback draft v0.1                                  | Owner supplies brief later if needed                                                                                                                                                                   |
| Q5  | Kombai              | A — closest local skills + AionUi patterns, record gap                            | No Kombai access in env                                                                                                                                                                                |
| Q6  | Docker stack        | A — yes with <3 GB disk guard                                                     | 889 GB free; guard anyway                                                                                                                                                                              |
| Q7  | System apps         | A — Ollama+AirLLM w/ consent; Obsidian detect-only                                | Never bundle Obsidian                                                                                                                                                                                  |
| Q8  | Push policy         | A — push only `autopilot/2026-11-21`                                              | Target branch per run spec                                                                                                                                                                             |
| Q9  | Merge review branch | A — merge `review/2026-11-14`, resolve 4 doc conflicts                            | Recover lockfile/licence/port fixes                                                                                                                                                                    |
| Q10 | Gated items         | A — keep gated                                                                    | Token/crypto, tags, baseline moves stay gated                                                                                                                                                          |
| Q11 | Acronyms            | A — LCM=Large Concept Model, MLM=Masked Language Model, SAM=Segment Anything      | Per prompt options                                                                                                                                                                                     |
| Q12 | Team names          | A — internal Hermes teams; `grok-bot` internal-only                               | xAI trademark risk avoided                                                                                                                                                                             |
| Q13 | Hermes↔OpenClaw     | A — both directions; OpenClaw = pinned upstream `openclaw/openclaw`               | MIT, NOTICE preserved                                                                                                                                                                                  |
| Q14 | Model-zoo policy    | A — permissive/commercial-OK default; non-commercial = research-only disabled     | License-first                                                                                                                                                                                          |
| Q15 | Repo licence        | **B — proprietary** (owner override of ⭐A)                                       | Matches `LICENSE` (proprietary), AGENTS.md "Proprietary AI Platform", and prior audit C-019 finding that `package.json` "MIT" is wrong → fix metadata to `UNLICENSED`/remove, keep proprietary LICENSE |
| Q16 | Run-1 scope         | A — MUST items only (P0–P5 + P6 AT-01…06 + P7 core + P8 core + P9 core + P10–P11) | Bounded first run                                                                                                                                                                                      |

Carried-forward open items: C-019 licence SPDX fix (now resolved direction: proprietary), L-24/L-25 missing LICENSE files in imported repos, Manus closed-source decision, Skales BSL-1.1 + AI-Models_Biome GPL-3.0 stay out of bundles, C-012/C-013 decisions.
