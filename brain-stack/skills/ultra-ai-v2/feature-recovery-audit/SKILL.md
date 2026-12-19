---
name: feature-recovery-audit
description: Find forgotten or lost features by diffing PROMPT.md and docs/audit/idea-traceability.csv against the repo, classify each as LOST or PARTIAL, and create recovery tasks with evidence.
platforms: [hermes, claude-code, generic]
version: 0.1.0
---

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

## When to use

After a large refactor, branch merge, history rewrite, or when someone says "we had X" and cannot find it. Also before a release or phase gate.

## Inputs

- `PROMPT.md` (requirements source)
- `docs/audit/idea-traceability.csv` (columns: `idea_id,source,description,target_phase,status,evidence`; statuses seen: DONE, PARTIAL)
- `docs/audit/` reports, `git log`, the working tree

## Status definitions

| Status      | Test                                                                                |
| ----------- | ----------------------------------------------------------------------------------- |
| DONE        | Code/config exists, is reachable, and evidence (test, probe, doc) is present        |
| PARTIAL     | Some of the described behaviour exists; list what is missing                        |
| LOST        | Was present earlier (commit, doc, or CSV says DONE) but is absent from the tree now |
| NEVER-BUILT | Requested, no trace in history; this is a gap, not a loss                           |

## Procedure

1. **Extract the idea list.** Read `PROMPT.md`; list each requirement as one line with a stable id. Load the CSV; map ids. Any PROMPT item missing from the CSV is a traceability gap: add it as a new row candidate.
2. **Check each idea against the tree.** Search by keyword and expected path: `git ls-files | grep -i <term>`, `grep -ril <term> platform brain-stack control scripts docs`. Run in WSL (`wsl -d Ubuntu -- bash ...`). Open the file; do not rely on a filename match.
3. **Check history for losses.** For anything not found: `git log --all --oneline -S'<term>' -- .` and `git log --all --diff-filter=D --name-only --oneline | grep -i <term>`. Also check `backup/pre-attribution-20261204` and the other branches. If found in history, record commit SHA and file path; the idea is LOST (recoverable).
4. **Check generated artifacts.** Items produced by `node scripts/gen-team-artifacts.mjs` or similar generators may be missing only because the generator was not run; re-run with `--check` before declaring a loss.
5. **Verify behaviour for PARTIAL.** Compare the description sentence by sentence; list the missing sub-behaviours.
6. **Classify and record.** Write `docs/audit/feature-recovery-<YYYY-MM-DD>.md` with a table: `idea_id | classification | evidence (path or SHA) | missing parts | recovery action | size S/M/L | priority`.
7. **Create recovery tasks.** One task per LOST/PARTIAL item: restore from SHA (`git show <sha>:<path>` or cherry-pick), or re-implement with acceptance criteria copied from the idea text. Link to the idea id. NEVER-BUILT items go to the backlog, not the recovery list.
8. **Update traceability.** Propose CSV status changes (do not silently flip DONE to LOST; show the diff and ask). Keep `evidence` pointing to the new report.
9. **Re-check licence/security** for anything restored from external sources via `third-party-project-integration`.

## Checklist

- [ ] Every PROMPT.md item has an id and a CSV row
- [ ] Each item searched in tree, history, backups, and generators
- [ ] Classification has evidence (path or SHA), not impression
- [ ] PARTIAL entries list exactly what is missing
- [ ] Recovery tasks have acceptance criteria and priority
- [ ] Report saved in `docs/audit/`
- [ ] CSV changes proposed, not applied silently

## Do not

- Restore deleted files wholesale with `git reset --hard` or force push.
- Mark DONE without a probe, test, or doc link.
- Treat a deliberate removal (see `docs/audit/decisions-*.md`, rejected projects) as LOST; classify as DROPPED-BY-DECISION and cite the decision.
