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

# CI/CD Pipeline failure audit

## Failing runs (workflow `.github/workflows/ci.yml`, public API)

| Run id                                                                                    | Branch / event                    | Result  | Failed step                                                                          |
| ----------------------------------------------------------------------------------------- | --------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| 47538381893                                                                               | master push (c8b56e5, 2026-12-05) | failure | `Setup Node.js` in Lint, Type Check, Test Suite, Build Check (Security Audit passed) |
| 42416973084                                                                               | master push (1aa16b6, 2026-11-07) | failure | `Setup Node.js` in the same four jobs                                                |
| 47538389712, 47538389003, 45950184506, 45115363478, 42642554476, 42503048264, 42276242322 | pull_request                      | failure | Not inspected: API rate limit hit (60/h unauthenticated). Same pattern assumed.      |
| 42416970790, 41329854464, 31328100819 and older master pushes                             | master push                       | failure | Not inspected (rate limit).                                                          |

Runs 47538381893 and 42416973084 are the only ones whose jobs were read. The step is `Setup Node.js`, which fails before `npm ci` runs.
Job logs need auth, so the exact message is inferred, not read.

## Root cause

`package-lock.json` is listed in `.gitignore` (line 145) and is not tracked (`git ls-files` and `git ls-tree HEAD` both return nothing).
Every job uses `actions/setup-node@v4` with `cache: 'npm'`, which errors when no lock file exists in the checkout.
`npm ci` would fail next for the same reason.
Node 20 in the workflow is fine (`engines: >=20`), and the postinstall `db:generate` is not the first failure.

## Fix

1. Done in `ci.yml`: added `Release/Dev` to the `push` and `pull_request` branches. The workflow never ran on that branch, so it had no status there.
2. **Not done, needs your approval** (outside the allowed file list): remove the `package-lock.json` line from `.gitignore` and commit the existing lock file (generated with Node 24 / current npm; regenerate with Node 20 if `npm ci` on Node 20 complains). Until then every job still fails at `Setup Node.js`.
   I did not work around it with `npm install` or by dropping `cache`, since that would make installs non-reproducible.

## Local evidence (WSL, Node v24.16.0, `/home/pc/bin/ci-check.sh`)

- `git ls-files --error-unmatch package-lock.json` → not known to git. `git check-ignore -v` → `.gitignore:145`.
- `npx prettier --check package.json` passes.
- `npm ci --dry-run` is not supported by npm, so install was not reproduced. Full lint, type-check, test and build were not run (turbo and monorepo builds are barred locally).
- After the lock file is tracked, remaining jobs may still reveal real lint, type, test or build failures. These were hidden because nothing got past Node setup.
- The `test` job also depends on a Postgres service and `codecov-action@v3` without a token. Neither was checked.

## commit-attribution.yml

No runs of it appear in the Actions API (only `CI/CD Pipeline` and `release-publish` runs exist). It is `pull_request`-triggered, and the listed PR runs are only for `CI/CD Pipeline`. It is not known to have run. Its script `scripts/check_commit_attribution.py` has a test file (`scripts/test_check_commit_attribution.py`), not executed here.

## Update: `npm ci` failure on Node 20 (run 50433662096)

**Reproduction** (`git archive HEAD | docker run -m 6g node:20 ... npm ci`, Node v20.20.2 / npm 10.8.2): exit 1.
The lockfile resolves fine. The failure is a native build in a dependency's install script:
`isolated-vm@6.2.0` runs `node-gyp rebuild`, and the compile fails with
`'SourceLocation' in namespace 'v8' does not name a type` (`src/isolate/platform_delegate.h:15`).
Node 20's V8 does not have that API.

**Root cause.** `isolated-vm@6.2.0` declares `engines.node >=22.0.0`. It is a dev-only transitive
dependency (`@n8n/expression-runtime` -> `isolated-vm`, `package-lock.json` ~L2456 and L11502).
It is the only non-optional package in the lockfile that needs Node >= 21. CI pinned `node-version: '20'`
in all 5 jobs. Root `engines` (`>=20`) did not reflect this, so the problem was not visible up front.

**Fix.** `.github/workflows/ci.yml`: `node-version: '20'` -> `'24'` in all 5 jobs. Node 24 matches
local development (AGENTS.md). The lockfile and `postinstall` (prisma generate) needed no change.

**Verification** (`node:24`, npm 11.21.3, `-m 6g`):

- `npm ci`: exit 0 (1488 packages added, about 4 min). The postinstall ran and `node_modules/.prisma/client` exists.
  Only warnings were `install-scripts` notices and `npm audit` counts (104 vulnerabilities, not a CI gate in these jobs).
- `npm run type-check`: exit 0 (45/45 tasks).

**Next failures after install** (not fixed, outside the allowed file scope):

1. `npm run lint`: exit 1. One error: `platform/services/engine-supervisor/src/manifests.ts:162:11`
   `prettier/prettier` (label string line too long; needs `eslint --fix` / prettier). Turbo stopped at this
   task, so other workspaces were not all checked; re-run after fixing.
2. `npm run format:check`: exit 1, 671 files reported (many under `wsl-ai-stack/`, docs, JSON). Fixing needs a
   repo-wide `prettier --write` or a narrower `.prettierignore`; this is a policy decision.
3. `test:coverage`, `build` and `npm audit --production` jobs were not run in this pass.

No commit was made.
