'use client';

import { useEffect } from 'react';
import { gsap, finePointer, reducedMotion } from '@/lib/motion';

// [data-magnetic] tugmalar kursorga ozgina «tortiladi».
export default function Magnet() {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return undefined;
    let el = null;
    const move = (e) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.26,
        y: (e.clientY - r.top - r.height / 2) * 0.34,
        duration: 0.6,
        ease: 'power3.out',
      });
    };
    const over = (e) => {
      const m = e.target.closest?.('[data-magnetic]') || null;
      if (m === el) return;
      if (el) gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      el = m;
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
    };
  }, []);
  return null;
}
