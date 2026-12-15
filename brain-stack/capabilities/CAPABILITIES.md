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

<!-- markdownlint-disable MD013 -->

# Brain-Stack Capability Map

Human-readable companion to `capability-map.yaml` — the routing source of
truth for `skill-classifier`, `complexity-evaluator`, environment profiles,
and (planned) `ultra-ai-core /route`.

> **Status:** hand-authored initial map (CP-W / W-6 initial artifact).
> `scripts/gen-capability-map.mjs` will replace this with a generated file
> once `CATALOG.md` frontmatter, `model-zoo.yaml`, agents, teams, MCP config,
> and the core-api route manifest are all parseable (W-6 full).

## How routing uses this map

```text
request → complexity-evaluator (score 0-100)
        → skill-classifier (domain → environment → capability ids → skills)
        → model-policy / ProviderManager (tier → concrete model)
        → environment profile (token budget, gates, apps)
        → execution → evidence-report
```

## Capability groups

| Group | Ids | Environments |
| --- | --- | --- |
| Meta/routing | `meta.routing`, `meta.docs` | general, research |
| Development | `dev.api`, `dev.frontend`, `dev.db` | development, devops, design |
| AI engineering | `ai.rag`, `ai.agents`, `ai.llmops`, `ai.evals`, `ai.finetuning`, `ai.guardrails` | development, research, devops, qa, security |
| Design/media | `design.ui`, `media.editing` | design, editing |
| Quality/security/ops | `qa.testing`, `security.audit`, `ops.infra` | qa, security, devops |
| Business | `business.legal` | business |
| Runtimes | `runtime.hermes`, `runtime.openclaw` | devops, development |
| Models | `models.zoo` (8 families) | all |
| Tools | `tools.mcp` | all |

## Agent roster (a00–a15)

`brain-stack/agents/` defines 16 agents. Key routing assignments:

| Agent | Domain |
| --- | --- |
| a00-orchestrator | meta.routing — fan-out coordinator |
| a01-archivist | meta.docs, memory |
| a02-skill-smith | meta — authoring new SKILL.md packs |
| a03-architect | ai.agents, dev.api — design review |
| a04-legal-auditor | business.legal, security.audit |
| a05-runtime-engineer | ops.infra, runtime.* |
| a06-brain-engineer | ai.rag, ai.agents — memory/RAG |
| a07-gateway-engineer | dev.api — core-api/gateway |
| a08-integrations-engineer | dev.api — external connectors |
| a09-experience-engineer | dev.frontend, design.ui |
| a10-desktop-engineer | dev.frontend — desktop shell |
| a11-foundry-engineer | ai.llmops, ai.finetuning — model registry |
| a12-gateos-engineer | ops.infra — Gate-OS boundary |
| a13-ledger-engineer | audit ledger, signed events |
| a14-qa-security | qa.testing, security.audit, ai.evals, ai.guardrails |
| a15-docs-i18n | meta.docs — EN/AR documentation |

## Teams

`brain-stack/agents/teams/`: anymodelbot, dot, grok-bot, muse, skilltree
(YAML definitions; runtime profiles under `agents/profiles/{hermes,openclaw}`).

## Model families (model-zoo.yaml)

8 families: `llm, lcm, lam, moe, vlm, slm, mlm, sam`.
Policy: permissive licenses only; `mlm`+`sam` research-only; gated models disabled.
Local candidates run via Ollama :11434 (`llama3.2:1b` registered,
`deepseek-r1:1.5b` planned); cloud candidates need env keys
(`DEEPSEEK_API_KEY`, `MOONSHOT_API_KEY`).

## Maintenance rules

1. New `brain-stack/skills/ultra-ai-v2/<name>/SKILL.md` → add a row to
   `skills/CATALOG.md` AND a capability entry here.
2. New environment file → add `environments/<env>.md` + `environments_index`
   entry in the YAML.
3. New core-api route group → update `dev.api.routes` in the YAML and
   `docs/audit/api-catalogue.md` together.
4. When `gen-capability-map.mjs` lands, regenerate rather than hand-edit.
