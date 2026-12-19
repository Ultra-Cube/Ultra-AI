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

import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { getCapabilities } from '../src/capabilities';
import { classify } from '../src/classify';
import {
  loadEnvironment,
  loadModelZoo,
  listEnvironments,
} from '../src/registry';
import {
  resolveRoute,
  explainRoute,
  selectModelForRoute,
  suggestSubagents,
} from '../src/resolve';
import { RouteDecisionSchema } from '../src/route-decision';
import { scoreComplexity } from '../src/score';

/** Build a minimal repo root with brain-stack artifacts for resolver tests. */
function fakeRepo(): string {
  const root = mkdtempSync(join(tmpdir(), 'ultra-core-'));
  const dirs = [
    'brain-stack/environments',
    'brain-stack/models',
    'brain-stack/capabilities',
    'brain-stack/memory/project',
  ];
  for (const d of dirs) mkdirSync(join(root, d), { recursive: true });

  writeFileSync(
    join(root, 'brain-stack/environments/development.md'),
    '---\nname: development\ndomain: dev\ntoken_budget: 8000\n---\n# dev env\n'
  );
  writeFileSync(
    join(root, 'brain-stack/environments/general.md'),
    '---\nname: general\ndomain: meta\ntoken_budget: 4000\n---\n# general env\n'
  );
  writeFileSync(
    join(root, 'brain-stack/models/model-zoo.yaml'),
    [
      'families:',
      '  ollama:',
      '    candidates:',
      '      - id: local-small',
      '        runtime: ollama',
      '        status: available',
      '        max_complexity: medium',
      '        cost_tier: local',
      '        data_class: public',
      '        specialties: [dev]',
      '  llm:',
      '    candidates:',
      '      - id: cheap-default',
      '        runtime: openai',
      '        status: available',
      '        max_complexity: high',
      '        cost_tier: cheap',
      '        data_class: internal',
      '      - id: premium-strong',
      '        runtime: anthropic',
      '        status: available',
      '        max_complexity: high',
      '        cost_tier: premium',
      '        data_class: confidential',
      '        specialties: [security]',
      'routing:',
      '  default_family: llm',
      '',
    ].join('\n')
  );
  writeFileSync(
    join(root, 'brain-stack/capabilities/capability-map.yaml'),
    [
      'schema_version: "1.0"',
      'entries:',
      '  - id: meta.routing',
      '    skills: [skill-classifier]',
      '    agents: [a00-orchestrator]',
      '    environments: [general]',
      '  - id: dev.api',
      '    skills: [contract-first-api]',
      '    environments: [development]',
      '',
    ].join('\n')
  );
  return root;
}

describe('scoreComplexity', () => {
  it('scores a trivial request as trivial band', () => {
    const s = scoreComplexity('what is 2+2');
    expect(s.score).toBeLessThanOrEqual(30);
    expect(s.band).toBe('trivial');
    expect(s.subagent_allowed).toBe(false);
  });

  it('raises score with multi-domain signals', () => {
    const simple = scoreComplexity('fix the typo in the readme');
    const complex = scoreComplexity(
      'migrate the payments service to kubernetes, update the database schema, write tests and deploy to production with rollback plan'
    );
    expect(complex.score).toBeGreaterThan(simple.score);
  });

  it('allows subagents only at complex band', () => {
    const s = scoreComplexity(
      '1. audit auth.ts for vulnerabilities\n2. fix the migration in db.ts\n3. deploy api.ts across staging and production with rollback and monitoring coverage',
      { domain: 'security' }
    );
    expect(s.band).toBe('complex');
    expect(s.subagent_allowed).toBe(true);
  });
});

describe('classify', () => {
  it('classifies a dev request into development env', () => {
    const c = classify('fix the typescript bug in the api endpoint');
    expect(c.domain).toBe('dev');
    expect(c.environment).toBe('development');
    expect(c.skills.length).toBeGreaterThan(0);
    expect(c.confidence).toBeGreaterThan(0);
  });

  it('classifies security requests with strong model tier', () => {
    const c = classify('audit the security vulnerability in authentication');
    expect(c.domain).toBe('security');
    expect(c.environment).toBe('security');
    expect(c.model_req.tier).toBe('strong');
  });

  it('falls back to meta with low confidence on empty input', () => {
    const c = classify('');
    expect(c.domain).toBe('meta');
    expect(c.confidence).toBeLessThan(0.6);
  });
});

describe('registry loaders', () => {
  it('lists environments and loads a spec', () => {
    const root = fakeRepo();
    expect(listEnvironments(root)).toEqual(['development', 'general']);
    const env = loadEnvironment(root, 'development');
    expect(env?.token_budget).toBe(8000);
    expect(loadEnvironment(root, 'missing')).toBeNull();
  });

  it('loads model zoo families and candidates', () => {
    const root = fakeRepo();
    const zoo = loadModelZoo(root);
    expect(zoo?.default_family).toBe('llm');
    expect(zoo?.families.ollama[0].id).toBe('local-small');
    expect(zoo?.families.llm).toHaveLength(2);
  });

  it('loads capability map entries', () => {
    const root = fakeRepo();
    const map = getCapabilities(root);
    expect(map?.entries).toHaveLength(2);
    expect(map?.entries[0].id).toBe('meta.routing');
  });
});

describe('resolveRoute', () => {
  it('produces a schema-valid decision and writes the ledger', () => {
    const root = fakeRepo();
    const { decision, needs_llm_fallback } = resolveRoute(
      'fix the typescript bug in the api endpoint and add input validation',
      { repoRoot: root, now: new Date('2026-01-01T00:00:00Z') }
    );
    expect(() => RouteDecisionSchema.parse(decision)).not.toThrow();
    expect(decision.environment.name).toBe('development');
    expect(decision.environment.token_budget).toBe(8000);
    expect(decision.model_req.tier).toBeDefined();
    expect(decision.rationale.length).toBeGreaterThan(0);
    expect(needs_llm_fallback).toBe(decision.needs_llm_fallback);

    const back = explainRoute(root, decision.id);
    expect(back?.id).toBe(decision.id);
    expect(back?.rationale).toEqual(decision.rationale);
  });

  it('flags Tier-B fallback for low-confidence classifications', () => {
    const root = fakeRepo();
    const { needs_llm_fallback } = resolveRoute('hi', {
      repoRoot: root,
      log: false,
    });
    expect(needs_llm_fallback).toBe(true);
  });

  it('honours log:false (no ledger write)', () => {
    const root = fakeRepo();
    const { decision } = resolveRoute('explain how the api works', {
      repoRoot: root,
      log: false,
    });
    expect(explainRoute(root, decision.id)).toBeNull();
  });

  it('respects dataClass gating on candidates', () => {
    const root = fakeRepo();
    const zoo = loadModelZoo(root)!;
    const cls = classify('fix api bug');
    const score = scoreComplexity('fix api bug');
    const pub = selectModelForRoute(zoo, cls, score, 'public');
    // public data may still pick internal candidates? policy: exact match required when set
    const conf = selectModelForRoute(zoo, cls, score, 'confidential');
    expect(conf.candidate_id).toBe('premium-strong');
    expect(pub.candidates.length).toBeGreaterThan(0);
  });
});

describe('suggestSubagents', () => {
  it('denies subagents below the complexity threshold', () => {
    const s = suggestSubagents(classify('fix bug'), scoreComplexity('fix bug'));
    expect(s.allowed).toBe(false);
  });
});
