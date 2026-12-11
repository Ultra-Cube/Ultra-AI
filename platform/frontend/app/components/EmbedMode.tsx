'use client';

import { useEffect } from 'react';

/**
 * Embed mode: when a dashboard page is shown inside the Open WebUI shell
 * (iframe) or opened with ?embed=1, mark <html data-embed="1"> so
 * ultra-theme.css hides the Sidebar, ServiceHealthStrip, AppDock and TopNav.
 * The flag is only ever set, never cleared, so client-side navigation inside
 * the frame (which drops the query string) stays in embed mode.
 */
export default function EmbedMode() {
  useEffect(() => {
    let framed = false;
    try {
      framed = window.self !== window.top;
    } catch {
      framed = true;
    }
    const flagged =
      new URLSearchParams(window.location.search).get('embed') === '1';
    if (framed || flagged) {
      document.documentElement.dataset.embed = '1';
    }
  }, []);
  return null;
}
