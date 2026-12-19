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

# P6 — Legal, Licensing & Release Prep (2026-11-21)

## P6.1 LICENSE + THIRD_PARTY_NOTICES

- Root `LICENSE`: present, Kombai ASCII banner, "Ultra AI — Proprietary License",
  Ultra Cube Tech copyright, internal-use clause, pointer to THIRD_PARTY_NOTICES.
  Status: COMPLIANT. `LICENSE:1`
- `docs/legal/THIRD_PARTY_NOTICES.md`: expanded from ~13 components to cover the
  full L-14…L-26 matrix from `docs/v2/legal-licensing.md` (Open WebUI BSD-3+branding,
  Dify Apache-2.0 conditional, n8n SUL connect-only, Kimi K2.x Modified MIT,
  Kimi K3 custom, Skales BSL 1.1 REJECTED, Manus closed PENDING, L-21…L-25 orphans
  incl. AI-Models_Biome GPL-3.0 REJECTED for bundling, quant-mind MIT,
  godmodeanimation Apache-2.0, Directory-Control-Systems + project-template
  MIT-in-package.json-but-no-LICENSE = PENDING, Claude Code Game Studios MIT).
  Status: SYNCED to matrix; PENDING items require owner action before release.

### New conflict

- C-019: root + `platform/shared` `package.json` say `"license": "MIT"` but the
  repo LICENSE is proprietary. `private: true` blocks npm publish; owner must
  decide SPDX field before any public release.

## P6.2 Doc sync

Status docs updated with audit note (append-only, no rewrites):

- `RESUME.md` — audit P6 status note
- `brain-stack/workflows/ULTRA_AI_TODO.md` — audit P0–P6 summary + open conflicts
- Other located status docs (`docs/planning/COMPLETION_STATUS.md`,
  `docs/planning/PROJECT_STATUS_REPORT.md`, `brain-stack/memory/ops/status.md`,
  `brain-stack/commands/ultra-status.md`) — noted, left unchanged (append-only
  policy; they carry their own banner conventions).

## P6.3 Static verifications

| Check                                   | Result                         | Evidence                                              |
| --------------------------------------- | ------------------------------ | ----------------------------------------------------- |
| LICENSE exists + proprietary terms      | PASS                           | `LICENSE:1-20` banner + license text                  |
| THIRD_PARTY_NOTICES covers matrix       | PASS (post-edit)               | `docs/legal/THIRD_PARTY_NOTICES.md` L-14…L-26 entries |
| package.json license field              | FAIL→C-019                     | `package.json:15` `"license": "MIT"`                  |
| `private: true` (no accidental publish) | PASS                           | `package.json:4`                                      |
| Apply-copyright banner on root LICENSE  | PASS                           | Kombai banner present                                 |
| npm install / build / test / lint       | UNVERIFIED — needs WSL (C-017) | Windows-side only                                     |
| Docker/Grafana/Prometheus runtime       | UNVERIFIED — needs WSL/Docker  | C-016/C-017                                           |

## Open legal items for owner (pre-release)

1. C-019 — fix `license` field in `package.json` + `platform/shared/package.json`.
2. L-24/L-25 — add missing LICENSE files or remove components (Directory-Control-Systems,
   project-template).
3. Manus integration — closed-source, PENDING contract/attribution decision.
4. Skales BSL 1.1 — confirmed REJECTED for bundling; ensure not shipped.
5. AI-Models_Biome GPL-3.0 — confirmed REJECTED for bundling; ensure not shipped.
