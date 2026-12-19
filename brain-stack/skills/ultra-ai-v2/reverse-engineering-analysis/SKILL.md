---
name: reverse-engineering-analysis
description: Legally scoped, static-first analysis of unknown binaries, APIs, protocols, and web apps for interoperability and understanding. Produces a findings document. Refuses malware, DRM/licence circumvention, and unauthorized targets.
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

You must understand something you do not have docs for: a binary you own or are licensed to inspect, an open-source project with no docs, an undocumented API of a service you are authorized to use, a protocol needed for interoperability, a web app you operate.

## Scope gate (blocking, ask before step 1)

Confirm and write down in the findings doc under "Authorization":

- The target is one of: (a) owned by the user/Ultra Cube, (b) open source, (c) licensed with terms that permit analysis, (d) needed for interoperability where applicable law allows it, (e) a CTF/lab.
- Who authorized it, and the hosts/files in scope.
  If none applies or the user cannot say, stop.

## Refuse (stop and say why)

- Malware creation, weaponizing, or evasion of detection. (Analysing a sample defensively in an isolated VM is allowed only with the user's confirmation that it is their incident/lab.)
- Bypassing DRM, licence checks, activation, paywalls, anti-cheat, or copy protection; producing cracks or keygens.
- Probing third-party systems you are not authorized to test, credential stuffing, scraping behind auth you do not hold.
- Extracting or exposing other people's data or secrets.

## Procedure (static first, dynamic last)

1. **Setup.** Work in `/tmp/re/<target>/` or `docs/audit/re/<target>/`. Copy the sample; never modify the original. Record sha256 (`sha256sum`).
2. **Triage (binaries).** `file`, `strings -n 8 | head`, `readelf -h -d` / `objdump -p`, `ldd` (only on trusted files; use `readelf -d` for untrusted). Note arch, linkage, packer signs, embedded URLs, version strings, licence text.
3. **Disassembly.** Headless only: `r2 -q -c 'aaa; afl; iz' bin` (radare2) or Ghidra `analyzeHeadless <proj_dir> <proj> -import bin -postScript ListFunctions.java`. Map entry points, exported symbols, and the functions that touch network, files, or crypto. Do not execute the binary at this stage.
4. **Web app.** Read the shipped JS bundles and source maps first. Extract routes, fetch/XHR calls, auth flow, and config keys (names only; redact values).
5. **API inference.** From a HAR file (browser DevTools export, own session) list endpoints, methods, params, status codes, auth headers. Build an OpenAPI 3.1 draft in `contracts/<domain>/<name>.draft.yaml`; mark every inferred field `x-inferred: true`. Redact tokens/cookies from the HAR before saving it anywhere in the repo.
6. **Protocols.** Capture only on your own traffic. `mitmproxy` / `mitmdump -w flows` against your own client, or `tcpdump -w` on loopback/lab network. Note framing, versioning, handshake, error codes. Write message examples with values redacted.
7. **Dynamic (optional, last).** Only in an isolated sandbox (container or VM, no host mounts, no real credentials, network restricted to the in-scope hosts). Run with `strace -f -e trace=network,file` or `ltrace`. Compare against the static hypotheses.
8. **Findings doc.** Write `docs/audit/re-<target>.md` with sections: Authorization, Target (name, version, sha256), Method and tools, Findings (each with evidence: command + trimmed output or address/line), Inferred interface (endpoints/messages/structs), Confidence per finding (high/medium/low), Unknowns, Recommended integration path (connect via adapter, reimplement from spec, abandon), Licence/legal notes.
9. **Hand off.** If interoperability is the goal, continue with `third-party-project-integration` and `multi-language-adapter`; write the contract from verified findings only.

## Checklist

- [ ] Scope gate written and no refusal condition applies
- [ ] Original untouched, sha256 recorded
- [ ] Static analysis completed before any execution
- [ ] Secrets/tokens/PII redacted in all saved artefacts
- [ ] Each finding has reproducible evidence and a confidence level
- [ ] Inferred items marked as inferred
- [ ] Findings doc in `docs/audit/`

## Do not

- Run unknown binaries on the host or in WSL directly.
- Commit samples, HAR files with live tokens, or captured third-party data.
- State inferred behaviour as fact.
