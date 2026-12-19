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

// Single source for credits shown in the footer, /about, /rights and /settings.
// Mirrors the banner fields in AGENTS.md / copy.txt: change here, not per page.

export interface CreditLink {
  label: string;
  href: string;
}

export const CREDITS = {
  product: 'Ultra AI',
  tagline: 'Proprietary AI Platform',
  developer: { name: 'Ultra Cube Tech', url: 'https://ucubetech.com/' },
  team: { name: 'Ultra Zone Team', url: 'https://ultra-zone.ucubetech.com/' },
  org: { name: 'Ultra-Cube', url: 'https://github.com/Ultra-Cube' },
  repository: {
    name: 'Ultra-Cube/Ultra-AI',
    url: 'https://github.com/Ultra-Cube/Ultra-AI',
  },
  rights: 'All rights reserved',
} as const;

/** Links listed on /rights and in the footer. */
export const CREDIT_LINKS: CreditLink[] = [
  {
    label: 'Ultra Zone — Developer Zone',
    href: CREDITS.team.url,
  },
  {
    label: 'Ultra Cube Technology — Official Site',
    href: CREDITS.developer.url,
  },
  { label: 'GitHub Organization — Ultra-Cube', href: CREDITS.org.url },
  { label: 'Repository — Ultra-AI', href: CREDITS.repository.url },
];

export function copyrightLine(year: number = new Date().getFullYear()): string {
  return `© ${year} ${CREDITS.developer.name} — ${CREDITS.rights}`;
}
