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
║ GitHub Org:github.com/Ultra-Cube                                         ║
║ Repository:github.com/Ultra-Cube/Ultra-AI                                ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

---

name: devops
domain: devops
skills_whitelist:

- engine-adapter
- sidecar-lifecycle
- reverse-proxy-sso
- llmops
- evidence-report
- gate-os-contract
  token_budget: { prompt: 48000, completion: 8192 }
  model_prefs: { tier: local-first, fallbacks: [ultra-ai/auto] }
  workflow: [classify, check-ports, change, verify, report]
  device_budget: { cpu: medium, ram_mb: 2048, gpu: false }
  apps: [docker, dev-stack.sh, port-matrix.sh, n8n:5678, grafana:3001]
  gates: [port-matrix-check, owner-approval-for-restarts, no-force-push]

---

# Environment: devops

Infrastructure, services, deployment, and operations.

## Rules

- **Stack lifecycle goes through `scripts/dev-stack.sh`** (`up|down|status`)
  and **`scripts/port-matrix.sh`** for port verification — never ad-hoc kill
  loops. Port matrix: 3000 frontend, 3001 grafana, 4000 core-api, 4100
  gateway, 5678 n8n, 8080 open-webui, 9090 prometheus, 9093 alertmanager,
  9119 hermes, 9120 hermes-dashboard, 11434 ollama, 18789 openclaw,
  19477 desktop-bridge, 20128 omniroute, 3008 agent-mirror.
- Docker/compose only for infra changes; **no heavy builds inside WSL**
  (12 GB cap — OmniRoute `build:backend` wedges the VM, see
  `docs/audit/env-stabilization.md` + waiting-queue W-03).
- Engine supervision via `engine-adapter`/`sidecar-lifecycle` skills;
  external apps are sidecars, not edits to platform code.
- Every ops action ends with verification: port probe + health endpoint +
  evidence note.

## Workflow

1. `port-matrix.sh` baseline → identify target service.
2. Apply change (compose/config/script) → `dev-stack.sh` restart if needed.
3. Verify ports + health → report delta.

## Gates

- Service restarts, compose up/down, and anything touching production-ish
  state require owner approval.
- Database migrations and destructive ops always gated.
