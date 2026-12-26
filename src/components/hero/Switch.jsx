'use client';

import { useSyncExternalStore } from 'react';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { stage } from '@/lib/oyna/stage';
import { okina } from '../RevealText';
import styles from './Switch.module.css';

let audio = null;

// Kalit bosilgandagi qisqa «chiq» — fayl emas, oʻsha zahoti yasaladi.
function click(on) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(on ? 1900 : 1250, t);
    o.frequency.exponentialRampToValueAtTime(on ? 320 : 180, t + 0.03);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.05);
  } catch {}
}

export default function Switch({ lang, className = '' }) {
  const on = useSyncExternalStore(
    stage.subscribe,
    () => stage.power,
    () => false,
  );
  return (
    <button
      type="button"
      className={`${styles.switch} ${on ? styles.on : ''} ${className}`}
      role="switch"
      aria-checked={on}
      aria-label={tr(ui.hero.lightLabel, lang)}
      onClick={() => {
        click(!on);
        stage.toggle();
      }}
    >
      <span className={styles.label} aria-hidden="true">
        <b>{okina(tr(on ? ui.hero.lightOff : ui.hero.lightOn, lang))}</b>
        <span>{tr(ui.hero.lightHint, lang)}</span>
      </span>
      <span className={styles.plate} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sahna/kalit-0.webp" width={320} height={320} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sahna/kalit-1.webp" width={320} height={320} alt="" />
      </span>
    </button>
  );
}
