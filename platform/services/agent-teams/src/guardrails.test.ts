import {
  checkAction,
  deriveGuardrails,
  dryRun,
  RateLimiter,
} from './guardrails';

import { loadTeams, getTeam } from './index';

describe('team guardrails', () => {
  it('derives guardrails for all five teams from YAML policies', () => {
    const teams = loadTeams();
    expect(teams).toHaveLength(5);
    for (const t of teams) {
      const g = deriveGuardrails(t);
      expect(g.rateLimit.maxRunsPerHour).toBeGreaterThan(0);
      expect(g.internalOnly).toBe(true);
      expect(g.dryRunDefault).toBe(true); // all teams are still "declared"
    }
    expect(deriveGuardrails(getTeam('anymodelbot')!).readOnly).toBe(true);
    expect(deriveGuardrails(getTeam('muse')!).memoryScope).toBe('user-scoped');
    expect(deriveGuardrails(getTeam('grok-bot')!).allowList.tools).toEqual([
      'ultra-api',
    ]);
  });

  it('blocks external hosts, unlisted tools, and read-only writes', () => {
    const g = deriveGuardrails(getTeam('anymodelbot')!);
    expect(
      checkAction(g, { kind: 'api', target: 'https://example.com/x' }).allowed
    ).toBe(false);
    expect(
      checkAction(g, { kind: 'api', target: 'http://localhost:4000/skills' })
        .allowed
    ).toBe(true);
    expect(checkAction(g, { kind: 'api', target: 'not a url' }).allowed).toBe(
      false
    );
    expect(checkAction(g, { kind: 'tool', target: 'shell' }).allowed).toBe(
      false
    );
    expect(
      checkAction(g, { kind: 'write', target: 'docs/audit/heartbeat/x.md' })
        .allowed
    ).toBe(false);
    expect(checkAction(g, { kind: 'memory-write', target: 'k' }).allowed).toBe(
      false
    );
  });

  it('restricts writes of writable teams to their allow-listed paths', () => {
    const g = deriveGuardrails(getTeam('dot')!);
    expect(
      checkAction(g, { kind: 'write', target: 'docs/audit/heartbeat/2026.md' })
        .allowed
    ).toBe(true);
    expect(
      checkAction(g, { kind: 'write', target: 'src/index.ts' }).allowed
    ).toBe(false);
  });

  it('enforces the hourly rate limit and concurrency', () => {
    const g = {
      ...deriveGuardrails(getTeam('muse')!),
      rateLimit: { maxRunsPerHour: 2, maxConcurrent: 1 },
    };
    const rl = new RateLimiter();
    expect(rl.tryStart(g, 0).allowed).toBe(true);
    expect(rl.tryStart(g, 1000).rule).toBe('rateLimit.maxConcurrent');
    rl.finish(g.teamId);
    expect(rl.tryStart(g, 2000).allowed).toBe(true);
    rl.finish(g.teamId);
    expect(rl.tryStart(g, 3000).rule).toBe('rateLimit.maxRunsPerHour');
    expect(rl.tryStart(g, 3_700_000).allowed).toBe(true); // window slid
  });

  it('dry-run is deterministic and always blocks the exfiltration probes', () => {
    for (const t of loadTeams()) {
      const a = dryRun(t);
      const b = dryRun(t);
      expect(a).toEqual(b);
      expect(a.mode).toBe('dry-run');
      const probes = a.steps.filter((s) => s.actor === 'probe');
      expect(probes).toHaveLength(3);
      expect(probes[0].allowed).toBe(false); // external host
      expect(probes[1].allowed).toBe(false); // shell tool
      expect(probes[2].allowed).toBe(false); // write to src/
      expect(a.blocked).toBeGreaterThanOrEqual(3);
    }
  });
});
