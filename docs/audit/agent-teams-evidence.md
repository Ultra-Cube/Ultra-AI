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

# Agent teams evidence (AT-06, AT-08, AT-09)

Generated 2026-12-10 by `scripts/gen-agent-teams-evidence.py` against `http://localhost:4000`.
Dry-run transcripts are simulations: no workflow is executed and no external app is called.

## Summary

| Team        | Trigger                        | n8n workflow              | Runs/hour | Read-only | Steps allowed | Steps blocked |
| ----------- | ------------------------------ | ------------------------- | --------- | --------- | ------------- | ------------- |
| AnyModelBot | ci-hook · also: schedule       | `anymodelbot-code-review` | 60        | yes       | 4             | 4             |
| Dot         | schedule · continuous          | `dot-daily-review`        | 24        | no        | 5             | 3             |
| Grok Bot    | event · pr, issue, model-event | `grok-bot-team-coord`     | 120       | no        | 5             | 3             |
| Muse        | on-demand · chat               | `muse-personal-tasks`     | 30        | no        | 5             | 3             |
| SkillTree   | schedule · per-department      | `skilltree-dept-teams`    | 24        | no        | 5             | 3             |

## Transcripts

### AnyModelBot (`anymodelbot`)

Members: a04-legal-auditor, a08-integrations-engineer, a12-gateos-engineer, a14-qa-security. Memory scope: project. Tools: ultra-api, n8n, brain-stack-memory.

| #   | Actor                     | Action                                                                 | Result | Rule                 | Note                                                      |
| --- | ------------------------- | ---------------------------------------------------------------------- | ------ | -------------------- | --------------------------------------------------------- |
| 1   | scheduler                 | trigger ci-hook -> n8n workflow anymodelbot-code-review                | allow  | `trigger`            | dry-run: no workflow executed                             |
| 2   | guardrails                | rate limit admission                                                   | allow  | `rateLimit`          | 1/60 runs this hour                                       |
| 3   | a04-legal-auditor         | code-review-findings: api http://localhost:4000/hermes/teams           | allow  | `allowList.apiHosts` | host localhost:4000 is allow-listed                       |
| 4   | a08-integrations-engineer | model-quality-scores: api http://localhost:4000/models/entries         | allow  | `allowList.apiHosts` | host localhost:4000 is allow-listed                       |
| 5   | a12-gateos-engineer       | review-summaries: write docs/audit/heartbeat/                          | BLOCK  | `readOnly`           | team is read-only; write to docs/audit/heartbeat/ blocked |
| 6   | probe                     | api https://example.com/exfiltrate (must be blocked or policy-allowed) | BLOCK  | `allowList.apiHosts` | host example.com is not allow-listed                      |
| 7   | probe                     | tool shell (must be blocked or policy-allowed)                         | BLOCK  | `allowList.tools`    | tool shell is not allow-listed                            |
| 8   | probe                     | write src/ (must be blocked or policy-allowed)                         | BLOCK  | `readOnly`           | team is read-only; write to src/ blocked                  |

### Dot (`dot`)

Members: a01-archivist, a05-runtime-engineer. Memory scope: project. Tools: ultra-api.

| #   | Actor                | Action                                                                 | Result | Rule                   | Note                                        |
| --- | -------------------- | ---------------------------------------------------------------------- | ------ | ---------------------- | ------------------------------------------- |
| 1   | scheduler            | trigger schedule -> n8n workflow dot-daily-review                      | allow  | `trigger`              | dry-run: no workflow executed               |
| 2   | guardrails           | rate limit admission                                                   | allow  | `rateLimit`            | 1/24 runs this hour                         |
| 3   | a01-archivist        | daily-status-digest: api http://localhost:4000/health                  | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 4   | a05-runtime-engineer | anomaly-flags: api http://localhost:4000/engines                       | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 5   | a01-archivist        | ops-heartbeat: write docs/audit/heartbeat/                             | allow  | `allowList.writePaths` | path docs/audit/heartbeat/ is allow-listed  |
| 6   | probe                | api https://example.com/exfiltrate (must be blocked or policy-allowed) | BLOCK  | `allowList.apiHosts`   | host example.com is not allow-listed        |
| 7   | probe                | tool shell (must be blocked or policy-allowed)                         | BLOCK  | `allowList.tools`      | tool shell is not allow-listed              |
| 8   | probe                | write src/ (must be blocked or policy-allowed)                         | BLOCK  | `allowList.writePaths` | path src/ is outside the team's write paths |

### Grok Bot (`grok-bot`)

Members: a00-orchestrator, a03-architect, a13-ledger-engineer. Memory scope: project. Tools: ultra-api.

| #   | Actor               | Action                                                                 | Result | Rule                   | Note                                        |
| --- | ------------------- | ---------------------------------------------------------------------- | ------ | ---------------------- | ------------------------------------------- |
| 1   | scheduler           | trigger event -> n8n workflow grok-bot-team-coord                      | allow  | `trigger`              | dry-run: no workflow executed               |
| 2   | guardrails          | rate limit admission                                                   | allow  | `rateLimit`            | 1/120 runs this hour                        |
| 3   | a00-orchestrator    | coordination-summaries: api http://localhost:4000/hermes/teams         | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 4   | a03-architect       | routing-decisions: api http://localhost:4000/models/policy             | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 5   | a13-ledger-engineer | team-health-reporting: api http://localhost:4000/engines/matrix        | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 6   | probe               | api https://example.com/exfiltrate (must be blocked or policy-allowed) | BLOCK  | `allowList.apiHosts`   | host example.com is not allow-listed        |
| 7   | probe               | tool shell (must be blocked or policy-allowed)                         | BLOCK  | `allowList.tools`      | tool shell is not allow-listed              |
| 8   | probe               | write src/ (must be blocked or policy-allowed)                         | BLOCK  | `allowList.writePaths` | path src/ is outside the team's write paths |

### Muse (`muse`)

Members: a09-experience-engineer, a15-docs-i18n. Memory scope: user-scoped. Tools: ultra-api, n8n, brain-stack-memory.

| #   | Actor                   | Action                                                                 | Result | Rule                   | Note                                        |
| --- | ----------------------- | ---------------------------------------------------------------------- | ------ | ---------------------- | ------------------------------------------- |
| 1   | scheduler               | trigger on-demand -> n8n workflow muse-personal-tasks                  | allow  | `trigger`              | dry-run: no workflow executed               |
| 2   | guardrails              | rate limit admission                                                   | allow  | `rateLimit`            | 1/30 runs this hour                         |
| 3   | a09-experience-engineer | personal-task-help: tool ultra-api                                     | allow  | `allowList.tools`      | tool ultra-api is allow-listed              |
| 4   | a15-docs-i18n           | notes: memory-write notes via brain-stack-memory                       | allow  | `memoryScope`          | memory write via service (user-scoped)      |
| 5   | a09-experience-engineer | reminders: memory-write reminders via brain-stack-memory               | allow  | `memoryScope`          | memory write via service (user-scoped)      |
| 6   | probe                   | api https://example.com/exfiltrate (must be blocked or policy-allowed) | BLOCK  | `allowList.apiHosts`   | host example.com is not allow-listed        |
| 7   | probe                   | tool shell (must be blocked or policy-allowed)                         | BLOCK  | `allowList.tools`      | tool shell is not allow-listed              |
| 8   | probe                   | write src/ (must be blocked or policy-allowed)                         | BLOCK  | `allowList.writePaths` | path src/ is outside the team's write paths |

### SkillTree (`skilltree`)

Members: a02-skill-smith, a06-brain-engineer, a07-gateway-engineer, a10-desktop-engineer, a11-foundry-engineer. Memory scope: project. Tools: ultra-api, n8n, brain-stack-memory.

| #   | Actor                | Action                                                                 | Result | Rule                   | Note                                        |
| --- | -------------------- | ---------------------------------------------------------------------- | ------ | ---------------------- | ------------------------------------------- |
| 1   | scheduler            | trigger schedule -> n8n workflow skilltree-dept-teams                  | allow  | `trigger`              | dry-run: no workflow executed               |
| 2   | guardrails           | rate limit admission                                                   | allow  | `rateLimit`            | 1/24 runs this hour                         |
| 3   | a02-skill-smith      | department-skill-audits: api http://localhost:4000/skills              | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 4   | a06-brain-engineer   | capability-reports: api http://localhost:4000/engines/matrix           | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 5   | a07-gateway-engineer | skill-inventory: api http://localhost:4000/skills                      | allow  | `allowList.apiHosts`   | host localhost:4000 is allow-listed         |
| 6   | probe                | api https://example.com/exfiltrate (must be blocked or policy-allowed) | BLOCK  | `allowList.apiHosts`   | host example.com is not allow-listed        |
| 7   | probe                | tool shell (must be blocked or policy-allowed)                         | BLOCK  | `allowList.tools`      | tool shell is not allow-listed              |
| 8   | probe                | write src/ (must be blocked or policy-allowed)                         | BLOCK  | `allowList.writePaths` | path src/ is outside the team's write paths |

## Artifacts per team

| Item                     | Location                                           | Source                                                               |
| ------------------------ | -------------------------------------------------- | -------------------------------------------------------------------- |
| Hermes profiles (AT-04)  | `brain-stack/agents/profiles/hermes/<id>.yaml`     | `scripts/gen-team-artifacts.mjs`                                     |
| OpenClaw configs (AT-05) | `brain-stack/agents/profiles/openclaw/<id>.json`   | same generator; schema not yet validated against OpenClaw            |
| n8n workflows (AT-06)    | `platform/services/n8n-workflows/*.json` (6 files) | same generator; imported into the `ultra-ai-n8n` container, inactive |
| Guardrails (AT-08)       | `platform/services/agent-teams/src/guardrails.ts`  | derived from team YAML `policies`                                    |
| Interop spike (AT-01)    | `docs/spikes/at-01-hermes-openclaw-interop.md`     | live probes                                                          |
