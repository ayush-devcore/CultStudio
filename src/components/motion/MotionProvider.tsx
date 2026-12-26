import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Progressive enhancement for Lenis scrolling, ScrollTrigger motion, pointer depth and press ripples. */
export default function MotionProvider({ routeKey }: { routeKey: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    root.classList.add('motion-enhanced');

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>([
      '.intro-strip', '.section-block', '.service-card', '.process-step', '.project-card',
      '.why-section', '.faq-section', '.contact-layout', '.route-details', '.route-cta', '.studio-note',
    ].join(',')));
    const ambientAnimations = Array.from(document.querySelectorAll<HTMLElement | SVGElement>(
      '.studio-marquee__track, .agentic-workflow__flow',
    ));
    const flashlightTimers = new Map<HTMLElement, number>();
    const ownedTriggers: ScrollTrigger[] = [];
    const ownedTimelines: gsap.core.Timeline[] = [];
    let ambientObserver: IntersectionObserver | null = null;
    let lenis: Lenis | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    let stopLenisScroll: (() => void) | null = null;
    let nativeProgressListener: (() => void) | null = null;

    if ('IntersectionObserver' in window) {
      ambientObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
        const animatedElement = entry.target as HTMLElement | SVGElement;
        animatedElement.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
      }), { threshold: 0.05 });
      ambientAnimations.forEach((item) => ambientObserver?.observe(item));
    }

    const progressBar = document.querySelector<HTMLElement>('.scroll-progress__bar');
    const heroArt = document.querySelector<HTMLElement>('.hero-art');
    const updateProgress = (progress: number) => {
      progressBar?.style.setProperty('transform', `scaleX(${Math.min(1, Math.max(0, progress))})`);
    };
    const updateNativeProgress = () => {
      const scrollRange = Math.max(1, root.scrollHeight - window.innerHeight);
      updateProgress(window.scrollY / scrollRange);
    };

    const clearScrollMotion = () => {
      ownedTimelines.forEach((timeline) => timeline.kill());
      ownedTimelines.length = 0;
      ownedTriggers.forEach((trigger) => trigger.kill());
      ownedTriggers.length = 0;
      if (stopLenisScroll) stopLenisScroll();
      stopLenisScroll = null;
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenisTicker = null;
      lenis?.destroy();
      lenis = null;
      if (nativeProgressListener) {
        window.removeEventListener('scroll', nativeProgressListener);
        window.removeEventListener('resize', nativeProgressListener);
        nativeProgressListener = null;
      }
      gsap.ticker.sleep();
    };

    const setupScrollMotion = () => {
      clearScrollMotion();
      if (reducedMotion.matches) {
        updateNativeProgress();
        nativeProgressListener = updateNativeProgress;
        window.addEventListener('scroll', nativeProgressListener, { passive: true });
        window.addEventListener('resize', nativeProgressListener, { passive: true });
        revealItems.forEach((item) => item.classList.add('motion-visible'));
        return;
      }

      lenis = new Lenis({ autoRaf: false, anchors: true, smoothWheel: true });
      stopLenisScroll = lenis.on('scroll', (event) => {
        updateProgress(event.progress);
        ScrollTrigger.update();
      });
      lenisTicker = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(lenisTicker);

      revealItems.forEach((item, index) => {
        item.style.setProperty('--motion-order', String(index % 5));
        item.classList.add('motion-ready');
        ownedTriggers.push(ScrollTrigger.create({
          trigger: item,
          start: 'top 90%',
          onEnter: () => item.classList.add('motion-visible'),
          onEnterBack: () => item.classList.add('motion-visible'),
          onLeaveBack: () => item.classList.remove('motion-visible'),
        }));
      });

      for (const selector of ['.services-grid > .service-card', '.process-grid > .process-step']) {
        const cards = Array.from(document.querySelectorAll<HTMLElement>(selector));
        cards.forEach((card, index) => card.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 55}ms`));
      }

      if (heroArt) {
        const parallax = gsap.timeline({
          scrollTrigger: { trigger: heroArt, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
        ownedTimelines.push(parallax);
        parallax.to(heroArt, { '--parallax-art-y': '-10px', ease: 'none' }, 0)
          .to(heroArt, { '--parallax-scene-y': '-22px', ease: 'none' }, 0)
          .to(heroArt, { '--parallax-badge-y': '-14px', ease: 'none' }, 0);
        if (parallax.scrollTrigger) ownedTriggers.push(parallax.scrollTrigger);
      }
      ScrollTrigger.refresh();
    };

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
      if (event.pointerType !== 'mouse' || !finePointer.matches) return;
      const hero = eventTarget.closest<HTMLElement>('.hero');
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        const art = hero.querySelector<HTMLElement>('.hero-art');
        art?.style.setProperty('--grid-rotate-x', `${62 + (0.5 - y) * 3}deg`);
        art?.style.setProperty('--grid-rotate-z', `${-8 + (x - 0.5) * 2}deg`);
        art?.style.setProperty('--scene-shift-x', `${(x - 0.5) * 10}px`);
        art?.style.setProperty('--scene-tilt-x', `${(0.5 - y) * 1.4}deg`);
        art?.style.setProperty('--scene-tilt-y', `${(x - 0.5) * 1.8}deg`);
        art?.style.setProperty('--art-tilt-x', `${(0.5 - y) * 0.65}deg`);
        art?.style.setProperty('--art-tilt-y', `${(x - 0.5) * 0.85}deg`);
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
      if (target.matches?.('.hero-art')) {
        ['--scene-tilt-x', '--scene-tilt-y', '--art-tilt-x', '--art-tilt-y', '--scene-shift-x'].forEach((property) => target.style.removeProperty(property));
      }
      if (target.matches?.('.hero')) {
        target.style.removeProperty('--follow-x');
        const art = target.querySelector<HTMLElement>('.hero-art');
        ['--grid-rotate-x', '--grid-rotate-z', '--scene-shift-x', '--scene-tilt-x', '--scene-tilt-y', '--art-tilt-x', '--art-tilt-y'].forEach((property) => art?.style.removeProperty(property));
      }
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
      setupScrollMotion();
      if (reducedMotion.matches) {
        ambientObserver?.disconnect();
        ambientAnimations.forEach((item) => { item.style.animationPlayState = 'paused'; });
        revealItems.forEach((item) => item.classList.add('motion-visible'));
        if (heroArt) {
          ['--parallax-art-y', '--parallax-scene-y', '--parallax-badge-y', '--scene-tilt-x', '--scene-tilt-y', '--art-tilt-x', '--art-tilt-y', '--scene-shift-x', '--grid-rotate-x', '--grid-rotate-z'].forEach((property) => heroArt.style.removeProperty(property));
        }
      } else {
        ambientAnimations.forEach((item) => ambientObserver?.observe(item));
      }
    };

    setupScrollMotion();
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true, capture: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('pointerdown', onPress, { passive: true });
    reducedMotion.addEventListener('change', onMotionPreference);

    return () => {
      clearScrollMotion();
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
      revealItems.forEach((item) => {
        item.classList.remove('motion-ready', 'motion-visible');
        item.style.removeProperty('--motion-order');
        item.style.removeProperty('--reveal-delay');
      });
      root.classList.remove('motion-enhanced');
    };
  }, [routeKey]);

  return null;
}
