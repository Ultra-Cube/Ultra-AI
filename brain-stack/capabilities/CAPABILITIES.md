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

> **Status:** partly generated. Tables between `GENERATED` markers are written by
> `node scripts/gen-capability-map.mjs` (`--check` verifies). Everything else is hand-written.

## How routing uses this map

```text
request → complexity-evaluator (score 0-100)
        → skill-classifier (domain → environment → capability ids → skills)
        → model-policy / ProviderManager (tier → concrete model)
        → environment profile (token budget, gates, apps)
        → execution → evidence-report
```

## Capability groups

<!-- BEGIN GENERATED:groups -->
| Group | Ids | Environments |
| --- | --- | --- |
| Meta/routing | `meta.routing`, `meta.docs` | general, research |
| Development | `dev.api`, `dev.frontend`, `dev.db` | development, devops, design |
| AI engineering | `ai.rag`, `ai.agents`, `ai.llmops`, `ai.evals`, `ai.finetuning`, `ai.guardrails` | development, research, devops, qa, security |
| Design/media | `design.ui`, `media.editing` | design, editing |
| Quality/security/ops | `qa.testing`, `security.audit`, `ops.infra` | qa, security, business, devops |
| Business | `business.legal` | business |
| Runtimes | `runtime.hermes`, `runtime.openclaw` | devops, development |
| Models | `models.zoo` | all |
| Tools | `tools.mcp` | all |
<!-- END GENERATED:groups -->

## Agent roster

<!-- BEGIN GENERATED:roster -->
`brain-stack/agents/` defines 16 agents (a00–a15). Capability ids come from the `agents:` lists in `capability-map.yaml`.

| Agent | Role | Capabilities |
| --- | --- | --- |
| a00-orchestrator | owns the task board, dispatches Task Cards, is the only agent that talks to the owner. | `meta.routing`, `ai.agents` |
| a01-archivist | ingests all repo docs into facts, skills, diagram registry; owns memory bank and docs/archive. | `meta.docs` |
| a02-skill-smith | authors SKILL.md files and assembles the ultra-ai-builder plugin. | — |
| a03-architect | owns ADRs and API contracts; resolves plan contradictions. | `ai.agents` |
| a04-legal-auditor | license matrix, ToS review, THIRD_PARTY.md, SBOM. | `security.audit`, `business.legal` |
| a05-runtime-engineer | runtime supervisor, sidecar lifecycle, reverse-proxy SSO. | `dev.api`, `ops.infra`, `ai.llmops` |
| a06-brain-engineer | Hermes Agent integration — memory, skill registry, reasoning, MCP. | `ai.rag`, `ai.agents` |
| a07-gateway-engineer | provider adapters, model policy, Chinese models, routing. | `dev.api`, `dev.db` |
| a08-integrations-engineer | engine adapters for OpenClaw, Ollama, 9router, n8n, Langflow, Dify, Open WebUI, OpenHands. | — |
| a09-experience-engineer | console app — adaptive ZeroAI-style UI, chat, automation, 3D control center. | `dev.frontend`, `design.ui` |
| a10-desktop-engineer | Linux + Windows desktop app packaging and Devin-like workspace. | `dev.frontend` |
| a11-foundry-engineer | model orchestration, LoRA/distill pipeline, eval on GPU host. | `ai.llmops`, `ai.finetuning` |
| a12-gateos-engineer | versioned contract + packaging for Gate-OS readiness. Never modifies Gate-OS. | `ops.infra` |
| a13-ledger-engineer | signed hash-chained event outbox preparing Ultra Core export. No chain keys held. | — |
| a14-qa-security | test strategy, threat models, reviews every PR from A05-A13, dependency reviews. | `qa.testing`, `security.audit`, `ai.evals`, `ai.guardrails` |
| a15-docs-i18n | English repo docs, Arabic owner-facing summaries, locales, glossary consistency. | `meta.docs` |
<!-- END GENERATED:roster -->

## Teams

<!-- BEGIN GENERATED:teams -->
`brain-stack/agents/teams/`: anymodelbot, dot, grok-bot, muse, skilltree
(YAML definitions; runtime profiles under `agents/profiles/{hermes,openclaw}`).
<!-- END GENERATED:teams -->

## Model families (model-zoo.yaml)

<!-- BEGIN GENERATED:zoo -->
8 families: `llm, lcm, lam, moe, vlm, slm, mlm, sam` (source: `brain-stack/models/model-zoo.yaml`).
Policy: permissive licenses only; `mlm`+`sam` research-only; gated models disabled.
Local candidates: `llama3.2:1b` (registered), `deepseek-r1:1.5b` (planned), `phi4-mini` (registered), `bge-m3` (registered).
Cloud candidates: `deepseek-v3.2` (needs-key), `kimi-k2` (needs-key), `kimi-k3` (planned), `claude-api` (needs-key), `deepseek-v3.2-moe` (needs-key); env keys: `DEEPSEEK_API_KEY`, `MOONSHOT_API_KEY`, `ANTHROPIC_API_KEY`.
<!-- END GENERATED:zoo -->

## Inventory

<!-- BEGIN GENERATED:inventory -->
| Source | Count |
| --- | --- |
| Skills, `skills/ultra-ai-v2` | 48 |
| Skills, `skills/ai-engineering` | 8 |
| Skills, `skills/legacy` | 3 |
| `CATALOG.md` entries | 3 |
| Agents | 16 |
| Teams | 5 |
| Environments | 9 (business, design, development, devops, editing, general, qa, research, security) |
| Model families / candidates | 8 / 18 |
| Capabilities | 21 |

Skills in `ultra-ai-v2` missing from `CATALOG.md`: `adaptive-ui-spec`, `adr-writing`, `agentic-ai`, `agents`, `agentskills-standard`, `ai-agent`, `artcraft`, `ask-with-options`, `complexity-evaluator`, `contract-first-api`, `deb-packaging`, `desktop-packaging`, `diagram-registry`, `doc-ingestion`, `docs-en-ar`, `engine-adapter`, `eval-harness`, `evals`, `evidence-report`, `feature-recovery-audit`, `gate-os-contract`, `guardrails`, `hermes-integration`, `i18n-rtl`, `kanban-orchestration`, `license-audit`, `llmops`, `memory-bank`, `model-foundry`, `model-policy`, `multi-language-adapter`, `plugin-packaging`, `preservation-guard`, `provider-adapters`, `rag`, `reverse-engineering-analysis`, `reverse-proxy-sso`, `sbom`, `sidecar-lifecycle`, `signed-event-outbox`, `skill-authoring`, `skill-classifier`, `test-strategy`, `threat-model`, `tos-review`.
`CATALOG.md` entries without a skill directory: none.
<!-- END GENERATED:inventory -->

## Maintenance rules

1. New `brain-stack/skills/ultra-ai-v2/<name>/SKILL.md` → add a row to
   `skills/CATALOG.md` AND a capability entry here.
2. New environment file → add `environments/<env>.md` + `environments_index`
   entry in the YAML.
3. New core-api route group → update `dev.api.routes` in the YAML and
   `docs/audit/api-catalogue.md` together.
4. After any change, run `node scripts/gen-capability-map.mjs`; never hand-edit the generated blocks.
