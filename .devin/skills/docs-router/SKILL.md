---
name: docs-router
description: Route any *.md document to its correct location under docs/ (or repo root), enforce naming/frontmatter conventions, and keep docs/DOCUMENTATION_INDEX.md in sync. Use whenever creating, moving, or auditing markdown documentation.
argument-hint: "<file-or-topic>"
allowed-tools: Read Write Edit Bash Glob Grep
---

# Docs Router — Ultra-AI documentation placement skill

Every `*.md` file in this repository has exactly one correct home. This skill
decides **where** a document belongs, **what** it must be named, and **how** the
index stays truthful. Never leave a new markdown file at the repo root or in an
arbitrary folder "temporarily" — route it now.

## 1. Routing table (docs/ taxonomy)

| Folder | Put here | Signals in title/content |
|---|---|---|
| `docs/audit/` | Audit reports, phase status, integration audits, verification evidence, waiting queues, gate reports | `audit`, `status`, `phase`, `integration`, `verification`, `report`, `*-status.md`, evidence of "what was checked" |
| `docs/adr/` | Architecture Decision Records | `ADR-NNN-<slug>.md`, status proposed/accepted/superseded |
| `docs/architecture/` | System architecture, component design, data flow | `architecture`, `design`, `system`, component overviews |
| `docs/planning/` | Plans, roadmaps, strategy, evaluation plans | `plan`, `roadmap`, `strategy`, `evaluation` of future work |
| `docs/phases/` | Phase-scoped specs and deliverable docs | `phase`, `P0`–`P11`, milestone docs |
| `docs/guides/` | How-to, onboarding, runbooks for humans | `guide`, `how to`, `setup`, `getting started` |
| `docs/operations/` | Ops runbooks, deployment, monitoring, incidents | `deploy`, `ops`, `runbook`, `monitoring`, `incident` |
| `docs/api/` | API references, endpoint catalogues, OpenAPI notes | `api`, `endpoint`, `openapi`, `catalogue` |
| `docs/security/` | Security audits, threat models, compliance security | `security`, `threat`, `vulnerability`, `pentest` |
| `docs/legal/` | Licenses, compliance, T2 legal, ownership | `legal`, `license`, `compliance`, `terms` |
| `docs/business/` | Business strategy, market, pricing | `business`, `market`, `pricing`, `strategy` |
| `docs/design/`, `docs/ux-design/`, `docs/ui/` | Visual/UX design specs, mockups notes | `design`, `ux`, `ui`, `mockup`, `wireframe` |
| `docs/models/` | Model catalogues, model-zoo, LLM selection notes | `model`, `llm`, `zoo`, `catalogue` of models |
| `docs/integration/` | Third-party integration guides (n8n, Open WebUI, Hermes…) | `integration`, `webhook`, `connector` |
| `docs/research/` | Spikes, investigations, technology evaluations | `research`, `spike`, `evaluation`, `investigation` |
| `docs/reports/` | One-off generated reports (not audits) | `report`, `summary`, `analysis` snapshots |
| `docs/reference/` | Stable reference material, glossaries, cheatsheets | `reference`, `glossary`, `cheatsheet` |
| `docs/spikes/` | Throwaway spike notes with evidence | `spike`, `poc`, `experiment` |
| `docs/attribution/` | Git history, attribution, license provenance | `attribution`, `history`, `provenance` |
| `docs/archive/` | Frozen/superseded docs — never edit, only move here | `deprecated`, `superseded`, `old`, dated snapshots |
| `docs/` root | Only canonical top-level docs (README, INDEX, MASTER_*) | project-wide entry points |
| Repo root `*.md` | ONLY: `README.md`, `AGENTS.md`, `CLAUDE.md`, `PROMPT.md`, `CHANGELOG`-style files | agent-facing or owner-mandated root docs |

## 2. Decision procedure

1. **Identify the doc's job** — is it (a) evidence of something already done
   → `audit/`; (b) a decision → `adr/`; (c) a plan for future work → `planning/`;
   (d) instructions for a human/agent → `guides/`; (e) a spec of the system →
   `architecture/`; (f) ops procedure → `operations/`; else pick the closest
   topical folder.
2. **Check for an existing canonical doc** — `Glob` the candidate folder
   first; update the existing file instead of creating a near-duplicate.
3. **Name it** — kebab-case or `snake_case` matching sibling files in that
   folder; no spaces; include the domain prefix when siblings do
   (e.g. `openwebui-*.md`, `agent-mirror-*.md`).
4. **Banner** — every doc under `docs/` starts with the UCUBETECH-COPYRIGHT
   HTML comment banner (copy from any existing `docs/**/*.md`).
5. **Index** — after placing the file, add/update its entry in
   `docs/DOCUMENTATION_INDEX.md` (or the folder's `README.md` if one exists).
   If the index is stale beyond repair, regenerate it per its own structure.
6. **Verify** — `markdownlint` the file if the repo lint covers it; fix
   MD013/MD060-class warnings before committing.

## 3. Anti-patterns (do NOT)

- Do not dump new docs at repo root or `docs/` root "for now".
- Do not create `docs/misc/`, `docs/tmp/`, `docs/new/` — there is no junk drawer.
- Do not duplicate content that already lives in `brain-stack/memory/` —
  memory artifacts are machine-facing; `docs/` is human/agent-facing.
- Do not commit personal scratch prompts — `PROMPT.md` is the single
  owner-mandated exception at root.
- Do not edit files under `docs/archive/` — move the successor next to the
  live docs instead.

## 4. Memory write-back

When a routing decision sets a precedent (a new folder, a renamed taxonomy
rule), append one line to `brain-stack/memory/project/docs-taxonomy.md`
(create if missing) so future sessions inherit the decision.
