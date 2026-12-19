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

# CP-G — AgentVerse-OS evaluation (host for multi-project Ultra-AI development)

Date: 2026-12-09. Status: **evaluation only. The pilot is gated on the owner provisioning an Ubuntu host.**
Source: the project README at <https://github.com/agentverse-os/AgentVerse-OS> (fetched 2026-12-09).
Content below is paraphrased from that README and from the owner's earlier research notes in `PROMPT.md`.

## What it is

A personal cloud OS for one developer and their AI agents, running on one server and used through a
browser. Core in Rust (`cloudd`), desktop in Svelte 5. Each project gets its own container (system,
network, disk, limits) with VS Code, a terminal, Docker, and six agent CLIs (Claude Code, Codex, Gemini
CLI, pi, Antigravity CLI, Oh My Pi). It also ships a store of 978 self-hosted apps, backups, and updates.
Access is through Tailscale with real certificates; nothing is exposed to the internet.

| Fact     | Value                                                                                 | Source                       |
| -------- | ------------------------------------------------------------------------------------- | ---------------------------- |
| License  | Apache-2.0 (compatible with proprietary Ultra-AI; store apps keep their own licenses) | README badge, `LICENSE`      |
| Maturity | alpha 0.2, one test box, single user, no accounts or permissions yet                  | README status note           |
| Host     | Ubuntu 22.04 or newer, dedicated server (bare metal or VM)                            | README badge and quick start |
| Install  | one command on a clean Ubuntu                                                         | README                       |

Not verified by this evaluation: the 16-32 GB RAM sizing, the ZFS disk requirement, and the "nested
ZFS/Incus is unsupported on WSL" statement come from the owner's research notes, not from the README
excerpt fetched here. Confirm them against the install docs before buying hardware.

## Fit against Ultra-AI (about 75 to 80 percent)

| Area                                           | Fit        | Reason                                                                                             |
| ---------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------- |
| Dev environment, build, test                   | ~95%       | Turborepo and npm workspaces run unchanged inside a project container with its own Node and Docker |
| Docker services (Postgres, Redis, n8n, Ollama) | ~90%       | Native Docker in the container replaces the Docker Desktop path (C-016)                            |
| Multi-project isolation                        | ~95%       | Core feature; per-project RAM, CPU, network, disk limits address the WSL out-of-memory wedge       |
| Dashboard access                               | ~80%       | Reached through a Tailscale URL instead of `localhost`                                             |
| Local models                                   | ~60%       | CPU-only inference on a typical VM; large models are slow                                          |
| Maturity                                       | ~50 to 60% | Alpha, expect bugs, no multi-user                                                                  |

AgentVerse-OS is a host and runtime layer. It does not replace any Ultra-AI product work: brain-stack,
agent teams, model zoo, skills registry, and the dashboard controls stay ours.

## Mapping to open Ultra-AI problems

| Problem                                   | Today (WSL)                                         | On AgentVerse-OS                               |
| ----------------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| C-016 Docker CLI missing in WSL           | open (owner toggle)                                 | gone: Docker runs inside the project container |
| WSL out-of-memory and `0x8007274c` wedges | seen again on 2026-12-09 during the OmniRoute build | per-project limits contain a runaway build     |
| C-002 OmniRoute build                     | build wedged WSL at 12 GB                           | a larger or isolated container could build it  |
| Multi-project work                        | one WSL distro, shared memory                       | one container per project                      |
| Hermes, OpenClaw, n8n                     | native plus Docker Desktop                          | native plus container Docker, same commands    |

## Risks

1. Alpha software on one test box; treat as evaluation, not a dependency.
2. Single user, no permissions: unsuitable for team access until accounts exist.
3. Tailscale-only access: every service URL changes; the port matrix needs Tailscale hostnames.
4. CPU-only Ollama limits local model sizes (a GPU host would change this).
5. The host must be dedicated; it cannot be the current Windows machine's WSL.

## Hardware (owner research, to confirm)

Ubuntu 22.04+ VM or bare metal, 16-32 GB RAM, a dedicated disk for ZFS backups, a Tailscale account.

## Pilot runbook (owner-gated, not executed)

1. Owner provisions the host and confirms the install requirements above.
2. Run the one-command install from the README on the clean Ubuntu.
3. Create a project workspace and clone Ultra-AI into it.
4. Inside the project container: `npm ci`, `bash scripts/dev-stack.sh up`, `docker compose up` for the
   Docker services, then `bash scripts/port-matrix.sh`.
5. Verify the ports in `docs/audit/env-stabilization.md` are reachable through the Tailscale URL.
6. Record findings and the pass or fail decision in this file.

## Decision gate

- Pilot passes: AgentVerse-OS becomes the permanent host; C-016 and the memory problem close.
- Pilot fails or is never provisioned: stay on WSL (`scripts/dev-stack.sh`, 12 GB limit). Nothing is lost.

Recommendation: do not build anything for AgentVerse-OS now. Ultra-AI needs no code change to run there.
