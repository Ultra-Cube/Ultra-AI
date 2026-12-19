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

# Waiting Queue — blocked/runtime-gated items (2026-12-06)

Updated 2026-12-10: W-04 and W-14 resolved; owner items unchanged. CP-Z7 reconciliation 2026-12-18: W-03 resolved via Docker image, W-05 corrected (only :9119 runs now), W-16 updated; W-13 (teams) not touched.

Items parked here need owner action, credentials, GUI toggles, or more RAM.
Nothing below is abandoned — each has a named unblock step.

| ID   | Item                                        | Blocker                                                                                                                                            | Unblock step                                                                                                                                                            |
| ---- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W-01 | C-012 T2 value layer enable                 | Legal sign-off (PA-05)                                                                                                                             | Written legal opinion → flip flag in `docs/T2_VALUE_LAYER_DESIGN.md`                                                                                                    |
| W-02 | C-013 Ultra-Core connector creds            | Owner URL + credentials                                                                                                                            | Provide `ULTRA_CORE_URL` + token → implement connector per contract                                                                                                     |
| W-03 | C-002 OmniRoute build/dev                   | RESOLVED 2026-12-11 (verified 2026-12-18): runs from the prebuilt Docker image `diegosouzapw/omniroute:3.8.55`, healthy, `/v1/models` 200 with key | Do not build or `npm i` it on this host. Follow-ups: wire it into the n8n `model-router` (B5.4, not wired) and confirm it is the Open WebUI second connection (B5.3)    |
| W-04 | C-016 docker CLI inside WSL                 | RESOLVED 2026-12-10                                                                                                                                | Docker Desktop WSL integration for Ubuntu enabled in `%APPDATA%\Docker\settings-store.json` (backup `settings-store.json.bak-c016-20261211`); `docker` works inside WSL |
| W-05 | Hermes engines :9119/:9120                  | PARTIAL (corrected 2026-12-18; was marked resolved 2026-12-11)                                                                                     | `hermes serve` :9119 answers 200; dashboard :9120 and api_server :8642 answer HTTP 000. Restart with `bash scripts/hermes.sh` (or `nohup hermes dashboard`)             |
| W-06 | Full `npm test` verification (C-025)        | Jest suite vs 37 dev servers RAM contention                                                                                                        | Pause dev stack → `npm test -w @ultra-ai/api`                                                                                                                           |
| W-07 | Runtime PARTIALs (R22 DCS, embedding spike) | Need docker/monitoring stack reachable from WSL                                                                                                    | W-04 is resolved (2026-12-10); Prometheus (:9090) and Alertmanager (:9093) answer; the spike items are not re-run                                                       |
| W-08 | PA-03 Open WebUI written permission         | External email to maintainers                                                                                                                      | Owner sends request; custom.css theme already applied locally                                                                                                           |

## Added 2026-12-09 (completion phases)

| ID   | Item                                         | Blocker                                                                                               | Unblock action                                                                                                                                           |
| ---- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W-13 | Activate the five agent teams                | Teams are `declared`; workflows are imported inactive                                                 | Owner decision: set `status: active` in a team YAML, regenerate (`node scripts/gen-team-artifacts.mjs`), activate the n8n workflow                       |
| W-14 | AT-01 JSON-RPC round trip OpenClaw to Hermes | RESOLVED 2026-12-10 (CP-P)                                                                            | Hermes JSON-RPC 2.0 and OpenClaw req/res round trips verified; no direct WS bridge without adapter code; wiring documented, not applied                  |
| W-15 | Cloud model keys                             | `MOONSHOT_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY` not set                                   | Provide keys; entries become available automatically                                                                                                     |
| W-16 | More local models                            | Ollama has `llama3.2:1b` and `qwen3.8:27b` (2026-12-18); `deepseek-r1:1.5b` is not present            | `ollama pull <ollama_tag>` for entries in `model-zoo.yaml` (disk and RAM cost is the owner's call)                                                       |
| W-17 | AgentVerse-OS pilot                          | ZFS/Incus/Tailscale absent in current WSL (CP-X probe, `docs/audit/agentverse-os-install-attempt.md`) | Owner actions X-1 (dedicated Ubuntu host w/ systemd+ZFS+Incus) or X-2 (nested virtualization) or X-3 (defer — standalone mode A already covers Ultra-AI) |
| W-18 | History rewrite (Phase H)                    | Needs explicit written approval                                                                       | See `docs/attribution/HISTORY-REWRITE-DRYRUN.md`; default is no rewrite                                                                                  |

## CP-Z7 status reconciliation (2026-12-18)

| ID   | Item                                                                                           | Blocker                                                 | Unblock action                                                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| W-19 | Hermes dashboard :9120 and api_server :8642                                                    | Not running at the 2026-12-18 probe                     | `bash scripts/hermes.sh`; then re-check B2.1, B2.2, P2.4, U4                                                                                   |
| W-20 | OmniRoute wiring into n8n `model-router` (B5.4)                                                | Not built (no reference in `n8n-workflows`)             | Add an HTTP node against `http://host.docker.internal:20128/v1` with the key from the gitignored `.env`; keep the key out of the workflow JSON |
| W-21 | Install Hermes plugin `ultra-state` (B2.3) and confirm Open WebUI tool `ultra_openclaw` (B3.4) | Both are tracked but not confirmed installed/registered | Copy the plugin to `~/.hermes/plugins/`; run `scripts/openwebui-setup.sh` and read the tool list                                               |
| W-22 | Refresh `docs/audit/capability-matrix.md` OmniRoute and Hermes rows                            | Out of CP-Z7 scope (three docs only)                    | Edit the rows to reflect the Docker OmniRoute engine and Hermes :9119/:9120 state                                                              |
| W-23 | Remaining 🔴                                                                                   | B5.4 only; P4.2 ArtCraft source owner-blocked (🟡)      | See W-20                                                                                                                                       |
