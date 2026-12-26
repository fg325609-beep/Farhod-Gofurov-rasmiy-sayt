'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { scrollToY } from '@/lib/motion';
import LiveCode from './LiveCode';
import styles from './Story.module.css';

const S = profile.story;

// Rom → Tok → Kod → AI. Matn yopishib turadi, ortidagi bino esa skroll
// bilan oʻzgaradi (sahnalar: src/lib/oyna/engine.js).
export default function Story({ lang }) {
  const rootRef = useRef(null);
  const railRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const bars = Array.from(railRef.current.querySelectorAll('[data-bar]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const q = Math.min(3.999, Math.max(0, (-r.top / Math.max(1, r.height - window.innerHeight)) * S.length));
      setActive(Math.min(S.length - 1, Math.floor(q + 0.04)));
      bars.forEach((b, i) => {
        b.style.transform = `scaleX(${Math.min(1, Math.max(0, q - i)).toFixed(4)})`;
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, []);

  const goTo = (i) => {
    const root = rootRef.current;
    const top = root.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + ((root.offsetHeight - window.innerHeight) * (i + 0.8)) / S.length);
  };

  return (
    <section ref={rootRef} id="story" className={styles.story} aria-labelledby="story-title">
      <h2 id="story-title" className="sr-only">
        {tr(ui.story.title, lang)}
      </h2>
      <div className={styles.sticky}>
        <div className={styles.shade} aria-hidden="true" />
        <div className={`wrap ${styles.frame}`}>
          <ol className={styles.chapters}>
            {S.map((c, i) => (
              <li key={c.key} className={`${styles.chapter} ${c.key === 'kod' ? styles.withCode : ''} ${active === i ? styles.on : ''}`}>
                <h3 className={styles.title}>
                  <span className="sr-only">{tr(c.title, lang)}</span>
                  {Array.from(tr(c.title, lang)).map((ch, k) => (
                    <span key={k} className={styles.ch} aria-hidden="true">
                      <span style={{ '--k': k }}>{ch}</span>
                    </span>
                  ))}
                </h3>
                <p className={styles.text}>{tr(c.text, lang)}</p>
                {c.key === 'kod' ? <LiveCode lang={lang} active={active === i} onReach={() => active !== i && goTo(i)} /> : null}
              </li>
            ))}
          </ol>
          <ol ref={railRef} className={styles.rail}>
            {S.map((c, i) => (
              <li key={c.key}>
                <button type="button" onClick={() => goTo(i)} aria-current={active === i ? 'step' : undefined}>
                  <span className={styles.bar} aria-hidden="true">
                    <span data-bar />
                  </span>
                  <span className={styles.place}>{tr(c.place, lang)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
