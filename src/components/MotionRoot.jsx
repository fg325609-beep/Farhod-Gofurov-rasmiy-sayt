'use client';

import { useEffect, useRef } from 'react';
import { bootMotion, gsap, ScrollTrigger, reducedMotion } from '@/lib/motion';
import { initAOS } from '@/lib/aos';
import styles from './MotionRoot.module.css';

// Butun sahifa uchun: silliq skroll (Lenis), GSAP, AOS va tepadagi skroll chizigʻi.
export default function MotionRoot() {
  const barRef = useRef(null);

  useEffect(() => {
    const stopMotion = bootMotion();
    const stopAOS = initAOS();
    document.documentElement.setAttribute('data-motion', 'ready');

    let st = null;
    if (barRef.current && !reducedMotion()) {
      st = ScrollTrigger.create({
        start: 0,
        end: () => document.documentElement.scrollHeight - window.innerHeight,
        onUpdate: (self) => gsap.set(barRef.current, { scaleX: self.progress }),
      });
    }

    // Shriftlar yuklangach oʻlchamlar oʻzgaradi — triggerlarni qayta hisoblaymiz.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      st && st.kill();
      stopAOS();
      stopMotion();
    };
  }, []);

  return <div ref={barRef} className={styles.bar} aria-hidden="true" />;
}
