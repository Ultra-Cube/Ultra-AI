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

# Release packaging

`scripts/release-packages.mjs` builds release packages without a build step, network access, or dependencies beyond Node and `tar`. Every input file comes from `git ls-files`, so untracked files (`.env`, local configs) cannot enter a package. Real env files (anything matching `.env*` except `.example`/`.template`/`.sample`) and `*.local.*` files are also filtered out explicitly.

Generated content (the JSON bundles, READMEs, indexes) is written to a temp directory together with copies of the tracked sources, then archived. The temp directory is deleted afterwards.

## Package types

Output for each type: `release-assets/<tag>/ultra-ai-<type>-<tag>.tar.gz` (the `release-assets/` directory is gitignored).

| Type               | Contents                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `skills`           | `brain-stack` skills, agents, commands, rules, hooks, capability map                                                                                                                  |
| `devin-skills`     | `.devin/skills` and `.devin/agents`                                                                                                                                                   |
| `openwebui-bundle` | Open WebUI loader, branding, setup script                                                                                                                                             |
| `openwebui-import` | `tools.json` and `functions.json` for Open WebUI import, generated from the tracked `.py` files (type inferred from the class: `Tools`, `Pipe`, `Action`, `Filter`), plus the sources |
| `docker-stack`     | Compose stack, monitoring, nginx, env templates, dev-stack scripts                                                                                                                    |
| `compose-bundle`   | Compose files and env templates only, with a README                                                                                                                                   |
| `automation`       | n8n tooling, team-artifact generator and importer                                                                                                                                     |
| `n8n-bundle`       | `platform/services/n8n-workflows/*.json` plus combined `workflows-all.json`                                                                                                           |
| `openapi-bundle`   | OpenAPI specs (`contracts/`, `docs/api/`, `platform/api/contracts/`) with a sha256 `index.json`                                                                                       |
| `desktop-bridge`   | Desktop bridge, control-center, Ultra Studio `product.json`, desktop UI, distribution scripts (source only)                                                                           |
| `control-plane`    | `control/` tree                                                                                                                                                                       |
| `docs`             | Documentation and governance files                                                                                                                                                    |
| `source-core`      | `platform/` source and root workspace files, no build output                                                                                                                          |

Every run also writes, next to the archives:

- `sbom.json`: CycloneDX 1.5 "lite". Components are the tracked workspace `package.json` files plus their declared dependencies (version ranges, not lockfile-resolved). Licences are read from `node_modules` if installed, otherwise `NOASSERTION`.
- `RELEASE_NOTES.md`: commit subjects since the previous `v*` tag. If that tag is not an ancestor of `HEAD` (as after the history rewrite), commits since the tag's date are listed instead and the file says so.
- `manifest.json`: commit, dirty-tree flag, per-package size and sha256.
- `SHA256SUMS`: covers all archives, `sbom.json` and `RELEASE_NOTES.md`.

## Build

```bash
source ~/.nvm/nvm.sh && nvm use 24      # Node >= 20
node scripts/release-packages.mjs 0.4.0-dev                       # all types
node scripts/release-packages.mjs 0.4.0-dev --type=n8n-bundle,openapi-bundle
node scripts/release-packages.mjs --list                          # type list
```

Packages contain committed content only. Uncommitted changes are not included; `manifest.json` records `dirtyTree: true` when there are any.

CI: the manual workflow `.github/workflows/release.yml` (`workflow_dispatch` with `version` and `types` inputs) runs the same script, verifies the checksums and uploads `release-assets/<tag>/` as a workflow artifact. It does not create tags or GitHub releases.

## GitHub Packages

The workflow `.github/workflows/publish-packages.yml` fills the repository's **Packages** section. It runs on every `vX.Y.Z` tag push and on manual `workflow_dispatch` (input `version`), using only the built-in `GITHUB_TOKEN` (`contents: write`, `packages: write`).

| Package                                   | Registry           | Contents                                                                                    |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| `@ultra-cube/ultra-ai-core`               | npm.pkg.github.com | Router: classify, score, resolve (compiled with `tsc` plus `src/`)                          |
| `@ultra-cube/ultra-ai-skills`             | npm.pkg.github.com | `brain-stack` skills, `CATALOG.md`, capability map, generated `index.json`                  |
| `@ultra-cube/ultra-ai-openwebui-bundle`   | npm.pkg.github.com | Open WebUI loader, CSS, branding, tools, functions, `openwebui-setup.sh`                    |
| `@ultra-cube/ultra-ai-vscode`             | npm.pkg.github.com | The VS Code / Kiro / Code-OSS extension sources                                             |
| `@ultra-cube/ultra-ai-agent-teams-config` | npm.pkg.github.com | Team YAML, Hermes/OpenClaw profiles, n8n workflow JSON                                      |
| `ghcr.io/ultra-cube/ultra-ai-openwebui`   | GHCR               | Open WebUI image (`:<version>` and `:latest`) with loader, CSS, branding and tools baked in |

The npm scope must equal the GitHub organisation, so packages are published as `@ultra-cube/*` (the in-repo names such as `@ultra-ai/core` are rewritten). `scripts/publish-npm-packages.mjs` copies tracked files only (never `.env` or `*.local.*`), rewrites `package.json` (name, version = tag without `v`, `publishConfig`, `repository`, no `private`, workspace dependencies mapped to the published names or dropped) and runs `npm publish`. Try it without credentials:

```bash
node scripts/publish-npm-packages.mjs 0.4.1 --dry-run [--only=ultra-ai-skills]
```

The image is built from `control/config/docker/open-webui/Dockerfile`, which uses the same base image as `control/config/docker/docker-compose.yml` and copies in the files that compose bind-mounts (loader, CSS, branding, tools). The data volume and `./open-webui/functions` (mounted under `/app/backend/data`) are not baked in.

The `windows` job also runs `distribution/scripts/package-desktop-launcher.ps1` and uploads `UltraAI-Setup-<version>.exe` and `UltraAI-Desktop-<version>.zip` to the release for the tag (it waits for the `release-publish` workflow to create it). With the repository secrets `ULTRA_CODESIGN_PFX_BASE64` and `ULTRA_CODESIGN_PFX_PASSWORD` the artifacts are signed, otherwise they are built unsigned.

### Install

```ini
# ~/.npmrc  (token needs read:packages)
@ultra-cube:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<GITHUB_TOKEN_OR_PAT>
```

```bash
npm install @ultra-cube/ultra-ai-core @ultra-cube/ultra-ai-skills
docker pull ghcr.io/ultra-cube/ultra-ai-openwebui:0.4.1
```

If the repository is private, the packages are private too; new GHCR packages start private until their visibility is changed in the package settings.

## Verify

```bash
cd release-assets/v0.4.0-dev
sha256sum -c SHA256SUMS
```

Every line should report `OK`. `manifest.json` carries the same digests.

## Not buildable yet

- **Signed desktop installer** (NSIS/Inno Setup `.exe`, `.deb`, `.dmg`). `distribution/scripts/package-desktop.mjs` needs `npm run build` of the whole monorepo (the build that wedges WSL), and installers need a Code-OSS/Ultra Studio build that is not in this repo (only `product.json`). Signing needs a code-signing certificate (Windows Authenticode, Apple Developer ID) that the owner holds. Until then `desktop-bridge` ships source only.
- **VS Code `.vsix` / browser extension.** No extension source exists: no tracked `package.json` with `engines.vscode` and no browser-extension `manifest.json` outside `external-integrations/`. Ultra Studio is a Code-OSS product config, not an extension. A `.vsix` type can be added once an extension is written.
- **Container images.** The compose bundle references images and build contexts but does not include them.
- **Lockfile-resolved SBOM.** The current SBOM uses declared ranges; a full one needs `npm ci`, which is deliberately not run here.
- The Open WebUI import JSON follows Open WebUI's export schema but has not been import-tested against a live instance.

## Owner approval for tag and release

Nothing in the script or workflow tags or publishes. To publish, the owner does the following:

1. Commit all intended changes; confirm `git status` is clean and `dirtyTree` is `false` in the manifest.
2. Run `node distribution/scripts/pre-release-check.mjs` and fix any failures.
3. Build packages for the final version (locally or via the `release-packages` workflow) and run `sha256sum -c SHA256SUMS`.
4. Review `RELEASE_NOTES.md` and `sbom.json`.
5. Approve and create the tag, in WSL (hooks and symlinks require it): `git tag -a vX.Y.Z -m "..."`, then `node distribution/scripts/verify-tag.mjs`.
6. Push the tag and create the GitHub release manually, attaching the files from `release-assets/<tag>/`.
7. Sign installers (once buildable) on the owner's signing machine, never in CI without the owner provisioning the secrets.
