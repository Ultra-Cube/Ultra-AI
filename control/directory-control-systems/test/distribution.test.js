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

'use strict';
// Guards the distribution domain: the tracked repo must carry the releases/ and
// templates/ folders the DCS distribution controller checks (P2.10 / U11).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { resolveRepoRoot } = require('../lib/repo-root');

const root = resolveRepoRoot(__dirname);
const dist = path.join(root, 'distribution');

test('distribution has releases, assets and templates', () => {
  for (const d of ['releases', 'assets', 'templates']) {
    assert.ok(fs.statSync(path.join(dist, d)).isDirectory(), `${d} missing`);
  }
});

test('distribution health check reports healthy', async () => {
  const origLog = console.log;
  console.log = () => {};
  try {
    const DistributionController = require('../controllers/distribution-controller');
    const health = await new DistributionController().healthCheck();
    assert.strictEqual(health.status, 'healthy', JSON.stringify(health));
  } finally {
    console.log = origLog;
  }
});

test('each template has a valid template.json', () => {
  const tdir = path.join(dist, 'templates');
  const names = fs
    .readdirSync(tdir)
    .filter((n) => fs.statSync(path.join(tdir, n)).isDirectory());
  assert.ok(names.length >= 4);
  for (const n of names) {
    const meta = JSON.parse(
      fs.readFileSync(path.join(tdir, n, 'template.json'), 'utf8')
    );
    assert.strictEqual(meta.name, n);
    assert.ok(Array.isArray(meta.files));
  }
});
