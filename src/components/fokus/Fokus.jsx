'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { LANG_META, ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { finePointer, gsap, reducedMotion } from '@/lib/motion';
import { tovush } from '@/lib/tovush';
import Button from '../Button';
import styles from './Fokus.module.css';

const Q = profile.fokus;
const LAST = Q.length - 1;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Fokus: har qadamda avval yirik soʻz tiniq, odam xira; keyin kamera fokusi odamga koʻchadi.
// Oxirgi qadamda chiroq yonadi: fon toʻq sariqqa toʻladi va hammasi tiniqlashadi.
export default function Fokus({ lang }) {
  const rootRef = useRef(null);
  const [at, setAt] = useState(LAST); // JS boʻlmasa oxirgi qadam koʻrinib turadi

  useEffect(() => {
    const root = rootRef.current;
    const still = reducedMotion();
    const follow = !still && finePointer();
    let was = null;
    let timer = 0;
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    const move = (e) => {
      m.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      m.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = (time, delta) => {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // Birinchi hisob uzoqdan ham oʻtadi: boʻlim yaqinlashganda toʻq sariq fon bir lahza ham koʻrinmasin
      if (was !== null && (r.top > vh * 1.2 || r.bottom < -vh * 0.2)) return;
      const p = -r.top / Math.max(1, r.height - vh);
      const i = r.top > vh * 0.5 ? -1 : Math.min(LAST, Math.floor(clamp(p, 0, 0.999) * (Q.length + 0.35)));
      if (i !== was) {
        clearTimeout(timer);
        if (was !== null && i === LAST && was === LAST - 1) tovush('yon');
        else if (was !== null && i >= 0) timer = setTimeout(() => tovush('fokus'), 760); // belgi yuzda qotgan payt
        was = i;
        setAt(i);
      }
      if (!follow) return;
      const k = 1 - Math.exp(-delta * 0.005);
      const x = m.x + (m.tx - m.x) * k;
      const y = m.y + (m.ty - m.y) * k;
      if (Math.abs(x - m.x) + Math.abs(y - m.y) < 0.0004) return;
      m.x = x;
      m.y = y;
      root.style.setProperty('--mx', x.toFixed(4));
      root.style.setProperty('--my', y.toFixed(4));
    };
    gsap.ticker.add(tick);
    if (follow) window.addEventListener('pointermove', move, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  if (!Q.length) return null;

  return (
    <section
      ref={rootRef}
      id="fokus"
      className={`band t-kun ${styles.fokus} ${at === LAST ? styles.topdi : ''}`}
      data-tone="kun"
      data-solid
      aria-labelledby="fokus-title"
    >
      <h2 id="fokus-title" className="sr-only">
        {tr(ui.about.how, lang)}
      </h2>
      <ol className="sr-only">
        {Q.map((q) => (
          <li key={q.src}>
            {tr(q.word, lang)}. {tr(q.text, lang)}
          </li>
        ))}
      </ol>
      <div className={styles.sahna}>
        <div className={styles.nur} aria-hidden="true" />
        {Q.map((q, i) => {
          const word = tr(q.word, lang);
          const on = i === at ? styles.hozir : '';
          return (
            <p
              key={q.src}
              className={`${styles.soz} ${styles[q.side]} ${on} ${i === LAST ? styles.tiniq : ''}`}
              style={{ '--n': Math.max(5, word.replace(/[ʻʼ’' ]/g, '').length), '--b': q.h / 1170 }}
              aria-hidden="true"
            >
              {word.split(/(?=[^ʻʼ’])/u).map((c, j) => (
                <span key={j} style={{ '--j': j }}>
                  {c}
                </span>
              ))}
            </p>
          );
        })}
        {Q.map((q, i) => (
          <figure
            key={q.src}
            className={`${styles.odam} ${styles[q.side]} ${i === at ? styles.hozir : ''}`}
            style={{ '--b': q.h / 1170, '--ar': `${q.w} / ${q.h}`, '--fx': q.face[0], '--fy': q.face[1], '--fw': q.face[2] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={q.src} alt={tr(q.alt, lang)} width={q.w} height={q.h} loading="lazy" decoding="async" />
            <i className={styles.nishon} aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </i>
          </figure>
        ))}
        {Q.map((q, i) => (
          <div key={q.src} className={`${styles.gap} ${styles[q.side]} ${i === at ? styles.hozir : ''}`} inert={i !== at}>
            <p aria-hidden="true">{tr(q.text, lang)}</p>
            {i === LAST ? (
              <Button href={LANG_META[lang].ish} magnetic={false}>
                {tr(ui.hero.ctaWork, lang)}
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
