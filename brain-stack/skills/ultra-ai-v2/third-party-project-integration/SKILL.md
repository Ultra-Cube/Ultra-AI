---
name: third-party-project-integration
description: Evaluate an external repo and decide adopt, connect-only, or reject. Covers licence gate, source verification, sandbox clone, launcher, port allocation, health probe, adapter, and audit evidence.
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

A user or doc names an external project (GitHub repo, npm/pip package, SaaS, "tool X") to bring into Ultra-AI. Do not use for plain dependency bumps.

## Decisions (pick exactly one)

| Decision      | Meaning                                                                        | Repo precedent                                                                                                         |
| ------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| ADOPT         | Licence allows it; code is vendored/forked and maintained                      | skills merged from `external/github-forks/`                                                                            |
| CONNECT-ONLY  | Runs as a separate process; Ultra-AI talks to it over HTTP/CLI; no code copied | Agent Mirror (`control/config/agent-mirror/ultra-ai-launcher.js`, port 3008, `docs/audit/agent-mirror-integration.md`) |
| REJECT        | Licence incompatible or risk too high                                          | Synaptic (licence, see `docs/audit/oss-candidates.md`)                                                                 |
| BUILD NOTHING | Project cannot be identified or verified                                       | Amnis (unidentified, see `docs/audit/brain-stack-viz-projects.md`)                                                     |

## Procedure

1. **Identify the true source.** Resolve the canonical repo (org, URL, default branch, latest tag). Check name collisions, forks, and typosquats. If two or more candidates match or none match, stop: decision is BUILD NOTHING; record the candidates and ask the user.
2. **Licence gate (blocking).** Read `LICENSE` at the pinned commit, not the README badge. Also read licences of key dependencies.
   - Allowed to ADOPT: MIT, Apache-2.0, BSD-2/3, ISC, MPL-2.0 (file-level copyleft noted).
   - CONNECT-ONLY only: GPL/AGPL/SSPL/BSL/Elastic/"source-available", or custom terms. Never copy code or link in-process.
   - REJECT: no licence, non-commercial, field-of-use restrictions, or unclear terms that conflict with Ultra-AI being proprietary.
   - If the licence is ambiguous, REJECT and record why. Do not guess.
3. **Sandbox clone.** `git clone --depth 1 <url> external/github-forks/<name>` (the directory is gitignored). Record the commit SHA. Never run installs or build scripts from the clone outside the sandbox without reading `package.json` scripts / `setup.py` / `Makefile` first.
4. **Security skim.** Grep for network calls to unknown hosts, `curl | sh`, postinstall hooks, obfuscated blobs, hard-coded keys. Run `npm audit` / `pip-audit` if applicable. Any hit blocks until triaged and noted.
5. **Allocate a port.** Read `scripts/port-matrix.sh`. Pick a free port not in its `PORTS` map (used now: 3000, 3001, 3008, 4000, 4100, 5678, 8080, 9090, 9093, 9119, 11434, 18789, 19477, 20128). Add the new `[port]=name` entry to the map in the same change that adds the launcher. Bind to `127.0.0.1` only.
6. **Launcher.** Create `control/config/<name>/` containing a launcher (`<name>-launcher.js` or `.sh`) that: reads the port from env with the allocated default, starts the process from `external/github-forks/<name>`, writes logs to a path under `/tmp` or the repo log dir, and exits non-zero on failure. No secrets in the file; use env vars.
7. **Health probe.** Define one probe (HTTP `GET /health` or TCP connect). Confirm `bash scripts/port-matrix.sh` shows the new port `up` after start and `down` after stop. Add the service to `scripts/dev-stack.sh` only if it must start with the stack.
8. **Adapter.** For CONNECT-ONLY, write a thin adapter in `platform/services/` (TypeScript) that wraps the external API behind an Ultra-AI contract (see `contract-first-api`; use `multi-language-adapter` if the project is not TypeScript). Add timeout, retry limit, and a clear error when the service is down. Unit test the adapter with a mocked server.
9. **Evidence record.** Write `docs/audit/<name>-integration.md` with: decision, source URL, pinned SHA, licence + SPDX id, date, security skim result, port, launcher path, probe command and its output, adapter path, open risks. For REJECT / BUILD NOTHING, write the same file with the reason and the evidence that led to it.
10. **Register.** Add a row to `docs/audit/oss-candidates.md` if present and update `docs/audit/idea-traceability.csv` when the request came from a tracked idea.

## Checklist

- [ ] Canonical source verified, SHA pinned
- [ ] Licence read from the file at that SHA; decision consistent with the gate
- [ ] Clone only under `external/github-forks/` (gitignored, never committed)
- [ ] Security skim done and recorded
- [ ] Port added to `scripts/port-matrix.sh`, no collision, loopback only
- [ ] Launcher in `control/config/<name>/`, no secrets
- [ ] Probe passes up and down
- [ ] Adapter tested (CONNECT-ONLY/ADOPT)
- [ ] `docs/audit/<name>-integration.md` written

## Do not

- Copy GPL/AGPL/unknown-licence code into `platform/`.
- Trust a README claim for the licence.
- Invent an integration for an unidentified project.
- Commit anything from `external/`.
