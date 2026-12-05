import { useEffect } from 'react';

/** Progressive enhancement for scroll reveals, gentle pointer depth and press ripples. */
export default function MotionProvider() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    root.classList.add('motion-enhanced');

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>([
      '.hero-copy', '.intro-strip', '.section-block', '.why-section', '.faq-section',
      '.contact-layout', '.route-hero', '.route-details', '.route-cta', '.studio-note',
    ].join(',')));
    const ambientAnimations = Array.from(document.querySelectorAll<HTMLElement | SVGElement>(
      '.studio-marquee__track, .agentic-workflow__flow',
    ));
    const flashlightTimers = new Map<HTMLElement, number>();
    let revealObserver: IntersectionObserver | null = null;
    let ambientObserver: IntersectionObserver | null = null;
    if (!reducedMotion.matches && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('motion-visible');
            revealObserver?.unobserve(entry.target);
          }
        }), { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
      ambientObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
        const animatedElement = entry.target as HTMLElement | SVGElement;
        animatedElement.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
      }), { threshold: 0.05 });
    }

    revealItems.forEach((item, index) => {
      item.style.setProperty('--motion-order', String(index % 5));
      if (revealObserver) {
        item.classList.add('motion-ready');
        revealObserver.observe(item);
      }
    });
    ambientAnimations.forEach((item) => ambientObserver?.observe(item));

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      const eventTarget = event.target as HTMLElement;
      const visual = eventTarget.closest<HTMLElement>('.project-visual--flashlight');
      if (visual) {
        const bounds = visual.getBoundingClientRect();
        visual.style.setProperty('--light-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
        visual.style.setProperty('--light-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
        if (event.pointerType !== 'mouse') visual.classList.add('flashlight-active');
      }
      if (event.pointerType !== 'mouse') return;
      const hero = eventTarget.closest<HTMLElement>('.hero');
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        const art = hero.querySelector<HTMLElement>('.hero-art');
        art?.style.setProperty('--grid-rotate-x', `${62 + (0.5 - y) * 3}deg`);
        art?.style.setProperty('--grid-rotate-z', `${-8 + (x - 0.5) * 2}deg`);
        art?.style.setProperty('--scene-shift-x', `${(x - 0.5) * 10}px`);
        hero.style.setProperty('--follow-x', `${(x - 0.5) * 7}px`);
      }
      const target = eventTarget.closest<HTMLElement>('[data-motion-tilt], .hero-art');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (!target.matches('.hero-art')) {
        target.style.setProperty('--tilt-x', `${(0.5 - y) * 4}deg`);
        target.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      const visual = (event.target as HTMLElement).closest<HTMLElement>('.project-visual--flashlight');
      if (!visual || event.pointerType === 'mouse') return;
      const existing = flashlightTimers.get(visual);
      if (existing) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        visual.classList.remove('flashlight-active');
        flashlightTimers.delete(visual);
      }, 900);
      flashlightTimers.set(visual, timer);
    };
    const onPointerLeave = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches?.('[data-motion-tilt], .hero-art')) {
        target.style.removeProperty('--tilt-x');
        target.style.removeProperty('--tilt-y');
        target.style.removeProperty('--pointer-x');
        target.style.removeProperty('--pointer-y');
      }
      if (target.matches?.('.hero')) target.style.removeProperty('--follow-x');
    };
    const onPress = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      const eventTarget = event.target as HTMLElement;
      const visual = eventTarget.closest<HTMLElement>('.project-visual--flashlight');
      if (visual && event.pointerType !== 'mouse') {
        const bounds = visual.getBoundingClientRect();
        visual.style.setProperty('--light-x', `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
        visual.style.setProperty('--light-y', `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
        visual.classList.add('flashlight-active');
      }
      const target = eventTarget.closest<HTMLElement>('[data-ripple]');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--ripple-x', `${event.clientX - rect.left}px`);
      target.style.setProperty('--ripple-y', `${event.clientY - rect.top}px`);
      target.classList.remove('ripple-active');
      requestAnimationFrame(() => target.classList.add('ripple-active'));
    };
    const onMotionPreference = () => {
      if (reducedMotion.matches) {
        revealObserver?.disconnect();
        ambientObserver?.disconnect();
        ambientAnimations.forEach((item) => { item.style.animationPlayState = 'paused'; });
        revealItems.forEach((item) => item.classList.add('motion-visible'));
      } else {
        ambientAnimations.forEach((item) => ambientObserver?.observe(item));
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true, capture: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('pointerdown', onPress, { passive: true });
    reducedMotion.addEventListener('change', onMotionPreference);

    return () => {
      revealObserver?.disconnect();
      ambientObserver?.disconnect();
      ambientAnimations.forEach((item) => item.style.removeProperty('animation-play-state'));
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave, true);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('pointerdown', onPress);
      flashlightTimers.forEach((timer) => window.clearTimeout(timer));
      flashlightTimers.clear();
      reducedMotion.removeEventListener('change', onMotionPreference);
      root.classList.remove('motion-enhanced');
    };
  }, []);

  return null;
}
