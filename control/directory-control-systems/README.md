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
# Directory Control Systems (DCS)

A small Node.js CLI that reports on and controls four top-level areas of Ultra-AI:
distribution, environments, infrastructure and platform. It prints JSON.
core-api wraps it so the dashboard can call it over HTTP.

Package: `directory-control-systems` 2.1.0 (`package.json`). Node >= 18.

## Structure

```
control/directory-control-systems/
├── main.js                 CLI entry point and domain dispatcher (used by core-api)
├── controllers/
│   ├── distribution-controller.js
│   ├── environments-controller.js
│   ├── infrastructure-controller.js
│   └── platform-controller.js
├── controller-manager.js   legacy, not loadable (see Known issues)
├── package.json
├── README.md
└── LICENSE
```

The controllers resolve their project root as `control/` (two levels above `controllers/`).
They then read `control/distribution`, `control/environments`, `control/infrastructure`
and `control/platform`. In this repo those four entries are absolute symlinks to
`/home/pc/ucube/project/Ultra-AI/{distribution,environments,infrastructure,platform}`.
If the repo is checked out at another path, the symlinks must be recreated.

The controllers use only Node built-ins (`fs`, `path`, `child_process`, `util`).
The packages listed in `package.json` (`chalk`, `commander`, `inquirer`) are not required by
`main.js` or the four controllers.

## CLI

```
node main.js <domain> <command> [args]
```

| Domain | Commands |
|---|---|
| `distribution` | `status`, `build [component]`, `package <component> [version]`, `health` |
| `environment` | `status`, `switch <name>`, `validate [name]`, `sync`, `backup`, `health` |
| `infrastructure` | `status`, `automation [action] [script]`, `kubernetes [action]`, `terraform [action] [workspace]`, `testing [action] [type]`, `health` |
| `platform` | `status`, `start [component]`, `stop [component]`, `build [component]`, `health` |
| `system` | `check`: health of all four controllers |
| `directory` | `status`: status of all four controllers |

`platform start|stop|build` without a component acts on all components.
`platform start <component>` runs `npm start` in the component directory with a 10 s timeout
(`platform-controller.js`).
Environments known to the environment controller: `development`, `staging`, `production`, `testing`.

Output is JSON on stdout. Controllers also print progress lines (with emoji) to stdout before the JSON.
Errors print `ERROR: <message>` and the usage text, and exit with code 1.

The npm scripts in `package.json` are shortcuts for the same commands
(`npm run directoryStatus`, `npm run fullSystemCheck`, `npm run platform:start`, and so on).

## Control from core-api

Files: `platform/backend/core-api/src/routes/dcs.routes.ts` and
`platform/backend/core-api/src/services/dcs-service.ts`.

The service runs `node control/directory-control-systems/main.js <domain> <command> [args]`
with `execFile` (no shell) and `cwd` set to this directory. It cuts stdout at the first `{`
and parses the rest as JSON.

| Method and path | Behaviour |
|---|---|
| `GET /dcs` | Runs `directory status`. Returns `{ ok, system, status }`. |
| `GET /dcs/check` | Runs `system check`. Returns `{ ok, check }`. |
| `GET /dcs/:domain/status` | Runs `<domain> status`. Unknown domain returns 404. |
| `POST /dcs/:domain/:command` | Runs an allow-listed command. Body: `{ "args": string[], "confirm": "1" }`. |

The three GET routes return HTTP 200 with `ok: false` and an `error` string when the CLI fails.

### Command allow-list

| Domain | Read-only (run directly) | Mutating (need `confirm: "1"`) |
|---|---|---|
| `distribution` | `status`, `health` | `build`, `package` |
| `environment` | `status`, `validate`, `health` | `switch`, `sync`, `backup` |
| `infrastructure` | `status`, `health` | `automation`, `kubernetes`, `terraform`, `testing` |
| `platform` | `status`, `health` | `start`, `stop`, `build` |

`infrastructure automation|kubernetes|terraform|testing` are classed as mutating even when called
with the default `status` action.

### Responses and limits

| Case | Result |
|---|---|
| Unknown domain | 404 `{ error: "unknown DCS domain", domain, allowed }` |
| Command not in the allow-list | 400 `{ error: "command not allowed", domain, command }` |
| Mutating command without `confirm` equal to the string `"1"` | 403 |
| CLI failed or timed out | 502 with `{ ok: false, error, durationMs }` |
| Success | 200 `{ ok: true, domain, command, args, output, durationMs }` |

- `args`: only string items are kept, at most 20.
- Status calls (GET routes): timeout 60 s, stdout buffer 4 MiB.
- `POST` execution: timeout 120 s, stdout buffer 8 MiB.

## Examples

```bash
cd control/directory-control-systems
node main.js directory status
node main.js environment validate development
node main.js system check
```

```bash
curl http://localhost:4000/dcs/check
curl -X POST http://localhost:4000/dcs/environment/validate -H 'content-type: application/json' -d '{}'
curl -X POST http://localhost:4000/dcs/platform/start -H 'content-type: application/json' \
  -d '{"args":["frontend"],"confirm":"1"}'
```

## Known issues

- `controller-manager.js` requires `./dev-controller`, `./deploy-controller`, `./monitor-controller`,
  `./database-controller`, `./build-controller`, `./env-loader` and `./config/*`, none of which exist in
  this directory. It also imports `UltraCoreController` from `./main`, which `main.js` does not export.
  It cannot be loaded and nothing in this repo uses it.
- `package.json` declares `"license": "MIT"` and points at `github.com/Ultra-Cube/Ultra-Core`.
  The repo licence is proprietary (see `LICENSE`). `package.json` was not changed in this documentation pass.
- No automated tests exist for this directory. A search of core-api src *.test.ts files found no DCS test.
- The CLI was not executed while writing this README. The behaviour above comes from reading
  `main.js`, the controllers, `dcs.routes.ts` and `dcs-service.ts`.
