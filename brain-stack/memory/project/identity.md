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

# Identity — Ultra-AI

- **What:** Proprietary AI platform monorepo — TypeScript/Turborepo/npm workspaces,
  Node >=20. Areas: `platform/` (frontend, backend, api, shared, services,
  devtools, apps), `brain-stack/` (agent memory/skills/models/workflows —
  temporary staging pending owner redistribution), `control/`,
  `infrastructure/`, `external-integrations/` (vendored forks, gitignored repos
  kept for reference), `docs/`.
- **Owner:** Fadhel — Ultra Cube Tech / Ultra Zone Team
  (`ucubetech.com`, `ultra-zone.ucubetech.com`). GitHub org `Ultra-Cube`.
- **Default branch:** `main`. Audit/integration branch: `release/planning-study`;
  v3.1 audit branch: `autopilot/2026-11-21` (authoritative for v3.1; C-022).
- **Licence decision:** Apache-2.0 (ADR-0002/G-0.3, Q15=A). NOTE conflict C-019:
  `package.json` files still say `"license": "MIT"` while root `LICENSE` is
  proprietary — deferred to P6 owner decision; packages are `private: true`.
- **Hard constraints:**
  - Internal-first: no SaaS deps; OSS only as pinned sidecars, never forked
    into product paths (Q3=A).
  - Open WebUI used unmodified upstream; Ultra-AI chrome only on own pages (Q2=A,
    ADR-0003).
  - Permissive/commercial-OK models only in the Model Zoo by default;
    non-commercial/gated = research-only, `enabled: false` (Q14=A).
  - Hermes = engine/dashboard backend; external apps integrate backend-only via
    API (ADR-0004, conflict C-001 resolved).
  - Hermes teams are internal (`grok-bot` internal-only, xAI trademark) (Q12=A).
  - Hermes↔OpenClaw both directions; OpenClaw = pinned upstream `openclaw/openclaw` (Q13=A).
  - Node >=20 required; probes must run under `nvm exec 24` (v24.16.0 verified).
- **Verification truth (P3, 2026-12-04):** type-check PASS 36/36, build PASS 31/31,
  test FAIL (1 suite, C-025), lint FAIL (2 workspaces CRLF, C-026),
  format:check FAIL (vendored sweep, C-027). See `docs/audit/verification-report.md`.
