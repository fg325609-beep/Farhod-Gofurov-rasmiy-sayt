'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr, formatDate } from '@/lib/i18n';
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

function Device({ kind, children, label }) {
  return (
    <div className={`${styles.device} ${kind === 'laptop' ? styles.laptop : styles.phone}`} data-cursor={label}>
      <div className={styles.screen}>
        {children}
        <span className={styles.island} aria-hidden="true" />
      </div>
      <span className={styles.base} aria-hidden="true" />
    </div>
  );
}

export default function Showcase({ lang }) {
  const [active, setActive] = useState(0);
  const stepRefs = useRef([]);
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

  const kind = KIND(F.steps[active].key);
  const meta = [
    { k: tr(ui.project.started, lang), v: formatDate(F.started, lang) },
    { k: tr(ui.project.version, lang), v: F.version },
    { k: tr(ui.project.platforms, lang), v: tr(F.platforms, lang) },
    { k: tr(ui.project.role, lang), v: tr(F.role, lang) },
  ];

  return (
    <section id="toshkentgpt" className={`section ${styles.showcase}`} data-solid aria-labelledby="tgpt-title">
      <div className="wrap">
        <header className={styles.head}>
          <div className={styles.badge} data-aos="zoom-in">
            <Image src={F.logo} alt="" width={88} height={88} />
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
            <div className={styles.glow} data-kind={kind} />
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
          <div data-aos="fade-up" data-aos-delay="200">
            <Button href={F.url} external icon={<ExternalIcon />}>
              {tr(ui.project.open, lang)}
            </Button>
          </div>
        </footer>
      </div>
    </section>
  );
}
