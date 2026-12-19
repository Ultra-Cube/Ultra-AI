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

# AgentVerse-OS host: solution

Supersedes the open items in `docs/audit/agentverse-os-install-attempt.md`. Date: 2026-12.

## Decision

AgentVerse-OS v0.2.0 (alpha) requires ZFS: its installer takes `DISKS=<disk for ZFS>` and its backups are ZFS snapshots. It also runs its own Docker, Incus, Coder, Komodo and Tailscale setup and wants a clean Ubuntu 22.04+ with 8 GB RAM or more (README, "Quick start"). So a `dir`/`btrfs` Incus backend does not make AgentVerse-OS itself work. **Chosen path: (c) a dedicated Ubuntu VM.**

| Option                          | Verdict                                                                                                                                                                                                                                                                                 | Evidence                                                                                                                                                                                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (a) WSL custom kernel with ZFS  | Prepared, not applied. No prebuilt, reputable ZFS WSL kernel exists. Community projects (alexhaydock/zfs-on-wsl, multiheaded/zfs_on_wsl2, qawsed90/mod_zfs_on_wsl) are build recipes; `qawsed90` has zero releases (GitHub API `[]`). Building a kernel is forbidden here (wedges WSL). | `scripts/agentverse/wsl-zfs-kernel.ps1` requires an owner-reviewed `-KernelUrl` + `-Sha256`; `-Apply` backs up `.wslconfig`; `-Rollback` restores. Parse OK; refuses to run without a pin.                                                                              |
| (b) Incus with dir/btrfs in WSL | Feasible for Incus alone, not installed. Useless for AgentVerse (needs ZFS) and adds root daemons to the shared dev distro.                                                                                                                                                             | `apt-get install -s incus`: 18 new packages (incus 6.0.0, lxcfs, dnsmasq-base, nftables), no kernel change. Kernel: `USER_NS=y`, `VETH=y`, `NF_TABLES=y`, `BRIDGE=m`, `BTRFS_FS=m`; `modprobe -n` OK for veth, bridge, nf_tables, btrfs, squashfs; `zfs` not available. |
| (c) Dedicated VM (Multipass)    | **Selected.** Ready to launch; needs owner consent to install Multipass.                                                                                                                                                                                                                | `scripts/agentverse/create-vm.ps1` (dry-run default) and `cloud-init.yaml` (YAML valid).                                                                                                                                                                                |
| (d) Tailscale                   | Installed inside the VM by cloud-init; auth is owner-supplied.                                                                                                                                                                                                                          | Not installed in WSL. `pkgs.tailscale.com` reachable (audit doc).                                                                                                                                                                                                       |

## Host probe (Windows)

Windows 11 Pro, 15.5 GB RAM, 327 GB free on C:, WSL capped at 12 GB (`.wslconfig`). Multipass: absent. Hyper-V role: not enabled (no `vmms` service; checking the feature needs elevation). VirtualBox 7.2.22 is installed. winget present. Not admin in this session.

Constraint: an 8 GB VM plus a 12 GB WSL does not fit in 15.5 GB. Run `wsl --shutdown` first, or lower `memory=` in `.wslconfig`, or use a separate machine. VirtualBox next to WSL2 runs through the Windows Hypervisor Platform and is slower.

## Pinned release

`https://github.com/agentverse-os/AgentVerse-OS/releases/download/v0.2.0/agentverse-os-0.2.0-x86_64.tar.gz` (11,846,118 bytes, pre-release). The vendor publishes no checksum file. SHA-256 computed by us on download: `6df13391c9aaf2534db27abbb96512b22dd9374d4a6159e7bad72ceebba971f1` (trust on first use). The tarball lists `manifest.json`, `cloudd`, `store/...`.

## Commands

```powershell
# 1. Dry run (what ran here): shows the multipass commands
powershell -File scripts\agentverse\create-vm.ps1

# 2. Owner: install Multipass, free RAM, launch
winget install --id Canonical.Multipass -e
wsl --shutdown
$env:TS_AUTHKEY = '<tailscale auth key, reusable=false, expiry short>'   # optional, owner-supplied
powershell -File scripts\agentverse\create-vm.ps1 -Create               # add -Driver hyperv if Hyper-V is enabled

# 3. Inside the VM, after cloud-init finishes
multipass exec agentverse -- sudo tailscale up            # if TS_AUTHKEY was not used
multipass exec agentverse -- sudo agentverse-install      # file-backed 60G pool (testing)
multipass exec agentverse -- sudo agentverse-install /dev/disk/by-id/<disk>   # real disk
```

Then open `https://<node>.<tailnet>.ts.net/` and finish the first-run wizard. Next, inside the AgentVerse project container, follow Mode B in `docs/audit/agentverse-os-install-attempt.md`.

Optional kernel path (a), only if the owner has a kernel they reviewed:

```powershell
.\scripts\agentverse\wsl-zfs-kernel.ps1 -KernelUrl https://... -Sha256 <64 hex>          # download + verify only
.\scripts\agentverse\wsl-zfs-kernel.ps1 -KernelUrl https://... -Sha256 <64 hex> -Apply   # backup + edit .wslconfig
wsl --shutdown                                                                            # owner runs this
.\scripts\agentverse\wsl-zfs-kernel.ps1 -Rollback                                         # undo
```

## What ran, what did not

Ran: probes above, release lookup and download for hashing (temp file deleted), `apt-get install -s incus`, PowerShell parse of both scripts, `create-vm.ps1` dry run, `wsl-zfs-kernel.ps1` refusal without pin, YAML load of `cloud-init.yaml`.
Not run: Multipass install, VM creation, any kernel change, Incus or Tailscale install, the AgentVerse installer. No `.wslconfig` change.

Untested: the VM boot, `cloud-init.yaml` on a real VM, and the loop-device ZFS pool in `agentverse-install`. The AgentVerse installer may reject a loop device and preinstalled `incus`; use a real disk or a clean image if so (drop `incus` from `packages`).

## Owner to do

1. Decide on the VM and confirm RAM (X-1/X-2 in the audit doc). Install Multipass (UAC prompt).
2. Provide a Tailscale account and auth key (never commit it; pass via `TS_AUTHKEY` or log in interactively).
3. Pick the ZFS disk or accept the file-backed pool for a pilot.
4. Optionally enable Hyper-V (admin) for the `hyperv` driver.
