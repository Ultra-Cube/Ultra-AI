// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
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

import { EngineSupervisor } from './supervisor';
import type { EngineManifest, SpawnedProcess } from './types';

/** Process that exits with code 0 as soon as an exit listener is attached. */
class ExitingProc implements SpawnedProcess {
  pid = 1;
  onExit(cb: (code: number | null, signal: string | null) => void): void {
    setImmediate(() => cb(0, null));
  }
  kill(): boolean {
    return true;
  }
}

const docker: EngineManifest = {
  id: 'n8n',
  label: 'n8n',
  command: 'docker',
  dockerContainer: 'ultra-ai-n8n',
  port: 5678,
  healthPath: '/healthz',
  startupTimeoutMs: 3000,
  managed: false,
};

const native: EngineManifest = {
  id: 'native',
  label: 'Native',
  command: 'fakebin',
  port: 9998,
  healthPath: '/health',
  startupTimeoutMs: 3000,
};

function makeSupervisor(
  manifests: EngineManifest[],
  fetchImpl: jest.Mock = jest.fn().mockResolvedValue({ ok: true, status: 200 })
) {
  const calls: Array<{ bin: string; args: string[] }> = [];
  const sup = new EngineSupervisor(manifests, {
    runner: (bin: string, args: string[]) => {
      calls.push({ bin, args });
      return new ExitingProc();
    },
    fetchImpl,
    healthIntervalMs: 60000,
  });
  // Skip docker CLI detection in tests.
  (sup as unknown as { dockerBin: string }).dockerBin = 'docker';
  return { sup, calls };
}

describe('EngineSupervisor with externally started Docker containers', () => {
  it('reports a healthy container it did not start as running', async () => {
    const { sup } = makeSupervisor([docker]);
    const st = await sup.probe('n8n');
    expect(st.healthOk).toBe(true);
    expect(st.state).toBe('running');
  });

  it('runs docker stop even when its cached state is stopped', async () => {
    const { sup, calls } = makeSupervisor([docker]);
    expect(sup.status('n8n')!.state).toBe('stopped');
    const st = await sup.stop('n8n');
    expect(calls).toContainEqual({
      bin: 'docker',
      args: ['stop', 'ultra-ai-n8n'],
    });
    expect(st.state).toBe('stopped');
  });

  it('waits for health after docker start and then reports running', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValue({ ok: true, status: 200 });
    const { sup } = makeSupervisor([docker], fetchImpl);
    const st = await sup.start('n8n');
    expect(st.state).toBe('running');
    expect(st.healthOk).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    await sup.stopAll();
  }, 10000);

  it('keeps native engines it did not spawn as stopped', async () => {
    const { sup, calls } = makeSupervisor([native]);
    const probed = await sup.probe('native');
    expect(probed.healthOk).toBe(true);
    expect(probed.state).toBe('stopped');
    await sup.stop('native');
    expect(calls).toEqual([]);
  });
});
