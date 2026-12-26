'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { stage } from '@/lib/oyna/stage';
import styles from './Story.module.css';

const S = profile.story;
const TONE = { rom: 'kun', tok: 'tun', kod: 'kun', ai: 'tun' };

// Rom → Tok → Kod → AI. Har boʻlimda uch qavat: orqada yirik harflar, oʻrtada buyum
// (Buyumlar.jsx canvasi), oldinda matn va izohlar. Qavatlar alohida yopishadi —
// shunda buyum harflarning oldida, matnning orqasida turadi.
export default function Story({ lang }) {
  const kodRef = useRef(null);
  const [typed, setTyped] = useState('');

  useEffect(() => {
    stage.typing = typed.length > 0;
  }, [typed]);

  // Klaviatura sahnasi ekranda boʻlsa, yozilgan harflar orqadagi yirik yozuvga chiqadi.
  useEffect(() => {
    const art = kodRef.current;
    let timer = 0;
    const live = () => {
      const r = art.getBoundingClientRect();
      return r.top < window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.6;
    };
    const put = (ch) => {
      setTyped((t) => (ch === 'Backspace' ? t.slice(0, -1) : (t + ch).slice(-7)));
      clearTimeout(timer);
      timer = setTimeout(() => setTyped(''), 4200);
    };
    let own = false;
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea') || !live()) return;
      own = true;
      stage.press(e.code);
      own = false;
      if (e.key === 'Backspace') put('Backspace');
      else if (/^[\p{L}\p{N}]$/u.test(e.key)) put(e.key);
    };
    const off = stage.onKey((code) => {
      if (own) return;
      if (code === 'Backspace') put('Backspace');
      else if (/^(Key|Digit)/.test(code)) put(code.slice(-1));
    });
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      off();
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <section id="story" aria-labelledby="story-title">
      <noscript>
        <style>{'[data-sahna]{height:100vh!important}'}</style>
      </noscript>
      <h2 id="story-title" className="sr-only">
        {tr(ui.story.title, lang)}
      </h2>
      {S.map((c) => {
        const title = tr(c.title, lang);
        const big = c.key === 'kod' && typed ? typed : title;
        return (
          <article
            key={c.key}
            ref={c.key === 'kod' ? kodRef : undefined}
            className={`t-${TONE[c.key]} ${styles.scene} ${styles[c.key] || ''}`}
            data-sahna={c.key}
            data-tone={TONE[c.key]}
            data-tomon={TONE[c.key] === 'kun' ? 'ong' : 'chap'}
          >
            <div className={styles.back} aria-hidden="true">
              <p
                className={`${styles.giant} ${c.key === 'kod' && typed ? styles.typed : ''}`}
                style={{ '--n': Math.max(3, Array.from(big).length) }}
              >
                {big}
              </p>
            </div>
            <div className={styles.front} data-old>
              <ul className={styles.notes} aria-hidden="true">
                {(c.notes || []).map((n, i) => (
                  <li
                    key={i}
                    className={n.x < 0 ? styles.left : styles.right}
                    style={{ '--x': n.x, '--y': n.y, '--l': n.l || 70, '--i': i }}
                  >
                    {tr(n.text, lang)}
                  </li>
                ))}
              </ul>
              <div className={styles.copy}>
                <h3 className="sr-only">{title}</h3>
                <p className={styles.place}>{tr(c.place, lang)}</p>
                <p className={styles.text}>{tr(c.text, lang)}</p>
                {c.hint ? <p className={styles.hint}>{tr(c.hint, lang)}</p> : null}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
