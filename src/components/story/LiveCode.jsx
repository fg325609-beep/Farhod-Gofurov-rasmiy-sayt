'use client';

import { useState } from 'react';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { stage } from '@/lib/oyna/stage';
import styles from './LiveCode.module.css';

// Haqiqiy boshqaruv: har bir rangli qiymat — tugma, bosilganda bino oʻzgaradi.
const OPTIONS = {
  naqsh: ['atlas', 'panjara', 'tolqin'],
  rang: ['firuza', 'zarhal', 'anor'],
  tezlik: [1, 2.5, 5, 0],
  oyna: ['brauzer', 'xona'],
};
const SHOW = { tolqin: 'toʻlqin' };

export default function LiveCode({ lang, active, onReach }) {
  const [cfg, setCfg] = useState({ ...stage.cfg });

  const next = (key) => {
    const list = OPTIONS[key];
    const value = list[(list.indexOf(cfg[key]) + 1) % list.length];
    setCfg({ ...cfg, [key]: value });
    stage.setCfg({ [key]: value });
  };

  const token = (key) => {
    const v = cfg[key];
    const isNum = typeof v === 'number';
    return (
      <button
        type="button"
        className={`${styles.token} ${isNum ? styles.num : ''}`}
        data-ink={key === 'rang' ? v : undefined}
        aria-label={`${key}: ${SHOW[v] || v} — ${tr(ui.story.change, lang)}`}
        onClick={() => next(key)}
      >
        <span key={String(v)} className={styles.value}>
          {isNum ? v : `'${SHOW[v] || v}'`}
        </span>
      </button>
    );
  };

  return (
    <div className={styles.card} data-solid onFocusCapture={onReach} data-active={active || undefined}>
      <div className={styles.head} aria-hidden="true">
        <i />
        <i />
        <i />
        <span>bino.js</span>
      </div>
      <div className={styles.code} lang="uz">
        <p>
          <b>const</b> bino = <em>oynalar</em>({'{'}
        </p>
        {Object.keys(OPTIONS).map((k) => (
          <p key={k} className={styles.indent}>
            {k}: {token(k)},
          </p>
        ))}
        <p>{'})'}</p>
        <p>
          <button type="button" className={styles.run} onClick={() => stage.wave()} aria-label={tr(ui.story.run, lang)}>
            bino.<em>toʻlqin</em>()
          </button>
        </p>
      </div>
      <p className={styles.hint}>{tr(ui.story.hint, lang)}</p>
    </div>
  );
}
