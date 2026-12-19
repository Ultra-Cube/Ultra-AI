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
 * Tier-A skill classifier — deterministic keyword matcher implementing the
 * contract in `brain-stack/skills/ultra-ai-v2/skill-classifier/SKILL.md`.
 *
 * Produces the same JSON shape as the skill:
 *   { domain, intent, skills[], environment, confidence, model_req, reason }
 *
 * When confidence < 0.6 the contract calls for Tier-B LLM classification via
 * the gateway (`ultra-ai/auto`); `classify()` never makes that call itself —
 * callers may invoke the gateway and re-validate with
 * `SkillClassificationSchema`.
 */

import { z } from 'zod';

export const DOMAIN_VALUES = [
  'dev',
  'design',
  'docs',
  'ops',
  'business',
  'research',
  'media',
  'legal',
  'security',
  'qa',
  'meta',
] as const;

export type Domain = (typeof DOMAIN_VALUES)[number];

export const INTENT_VALUES = [
  'build',
  'fix',
  'explain',
  'audit',
  'plan',
  'deploy',
] as const;

export type Intent = (typeof INTENT_VALUES)[number];

export const SkillClassificationSchema = z.object({
  domain: z.enum(DOMAIN_VALUES),
  intent: z.enum(INTENT_VALUES),
  skills: z.array(z.string()).max(3),
  environment: z.string(),
  confidence: z.number().min(0).max(1),
  model_req: z.object({
    tier: z.enum(['local', 'default', 'strong']),
    reason: z.string(),
  }),
  reason: z.string(),
});

export type SkillClassification = z.infer<typeof SkillClassificationSchema>;

/** domain → environment file stem under brain-stack/environments/. */
export const DOMAIN_TO_ENVIRONMENT: Record<Domain, string> = {
  dev: 'development',
  design: 'design',
  docs: 'research',
  ops: 'devops',
  business: 'business',
  research: 'research',
  media: 'editing',
  legal: 'business',
  security: 'security',
  qa: 'qa',
  meta: 'general',
};

/** Primary brain-stack skills per domain (from skill-classifier table). */
export const DOMAIN_SKILLS: Record<Domain, string[]> = {
  dev: ['contract-first-api', 'error-handling-patterns', 'refactor-clean-code'],
  design: ['design-system', 'accessibility', 'ui-ux-pro-max'],
  docs: ['doc-architect', 'agents-md', 'readme'],
  ops: ['docker-patterns', 'deployment-procedures', 'monitoring-stack'],
  business: ['legal-advisor', 'contract-review', 'pitch-deck'],
  research: ['deep-research', 'citation-management', 'market-research'],
  media: ['video-editing', 'ffmpeg', 'remotion'],
  legal: ['legal-advisor', 'contract-review', 'compliance'],
  security: ['security-review', 'threat-model', 'sast-audit'],
  qa: ['e2e-testing', 'testing-patterns', 'playwright'],
  meta: ['skill-authoring', 'ask-with-options'],
};

interface DomainRule {
  domain: Domain;
  keywords: RegExp[];
}

const DOMAIN_RULES: DomainRule[] = [
  {
    domain: 'security',
    keywords: [
      /\b(security|vulnerab|exploit|pentest|cve-|owasp|injection|xss|csrf|sqli|auth(?:entication|orization)? bypass|secret|credential|threat model|hardening)\b/i,
    ],
  },
  {
    domain: 'legal',
    keywords: [
      /\b(contract|agreement|terms of service|\btos\b|clause|lawsuit|gdpr|hipaa|compliance|liability|nda|license review)\b/i,
    ],
  },
  {
    domain: 'qa',
    keywords: [
      /\b(qa|quality assurance|test|e2e|playwright|regression|coverage|verify|bug reprodu|flaky)\b/i,
    ],
  },
  {
    domain: 'ops',
    keywords: [
      /\b(deploy|docker|kubernetes|k8s|server|service|restart|logs?|monitor|ci\/cd|pipeline|infra|terraform|port|dev-?stack|systemd)\b/i,
    ],
  },
  {
    domain: 'design',
    keywords: [
      /\b(ui|ux|design|mockup|wireframe|layout|color|font|typograph|tailwind|css|figma|component style|dashboard look|dark mode|landing page)\b/i,
    ],
  },
  {
    domain: 'media',
    keywords: [
      /\b(video|audio|image|ffmpeg|thumbnail|render|animation|3d|three\.?js|remotion|screenshot|podcast|transcri)\b/i,
    ],
  },
  {
    domain: 'business',
    keywords: [
      /\b(business|customer|invoice|pricing|revenue|sales|marketing|seo|growth|product strategy|roadmap|kpi)\b/i,
    ],
  },
  {
    domain: 'research',
    keywords: [
      /\b(research|compare|comparison|analyz|investigat|benchmark|survey|study|literature|find out|deep dive|evaluate options)\b/i,
    ],
  },
  {
    domain: 'docs',
    keywords: [
      /\b(document|readme|docs?|guide|tutorial|write[- ]?up|explain the docs|changelog|documentation)\b/i,
    ],
  },
  {
    domain: 'meta',
    keywords: [
      /\b(skill|agent|workflow|orchestrat|how do i|setup|configure the (system|stack)|meta)\b/i,
    ],
  },
  {
    domain: 'dev',
    keywords: [
      /\b(code|api|endpoint|bug|fix|implement|typescript|javascript|function|refactor|build|compile|error|stack ?trace|route|component|database|sql|git|commit|pr|pull request|package|npm|node|python|rust|golang|test|lint|type-?check)\b/i,
    ],
  },
];

const INTENT_RULES: { intent: Intent; re: RegExp }[] = [
  {
    intent: 'deploy',
    re: /\b(deploy|release|migrate|roll ?out|ship|publish)\b/i,
  },
  {
    intent: 'audit',
    re: /\b(audit|review|check|scan|inspect|verify|assess)\b/i,
  },
  {
    intent: 'plan',
    re: /\b(plan|design|architect|approach|strategy|roadmap|outline)\b/i,
  },
  {
    intent: 'fix',
    re: /\b(fix|bug|error|broken|fail|crash|regression|patch)\b/i,
  },
  { intent: 'explain', re: /^(what|how|why|explain|describe|tell me)\b/i },
  {
    intent: 'build',
    re: /\b(build|create|add|implement|make|write|generate|scaffold)\b/i,
  },
];

function matchDomain(text: string): { domain: Domain; hits: number }[] {
  const out: { domain: Domain; hits: number }[] = [];
  for (const rule of DOMAIN_RULES) {
    const hits = rule.keywords.reduce(
      (n, re) => n + (re.test(text) ? 1 : 0),
      0
    );
    if (hits > 0) out.push({ domain: rule.domain, hits });
  }
  return out.sort((a, b) => b.hits - a.hits);
}

function matchIntent(text: string): Intent {
  for (const rule of INTENT_RULES) {
    if (rule.re.test(text)) return rule.intent;
  }
  return 'build';
}

/**
 * Classify a request into domain/intent/skills/environment.
 * Deterministic Tier-A path — mirrors the skill-classifier SKILL.md contract.
 */
export function classify(request: string): SkillClassification {
  const text = (request ?? '').trim();
  const ranked = matchDomain(text);
  const words = text.split(/\s+/).filter(Boolean).length;

  if (ranked.length === 0 || words < 3) {
    return {
      domain: 'meta',
      intent: 'explain',
      skills: DOMAIN_SKILLS.meta.slice(0, 1),
      environment: DOMAIN_TO_ENVIRONMENT.meta,
      confidence: 0.3,
      model_req: { tier: 'local', reason: 'no domain signal — cheapest tier' },
      reason: 'no domain keywords matched; fallback to meta/general-chat',
    };
  }

  const top = ranked[0];
  const second = ranked[1];
  // Confidence: base on hit margin; multi-domain ambiguity lowers it.
  let confidence = Math.min(0.95, 0.5 + top.hits * 0.15);
  if (second && second.hits >= top.hits)
    confidence = Math.min(confidence, 0.55);
  if (top.hits === 1 && words < 10) confidence = Math.min(confidence, 0.5);

  const skills = DOMAIN_SKILLS[top.domain].slice(0, 2);
  const intent = matchIntent(text);
  const tier: 'local' | 'default' | 'strong' =
    intent === 'audit' || top.domain === 'security' || top.domain === 'legal'
      ? 'strong'
      : intent === 'explain' && words < 40
        ? 'local'
        : 'default';

  return {
    domain: top.domain,
    intent,
    skills,
    environment: DOMAIN_TO_ENVIRONMENT[top.domain],
    confidence: Number(confidence.toFixed(2)),
    model_req: {
      tier,
      reason: `domain=${top.domain} intent=${intent} hits=${top.hits}`,
    },
    reason: `matched ${top.domain} (${top.hits} keyword group${top.hits > 1 ? 's' : ''}) → env=${DOMAIN_TO_ENVIRONMENT[top.domain]}`,
  };
}
