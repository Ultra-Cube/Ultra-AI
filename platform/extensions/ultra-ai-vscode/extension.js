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

// Plain CommonJS extension, no build step. Works in VS Code, Kiro and Code-OSS.
'use strict';

const vscode = require('vscode');

const POLL_MS = 30000;
const HTTP_TIMEOUT_MS = 5000;

function cfg() {
  const c = vscode.workspace.getConfiguration('ultraAi');
  const trim = (v, d) => String(v || d).replace(/\/+$/, '');
  return {
    coreApiUrl: trim(c.get('coreApiUrl'), 'http://localhost:4000'),
    openWebUiUrl: trim(c.get('openWebUiUrl'), 'http://localhost:8080'),
    dashboardUrl: trim(c.get('dashboardUrl'), 'http://localhost:3000'),
    hermesDashboardUrl: trim(
      c.get('hermesDashboardUrl'),
      'http://localhost:9120'
    ),
  };
}

async function http(method, url, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), HTTP_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? {} : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    const text = await res.text();
    let data = text;
    try {
      data = JSON.parse(text);
    } catch {
      /* keep raw text */
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

/** Open a URL in a webview panel (iframe); fall back to the external browser. */
async function openPanel(title, url) {
  try {
    const panel = vscode.window.createWebviewPanel(
      'ultraAi.panel',
      title,
      vscode.ViewColumn.Active,
      { enableScripts: true, retainContextWhenHidden: true }
    );
    const u = new URL(url);
    panel.webview.html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src ${u.origin}; style-src 'unsafe-inline';">
<style>html,body,iframe{margin:0;padding:0;width:100%;height:100vh;border:0}body{background:#111;color:#ddd;font-family:sans-serif}</style>
</head><body><iframe src="${u.href}" title="${title}"></iframe></body></html>`;
    return true;
  } catch (err) {
    await vscode.env.openExternal(vscode.Uri.parse(url));
    return false;
  }
}

function activate(context) {
  const out = vscode.window.createOutputChannel('Ultra AI');
  context.subscriptions.push(out);

  const status = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    50
  );
  status.command = 'ultraAi.showHealth';
  status.text = '$(circle-outline) Ultra AI';
  status.tooltip = 'Ultra AI platform health (click for details)';
  status.show();
  context.subscriptions.push(status);

  async function pollHealth() {
    const { coreApiUrl } = cfg();
    try {
      const r = await http('GET', `${coreApiUrl}/health`);
      if (r.ok) {
        status.text = '$(check) Ultra AI';
        status.tooltip = `core-api healthy (${coreApiUrl})`;
        status.backgroundColor = undefined;
      } else {
        status.text = '$(warning) Ultra AI';
        status.tooltip = `core-api responded HTTP ${r.status} (${coreApiUrl})`;
      }
    } catch (err) {
      status.text = '$(error) Ultra AI';
      status.tooltip = `core-api unreachable at ${coreApiUrl}: ${err && err.message}`;
    }
  }
  pollHealth();
  const timer = setInterval(pollHealth, POLL_MS);
  context.subscriptions.push({ dispose: () => clearInterval(timer) });

  const reg = (id, fn) =>
    context.subscriptions.push(vscode.commands.registerCommand(id, fn));

  reg('ultraAi.openControlPanel', () =>
    openPanel('Ultra AI Control Panel', cfg().openWebUiUrl)
  );
  reg('ultraAi.openDashboard', () =>
    openPanel('Ultra AI Dashboard', cfg().dashboardUrl)
  );
  reg('ultraAi.openHermesDashboard', () =>
    openPanel('Hermes Dashboard', cfg().hermesDashboardUrl)
  );

  reg('ultraAi.routeSelection', async () => {
    const editor = vscode.window.activeTextEditor;
    const task = editor ? editor.document.getText(editor.selection).trim() : '';
    if (!task) {
      vscode.window.showWarningMessage(
        'Ultra AI: select some text describing the task first.'
      );
      return;
    }
    if (task.length > 2000) {
      vscode.window.showWarningMessage(
        'Ultra AI: selection exceeds the 2000 character limit of POST /route.'
      );
      return;
    }
    const url = `${cfg().coreApiUrl}/route`;
    out.show(true);
    out.appendLine(
      `> POST ${url}  task=${JSON.stringify(task.slice(0, 120))}${task.length > 120 ? '...' : ''}`
    );
    try {
      const r = await http('POST', url, { task });
      out.appendLine(`< HTTP ${r.status}`);
      out.appendLine(
        typeof r.data === 'string' ? r.data : JSON.stringify(r.data, null, 2)
      );
    } catch (err) {
      out.appendLine(`! request failed: ${err && err.message}`);
      vscode.window.showErrorMessage(
        `Ultra AI: route request failed (${err && err.message}).`
      );
    }
  });

  reg('ultraAi.showHealth', async () => {
    const { coreApiUrl } = cfg();
    out.show(true);
    for (const path of ['/health', '/engines/matrix']) {
      out.appendLine(`> GET ${coreApiUrl}${path}`);
      try {
        const r = await http('GET', `${coreApiUrl}${path}`);
        out.appendLine(`< HTTP ${r.status}`);
        out.appendLine(
          typeof r.data === 'string' ? r.data : JSON.stringify(r.data, null, 2)
        );
      } catch (err) {
        out.appendLine(`! request failed: ${err && err.message}`);
      }
    }
    pollHealth();
  });
}

function deactivate() {}

module.exports = { activate, deactivate };
