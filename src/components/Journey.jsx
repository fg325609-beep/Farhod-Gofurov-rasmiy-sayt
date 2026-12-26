'use client';

import { useEffect, useRef } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr, formatDay, formatDate, yearOf } from '@/lib/i18n';
import { gsap, ScrollTrigger, reducedMotion } from '@/lib/motion';
import RevealText from './RevealText';
import styles from './Journey.module.css';

const dayNo = (iso) => Math.round((Date.parse(iso) - Date.parse(profile.featured.started)) / 864e5) + 1;

// Vaqt chizigʻi: skroll bilan chiziq toʻladi, nuqtalar yonadi, chapdagi
// hisoblagich esa birinchi commitʼdan beri oʻtgan kunni sanaydi.
export default function Journey({ lang }) {
  const listRef = useRef(null);
  const fillRef = useRef(null);
  const dayRef = useRef(null);
  const items = profile.journey;

  useEffect(() => {
    const list = listRef.current;
    const dots = list.querySelectorAll('[data-dot]');
    if (reducedMotion()) {
      dots.forEach((d) => d.classList.add(styles.lit));
      return undefined;
    }
    gsap.registerPlugin(ScrollTrigger);
    const days = items.map((it) => dayNo(it.date));
    const out = dayRef.current;
    const count = () => {
      const line = window.innerHeight * 0.62;
      const ys = Array.from(dots, (d) => d.getBoundingClientRect().top);
      let v = days[0];
      for (let i = 1; i < ys.length; i++) {
        if (ys[i] <= line) v = days[i];
        else if (ys[i - 1] <= line) {
          v = days[i - 1] + ((line - ys[i - 1]) / (ys[i] - ys[i - 1])) * (days[i] - days[i - 1]);
          break;
        } else break;
      }
      out.textContent = String(Math.floor(v));
    };
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: list, start: 'top bottom', end: 'bottom top', onUpdate: count, onRefresh: count });
      gsap.fromTo(
        fillRef.current,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: 0.5 } },
      );
      dots.forEach((d) => {
        ScrollTrigger.create({
          trigger: d,
          start: 'top 62%',
          onEnter: () => d.classList.add(styles.lit),
          onLeaveBack: () => d.classList.remove(styles.lit),
        });
      });
    }, list);
    return () => ctx.revert();
  }, [items]);

  if (!items?.length) return null;

  return (
    <section id="journey" className={`section band t-tun ${styles.journey}`} data-tone="tun" data-solid aria-labelledby="journey-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.head}>
          <RevealText as="h2" id="journey-title" className={`h2 ${styles.h}`} text={tr(ui.journey.title, lang)} />
          <p className="lead" data-aos="fade-up" data-aos-delay="120">
            {tr(ui.journey.lead, lang)}
          </p>
          <p className={styles.counter} data-aos="fade-up" data-aos-delay="200">
            <span ref={dayRef} className={styles.num}>
              {dayNo(items[items.length - 1].date)}
            </span>
            <span className={styles.unit}>{tr(ui.journey.day, lang)}</span>
          </p>
        </div>

        <div ref={listRef} className={styles.list}>
          <span className={styles.track} aria-hidden="true">
            <span ref={fillRef} className={styles.fill} />
          </span>
          <ol className={styles.items}>
            {items.map((it, i) => {
              const prevYear = i > 0 ? yearOf(items[i - 1].date) : null;
              const y = yearOf(it.date);
              return (
                <li key={it.date + i} className={styles.item}>
                  <time className={styles.date} dateTime={it.date} data-aos="fade-right" title={formatDate(it.date, lang)}>
                    <span className={styles.day}>{formatDay(it.date, lang)}</span>
                    {y !== prevYear ? <span className={styles.year}>{y}</span> : null}
                  </time>
                  <span className={styles.dot} data-dot aria-hidden="true" />
                  <div className={styles.body} data-aos="fade-up">
                    <h3 className={styles.title}>{tr(it.title, lang)}</h3>
                    <p className={styles.text}>{tr(it.text, lang)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
