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

name: general
domain: general
skills_whitelist: [] # empty = all skills allowed
skills_blacklist: []
token_budget: { prompt: 32000, completion: 4096 }
model_prefs: { tier: auto, fallbacks: [ultra-ai/auto] }
workflow: [classify, resolve, execute, report]
device_budget: { cpu: medium, ram_mb: 2048, gpu: false }
apps: [filesystem, github-readonly]
gates: []

---

# Environment: general

Fallback environment — minimal constraints. Used when `skill-classifier` finds
no domain match, or when the request is conversational/meta (questions about
the platform itself, routing explanations, status checks).

## Rules

- No domain restrictions: any registered skill may be invoked.
- `model_prefs.tier: auto` defers to `model-policy` + `ProviderManager`.
- Never starts services, never edits source — read/answer only by default.
- If the request turns out to need a real environment, re-route with the
  matching `environments/<env>.md` profile (skill-classifier §environment).

## Routing hints

| Signal                      | Likely real environment |
| --------------------------- | ----------------------- |
| code/bug/build keywords     | `development`           |
| UI/brand/3D keywords        | `design`                |
| test/e2e/QA keywords        | `qa`                    |
| deploy/infra keywords       | `devops`                |
| security/audit keywords     | `security`              |
| \*.md authoring             | `research` (docs)       |
| contracts/finance keywords  | `business`              |
| video/audio/ffmpeg keywords | `editing`               |
