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

# @ultra-ai/engine-supervisor

Runtime supervisor for embedded engine sidecars (Ollama, 9router/OmniRoute,
OpenClaw, OpenHands, Langflow, n8n, Dify, Ultra Studio/openvscode-server).
Exposes lifecycle management
(`start`/`stop`/`restart`), health probing (HTTP + TCP), and a read-only
status surface consumed by `desktop-bridge` and the control center.

## Design

- **Manifest-driven**: each engine is a static `EngineManifest` (command,
  args, port, health path, timeouts, required env). Docker-backed engines
  are marked `managed: false` — the supervisor only probes them, never spawns.
- **Injectable I/O**: `ProcessRunner` and `FetchLike` ports keep the
  supervisor testable without real processes or network.
- **State machine**: `stopped → starting → running ⇄ degraded → failed →
stopping → stopped`. Unexpected exits mark the engine `failed` with the
  exit code/signal in `lastError`.
- **Health loop**: after a successful startup probe, a timer probes every
  `healthIntervalMs` (default 5s). Probes time out at `healthTimeoutMs`.
- **Startup guard**: if health never passes within `startupTimeoutMs`, the
  process is SIGKILLed and the engine is marked `failed`.
- **Graceful stop**: SIGTERM first, SIGKILL after `shutdownTimeoutMs`.

## Usage

```ts
import { EngineSupervisor, ENGINE_PRESETS } from '@ultra-ai/engine-supervisor';

const sup = new EngineSupervisor(ENGINE_PRESETS, {
  onStatus: (s) => console.log(s.id, s.state, s.healthOk),
});

await sup.start('ollama');
await sup.stop('openhands');
await sup.stopAll();
sup.shutdown();
```

## Status surface

`sup.listStatus()` returns `EngineStatus[]` — id, label, state, effective
port, pid, url, healthOk, latencyMs, lastError, startedAt. This is the
shape bridges/UI render; engines with `managed: false` never get a `pid`.

## Tests

Jest suite in `src/supervisor.test.ts` covers: happy-path start, health
timeout → SIGKILL, missing required env, non-managed refusal, graceful
stop → SIGKILL escalation, unexpected exit → failed, degrade on probe
failure, and `probeAll`.

## Lifecycle scope (what is covered and what is proven)

The supervisor manages three lifecycle types, declared per engine in
`src/manifests.ts` and mirrored for the dashboard in
`platform/backend/core-api/src/services/engines/engine-matrix.ts`:

| Type                            | Engines                                                                            | Mechanism                                                                      | Verified live                                                                                                                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dockerContainer`               | ollama, n8n, open-webui, OmniRoute (container `ultra-ai-omniroute`)                | `docker start\|stop\|restart <container>`                                      | Yes: start/stop/restart of n8n, ollama and open-webui through core-api, then desktop-bridge RPC (commit `c8200757`, CP-O `99eabcb1`)                                                             |
| `native`                        | openclaw, openhands, langflow, openvscode-server, airllm, hermes, hermes-dashboard | spawn `command` (optionally via `wsl.exe`), health probe, SIGTERM then SIGKILL | Unit tests only (`src/supervisor.test.ts`). Not exercised against the real processes; Hermes and OpenClaw are started with `scripts/hermes.sh` and `scripts/dev-stack.sh`, not by the supervisor |
| `dockerCompose` / `detect-only` | dify (opt-in, `managed: false`), obsidian (probe only)                             | probe only                                                                     | n/a                                                                                                                                                                                              |

Out of scope: Prometheus, Grafana, Alertmanager and the Postgres containers
are not supervisor engines (they are probed by `scripts/port-matrix.sh`), and
the supervisor never installs software.
