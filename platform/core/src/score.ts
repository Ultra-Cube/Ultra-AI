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
 * Deterministic complexity scorer — Tier-A path of the CP-W routing pipeline.
 *
 * Implements the rubric documented in
 * `brain-stack/skills/ultra-ai-v2/complexity-evaluator/SKILL.md` so that
 * runtimes which cannot call this package still get identical scores.
 * Zero LLM calls; every signal is inspectable.
 */

export type ComplexityBand = 'trivial' | 'standard' | 'complex';

export interface ComplexityScore {
  /** 0-100. */
  score: number;
  band: ComplexityBand;
  /** Human-readable signal labels that contributed points. */
  signals: string[];
  /** Max skills the classifier may attach (0-3). */
  max_skills: number;
  /** Whether a00-orchestrator may fan out to sub-agents (score >= 66). */
  subagent_allowed: boolean;
  /** One-line rationale. */
  reason: string;
}

export interface ScoreOptions {
  /** Optional domain hint (e.g. from a prior classification pass). */
  domain?: string;
}

const RISK_RE =
  /\b(delete|deploy|migrate|migration|payment|prod(uction)?|credential|secret|drop|truncate|rm -rf)\b/i;
const SIMPLE_RE = /\b(simple|quick|just|one[- ]liner|typo|rename)\b/i;
const CROSS_RE =
  /\b(across|multiple (services|repos|packages|modules)|monorepo|end[- ]to[- ]end|integration between|whole (codebase|repo|system))\b/i;
const STEP_RE = /^\s*(\d+[.)]|[-*•])\s+\S/gm;
const FILE_RE =
  /[\w./-]+\.(ts|tsx|js|jsx|py|rs|go|java|md|ya?ml|json|sql|css|html)\b/g;

function bandFor(score: number): ComplexityBand {
  if (score <= 30) return 'trivial';
  if (score <= 65) return 'standard';
  return 'complex';
}

/**
 * Score a raw user request 0-100 using cheap deterministic signals.
 * When in doubt the score rounds down (cheaper routing).
 */
export function scoreComplexity(
  request: string,
  opts: ScoreOptions = {}
): ComplexityScore {
  const text = request ?? '';
  const signals: string[] = [];
  let score = 0;

  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words > 200) {
    score += 10;
    signals.push('length>200w');
  }

  const steps = text.match(STEP_RE);
  if (steps && steps.length >= 3) {
    score += 15;
    signals.push(`steps>=${steps.length}`);
  }

  const files = new Set(text.match(FILE_RE) ?? []);
  if (files.size >= 3) {
    score += 15;
    signals.push(`files>=${files.size}`);
  }

  if (RISK_RE.test(text)) {
    score += 20;
    signals.push('risk-keyword');
  }

  if (opts.domain === 'security' || opts.domain === 'legal') {
    score += 15;
    signals.push(`domain:${opts.domain}`);
  }

  if (CROSS_RE.test(text)) {
    score += 15;
    signals.push('cross-scope');
  }

  if (SIMPLE_RE.test(text) && words < 60) {
    score = Math.min(score, 30);
    signals.push('simple-cap');
  }

  score = Math.max(0, Math.min(100, score));
  const band = bandFor(score);
  const max_skills = band === 'trivial' ? 1 : band === 'standard' ? 2 : 3;

  return {
    score,
    band,
    signals,
    max_skills,
    subagent_allowed: score >= 66,
    reason:
      signals.length > 0
        ? `score=${score} band=${band} via ${signals.join(', ')}`
        : `score=${score} band=${band} no signals — trivial request`,
  };
}
