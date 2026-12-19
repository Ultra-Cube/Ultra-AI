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

import { LANGS } from './dictionary';
import { useLanguage, useT } from './LanguageProvider';

/** EN/AR switch. `variant="select"` renders a labelled <select> (Settings). */
export default function LanguageToggle({
  variant = 'button',
}: {
  variant?: 'button' | 'select';
}) {
  const { lang, setLang } = useLanguage();
  const t = useT();

  if (variant === 'select') {
    return (
      <label>
        {t('settings.language')}
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as 'en' | 'ar')}
        >
          {LANGS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const next = lang === 'en' ? 'ar' : 'en';
  const nextLabel = LANGS.find((l) => l.code === next)?.label ?? next;
  return (
    <button
      type="button"
      className="side-link lang-toggle"
      onClick={() => setLang(next)}
      aria-label={`${t('lang.toggle')}: ${nextLabel}`}
      title={t('lang.toggle')}
    >
      <span aria-hidden className="lang-toggle-glyph">
        🌐
      </span>
      <span className="side-label">{nextLabel}</span>
    </button>
  );
}
