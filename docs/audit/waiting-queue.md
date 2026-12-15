# Waiting Queue — blocked/runtime-gated items (2026-12-06)
Updated 2026-12-10: W-04 and W-14 resolved; owner items unchanged.

Items parked here need owner action, credentials, GUI toggles, or more RAM.
Nothing below is abandoned — each has a named unblock step.

| ID | Item | Blocker | Unblock step |
|---|---|---|---|
| W-01 | C-012 T2 value layer enable | Legal sign-off (PA-05) | Written legal opinion → flip flag in `docs/T2_VALUE_LAYER_DESIGN.md` |
| W-02 | C-013 Ultra-Core connector creds | Owner URL + credentials | Provide `ULTRA_CORE_URL` + token → implement connector per contract |
| W-03 | C-002 OmniRoute build/dev | 12 GB WSL limit is not enough: build and package install both wedged WSL on 2026-12-09 | Run OmniRoute on a larger or isolated host (AgentVerse-OS pilot, or a separate machine) |
| W-04 | C-016 docker CLI inside WSL | RESOLVED 2026-12-10 | Docker Desktop WSL integration for Ubuntu enabled in `%APPDATA%\Docker\settings-store.json` (backup `settings-store.json.bak-c016-20261211`); `docker` works inside WSL |
| W-05 | Hermes engines :9119/:9120 | RESOLVED 2026-12-11 (CP-C/AT-01) | `hermes serve` :9119 and `hermes dashboard` :9120 both running; restart after `wsl --shutdown` via `nohup hermes serve` / `nohup hermes dashboard` |
| W-06 | Full `npm test` verification (C-025) | Jest suite vs 37 dev servers RAM contention | Pause dev stack → `npm test -w @ultra-ai/api` |
| W-07 | Runtime PARTIALs (R22 DCS, embedding spike) | Need docker/monitoring stack reachable from WSL | W-04 is resolved (2026-12-10); Prometheus (:9090) and Alertmanager (:9093) answer; the spike items are not re-run |
| W-08 | PA-03 Open WebUI written permission | External email to maintainers | Owner sends request; custom.css theme already applied locally |

## Added 2026-12-09 (completion phases)

| ID | Item | Blocker | Unblock action |
|---|---|---|---|
| W-13 | Activate the five agent teams | Teams are `declared`; workflows are imported inactive | Owner decision: set `status: active` in a team YAML, regenerate (`node scripts/gen-team-artifacts.mjs`), activate the n8n workflow |
| W-14 | AT-01 JSON-RPC round trip OpenClaw to Hermes | RESOLVED 2026-12-10 (CP-P) | Hermes JSON-RPC 2.0 and OpenClaw req/res round trips verified; no direct WS bridge without adapter code; wiring documented, not applied |
| W-15 | Cloud model keys | `MOONSHOT_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY` not set | Provide keys; entries become available automatically |
| W-16 | More local models | Only `llama3.2:1b` is pulled | `ollama pull <ollama_tag>` for entries in `model-zoo.yaml` (disk and RAM cost is the owner's call) |
| W-17 | AgentVerse-OS pilot | ZFS/Incus/Tailscale absent in current WSL (CP-X probe, `docs/audit/agentverse-os-install-attempt.md`) | Owner actions X-1 (dedicated Ubuntu host w/ systemd+ZFS+Incus) or X-2 (nested virtualization) or X-3 (defer — standalone mode A already covers Ultra-AI) |
| W-18 | History rewrite (Phase H) | Needs explicit written approval | See `docs/attribution/HISTORY-REWRITE-DRYRUN.md`; default is no rewrite |
