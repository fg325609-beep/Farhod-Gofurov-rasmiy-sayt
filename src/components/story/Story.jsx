'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { stage } from '@/lib/oyna/stage';
import { okina } from '../RevealText';
import styles from './Story.module.css';

const S = profile.story;
const TONE = { rom: 'kun', tok: 'tun', kod: 'kun', ai: 'tun' };
// Ikkinchi gap kinoning qayerida chiqadi: profil yaqinlashganda, chiroq yonganda,
// klaviatura yigʻilganda, chip joyiga tushganda.
const BURILISH = { rom: 0.9, tok: 0.835, kod: 0.93, ai: 0.86 };

const POZA = { rom: 'rom-end', tok: 'tok-on', kod: 'kod-up', ai: 'ai-on' };

// Rom → Tok → Kod → AI. Har boʻlimda uch qavat: orqada yirik harflar, oʻrtada kino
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
      <h2 id="story-title" className="sr-only">
        {tr(ui.story.title, lang)}
      </h2>
      {S.map((c) => {
        const title = tr(c.title, lang);
        const big = c.key === 'kod' && typed ? typed : title;
        const second = tr(c.gap, lang);
        return (
          <article
            key={c.key}
            ref={c.key === 'kod' ? kodRef : undefined}
            className={`t-${TONE[c.key]} ${styles.scene} ${styles[c.key] || ''}`}
            data-sahna={c.key}
            data-tone={TONE[c.key]}
            data-tomon={c.key === 'kod' ? 'ong' : 'chap'}
            data-burilish={BURILISH[c.key]}
            data-qism="1"
            data-yozuv={c.key === 'kod' && typed ? 'bor' : undefined}
          >
            <div className={styles.back} aria-hidden="true">
              <p
                className={`${styles.giant} ${c.key === 'kod' && typed ? styles.typed : ''}`}
                style={{ '--n': Math.max(3, Array.from(big).length) }}
              >
                {big}
              </p>
              {/* JS boʻlmasa kino oʻrnida oxirgi poza turadi */}
              <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.poza} src={`/kadr/poza/${POZA[c.key]}.webp`} alt="" loading="lazy" />
              </noscript>
            </div>
            <div className={styles.front} data-old>
              <ul className={styles.notes} aria-hidden="true">
                {(c.notes || []).map((n) => (
                  <li key={n.key} data-izoh={n.key} data-dan={n.dan} data-gacha={n.gacha} data-x={n.x} data-y={n.y}>
                    <i />
                    <span>
                      <b>{tr(n.text, lang)}</b>
                    </span>
                  </li>
                ))}
              </ul>
              <div className={styles.copy}>
                <h3 className="sr-only">{title}</h3>
                <p className={styles.place}>{tr(c.place, lang)}</p>
                <p className={styles.text}>{tr(c.text, lang)}</p>
              </div>
              <div className={styles.gap}>
                <p className={styles.big}>
                  <span className="sr-only">{second}</span>
                  <span aria-hidden="true">
                    {second.split(' ').map((w, i) => (
                      <span key={i} style={{ '--i': i }}>
                        {okina(w)}{' '}
                      </span>
                    ))}
                  </span>
                </p>
                {c.hint ? <p className={styles.hint}>{tr(c.hint, lang)}</p> : null}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
