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
 * RouteDecision schema — zod contract for every routing verdict emitted by
 * `resolveRoute()`. Decisions are appended as JSONL to
 * `brain-stack/memory/project/route-ledger.jsonl` (relative to repoRoot) so
 * `explainRoute(id)` can reconstruct the rationale later.
 */

import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { z } from 'zod';

import type { SkillClassification } from './classify';
import type { ComplexityScore } from './score';

export const RouteDecisionSchema = z.object({
  /** Unique decision id: rt-<iso-ts>-<rand8>. */
  id: z.string(),
  created_at: z.string(),
  /** Truncated request text (first 200 chars) — never full payloads. */
  request_preview: z.string(),
  classification: z.object({
    domain: z.string(),
    intent: z.string(),
    confidence: z.number(),
    environment: z.string(),
    skills: z.array(z.string()),
  }),
  complexity: z.object({
    score: z.number(),
    band: z.enum(['trivial', 'standard', 'complex']),
    max_skills: z.number(),
    subagent_allowed: z.boolean(),
    signals: z.array(z.string()),
  }),
  environment: z.object({
    name: z.string(),
    path: z.string(),
    token_budget: z.number().nullable(),
  }),
  model_req: z.object({
    tier: z.enum(['local', 'default', 'strong']),
    family: z.string(),
    candidate_id: z.string().nullable(),
    candidates: z.array(z.string()),
    runtime: z.string().nullable(),
    reason: z.string(),
  }),
  subagent: z.object({
    allowed: z.boolean(),
    suggested_profiles: z.array(z.string()),
    reason: z.string(),
  }),
  /** Ordered human-readable explanation of every choice made. */
  rationale: z.array(z.string()),
  /** Tier-B flag: true when classifier confidence < 0.6 and an LLM pass is advised. */
  needs_llm_fallback: z.boolean(),
});

export type RouteDecision = z.infer<typeof RouteDecisionSchema>;

export interface RouteLogEntry {
  id: string;
  created_at: string;
  decision: RouteDecision;
}

export function ledgerPath(repoRoot: string): string {
  return join(
    repoRoot,
    'brain-stack',
    'memory',
    'project',
    'route-ledger.jsonl'
  );
}

/** Append a validated decision to the route ledger (JSONL). */
export function appendDecision(
  repoRoot: string,
  decision: RouteDecision
): void {
  const path = ledgerPath(repoRoot);
  mkdirSync(dirname(path), { recursive: true });
  const entry: RouteLogEntry = {
    id: decision.id,
    created_at: decision.created_at,
    decision,
  };
  appendFileSync(path, JSON.stringify(entry) + '\n', 'utf8');
}

/** Read back a decision by id; returns null when absent or ledger missing. */
export function readDecision(
  repoRoot: string,
  id: string
): RouteDecision | null {
  const path = ledgerPath(repoRoot);
  if (!existsSync(path)) return null;
  const lines = readFileSync(path, 'utf8').split('\n').filter(Boolean);
  for (const line of lines) {
    try {
      const entry = JSON.parse(line) as RouteLogEntry;
      if (entry.id === id || entry.decision?.id === id) return entry.decision;
    } catch {
      // skip malformed lines
    }
  }
  return null;
}

export function newDecisionId(now: Date = new Date()): string {
  const ts = now.toISOString().replace(/[:.]/g, '-');
  return `rt-${ts}-${randomUUID().slice(0, 8)}`;
}

export function preview(text: string, max = 200): string {
  const t = (text ?? '').replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1) + '…';
}

export function toDecisionRecord(
  classification: SkillClassification,
  complexity: ComplexityScore,
  environment: { name: string; path: string; token_budget: number | null },
  modelReq: RouteDecision['model_req'],
  subagent: RouteDecision['subagent'],
  requestText: string,
  now: Date = new Date()
): RouteDecision {
  const rationale: string[] = [
    `domain=${classification.domain} intent=${classification.intent} confidence=${classification.confidence}`,
    `complexity=${complexity.score}/${complexity.band} signals=[${complexity.signals.join(',') || 'none'}]`,
    `environment=${environment.name} budget=${environment.token_budget ?? 'unbounded'}`,
    `skills=[${classification.skills.join(', ') || 'none'}] (max ${complexity.max_skills})`,
    `model tier=${modelReq.tier} family=${modelReq.family} candidate=${modelReq.candidate_id ?? 'none'}`,
    `subagent=${subagent.allowed ? 'allowed' : 'denied'} profiles=[${subagent.suggested_profiles.join(', ') || 'none'}]`,
  ];
  if (classification.confidence < 0.6) {
    rationale.push(
      'confidence<0.6 → Tier-B LLM classification advised via gateway ultra-ai/auto'
    );
  }
  return RouteDecisionSchema.parse({
    id: newDecisionId(now),
    created_at: now.toISOString(),
    request_preview: preview(requestText),
    classification: {
      domain: classification.domain,
      intent: classification.intent,
      confidence: classification.confidence,
      environment: classification.environment,
      skills: classification.skills.slice(0, complexity.max_skills),
    },
    complexity: {
      score: complexity.score,
      band: complexity.band,
      max_skills: complexity.max_skills,
      subagent_allowed: complexity.subagent_allowed,
      signals: complexity.signals,
    },
    environment,
    model_req: modelReq,
    subagent,
    rationale,
    needs_llm_fallback: classification.confidence < 0.6,
  });
}
