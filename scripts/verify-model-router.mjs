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
 * verify-model-router.mjs — CP-F / T-18.
 * Runs the "Pick model" Code node of platform/services/n8n-workflows/model-router.json
 * against live core-api data (/models/policy, /models/entries) with n8n's $-helpers stubbed,
 * for every model family. Exit 1 if the node throws.
 * Usage: node scripts/verify-model-router.mjs [api-base]
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const API = process.argv[2] ?? 'http://localhost:4000';
const wf = JSON.parse(
  readFileSync(
    join(ROOT, 'platform/services/n8n-workflows/model-router.json'),
    'utf8'
  )
);
const code = wf.nodes.find((n) => n.name === 'Pick model').parameters.jsCode;

const get = async (p) => (await fetch(API + p)).json();
const policy = await get('/models/policy');
const entries = await get('/models/entries');
const families = [...new Set(entries.entries.map((e) => e.family))];

const run = new Function('$', '$input', code);
let failed = 0;
console.log('family | model | tier | reason');
for (const family of families) {
  const nodes = {
    Webhook: { first: () => ({ json: { body: { family } } }) },
    'Fetch policy': { first: () => ({ json: policy }) },
  };
  try {
    const [{ json }] = run((name) => nodes[name], {
      first: () => ({ json: entries }),
    });
    console.log(`${family} | ${json.model} | ${json.tier} | ${json.reason}`);
  } catch (e) {
    failed++;
    console.log(`${family} | ERROR ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
