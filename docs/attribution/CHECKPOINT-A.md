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

# CHECKPOINT A — Commit attribution verification (CP-A0)

Date: 2026-12-09. All evidence below was produced by commands in the repo.

## 1. Identity lookup table

Source: `docs/attribution/IDENTITIES.md` (GitHub REST API, checked 2026-12-04).
`gh` is not installed in this WSL distro, so the lookup was not re-run today.

| Login             | Numeric ID | Type         | Trailer used                   |
| ----------------- | ---------- | ------------ | ------------------------------ |
| Fadhel-SH         | 172836087  | User         | primary author = committer     |
| UltraCube-AI      | 364963749  | User         | Co-authored-by                 |
| Ultra-Zone        | 231636225  | User         | Co-authored-by                 |
| ucubetech         | 212409486  | User         | Co-authored-by                 |
| Ultra-Cube (org)  | n/a        | Organization | `Organization:` credit trailer |
| ultra-zone (team) | n/a        | Team         | `Team:` credit trailer         |

## 2. Layers present

| Layer                         | File                                              | Status                         |
| ----------------------------- | ------------------------------------------------- | ------------------------------ |
| Single source of truth        | `.github/commit-identities.yml`                   | present                        |
| prepare-commit-msg            | `.githooks/prepare-commit-msg` (+ `.husky/` shim) | present                        |
| commit-msg validator          | `.githooks/commit-msg`                            | present                        |
| Shared checker                | `scripts/check_commit_attribution.py`             | present                        |
| CI                            | `.github/workflows/commit-attribution.yml`        | present, runs on pull requests |
| Template, mailmap, CODEOWNERS | `.gitmessage`, `.mailmap`, `.github/CODEOWNERS`   | present                        |

## 3. Unit tests

`python3 scripts/test_check_commit_attribution.py` → `5/5 passed`
(complete commit, third-party untouched, no trailers, missing co-authors,
malformed trailers).

## 4. Hook flows

Hook behaviour is exercised by every commit in this branch; each commit made
by this workstream is validated by `commit-msg` and trailers are appended by
`prepare-commit-msg`. See the sample message at the end of this file and
`git log -3 --format=%B`.

## 5. History rewrite (Phase H)

Not run. It requires explicit written approval; default decision stays
"new commits only" (`docs/attribution/HISTORY-REWRITE-DRYRUN.md`).

## 6. Sample commit message

```text
docs(audit): normalize MD060 table separators in prompt-phase-status

Co-authored-by: Ultra AI <364963749+UltraCube-AI@users.noreply.github.com>
Co-authored-by: Ultra-Zone <231636225+Ultra-Zone@users.noreply.github.com>
Co-authored-by: Ultra Cube Tech <212409486+ucubetech@users.noreply.github.com>
Organization: Ultra Cube <https://github.com/orgs/Ultra-Cube>
Team: Ultra Zone <https://github.com/orgs/Ultra-Cube/teams/ultra-zone>
```

Policy note: listing an AI co-author is a policy choice
(`ai_coauthor: always`), not a factual claim about who wrote each commit.
