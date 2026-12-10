// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
// ║ ██║   ██║ ██║      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
// ║ ██║   ██║ ██║         ██║    ██████╔╝ ███████║                           ║
// ║ ╚██╗ ██╔╝ ██║         ██║    ██╔══██║ ██╔══██║                           ║
// ║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
// ║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import { dirname, resolve } from 'node:path';

import type {
  EngineManifest,
  EngineStatus,
  FetchLike,
  ProcessRunner,
  SpawnedProcess,
} from './types';
import { wslRunner, type WslRunnerOptions } from './wsl';

const defaultRunner: ProcessRunner = (command, args, options) => {
  const proc = spawn(command, args, {
    cwd: options.cwd,
    env: { ...process.env, ...options.env },
    stdio: ['ignore', 'pipe', 'pipe'],
  }) as ReturnType<typeof spawn> & SpawnedProcess;
  let settled = false;
  let exitCode: number | null = null;
  let exitSignal: string | null = null;
  const cbs = new Set<(code: number | null, signal: string | null) => void>();
  const fire = () => {
    if (settled) return;
    settled = true;
    for (const cb of cbs) cb(exitCode, exitSignal);
  };
  proc.once('exit', (code, signal) => {
    exitCode = code;
    exitSignal = signal;
    fire();
  });
  proc.once('error', () => {
    exitCode = 1;
    exitSignal = null;
    fire();
  });
  proc.onExit = (cb) => {
    if (settled) cb(exitCode, exitSignal);
    else cbs.add(cb);
  };
  return proc;
};

const defaultFetch: FetchLike = (url, init) =>
  fetch(url, init).then((r) => ({ ok: r.ok, status: r.status }));

/** Convert a Linux path to a Windows UNC path for docker.exe (WSL interop). */
function toWindowsPath(linuxPath: string): string {
  const m = linuxPath.match(/^\/home\/([^/]+)\/(.*)$/);
  if (!m) return linuxPath.replace(/\//g, '\\');
  const distro = process.env.WSL_DISTRO_NAME ?? 'Ubuntu';
  return `\\\\wsl.localhost\\${distro}\\home\\${m[1]}\\${m[2].replace(/\//g, '\\')}`;
}

/**
 * Detect which docker CLI can reach a daemon.
 * Tries Linux `docker` first; on WSL2 falls back to `docker.exe` (Docker
 * Desktop) when WSL integration is disabled and the npipe socket is absent.
 */
async function probeDockerCli(
  runner: ProcessRunner
): Promise<'docker' | 'docker.exe'> {
  const tryCli = async (bin: string): Promise<boolean> =>
    new Promise((res) => {
      let proc: SpawnedProcess;
      try {
        proc = runner(bin, ['version', '--format', '{{.Server.Version}}'], {
          cwd: process.cwd(),
        });
      } catch {
        return res(false);
      }
      const timer = setTimeout(() => {
        try {
          proc.kill('SIGKILL');
        } catch {
          /* noop */
        }
        res(false);
      }, 8000);
      let out = '';
      proc.stdout?.on('data', (d: string | Buffer) => {
        out += d.toString();
      });
      proc.onExit((code) => {
        clearTimeout(timer);
        res(code === 0 && out.trim().length > 0);
      });
    });
  if (await tryCli('docker')) return 'docker';
  if (await tryCli('docker.exe')) return 'docker.exe';
  return 'docker';
}

/** Upper bound for waiting on a container's health after `docker start`. */
const DOCKER_START_WAIT_MS = 15000;

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function probeTcp(port: number, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const done = (ok: boolean) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs, () => done(false));
    socket.on('connect', () => done(true));
    socket.on('error', () => done(false));
  });
}

export interface SupervisorOptions {
  runner?: ProcessRunner;
  fetchImpl?: FetchLike;
  healthIntervalMs?: number;
  healthTimeoutMs?: number;
  /** Called on every status change (for bridge/UI fan-out). */
  onStatus?: (status: EngineStatus) => void;
  /** WSL2 options (distro name) for manifests with runtime 'wsl2'. */
  wsl?: WslRunnerOptions;
}

/**
 * Runtime supervisor for embedded engine sidecars.
 * Manages lifecycle (start/stop/restart), health probing, and exposes
 * a read-only status surface for bridges and the control center.
 */
export class EngineSupervisor {
  private engines = new Map<string, EngineManifest>();
  private procs = new Map<string, SpawnedProcess>();
  private statuses = new Map<string, EngineStatus>();
  private timers = new Map<string, NodeJS.Timeout>();
  private readonly runner: ProcessRunner;
  private readonly wsl: ProcessRunner;
  private readonly fetchImpl: FetchLike;
  private readonly healthIntervalMs: number;
  private readonly healthTimeoutMs: number;
  private readonly onStatus?: (s: EngineStatus) => void;
  private dockerBin?: 'docker' | 'docker.exe';

  constructor(manifests: EngineManifest[], opts: SupervisorOptions = {}) {
    for (const m of manifests) {
      this.engines.set(m.id, m);
      this.statuses.set(m.id, {
        id: m.id,
        label: m.label,
        state: 'stopped',
        port: m.port,
        healthOk: false,
        manifest: m,
      });
    }
    this.runner = opts.runner ?? defaultRunner;
    this.wsl = wslRunner(this.runner, opts.wsl);
    this.fetchImpl = opts.fetchImpl ?? defaultFetch;
    this.healthIntervalMs = opts.healthIntervalMs ?? 5000;
    this.healthTimeoutMs = opts.healthTimeoutMs ?? 3000;
    this.onStatus = opts.onStatus;
  }

  listManifests(): EngineManifest[] {
    return [...this.engines.values()];
  }

  status(id: string): EngineStatus | undefined {
    return this.statuses.get(id);
  }

  listStatus(): EngineStatus[] {
    return [...this.statuses.values()];
  }

  private setStatus(id: string, patch: Partial<EngineStatus>): EngineStatus {
    const prev = this.statuses.get(id)!;
    const next: EngineStatus = { ...prev, ...patch, manifest: prev.manifest };
    this.statuses.set(id, next);
    this.onStatus?.(next);
    return next;
  }

  /** Cached probe: pick the docker CLI that can reach a daemon. */
  private async resolveDockerBin(): Promise<'docker' | 'docker.exe'> {
    if (!this.dockerBin) {
      this.dockerBin = await probeDockerCli(this.runner);
    }
    return this.dockerBin;
  }

  private effectivePort(m: EngineManifest): number {
    if (m.portEnvVar && process.env[m.portEnvVar]) {
      const n = Number(process.env[m.portEnvVar]);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return m.port;
  }

  async probe(id: string): Promise<EngineStatus> {
    const m = this.engines.get(id);
    if (!m) throw new Error(`unknown engine: ${id}`);
    const st = this.statuses.get(id)!;
    const port = this.effectivePort(m);
    const started = Date.now();
    let ok = false;
    try {
      if (m.probe === 'tcp' || !m.healthPath) {
        ok = await probeTcp(port, this.healthTimeoutMs);
      } else {
        const scheme = m.command === 'docker' ? 'http' : 'http';
        const url = `${scheme}://127.0.0.1:${port}${m.healthPath}`;
        const res = await this.fetchImpl(url, {
          signal: AbortSignal.timeout(this.healthTimeoutMs),
        });
        ok = res.ok || (res.status >= 400 && res.status < 500);
      }
    } catch {
      ok = false;
    }
    const latencyMs = Date.now() - started;
    let state = st.state;
    // Docker engines are often started outside the supervisor (Docker Desktop
    // restart policy). The container is the source of truth: a healthy one is
    // running even if this supervisor never started it. Native processes keep
    // the stricter rule because only spawned processes can be stopped.
    const external = m.command === 'docker' && st.state === 'stopped';
    if (ok && ((st.state !== 'stopped' && st.state !== 'stopping') || external))
      state = 'running';
    else if (!ok && st.state === 'running') state = 'degraded';
    return this.setStatus(id, {
      port,
      state,
      healthOk: ok,
      latencyMs,
      url: m.healthPath ? `http://127.0.0.1:${port}` : undefined,
      lastError: ok ? undefined : 'health probe failed',
    });
  }

  async start(id: string): Promise<EngineStatus> {
    const m = this.engines.get(id);
    if (!m) throw new Error(`unknown engine: ${id}`);
    const cur = this.statuses.get(id)!;
    if (cur.state === 'running' || cur.state === 'starting') return cur;
    if (m.managed === false && m.command !== 'docker') {
      return this.setStatus(id, {
        state: 'stopped',
        lastError: 'manifest is not supervisor-managed (external command)',
      });
    }
    if (m.command === 'docker') {
      if (m.dockerContainer) {
        return this.dockerContainerAction(id, m, 'start');
      }
      return this.dockerComposeAction(id, m, 'up');
    }
    const missing = (m.requiredEnv ?? []).filter((k) => !process.env[k]);
    if (missing.length) {
      return this.setStatus(id, {
        state: 'failed',
        lastError: `missing env: ${missing.join(', ')}`,
      });
    }
    this.setStatus(id, { state: 'starting', lastError: undefined });
    try {
      const useWsl = m.runtime === 'wsl2' && process.platform === 'win32';
      const runner = useWsl ? this.wsl : this.runner;
      const proc = runner(m.command, m.args ?? [], {
        cwd: useWsl ? (m.wslCwd ?? m.cwd) : m.cwd,
        env: m.env,
      });
      this.procs.set(id, proc);
      proc.onExit((code, signal) => {
        this.procs.delete(id);
        this.clearTimer(id);
        this.setStatus(id, {
          state: code === 0 ? 'stopped' : 'failed',
          pid: undefined,
          lastError: signal
            ? `killed by ${signal}`
            : code !== 0
              ? `exit code ${code}`
              : undefined,
        });
      });
      const port = this.effectivePort(m);
      this.setStatus(id, { pid: proc.pid, port, state: 'starting' });
      await this.waitHealthy(id, m.startupTimeoutMs ?? 30000);
      return this.statuses.get(id)!;
    } catch (err) {
      return this.setStatus(id, {
        state: 'failed',
        lastError: err instanceof Error ? err.message : String(err),
      });
    }
  }

  private async waitHealthy(id: string, timeoutMs: number): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const st = await this.probe(id);
      if (st.healthOk) {
        this.setStatus(id, { state: 'running' });
        this.startTimer(id);
        return;
      }
      const proc = this.procs.get(id);
      if (!proc && this.statuses.get(id)!.state !== 'starting') return;
      await sleep(500);
    }
    const proc = this.procs.get(id);
    if (proc) {
      proc.kill('SIGKILL');
      this.procs.delete(id);
    }
    this.setStatus(id, {
      state: 'failed',
      lastError: 'startup health timeout',
    });
  }

  private startTimer(id: string): void {
    this.clearTimer(id);
    const t = setInterval(() => void this.probe(id), this.healthIntervalMs);
    t.unref?.();
    this.timers.set(id, t);
  }

  private clearTimer(id: string): void {
    const t = this.timers.get(id);
    if (t) clearInterval(t);
    this.timers.delete(id);
  }

  private repoRoot?: string;

  private findRepoRoot(): string {
    if (this.repoRoot) return this.repoRoot;
    let dir = process.cwd();
    for (let i = 0; i < 10; i += 1) {
      if (
        existsSync(resolve(dir, 'control/config/docker/docker-compose.yml'))
      ) {
        this.repoRoot = dir;
        return dir;
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    this.repoRoot = process.cwd();
    return this.repoRoot;
  }

  /**
   * Docker-compose engines are one-shot actions (`compose up -d` / `compose
   * stop`), not long-lived child processes. Run the compose command, then
   * rely on the health probe for state.
   */
  private async dockerComposeAction(
    id: string,
    m: EngineManifest,
    action: 'up' | 'stop'
  ): Promise<EngineStatus> {
    const fIdx = m.args?.indexOf('-f') ?? -1;
    const rel = fIdx >= 0 ? m.args?.[fIdx + 1] : undefined;
    const service = m.args?.[m.args.length - 1];
    if (!rel || !service) {
      return this.setStatus(id, {
        state: 'failed',
        lastError: 'docker manifest missing compose file or service',
      });
    }
    const file = resolve(this.findRepoRoot(), rel);
    // Prefer the Linux `docker` CLI; fall back to Windows `docker.exe`
    // (Docker Desktop reachable via WSL interop when WSL integration is off).
    const bin = await this.resolveDockerBin();
    const composeFile = bin === 'docker.exe' ? toWindowsPath(file) : file;
    const args =
      action === 'up'
        ? ['compose', '-f', composeFile, 'up', '-d', service]
        : ['compose', '-f', composeFile, 'stop', service];
    this.setStatus(id, { state: action === 'up' ? 'starting' : 'stopping' });
    try {
      const proc = this.runner(bin, args, {
        cwd: this.findRepoRoot(),
      });
      const result = await new Promise<{
        code: number | null;
        signal: string | null;
      }>((res) => proc.onExit((code, signal) => res({ code, signal })));
      if (result.code !== 0) {
        return this.setStatus(id, {
          state: 'failed',
          lastError: `docker compose ${action} exited ${
            result.code ?? result.signal
          }`,
        });
      }
      if (action === 'stop') {
        return this.setStatus(id, { state: 'stopped', pid: undefined });
      }
      await sleep(1000);
      await this.probe(id);
      if (this.statuses.get(id)!.state === 'starting') {
        this.setStatus(id, {
          state: 'degraded',
          lastError: 'compose up ok but health probe failed',
        });
      }
      this.startTimer(id);
      return this.statuses.get(id)!;
    } catch (err) {
      return this.setStatus(id, {
        state: 'failed',
        lastError: err instanceof Error ? err.message : String(err),
      });
    }
  }

  /**
   * Containers created via `docker run` (not compose) are managed with
   * `docker start|stop <name>`. State is still derived from the health probe.
   */
  private async dockerContainerAction(
    id: string,
    m: EngineManifest,
    action: 'start' | 'stop'
  ): Promise<EngineStatus> {
    const name = m.dockerContainer!;
    const bin = await this.resolveDockerBin();
    this.setStatus(id, { state: action === 'start' ? 'starting' : 'stopping' });
    try {
      const proc = this.runner(bin, [action, name], {
        cwd: this.findRepoRoot(),
      });
      const result = await new Promise<{
        code: number | null;
        signal: string | null;
      }>((res) => proc.onExit((code, signal) => res({ code, signal })));
      if (result.code !== 0) {
        return this.setStatus(id, {
          state: 'failed',
          lastError: `docker ${action} ${name} exited ${
            result.code ?? result.signal
          }`,
        });
      }
      if (action === 'stop') {
        return this.setStatus(id, { state: 'stopped', pid: undefined });
      }
      // Wait for the health probe (containers like n8n need ~10 s), but stay
      // under the dashboard proxy timeout; the health timer keeps probing.
      const deadline =
        Date.now() +
        Math.min(m.startupTimeoutMs ?? 15000, DOCKER_START_WAIT_MS);
      do {
        await sleep(1000);
        await this.probe(id);
      } while (!this.statuses.get(id)!.healthOk && Date.now() < deadline);
      if (!this.statuses.get(id)!.healthOk) {
        this.setStatus(id, {
          state: 'starting',
          lastError: 'container started; health probe not passing yet',
        });
      }
      this.startTimer(id);
      return this.statuses.get(id)!;
    } catch (err) {
      return this.setStatus(id, {
        state: 'failed',
        lastError: err instanceof Error ? err.message : String(err),
      });
    }
  }

  async stop(id: string): Promise<EngineStatus> {
    const m = this.engines.get(id);
    if (!m) throw new Error(`unknown engine: ${id}`);
    const cur = this.statuses.get(id)!;
    // `docker stop` is idempotent, so Docker engines are always stopped for
    // real; the cached state may be stale for externally started containers.
    if (cur.state === 'stopped' && m.command !== 'docker') return cur;
    if (m.command === 'docker') {
      if (m.dockerContainer) {
        return this.dockerContainerAction(id, m, 'stop');
      }
      return this.dockerComposeAction(id, m, 'stop');
    }
    this.setStatus(id, { state: 'stopping' });
    this.clearTimer(id);
    const proc = this.procs.get(id);
    if (!proc) {
      return this.setStatus(id, { state: 'stopped', pid: undefined });
    }
    proc.kill('SIGTERM');
    const deadline = Date.now() + (m.shutdownTimeoutMs ?? 10000);
    while (Date.now() < deadline) {
      if (!this.procs.has(id)) {
        return this.statuses.get(id)!;
      }
      await sleep(200);
    }
    if (this.procs.has(id)) {
      proc.kill('SIGKILL');
      this.procs.delete(id);
    }
    return this.setStatus(id, { state: 'stopped', pid: undefined });
  }

  async restart(id: string): Promise<EngineStatus> {
    await this.stop(id);
    return this.start(id);
  }

  /** Probe all engines once; returns current statuses. */
  async probeAll(): Promise<EngineStatus[]> {
    await Promise.all([...this.engines.keys()].map((id) => this.probe(id)));
    return this.listStatus();
  }

  async stopAll(): Promise<void> {
    await Promise.all([...this.procs.keys()].map((id) => this.stop(id)));
  }

  shutdown(): void {
    for (const id of this.timers.keys()) this.clearTimer(id);
  }
}
