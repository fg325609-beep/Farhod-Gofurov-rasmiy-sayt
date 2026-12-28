'use client';

import { useEffect, useRef } from 'react';
import { ochildi } from '@/lib/parda';
import { tovush } from '@/lib/tovush';
import styles from './Parda.module.css';

const ALL = ['yuk', 'otish', 'ketish', 'parda-och'];
const MIN = 1500; // birinchi kirishda parda kamida shuncha turadi
const MAX = 3800; // internet sekin boʻlsa ham bundan uzoq kuttirmaydi

// Deraza tavaqalari. Birinchi kirishda ular orasidan nur sizib chiqadi va foiz sanaladi,
// keyin ochiladi. Sahifadan sahifaga oʻtishda yopilib, yangi sahifada qayta ochiladi.
// Holat <html> klasslarida: yuk (yuklanish), ketish (yopilish), otish (yangi sahifa).
// JS boʻlmasa yoki «kamroq harakat» yoqilgan boʻlsa parda umuman chiqmaydi.
export default function Parda() {
  const hostRef = useRef(null);
  const numRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const host = hostRef.current;
    const num = numRef.current;
    let raf = 0;
    let timer = 0;

    const open = () => {
      root.classList.add('parda-och');
      tovush('oyna');
      ochildi();
      timer = setTimeout(() => root.classList.remove(...ALL), 1500);
    };

    if (root.classList.contains('yuk') || root.classList.contains('otish')) {
      const first = root.classList.contains('yuk');
      const img = document.querySelector('[data-birinchi]');
      let fonts = false;
      document.fonts?.ready.then(() => (fonts = true));
      const t0 = first ? 0 : performance.now();
      let shown = 0;
      const tick = () => {
        const t = performance.now() - t0;
        const scene = root.dataset.oyna === 'on' || root.dataset.film === 'on';
        const parts = (fonts ? 0.25 : 0) + (!img || img.complete ? 0.35 : 0) + (scene ? 0.4 : 0);
        const max = first ? MAX : 1400;
        const min = first ? MIN : 160;
        const goal = t > max ? 1 : Math.min(Math.max(parts, 0.86 * (t / max)), 0.08 + t / min);
        shown += (goal - shown) * (first ? 0.11 : 0.5);
        const p = shown > 0.992 ? 1 : shown;
        host.style.setProperty('--p', p.toFixed(3));
        if (first) num.textContent = String(Math.floor(p * 100));
        if (p >= 1) open();
        else raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else ochildi();

    // Sayt ichidagi havola: avval parda yopiladi, keyin sahifa almashadi
    const onClick = (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a || a.target || a.hasAttribute('download') || a.origin !== window.location.origin) return;
      if (a.pathname === window.location.pathname) return;
      if (!root.classList.contains('motion-ok')) return;
      e.preventDefault();
      try {
        sessionStorage.setItem('otish', '1');
      } catch {}
      tovush('oyna');
      root.classList.remove(...ALL);
      root.classList.add('ketish');
      timer = setTimeout(() => {
        window.location.href = a.href;
      }, 620);
    };
    // «Orqaga» bosilganda sahifa xotiradan yopiq parda bilan qaytishi mumkin
    const onShow = (e) => {
      if (!e.persisted) return;
      root.classList.remove(...ALL);
      try {
        sessionStorage.removeItem('otish');
      } catch {}
    };
    // Parda ortidagi sahifa siljimasin
    const hold = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('pageshow', onShow);
    host.addEventListener('wheel', hold, { passive: false });
    host.addEventListener('touchmove', hold, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      document.removeEventListener('click', onClick);
      window.removeEventListener('pageshow', onShow);
      host.removeEventListener('wheel', hold);
      host.removeEventListener('touchmove', hold);
    };
  }, []);

  return (
    <div ref={hostRef} className={styles.parda} aria-hidden="true">
      <div className={`${styles.tavaqa} ${styles.chap}`} />
      <div className={`${styles.tavaqa} ${styles.ong}`}>
        <i />
      </div>
      <div className={styles.nur} />
      <p className={styles.son}>
        <span ref={numRef}>0</span>
      </p>
    </div>
  );
}
