'use client';

import { useState } from 'react';
import { tovush } from '@/lib/tovush';
import styles from './Natija.module.css';

const MENU = [
  ['Osh', 45000, 'devzira, mol goʻshti'],
  ['Lagʻmon', 38000, 'qoʻlda choʻzilgan'],
  ['Somsa', 12000, 'tandirdan'],
  ['Koʻk choy', 8000, 'choynak'],
];
const TIMES = ['18:00', '19:00', '20:00'];
const sum = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

// AI «yozib bergan» sayt. Haqiqatan ishlaydi: taom qoʻshiladi, hisob chiqadi, joy band qilinadi.
export default function Choyxona({ compact = false }) {
  const [cart, setCart] = useState({ Osh: 1 });
  const [time, setTime] = useState('19:00');
  const [done, setDone] = useState('');
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = MENU.reduce((s, [n, p]) => s + p * (cart[n] || 0), 0);
  const add = (n, d) => {
    tovush('tugma');
    setDone('');
    setCart((c) => ({ ...c, [n]: Math.min(20, Math.max(0, (c[n] || 0) + d)) }));
  };
  return (
    <div className={`${styles.choy} ${compact ? styles.ixcham : ''}`}>
      <header>
        <b>Chinor</b>
        <span>choyxona</span>
      </header>
      <h4>Choy damlandi, joy tayyor</h4>
      <ul>
        {MENU.map(([n, p, d]) => (
          <li key={n}>
            <span>
              <b>{n}</b>
              <small>{d}</small>
            </span>
            <i>{sum(p)}</i>
            <span className={styles.son}>
              <button type="button" aria-label={`${n}: kamaytirish`} onClick={() => add(n, -1)} disabled={!cart[n]}>
                −
              </button>
              <em aria-live="polite">{cart[n] || 0}</em>
              <button type="button" aria-label={`${n}: qoʻshish`} onClick={() => add(n, 1)}>
                +
              </button>
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.band}>
        <div role="group" aria-label="Vaqt">
          {TIMES.map((t) => (
            <button key={t} type="button" aria-pressed={t === time} onClick={() => setTime(t)}>
              {t}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.asosiy}
          disabled={!count}
          onClick={() => {
            tovush('tayyor');
            setDone(`Joy band: soat ${time}, ${count} ta taom, ${sum(total)} soʻm`);
          }}
        >
          {count ? `${sum(total)} soʻm, band qilish` : 'Taom tanlang'}
        </button>
      </div>
      <p className={`${styles.xabar} ${done ? styles.xabarOn : ''}`} role="status">
        {done}
      </p>
    </div>
  );
}
