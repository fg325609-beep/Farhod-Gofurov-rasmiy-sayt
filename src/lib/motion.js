'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let lenis = null;
let booted = false;

export function reducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function finePointer() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function getLenis() {
  return lenis;
}

/** Sahifadagi istalgan joyga silliq oʻtish (Lenis boʻlmasa — oddiy). */
export function scrollToTarget(target, { offset = 0, immediate = false } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (lenis) {
    lenis.scrollTo(el ?? 0, { offset, duration: immediate ? 0 : 1.5, immediate, force: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}

/** Aniq balandlikka oʻtish (hikoya boblari uchun). */
export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6, force: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo(0, y);
}

/** GSAP + ScrollTrigger + Lenis ni bir marta ishga tushiradi. */
export function bootMotion() {
  if (booted || typeof window === 'undefined') return () => {};
  booted = true;
  gsap.registerPlugin(ScrollTrigger);

  const onAnchorClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el);
    history.replaceState(null, '', id);
    // Klaviatura foydalanuvchilari uchun fokusni ham koʻchiramiz.
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  document.addEventListener('click', onAnchorClick);

  let tick = null;
  if (!reducedMotion()) {
    lenis = new Lenis({ lerp: 0.095, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    tick = (time) => lenis && lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  return () => {
    document.removeEventListener('click', onAnchorClick);
    if (tick) gsap.ticker.remove(tick);
    if (lenis) lenis.destroy();
    lenis = null;
    booted = false;
  };
}

export { gsap, ScrollTrigger };
