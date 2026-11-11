export interface WealthNavLink {
  label: string;
  href: string;
}

export interface WealthCta {
  label: string;
  href: string;
}

export interface WealthFlipCard {
  id: string;
  title: string;
  image: string;
  backText: string;
}

export interface WealthStep {
  num: string;
  title: string;
  text: string;
}

export interface WealthStrategyItem {
  title: string;
  text: string;
  horizon: string;
}

export interface WealthPillar {
  title: string;
  text: string;
}

export interface WealthAgHighlight {
  value: string;
  title: string;
  text: string;
}

export interface WealthFilosofiaAg {
  kicker: string;
  intro: string;
  text: string;
  highlights: WealthAgHighlight[];
}

export interface WealthStat {
  label: string;
  value: string;
}

export interface WealthDiscipline {
  title: string;
  text: string;
}

export type StrategyTab = 'fixed' | 'equity' | 'alts';

export interface WealthPageContent {
  slug: string;
  locale: string;
  seo: {
    title: string;
    description: string;
    canonical: string;
    ogImage: string;
  };
  utility: {
    officesLabel: string;
    clientAccessLabel: string;
    languageLabel: string;
  };
  nav: {
    brandAria: string;
    logoSrc: string;
    links: WealthNavLink[];
    ctaLabel: string;
  };
  hero: {
    kicker: string;
    title: string;
    titleLines?: string[];
    subtitle: string;
    primaryCta: WealthCta;
    secondaryCta: WealthCta;
    taglines: string[];
    highlight?: {
      stats: {
        moreLabel?: string;
        prefix?: string;
        countTarget: number;
        suffix?: string;
        label: string;
        format?: 'es-CL' | 'plain';
      }[];
    };
    videoMp4: string;
    videoMp4Fallback: string;
  };
  sections: {
    gestion: {
      kicker: string;
      title: string;
      intro: string;
      cards: WealthFlipCard[];
    };
    proceso: {
      steps: WealthStep[];
    };
    estrategia: {
      kicker: string;
      title: string;
      intro: string;
      tabs: Record<StrategyTab, WealthStrategyItem[]>;
    };
    filosofia: {
      kicker: string;
      title: string;
      text: string;
      pillars: WealthPillar[];
      ag?: WealthFilosofiaAg;
    };
    equipo: {
      kicker: string;
      title: string;
      intro: string;
      body: string;
      stats: WealthStat[];
      disciplines: WealthDiscipline[];
    };
    contacto: {
      kicker: string;
      title: string;
      intro: string;
      email: string;
      webLabel: string;
      submitLabel: string;
      privacyNote: string;
    };
    footer: {
      tagline: string;
      disclaimer: string;
    };
  };
}
