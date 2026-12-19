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

import Link from 'next/link';

import { CREDITS, copyrightLine } from '../credits';
import { useT } from '../i18n/LanguageProvider';

export default function AboutPage() {
  const t = useT();
  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <h1>{t('about.title')}</h1>
          <p className="muted">{t('about.subtitle')}</p>
        </div>
      </header>

      <section className="card about-hero">
        <div className="about-logo">
          <svg width="72" height="72" viewBox="0 0 32 32" aria-hidden>
            <rect width="32" height="32" rx="7" fill="#14161c" />
            <g
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 3.5 L26.5 8.75 L16 14 L5.5 8.75 Z" fill="#23262f" />
              <path d="M5.5 8.75 L16 14 L16 26.5 L5.5 21.25 Z" fill="#1b1e26" />
              <path
                d="M26.5 8.75 L16 14 L16 26.5 L26.5 21.25 Z"
                fill="#20242e"
              />
              <path d="M16 3.5 L26.5 8.75 L16 14 L5.5 8.75 Z" />
              <path d="M5.5 8.75 L16 14 L16 26.5 L5.5 21.25 Z" />
              <path d="M26.5 8.75 L16 14 L16 26.5 L26.5 21.25 Z" />
              <path d="M16 8.5 L20.5 6.4 L23.5 8.2" strokeWidth="1" />
              <circle
                cx="23.5"
                cy="8.2"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <path d="M11.5 10.8 L14 8.9" strokeWidth="1" />
              <circle
                cx="11.5"
                cy="10.8"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <path d="M8.5 15.5 L12 15.5 L12 18.5" strokeWidth="1" />
              <circle
                cx="8.5"
                cy="15.5"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <circle
                cx="12"
                cy="18.5"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <path d="M23.5 15.5 L20 15.5 L20 18.5" strokeWidth="1" />
              <circle
                cx="23.5"
                cy="15.5"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <circle
                cx="20"
                cy="18.5"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
              <path d="M16 19 L16 23.5 L13.5 25.5" strokeWidth="1" />
              <circle
                cx="13.5"
                cy="25.5"
                r="0.9"
                fill="var(--accent)"
                stroke="none"
              />
            </g>
          </svg>
        </div>
        <div>
          <h2>Ultra AI</h2>
          <p>{t('about.body')}</p>
        </div>
      </section>

      <section className="card">
        <h2>{t('about.credits')}</h2>
        <dl className="kv">
          <dt>{t('about.team')}</dt>
          <dd>
            <a href={CREDITS.team.url} target="_blank" rel="noreferrer">
              {CREDITS.team.name} — ultra-zone.ucubetech.com
            </a>
          </dd>
          <dt>{t('about.owner')}</dt>
          <dd>
            <a href={CREDITS.developer.url} target="_blank" rel="noreferrer">
              {CREDITS.developer.name} — ucubetech.com
            </a>
          </dd>
          <dt>{t('about.source')}</dt>
          <dd>
            <a href={CREDITS.repository.url} target="_blank" rel="noreferrer">
              {CREDITS.repository.name}
            </a>
          </dd>
          <dt>{t('about.releases')}</dt>
          <dd>
            <Link href="/project">{t('about.projectLink')}</Link>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>{t('about.stack')}</h2>
        <ul className="stack-list">
          <li>{t('about.stack.hermes')}</li>
          <li>{t('about.stack.omniroute')}</li>
          <li>{t('about.stack.n8n')}</li>
          <li>{t('about.stack.grafana')}</li>
          <li>{t('about.stack.zeroai')}</li>
          <li>
            {t('about.stack.dcs')} (<code>control/</code>)
          </li>
        </ul>
        <p className="muted small">{copyrightLine()}</p>
      </section>
    </div>
  );
}
