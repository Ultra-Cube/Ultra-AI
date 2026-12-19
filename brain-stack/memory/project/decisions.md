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

# Decisions — settled (audit v3.1 Q-cards, all ⭐ defaults confirmed by owner 2026-12-03)

Authoritative record: `docs/audit/plan-crosswalk.md` + prior thread summary.
Anything not listed here is OPEN — see `open-items.md`.

| #   | Decision                  | Choice                                                                        | Consequence                                                     |
| --- | ------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Q1  | Dashboard shell           | Next.js shell + Open WebUI chat + Hermes dashboard linked (spike-then-decide) | P8/P9 shell work must keep all three mounts                     |
| Q2  | Open WebUI branding       | Comply upstream; rebrand only our pages                                       | No logo/name changes to vendored Open WebUI                     |
| Q3  | External deps             | No SaaS; OSS as pinned sidecars, never forked                                 | `external/` stays gitignored reference; product imports via API |
| Q4  | Logo                      | Agent inspects Ultra Zone site; fallback draft v0.1                           | Branding artifacts in `distribution/assets/branding/`           |
| Q5  | Kombai                    | Use closest existing skills + AionUi patterns                                 | Record capability gap, no external Kombai dependency            |
| Q6  | Docker stack              | Yes, with <3 GB disk guard                                                    | Compose probes bounded; `npm run docker:dev`/`docker:down`      |
| Q7  | System apps               | Ollama+AirLLM install w/ consent; Obsidian detect-only                        | Never bundle Obsidian                                           |
| Q8  | Push policy               | Push only `autopilot/2026-11-21`                                              | Prior run pushed `release/planning-study` once (v3)             |
| Q9  | Merge `review/2026-11-14` | YES — merged, 4 doc conflicts resolved, lockfile regenerated                  | C-021 closed; baseline now includes review branch               |
| Q10 | Gated items               | Keep gated (token/crypto, tags, baseline moves)                               | No crypto/token code without explicit owner unlock              |
| Q11 | Acronyms                  | LCM=Large Concept Model, MLM=Masked Language Model, SAM=Segment Anything      | Glossary in `memory/planning/glossary.md`                       |
| Q12 | Agent teams               | Internal Hermes teams; `grok-bot` internal-only                               | `brain-stack/agents/teams/*.yaml` naming                        |
| Q13 | Hermes↔OpenClaw           | Both directions; OpenClaw pinned upstream                                     | `openclaw/openclaw` reference only                              |
| Q14 | Model Zoo                 | Permissive/commercial-OK default; non-commercial = research-only disabled     | `brain-stack/models/model-zoo.yaml` policy field                |
| Q15 | Repo licence              | Apache-2.0                                                                    | See C-019 conflict (package.json MIT strings)                   |
| Q16 | Run scope                 | MUST items only: P0–P5 + P6 AT-01..06 + P7/P8/P9 core + P10–P11               | This audit's scope boundary                                     |

## Prior-series ADRs (written)

- `docs/adr/ADR-001` Model Foundry v0 · `ADR-002` Ultra-Core receiver+tiers · `ADR-003` Open WebUI mount
- `brain-stack/memory/planning/decisions/ADR-0001` hybrid crew runtime · `ADR-0002` tag+licence

## Referenced-but-unwritten ADRs (gap → P10)

ADR-0003 (Open WebUI unmodified), ADR-0004 (Hermes backend-only), ADR-0008 (licence),
ADR-0009 (ingestion policy), ADR-0010 (settings set) — see `planning/decisions/ADR-INDEX.md`.
