<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██╗      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██╗         ██║    ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██║    ██║  ██║ ██║  ██║                            ║
║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
║                                                                          ║
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository:github.com/Ultra-Cube/Ultra-AI                                ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

---

name: research
domain: research
skills_whitelist:

- doc-ingestion
- memory-bank
- diagram-registry
- docs-en-ar
- adr-writing
- evidence-report
  token_budget: { prompt: 64000, completion: 8192 }
  model_prefs: { tier: reasoning, fallbacks: [ultra-ai/auto] }
  workflow: [classify, gather, synthesize, cite, place]
  device_budget: { cpu: medium, ram_mb: 2048, gpu: false }
  apps: [filesystem, github-readonly, web-search]
  gates: [docs-router-placement, citation-required]

---

# Environment: research

Research, documentation, knowledge management.

## Rules

- **`docs-router` skill is mandatory for any `*.md` output** — every document
  lands in its correct `docs/` location per the taxonomy (see
  `docs/DOCUMENTATION_INDEX.md` and `.devin/skills/docs-router/SKILL.md`).
- Knowledge artifacts go to `brain-stack/memory/` (project facts, decisions,
  plans) — not scattered in repo root.
- Every claim needs a citation: file path, URL, or explicit "owner said".
- Use `memory-bank` for persistent project memory writes; `doc-ingestion`
  for pulling external documents into the knowledge base.
- Diagrams/architecture visuals via `diagram-registry` (Mermaid-first).

## Workflow

1. Clarify scope → gather sources (repo + web).
2. Synthesize → draft with citations → place via docs-router.
3. Update memory artifacts if the research changes project facts.

## Gates

- Bulk doc moves/reorganizations need owner approval.
- Never overwrite existing docs without preserving content (use `preservation-guard`).
