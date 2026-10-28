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
  const heroVideo = root.querySelector<HTMLVideoElement>('.vc-ws-hero__video');
  const header = root.querySelector<HTMLElement>('.vc-ws-header');
  let onVisChange: (() => void) | undefined;
  let lenis: Lenis | undefined;
  let scrollY = window.scrollY;
  let lenisRaf: ((time: number) => void) | undefined;

  let onVideoTime: (() => void) | undefined;
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.loop = false;
    heroVideo.removeAttribute('loop');
    heroVideo.setAttribute('muted', '');
    const loopIn = 0.02;
    const loopTail = 0.05;
    onVideoTime = () => {
      if (reduce || !Number.isFinite(heroVideo.duration)) return;
      if (heroVideo.duration - heroVideo.currentTime <= loopTail) {
        heroVideo.currentTime = loopIn;
      }
    };
    heroVideo.addEventListener('timeupdate', onVideoTime);
    const keepPlaying = () => {
      if (reduce || document.hidden) return;
      if (heroVideo.paused || heroVideo.ended) {
        heroVideo.play().catch(() => {});
      }
    };
    heroVideo.addEventListener('ended', keepPlaying);
    heroVideo.addEventListener('stalled', keepPlaying);
    onVisChange = () => keepPlaying();
    document.addEventListener('visibilitychange', onVisChange);
    if (!reduce) keepPlaying();
  }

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
    if (heroVideo) {
      heroVideo.pause();
      heroVideo.removeAttribute('autoplay');
    }
    return () => {
      if (onVisChange) document.removeEventListener('visibilitychange', onVisChange);
      if (heroVideo && onVideoTime) heroVideo.removeEventListener('timeupdate', onVideoTime);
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

    if (hero && heroVideo) {
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / Math.max(rect.height + vh * 0.2, 1)));
      const scale = 1 + (1 - progress) * 0.06;
      const driftY = (1 - progress) * 28;
      heroVideo.style.transform = `translate(-50%, calc(-50% + ${driftY}px)) scale(${scale})`;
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
    if (onVisChange) document.removeEventListener('visibilitychange', onVisChange);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    revealObserver?.disconnect();
    countObserver?.disconnect();
    anchorLinks.forEach((a) => a.removeEventListener('click', onAnchorClick));
    if (heroVideo && onVideoTime) heroVideo.removeEventListener('timeupdate', onVideoTime);
    parallaxEls.forEach((el) => {
      el.style.transform = '';
    });
    if (heroVideo) heroVideo.style.transform = '';
    header?.classList.remove('is-solid');
    gestSwiper?.destroy(true, true);
    lenis?.destroy();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    document.documentElement.classList.remove('vc-ws-motion', 'lenis');
  };
}
