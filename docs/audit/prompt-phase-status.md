# PROMPT.md — Full Phase & Requirement Status
<!-- markdownlint-disable MD013 -->

> Source: `PROMPT.md` (1,738 lines) contains **four embedded plans**. This file
> tracks every phase, sub-task, and owner requirement (T/N/U items) with an
> evidence-based status. Branch: `Release/Dev`. Last updated: 2026-12-08.
>
> **Status legend:** ✅ DONE (verified) · 🟡 PARTIAL · 🔴 NOT STARTED ·
> ⛔ BLOCKED (needs owner/external) · ⚪ SUPERSEDED

## 0. Plan map — what PROMPT.md actually contains

| # | Plan | Lines | Role |
| --- | --- | --- | --- |
| A | Master Plan v3.0 | 1–319 | P0–P6 phases + gates G0–G6 + R1–R36 crosswalk |
| B | Extension plan (Arabic) | 320–543 | P-A…P-F + M1–M10 numbered items |
| C | Crew prompt v3.1 | 544–976 | P0–P11, 14 agents, T-01…T-20/N/U traceability — **authoritative** |
| D | Crew prompt v3.1 (duplicate) | 977–1436 | identical repeat of C |
| E | Crew prompt v3.0 | 1437–1738 | older P0–P9 numbering — superseded by C |

Plan E is treated as superseded; its phases map onto C (E-P6 Design → C-P9, E-P7 Integrations → C-P7, E-P8 Fix → C-P10, E-P9 Reporting → C-P11).

---

## A. Master Plan v3.0 — every sub-phase

### P0 — Reconciliation & Baseline

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P0.1 Prior-plan inventory | ✅ | `docs/audit/prior-plans-inventory.md` |
| P0.2 Mermaid/diagram audit | ✅ | `docs/audit/diagrams-audit.md` (117 legacy + new) |
| P0.3 Conflict register | ✅ | `docs/audit/conflict-register.md`; ADR-004/005 series |
| P0.4 Branch review & selection | ✅ | `docs/audit/branch-decision.md` → `Release/Dev` |
| P0.5 Master agent prompt v3 | 🟡 | PROMPT.md itself is the operative prompt; dedicated `brain-stack/prompts/ultra-ai-master-v3.md` roster file not confirmed |
| P0.6 Memory registration | ✅ | `brain-stack/memory/planning/` phase entries + `ops/status.md` |
| **Gate G0** | ✅ | `docs/audit/g0-gate-report.md` |

### P1 — Workflow Review & Verification

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P1.1 Git audit | ✅ | `git-audit.md` + `git-audit.csv` (per-commit classification) |
| P1.2 File-drift & path-tree audit | ✅ | covered in git-audit + `verification-report.md` route sweep |
| P1.3 Skills audit | ✅ | `.devin/skills/` ~2,269 packs + `brain-stack/skills/CATALOG.md` |
| P1.4 Full verification run | ✅ | `verification-report.md` — Node 24 probes; type-check/lint/test/build recorded |
| P1.5 OSS support scan (R34) | ✅ | `oss-candidates.md` adopt/defer/reject table |
| P1.6 Project memory build (R33) | 🟡 | `brain-stack/memory/project/` has 6 files (README, api-surface, decisions, identity, open-items, state) vs ~13 spec'd (architecture, components, conflicts, timeline, runbooks/, api-catalogue, integration-map, glossary, idea-index, project.graph.json) — **incomplete** |
| **Gate G1** | ✅ | `verification-report.md` + audit doc set |

### P2 — Integration Layer

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P2.1 Open WebUI as shell | 🟡 | ✅ container :8080 healthy, `/webui` proxy + `/chat` embed, SSO headers, `custom.css` theme. 🔴 B1.2 model-provider registration inside WebUI and B1.4 Ultra-API Tools/Functions **not done** |
| P2.2 Port features into Open WebUI | 🔴 | Pages exist in Next.js (`/models`, `/workspace`, `/studio`, `/customers`, `/brain-stack`, `/settings`, `/about`, `/control-center`) but are **not exposed as WebUI Functions/Tools** — dashboard embeds only `/chat` |
| P2.3 Auth/SSO | ✅ | `middleware.ts` trusted-identity headers + `WEBUI_AUTH`; verified live |
| P2.4 Hermes integration (R5) | 🟡 | `hermes-runtime` + `hermes-openai-bridge` + `/hermes` page + `/hermes/teams` API exist; **Hermes :9119 itself not deployed/running** — engine preset only |
| P2.5 OpenClaw (R8) | ✅ | `external-integrations/AI-assistant_openclaw` full clone; gateway **live :18789** (verified) |
| P2.6 n8n + agent teams (R9) | 🟡 | n8n :5678 up; 5 team YAMLs + rosters + `/hermes/teams` wiring done (cbacb518). 🔴 **6 n8n workflows not created** — `platform/services/n8n-workflows/` is empty |
| P2.7 OmniRoute fix (R25) | ⛔ | `MODULE_NOT_FOUND ./db/omp`; build OOMs at 7.5 GB WSL. Needs `.wslconfig` memory bump or upstream clone — waiting-queue |
| P2.8 Docker ops (R24) | 🟡 | Docker Desktop running; ollama/n8n/open-webui/grafana/prometheus/postgres containers up; **WSL integration toggle pending (owner)**; compose stack not in WSL |
| P2.9 System installs (R26) | 🟡 | Ollama ✅ (container, `llama3.2:1b`); Obsidian detect-only ✅; **AirLLM not installed** |
| P2.10 Directory-Control-Systems (R22) | 🟡 | `control/directory-control-systems/` exists; README repair + LICENSE addition pending |
| P2.11 Engine supervisor (R23) | ✅ | `dockerContainer` + `dockerComposeAction` lifecycle **verified live**: start/stop n8n, ollama, open-webui via core-api→desktop-bridge RPC (commit c8200757) |
| **Gate G2** | 🟡 | External apps reachable; "controllable via dashboard API only" proven for docker engines; OmniRoute/Hermes/DCS gaps remain |

### P3 — Agent OS + Model Governance

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P3.1 Service scaffold | 🟡 | `platform/backend/model-zoo/` exists (registry.ts, types.ts); **`platform/services/agent-os/` does NOT exist** — composition approach partial |
| P3.2 Model families (R11) | 🟡 | `brain-stack/models/model-zoo.yaml` + registry; 8-family schema partially covered; n8n `model-router` workflow missing |
| P3.3 New models (R14) | 🟡 | `deepseek-r1:1.5b` pull started in Ollama; **Kimi K2/K3 impossible locally (~1 TB) — needs Moonshot API key**; harness not built |
| P3.4 APIs & UI | 🟡 | `/models` page exists (read-only); **`/agent-os` page does NOT exist**; agent-os CRUD endpoints not implemented |
| **Gate G3** | 🔴 | No install→select→route→observe end-to-end demo |

### P4 — Skills Layer

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P4.1 Eight platform skills (R12) | 🟡 | All 8 exist at `brain-stack/skills/ai-engineering/{rag,agents,llmops,evals,fine-tuning,guardrails,ai-agent,agentic-ai}/SKILL.md` — **path deviation**: spec wanted `brain-stack/skills/<name>/`, they're nested under `ai-engineering/`; CATALOG has 3 references only; panel/registry binding unverified |
| P4.2 ArtCraft / Craft-Anything (R13) | 🔴 | Source never identified (flagged in P5 research); per spec **nothing may be built until identified** — stays blocked |
| P4.3 Skills verification | 🟡 | `/brain-stack` page has Skills tab fetching `/api/brain-stack/skills`; skill-check/audit on new skills not run |
| **Gate G4** | 🟡 | Skills exist on disk; "invocable + visible + governed" not fully proven |

### P5 — Design & Brand

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P5.1 Brand system (R15/R16) | ✅ | Logo masters + 8 icon sizes + `icon.ico` in `distribution/assets/branding/`; `public/brand/` PNGs; `layout.tsx` metadata icons (ab081418) |
| P5.2 Page redesign sweep | 🟡 | Dashboard prompt-bar (Open WebUI pattern) done; **full page sweep incomplete**; `/settings` exists |
| P5.3 copy.txt banner (R17) | 🟡 | `copy.txt` + `scripts/apply-copyright.mjs` exist; Kombai-style update not verified |
| P5.4 Content pages (R18–R20) | 🟡 | `/about`, `/brain-stack`, `/customers`, `/models` pages exist; **all read-only — no functional CRUD/gates** |
| **Gate G5** | 🟡 | Contrast/RTL/a11y acceptance not measured; page inventory incomplete |

### P6 — Legal, Licensing & Release Prep

| Item | Status | Evidence / gap |
| --- | --- | --- |
| P6.1 LICENSE (R31) | ✅ | Root `LICENSE` + `docs/legal/THIRD_PARTY_NOTICES.md` exist |
| P6.2 Docs sync | 🟡 | `status.md`, `prompt-phase-status.md`, audit docs updated continuously; `RESUME.md`/`FINAL_REPORT.md` pending P11 |
| P6.3 Final verification | 🟡 | `verification-report.md` exists; full re-run pending after latest changes |
| **Gate G6** | 🟡 | `g6-gate-report.md` + `g6-gate-report-v31.md` exist; release not declared — owner-blocked items open |

---

## B. Extension plan (P-A…P-F)

### P-A — Audit & verification

| Item | Status |
| --- | --- |
| A1 git audit | ✅ `git-audit-2026-11` equivalent → `git-audit.md/.csv` |
| A2 file drift vs moves.tsv | ✅ covered in P1.2 |
| A3 routes → data source table | ✅ in verification-report |
| A4 skills inventory vs CATALOG | ✅ |
| A5 Mermaid validation | ✅ `diagrams-audit.md` |
| A6 full verification run | ✅ `verification-report.md` (HTTP-level; Playwright sweep not run) |

### P-B — Open WebUI shell + external apps

| Item | Status | Gap |
| --- | --- | --- |
| B1.1 WebUI :8080 + `/webui` proxy | ✅ | healthy container, same-origin rewrites |
| B1.2 Ultra AI as model provider in WebUI | 🔴 | not configured — needs Ollama/Hermes OpenAI-compat endpoint registered in WebUI admin |
| B1.3 WebUI customization (CSS/locale/theme) | 🟡 | `custom.css` mounted; Arabic locale not configured |
| B1.4 Ultra APIs as WebUI Tools | 🔴 | no Functions/Tools written |
| B2.1 Hermes dashboard + api_server + bridge | 🔴 | services not deployed (preset only) |
| B2.2 Hermes as WebUI model provider | 🔴 | depends B2.1 |
| B2.3 Hermes plugins exposing Ultra state | 🔴 | not built |
| B2.4 Five Hermes agent profiles | 🔴 | YAMLs declare them; **no Hermes profile files generated** |
| B3.1 OpenClaw clone | ✅ | local fork clone present |
| B3.2 OpenClaw as background service | ✅ | gateway live :18789 |
| B3.3 OpenClaw ↔ Hermes wiring | 🔴 | Hermes side down; spike AT-01 not executed |
| B3.4 OpenClaw → WebUI tool | 🔴 | not exposed |
| B4.1 n8n sidecar :5678 | ✅ | container up (SUL connect-only respected) |
| B4.2 Six workflows | 🔴 | `n8n-workflows/` empty — none created/imported |
| B4.3 `/automation` page → n8n status | 🟡 | `app/automation/page.tsx` exists; n8n status wiring unverified |
| B5.1 OmniRoute MODULE_NOT_FOUND fix | ⛔ | OOM-blocked |
| B5.2 OmniRoute :20128 gateway | ⛔ | same |
| B5.3 OmniRoute as primary WebUI provider | ⛔ | same |
| B5.4 OmniRoute → n8n model-router | ⛔ | same |

### P-C — Agent OS

| Component | Status |
| --- | --- |
| Model Registry | 🟡 `platform/backend/model-zoo/registry.ts` + `model-zoo.yaml` |
| Agent Registry | 🟡 `/hermes/teams` YAML-backed (cbacb518); no unified agent registry API |
| Task Router | 🔴 not built |
| Policy Engine | 🔴 not built |
| Lifecycle Manager | 🟡 engine-supervisor covers docker engines only |
| Observability | 🟡 Prometheus/Grafana up; per-agent traces not wired |
| API endpoints (`/api/agent-os/*`) | 🔴 none exist |
| `/agent-os` UI page | 🔴 `app/agent-os/` does not exist |

### P-D — Eight platform skills

| Item | Status |
| --- | --- |
| D1 SKILL.md per skill | ✅ 8 files under `brain-stack/skills/ai-engineering/` |
| D2 CATALOG + skill-registry registration | 🟡 CATALOG partial (3 refs); registry sync unverified |
| D3 Skills tab in `/brain-stack` | 🟡 tab exists, fetches `/api/brain-stack/skills`; CRUD unverified |
| D4 icon/color per skill | 🔴 not done |

### P-E — M1–M10

| # | Item | Status |
| --- | --- | --- |
| M1 | Full design + `/settings` page | 🟡 page exists; full audit pending |
| M2 | Brand/logo final | ✅ logo deployed; SVG master still old cube — PNG official |
| M3 | `/about` + rights/footer | 🟡 page exists; credits.json footer wiring unverified |
| M4 | Modified Hermes fully linked | 🔴 depends on Hermes deployment |
| M5 | Docker Grafana/Prometheus | ✅ containers up :3001/:9090 |
| M6 | OmniRoute :20128 | ⛔ OOM-blocked |
| M7 | Obsidian/AirLLM/Ollama install | 🟡 Ollama ✅; Obsidian detect-only; AirLLM missing |
| M8 | Brain-Stack panel + visual maps | 🟡 page exists; visual maps per section missing |
| M9 | Customers/teams portal fields | 🟡 page exists; scheduled tasks/per-client config missing |
| M10 | Models portal + Agent OS routing | 🟡 page exists read-only; routing/policy missing |

### P-F — Reports & close-out

| Item | Status |
| --- | --- |
| ULTRA_AI_TODO.md / status.md / RESUME.md update | 🟡 status.md current; RESUME pending P11 |
| plan-vs-reality.md | ✅ exists (needs final refresh) |
| heartbeat reports | 🟡 `docs/audit/heartbeat/` dir exists; cadence not enforced |
| per-phase commits + push | ✅ all phase commits pushed to `Release/Dev` |

---

## C. Crew prompt v3.1 — authoritative P0–P11

| Phase | Scope | Status | Remaining work |
| --- | --- | --- | --- |
| P0 Sync/probe/intake | env probe, decision cards Q1–Q16, branch | ✅ | — |
| P1 Git/drift/skills audit | git-audit.csv, defect IDs, last-green | ✅ | sampled-commit worktree checks not fully evidenced |
| P2 Idea recovery/reconciliation | traceability CSV, conflict register, plan-crosswalk, plan-vs-reality | ✅ | read-backlog P0-07b (84 docs→facts) ongoing/low priority |
| P3 Full verification | clean worktree, type-check/lint/test/build, diagrams, docker, HTTP sweep, guards | ✅ | Playwright/browser sweep HTTP-level only; prod build noted |
| P4 Project memory | `brain-stack/memory/project/` 13 artifacts | 🟡 | ~7 artifacts missing (architecture, components, conflicts, timeline, runbooks/, api-catalogue, integration-map, glossary, idea-index, project.graph.json) |
| P5 OSS research | rubric-scored candidate table | ✅ | `oss-candidates.md`; web3ui/kiri/ArtCraft flagged unidentified |
| P6 Agent teams (HIGH) | AT-01…AT-09 | 🟡 | **Done:** team YAMLs+rosters, loader svc+tests, `/hermes/teams` wiring. **Missing:** AT-01 spike (OpenClaw↔Hermes both directions), AT-04 Hermes profiles, AT-05 OpenClaw agent configs, AT-06 six n8n workflows + exports, AT-07 Teams control-panel page, AT-08 per-team guardrails, AT-09 dry-run evidence |
| P7 Integrations | capability matrix, EngineFacade writes+audit, upstream watcher, per-app items, DCS, API catalogue | 🟡 | Engine lifecycle RPC proven; capability matrix/OpenAPI/contracts/port-registry clash audit not produced; DCS README/LICENSE pending; Obsidian/AirLLM pending |
| P8 Agent OS/Model Zoo/skills | 8.1 families, 8.3 registry+router, 8.4 panel, 8.5 n8n steps A–F, 8.6 eight skills, 8.7 MVP modules | 🟡 | model-zoo registry exists; `agent-os` service + `/agent-os` APIs + panel missing; `n8n-nodes-ultra-ai` package skeleton exists (step B partial); steps A/C–F not done; 8 SKILL.md exist (path deviation); MVP module tests unverified |
| P9 Design | logo set, page audit/redesign, settings, about/footer | 🟡 | logo ✅; settings/about exist; **page redesign sweep + measurable acceptance (contrast ≥4.5:1, RTL, 100% inventory) not done** |
| P10 Fix/consolidate/licence | defect fixes, Apache-2.0 licence pass, lockfile, root cleanup, banner idempotence | 🟡 | C-024/025/026/027 fixed; LICENSE exists; package.json licence normalization + NOTICE + lockfile regen + copy.txt/moves.tsv cleanup unverified |
| P11 Reporting/close-out | FINAL_REPORT, plan-vs-reality final, pending-approvals, RESUME | 🟡 | most audit docs exist; FINAL_REPORT.md + RESUME.md not written; awaiting owner-blocked items |

## D. Crew prompt v3.0 (superseded)

| Phase | Maps to | Status |
| --- | --- | --- |
| E-P0 sync/probe | C-P0 | ✅ |
| E-P1 git audit | C-P1 | ✅ |
| E-P2 idea recovery | C-P2 | ✅ |
| E-P3 verification | C-P3 | ✅ |
| E-P4 memory | C-P4 | 🟡 |
| E-P5 OSS research | C-P5 | ✅ |
| E-P6 Design | C-P9 | 🟡 |
| E-P7 Integrations | C-P7 | 🟡 |
| E-P8 Fix/consolidate | C-P10 | 🟡 |
| E-P9 Reporting | C-P11 | 🟡 |

---

## E. Owner requirements traceability (Section 4)

| ID | Requirement | Status | Note |
| --- | --- | --- | --- |
| T-01 | Review all modifications vs previous plan | ✅ | traceability matrix 0 unclassified; conflict register |
| T-02 | Verify project works; diagrams; memory; git commits | ✅ | verification-report + git-audit + memory (P4 partial) |
| T-03 | OSS research, build internally | ✅ | oss-candidates.md; internal-first honoured |
| T-04 | Brain-Stack memory + platform-link APIs ready | 🟡 | memory partial; api-catalogue/OpenAPI/contract tests missing |
| T-05 | Ultra-Zone-style logo, own identity | ✅ | logo deployed (PNG official; SVG trace pending) |
| T-06 | Full dashboard design via design skills | 🟡 | sweep incomplete |
| T-07 | Hermes/Obsidian/OmniRoute/n8n as separate updatable apps, API-controlled | 🟡 | OpenClaw✅ n8n✅ ollama✅; Hermes🔴 OmniRoute⛔ Obsidian🟡; control proven for docker engines |
| T-08 | Open WebUI as new dashboard | 🟡 | embedded via `/chat`+`/webui`; not the full shell (pages remain Next.js) |
| T-09 | Multi-agent version with per-phase tasks | ✅ | this document set + crew structure |
| T-10 | Work distribution, 8h unattended | ✅ | executed across sessions |
| T-11 | Check changes to earlier plan | ✅ | plan-crosswalk.md + plan-diff |
| T-12 | "Disappeared" diagrams/ideas reviewed | ✅ | idea-traceability.csv; LOST rows have recovery tasks |
| T-13 | Hermes=agent, OpenClaw=backend, no radical changes | 🟡 | pinned clones preserved (empty-diff rule holds); Hermes not deployed; AT-01 spike pending |
| T-14 | Five teams: Dot/Muse/GrokBot/SkillTree/AnyModelBot | 🟡 | YAMLs+rosters+API done; Hermes profiles/OpenClaw wiring/panel missing |
| T-15 | Teams also built as n8n automations | 🔴 | zero workflows created |
| T-16 | Eight model families per need | 🟡 | registry partial; router/tests missing |
| T-17 | Model Zoo in control panel, editable | 🔴 | `/models` read-only; no edit/route/policy |
| T-18 | Link models with n8n advanced steps | 🔴 | step B skeleton only |
| T-19 | Eight skills: RAG/Agents/LLMOps/Evals/Fine-tuning/Guardrails/AI-Agent/Agentic-AI | 🟡 | files exist; registry/panel/MVP-module verification pending |
| T-20 | Complete final prompt | ✅ | PROMPT.md v3.1 |
| N1 | Dark grey + orange everywhere | 🟡 | theme tokens exist; hard-coded colour grep not run |
| N2 | copy.txt Kombai-style banner + apply-copyright.mjs | 🟡 | files exist; format update unverified |
| N3 | Redesign remaining pages | 🟡 | same as T-06 |
| N4 | External-app control via API (HIGH) | 🟡 | engine start/stop proven; full capability matrix missing |
| N5 | All diagrams/phases in memory; explain plan-vs-reality gap | 🟡 | plan-vs-reality.md exists; memory artifacts incomplete |
| N6 | Keep auditing/redesigning pages | 🟡 | ongoing |
| U1 | Complete redesign + Settings page + external apps backend-only + WebUI chat | 🟡 | settings✅ chat✅; redesign sweep pending |
| U2–U3 | Brand/logo + credits page/footer | 🟡 | logo✅; `/about`+`/rights` exist; footer credits wiring unverified |
| U4 | Hermes modified & fully integrated | 🔴 | not deployed |
| U5 | Docker → Grafana/Prometheus up | ✅ | :3001/:9090/:9093 live |
| U6 | OmniRoute :20128 working | ⛔ | OOM |
| U7 | Install Obsidian/AirLLM/Ollama system-level | 🟡 | Ollama✅; others pending |
| U8 | Brain-Stack panel visual per part | 🟡 | page exists; visual maps missing |
| U9 | Clients/teams portal: customisation, model, scheduled tasks, notes, settings | 🟡 | page exists; fields missing |
| U10 | Models control portal | 🟡 | read-only; routing/policy missing |
| U11 | DCS complete, controls whole system backend | 🟡 | exists; README/LICENSE/tests pending |

---

## F. Waiting queue — owner/external blocked (`docs/audit/waiting-queue.md`)

| Item | Blocker | Unblocks |
| --- | --- | --- |
| C-016 Docker→WSL integration | Owner: Docker Desktop → WSL Integration → Ubuntu | compose stack inside WSL, stable docker CLI |
| WSL memory (.wslconfig 12GB) | Owner approval + `wsl --shutdown` | OmniRoute/Hermes builds, turbo concurrency headroom, stops 0x8007274c wedges |
| C-002 OmniRoute MODULE_NOT_FOUND | above | B5.x, P2.7, U6, M6 |
| Hermes deployment (:9119) | needs runtime decision/resources | P2.4, B2.x, AT-01/04, T-13/14, U4, M4 |
| C-012 T2 legal sign-off | Owner decision (PA-05) | P6 legal closure |
| C-013 Ultra-Core credentials | Owner URL+creds | ultra-core-bridge activation |
| Kimi K2/K3 | ~1 TB model — Moonshot API key required | P3.3, model-zoo cloud tier |
| AirLLM install | system-level install consent | P2.9, U7 |
| ArtCraft/Craft-Anything, web3ui, kiri | unidentified sources — spec forbids building until identified | P4.2, P5 research closure |

## G. Recommended next phase (planning view)

1. **P6-agent-teams completion (AT-01…AT-09)** — highest owner-priority item; declarative layer done, activation layer is the gap. Sub-steps: Hermes deployment decision → AT-01 spike → generate profiles/workflows from YAMLs → n8n imports → Teams panel page → guardrails → dry-run evidence.
2. **Functional dashboard build** — services start/stop UI (RPC proven), skills CRUD, models page wiring — converts read-only pages into the "real control surface" the owner asked for.
3. **P4 memory completion** — remaining ~7 artifacts in `brain-stack/memory/project/`.
4. **P7 capability matrix + API catalogue** — documentation-heavy, unblocks T-04/U11.
5. **Owner decisions batch** — WSL memory, Docker toggle, Hermes runtime, Kimi API key, T2 legal, Ultra-Core creds.
