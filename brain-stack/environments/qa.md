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
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

---

name: qa
domain: qa
skills_whitelist:

- test-strategy
- evidence-report
- eval-harness
- evals
- agents
  token_budget: { prompt: 48000, completion: 8192 }
  model_prefs: { tier: local-first, fallbacks: [ultra-ai/auto] }
  workflow: [classify, plan-cases, execute, evidence, report]
  device_budget: { cpu: high, ram_mb: 3072, gpu: false }
  apps: [playwright, frontend:3000, core-api:4000, hermes:9119]
  gates: [evidence-report-required, no-source-edits]

---

# Environment: qa

Testing, verification, and evidence collection.

## Rules

- **No source edits.** QA verifies; fixes route back to `development`.
- Playwright is the E2E tool (`.devin/mcp_config.json` playwright server +
  `cursor-playwright-e2e-testing` rules). Screenshots/traces go to a dated
  evidence dir.
- **Evidence is mandatory:** every QA conclusion ends with an
  `evidence-report` artifact (what ran, what passed/failed, artifacts paths).
- Target the running stack: `bash scripts/dev-stack.sh status` first;
  `bash scripts/port-matrix.sh` to see which services are live.
- Known traps: WSL 12 GB cap — don't run the full ~37-server dev stack and a
  browser suite simultaneously without checking `free -m`.

## Workflow

1. `test-strategy`/`eval-harness` define scope → cases.
2. Execute via Playwright/scripts → capture evidence.
3. Report findings with severity + repro steps → file under `docs/audit/`
   or the requested location via `docs-router` rules.

## Gates

- Any destructive test action (data wipes, force-restarts) needs approval.
- Service restarts go through `dev-stack.sh` only — never raw kill loops.
