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

# Branch Audit — 2026-12

Read-only audit. Run after `git fetch --prune origin`. Nothing was deleted, pushed, merged or rewritten.
Reference tips: `origin/Release/Dev` = `980004e4` (2026-12-19), `origin/master` = `c8b56e5f`, `origin/main` = `ffc4e5b8`.
`origin/HEAD` points to `master`. Working tree clean. Local `Release/Dev`, `main`, `master` are in sync with their `origin/*` counterparts (0/0).

"Ahead/behind" is written as ahead/behind of the branch relative to the reference. "Unique" = commits reachable from the branch but from none of Release/Dev, master, main.

## Table

| Branch                                                        | Last commit (date / author / subject)                                              | vs Release/Dev (ahead/behind) | vs master (ahead/behind) | vs main (ahead/behind) | Merged into Release/Dev  | Unique | Purpose (docs/branch-guide.md)                         | Recommendation                                                                                                                          |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------- | ------------------------ | ---------------------- | ------------------------ | ------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `origin/Release/Dev` (+ local)                                | 2026-12-19 / Fadhel-SH / docs(CP-Z11): record v0.4.0 GitHub release                | –                             | 297/0                    | 85/1                   | –                        | 0      | Active development trunk                               | **KEEP** (trunk; tag `v0.4.0` is on it)                                                                                                 |
| `origin/master` (+ local `master`)                            | 2026-11-08 / Fadhel-SH / docs: fix invalid mermaid diagram syntax                  | 0/297                         | –                        | 2/215                  | yes                      | 0      | Legacy default; `origin/HEAD` target                   | **KEEP**, promote Release/Dev into it (fast-forward possible)                                                                           |
| `origin/main` (+ local `main`)                                | 2026-11-27 / Fadhel-SH / merge: release/planning-study into main                   | 1/85                          | 215/2                    | –                      | no (1 merge commit only) | 0      | Stable line, lagging                                   | **KEEP**, then align with Release/Dev (see promotion path)                                                                              |
| `origin/release/planning-study`                               | 2026-11-28 / fadhel / G6: final audit gate report                                  | 0/74                          | 223/0                    | 11/1                   | yes                      | 0      | Frozen planning snapshot                               | **ARCHIVE AS TAG then delete** (tag `archive/planning-study-20261128`). Alternative: keep, since the guide marks it frozen              |
| `origin/backup/pre-attribution-20261204`                      | 2026-12-05 / Fadhel-SH / docs(attribution): Phase H history-rewrite dry-run report | 345/408                       | 345/111                  | 345/324                | no (pre-rewrite history) | 345    | Pre-attribution-rewrite backup, "permanent, read-only" | **KEEP** (only copy of pre-rewrite history). Optionally also tag it                                                                     |
| `refs/remotes/https-master` (local only, not under `origin/`) | 2026-11-08 / Fadhel-SH / docs: fix invalid mermaid diagram syntax                  | 111/408                       | 111/111                  | 111/324                | no (pre-rewrite SHAs)    | 111    | "Mirror of an https remote fetch, scratch"             | **DELETE** (local stale ref; its 111 commits are the pre-rewrite master, covered by the backup branch). Tag first if you want certainty |

Tags: `baseline/pre-planning-20261111`, `v0.2.0-planning`, `v0.3.0-planning`, `v0.4.0` (contained in Release/Dev).
Only one `backup/*` branch exists: `backup/pre-attribution-20261204`. No feature branches exist besides the above. The `gh` CLI is not installed in WSL, so open PRs through the web UI.

Note: the guide lists `https-master` as a local branch. It is actually a remote-tracking-style ref at `refs/remotes/https-master`, not in `refs/heads`.

## Findings

- No branch other than the backup and `https-master` has unique commits, so nothing needs merging into Release/Dev.
- `master` is an ancestor of Release/Dev. Release/Dev is 297 commits ahead and 0 behind, so promotion is a clean fast-forward.
- `main` is 85 commits behind Release/Dev (plus one merge commit not in Release/Dev, `ffc4e5b8`, which merged `release/planning-study`, itself already merged into Release/Dev). `main` and `master` have diverged (main +215, master +2). The 2 master-only commits are the mermaid fixes, already in Release/Dev.
- `origin/HEAD` still points to `master`, while the guide calls `main` the stable line. Pick one default.

## Promotion path (Release/Dev → master/main)

Both stable branches are far behind. Recommended order:

1. Open a PR `Release/Dev → master` (GitHub will show it as a fast-forwardable 297-commit PR). Merge with a merge commit (or fast-forward via CLI) so SHAs stay identical.
2. Reconcile `main`. Its only extra content is merge commit `ffc4e5b8`, whose content is in Release/Dev. Easiest: after step 1, make `main` equal `master` (needs force-with-lease, because main is not an ancestor). Tag the old main first. If force push is not wanted, merge `origin/main` into Release/Dev first (adds one merge commit), then fast-forward main.
3. Choose one default branch (`master` or `main`) in GitHub Settings → Branches, and retire the other or document it as a mirror.
4. Protect the stable branch (PR required, no force push) after the one-time sync.

## Commands for the owner (not executed)

Run in WSL: `cd /home/pc/ucube/project/Ultra-AI && export GIT_PAGER=cat`.

```bash
# 0. Safety tags first (cheap, reversible)
git tag archive/planning-study-20261128 origin/release/planning-study
git tag archive/main-20261127 origin/main
git tag archive/https-master-20261108 refs/remotes/https-master
git push origin archive/planning-study-20261128 archive/main-20261127 archive/https-master-20261108

# 1. Promote Release/Dev -> master (fast-forward; or open a PR in the web UI instead)
git fetch --prune origin
git merge-base --is-ancestor origin/master origin/Release/Dev && echo "ff OK"
git push origin origin/Release/Dev:refs/heads/master

# 2a. Align main without force: merge main into Release/Dev, then fast-forward main
git switch Release/Dev && git merge --no-ff origin/main -m "merge: sync main into Release/Dev"
git push origin Release/Dev
git push origin Release/Dev:refs/heads/main
# 2b. Or align main with force (after tagging archive/main-20261127)
# git push --force-with-lease=main:ffc4e5b8 origin origin/Release/Dev:refs/heads/main

# 3. Delete the archived planning branch (after tag is pushed)
git push origin --delete release/planning-study

# 4. Delete the stale local https-master ref
git update-ref -d refs/remotes/https-master

# 5. Refresh local branches
git switch Release/Dev
git branch -f master origin/master && git branch -f main origin/main   # only if neither is checked out
```

Keep `origin/backup/pre-attribution-20261204` untouched.

## Applied 2026-12-19 (owner-approved)

| Step                     | Result                                                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Archive tags pushed      | `archive/planning-study-20261128` (2a1b7a06), `archive/main-20261127` (ffc4e5b8), `archive/master-20261108` (c8b56e5f), `archive/https-master-20261108` (1aa16b62, pre-rewrite history) |
| `master`                 | fast-forwarded `c8b56e5f..a364c379` (no history lost)                                                                                                                                   |
| `main`                   | aligned to `Release/Dev` with `--force-with-lease` after archiving (its only extra commit was a merge already contained in `Release/Dev`)                                               |
| `release/planning-study` | deleted on origin (fully merged, archived)                                                                                                                                              |
| `https-master`           | stale local ref removed (archived as tag)                                                                                                                                               |
| Kept                     | `Release/Dev` (trunk), `master`, `main`, `backup/pre-attribution-20261204`, `gh-pages` (site)                                                                                           |

Remaining owner step: GitHub **Settings → General → Default branch** is `master`; it now has the same content as `Release/Dev`. Keep `master` as default (CI, releases and Pages run on it as well), or switch the default to `Release/Dev`. Branch protection for `master`/`Release/Dev` is recommended (Settings → Branches).
