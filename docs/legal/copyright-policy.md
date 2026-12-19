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

# Copyright banner policy

Every Ultra AI source file carries the boxed banner from `copy.txt`. This
document describes what is stamped, how each file type is handled, what is
excluded and why, and how to re-run or verify the stamping.

## Single source of truth

`copy.txt` (repository root) holds the banner. It is never stamped itself and
is not edited by tooling. `scripts/lib/copyright.mjs` reads it, trims trailing
whitespace on each line, checks that every line has the same display width and
that the `UCUBETECH-COPYRIGHT` marker line is present, then renders it in any
comment syntax (`renderBannerLines(style)` / `renderBanner(style)`).

Consumers:

- `scripts/apply-copyright.mjs` stamps every eligible file.
- `scripts/gen-team-artifacts.mjs` emits the same banner at the top of the
  generated Hermes profiles (`brain-stack/agents/profiles/hermes/*.yaml`), so
  `node scripts/gen-team-artifacts.mjs --check` stays green.
- `scripts/gen-capability-map.mjs` patches `brain-stack/capabilities/*` in
  place and keeps the banner that is already there.

To change the banner, edit `copy.txt` and run
`node scripts/apply-copyright.mjs --migrate`.

## Rules per file type

| Type                                                                                                                                                     | Comment syntax               | Placement                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------- |
| ts, tsx, js, jsx, mjs, cjs, prisma                                                                                                                       | `//` lines                   | top of file, after a `#!` shebang                    |
| sh, py, rb, yaml, yml, toml, ini, env templates (`.env*`, `*.example`), Dockerfile, CODEOWNERS, ignore files, `.editorconfig`, `.mailmap`, `.gitmessage` | `#` lines                    | top of file (see directives below)                   |
| ps1                                                                                                                                                      | `#` lines, CRLF line endings | after `#Requires` lines                              |
| sql                                                                                                                                                      | `--` lines                   | top of file                                          |
| mmd (Mermaid)                                                                                                                                            | `%%` lines                   | top of file                                          |
| css, scss                                                                                                                                                | `/* ... */` block            | after `@charset`                                     |
| html                                                                                                                                                     | `<!-- ... -->` block         | right after `<!doctype ...>`                         |
| svg, xml                                                                                                                                                 | `<!-- ... -->` block         | right after the `<?xml ...?>` declaration            |
| md, mdc                                                                                                                                                  | `<!-- ... -->` block         | after the closing `---` of YAML front matter, if any |
| txt, LICENSE, NOTICE                                                                                                                                     | raw text                     | top of file                                          |
| robots.txt                                                                                                                                               | `#` lines                    | top of file                                          |

Directives that must stay first are preserved above the banner: `#!` shebang,
the Python coding cookie, Dockerfile `# syntax=` / `# escape=` lines,
`#cloud-config`, YAML `%YAML` directives, PowerShell `#Requires`, CSS
`@charset`, the XML declaration, the HTML doctype, and Markdown/MDC front
matter (SKILL.md files and Cursor rules need it as the first line;
`scripts/check-skills.mjs` validates it).

Line endings are preserved: a CRLF file stays CRLF and an LF file stays LF.
PowerShell scripts are always written with CRLF (`.gitattributes`:
`*.ps1 text eol=crlf`). Script signatures are applied only to packaged copies,
so editing sources is fine.

## Files that cannot carry the banner

These are skipped and covered by the root `NOTICE` file instead:

- JSON and JSON Lines (no comments), including `tsconfig.json` and
  `.prettierrc`. Each workspace `package.json` instead gets
  `"author": "Ultra Cube Tech (https://ucubetech.com)"`; `license` and
  `private` are never touched.
- CSV, TSV and checksum files (`*.sha256`).
- Lockfiles and Next.js-generated `next-env.d.ts`.
- Binary files (images, icons, office documents, archives, fonts).
- Empty files and symlinks.
- The generated OpenClaw profiles and n8n workflows (JSON, written by
  `scripts/gen-team-artifacts.mjs`).
- Prisma `migrations/*/migration.sql`: Prisma records a checksum for each
  applied migration, and editing the file would make `prisma migrate` report
  drift on existing databases.

## Exclusions and why

| Path                                                                          | Reason                                       |
| ----------------------------------------------------------------------------- | -------------------------------------------- |
| `node_modules/`, `.git/`, `dist/`, `build/`, `.next/`, `coverage/`, `.turbo/` | dependencies and build output                |
| `external/`, `external-integrations/`                                         | vendored third-party code                    |
| `.devin/skills/`                                                              | about 2,269 imported third-party skill packs |
| `copy.txt`                                                                    | holds the banner itself                      |

Stamping a proprietary notice on third-party licensed content would misstate
its ownership, so the vendored and imported trees stay exactly as received.
Each keeps its original license. Everything else tracked in git, including
`docs/`, `site/`, `.github/`, `control/`, `brain-stack/`, `scripts/`,
`infrastructure/`, `platform/` and `wsl-ai-stack/`, is stamped.

## Running it

```bash
node scripts/apply-copyright.mjs            # stamp files that have no banner
node scripts/apply-copyright.mjs --migrate  # replace older banner variants, then stamp
node scripts/apply-copyright.mjs --check    # report only
```

The tool is idempotent: a second run reports `applied=0`. It considers tracked
files and untracked files that are not git-ignored. A file is current when the
exact banner from `copy.txt` sits at its canonical position (after the
directives above), so each stamped file contains the marker once.

`--check` exits with status 1 when any file is missing the banner or carries an
older variant. Suggested CI step:

```yaml
- name: Copyright banner
  run: node scripts/apply-copyright.mjs --check
```

(`npm run copyright:check` runs the same command.)

## After stamping

- Run `npx prettier --write` on changed js/ts/json/md files if `npm run
format:check` reports differences (banners are written to be prettier-stable).
- Regenerate the integrity manifest: `npm run guard:update`
  (`security/file-manifest.sha256` hashes every tracked file).
