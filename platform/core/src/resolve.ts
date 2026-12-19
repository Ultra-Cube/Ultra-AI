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
 * resolve.ts — the brain-stack router (design doc §3, W-5).
 *
 * `resolveRoute(request, opts)` is the single Tier-A entry point:
 *   classify → score → environment → model family → subagent hint → RouteDecision
 *
 * It performs NO LLM calls. When classification confidence < 0.6 the returned
 * decision carries `needs_llm_fallback: true` so the caller can escalate to
 * the gateway (skill-classifier Tier-B, model `ultra-ai/auto`).
 */

import { join } from 'node:path';

import {
  classify,
  DOMAIN_VALUES,
  type Domain,
  type SkillClassification,
} from './classify';
import {
  loadEnvironment,
  loadModelZoo,
  type EnvironmentSpec,
  type ModelCandidate,
  type ModelZoo,
} from './registry';
import {
  appendDecision,
  readDecision,
  toDecisionRecord,
  type RouteDecision,
} from './route-decision';
import { scoreComplexity, type ComplexityScore } from './score';

export interface ResolveOptions {
  /** Repository root containing brain-stack/. Required for env/model lookups. */
  repoRoot: string;
  /** Pre-computed classification (skips Tier-A classify). */
  classification?: SkillClassification;
  /** Pre-computed complexity score. */
  complexity?: ComplexityScore;
  /** Override target domain (bypasses keyword classification). */
  domain?: string;
  /** Data classification for model data_class gating: public|internal|confidential. */
  dataClass?: 'public' | 'internal' | 'confidential';
  /** Persist the decision to the route ledger (default true). */
  log?: boolean;
  /** Injectable clock for deterministic tests. */
  now?: Date;
}

export interface ResolveResult {
  decision: RouteDecision;
  /** True when the request should be re-classified by an LLM (Tier-B). */
  needs_llm_fallback: boolean;
}

/**
 * Pick a model family + candidate from model-zoo for a tier/domain/complexity.
 * Family order follows the skill-classifier model_req table, then model-zoo
 * candidates are filtered by max_complexity and data_class.
 */
export function selectModelForRoute(
  zoo: ModelZoo,
  classification: SkillClassification,
  complexity: ComplexityScore,
  dataClass?: string
): RouteDecision['model_req'] {
  const tier = classification.model_req.tier;
  const familyPref =
    tier === 'local'
      ? 'ollama'
      : tier === 'strong'
        ? 'claude'
        : tier === 'default'
          ? 'auto'
          : 'llm';

  // Ordered family preference: requested family first, then fallbacks.
  const familyOrder = [
    familyPref,
    'llm',
    'auto',
    'ollama',
    'claude',
    'openai',
    'gemini',
  ];
  const seen = new Set<string>();
  const ordered = familyOrder.filter((f) => {
    if (seen.has(f) || !zoo.families[f]?.length) return false;
    seen.add(f);
    return true;
  });

  const bandComplexity = complexity.band;
  // Map band → max_complexity ceiling accepted by candidates.
  const acceptedCeilings =
    bandComplexity === 'trivial'
      ? ['low', 'medium', 'high']
      : bandComplexity === 'standard'
        ? ['medium', 'high']
        : ['high'];

  const candidates: ModelCandidate[] = [];
  for (const fam of ordered) {
    for (const c of zoo.families[fam] ?? []) {
      if (c.status && c.status !== 'available' && c.status !== 'planned')
        continue;
      if (c.max_complexity && !acceptedCeilings.includes(c.max_complexity)) {
        continue;
      }
      if (dataClass && c.data_class && c.data_class !== dataClass) continue;
      candidates.push(c);
    }
  }

  // Prefer candidates whose specialties/strengths mention the domain.
  const domain = classification.domain;
  const preferred = candidates.find(
    (c) =>
      (c.specialties ?? []).some(
        (s) => s === domain || domain.includes(s) || s.includes(domain)
      ) || (c.strengths ?? []).some((s) => s === domain)
  );
  const chosen = preferred ?? candidates[0] ?? null;

  return {
    tier,
    family: chosen?.family ?? familyPref,
    candidate_id: chosen?.id ?? null,
    candidates: candidates.slice(0, 5).map((c) => c.id),
    runtime: chosen?.runtime ?? null,
    reason: chosen
      ? `family=${chosen.family} candidate=${chosen.id} tier=${tier} domain=${domain}`
      : `no zoo candidates for tier=${tier}; family preference=${familyPref}`,
  };
}

/**
 * Suggest subagent profiles for complex requests (design doc §6).
 * Only allowed when complexity.subagent_allowed (score >= 66).
 */
export function suggestSubagents(
  classification: SkillClassification,
  complexity: ComplexityScore
): RouteDecision['subagent'] {
  if (!complexity.subagent_allowed) {
    return {
      allowed: false,
      suggested_profiles: [],
      reason: `complexity=${complexity.score} < 66 — single-agent execution`,
    };
  }
  const byDomain: Record<string, string[]> = {
    dev: ['backend-architect', 'test-automator'],
    design: ['frontend-developer', 'security-auditor'],
    qa: ['test-automator', 'backend-architect'],
    ops: ['backend-architect', 'security-auditor'],
    security: ['security-auditor', 'backend-architect'],
    research: ['backend-architect'],
    docs: ['test-automator'],
    business: [],
    media: [],
    legal: ['security-auditor'],
    meta: [],
  };
  const profiles = (byDomain[classification.domain] ?? []).slice(0, 2);
  return {
    allowed: profiles.length > 0,
    suggested_profiles: profiles,
    reason:
      profiles.length > 0
        ? `complexity=${complexity.score} band=${complexity.band} → fan-out candidates for domain=${classification.domain}`
        : `complexity=${complexity.score} but no subagent profiles mapped for domain=${classification.domain}`,
  };
}

/**
 * Resolve a routing decision for a free-text request.
 * Returns the decision and whether Tier-B LLM classification is advised.
 */
export function resolveRoute(
  request: string,
  opts: ResolveOptions
): ResolveResult {
  const { repoRoot } = opts;
  const now = opts.now ?? new Date();

  // 1. classification (Tier-A deterministic, or caller-supplied)
  let classification = opts.classification ?? classify(request);
  if (
    opts.domain &&
    (DOMAIN_VALUES as readonly string[]).includes(opts.domain) &&
    classification.domain !== opts.domain
  ) {
    classification = { ...classification, domain: opts.domain as Domain };
  }

  // 2. complexity score
  const complexity =
    opts.complexity ??
    scoreComplexity(request, { domain: classification.domain });

  // 3. environment
  const envName = classification.environment || 'general';
  const env: EnvironmentSpec | null = loadEnvironment(repoRoot, envName);
  const environment = {
    name: env?.name ?? envName,
    path:
      env?.path ??
      join(repoRoot, 'brain-stack', 'environments', `${envName}.md`),
    token_budget: env?.token_budget ?? null,
  };

  // 4. model
  const zoo = loadModelZoo(repoRoot);
  const modelReq = zoo
    ? selectModelForRoute(zoo, classification, complexity, opts.dataClass)
    : {
        tier: classification.model_req.tier,
        family: 'llm',
        candidate_id: null,
        candidates: [],
        runtime: null,
        reason: 'model-zoo.yaml not found — family preference only',
      };

  // 5. subagent
  const subagent = suggestSubagents(classification, complexity);

  // 6. decision record
  const decision = toDecisionRecord(
    classification,
    complexity,
    environment,
    modelReq,
    subagent,
    request,
    now
  );

  if (opts.log !== false) {
    appendDecision(repoRoot, decision);
  }

  return {
    decision,
    needs_llm_fallback: decision.needs_llm_fallback,
  };
}

/**
 * explainRoute(id) — fetch a stored decision's rationale by id.
 * Returns null when the id is unknown.
 */
export function explainRoute(
  repoRoot: string,
  id: string
): RouteDecision | null {
  return readDecision(repoRoot, id);
}
