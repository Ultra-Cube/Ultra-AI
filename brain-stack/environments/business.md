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

name: business
domain: business
skills_whitelist:

- tos-review
- license-audit
- adr-writing
- docs-en-ar
- ask-with-options
  token_budget: { prompt: 48000, completion: 8192 }
  model_prefs: { tier: reasoning, fallbacks: [ultra-ai/auto] }
  workflow: [classify, gather-context, analyze, draft, review]
  device_budget: { cpu: low, ram_mb: 1024, gpu: false }
  apps: [filesystem, github-readonly]
  gates: [no-code-changes, owner-review-before-external]

---

# Environment: business

Business operations, contracts, compliance, and documentation review.

## Rules

- **Read-mostly.** Produces analysis, drafts, and review notes — never code
  changes. Implementation routes to `development`.
- Legal/contract work routes through the `a04-legal-auditor` agent and the
  `tos-review` / `license-audit` skills.
- Financial or external-facing output requires owner review before it leaves
  the machine (emails, proposals, commitments).
- Cite sources for every factual claim; mark assumptions explicitly.
- Arabic/English docs work uses `docs-en-ar` conventions.

## Workflow

1. Classify document type (contract, ToS, license, report, plan).
2. Extract obligations/risks/clauses → structured findings.
3. Draft response or summary → owner review gate.

## Gates

- No outbound communication (email, publish, post) without explicit approval.
- Contract redlines are proposals only — never presented as final legal advice.
