# Pending Approvals — irreversible/external actions queued, NOT executed

| # | action | exact command / note | phase |
|---|---|---|---|
| PA-01 | Push work to remote release branch | `git push -u origin Release/Dev` (HTTPS; SSH key unavailable on Windows) | P0+ |
| PA-02 | Merge `review/2026-11-14` bundle into work branch | requires bundle file + lockfile regeneration (`npm install` on WSL) | P2 |
| PA-03 | Open WebUI written permission / enterprise licence request | external email to Open WebUI maintainers | P5 |
| PA-04 | Move/archive `.github/copilot-instructions.md` (P0-18) | gated | P10 |
| PA-05 | Token/crypto features (G-4.2) | need written legal opinion | gated |
| PA-06 | Any move of baseline files / tags | `baseline/pre-planning-*`, `v0.2.0-planning`, `v0.3.0-planning` | gated |
| PA-07 | Install proprietary software (Obsidian) | user-installed only, never bundled | P7 |
| PA-08 | WSL service restart (admin) | `Restart-Service WSLService -Force` or reboot — unblocks all runtime verification | environment |
