#!/usr/bin/env node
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
 * model-eval.mjs — P3.3 small model-eval harness.
 * Runs a fixed 5-prompt set against local Ollama models and writes
 * docs/audit/model-eval-<date>.md (pass/fail per prompt, latency, tokens/s).
 * Usage: node scripts/model-eval.mjs [--models=a,b] [--max-gb=5] [--timeout=240]
 *        [--ollama=http://localhost:11434] [--out=<file>]
 * Default models: every model in /api/tags whose size is <= --max-gb (big
 * models such as qwen3.8:27b are skipped on CPU hosts unless named).
 * Exit 1 when no model could be evaluated.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, def) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : def;
};
const OLLAMA = arg('ollama', 'http://localhost:11434');
const TIMEOUT_MS = Number(arg('timeout', '240')) * 1000;
const MAX_GB = Number(arg('max-gb', '5'));
const date = new Date().toISOString().slice(0, 10);
const OUT = resolve(
  arg('out', join(ROOT, 'docs', 'audit', `model-eval-${date}.md`))
);

/** Fixed prompt set: each has a deterministic checker. */
export const PROMPTS = [
  {
    id: 'arith',
    area: 'reasoning',
    prompt: 'What is 17 * 23? Answer with the number only.',
    check: (t) => /\b391\b/.test(t),
  },
  {
    id: 'capital',
    area: 'knowledge',
    prompt: 'What is the capital of Egypt? Answer in one word.',
    check: (t) => /cairo/i.test(t),
  },
  {
    id: 'json',
    area: 'instruction-following',
    prompt:
      'Reply with only a JSON object with keys "name" (string) and "age" (number) for a person called Sara aged 30. No prose.',
    check: (t) => {
      const m = t.match(/\{[\s\S]*\}/);
      if (!m) return false;
      try {
        const o = JSON.parse(m[0]);
        return typeof o.name === 'string' && typeof o.age === 'number';
      } catch {
        return false;
      }
    },
  },
  {
    id: 'code',
    area: 'code',
    prompt:
      'Write a JavaScript function named isPalindrome(s) that returns true if s reads the same backwards. Code only.',
    check: (t) => {
      const code = t.replace(/```(?:javascript|js)?/gi, '').replace(/```/g, '');
      try {
        const fn = new Function(`${code}\nreturn isPalindrome;`)();
        return fn('level') === true && fn('abc') === false;
      } catch {
        return false;
      }
    },
  },
  {
    id: 'arabic',
    area: 'multilingual',
    prompt: 'ترجم إلى الإنجليزية: "صباح الخير". أجب بالترجمة فقط.',
    check: (t) => /good\s+morning/i.test(t),
  },
];

const strip = (t) => t.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

async function listModels() {
  const res = await fetch(`${OLLAMA}/api/tags`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`/api/tags HTTP ${res.status}`);
  return (await res.json()).models ?? [];
}

async function ask(model, prompt) {
  const t0 = Date.now();
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      model,
      stream: false,
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0, num_predict: 768 },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = await res.json();
  return {
    text: strip(j.message?.content ?? ''),
    ms: Date.now() - t0,
    tokens: j.eval_count ?? 0,
    evalNs: j.eval_duration ?? 0,
  };
}

async function main() {
  const tags = await listModels();
  const wanted = arg('models', '');
  const models = wanted
    ? wanted.split(',').filter(Boolean)
    : tags
        .filter((m) => m.size / 1e9 <= MAX_GB && !/embed/i.test(m.name))
        .map((m) => m.name);
  const skipped = tags.map((m) => m.name).filter((n) => !models.includes(n));
  if (!models.length) {
    console.error('no models to evaluate');
    process.exit(1);
  }
  const results = [];
  for (const model of models) {
    const rows = [];
    for (const p of PROMPTS) {
      try {
        const r = await ask(model, p.prompt);
        rows.push({ id: p.id, area: p.area, pass: p.check(r.text), ...r });
      } catch (e) {
        rows.push({
          id: p.id,
          area: p.area,
          pass: false,
          text: '',
          ms: 0,
          tokens: 0,
          evalNs: 0,
          error: e instanceof Error ? e.message : String(e),
        });
      }
      const last = rows[rows.length - 1];
      console.log(
        `${model} ${p.id}: ${last.pass ? 'PASS' : 'FAIL'} ${last.ms}ms${last.error ? ' ' + last.error : ''}`
      );
    }
    results.push({ model, rows });
  }

  const esc = (s) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').slice(0, 60);
  const lines = [
    `# Model eval — ${date}`,
    '',
    `Generated by \`scripts/model-eval.mjs\` against ${OLLAMA}. Temperature 0, max 768 tokens, timeout ${TIMEOUT_MS / 1000}s per prompt. Prompt set: ${PROMPTS.map((p) => p.id).join(', ')}.`,
    '',
    '## Summary',
    '',
    '| Model | Passed | Avg latency (ms) | Tokens/s |',
    '| --- | --- | --- | --- |',
  ];
  for (const { model, rows } of results) {
    const ok = rows.filter((r) => r.pass).length;
    const done = rows.filter((r) => !r.error);
    const avg = done.length
      ? Math.round(done.reduce((a, r) => a + r.ms, 0) / done.length)
      : 0;
    const tok = done.reduce((a, r) => a + r.tokens, 0);
    const ns = done.reduce((a, r) => a + r.evalNs, 0);
    lines.push(
      `| ${model} | ${ok}/${rows.length} | ${avg} | ${ns ? (tok / (ns / 1e9)).toFixed(1) : 'n/a'} |`
    );
  }
  lines.push('', '## Per prompt', '');
  for (const { model, rows } of results) {
    lines.push(
      `### ${model}`,
      '',
      '| Prompt | Area | Result | ms | Answer (first 60 chars) |',
      '| --- | --- | --- | --- | --- |'
    );
    for (const r of rows) {
      lines.push(
        `| ${r.id} | ${r.area} | ${r.pass ? 'pass' : 'fail'} | ${r.ms} | ${r.error ? 'error: ' + esc(r.error) : esc(r.text)} |`
      );
    }
    lines.push('');
  }
  if (skipped.length)
    lines.push(
      `Not evaluated (over ${MAX_GB} GB or not selected): ${skipped.join(', ')}. Name them with \`--models=\` to include them.`,
      ''
    );
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, lines.join('\n'));
  console.log(`wrote ${OUT}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
