'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, reducedMotion } from '@/lib/motion';

// Katta matn: skroll qilinganda soʻzlar birin-ketin «yonadi».
export default function Statement({ text, className }) {
  const ref = useRef(null);
  const words = text.split(/\s+/);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    const spans = el.querySelectorAll('[data-w]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        spans,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: 0.6 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} data-w>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
