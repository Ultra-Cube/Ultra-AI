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
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { DictKey } from '../i18n/dictionary';
import LanguageToggle from '../i18n/LanguageToggle';
import { useLanguage, useT } from '../i18n/LanguageProvider';

type NavItem = {
  href: string;
  labelKey?: DictKey;
  label?: string;
  icon: string;
  external?: boolean;
};
type NavSection = { titleKey: DictKey; items: NavItem[] };

const ICONS: Record<string, string> = {
  chat: 'M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z',
  agents:
    'M12 8V4m0 0a2 2 0 11-4 0 2 2 0 014 0zm0 0a2 2 0 104 0 2 2 0 10-4 0zM5 20h14a2 2 0 002-2v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2z',
  brain:
    'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  wrench:
    'M14.7 6.3a4 4 0 00-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 005.4-5.4l-2.8 2.8-2.1-2.1 2.8-2.8z',
  blocks:
    'M4 7v10a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H6a2 2 0 00-2 2z',
  route: 'M4 12h4l3-8 4 16 3-8h2',
  gauge: 'M12 15l4-6M3 12a9 9 0 1118 0 9 9 0 01-18 0z',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  cube: 'M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z',
  external: 'M14 3h7v7M10 14L21 3M21 14v7H3V3h7',
  panels: 'M4 4h16v16H4zM9 4v16',
};

export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof ICONS | string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={ICONS[name] ?? ICONS.grid} />
    </svg>
  );
}

const SECTIONS: NavSection[] = [
  {
    titleKey: 'nav.group.chat',
    items: [
      { href: '/chat', labelKey: 'nav.newChat', icon: 'chat' },
      { href: '/hermes/agent', labelKey: 'nav.hermesAgent', icon: 'agents' },
      { href: '/zeroai', labelKey: 'nav.zeroai', icon: 'brain' },
    ],
  },
  {
    titleKey: 'nav.group.build',
    items: [
      { href: '/automation', labelKey: 'nav.automation', icon: 'bolt' },
      { href: '/studio', labelKey: 'nav.studio', icon: 'wrench' },
      { href: '/workspace', labelKey: 'nav.workspace', icon: 'blocks' },
    ],
  },
  {
    titleKey: 'nav.group.platform',
    items: [
      { href: '/ultra-zone', labelKey: 'nav.ultraZone', icon: 'cube' },
      { href: '/dashboard', labelKey: 'nav.dashboard', icon: 'gauge' },
      { href: '/brain-stack', labelKey: 'nav.brainStack', icon: 'brain' },
      { href: '/models', labelKey: 'nav.models', icon: 'route' },
      { href: '/skills', labelKey: 'nav.skills', icon: 'brain' },
      { href: '/agent-os', labelKey: 'nav.agentOs', icon: 'agents' },
      { href: '/customers', labelKey: 'nav.customers', icon: 'agents' },
      { href: '/services', labelKey: 'nav.services', icon: 'grid' },
      { href: '/integrations', labelKey: 'nav.integrations', icon: 'external' },
      { href: '/gateway', labelKey: 'nav.gateway', icon: 'route' },
      { href: '/control-center', labelKey: 'nav.controlCenter', icon: 'cube' },
    ],
  },
  {
    titleKey: 'nav.group.system',
    items: [
      { href: '/settings', labelKey: 'nav.settings', icon: 'wrench' },
      { href: '/about', labelKey: 'nav.about', icon: 'chart' },
      { href: '/rights', labelKey: 'nav.rights', icon: 'chart' },
    ],
  },
];

const EXTERNAL: NavItem[] = [
  {
    href: 'http://localhost:9119/',
    labelKey: 'nav.hermesDashboard',
    icon: 'chart',
    external: true,
  },
  {
    href: 'http://localhost:5678/',
    label: 'n8n',
    icon: 'bolt',
    external: true,
  },
  {
    href: 'http://localhost:20128/',
    label: 'OmniRoute',
    icon: 'route',
    external: true,
  },
  {
    href: 'http://localhost:3001/',
    label: 'Grafana',
    icon: 'chart',
    external: true,
  },
];

export function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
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
        <path d="M26.5 8.75 L16 14 L16 26.5 L26.5 21.25 Z" fill="#20242e" />
        <path d="M16 3.5 L26.5 8.75 L16 14 L5.5 8.75 Z" />
        <path d="M5.5 8.75 L16 14 L16 26.5 L5.5 21.25 Z" />
        <path d="M26.5 8.75 L16 14 L16 26.5 L26.5 21.25 Z" />
        <path d="M16 8.5 L20.5 6.4 L23.5 8.2" strokeWidth="1" />
        <circle cx="23.5" cy="8.2" r="0.9" fill="var(--accent)" stroke="none" />
        <path d="M11.5 10.8 L14 8.9" strokeWidth="1" />
        <circle
          cx="11.5"
          cy="10.8"
          r="0.9"
          fill="var(--accent)"
          stroke="none"
        />
        <path d="M8.5 15.5 L12 15.5 L12 18.5" strokeWidth="1" />
        <circle cx="8.5" cy="15.5" r="0.9" fill="var(--accent)" stroke="none" />
        <circle cx="12" cy="18.5" r="0.9" fill="var(--accent)" stroke="none" />
        <path d="M23.5 15.5 L20 15.5 L20 18.5" strokeWidth="1" />
        <circle
          cx="23.5"
          cy="15.5"
          r="0.9"
          fill="var(--accent)"
          stroke="none"
        />
        <circle cx="20" cy="18.5" r="0.9" fill="var(--accent)" stroke="none" />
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
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const t = useT();
  const { dir } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem('ultra-sidebar') === 'collapsed');
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem('ultra-sidebar', c ? 'expanded' : 'collapsed');
      return !c;
    });
  };

  const cls = `ultra-sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`;

  const renderItem = (item: NavItem) => {
    const label = item.labelKey ? t(item.labelKey) : (item.label ?? '');
    const active =
      !item.external &&
      (pathname === item.href || pathname.startsWith(item.href + '/'));
    if (item.external) {
      return (
        <a
          key={item.href}
          className="side-link external"
          href={item.href}
          target="_blank"
          rel="noreferrer"
          title={label}
        >
          <Icon name={item.icon} />
          <span className="side-label">{label}</span>
          <Icon name="external" size={12} />
        </a>
      );
    }
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`side-link${active ? ' active' : ''}`}
        title={label}
        aria-current={active ? 'page' : undefined}
      >
        <Icon name={item.icon} />
        <span className="side-label">{label}</span>
      </Link>
    );
  };

  return (
    <>
      <button
        className="side-burger"
        aria-label={t('nav.toggle')}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((o) => !o)}
      >
        <Icon name="panels" />
      </button>
      {mobileOpen && (
        <div className="side-overlay" onClick={() => setMobileOpen(false)} />
      )}
      <aside className={cls}>
        <div className="side-head">
          <Link href="/chat" className="side-brand">
            <Logo />
            <span className="side-label side-title">Ultra AI</span>
          </Link>
          <button
            className="side-toggle"
            onClick={toggle}
            aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
            title={collapsed ? t('nav.expandShort') : t('nav.collapseShort')}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="side-toggle-chevron"
              style={{
                transform:
                  collapsed !== (dir === 'rtl') ? 'rotate(180deg)' : 'none',
              }}
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        </div>

        <nav className="side-nav">
          {SECTIONS.map((s) => (
            <div key={s.titleKey} className="side-group">
              <div className="side-group-title">
                <span className="side-label">{t(s.titleKey)}</span>
              </div>
              {s.items.map(renderItem)}
            </div>
          ))}
          <div className="side-group">
            <div className="side-group-title">
              <span className="side-label">{t('nav.group.external')}</span>
            </div>
            {EXTERNAL.map(renderItem)}
          </div>
          <div className="side-group">
            <LanguageToggle />
          </div>
        </nav>
      </aside>
    </>
  );
}
