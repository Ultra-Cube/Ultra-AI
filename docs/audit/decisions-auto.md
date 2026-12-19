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

# Decisions Auto-Log — Master Prompt v3.1 intake

All 16 decision cards were posted; owner did not answer within the intake window → **all DEFAULTED** to the ⭐ recommended option. Reversible per row.

| id  | time | decision                                                                                                           | reason                                         | how to reverse                                                |
| --- | ---- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------- |
| Q1  | P0   | A — spike-then-decide dashboard shell; tie-break: keep Next.js shell, Open WebUI for chat, Hermes dashboard linked | Conflicting owner requirements; evidence-first | Re-open card, pick B/C/D                                      |
| Q2  | P0   | A — comply with Open WebUI branding clause; keep name/logo; request permission in parallel                         | BSD-3 + branding clause since v0.6.6           | Pin ≤v0.6.5 (option C)                                        |
| Q3  | P0   | A — internal-first; no SaaS dependency; OSS as pinned sidecars                                                     | Owner requirement T-03                         | Allow forks (B) or local-only (C)                             |
| Q4  | P0   | A — inspect Ultra Zone site; fallback draft v0.1 + written brief                                                   | Reference may be unreachable                   | Owner drops file at `distribution/assets/branding/reference/` |
| Q5  | P0   | A — use closest design skills (`frontend-design`, `design-system`, `figma-implement-design`); record gap           | No Kombai skill exists in repo                 | Owner supplies Kombai output                                  |
| Q6  | P0   | A — docker compose for monitoring stack with <3 GB disk guard                                                      | Docker daemon currently down; will re-probe    | Monitoring only / no Docker                                   |
| Q7  | P0   | A — install Ollama + AirLLM with consent; Obsidian detect-only, never bundled                                      | Obsidian is proprietary                        | Install all / detect only                                     |
| Q8  | P0   | A — push only to work branch; owner merges                                                                         | Autonomy contract §2.3                         | Push to release/\* directly                                   |
| Q9  | P0   | A — merge `review/2026-11-14` bundle, resolve 4 doc conflicts, regenerate lockfile                                 | Bundle carries lockfile/licence/port fixes     | Cherry-pick subset / skip                                     |
| Q10 | P0   | A — gated items stay gated                                                                                         | Legal/safety                                   | List unlocks                                                  |
| Q11 | P0   | A — LCM=Large Concept Model, MLM=Masked Language Model, SAM=Segment Anything                                       | Prompt defaults + S16 research                 | Re-map families                                               |
| Q12 | P0   | A — internal Hermes-profile teams; `grok-bot` internal id only (xAI trademark)                                     | Trademark risk                                 | Rename publicly later                                         |
| Q13 | P0   | A — bidirectional Hermes↔OpenClaw; OpenClaw = pinned upstream `openclaw/openclaw`                                  | Update-from-upstream requirement               | One-direction only                                            |
| Q14 | P0   | A — permissive/commercial-OK licences only by default; NC/gated = research-only disabled                           | xLAM CC-BY-NC etc.                             | Allow all for local experiments                               |
| Q15 | P0   | A — Apache-2.0 (ADR-0008, G-0.3)                                                                                   | Recorded decision beats v3 P6.1 contradiction  | Proprietary / open-core                                       |
| Q16 | P0   | A — MUST items only; rest → `docs/audit/backlog-run2.md` + `RUN2_PROMPT.md`                                        | 28–38 h scope vs 8 h run                       | Attempt everything                                            |
