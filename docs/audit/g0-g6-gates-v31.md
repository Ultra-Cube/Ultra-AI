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

# Gates G0–G6 — v3.1 refresh (autopilot/2026-11-21)

Date: 2026-12-04. Prior v3.0 reports: g0-gate-report.md, g6-gate-report.md (Release/Dev base — different scope; this file is authoritative for v3.1).

| Gate               | Criterion                         | Result           | Evidence                                                                                   |
| ------------------ | --------------------------------- | ---------------- | ------------------------------------------------------------------------------------------ |
| G0 baseline        | intake decisions + env recorded   | PASS             | decisions-2026-11-21.md, environment.md, 747804bd                                          |
| G1 audit           | git/file/skills verification      | PASS w/ findings | git-audit.md, verification-report.md; C-025/026/027 logged                                 |
| G2 integration     | teams + facades spec'd            | PARTIAL          | teams YAML + agent-teams svc (P5); facades docs only — live stack needs Docker (C-016)     |
| G3 agent-os/models | model-zoo registry + router       | PARTIAL          | model-zoo.yaml + ModelZooRegistry skeleton; /models page wiring not runtime-verified       |
| G4 skills          | 8 ai-engineering SKILL.md         | PASS (doc-level) | brain-stack/skills/ai-engineering/\*/SKILL.md; skill-check not run on them                 |
| G5 design/brand    | design-audit.md + branding assets | PARTIAL          | docs/design/design-audit.md; pixel sweep pending                                           |
| G6 legal/release   | LICENSE + TPN + docs sync         | PASS             | LICENSE proprietary; TPN synced (v3.0 P6); C-019 resolved (UNLICENSED); plan-vs-reality.md |

## Blocking items (owner action required)

- C-012, C-013: credentials — Ultra-Core env, gated features stay gated (Q10=A).
- C-016: Docker daemon unavailable in WSL — runtime integration gates stay PARTIAL.
- C-002/C-008/C-011: OmniRoute build, OpenClaw access, airllm verify — OPEN.

## Verdict

v3.1 MUST scope (Q16=A): all audit phases P0–P6 executed and committed; P7–P9 core delivered at spec/doc level; P10–P11 complete. Runtime-dependent items honestly marked PARTIAL/BLOCKED — no false VERIFIED claims.
