'use client';

import { useEffect, useState } from 'react';
import { tovush } from '@/lib/tovush';
import styles from './Natija.module.css';

const TASKS = [
  { q: 'f(x) = x³', a: ['3x²', 'x²', '3x'], ok: 0, why: 'Daraja oldinga tushadi, oʻzi bittaga kamayadi.' },
  { q: 'f(x) = 5x² + 2x', a: ['5x + 2', '10x + 2', '10x'], ok: 1, why: 'Har bir hadni alohida ol: 10x va 2.' },
  { q: 'f(x) = sin x', a: ['−sin x', '−cos x', 'cos x'], ok: 2, why: 'Sinusning hosilasi kosinus, ishorasi oʻzgarmaydi.' },
];

// Suhbat ichidagi kichik mashq: javob darhol tekshiriladi.
export default function Mashq({ onStep }) {
  const [pick, setPick] = useState([]);
  // Keyingi misol ochilganda suhbat pastga suriladi
  useEffect(() => {
    if (pick.length) onStep?.();
  }, [pick.length, onStep]);
  const right = pick.filter((v, i) => v === TASKS[i].ok).length;
  return (
    <div className={styles.mashq}>
      <p>Mana, uchta misol. Hosilasini top:</p>
      <ol>
        {TASKS.slice(0, Math.min(TASKS.length, pick.length + 1)).map((t, i) => {
          const v = pick[i];
          return (
            <li key={t.q}>
              <b>{t.q}</b>
              <div>
                {t.a.map((x, j) => (
                  <button
                    key={x}
                    type="button"
                    disabled={v !== undefined}
                    className={v === undefined ? '' : j === t.ok ? styles.togri : j === v ? styles.xato : ''}
                    onClick={() => {
                      tovush(j === t.ok ? 'tayyor' : 'tugma');
                      setPick((p) => [...p, j]);
                    }}
                  >
                    {x}
                  </button>
                ))}
              </div>
              {v !== undefined ? <small>{v === t.ok ? 'Toʻgʻri, jigar!' : `Yoʻq. ${t.why}`}</small> : null}
            </li>
          );
        })}
      </ol>
      {pick.length === TASKS.length ? (
        <p>
          {TASKS.length} tadan {right} tasi toʻgʻri.{' '}
          {right === TASKS.length ? 'Imtihonga tayyorsan!' : 'Yana bir marta koʻrib chiq, ertaga chiqadi.'}
        </p>
      ) : null}
    </div>
  );
}
