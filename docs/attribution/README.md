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

# Commit Attribution — Ultra-AI

Every commit authored by the primary maintainer carries a fixed attribution
footer. This file explains how it works and how to install/bypass it.

## Identities

See `IDENTITIES.md` for the GitHub API lookup table (login, numeric ID, type,
noreply email, date checked). All four accounts are `type: User`, so all get
`Co-authored-by` trailers; org/team pages get non-attributing credit trailers.

- **Author/committer**: `Fadhel-SH <172836087+Fadhel-SH@users.noreply.github.com>`
- **Co-authors** (in order): UltraCube-AI (AI agent), Ultra-Zone (dev team),
  ucubetech (company)
- **Credits**: `Organization: Ultra Cube <https://github.com/orgs/Ultra-Cube>`
  and `Team: Ultra Zone <https://github.com/orgs/Ultra-Cube/teams/ultra-zone>`

## How it works (three enforcement layers)

1. **`prepare-commit-msg` hook** (`.githooks/`): appends the trailers via
   `git interpret-trailers --if-exists addIfDifferent --if-missing add` —
   idempotent, never duplicates, works for `-m`, `-F`, editor, `--amend`,
   cherry-pick, rebase. Skips merge/squash message generation. Only applies
   when `GIT_AUTHOR_IDENT` email == primary author email, so third-party
   contributors are never auto-credited.
2. **`commit-msg` hook**: runs `scripts/check_commit_attribution.py` to verify
   required trailers exist and are well-formed for primary-author commits.
3. **CI** (`.github/workflows/commit-attribution.yml`): on every PR, checks
   each primary-author commit's message; fails with a fix hint.

## Install

```bash
bash scripts/install-git-identity.sh
```

Sets `core.hooksPath=.githooks`, canonical `user.name`/`user.email`, and
`commit.template=.gitmessage`. Resolved identity data is cached in
`docs/attribution/IDENTITIES.md` so hooks work offline.

## `ai_coauthor` policy

`.github/commit-identities.yml` sets `ai_coauthor: always` — the maintainer's
current choice. The hook also supports `when-used` (only when the commit was
actually produced with AI assistance). Note: listing an AI co-author on commits
written entirely by a human is a **policy choice, not a factual claim**.

## Signing & honesty

- If you sign commits (GPG/SSH), keep signing with **your own** key. Never
  forge or imitate another identity's signature.
- Never commit _as_ UltraCube-AI unless that account's own credentials/keys
  are configured by the maintainer.
- Cloud/hosted coding agents (e.g. GitHub Copilot Workspace, Devin cloud)
  author commits as themselves; we cannot control their trailers. Document
  this limitation rather than pretending enforcement is absolute.

## Legitimate bypass

`git commit --no-verify` skips local hooks; CI still re-checks on PR. Use it
only for emergency fixes, then fix the trailers before merge.

## History rewrite (Phase H) — NOT done

Rewriting 336+ historical commits changes every SHA, breaks tags/releases,
forks, open PRs, and commit signatures. Per policy this requires **explicit
written owner approval**; a dry-run report (commit counts, affected tags,
rollback via `git bundle`) must be produced and approved first. Default:
new commits only.
