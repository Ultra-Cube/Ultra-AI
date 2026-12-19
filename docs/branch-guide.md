<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██║      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██║         ██║    ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██║    ██╔══██║ ██╔══██║                           ║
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

# Branch Guide — Ultra-AI

**Last updated**: 2026-12 (CP-T round) · **Status**: living document

This guide records which branches exist, what each is for, and which
branches **should** exist for the parallel workstreams described in
`docs/audit/prompt-phase-status.md` and `PROMPT.md`.

---

## 1. Branches that exist today

| Branch                            | Remote                          | Role                                                            | Notes                                        |
| --------------------------------- | ------------------------------- | --------------------------------------------------------------- | -------------------------------------------- |
| `Release/Dev`                     | `origin/Release/Dev`            | **Active development trunk** — all CP-\* audit rounds land here | Current working branch; pushed every round   |
| `main`                            | `origin/main`                   | Stable line                                                     | Lagging; sync strategy TBD at release time   |
| `master`                          | `origin/master` (HEAD)          | Legacy default                                                  | `origin/HEAD` still points here — historical |
| `release/planning-study`          | `origin/release/planning-study` | Frozen planning snapshot                                        | Do not build on it                           |
| `backup/pre-attribution-20261204` | `origin/backup/...`             | Pre-attribution-rewrite backup                                  | Permanent, read-only                         |
| `https-master`                    | local only                      | Mirror of an https remote fetch                                 | Scratch, can be deleted                      |

**Rule of thumb today:** everything goes to `Release/Dev`. `master`/`main`
are only touched at formal release or history-rewrite milestones.

### Current branches (2026-12)

Full audit: [`docs/audit/branch-audit-2026-12.md`](audit/branch-audit-2026-12.md).

| Branch                            | State vs `Release/Dev`               | Action                                  |
| --------------------------------- | ------------------------------------ | --------------------------------------- |
| `Release/Dev`                     | trunk, tip `980004e4` (v0.4.0)       | Keep                                    |
| `master`                          | fully merged, 297 commits behind     | Keep; fast-forward to `Release/Dev`     |
| `main`                            | 85 behind, diverged from `master`    | Keep; align after promoting (see audit) |
| `release/planning-study`          | fully merged, frozen                 | Archive as tag, then delete             |
| `backup/pre-attribution-20261204` | 345 unique pre-rewrite commits       | Keep, read-only                         |
| `refs/remotes/https-master`       | stale local ref, not under `origin/` | Delete                                  |

No feature branches exist; no branch needs merging into `Release/Dev`.

---

## 2. Branches we need (proposed)

The master plan runs long-lived parallel workstreams. When two streams
touch the same files (e.g. `platform/frontend`), work on **feature
branches** cut from `Release/Dev`, merged back via PR or fast-forward.

| Proposed branch                  | Workstream                                                                          | Scope                                                                               | Merge target  |
| -------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------- |
| `feat/brain-stack-routing`       | W — skill classifier, model-strength routing, complexity evaluator, `environments/` | `brain-stack/`, core-api routing endpoints, new skills                              | `Release/Dev` |
| `feat/openwebui-shell`           | V — Open WebUI as primary shell                                                     | `control/config/docker/open-webui/`, `scripts/openwebui-setup.sh`, embed-mode pages | `Release/Dev` |
| `feat/agent-teams`               | C — AT-02…AT-09 agent teams completion                                              | `control/config/hermes/`, `control/config/openclaw/`, n8n workflows, `/hermes` UI   | `Release/Dev` |
| `feat/model-zoo`                 | F — model families + zoo editing + skills registry                                  | model catalog, `/models` page, skills CRUD UI                                       | `Release/Dev` |
| `feat/agentverse-hosting`        | X/G — AgentVerse-OS hosting evaluation                                              | docs only until a dedicated Ubuntu host exists                                      | `Release/Dev` |
| `docs/audit-rounds` _(optional)_ | U/Y — status docs, index, branch guide                                              | `docs/` only — safe to keep on trunk instead                                        | `Release/Dev` |

### Naming convention

```
<type>/<kebab-case-topic>
type ∈ feat | fix | docs | chore | audit | exp
```

- Prefix commits with the phase code: `feat(CP-W): ...`, `docs(CP-U): ...`
- One workstream per branch; keep branches short-lived (< 1 audit round
  unless the stream is explicitly multi-round)
- Never commit directly to `master`/`main` except release merges

---

## 3. When to create a branch vs. commit to trunk

| Situation                                                          | Action                                                                         |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Docs-only change (`docs/**`, skills, memory)                       | Commit straight to `Release/Dev`                                               |
| Single-file fix, low blast radius                                  | Commit straight to `Release/Dev`                                               |
| Multi-file feature touching `platform/` or `control/`              | Feature branch + merge                                                         |
| Two workstreams editing the same package concurrently              | **Must** branch — prevents dirty-tree collisions like the CP-T 24-file backlog |
| Experiment that may be abandoned (e.g. AgentVerse install attempt) | `exp/` branch or keep it docs-only                                             |

---

## 4. Housekeeping rules

1. `git status` must be clean at the end of every work session — the CP-T
   backlog (24 dirty paths) happened because rounds ended uncommitted.
2. Delete merged feature branches after merge (`git branch -d`).
3. `backup/*` and `release/planning-study` are frozen — never rebase them.
4. All git commands run inside WSL (`wsl -e bash -lc ...`) — Windows git
   over `\\wsl$` strips exec bits and breaks `control/*` symlinks.
5. Push `Release/Dev` at the end of every round (phase Y close-out).
