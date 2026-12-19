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

# Project landing site

Public URL: <https://ultra-cube.github.io/Ultra-AI/>

The site is plain HTML, CSS and vanilla JavaScript in `site/`. It has no build step and no external CDNs. English and Arabic (RTL) strings live in `site/js/app.js`. The Downloads and Changelog sections load live data from the GitHub Releases API and fall back to static text if the API is unreachable.

## Layout

| Path                                                    | Purpose                                                                                   |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `site/index.html`                                       | Single-page site                                                                          |
| `site/404.html`                                         | Not-found page (absolute `/Ultra-AI/` links)                                              |
| `site/css/style.css`, `site/js/app.js`                  | Styles, i18n and release fetching                                                         |
| `site/assets/`                                          | Logo, favicons, Open Graph image, `screenshots/` (copied from `docs/assets/screenshots/`) |
| `site/robots.txt`, `site/sitemap.xml`, `site/.nojekyll` | SEO and Jekyll bypass                                                                     |

## Deployment

Workflow: `.github/workflows/pages.yml`. It runs on pushes to `Release/Dev` that touch `site/**` or the workflow, when a release is published, and on manual dispatch.

1. `publish-branch` force-pushes `site/` to the `gh-pages` branch as an orphan commit, using `GITHUB_TOKEN` with `contents: write`.
2. `deploy-pages` is optional (`continue-on-error: true`). It tries the official `configure-pages` / `upload-pages-artifact` / `deploy-pages` route and may fail if the token cannot enable Pages.

### Enable GitHub Pages

If Pages is not enabled, the URL stays unavailable even though `gh-pages` is updated. One-time setup:

1. Run the `pages` workflow once (Actions → pages → Run workflow) so the `gh-pages` branch exists.
2. Open the repository **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, branch `gh-pages`, folder `/ (root)`, then save.

If you prefer the official Actions route, set **Source** to **GitHub Actions** instead. Then `deploy-pages` takes over and the `gh-pages` branch is unused. Do not mix both sources.

## Update the site

1. Edit files under `site/`. Screenshot changes: replace the PNGs in `site/assets/screenshots/` and the matching entries in `index.html` and `site/js/app.js`.
2. Keep the total size of `site/` below 8 MB.
3. Commit and push to `Release/Dev`. The workflow publishes automatically. Publishing a release also redeploys, which refreshes the release links in the fallback.

Local preview:

```bash
cd site && python3 -m http.server 8099
# open http://localhost:8099
```
