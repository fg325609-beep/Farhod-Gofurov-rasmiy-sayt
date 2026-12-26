'use client';

import { useEffect, useRef } from 'react';
import { gsap, getLenis, reducedMotion } from '@/lib/motion';
import styles from './Skills.module.css';

// Ikki qator soʻz qarama-qarshi tomonga oqadi; tez skroll qilinsa — tezlashadi.
export default function Marquee({ words }) {
  const rowA = useRef(null);
  const rowB = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    const rows = [
      { el: rowA.current, dir: -1, x: 0 },
      { el: rowB.current, dir: 1, x: 0 },
    ];
    let boost = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(rowA.current.parentElement);

    const tick = (_, dt) => {
      if (!visible) return;
      const lenis = getLenis();
      const v = lenis ? Math.min(Math.abs(lenis.velocity), 60) : 0;
      boost += (v * 0.9 - boost) * 0.08;
      rows.forEach((r) => {
        const half = r.el.scrollWidth / 2;
        if (!half) return;
        r.x += r.dir * (0.045 + boost * 0.012) * dt;
        if (r.x <= -half) r.x += half;
        if (r.x > 0) r.x -= half;
        r.el.style.transform = `translate3d(${r.x}px,0,0)`;
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  const line = (key) => (
    <>
      {[0, 1].map((dup) => (
        <span key={`${key}${dup}`} className={styles.chunk} aria-hidden={dup ? 'true' : undefined}>
          {words.map((w, i) => (
            <span key={i} className={styles.word}>
              {w}
              <span className={styles.sep} aria-hidden="true">
                ʻ
              </span>
            </span>
          ))}
        </span>
      ))}
    </>
  );

  return (
    <div className={styles.marquee} aria-hidden="true">
      <div ref={rowA} className={styles.row}>
        {line('a')}
      </div>
      <div ref={rowB} className={`${styles.row} ${styles.rowOutline}`}>
        {line('b')}
      </div>
    </div>
  );
}
