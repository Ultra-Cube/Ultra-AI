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

import crypto from 'node:crypto';

export const AUTO_MODEL = 'ultra-ai/auto';
export const MODEL_PREFIX = 'ultra-ai/';
export const MAX_TOKENS_CAP = 4096;

const ROLES = new Set(['system', 'user', 'assistant', 'tool']);

export interface ChatBody {
  model: string;
  messages: { role: string; content: unknown; [k: string]: unknown }[];
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
}

export function errorBody(message: string, type: string) {
  return { error: { message, type, code: type } };
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** True when no key is configured, or the Bearer token matches it. */
export function authorized(header: string | undefined, key?: string): boolean {
  if (!key) return true;
  const m = /^Bearer\s+(.+)$/i.exec(header ?? '');
  return Boolean(m) && safeEqual(m![1].trim(), key);
}

export function validateChatBody(
  input: unknown
): { ok: true; body: ChatBody } | { ok: false; error: string } {
  if (!input || typeof input !== 'object')
    return { ok: false, error: 'body must be a JSON object' };
  const b = input as Record<string, unknown>;
  if (typeof b.model !== 'string' || !b.model || b.model.length > 120)
    return { ok: false, error: "'model' must be a string up to 120 chars" };
  if (!Array.isArray(b.messages) || b.messages.length === 0)
    return { ok: false, error: "'messages' must be a non-empty array" };
  for (const m of b.messages as Record<string, unknown>[]) {
    if (
      !m ||
      typeof m !== 'object' ||
      typeof m.role !== 'string' ||
      !ROLES.has(m.role)
    )
      return {
        ok: false,
        error: 'each message needs role system|user|assistant|tool',
      };
    if (typeof m.content !== 'string' && !Array.isArray(m.content))
      return {
        ok: false,
        error: 'message content must be a string or an array',
      };
  }
  if (b.stream !== undefined && typeof b.stream !== 'boolean')
    return { ok: false, error: "'stream' must be boolean" };
  if (
    b.temperature !== undefined &&
    (typeof b.temperature !== 'number' || !Number.isFinite(b.temperature))
  )
    return { ok: false, error: "'temperature' must be a number" };
  if (
    b.max_tokens !== undefined &&
    (typeof b.max_tokens !== 'number' ||
      !Number.isInteger(b.max_tokens) ||
      b.max_tokens < 1)
  )
    return { ok: false, error: "'max_tokens' must be a positive integer" };
  return { ok: true, body: b as unknown as ChatBody };
}
