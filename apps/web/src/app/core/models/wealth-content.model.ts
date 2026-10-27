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
    subtitle: string;
    primaryCta: WealthCta;
    secondaryCta: WealthCta;
    taglines: string[];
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
    contacto: {
      title: string;
      intro: string;
      submitLabel: string;
    };
  };
}
