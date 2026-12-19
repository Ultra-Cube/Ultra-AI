---
name: multi-language-adapter
description: Choose one language per component boundary and connect components through explicit contracts (JSON-RPC, OpenAPI, CLI-JSON) with no cross-language leakage and per-language tests.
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

A new component, a wrapper around a non-TypeScript tool, or a request to "port X to language Y" or "use Python/Go/Rust for this".

## Language policy

| Component type                                               | Language               | Location                                                                                   |
| ------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------ |
| Platform core, APIs, frontend, services                      | TypeScript (Node >=20) | `platform/`, `brain-stack/`                                                                |
| ML, embeddings, memory/ETL scripts, notebooks                | Python 3.11+           | `scripts/*.py` (e.g. `cortex-sync.py`, `gen-project-memory.py`) or a dedicated service dir |
| Standalone CLIs, performance-critical or single-binary tools | Go or Rust             | own directory under `platform/devtools/` or `control/`                                     |
| Glue, launchers                                              | bash / Node            | `scripts/`, `control/config/<name>/`                                                       |

Rule: one language per component. A component never imports another language's code or reads its internal files.

## Procedure

1. **Pick the boundary.** Write one sentence: "Component X (language L) offers capability C to consumers Y." If it needs two languages, split it into two components.
2. **Pick the contract type.**
   - Long-running service with request/response: HTTP + OpenAPI 3.1 in `contracts/<domain>/`.
   - Bidirectional or tool-style calls (MCP-like, local daemon): JSON-RPC 2.0 over stdio or HTTP.
   - Batch/one-shot tool: CLI with `--json` flag; stdout is only JSON, logs go to stderr; exit code 0 ok, non-zero error; error shape `{"error":{"code":"...","message":"..."}}`.
3. **Write the contract first** (see `contract-first-api`). Include version field, error shape, and timeout expectations. Check it into `contracts/`.
4. **Implement the provider** in its own language with its own toolchain (`package.json`, `pyproject.toml`/`requirements.txt`, `go.mod`, `Cargo.toml`). Pin dependencies. Validate input at the boundary against the schema.
5. **Implement the consumer adapter** in the consumer's language: a thin module that calls the contract, maps errors to typed errors, sets timeout and bounded retries, and hides transport details. No business logic in the adapter.
6. **Test per language.**
   - TypeScript: vitest/jest unit tests for the adapter with a mock server.
   - Python: pytest for the provider (e.g. `scripts/test_*.py`).
   - Go: `go test ./...`; Rust: `cargo test`.
   - Contract test: run provider and validate real responses against the schema (schemathesis/ajv/jsonschema). Fail CI on drift.
7. **Wire up.** Allocate any port in `scripts/port-matrix.sh`; add the launcher under `control/config/<name>/` (see `third-party-project-integration`). Document run commands in the component README.
8. **Evidence.** Add a short section to the relevant `docs/audit/` file: contract path, test commands, results.

## Anti-leakage checks

- No `child_process` calls into another language's internals, only into its documented CLI.
- No shared database tables written by two languages without a contract owner.
- No generated types committed from one language into another unless generated from the contract (e.g. `openapi-typescript`) and regenerated in CI.
- No language-specific types in contracts (no Python `None`/pickles, no TS-only unions without JSON representation).

## Checklist

- [ ] One language per component stated
- [ ] Contract exists in `contracts/` before code
- [ ] Provider and adapter each have tests in their own toolchain
- [ ] Contract/schema validation test passes
- [ ] Timeouts, retries, and error mapping defined
- [ ] Port and launcher registered if it is a service
- [ ] Dependencies pinned and licences checked

## Do not

- Rewrite working components into another language without a measured reason.
- Mix two runtimes in one package.
