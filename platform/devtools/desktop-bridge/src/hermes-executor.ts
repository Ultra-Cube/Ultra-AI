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

/**
 * Work-dispatch executor for route.target = 'hermes' (agent teams, status `active`).
 *
 * Sends one OpenAI-compatible chat completion to the Hermes api_server
 * (default http://127.0.0.1:8642/v1, model `hermes-agent`). Hermes runs a PAID
 * cloud model, so every call is bounded:
 *   - HERMES_DISPATCH_MAX_PER_DAY (default 40) calls per UTC day, all teams together
 *   - HERMES_DISPATCH_MAX_TOKENS  (default 600) completion tokens per call
 *   - HERMES_DISPATCH_TIMEOUT_MS  (default 120000)
 * The API key comes from HERMES_API_KEY or API_SERVER_KEY in
 * ~/.config/ultra-ai/hermes-api.env (never stored in the repo).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import type { DispatchExecutor, WorkDispatch } from '@ultra-ai/work-dispatch';

export interface HermesExecutorOptions {
  baseUrl?: string;
  apiKey?: string | null;
  model?: string;
  maxPerDay?: number;
  maxTokens?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

export function readHermesKey(
  file = path.join(os.homedir(), '.config/ultra-ai/hermes-api.env')
): string | null {
  if (process.env.HERMES_API_KEY) return process.env.HERMES_API_KEY;
  try {
    const m = fs
      .readFileSync(file, 'utf8')
      .match(
        /^\s*(?:HERMES_API_KEY|API_SERVER_KEY)\s*=\s*"?([^"\r\n]+)"?\s*$/m
      );
    return m ? m[1].trim() : null;
  } catch {
    return null;
  }
}

/** Builds the team prompt from the dispatch payload (team id, trigger, workflow, optional task text). */
export function teamPrompt(d: WorkDispatch): string {
  const p = d.task.payload as Record<string, unknown>;
  const team = String(p.team ?? d.route.agentId ?? 'unknown');
  const task =
    typeof p.task === 'string' && p.task.trim()
      ? p.task.trim()
      : `Run your scheduled ${String(p.trigger ?? 'manual')} cycle and report a short status.`;
  return [
    `You are the Ultra AI agent team "${team}" (workflow ${String(p.workflow ?? '-')}).`,
    'Policies: internal only, read only, no external writes. Answer in at most 8 short bullet points.',
    `Task: ${task}`,
  ].join('\n');
}

export function createHermesExecutor(
  opts: HermesExecutorOptions = {}
): DispatchExecutor & {
  usage(): { day: string; calls: number; max: number };
} {
  const base = (
    opts.baseUrl ??
    process.env.HERMES_API_URL ??
    'http://127.0.0.1:8642/v1'
  ).replace(/\/+$/, '');
  const model =
    opts.model ?? process.env.HERMES_DISPATCH_MODEL ?? 'hermes-agent';
  const maxPerDay =
    opts.maxPerDay ?? Number(process.env.HERMES_DISPATCH_MAX_PER_DAY ?? 40);
  const maxTokens =
    opts.maxTokens ?? Number(process.env.HERMES_DISPATCH_MAX_TOKENS ?? 600);
  const timeoutMs =
    opts.timeoutMs ?? Number(process.env.HERMES_DISPATCH_TIMEOUT_MS ?? 120000);
  const doFetch = opts.fetchImpl ?? fetch;
  const now = opts.now ?? (() => new Date());
  let day = '';
  let calls = 0;

  const roll = () => {
    const d = now().toISOString().slice(0, 10);
    if (d !== day) {
      day = d;
      calls = 0;
    }
  };

  return {
    usage() {
      roll();
      return { day, calls, max: maxPerDay };
    },
    async execute(d, deps) {
      roll();
      if (calls >= maxPerDay) {
        throw new Error(
          `hermes daily cap reached (${maxPerDay} calls on ${day})`
        );
      }
      const key = opts.apiKey === undefined ? readHermesKey() : opts.apiKey;
      if (!key) throw new Error('hermes api key not configured');
      calls += 1;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      deps.signal?.addEventListener('abort', () => ctrl.abort());
      try {
        const res = await doFetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model,
            max_tokens: maxTokens,
            messages: [{ role: 'user', content: teamPrompt(d) }],
          }),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`hermes HTTP ${res.status}`);
        const body = (await res.json()) as {
          id?: string;
          choices?: Array<{ message?: { content?: string } }>;
          usage?: unknown;
        };
        return {
          output: {
            text: body.choices?.[0]?.message?.content ?? '',
            usage: body.usage ?? null,
            cap: { day, calls, max: maxPerDay },
          },
          trailRef: `hermes://${body.id ?? d.dispatchId}`,
        };
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
