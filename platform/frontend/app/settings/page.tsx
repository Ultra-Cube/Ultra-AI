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

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CREDITS, copyrightLine } from '../credits';
import LanguageToggle from '../i18n/LanguageToggle';
import { useT } from '../i18n/LanguageProvider';

interface Settings {
  theme: string;
  defaultModel: string;
  zeroaiLocal: boolean;
  confirmSensitive: boolean;
  refreshMs: number;
  sidebarCollapsed: boolean;
}

const DEFAULTS: Settings = {
  theme: 'dark',
  defaultModel: 'auto',
  zeroaiLocal: true,
  confirmSensitive: true,
  refreshMs: 5000,
  sidebarCollapsed: false,
};

export default function SettingsPage() {
  const t = useT();
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('ultra-settings');
      if (raw) setS({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      // ignore malformed settings
    }
  }, []);

  const save = () => {
    localStorage.setItem('ultra-settings', JSON.stringify(s));
    localStorage.setItem(
      'ultra-sidebar',
      s.sidebarCollapsed ? 'collapsed' : 'expanded'
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setS({ ...s, [k]: v });

  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <h1>{t('settings.title')}</h1>
          <p className="muted">{t('settings.subtitle')}</p>
        </div>
        <button className="btn primary" onClick={save}>
          {saved ? t('common.saved') : t('common.save')}
        </button>
      </header>

      <section className="card">
        <h2>{t('settings.appearance')}</h2>
        <label>
          {t('settings.theme')}
          <select
            value={s.theme}
            onChange={(e) => set('theme', e.target.value)}
          >
            <option value="dark">{t('settings.theme.dark')}</option>
            <option value="light">{t('settings.theme.light')}</option>
            <option value="auto">{t('settings.theme.auto')}</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.sidebarCollapsed}
            onChange={(e) => set('sidebarCollapsed', e.target.checked)}
          />
          {t('settings.sidebarCollapsed')}
        </label>
        <LanguageToggle variant="select" />
      </section>

      <section className="card">
        <h2>{t('settings.aiModels')}</h2>
        <label>
          {t('settings.defaultModel')}
          <select
            value={s.defaultModel}
            onChange={(e) => set('defaultModel', e.target.value)}
          >
            <option value="auto">{t('settings.model.auto')}</option>
            <option value="hermes-agent">Hermes Agent</option>
            <option value="omniroute">OmniRoute</option>
            <option value="ollama">{t('settings.model.ollama')}</option>
            <option value="openrouter">OpenRouter</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.zeroaiLocal}
            onChange={(e) => set('zeroaiLocal', e.target.checked)}
          />
          {t('settings.zeroaiLocal')}
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.confirmSensitive}
            onChange={(e) => set('confirmSensitive', e.target.checked)}
          />
          {t('settings.confirmSensitive')}
        </label>
      </section>

      <section className="card">
        <h2>{t('settings.monitoring')}</h2>
        <label>
          {t('settings.refreshInterval')}
          <select
            value={s.refreshMs}
            onChange={(e) => set('refreshMs', Number(e.target.value))}
          >
            <option value={3000}>3s</option>
            <option value={5000}>5s</option>
            <option value={10000}>10s</option>
            <option value={30000}>30s</option>
          </select>
        </label>
      </section>
      <section className="card">
        <h2>{t('settings.about')}</h2>
        <p className="muted small">
          {CREDITS.product} — {CREDITS.tagline}. {t('settings.builtBy')}{' '}
          <a href={CREDITS.team.url} target="_blank" rel="noreferrer">
            {CREDITS.team.name}
          </a>
          , {t('settings.ownedBy')}{' '}
          <a href={CREDITS.developer.url} target="_blank" rel="noreferrer">
            {CREDITS.developer.name}
          </a>
          . <Link href="/about">{t('common.about')}</Link> ·{' '}
          <Link href="/rights">{t('common.rightsCredits')}</Link>
        </p>
        <p className="muted small">{copyrightLine()}</p>
      </section>
    </div>
  );
}
