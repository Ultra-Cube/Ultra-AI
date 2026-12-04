<!--
╔══════════════════════════════════════════════════════════════════════════╗
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

# brain-stack/memory/project — Ultra-AI Project Memory

Canonical project memory for the AI runtime (v3.1 P4). Read order for any agent
cold-starting on this repo:

1. `identity.md` — what Ultra-AI is, owner, org, hard constraints.
2. `decisions.md` — settled decisions (audit Q-cards + ADR pointers).
3. `state.md` — current verified state (build/test/lint truth, branch, phases).
4. `open-items.md` — live conflicts and MUST-fix backlog.

Sibling stores (do not duplicate, link instead):
- `memory/planning/` — facts index, ADR index, contradictions ledger, sources.
- `memory/ops/` — live ops state (project-map, status, ultra-core status).
- `memory/diagrams/` — mermaid graph registry.
- `docs/audit/` — audit deliverables (verification-report, conflict-register,
  idea-traceability, plan-crosswalk, git-audit).

Rule: every claim here must be verifiable — cite file/commit/command. If a claim
cannot be verified, mark it `UNVERIFIED` and put it in `open-items.md`.
