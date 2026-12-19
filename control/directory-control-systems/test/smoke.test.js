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

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const dcsDir = path.resolve(__dirname, '..');
const mainJs = path.join(dcsDir, 'main.js');
const { resolveRepoRoot } = require('../lib/repo-root');

function makeFakeRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dcs-'));
  fs.writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'fake', workspaces: ['x'] })
  );
  for (const d of [
    'distribution',
    'environments',
    'infrastructure',
    'platform',
  ]) {
    fs.mkdirSync(path.join(root, d), { recursive: true });
  }
  return root;
}

function runCli(root, ...args) {
  const out = execFileSync(process.execPath, [mainJs, ...args], {
    cwd: dcsDir,
    env: { ...process.env, DCS_REPO_ROOT: root },
    encoding: 'utf8',
    timeout: 60000,
  });
  return JSON.parse(out.slice(out.indexOf('{')));
}

test('root resolution: walks up to the package.json with workspaces', () => {
  const root = resolveRepoRoot(__dirname, {});
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, 'package.json'), 'utf8')
  );
  assert.ok(pkg.workspaces, 'root package.json has workspaces');
  assert.notStrictEqual(root, dcsDir);
});

test('root resolution: DCS_REPO_ROOT override and validation', () => {
  const root = makeFakeRepo();
  assert.strictEqual(resolveRepoRoot(__dirname, { DCS_REPO_ROOT: root }), root);
  assert.throws(
    () =>
      resolveRepoRoot(__dirname, { DCS_REPO_ROOT: path.join(root, 'nope') }),
    /not a directory/
  );
});

test('main.js and controller-manager.js load without side effects', () => {
  const main = require('../main');
  assert.deepStrictEqual(Object.keys(main.controllers).sort(), [
    'distribution',
    'environment',
    'infrastructure',
    'platform',
  ]);
  assert.strictEqual(typeof main.runDomain, 'function');
  const ControllerManager = require('../controller-manager');
  const m = new ControllerManager();
  assert.strictEqual(m.projectRoot, resolveRepoRoot());
  assert.strictEqual(m.getController('platform').projectRoot, m.projectRoot);
  assert.throws(() => m.getController('nope'), /unknown controller/);
});

test('controllers use the resolved root, not control/', () => {
  const root = makeFakeRepo();
  process.env.DCS_REPO_ROOT = root;
  try {
    const Platform = require('../controllers/platform-controller');
    assert.strictEqual(new Platform().projectRoot, root);
  } finally {
    delete process.env.DCS_REPO_ROOT;
  }
});

test('CLI directory status against a temp repo', () => {
  const root = makeFakeRepo();
  const res = runCli(root, 'directory', 'status');
  assert.deepStrictEqual(Object.keys(res.controllers).sort(), [
    'distribution',
    'environment',
    'infrastructure',
    'platform',
  ]);
  assert.ok(res.timestamp);
});

test('CLI system check and per-domain status against a temp repo', () => {
  const root = makeFakeRepo();
  const check = runCli(root, 'system', 'check');
  assert.deepStrictEqual(Object.keys(check.domains).sort(), [
    'distribution',
    'environment',
    'infrastructure',
    'platform',
  ]);
  for (const domain of [
    'distribution',
    'environment',
    'infrastructure',
    'platform',
  ]) {
    assert.ok(runCli(root, domain, 'status'), `${domain} status returns JSON`);
  }
});

test('CLI unknown domain exits 1', () => {
  assert.throws(
    () =>
      execFileSync(process.execPath, [mainJs, 'bogus', 'status'], {
        stdio: 'pipe',
      }),
    (e) => e.status === 1
  );
});
