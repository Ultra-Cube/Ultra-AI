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

name: security
domain: security
skills_whitelist:

- threat-model
- guardrails
- license-audit
- sbom
- evidence-report
- preservation-guard
  token_budget: { prompt: 48000, completion: 8192 }
  model_prefs: { tier: reasoning, fallbacks: [ultra-ai/auto] }
  workflow: [classify, scope, analyze, report, remediate-via-dev]
  device_budget: { cpu: medium, ram_mb: 2048, gpu: false }
  apps: [filesystem, github-readonly]
  gates: [read-only-analysis, no-exploits, report-before-fix]

---

# Environment: security

Security audit, hardening, and threat analysis (defensive only).

## Rules

- **Defensive security only.** Analysis, detection rules, vulnerability
  explanation, hardening guidance. No exploit development, no credential
  harvesting, no offensive tooling.
- **Read-only by default:** audits produce reports under `docs/audit/` —
  fixes route to `development` after owner review.
- Use `threat-model` (STRIDE/PASTA) for design review, `guardrails` for
  AI-specific risks (injection, PII, policy bypass), `sbom`/`license-audit`
  for supply-chain checks.
- Secret hygiene: never print `.env` values, tokens, or keys into reports —
  reference variable names only.
- Findings format: severity, affected component, evidence, remediation.

## Workflow

1. Scope (component/surface) → threat model or checklist audit.
2. Analyze → findings report → owner triage.
3. Remediation tracked as tasks; implementation via `development` env.

## Gates

- Any change to auth, secrets handling, or security policy requires explicit
  owner approval + `a14-qa-security` review.
