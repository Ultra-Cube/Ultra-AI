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
├── controller-manager.js   small registry over the four controllers (not used by core-api)
├── lib/repo-root.js        repo root resolution
├── test/smoke.test.js      node --test smoke test
├── package.json
├── README.md
└── LICENSE
```

The controllers resolve the repo root with `lib/repo-root.js`: the `DCS_REPO_ROOT` environment
variable if set (must be an existing directory), otherwise the first directory above this one whose
`package.json` declares `workspaces`. They read `<root>/distribution`, `<root>/environments`,
`<root>/infrastructure` and `<root>/platform`, so the checkout path does not matter and the
`control/*` symlinks are not needed.

The controllers use only Node built-ins (`fs`, `path`, `child_process`, `util`).

## CLI

```
node main.js <domain> <command> [args]
```

| Domain           | Commands                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `distribution`   | `status`, `build [component]`, `package <component> [version]`, `health`                                                               |
| `environment`    | `status`, `switch <name>`, `validate [name]`, `sync`, `backup`, `health`                                                               |
| `infrastructure` | `status`, `automation [action] [script]`, `kubernetes [action]`, `terraform [action] [workspace]`, `testing [action] [type]`, `health` |
| `platform`       | `status`, `start [component]`, `stop [component]`, `build [component]`, `health`                                                       |
| `system`         | `check`: health of all four controllers                                                                                                |
| `directory`      | `status`: status of all four controllers                                                                                               |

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

| Method and path              | Behaviour                                                                   |
| ---------------------------- | --------------------------------------------------------------------------- |
| `GET /dcs`                   | Runs `directory status`. Returns `{ ok, system, status }`.                  |
| `GET /dcs/check`             | Runs `system check`. Returns `{ ok, check }`.                               |
| `GET /dcs/:domain/status`    | Runs `<domain> status`. Unknown domain returns 404.                         |
| `POST /dcs/:domain/:command` | Runs an allow-listed command. Body: `{ "args": string[], "confirm": "1" }`. |

The three GET routes return HTTP 200 with `ok: false` and an `error` string when the CLI fails.

### Command allow-list

| Domain           | Read-only (run directly)       | Mutating (need `confirm: "1"`)                     |
| ---------------- | ------------------------------ | -------------------------------------------------- |
| `distribution`   | `status`, `health`             | `build`, `package`                                 |
| `environment`    | `status`, `validate`, `health` | `switch`, `sync`, `backup`                         |
| `infrastructure` | `status`, `health`             | `automation`, `kubernetes`, `terraform`, `testing` |
| `platform`       | `status`, `health`             | `start`, `stop`, `build`                           |

`infrastructure automation|kubernetes|terraform|testing` are classed as mutating even when called
with the default `status` action.

### Responses and limits

| Case                                                         | Result                                                        |
| ------------------------------------------------------------ | ------------------------------------------------------------- |
| Unknown domain                                               | 404 `{ error: "unknown DCS domain", domain, allowed }`        |
| Command not in the allow-list                                | 400 `{ error: "command not allowed", domain, command }`       |
| Mutating command without `confirm` equal to the string `"1"` | 403                                                           |
| CLI failed or timed out                                      | 502 with `{ ok: false, error, durationMs }`                   |
| Success                                                      | 200 `{ ok: true, domain, command, args, output, durationMs }` |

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

## Tests

```bash
source ~/.nvm/nvm.sh && nvm use 24
node --test control/directory-control-systems/test/*.test.js   # from the repo root
```

`test/smoke.test.js` checks root resolution, loads `main.js` and `controller-manager.js`, and runs
the read-only commands (`directory status`, `system check`, `<domain> status`) against a temporary
fake repo selected with `DCS_REPO_ROOT`. It uses only the Node built-in test runner.
Pass a glob, not a directory: Node 24 treats a directory argument as a module path.

## Fixed 2026-12-10

- `controller-manager.js` is loadable. The dead requires (`./dev-controller`, `./deploy-controller`,
  `./monitor-controller`, `./database-controller`, `./build-controller`, `./env-loader`, `./config/*`,
  `UltraCoreController` from `./main`) were removed. It is now a small registry over the four controllers
  with `getController`, `getStatus`, `healthCheck` and `executeControllerCommand`.
- `main.js` runs the CLI only when executed directly and exports
  `{ controllers, runDomain, systemCheck, directoryStatus, USAGE }`.
- `package.json`: `"license": "UNLICENSED"`, `"private": true`, repository/bugs/homepage point at
  `github.com/Ultra-Cube/Ultra-AI`; unused `chalk`, `commander` and `inquirer` removed (nothing requires
  them, no `bin` entry); `npm test` added. There is no lockfile in this directory.
- Root resolution no longer depends on the `control/` symlinks or the checkout path.
  `directory status` still reports `directory` as the `control/` folder.

## Remaining

- Mutating commands (`build`, `start`, `switch`, ...) are not covered by tests; the smoke test is read-only.
- `distribution/releases` and `distribution/templates` do not exist in the repo, so distribution status reports them as errors.
