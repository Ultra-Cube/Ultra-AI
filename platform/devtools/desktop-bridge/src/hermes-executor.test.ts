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

import type { WorkDispatch } from '@ultra-ai/work-dispatch';

import { createHermesExecutor, teamPrompt } from './hermes-executor';

const dispatch = (payload: Record<string, unknown> = {}): WorkDispatch => ({
  dispatchId: 'd-1',
  task: {
    id: 't-1',
    kind: 'custom',
    payload: {
      team: 'dot',
      trigger: 'schedule',
      workflow: 'dot-daily-review',
      ...payload,
    },
  },
  route: { target: 'hermes', agentId: 'dot' },
});

const okFetch = (calls: Array<{ url: string; body: any; auth: string }>) =>
  (async (url: string, init?: RequestInit) => {
    calls.push({
      url,
      body: JSON.parse(String(init?.body)),
      auth: String((init?.headers as Record<string, string>).authorization),
    });
    return new Response(
      JSON.stringify({
        id: 'cmpl-1',
        choices: [{ message: { content: '- all good' } }],
        usage: { total_tokens: 12 },
      })
    );
  }) as unknown as typeof fetch;

describe('hermes executor', () => {
  it('builds a bounded team prompt', () => {
    expect(teamPrompt(dispatch())).toContain('agent team "dot"');
    expect(teamPrompt(dispatch({ task: 'Review PR 12' }))).toContain(
      'Task: Review PR 12'
    );
  });

  it('calls the api_server with key, model and token cap', async () => {
    const calls: Array<{ url: string; body: any; auth: string }> = [];
    const ex = createHermesExecutor({
      baseUrl: 'http://h:8642/v1',
      apiKey: 'k1',
      maxTokens: 100,
      fetchImpl: okFetch(calls),
    });
    const out = await ex.execute(dispatch(), {});
    expect(calls[0].url).toBe('http://h:8642/v1/chat/completions');
    expect(calls[0].auth).toBe('Bearer k1');
    expect(calls[0].body).toMatchObject({
      model: 'hermes-agent',
      max_tokens: 100,
    });
    expect(out.trailRef).toBe('hermes://cmpl-1');
    expect((out.output as { text: string }).text).toBe('- all good');
  });

  it('enforces the daily cap and resets on a new day', async () => {
    let now = new Date('2026-12-18T10:00:00Z');
    const calls: Array<{ url: string; body: any; auth: string }> = [];
    const ex = createHermesExecutor({
      apiKey: 'k',
      maxPerDay: 1,
      fetchImpl: okFetch(calls),
      now: () => now,
    });
    await ex.execute(dispatch(), {});
    await expect(ex.execute(dispatch(), {})).rejects.toThrow('daily cap');
    now = new Date('2026-12-19T00:01:00Z');
    await ex.execute(dispatch(), {});
    expect(calls).toHaveLength(2);
  });

  it('fails without a key and does not call out', async () => {
    const calls: Array<{ url: string; body: any; auth: string }> = [];
    const ex = createHermesExecutor({
      apiKey: null,
      fetchImpl: okFetch(calls),
    });
    await expect(ex.execute(dispatch(), {})).rejects.toThrow('api key');
    expect(calls).toHaveLength(0);
  });
});
