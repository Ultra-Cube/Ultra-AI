<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██╗      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██║         ██║    ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██║    ██║  ██║ ██║  ██║                            ║
║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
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

# Brain-stack routing design (CP-W)

> Design record for the owner's seven brain-stack requirements (request
> classification, model strength routing, `ultra-ai-core`, complexity
> evaluation, capability map, sub-agents, `environments/`). Design-first:
> this document specifies what to build; implementation is a follow-up
> phase. Grounded in the current state: 8 model families in
> `models/model-zoo.yaml`, 3 skill namespaces in `skills/` (~40 v2 skills +
> ai-engineering + legacy), 16 agent definitions in `agents/`, 5 team
> YAMLs in `agents/teams/`, and the model-policy skill already pointing at
> `ModelGatewayPolicy` / `ProviderManager.selectOptimalProvider`.

## 0. Architecture overview

```
user request
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│ 1. complexity-evaluator  (skill, ultra-ai-v2)               │
│    scores: tokens est., steps, risk, domain                 │
└─────────────────────────────────────────────────────────────┘
    │  {complexity, domain, confidence}
    ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. skill-classifier  (skill, ultra-ai-v2) — THE ROUTER      │
│    domain → candidate skill(s) → complexity → model tier    │
└─────────────────────────────────────────────────────────────┘
    │  {skill, prompt_template, model_req, environment}
    ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. ultra-ai-core  (new package: platform/core or            │
│    brain-stack/core/) — thin orchestrator, NOT a framework  │
│    resolves: skill → prompt → model → agent → env profile   │
└─────────────────────────────────────────────────────────────┘
    │
    ├─► environment profile  brain-stack/environments/<env>.md
    │      (skills subset, token budget, model prefs, workflow)
    ├─► agent/sub-agent     brain-stack/agents/aNN-*.md
    ├─► model               model-zoo.yaml candidate → runtime
    └─► execution           Hermes / Claude Code / n8n workflow
```

Design principle: **ultra-ai-core is a resolver, not a runtime.** It joins
existing registries (skills CATALOG, model-zoo, agent profiles, environment
profiles) and emits a single `RouteDecision` object. Every stage is
deterministic and inspectable — routing decisions are logged to
`brain-stack/memory/project/` for audit.

## 1. Request classification (skill-classifier)

New skill `brain-stack/skills/ultra-ai-v2/skill-classifier/SKILL.md`.

- **Input:** raw user request + optional context (active environment,
  conversation history summary).
- **Output (JSON contract):**
  ```json
  {
    "domain": "dev|design|docs|ops|business|research|media|legal|security",
    "intent": "build|fix|explain|audit|plan|deploy",
    "skills": ["skill-authoring", "contract-first-api"],
    "confidence": 0.0-1.0,
    "fallback": "general-chat"
  }
  ```
- **Mechanism:** two-tier — (a) deterministic keyword/tag matcher over a
  generated `skills/index.json` (built by scanning SKILL.md frontmatter:
  name, description, tags); (b) LLM fallback via `ultra-ai/auto` when
  confidence < 0.6. Tier (a) costs zero tokens — satisfies the owner's
  "reduce time and cost" requirement.
- **Skill taxonomy:** extend SKILL.md frontmatter with optional
  `domain:` and `specialties:` fields (backward-compatible; absent →
  `general`). `skill-authoring` updated to document them.

## 2. Model strength/specialty routing

Extend `models/model-zoo.yaml` — per-candidate fields:

```yaml
strengths: [reasoning, code, arabic, vision, tool-calling, speed]
specialties: [backend, frontend, security-audit, legal, arabic-nlp]
max_complexity: low|medium|high # ceiling from complexity-evaluator
cost_tier: free|local|cheap|premium
data_class: public|internal|confidential # feeds model-policy rules
```

- **Router rule (extends `model-policy` skill + gateway):**
  `complexity.score` → allowed tiers; `domain/specialty` → preferred
  candidate; `data_class` → license/policy filter (existing Q14 policy);
  `status` (registered/planned/needs-key) → availability filter.
- **Current honest state:** local tier = `llama3.2:1b` (weak at tool
  calling — flagged in CP-M2) + `deepseek-r1:1.5b` (planned); cloud tier
  gated on API keys (C-012/C-013 waiting queue). The routing design works
  today with whatever is `status: registered`; planned models slot in
  without schema changes.
- **Output:** `model_req = {family, candidate_id, runtime, reason}` passed
  to `ProviderManager.selectOptimalProvider` — no new selection logic,
  only richer inputs.

## 3. ultra-ai-core

New workspace package `platform/core` (`@ultra-ai/core`) — deliberately
thin (~500-800 LOC target):

| Module              | Responsibility                                          |
| ------------------- | ------------------------------------------------------- |
| `classify.ts`       | wraps complexity-evaluator + skill-classifier contracts |
| `resolve.ts`        | loads registries → emits `RouteDecision`                |
| `route-decision.ts` | schema + validation (zod) + logging hook                |
| `capabilities.ts`   | serves the capability map (§5)                          |

- **No LLM calls inside core** for tier-(a) paths; LLM fallback calls go
  through the gateway like everything else.
- **API surface:** `resolveRoute(request) → RouteDecision`,
  `getCapabilities() → CapabilityMap`, `explainRoute(id) → rationale`.
- **Consumers:** core-api `/route` endpoint (thin wrapper), Open WebUI
  `ultra_ai_control.route_task` tool (already exists — repoint to core),
  `ultra_agent_os` pipe.

## 4. Complexity evaluator

New skill `brain-stack/skills/ultra-ai-v2/complexity-evaluator/SKILL.md`.

- **Score (0-100) from cheap signals:** request length, enumerated steps,
  file/tool scope, risk keywords (delete/deploy/payment), domain
  (security/legal → +), explicit "simple/quick" → cap at 30.
- **Bands:** 0-30 trivial (SLM/fast model, no skill or single skill),
  31-65 standard (default LLM + 1-2 skills), 66-100 complex (strongest
  available model, multi-skill, optional sub-agent fan-out, human gate).
- **Deterministic first:** a scoring function in core (`score.ts`); the
  SKILL.md documents the rubric for runtimes that can't call core.
- **Feeds:** model tier selection (§2), skill count cap, agent dispatch
  decision (§6).

## 5. Capability map (brain-stack/capabilities)

New generated artifact `brain-stack/capabilities/capability-map.yaml` +
`CAPABILITIES.md` (human view):

- **Sources (all existing):** `skills/*/​*/SKILL.md` frontmatter,
  `models/model-zoo.yaml`, `agents/a*.md` (role, skills, owned paths),
  `agents/teams/*.yaml`, `mcp/mcp.json`, `workflows/`, Open WebUI control
  tools, core-api routes (`docs/audit/api-catalogue.md`).
- **Schema:** `capability → {skills[], models[], agents[], tools[],
environments[], entry_points[]}`.
- **Generator:** `node scripts/gen-capability-map.mjs` (same pattern as
  `gen-team-artifacts.mjs`); `--check` mode for CI drift detection.
- **Served by:** `ultra-ai-core.getCapabilities()` → powers skill-classifier
  index and the `/brain-stack` dashboard capabilities tab.

## 6. Sub-agents

Current state: 16 agent definitions (a00–a15) are **runtime-neutral
prompts**, teams YAMLs declare 5 named teams. Gap: no mechanism to spawn a
sub-agent mid-task with a scoped skill set.

Design:

- **`subagent` contract** in `agents/protocol.md` (new): a sub-agent =
  `{parent_task_id, role, skills_subset, model_req, budget, owned_paths,
return_contract}`.
- **Spawn rule:** complexity ≥ 66 OR domain requires parallel tracks →
  a00-orchestrator may fan out to a-sub profile (subset of the 16, e.g.
  a03-architect for design review, a14-qa-security for audit) via Hermes
  team dispatch or Claude Code subagent — whichever runtime is active.
- **Guardrails:** sub-agents inherit team guardrails (AT-08 policies);
  max depth 2; every spawn logged to the route ledger.
- **Profiles:** `agents/profiles/hermes/` and `openclaw/` already exist —
  add `profiles/subagent/` template generated from agent frontmatter.

## 7. brain-stack/environments/

New directory `brain-stack/environments/` — one `ENVIRONMENT.md` per work
environment. Initial set (owner's examples + obvious gaps):

| File             | Environment    | Key constraints                                                                                            |
| ---------------- | -------------- | ---------------------------------------------------------------------------------------------------------- |
| `development.md` | dev            | Node 24/nvm, turbo `--concurrency=30`, WSL 12GB cap, lint+type-check gates, no prod deploys                |
| `design.md`      | design         | overlay MCP, brand tokens `ultra-theme.css`, no backend calls, asset outputs to `platform/frontend/public` |
| `editing.md`     | media/editing  | ffmpeg/remotion skills, file-size budgets, no cloud uploads without gate                                   |
| `qa.md`          | testing/QA     | playwright, evidence-report required, no source edits                                                      |
| `business.md`    | business/ops   | read-mostly, legal-auditor for contracts, no code changes                                                  |
| `research.md`    | research/docs  | docs-router skill mandatory for \*.md, citation rules                                                      |
| `security.md`    | security audit | 007 skill, read-only + report artifacts, no exploits                                                       |
| `devops.md`      | infra/deploy   | docker/compose only, port-matrix checks, owner approval for restarts                                       |

**ENVIRONMENT.md schema (uniform):**

```markdown
---
name: development
domain: dev
skills_whitelist: [..] # or skills_blacklist
token_budget: { prompt: N, completion: N }
model_prefs: { tier: local-first, fallbacks: [..] }
workflow: [steps]
device_budget: { cpu, ram_mb, gpu: false }
apps: [tools/services allowed]
gates: [required approvals]
---
```

- **Resolution:** skill-classifier outputs `environment` when the request
  maps to a profile; core merges env constraints into `RouteDecision`
  (token budget clamps prompt assembly, model_prefs override defaults,
  skills_whitelist filters classifier output).
- **Fallback:** no environment match → `general.md` (minimal constraints).

## 8. Build order (proposed)

| Step | Deliverable                                                         | Depends on |
| ---- | ------------------------------------------------------------------- | ---------- |
| W-1  | `environments/` + `general.md` + 2 exemplars (development, qa)      | —          |
| W-2  | `complexity-evaluator` skill + `score.ts` in core                   | W-1        |
| W-3  | `skill-classifier` skill + generated `skills/index.json`            | W-2        |
| W-4  | model-zoo strength fields + router rule in model-policy             | W-2        |
| W-5  | `@ultra-ai/core` package + `/route` endpoint + repoint `route_task` | W-2..W-4   |
| W-6  | `gen-capability-map.mjs` + capabilities tab data                    | W-3        |
| W-7  | subagent protocol + profiles template + orchestrator dispatch rule  | W-5        |
| W-8  | remaining environment files + docs                                  | W-1        |

Each step independently shippable; W-1/W-2 deliver value alone (env
profiles + complexity scoring usable by humans and runtimes even before
core exists).

## 9. Open questions

- **Q-W1:** `ultra-ai-core` placement — `platform/core` workspace package
  vs `brain-stack/core/` config-only module? Recommendation: platform
  package (typed, testable) with brain-stack YAML registries as data.
- **Q-W2:** LLM fallback for skill-classifier — which model? Default
  `ultra-ai/auto`; needs OmniRoute (:20128) or core-api routing up.
- **Q-W3:** environment detection — explicit (`/env dev` command) vs
  inferred from request? Recommend inferred + override command.
- **Q-W4:** sub-agent spawn on Hermes vs Claude Code — Hermes team
  dispatch is the declared path (AT-02..09); Claude Code Task tool is the
  dev-runtime path. Both consume the same `subagent` contract.
