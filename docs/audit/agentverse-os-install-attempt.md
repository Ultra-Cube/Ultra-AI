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

# CP-X — AgentVerse-OS install attempt in WSL + dual-mode runbook

Date: 2026-12-09. Branch: `Release/Dev`. Status: **install attempted and blocked at the ZFS/Incus layer — expected outcome, documented.**
Companion doc: `docs/audit/agentverse-os-evaluation.md` (license Apache-2.0, fit ~75-80%, alpha 0.2).

## 1. Attempt performed (read-only probe)

The one-command installer was NOT run: it requires root-level system changes (ZFS modules,
Incus system containers, Tailscale) and is documented by the owner as failing on nested
virtualisation. Instead, the exact prerequisite checks were run inside this WSL distro to pin
the failure point with evidence.

| Requirement | Check | Result |
| --- | --- | --- |
| Ubuntu 22.04+ | `lsb_release -ds` | PASS — Ubuntu 24.04 |
| systemd as PID 1 | `ps -p 1 -o comm=` | PASS — systemd |
| Clean/dedicated host | — | FAIL — shared dev environment (this distro runs the Ultra-AI dev stack) |
| ZFS (kernel module + tools) | `lsmod \| grep zfs`; `zpool status` | FAIL — module absent, no `/dev/zfs`, `zpool` not found |
| Incus (system containers) | `which incus`; `incus --version` | FAIL — not installed |
| Tailscale | `which tailscale`; `tailscale status` | FAIL — not installed |
| Docker | `docker version` | Docker Desktop shim present (CLI reachable; C-016 WSL-integration toggle still open) |
| RAM | `free -h` | 11 Gi total — below the 16-32 GB sizing |

## 2. Failure point (precise)

First hard blocker: **ZFS**. The installer provisions storage pools on ZFS; the WSL2 kernel
(`Microsoft` kernel shipped with WSL) has no ZFS module and WSL2 cannot load out-of-tree
filesystem modules the way a bare-metal Ubuntu kernel can.

Second hard blocker: **Incus system containers**. Even with ZFS present, Incus needs
unprivileged user namespaces + overlayfs + cgroup delegation that WSL2 only partially
supports; the documented result is a broken `incus` service. Nested container-in-WSL was
already flagged as unsupported in the owner's research notes.

Third blocker (policy, not technical): AgentVerse-OS expects a *dedicated* server. This WSL
distro is the Ultra-AI dev environment itself — installing it here would collide with the
running dev stack (turbo dev, ~13 Docker containers, port matrix 3000-19477).

Conclusion: **cannot install AgentVerse-OS inside the current WSL.** This is the accepted,
documented outcome — the evaluation doc's decision gate already covers both branches.

## 3. Dual-mode runbook

Ultra-AI must run identically with and without AgentVerse-OS. Everything below already works
on the current WSL path; nothing is AgentVerse-specific.

### Mode A — standalone (current, default)

```bash
# inside WSL, repo root
bash scripts/dev-stack.sh up       # Hermes :9119, core-api :4000, frontend :3000 (detached)
bash scripts/dev-stack.sh status   # service states
bash scripts/port-matrix.sh        # probe the full port matrix
```

Docker services run through Docker Desktop's WSL integration once the owner toggles C-016
(Docker Desktop → Settings → Resources → WSL Integration → Ubuntu), then:

```bash
docker compose up -d    # postgres, redis, n8n, open-webui, ollama, grafana, prometheus, ...
```

Verification matrix (all localhost URLs):

| Port | Service | Check |
| --- | --- | --- |
| 3000 | frontend (Next.js) | `curl -sf localhost:3000` |
| 4000 | core-api | `curl -sf localhost:4000/health` |
| 5678 | n8n | `curl -sf localhost:5678/healthz` |
| 8080 | open-webui | `curl -sf localhost:8080/health` |
| 9119 | hermes backend | `curl -sf localhost:9119/health` |
| 9120 | hermes dashboard | `curl -sf localhost:9120` |
| 11434 | ollama | `curl -sf localhost:11434/api/tags` |
| 18789 | openclaw | `curl -sf localhost:18789` |
| 19477 | desktop-bridge | `curl -sf localhost:19477/health` |
| 20128 | omniroute | `curl -sf localhost:20128/health` |

### Mode B — inside an AgentVerse-OS project container (future, owner-gated)

Prerequisite: a dedicated Ubuntu 22.04+ host/VM (16-32 GB RAM, ZFS-capable disk, Tailscale
account) with AgentVerse-OS alpha installed per its README one-command installer.

```bash
# inside the AgentVerse project container
git clone https://github.com/Ultra-Cube/Ultra-AI.git && cd Ultra-AI
npm ci && npx turbo run dev --concurrency=30   # or bash scripts/dev-stack.sh up
bash scripts/port-matrix.sh
```

Access shifts from `localhost` to the Tailscale URL of the project container. Re-verify
every port in the matrix above through that URL; agent CLIs (Claude Code, Codex, Gemini CLI)
are already provided by the container image.

### Mode C — hybrid (recommended interim)

Keep Mode A on this machine for daily work. If/when the owner provisions the Ubuntu host,
run Mode B there as a *pilot workspace* — Ultra-AI needs zero code changes either way. If the
pilot passes, Mode B becomes the permanent host and Mode A remains the fallback.

## 4. What Ultra-AI needs from AgentVerse-OS: nothing

No code, config, or script changes are required for either mode. The only deltas are
environmental: base URL (localhost vs Tailscale), Docker provider (Desktop vs native), and
memory limits (12 GB WSL cap vs per-project container limits).

## 5. Owner actions (waiting queue)

| # | Action | Blocks |
| --- | --- | --- |
| X-1 | Decide whether to provision a dedicated Ubuntu host/VM for the AgentVerse pilot | Mode B entirely |
| X-2 | If yes: confirm 16-32 GB RAM + ZFS-capable disk + Tailscale account, then run the installer from the AgentVerse-OS README | pilot start |
| X-3 | C-016 (Docker Desktop → WSL Integration → Ubuntu) still needed for Mode A Docker services | Mode A compose stack |

Until X-1 is answered, Mode A is the only active mode and the install attempt is closed as
**documented failure — by design, not by accident**.
