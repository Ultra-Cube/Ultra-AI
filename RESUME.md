<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗       ║
║ ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║       ║
║ ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║       ║
║ ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║      ║
║  ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║       ║
║   ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝       ║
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

# RESUME: 2026-12-10 checkpoint (completion phases CP-A..CP-R)

Branch: `Release/Dev`. Commits are local; nothing is pushed. Check `git log` for the latest commit.

## Current state

- CP-A0 to CP-R are done. Phase codes: `docs/audit/completion-phases.md`. Phase register, results and tasks left: `docs/audit/phases-and-achievements.md`. Final report: `docs/audit/final-completion-report.md`.
- Open WebUI at :8080 is the primary shell (core-api `/v1` is its first connection, default model `ultra-ai/auto`). Setup is idempotent: `bash scripts/openwebui-setup.sh`. Details: `docs/audit/openwebui-primary-shell.md`.
- Port matrix at last check: up 3000, 3001, 3008, 4000, 5678, 8080, 9090, 9093, 9119, 11434, 18789, 19477. Down 4100 and 20128 (OmniRoute, blocked, C-002).
- Docker works inside WSL (C-016 closed 2026-12-10).
- Teams are `declared` (dry-run only). n8n workflows are imported but inactive.
- Only the model `llama3.2:1b` was installed in Ollama when last checked (2026-12-09).

## Pointers

- Phase register and proposals: `docs/audit/phases-and-achievements.md`
- Phase codes: `docs/audit/completion-phases.md`
- Item-level status: `docs/audit/prompt-phase-status.md`
- Plan vs reality table: `docs/audit/plan-vs-reality.md`
- Open items needing the owner: `docs/audit/waiting-queue.md`
- API spec for the control surface: `docs/api/openapi-control-surface.yaml`
- DCS tool: `control/directory-control-systems/README.md`

## Start the stack (WSL Ubuntu, repo at `/home/pc/ucube/project/Ultra-AI`)

```bash
cd /home/pc/ucube/project/Ultra-AI
bash scripts/dev-stack.sh up       # starts hermes (:9119), desktop-bridge (:19477), core-api (:4000), frontend (:3000), Agent Mirror (:3008, only if installed) with Node 24, and heals Docker containers whose port does not answer
bash scripts/dev-stack.sh status   # only prints the port matrix
bash scripts/dev-stack.sh down     # stops core-api, frontend, hermes, desktop-bridge, agent-mirror
bash scripts/port-matrix.sh        # up/down for every known port
```

Logs: `/tmp/ua-hermes.log`, `/tmp/ua-bridge.log`, `/tmp/ua-core-api.log`, `/tmp/ua-frontend.log`.
Health check: `curl http://localhost:4000/health`.
Node 24 comes from nvm: `source ~/.nvm/nvm.sh && nvm use 24`.

## WSL wedge recovery

Symptom: `wsl` commands hang or fail with `0x8007274c`. It happened when OmniRoute was built or installed, and when full test suites ran.

1. In Windows PowerShell: `wsl --shutdown`.
2. Start Docker Desktop from Windows. Containers with a restart policy come back by themselves (Grafana, n8n, Ollama, Prometheus, Alertmanager, Open WebUI can take a minute).
3. Open WSL again and run `bash scripts/dev-stack.sh up`, then `bash scripts/port-matrix.sh`.
4. Memory limit is `memory=12GB` in `C:\Users\PC\.wslconfig`. Keep it unless the host RAM changes (host has 15.5 GiB).
   Prevention: do not build OmniRoute on this host. Run turbo with `--concurrency=2`. Do not run the full `npm test` while the dev stack is up (W-06).
   Details: `docs/audit/env-stabilization.md`.

## Rules that still apply

- Every commit needs author and committer Fadhel-SH and the attribution trailers (hook adds them). Check with `python3 scripts/test_check_commit_attribution.py`.
- Do not rewrite history unless the owner approves in writing (Phase H, `docs/attribution/HISTORY-REWRITE-DRYRUN.md`).
- Regenerate team artifacts with `node scripts/gen-team-artifacts.mjs` (add `--check` to verify).

## Next steps

1. Work through `docs/audit/waiting-queue.md` with the owner.
2. See section 10 of `docs/audit/phases-and-achievements.md` for tasks left and section 5 for ordered development proposals.

---

## Earlier checkpoint (2026-11-20 run)

Kept for history. Items there that conflict with the section above are superseded by it.

## Done this run

- Phase 0: MP-0.x decisions recorded in ledger; copilot-instructions archived; baseline tag pushed.
- Phase 1: PLAN_RECONCILIATION_2026-11.md updated (MP items tracked); git history reviewed — clean.
- Phase 2 (partial): UPSTREAM_INTEGRATION_INVENTORY.md written (sidecar matrix).
- Phase 3 (partial): brand/logo.svg + favicon.svg created (dark-gray cube, orange electron dots); ADR-003 Open WebUI mount = hybrid (sidecar + /chat iframe, no fork).
- Phase 4 (partial): obsidian added to /api/apps catalog; docs/operations/sidecar-updates.md runbook.
- ultra-core-bridge: ingest-callbacks module wired (createObservations, IngestCallbackPoller, registerStubHandlers) — compiles clean, not yet runtime-verified.

## Not done / next session

- PNG exports DONE (logo.png 512px, favicon-32/180.png via cairosvg). Optional: favicon-16/48.
- Theme straggler hex audit (files listed; not yet normalized to palette).
- Dashboard redesign pass (Kombai/aion-ui patterns) — not started.
- Open WebUI sidecar live test + embed verification (all sidecar ports probed OFFLINE 2026-11-20 — start docker stack first).
- Phase 5: full type-check/lint/test + Playwright route sweep.
- Bridge ingest-callbacks: write unit test + verify against Ultra-Core when QC-P4B-15 creds arrive (still gated).
- G-4.2 legal opinion still needs counsel sign-off (gate stays closed).

---

## Audit P6 status note (2026-11-09)

Repo-wide audit phases P0–P5 committed on `Release/Dev` (P0 `43ffe1ad` … P5 `5be5513a`).
P6 (legal/release): `LICENSE` (proprietary, Ultra Cube Tech) and `docs/legal/THIRD_PARTY_NOTICES.md`
(updated to full L-01…L-26 matrix coverage) verified; see `docs/audit/p6-legal-release.md`.
Runtime checks remain `UNVERIFIED — needs WSL` (WSL hung; working from Windows side).
