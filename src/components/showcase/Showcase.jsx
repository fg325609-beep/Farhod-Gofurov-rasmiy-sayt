'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { profile } from '@/content/profile';
import { ui, LANG_META } from '@/content/ui';
import { tr, formatDate } from '@/lib/i18n';
import { gsap, finePointer, reducedMotion } from '@/lib/motion';
import RevealText from '../RevealText';
import Button, { ExternalIcon } from '../Button';
import { SCREENS } from './Screens';
import styles from './Showcase.module.css';

const F = profile.featured;

// Keng ekranda yopishqoq qurilma, torida — har qadamning oʻz qurilmasi ishlaydi
// (koʻrinmaydigan nusxadagi animatsiya taymerlari behuda aylanmasin).
const WIDE = '(min-width: 961px)';
function subscribeWide(cb) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
function useWide() {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}
const KIND = (key) => (key === 'desktop' ? 'laptop' : 'phone');

// Ramka — suratga olingan haqiqiy qurilma, ekrani shaffof: ichida jonli HTML turadi.
// data-telefon — kabel ulanadigan joy (src/components/Buyumlar.jsx).
export function Device({ kind, children, label, className = '' }) {
  return (
    <div className={`${styles.device} ${kind === 'laptop' ? styles.laptop : styles.phone} ${className}`} data-cursor={label}>
      <div className={styles.screen}>{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.ramTel} src="/qurilma/telefon.webp" width={900} height={1800} alt="" loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.ramLap} src="/qurilma/noutbuk.webp" width={1800} height={1250} alt="" loading="lazy" decoding="async" />
      <span className={styles.body} data-telefon={kind} aria-hidden="true" />
    </div>
  );
}

export default function Showcase({ lang }) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef([]);
  const tiltRef = useRef(null);
  const wide = useWide();

  // Faol qadam: tepasi ekran oʻrtasidan yuqoriga chiqqan oxirgi qadam
  // (hali birortasi yetib kelmagan boʻlsa — birinchisi).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let idx = 0;
      stepRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < mid) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Qurilma sichqonchaga qarab ozgina egiladi.
  useEffect(() => {
    const el = tiltRef.current;
    if (!el || !finePointer() || reducedMotion()) return undefined;
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    const move = (e) => {
      ry((e.clientX / window.innerWidth - 0.62) * 22);
      rx((0.5 - e.clientY / window.innerHeight) * 14);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      gsap.killTweensOf(el);
    };
  }, []);

  const kind = KIND(F.steps[active].key);
  const meta = [
    { k: tr(ui.project.started, lang), v: formatDate(F.started, lang) },
    { k: tr(ui.project.version, lang), v: F.version },
    { k: tr(ui.project.platforms, lang), v: tr(F.platforms, lang) },
    { k: tr(ui.project.role, lang), v: tr(F.role, lang) },
  ];

  return (
    <section id="toshkentgpt" className={`section band t-tun ${styles.showcase}`} data-tone="tun" data-solid aria-labelledby="tgpt-title">
      {/* Orqa fon — qorongʻi devor. Kabel telefonga ulangach, orqasidan nur yonadi. */}
      <div className={styles.city} aria-hidden="true">
        <div />
      </div>
      <div className={`wrap ${styles.front}`}>
        <header className={styles.head}>
          <div className={styles.badge} data-aos="zoom-in">
            <Image src={F.logo} alt="" width={72} height={72} />
          </div>
          <RevealText as="h2" id="tgpt-title" className={`h2 ${styles.title}`} text={F.name} />
          <p className={`lead ${styles.lead}`} data-aos="fade-up" data-aos-delay="120">
            {tr(F.lead, lang)}
          </p>
          <dl className={styles.meta}>
            {meta.map((m, i) => (
              <div key={m.k} data-aos="fade-up" data-aos-delay={160 + i * 80}>
                <dt>{m.k}</dt>
                <dd>{m.v}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className={styles.stage}>
          <ul className={styles.steps}>
            {F.steps.map((step, i) => {
              const Screen = SCREENS[step.key];
              return (
                <li
                  key={step.key}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  data-step={i}
                  className={`${styles.step} ${active === i ? styles.stepOn : ''}`}
                >
                  <div className={styles.inline} aria-hidden="true">
                    <Device kind={KIND(step.key)}>
                      <Screen active={!wide && active === i} />
                    </Device>
                  </div>
                  <h3 className={styles.stepTitle}>{tr(step.title, lang)}</h3>
                  <p className={styles.stepText}>{tr(step.text, lang)}</p>
                </li>
              );
            })}
          </ul>

          <div className={styles.sticky} aria-hidden="true">
            <div ref={tiltRef} className={styles.tilt}>
              <Device kind={kind} label="ToshkentGPT">
                {F.steps.map((step, i) => {
                  const Screen = SCREENS[step.key];
                  return (
                    <div key={step.key} className={`${styles.layer} ${active === i ? styles.layerOn : ''}`}>
                      <Screen active={wide && active === i} />
                    </div>
                  );
                })}
              </Device>
            </div>
            <ol className={styles.rail}>
              {F.steps.map((step, i) => (
                <li key={step.key} className={active === i ? styles.railOn : ''} />
              ))}
            </ol>
          </div>
        </div>

        <footer className={styles.foot}>
          <div className={styles.stack}>
            <p className={styles.stackLabel} data-aos="fade-up">
              {tr(ui.project.stack, lang)}
            </p>
            <ul className={styles.stackList}>
              {F.stack.map((t, i) => (
                <li key={t} data-aos="fade-up" data-aos-delay={i * 50}>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.ctas} data-aos="fade-up" data-aos-delay="200">
            <Button href={LANG_META[lang].ish}>{tr(ui.project.page, lang)}</Button>
            <Button href={F.url} external variant="ghost" icon={<ExternalIcon />}>
              {tr(ui.project.open, lang)}
            </Button>
          </div>
        </footer>
      </div>
    </section>
  );
}
