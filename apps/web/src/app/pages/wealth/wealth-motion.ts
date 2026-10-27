/** Paridad con initWealthMotion() de wealth.html (hero video + parallax chevrons). */
export function initWealthMotion(root: ParentNode): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parallaxEls = [...root.querySelectorAll<HTMLElement>('[data-parallax]:not([data-parallax-reveal])')];
  const revealEls = [...root.querySelectorAll<HTMLElement>('[data-parallax-reveal]')];
  const coarsePointer = window.matchMedia('(hover: none)').matches;

  const revealVisible = (el: HTMLElement) => el.classList.add('dc-parallax-visible');

  const heroVideo = root.querySelector<HTMLVideoElement>('.vc-ws-hero__video');
  let onVisChange: (() => void) | undefined;
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.loop = true;
    heroVideo.setAttribute('loop', '');
    heroVideo.setAttribute('muted', '');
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

  if (reduce) {
    revealEls.forEach(revealVisible);
    if (heroVideo) {
      heroVideo.pause();
      heroVideo.removeAttribute('autoplay');
    }
    return () => {
      if (onVisChange) document.removeEventListener('visibilitychange', onVisChange);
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
    const scrollY = window.scrollY;
    for (const el of parallaxEls) {
      const speed = parseFloat(el.getAttribute('data-parallax') || '0');
      const rect = el.getBoundingClientRect();
      const elDocTop = rect.top + scrollY;
      const offset = (scrollY + vh * 0.55 - elDocTop - rect.height * 0.5) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  return () => {
    if (onVisChange) document.removeEventListener('visibilitychange', onVisChange);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    revealObserver?.disconnect();
    parallaxEls.forEach((el) => {
      el.style.transform = '';
    });
  };
}
