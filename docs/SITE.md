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

# Project site

Public URL: <https://ultra-cube.github.io/Ultra-AI/>

`site/` is a static, multi-page site in plain HTML, CSS and vanilla JavaScript. There is no build step, no external CDN, no web font and no tracker. All links are relative, so it works from the `/Ultra-AI/` subpath. English and Arabic (full RTL) are built in, with a dark and a light theme.

## Pages

| Page                     | Purpose                                                                                                                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site/index.html`        | Hero with an animated brain-graph canvas, live stats strip, value proposition, 8-feature bento, 14-screen product tour carousel, architecture teaser, trust cards with live CI badge, download CTA, JSON-LD `SoftwareApplication` |
| `site/features.html`     | Deep dive per capability (control panel, Brain-Stack, agent teams, routing, n8n, policy, Cortex memory, desktop and VS Code), each with a screenshot, bullets and "how it works"                                                  |
| `site/architecture.html` | Interactive SVG diagram (hover, focus and click detail panel, request-trace animation), port table and tech stack                                                                                                                 |
| `site/download.html`     | Live latest release grouped by type, platform detection (Windows installer first on Windows), SHA-256 digests with copy buttons, SBOM note, install snippets, requirements, all releases                                          |
| `site/docs.html`         | Copyable quick start, command table, guide index (GitHub links), API overview, FAQ accordion                                                                                                                                      |
| `site/changelog.html`    | Timeline from the GitHub Releases API with markdown-style notes; static fallback history                                                                                                                                          |
| `site/roadmap.html`      | Gate rail and a done / in progress / blocked-on-owner board, taken from `docs/audit/prompt-phase-status.md` (static)                                                                                                              |
| `site/about.html`        | Ultra Cube Tech, Ultra Zone Team, mission, principles, contact links, copyright and licence notice                                                                                                                                |
| `site/404.html`          | Not-found page (absolute `/Ultra-AI/` links so it works at any depth)                                                                                                                                                             |

## Files

| Path                                               | Purpose                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| `site/css/style.css`                               | Design tokens, base, layout and components                               |
| `site/js/i18n.js`                                  | All strings in EN and AR (`window.UA_I18N`)                              |
| `site/js/app.js`                                   | Theme, language, menu, reveal, copy, tabs, accordion, counters, carousel |
| `site/js/neural.js`                                | Hero canvas (pauses off-screen, still frame with reduced motion)         |
| `site/js/releases.js`                              | GitHub releases, CI badge, download page, changelog (cached 10 min)      |
| `site/js/arch.js`                                  | Architecture diagram                                                     |
| `site/assets/`                                     | Logo, favicons, Open Graph image, `screenshots/` (14 PNGs)               |
| `site/robots.txt`, `site/sitemap.xml`, `.nojekyll` | SEO and Jekyll bypass                                                    |

## Design system

- Direction: "Ember Grid". Charcoal glass, one orange signal, mono labels. Floating glass-pill navigation, double-bezel cards, button-in-button CTAs, outlined numerals.
- Tokens in `:root` (`--bg`, `--surface`, `--or` #f97316, `--am` #fbbf24, `--tx`, `--mu`, spacing `--s1`..`--s12` on an 8px scale). The light theme overrides the same tokens under `[data-theme='light']`.
- Type: system stacks only (display, body, mono) with a fluid scale. Letter-spacing is reset in RTL.
- Logical properties throughout, so Arabic mirrors without extra CSS. Directional icons use `.ic-dir`.
- Motion uses transform and opacity only. `prefers-reduced-motion` disables reveals, tilt, the canvas animation and the diagram packets.
- Accessibility: skip link, landmarks, focus-visible rings, `aria-current`, `aria-expanded`, tab and carousel keyboard support, focusable diagram nodes.

## Editing

Text lives in the HTML and in `site/js/i18n.js`. Elements carry `data-i18n` (text), `data-i18n-html` (trusted inline HTML), `data-i18n-alt`, `data-i18n-aria-label`. Every key must exist in both `en` and `ar`. The page title comes from the key `title_<page>`. Header and footer are duplicated static markup in each page so the site reads without JavaScript; change them in every page.

Screenshots: replace the PNGs in `site/assets/screenshots/` and keep the 1600×1000 size. Keep the total size of `site/` below 10 MB.

## Publishing

The workflow `.github/workflows/pages.yml` publishes `site/` to the `gh-pages` branch on pushes to `Release/Dev` that touch `site/**`, and on every published release. The owner step is Settings → Pages → source `gh-pages` / root.

## Local preview

```bash
cd site && python3 -m http.server 8080
# http://localhost:8080/
```
