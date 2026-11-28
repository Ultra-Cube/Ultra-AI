# Environment Probe — P0

Date: 2026-11-21 · Branch: `Release/Dev` @ `5cb2425b` · Host: Windows (repo accessed via `\\wsl.localhost\Ubuntu\...` UNC)

| Tool | Result |
|---|---|
| node | v25.8.0 (Windows) |
| npm | 11.11.0 |
| python | NOT FOUND on Windows (`python` alias only). UNVERIFIED inside WSL — WSL service hung at probe time |
| docker | CLI v?? — `docker version` → "Docker Desktop is unable to start" (daemon down) |
| docker compose | v5.0.2 (plugin present) |
| disk | 427 GB free on C: (`df -h /`) |
| playwright | UNVERIFIED — `npx` unusable over UNC path; needs WSL or local install |
| GPU | UNVERIFIED |
| network | GitHub reachable via HTTPS (fetch succeeded); SSH (`git@github.com`) fails on Windows — no key; key lives in WSL |
| WSL | **HUNG** — `wsl.exe` commands block indefinitely; `vmmemWSL` stuck ~530 MB; needs `Restart-Service WSLService -Force` (admin) or reboot |

## Consequences
- All runtime verification (services, ports, tests inside WSL) is `UNVERIFIED — needs WSL recovery`.
- Git operations performed via Windows git over UNC; submodule gitlinks under `control/*` cannot be lstat'ed by Windows git — merges done via plumbing (`merge-tree`/`commit-tree`/`update-ref`).
- Pushes must use HTTPS remote (GCM credentials work); `origin` still points to SSH.
