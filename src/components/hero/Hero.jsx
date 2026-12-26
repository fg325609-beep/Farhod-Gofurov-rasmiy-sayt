'use client';

import { useEffect, useRef } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import Button from '../Button';
import Clock from '../Clock';
import Switch from './Switch';
import styles from './Hero.module.css';

// Ism ikki qatorda: «Farhod» / «Gʻofurov». Har bir harf alohida — kirishda
// pastdan koʻtariladi, sichqoncha yaqinlashganda esa ingichkalashadi
// (Unbounded — oʻzgaruvchan shrift, 'wght' oʻqi 200…900).
const LINES = profile.name.split(' ');
const REST = 760;
const THIN = 250;

export default function Hero({ lang }) {
  const rootRef = useRef(null);
  const nameRef = useRef(null);

  // Kirish: ism harflari koʻtariladi (binoning chiroqlari OynaStage'da yonadi).
  useEffect(() => {
    const id = requestAnimationFrame(() => rootRef.current?.classList.add(styles.isIn));
    return () => cancelAnimationFrame(id);
  }, []);

  // Ismni konteyner kengligiga moslash + har bir harfning kengligini qotirish
  // (ogʻirlik oʻzgarganda qator «sakramasligi» uchun).
  useEffect(() => {
    const name = nameRef.current;
    const chars = Array.from(name.querySelectorAll('[data-ch]'));
    const lines = Array.from(name.querySelectorAll('[data-line]'));

    const fit = () => {
      chars.forEach((c) => {
        c.style.width = '';
      });
      name.style.setProperty('--fit', '100px');
      const widest = Math.max(...lines.map((l) => l.scrollWidth));
      const avail = name.clientWidth;
      const byWidth = (100 * avail) / Math.max(widest, 1);
      const byHeight = window.innerHeight * (window.innerWidth < 720 ? 0.13 : window.innerHeight < 760 ? 0.18 : 0.205);
      const size = Math.max(44, Math.min(byWidth * 0.995, byHeight));
      name.style.setProperty('--fit', `${size.toFixed(2)}px`);
      chars.forEach((c) => {
        c.style.width = `${c.getBoundingClientRect().width.toFixed(2)}px`;
      });
    };

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };
    fit();
    // Unbounded yuklangach harflar kengligi oʻzgaradi — qayta oʻlchaymiz.
    const fonts = document.fonts;
    if (fonts) {
      fonts.load(`760 100px ${getComputedStyle(name).fontFamily}`).then(schedule, schedule);
      fonts.addEventListener?.('loadingdone', schedule);
    }
    const ro = new ResizeObserver(schedule);
    ro.observe(name);
    return () => {
      ro.disconnect();
      fonts?.removeEventListener?.('loadingdone', schedule);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Sichqoncha yaqinidagi harflar ingichkalashadi.
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;

    const root = rootRef.current;
    const chars = Array.from(nameRef.current.querySelectorAll('[data-ch] > span'));
    const cur = chars.map(() => REST);
    let centers = [];
    let mx = -9999;
    let my = -9999;
    let raf = 0;
    let active = false;

    const measure = () => {
      centers = chars.map((c) => {
        const r = c.parentElement.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };

    const frame = () => {
      let moving = false;
      const radius = Math.max(160, window.innerWidth * 0.16);
      for (let i = 0; i < chars.length; i++) {
        const dx = mx - centers[i].x;
        const dy = (my - centers[i].y) * 1.4;
        const d2 = (dx * dx + dy * dy) / (radius * radius);
        const target = active ? REST - (REST - THIN) * Math.exp(-d2 * 2.2) : REST;
        const next = cur[i] + (target - cur[i]) * 0.16;
        if (Math.abs(next - cur[i]) > 0.4) moving = true;
        cur[i] = next;
        chars[i].style.fontVariationSettings = `'wght' ${next.toFixed(1)}`;
      }
      raf = moving || active ? requestAnimationFrame(frame) : 0;
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        active = true;
        measure();
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => {
      active = false;
      // Sichqoncha hali qimirlamagan boʻlsa, harflar oʻlchanmagan — kadr kerak emas.
      if (!raf && centers.length) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => active && measure();

    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  let n = 0;
  return (
    <section ref={rootRef} id="top" className={styles.hero}>
      <div className={styles.shade} aria-hidden="true" />

      <div className={`wrap ${styles.inner}`}>
        <h1 ref={nameRef} className={styles.name}>
          <span className="sr-only">{profile.name}</span>
          {LINES.map((line, li) => (
            <span key={li} className={styles.line} data-line aria-hidden="true">
              {Array.from(line).map((ch) => {
                const i = n++;
                return (
                  <span key={i} className={`${styles.ch} ${ch === 'ʻ' ? styles.okina : ''}`} data-ch style={{ '--i': i }}>
                    <span>{ch}</span>
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <div className={styles.copy}>
          <p className={styles.role}>{tr(profile.role, lang)}</p>
          <p className={styles.intro}>{tr(profile.intro, lang)}</p>
          <div className={styles.ctas}>
            <Button href="#toshkentgpt">{tr(ui.hero.ctaWork, lang)}</Button>
            <Button href="#contact" variant="ghost">
              {tr(ui.hero.ctaContact, lang)}
            </Button>
          </div>
        </div>
      </div>

      <div className={`wrap ${styles.bottom}`}>
        <p className={styles.place}>
          <span className={styles.live} aria-hidden="true" />
          <span>{tr(profile.city, lang)}</span>
          <Clock className={styles.time} />
        </p>
        <Switch lang={lang} />
      </div>
    </section>
  );
}
