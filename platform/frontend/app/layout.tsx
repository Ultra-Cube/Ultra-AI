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

import type { Metadata } from 'next';
import Link from 'next/link';
import { Sora, IBM_Plex_Mono } from 'next/font/google';

import './globals.css';
import './design-system.css';
import './ultra-theme.css';
import AppDock from './components/AppDock';
import EmbedMode from './components/EmbedMode';
import ServiceHealthStrip from './components/ServiceHealthStrip';
import Sidebar from './components/Sidebar';
import { CREDITS, copyrightLine } from './credits';
import { LanguageProvider } from './i18n/LanguageProvider';
import T from './i18n/T';

const sora = Sora({ subsets: ['latin'], variable: '--font-sora' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: 'Ultra AI',
  description:
    'Ultra AI — multi-agent cognitive platform: Hermes core, ZeroAI local-first, model gateway, automation',
  icons: {
    icon: [
      { url: '/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/logo.png', sizes: '1024x1024', type: 'image/png' },
    ],
    apple: '/brand/favicon-180.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className={`${sora.variable} ${plexMono.variable}`}>
        <LanguageProvider>
          <EmbedMode />
          <div className="ultra-shell">
            <Sidebar />
            <div className="ultra-main">
              <ServiceHealthStrip />
              <main className="app-main">{children}</main>
              <AppDock />
              <footer
                style={{
                  padding: '10px 16px',
                  fontSize: 11,
                  color: 'var(--muted)',
                  borderTop: '1px solid var(--border)',
                  textAlign: 'center',
                }}
              >
                {CREDITS.product} — {copyrightLine()} ·{' '}
                <a href={CREDITS.developer.url}>ucubetech.com</a> ·{' '}
                <a href={CREDITS.team.url}>{CREDITS.team.name}</a> ·{' '}
                <Link href="/rights">
                  <T k="footer.credits" />
                </Link>
              </footer>
            </div>
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
