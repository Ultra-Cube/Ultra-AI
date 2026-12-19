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

# Open-Source Evaluation — 2026-11 (v3.1 M9 / R30, R34)

Scope: candidates that can strengthen Ultra-AI without violating internal-first policy (Q3=A: OSS as pinned sidecars, never forked).

## Adopt (already integrated / planned as sidecars)

| Project               | Use                       | License          | Notes                                                   |
| --------------------- | ------------------------- | ---------------- | ------------------------------------------------------- |
| Open WebUI            | chat shell (Q1=A)         | BSD-3            | branding clause: keep name/logo, rebrand our pages only |
| Hermes (NousResearch) | primary agent engine      | open             | :9119 + openai-bridge :8642                             |
| n8n                   | workflow automation       | SUL              | connect-only sidecar, no bundling                       |
| Ollama / AirLLM       | local inference           | MIT / Apache-2.0 | install w/ consent (Q7=A)                               |
| OmniRoute             | OpenAI-compatible gateway | OSS              | :20128; C-002 build path OPEN                           |
| Grafana + Prometheus  | ops dashboards            | AGPL/Apache      | Docker sidecars (C-016 re-probe)                        |

## Evaluate → defer

| Project                   | Verdict         | Reason                                                   |
| ------------------------- | --------------- | -------------------------------------------------------- |
| kiri (container building) | EVALUATED (R30) | see `docs/audit/oss-candidates.md`; no adoption this run |
| LiteLLM                   | defer           | overlaps OmniRoute; revisit if OmniRoute blocked         |
| Langfuse                  | defer           | observability; Prometheus/Grafana covers P2 core         |
| vLLM                      | defer           | GPU absent on audit host; Ollama/AirLLM covers local     |

## Reject / gated

| Project               | Reason                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| OpenClaw private fork | C-008: private repo `fadhel-sh/OpenClaw` access gated — bridge spec only (Q13=A both directions) |
| Obsidian              | proprietary — detect-only, never bundled (Q7=A)                                                  |

## Method

Licenses checked against `docs/v2/legal-licensing.md` matrix; non-commercial licenses excluded per Q14=A. Entries pinned to versions in compose/lockfiles where applicable.
