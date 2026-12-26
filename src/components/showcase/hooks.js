'use client';

import { useEffect, useState } from 'react';

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Barcha ilgaklar bir xil tamoyilda: ekran faol boʻlmasa qiymat darhol 0
// koʻrsatiladi, holat esa effekt tozalanganda (cleanup) nolga qaytariladi.

/**
 * Ekran faol boʻlganda bosqichlarni vaqt boʻyicha oshiradi:
 * useStage(active, [400, 1200, 2600]) → 0, 1, 2, 3.
 * «Kamroq harakat» yoqilgan boʻlsa — darhol oxirgi bosqich.
 */
export function useStage(active, delays) {
  const [stage, setStage] = useState(0);
  const key = delays.join(',');
  useEffect(() => {
    if (!active) return undefined;
    const list = key.split(',').map(Number);
    const timers = prefersReduced()
      ? [setTimeout(() => setStage(list.length), 0)]
      : list.map((ms, i) => setTimeout(() => setStage(i + 1), ms));
    return () => {
      timers.forEach(clearTimeout);
      setStage(0);
    };
  }, [active, key]);
  return active ? stage : 0;
}

/** Matnni harfma-harf «yozadi» (AI javobi oqimi kabi). */
export function useTyping(text, run, cps = 42) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    if (prefersReduced()) {
      const t = setTimeout(() => setN(text.length), 0);
      return () => {
        clearTimeout(t);
        setN(0);
      };
    }
    let i = 0;
    const step = Math.max(1, Math.round(cps / 30));
    const id = setInterval(() => {
      i = Math.min(text.length, i + step);
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, 1000 / 30);
    return () => {
      clearInterval(id);
      setN(0);
    };
  }, [text, run, cps]);
  const shownN = run ? n : 0;
  return { shown: text.slice(0, shownN), done: shownN >= text.length };
}

/** 0 → 100 gacha sanovchi (yuklash/render foizi). */
export function useProgress(run, ms = 1600) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!run) return undefined;
    if (prefersReduced()) {
      const t = setTimeout(() => setP(100), 0);
      return () => {
        clearTimeout(t);
        setP(0);
      };
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      setP(Math.round(100 * (1 - Math.pow(1 - k, 2))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setP(0);
    };
  }, [run, ms]);
  return run ? p : 0;
}
