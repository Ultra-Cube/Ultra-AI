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

# Facts Index — consolidated 2026-11 (audit P4)

Canonical fact store: `brain-stack/memory/planning/facts/`. Legacy corpus: 119 facts ingested during P0-07 (see `ULTRA_AI_TODO.md`).

| File                              | Domain                                       |
| --------------------------------- | -------------------------------------------- |
| `architecture-master.md`          | System architecture overview                 |
| `system-arch-and-zeroai-stack.md` | Legacy ZeroAI stack map                      |
| `zeroai-architecture.md`          | ZeroAI subsystem detail                      |
| `wsl-stack-and-edge-arch.md`      | WSL deployment + edge architecture           |
| `root-docs-build-state.md`        | Root docs vs verified build state            |
| `docs-classification-batch3.md`   | Doc-inventory batch 3 classification         |
| `docs-classification-batch4.md`   | Doc-inventory batch 4 classification         |
| `planning.yaml`                   | Structured planning facts (machine-readable) |

Related memory stores:

- `memory/ops/` — project-map, status, ultra-core-integration-status (live ops state).
- `memory/planning/sources.jsonl` — provenance log for ingested facts.
- `memory/planning/coverage.md`, `glossary.md`, `timeline.md`, `phases-v3.md`, `s2b-progress.md` — planning context.
- `memory/planning/extracts/` — mechanical extracts pending agent-read conversion (P0-07b backlog).
