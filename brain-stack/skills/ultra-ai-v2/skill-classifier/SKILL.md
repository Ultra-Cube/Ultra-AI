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
║ GitHub Org:github.com/Ultra-Cube                                         ║
║ Repository:github.com/Ultra-Cube/Ultra-AI                                ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

---

name: skill-classifier
description: Classify a user request into domain, intent, candidate skills, environment, and model tier — the deterministic-first router for the Ultra-AI brain stack.
platforms: [hermes, claude-code, generic]
version: 0.1.0
domain: meta
specialties: [routing, classification, cost-control]

---

## When to use

Stage 2 of the CP-W routing pipeline (design: `docs/design/brain-stack-routing-design.md` §1). Runs after `complexity-evaluator`; emits the `RouteDecision` inputs consumed by `ultra-ai-core` (W-5 follow-up) or by runtimes directly.

## Ultra-AI context

- Skill registry: `brain-stack/skills/CATALOG.md` + per-skill `SKILL.md` frontmatter (`domain:`, `specialties:` optional fields — absent → `general`).
- Capability map: `brain-stack/capabilities/capability-map.yaml` maps capability → skills/models/agents/tools/environments.
- Environment profiles: `brain-stack/environments/<env>.md` constrain skills, tokens, model prefs, gates.
- Model selection still defers to `model-policy` + `ProviderManager.selectOptimalProvider` — this skill only recommends `model_req`.

## Input

Raw user request + optional context (active environment override, complexity score from `complexity-evaluator`).

## Output contract (JSON)

```json
{
  "domain": "dev|design|docs|ops|business|research|media|legal|security",
  "intent": "build|fix|explain|audit|plan|deploy",
  "skills": ["skill-name", "..."],
  "environment": "development|design|editing|qa|business|research|security|devops|general",
  "model_req": {"tier": "local|default|strong", "reason": "..."},
  "confidence": 0.0-1.0,
  "fallback": "general-chat"
}
```

## Procedure

### Tier A — deterministic (zero tokens, always try first)

1. Keyword/intent match against the domain table below.
2. Pick environment from `brain-stack/environments/` matching domain.
3. Candidate skills = domain skills ∩ environment `skills_whitelist`, capped by `complexity-evaluator.max_skills`.
4. If top match confidence ≥0.6 → emit decision. Done.

### Tier B — LLM fallback (only if confidence <0.6)

Call `ultra-ai/auto` via the gateway (OmniRoute :20128 when up, else core-api) with the request + skill index summary; parse the same JSON contract. Never bypass the control plane.

## Domain → environment → skill hints

| Domain       | Environment | Primary skills                                                       |
| ------------ | ----------- | -------------------------------------------------------------------- |
| dev          | development | contract-first-api, test-strategy, adr-writing, preservation-guard   |
| design       | design      | adaptive-ui-spec, threejs-control-center, diagram-registry, i18n-rtl |
| docs         | research    | doc-ingestion, memory-bank, docs-en-ar, adr-writing                  |
| ops          | devops      | engine-adapter, sidecar-lifecycle, llmops, gate-os-contract          |
| business     | business    | tos-review, license-audit, adr-writing                               |
| research     | research    | doc-ingestion, memory-bank, evidence-report                          |
| media        | editing     | threejs-control-center, evidence-report                              |
| legal        | business    | tos-review, license-audit                                            |
| security     | security    | threat-model, guardrails, sbom, evidence-report                      |
| qa           | qa          | test-strategy, evidence-report, eval-harness                         |
| meta/unclear | general     | skill-authoring, ask-with-options                                    |

## Rules

- **Cost discipline:** Tier A must handle ≥80% of requests with zero LLM calls; that is the owner's explicit requirement.
- Never emit a skill outside the chosen environment's `skills_whitelist` (env `general` has none).
- `model_req` is a recommendation only — `model-policy` makes the final call with `data_class`/license filters.
- Log the decision (domain, skills, confidence, tier used) to the route ledger.
- Explicit user override (`/env dev`, "use skill X") beats classifier output.
