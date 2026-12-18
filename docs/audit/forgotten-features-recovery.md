<!-- Ultra AI - Ultra Cube Tech - All rights reserved. [UCUBETECH-COPYRIGHT] -->
# Forgotten Features Recovery (2026-12-18)

Sources read: `PROMPT.md` (via the status table that tracks it), `docs/audit/prompt-phase-status.md`,
`docs/audit/idea-traceability.csv`, `docs/audit/waiting-queue.md`.
Column "Class": **A** = actionable by the agent now, **O** = owner or external blocked, **X** = needs a larger host or decision.
Effort: S under 1 h, M a few hours, L a day or more.
Column "Done now" marks work finished in this round (files listed in the last section).

## 1. Items still PARTIAL / LOST / 🔴 / 🟡

| ID | Item | Evidence path | Class | Effort | Done now |
|---|---|---|---|---|---|
| P0.5 | Master agent prompt roster file | `brain-stack/prompts/` (no `ultra-ai-master-v3.md`) | A | S | no |
| P2.1/P2.2 | Port remaining Next.js pages into Open WebUI | `docs/audit/openwebui-port-audit.md` | A (needs loader.js, off limits this round) | L | no |
| B1.3 | Arabic locale in Open WebUI | `scripts/openwebui-setup.sh` | A (off limits this round) | S | no |
| P2.4/B2.2 | Hermes as WebUI provider, no prompts verified | `scripts/openwebui-setup.sh` | O (paid model key) | S | no |
| B2.3 | Hermes plugin exposing Ultra state | `brain-stack/agents/plugins/hermes/ultra-state/` | A | S | **yes** (not installed into `~/.hermes/plugins`) |
| B3.3 | OpenClaw to Hermes wiring applied | `docs/spikes/at-01-hermes-openclaw-interop.md` | X (adapter code, owner decision W-13) | M | no |
| B3.4 | OpenClaw as Open WebUI tool | `control/config/docker/open-webui/tools/ultra_openclaw.py` | A | S | **yes** (registration in WebUI needs `openwebui-setup.sh`, off limits) |
| B4.3 | `/automation` page wired to n8n status | `platform/frontend/app/automation/page.tsx` | A | S | no |
| P2.7, B5.1-B5.4, M6, U6 | OmniRoute build and :20128 gateway | `docs/audit/omniroute-docker.md`, W-03 | X (WSL wedges at 12 GB) | L | no |
| P2.8 | Compose stack re-verified inside WSL | `docs/audit/env-stabilization.md` | A | S | no |
| P2.9, M7, U7 | AirLLM install, Obsidian detect-only | W-04 era notes in waiting-queue | O (system-install consent) | M | no |
| P2.10, U11 | DCS distribution domain degraded | `distribution/releases/`, `distribution/templates/`, `control/directory-control-systems/test/distribution.test.js` | A | S | **yes** (health now `healthy`, 10/10 tests) |
| P3.1 | Separate `platform/services/agent-os` package | `platform/backend/core-api/src/services/agent-os/` | A (composition kept; low value) | M | no |
| P3.2, W-16 | More local models than `llama3.2:1b` | `brain-stack/models/model-zoo.yaml` | O (disk/RAM) | S per model | no |
| P3.3, W-15 | Kimi K2/K3, cloud keys, DeepSeek harness | waiting-queue W-15 | O (API keys) | M | no |
| Gate G3 | Install (pull) and observe demo | `/models` page, no pull endpoint | A | M | no |
| P4.2, R13 | ArtCraft / Craft-Anything skill | `idea-traceability.csv` R13 | O (source never identified) | n/a | no |
| P4.3 | Skill-check/audit run on new skills | `.devin/skills`, `brain-stack/skills` | A (dirs off limits this round) | S | no |
| P5.2, T-06, N3, N6, U1 | Full page redesign sweep, a11y/contrast/RTL measurement | `docs/audit/design-sweep-n1.md` | A | L | no |
| P5.3, N2, R17 | copy.txt Kombai-style banner verification | `scripts/apply-copyright.mjs` | A | S | no |
| P5.4, R19 | `/brain-stack` CRUD scope, pages "read-only" | `platform/frontend/app/brain-stack` | A | M | no |
| M3, U2-U3, R18 | Footer credits wiring | `platform/frontend/app/credits.ts`, `layout.tsx`, `about`, `rights`, `settings` | A | S | **yes** |
| M9, U9, R20 | Customers portal fields (config, scheduled tasks, notes, settings) | `platform/frontend/app/customers/page.tsx` | A | S (UI) / M (backend persistence) | **yes** for UI; storage still browser `localStorage` |
| M1 | Settings page full audit | `platform/frontend/app/settings/page.tsx` | A | S | partly (About card added) |
| P-C | Task Router, Policy Engine as separate modules; per-agent traces | `agent-os-service.ts`, `route.routes.ts` exist; traces not wired | A | L | no |
| P7 | Capability matrix, OpenAPI, contracts, port-registry clash audit | `docs/api-catalogue.md`, `docs/audit/capability-matrix.md`, `scripts/port-matrix.sh` | A | M | **yes** for catalogue; OpenAPI covers 15 paths only; port clash audit not done |
| P7 | Upstream watcher, EngineFacade writes + audit | no files found | A | M | no |
| P8 | n8n steps A, C-F; MVP-module tests | `platform/services/n8n-nodes-ultra-ai/` | A | L | no |
| P10, R31, C-019 | Licence field normalisation, NOTICE, lockfile regen, root cleanup | `docs/audit/p6-legal-release.md` | A | M | no |
| P11 | `FINAL_REPORT.md`, `RESUME.md`, final `plan-vs-reality.md` | `docs/audit/final-completion-report.md` | A | S | no |
| P-F | Heartbeat cadence | `docs/audit/heartbeat/` | A | S | no |
| R1, R3, R33 | File-level change review, original skills verification, memory v3.1 gaps | `idea-traceability.csv` | A | M | no |
| B-P1B..B-P1E | Model gateway, engines conformance, experience, agent network task sets | `idea-traceability.csv` | A | L | no |
| B-P1F, B-P2, B-P3 | Model Foundry, Tauri desktop, Gate-OS readiness | `idea-traceability.csv` (IDEA) | O (scope decision) | L | no |
| B-P4, B-P4B, W-02 | Ultra Core bridge env | `idea-traceability.csv` | O (credentials) | M | no |
| R8 | OpenClaw private repo access facade | `idea-traceability.csv` | O | M | no |
| W-01 | T2 value layer | `docs/T2_VALUE_LAYER_DESIGN.md` | O (legal sign-off) | n/a | no |
| W-08 | Open WebUI written permission | waiting-queue | O | n/a | no |
| W-13 | Activate the five agent teams | waiting-queue | O (owner decision) | S | no |
| W-17 | AgentVerse-OS pilot | `docs/audit/agentverse-os-install-attempt.md` | X | L | no |
| W-18 | History rewrite | `docs/attribution/HISTORY-REWRITE-DRYRUN.md` | O | n/a | no |
| CP-W | `scripts/gen-capability-map.mjs` generator | listed in status | A (file off limits this round) | S | no |
| Loader | `/chat`, `/zeroai`, Prometheus, Alertmanager, Cortex links | `control/config/docker/open-webui/loader.js` | A (off limits this round) | S | no |
| CP-Z2 | Signed desktop installer, `.vsix`, git tag/release | `scripts/release-packages.mjs` | O / X | L | no |

## 2. Implemented this round

| Item | Files | Evidence |
|---|---|---|
| P7 API catalogue + capability matrix pointer | `docs/api-catalogue.md` | Built from a regex scan of `core-api/src` (207 route matches) and `platform/api/gateway/src`. Found three unmounted routers (admin, gateway, control-center). |
| DCS distribution domain | `distribution/releases/{README.md,.gitignore}`, `distribution/templates/{README.md, 4 template dirs with README.md + template.json}`, `control/directory-control-systems/test/distribution.test.js` | `node --test` in `control/directory-control-systems`: 10/10 pass. `main.js distribution health` returns `healthy` (releases, assets, templates all `available`). Template names and `template.json` shape match what `buildTemplates()` writes. |
| M3 credits wiring | `platform/frontend/app/credits.ts` (new), `layout.tsx`, `about/page.tsx`, `rights/page.tsx`, `settings/page.tsx` | One data source for footer, About, Rights, Settings. The year is computed, not hard-coded. |
| M9 customers fields | `platform/frontend/app/customers/page.tsx` | Client: contact, locale, default model, status, notes. Team: enabled, data class, monthly token budget, cron validation, delete. Export JSON. Storage format versioned (v2) and old saved data is normalised on load. |
| B2.3 Hermes plugin | `brain-stack/agents/plugins/hermes/ultra-state/{plugin.yaml,__init__.py,test_ultra_state.py}` | Read-only tool `ultra_state(section)` over 8 core-api GET paths. `python3 -m unittest` 5/5 pass. Follows the `register(ctx)` / `ctx.register_tool` contract read from `~/.hermes/hermes-agent/plugins`. Not loaded into a live Hermes. |
| B3.4 OpenClaw tool | `control/config/docker/open-webui/tools/ultra_openclaw.py` | Compiles. Run with a stub for `pydantic` (absent on the host): `openclaw_health` returned `{"ok": true, "status": "live"}` from :18789. The other two methods returned "unreachable" because Hermes :9119 and core-api :4000 were not running at the time. |

## 3. Verification

- `npx tsc --noEmit` in `platform/frontend` (Node 24): exit 0, no errors, run after all frontend edits.
- DCS `node --test`: 10 pass, 0 fail.
- Hermes plugin unit tests: 5 pass.
- No Playwright or browser run; the customers and credits UI were checked by type-check only.

## 4. Not done, and why

- Registering `ultra_openclaw.py` in Open WebUI and the plugin in `~/.hermes/plugins`: registration lives in `scripts/openwebui-setup.sh` (excluded) and changes a live home (needs owner approval).
- Customers data is still per-browser `localStorage`. A shared store needs a core-api route, outside the allowed files.
- `docs/audit/api-catalogue.md` and `docs/audit/capability-matrix.md` were left as they are; they now duplicate parts of `docs/api-catalogue.md`.
- Nothing committed; new files are untracked. `distribution/releases/` is tracked through its README only (generated release files are ignored).
