import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Swiper from 'swiper';
import { A11y, Navigation, Pagination } from 'swiper/modules';

gsap.registerPlugin(ScrollTrigger);

function animateCountUp(el: HTMLElement, reduce: boolean): void {
  if (reduce || el.dataset['countDone'] === '1') return;
  const target = parseFloat(el.getAttribute('data-count-up') || '0');
  if (!Number.isFinite(target)) return;
  el.dataset['countDone'] = '1';
  const duration = 1400;
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const n = Math.round(target * eased);
    const fmt = el.getAttribute('data-count-format');
    el.textContent =
      fmt === 'es-CL' ? n.toLocaleString('es-CL') : String(n);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function observeCountUps(root: ParentNode, reduce: boolean): IntersectionObserver | undefined {
  const nodes = [...root.querySelectorAll<HTMLElement>('[data-count-up]')];
  if (!nodes.length || !('IntersectionObserver' in window)) {
    nodes.forEach((n) => animateCountUp(n, reduce));
    return undefined;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCountUp(entry.target as HTMLElement, reduce);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.35 },
  );
  nodes.forEach((n) => io.observe(n));
  return io;
}

function initHeroTitleLines(hero: HTMLElement, reduce: boolean): void {
  const lines = [...hero.querySelectorAll<HTMLElement>('.vc-ws-hero__title-line')];
  if (!lines.length || reduce) return;
  gsap.set(lines, { y: 44, opacity: 0 });
  gsap.to(lines, {
    y: 0,
    opacity: 1,
    stagger: 0.11,
    duration: 0.9,
    ease: 'power3.out',
    delay: 0.12,
  });
}

const HERO_LOOP_FADE_S = 0.75;
const HERO_LOOP_LEAD_S = 0.55;

function initSeamlessHeroVideo(
  media: HTMLElement | null,
  reduce: boolean,
): { stack: HTMLElement | null; cleanup: () => void } {
  const stack = media?.querySelector<HTMLElement>('.vc-ws-hero__video-stack') ?? null;
  const layers = stack
    ? [...stack.querySelectorAll<HTMLVideoElement>('.vc-ws-hero__video')]
    : [...(media?.querySelectorAll<HTMLVideoElement>('.vc-ws-hero__video') ?? [])];

  if (!layers.length) {
    return { stack, cleanup: () => {} };
  }

  const prepare = (v: HTMLVideoElement) => {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.loop = false;
    v.removeAttribute('loop');
    v.setAttribute('muted', '');
  };
  layers.forEach(prepare);

  const keepPlaying = (v: HTMLVideoElement) => {
    if (reduce || document.hidden) return;
    if (v.paused || v.ended) {
      v.play().catch(() => {});
    }
  };

  if (reduce || layers.length < 2) {
    const only = layers[0];
    only.classList.add('is-active');
    const onVis = () => keepPlaying(only);
    document.addEventListener('visibilitychange', onVis);
    if (!reduce) only.play().catch(() => {});
    only.loop = true;
    return {
      stack,
      cleanup: () => document.removeEventListener('visibilitychange', onVis),
    };
  }

  let activeIdx = 0;
  let swapping = false;

  const setActive = () => {
    layers.forEach((v, i) => v.classList.toggle('is-active', i === activeIdx));
  };

  setActive();
  layers[0].play().catch(() => {});

  const swap = () => {
    if (swapping) return;
    const current = layers[activeIdx];
    if (!Number.isFinite(current.duration) || current.duration < HERO_LOOP_LEAD_S + 0.2) return;

    swapping = true;
    const nextIdx = 1 - activeIdx;
    const next = layers[nextIdx];
    next.currentTime = 0;
    next.play().catch(() => {});
    activeIdx = nextIdx;
    setActive();

    window.setTimeout(() => {
      current.pause();
      current.currentTime = 0;
      swapping = false;
    }, HERO_LOOP_FADE_S * 1000 + 80);
  };

  const onTime = () => {
    if (swapping || reduce) return;
    const v = layers[activeIdx];
    if (!Number.isFinite(v.duration)) return;
    if (v.duration - v.currentTime <= HERO_LOOP_LEAD_S) swap();
  };

  layers.forEach((v) => v.addEventListener('timeupdate', onTime));
  const onVis = () => keepPlaying(layers[activeIdx]);
  document.addEventListener('visibilitychange', onVis);

  return {
    stack,
    cleanup: () => {
      document.removeEventListener('visibilitychange', onVis);
      layers.forEach((v) => v.removeEventListener('timeupdate', onTime));
    },
  };
}

function initGestSwiper(root: ParentNode): Swiper | undefined {
  const el = root.querySelector<HTMLElement>('.vc-ws-gestion-swiper');
  if (!el) return undefined;
  return new Swiper(el, {
    modules: [Navigation, Pagination, A11y],
    slidesPerView: 1.12,
    spaceBetween: 16,
    grabCursor: true,
    watchOverflow: true,
    navigation: {
      nextEl: root.querySelector<HTMLElement>('.vc-ws-gestion-next'),
      prevEl: root.querySelector<HTMLElement>('.vc-ws-gestion-prev'),
    },
    pagination: {
      el: root.querySelector<HTMLElement>('.vc-ws-gestion-pagination'),
      clickable: true,
    },
    breakpoints: {
      720: { slidesPerView: 1.65, spaceBetween: 20 },
      1024: { slidesPerView: 2.35, spaceBetween: 22 },
      1280: { slidesPerView: 3, spaceBetween: 24 },
    },
  });
}

/** Paridad con initWealthMotion() de wealth.html (Siwa-style motion stack). */
export function initWealthMotion(root: ParentNode): () => void {
  document.documentElement.classList.add('vc-ws-motion');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parallaxEls = [...root.querySelectorAll<HTMLElement>('[data-parallax]:not([data-parallax-reveal])')];
  const revealEls = [...root.querySelectorAll<HTMLElement>('[data-parallax-reveal]')];
  const coarsePointer = window.matchMedia('(hover: none)').matches;

  const revealVisible = (el: HTMLElement) => el.classList.add('dc-parallax-visible');

  const hero = root.querySelector<HTMLElement>('.vc-ws-hero');
  const heroMedia = root.querySelector<HTMLElement>('.vc-ws-hero__media');
  const heroVideoCleanup = initSeamlessHeroVideo(heroMedia, reduce);
  const heroVideoStack = heroVideoCleanup.stack;
  const header = root.querySelector<HTMLElement>('.vc-ws-header');
  let lenis: Lenis | undefined;
  let scrollY = window.scrollY;
  let lenisRaf: ((time: number) => void) | undefined;

  if (hero) {
    const markHeroReady = () => {
      hero.classList.add('vc-ws-hero--ready');
      if (!reduce) initHeroTitleLines(hero, reduce);
    };
    if (!reduce) requestAnimationFrame(markHeroReady);
    else markHeroReady();
  }

  root.querySelectorAll<HTMLElement>('.vc-ws-gestion-swiper [data-parallax-reveal]').forEach(revealVisible);

  const scrollOffset = () => {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--vc-ws-header-stack').trim();
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 122;
  };

  const onAnchorClick = (e: Event) => {
    const a = e.currentTarget as HTMLAnchorElement;
    const hash = a.getAttribute('href');
    if (!hash || !hash.startsWith('#') || hash.length < 2) return;
    const target = root.querySelector<HTMLElement>(hash);
    if (!target) return;
    e.preventDefault();
    const offset = -scrollOffset();
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: reduce ? 0 : 1.15 });
      return;
    }
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  const anchorLinks = [...root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  anchorLinks.forEach((a) => a.addEventListener('click', onAnchorClick));

  const gestSwiper = !reduce ? initGestSwiper(root) : undefined;
  const countObserver = observeCountUps(root, reduce);

  if (!reduce) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.92,
    });
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      scrollY = scroll;
      ScrollTrigger.update();
      runScrollFrame();
    });
    lenisRaf = (time: number) => {
      lenis?.raf(time);
      requestAnimationFrame(lenisRaf!);
    };
    requestAnimationFrame(lenisRaf);
  }

  if (reduce) {
    revealEls.forEach(revealVisible);
    root.querySelectorAll<HTMLVideoElement>('.vc-ws-hero__video').forEach((v) => {
      v.pause();
      v.removeAttribute('autoplay');
    });
    return () => {
      heroVideoCleanup.cleanup();
      anchorLinks.forEach((a) => a.removeEventListener('click', onAnchorClick));
      countObserver?.disconnect();
      gestSwiper?.destroy(true, true);
    };
  }

  let revealObserver: IntersectionObserver | undefined;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealVisible(entry.target as HTMLElement);
          revealObserver?.unobserve(entry.target);
        });
      },
      { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    revealEls.forEach((el) => revealObserver!.observe(el));
  } else {
    revealEls.forEach(revealVisible);
  }

  root.querySelectorAll<HTMLElement>('.vc-ws-flip').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (!coarsePointer) return;
      if (!card.classList.contains('is-flipped')) {
        e.preventDefault();
        root.querySelectorAll<HTMLElement>('.vc-ws-flip.is-flipped').forEach((other) => {
          if (other !== card) other.classList.remove('is-flipped');
        });
        card.classList.add('is-flipped');
      }
    });
  });

  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;

    if (hero && heroVideoStack) {
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / Math.max(rect.height + vh * 0.2, 1)));
      const scale = 1 + (1 - progress) * 0.06;
      const driftY = (1 - progress) * 28;
      heroVideoStack.style.transform = `translate(-50%, calc(-50% + ${driftY}px)) scale(${scale})`;
    }

    if (header) {
      header.classList.toggle('is-solid', scrollY > 48);
    }

    for (const el of parallaxEls) {
      const speed = parseFloat(el.getAttribute('data-parallax') || '0');
      const rect = el.getBoundingClientRect();
      const elDocTop = rect.top + scrollY;
      const offset = (scrollY + vh * 0.55 - elDocTop - rect.height * 0.5) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
    ticking = false;
  };

  const runScrollFrame = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  const onScroll = () => {
    scrollY = window.scrollY;
    runScrollFrame();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  return () => {
    heroVideoCleanup.cleanup();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    revealObserver?.disconnect();
    countObserver?.disconnect();
    anchorLinks.forEach((a) => a.removeEventListener('click', onAnchorClick));
    parallaxEls.forEach((el) => {
      el.style.transform = '';
    });
    if (heroVideoStack) heroVideoStack.style.transform = '';
    header?.classList.remove('is-solid');
    gestSwiper?.destroy(true, true);
    lenis?.destroy();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    document.documentElement.classList.remove('vc-ws-motion', 'lenis');
  };
}
