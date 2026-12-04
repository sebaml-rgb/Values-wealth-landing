import { sanitizeWealthContent } from './cms-url';
import type { WealthPageContent } from '../models/wealth-content.model';

const base = (): WealthPageContent =>
  ({
    slug: 'wealth',
    locale: 'es-CL',
    seo: { title: 't', description: 'd', canonical: 'https://valuescorp.cl/wealth', ogImage: '/og.jpg' },
    utility: { officesLabel: '', clientAccessLabel: '', languageLabel: '' },
    nav: {
      brandAria: 'brand',
      logoSrc: 'https://evil.com/logo.png',
      links: [{ label: 'x', href: 'javascript:alert(1)' }],
      ctaLabel: '',
    },
    hero: {
      kicker: '',
      title: 'h',
      subtitle: '',
      primaryCta: { label: '', href: 'https://evil.com' },
      secondaryCta: { label: '', href: '#estrategia' },
      taglines: ['', ''],
      videoMp4: '/v.mp4',
      videoMp4Fallback: '/v.mp4',
    },
    sections: {
      gestion: {
        kicker: '',
        title: '',
        intro: '',
        cards: [{ id: '1', title: 'c', image: 'https://evil.com/i.webp', backText: '' }],
      },
      proceso: { steps: [] },
      estrategia: { kicker: '', title: '', intro: '', tabs: { fixed: [], equity: [], alts: [] } },
      filosofia: { kicker: '', title: '', text: '', pillars: [] },
      equipo: { kicker: '', title: '', intro: '', body: '', stats: [], disciplines: [] },
      contacto: {
        kicker: '',
        title: '',
        intro: '',
        email: 'a@b.c',
        webLabel: '',
        submitLabel: '',
        privacyNote: '',
      },
      footer: { tagline: '', disclaimer: '' },
    },
  }) as WealthPageContent;

describe('sanitizeWealthContent', () => {
  it('reemplaza hosts no permitidos por fallbacks seguros', () => {
    const out = sanitizeWealthContent(base());
    expect(out.nav.logoSrc).toBe('/assets/logo-lockup-wealth.png');
    expect(out.nav.links[0].href).toBe('#');
    expect(out.hero.primaryCta.href).toBe('#contacto');
    expect(out.sections.gestion.cards[0].image).toBe('/assets/seg-familias-abs.webp');
  });
});
