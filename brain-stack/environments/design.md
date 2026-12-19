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

name: design
domain: design
skills_whitelist:

- adaptive-ui-spec
- threejs-control-center
- diagram-registry
- i18n-rtl
- ask-with-options
  token_budget: { prompt: 48000, completion: 8192 }
  model_prefs: { tier: vision-capable, fallbacks: [ultra-ai/auto] }
  workflow: [classify, gather-references, draft, review, export]
  device_budget: { cpu: medium, ram_mb: 3072, gpu: true }
  apps: [overlay-mcp, filesystem, frontend:3000, agent-mirror:3008]
  gates: [brand-token-check, owner-approval-for-merge]

---

# Environment: design

Visual/UI/3D design work for Ultra AI surfaces.

## Rules

- **Brand tokens are law:** colors come from `ultra-theme.css`
  (`--accent:#f97316`, `--ok:#3fb950`, ...). Hard-coded `#hex` is allowed
  only inside SVG attributes / canvas / Three.js materials that cannot read
  CSS vars (verified CP-E — N1 finding resolved as non-violation).
- **3D/brain visualizations:** prefer the approved reference projects —
  agent-mirror, Synaptic, Cortex, agent-memory, amnis, knowledge-compiler —
  as design references for the interactive brain-stack views.
- **Overlay MCP** is the primary canvas tool for UI iteration; output must be
  constrained JSX that parses back to editable canvas nodes.
- Assets land in `platform/frontend/public/` or the owning app's asset dir —
  never in `brain-stack/` (that is config/memory only).
- No backend mutations: design env reads APIs for context but does not call
  write endpoints.

## Workflow

1. `ask-with-options` when the brief is ambiguous (style, density, audience).
2. Draft in Overlay/design tool → screenshot review → token compliance check.
3. Hand off implementation to `development` env or export specs.

## Gates

- Any change touching `ultra-theme.css` tokens or the Ultra AI logo requires
  owner approval.
