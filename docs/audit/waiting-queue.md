# Waiting Queue — blocked/runtime-gated items (2026-12-06)

Items parked here need owner action, credentials, GUI toggles, or more RAM.
Nothing below is abandoned — each has a named unblock step.

| ID | Item | Blocker | Unblock step |
|---|---|---|---|
| W-01 | C-012 T2 value layer enable | Legal sign-off (PA-05) | Written legal opinion → flip flag in `docs/T2_VALUE_LAYER_DESIGN.md` |
| W-02 | C-013 Ultra-Core connector creds | Owner URL + credentials | Provide `ULTRA_CORE_URL` + token → implement connector per contract |
| W-03 | C-002 OmniRoute build/dev | 12 GB WSL limit is not enough: build and package install both wedged WSL on 2026-12-09 | Run OmniRoute on a larger or isolated host (AgentVerse-OS pilot, or a separate machine) |
| W-04 | C-016 docker CLI inside WSL | Docker Desktop WSL-integration toggle (GUI) | Docker Desktop → Settings → Resources → WSL Integration → enable **Ubuntu** → Apply |
| W-05 | Hermes engines :9119/:9120 | `hermes serve` (:9119) now runs natively (CP-C1); dashboard :9120 not started | Start `hermes dashboard --isolated --port 9120` when the dashboard is needed |
| W-06 | Full `npm test` verification (C-025) | Jest suite vs 37 dev servers RAM contention | Pause dev stack → `npm test -w @ultra-ai/api` |
| W-07 | Runtime PARTIALs (R22 DCS, embedding spike) | Need docker/monitoring stack reachable from WSL | Unblocked by W-04 |
| W-08 | PA-03 Open WebUI written permission | External email to maintainers | Owner sends request; custom.css theme already applied locally |

## Added 2026-12-09 (completion phases)

| ID | Item | Blocker | Unblock action |
|---|---|---|---|
| W-13 | Activate the five agent teams | Teams are `declared`; workflows are imported inactive | Owner decision: set `status: active` in a team YAML, regenerate (`node scripts/gen-team-artifacts.mjs`), activate the n8n workflow |
| W-14 | AT-01 JSON-RPC round trip OpenClaw to Hermes | No protocol document in the repo | Share the gateway method list or run the message exchange manually |
| W-15 | Cloud model keys | `MOONSHOT_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPSEEK_API_KEY` not set | Provide keys; entries become available automatically |
| W-16 | More local models | Only `llama3.2:1b` is pulled | `ollama pull <ollama_tag>` for entries in `model-zoo.yaml` (disk and RAM cost is the owner's call) |
| W-17 | AgentVerse-OS pilot | Needs an Ubuntu 22.04+ host | Provision VM or bare metal, then follow the runbook in `agentverse-os-evaluation.md` |
| W-18 | History rewrite (Phase H) | Needs explicit written approval | See `docs/attribution/HISTORY-REWRITE-DRYRUN.md`; default is no rewrite |
