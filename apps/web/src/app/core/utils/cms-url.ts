import type { WealthPageContent } from '../models/wealth-content.model';

const ALLOWED_HOSTS = new Set([
  'valuescorp.cl',
  'www.valuescorp.cl',
  'localhost',
  '127.0.0.1',
]);

function hostAllowed(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (ALLOWED_HOSTS.has(host)) return true;
  return host.endsWith('.valuescorp.cl');
}

/** Rutas y URLs del CMS: relativas, anclas o hosts permitidos; si no, null. */
export function sanitizeCmsUrl(raw: string | null | undefined): string | null {
  const value = String(raw ?? '').trim();
  if (!value) return null;
  if (value.startsWith('#')) return value;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (value.startsWith('mailto:')) {
    const addr = value.slice(7).split('?')[0];
    return addr.includes('@') ? value : null;
  }
  try {
    const url = new URL(value, typeof window !== 'undefined' ? window.location.origin : 'https://valuescorp.cl');
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (hostAllowed(url.hostname)) return value;
  } catch {
    return null;
  }
  return null;
}

export function sanitizeCmsMediaSrc(raw: string | null | undefined): string | null {
  return sanitizeCmsUrl(raw);
}

function safeOrEmpty(raw: string | undefined, fallback: string): string {
  return sanitizeCmsUrl(raw) ?? fallback;
}

/** Aplica allowlist de hosts a enlaces e imágenes del payload CMS. */
export function sanitizeWealthContent(data: WealthPageContent): WealthPageContent {
  const out = structuredClone(data);
  out.nav.logoSrc = safeOrEmpty(out.nav.logoSrc, '/assets/logo-lockup-wealth.png');
  out.nav.links = out.nav.links.map((l) => ({
    ...l,
    href: safeOrEmpty(l.href, '#'),
  }));
  out.hero.primaryCta.href = safeOrEmpty(out.hero.primaryCta.href, '#contacto');
  out.hero.secondaryCta.href = safeOrEmpty(out.hero.secondaryCta.href, '#estrategia');
  out.hero.videoMp4 = safeOrEmpty(out.hero.videoMp4, '/assets/hero-wealth-bg.mp4');
  out.hero.videoMp4Fallback = safeOrEmpty(out.hero.videoMp4Fallback, out.hero.videoMp4);
  if (out.seo.ogImage) {
    out.seo.ogImage = safeOrEmpty(out.seo.ogImage, out.seo.ogImage) ?? out.seo.ogImage;
  }
  if (out.seo.canonical) {
    const c = sanitizeCmsUrl(out.seo.canonical);
    if (c && (c.startsWith('http') || c.startsWith('/'))) out.seo.canonical = c;
  }
  out.sections.gestion.cards = out.sections.gestion.cards.map((card) => ({
    ...card,
    image: safeOrEmpty(card.image, '/assets/seg-familias-abs.webp'),
  }));
  return out;
}
