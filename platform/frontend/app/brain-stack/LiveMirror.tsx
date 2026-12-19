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

'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';

const BrainMap3D = dynamic(() => import('./BrainMap3D'), {
  ssr: false,
  loading: () => <p className="muted">Loading 3D view…</p>,
});

// The iframe is loaded by the browser, so it uses the browser-facing address.
const MIRROR_PUBLIC_URL =
  process.env.NEXT_PUBLIC_AGENT_MIRROR_URL || 'http://localhost:3008/';

type State = 'checking' | 'up' | 'down';

/**
 * Live tab (CP-N1): embeds Agent Mirror (3D force graph with live WebSocket
 * updates) when it runs on :3008, otherwise falls back to the built-in 3D view.
 */
export default function LiveMirror() {
  const [state, setState] = useState<State>('checking');

  const check = useCallback(async () => {
    setState('checking');
    try {
      const res = await fetch('/api/brain-viz/status', { cache: 'no-store' });
      const body = await res.json();
      setState(body?.up ? 'up' : 'down');
    } catch {
      setState('down');
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  if (state === 'checking')
    return <p className="muted">Checking Agent Mirror…</p>;

  if (state === 'down') {
    return (
      <div>
        <p className="badge warn" role="status">
          Agent Mirror (:3008) is not running. Start it with{' '}
          <code>bash scripts/agent-mirror.sh up</code>. Showing the built-in 3D
          view.
        </p>{' '}
        <button className="secondary" onClick={() => void check()}>
          Check again
        </button>
        <div style={{ marginTop: 12 }}>
          <BrainMap3D />
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="muted">
        Agent Mirror: live 3D graph of Brain-Stack, refreshed from core-api
        every 10 seconds.{' '}
        <a href={MIRROR_PUBLIC_URL} target="_blank" rel="noreferrer">
          Open full screen
        </a>
      </p>
      <iframe
        title="Agent Mirror live Brain-Stack view"
        src={MIRROR_PUBLIC_URL}
        style={{
          width: '100%',
          height: '72vh',
          border: '1px solid var(--border)',
          borderRadius: 14,
          background: 'var(--bg)',
        }}
      />
    </div>
  );
}
