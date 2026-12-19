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

name: complexity-evaluator
description: Score a user request 0-100 for complexity using cheap deterministic signals before any LLM call — drives model tier, skill count, and sub-agent dispatch decisions.
platforms: [hermes, claude-code, generic]
version: 0.1.0
domain: meta
specialties: [routing, cost-control]

---

## When to use

First stage of the CP-W routing pipeline (design: `docs/design/brain-stack-routing-design.md` §4). Run before `skill-classifier` and before prompt assembly.

## Ultra-AI context

- Deterministic first: a scoring function lives in `@ultra-ai/core` (`score.ts`, W-2 follow-up). This SKILL.md is the rubric for runtimes that cannot call core.
- Feeds `skill-classifier` (skill cap) and `model-policy`/`ProviderManager.selectOptimalProvider` (model tier).

## Scoring rubric (0-100)

Base score starts at 0. Add signals:

| Signal                                                                    | Points    |
| ------------------------------------------------------------------------- | --------- |
| Request >200 words or multi-paragraph                                     | +10       |
| Explicit numbered/bulleted steps ≥3                                       | +15       |
| Multiple distinct deliverables/files named                                | +15       |
| Risk keywords: delete, deploy, migrate, payment, prod, credential, secret | +20       |
| Domain = security or legal                                                | +15       |
| Requires cross-repo or cross-service reasoning                            | +15       |
| Explicit "simple", "quick", "just", "one-liner"                           | cap at 30 |
| Single-file typo/format/question                                          | base 5-15 |

## Bands → routing action

| Band     | Score  | Action                                                                                                             |
| -------- | ------ | ------------------------------------------------------------------------------------------------------------------ |
| trivial  | 0-30   | SLM/fast local model (`llama3.2:1b` or smallest registered); 0-1 skill; no sub-agent                               |
| standard | 31-65  | default LLM tier; 1-2 skills; single agent                                                                         |
| complex  | 66-100 | strongest available model; multi-skill; optional sub-agent fan-out (a00-orchestrator); human gate on risky actions |

## Output contract (JSON)

```json
{
  "score": 0-100,
  "band": "trivial|standard|complex",
  "signals": ["steps>=3", "risk:deploy"],
  "max_skills": 0-3,
  "subagent_allowed": true|false,
  "reason": "one-line rationale"
}
```

## Rules

- Score before loading skills — never let skill content inflate the estimate.
- When in doubt, round down (cheaper); escalate only on evidence.
- Log every score + decision to the route ledger (`brain-stack/memory/project/`) for audit.
