'use client';

import { useEffect, useRef } from 'react';
import { profile } from '@/content/profile';
import { ui, LANG_META } from '@/content/ui';
import { tr } from '@/lib/i18n';
import Button from '../Button';
import Switch from './Switch';
import styles from './Hero.module.css';

// Bosh ekran: shom payti, gʻisht devor. Ism — devordagi yonadigan harflar
// (surat: components/Stage.jsx). Matn skroll boshlanishi bilan soʻnadi,
// kamera esa ishxona derazasiga yaqinlashadi.
export default function Hero({ lang }) {
  const rootRef = useRef(null);
  const copyRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const copy = copyRef.current;
    const id = requestAnimationFrame(() => root.classList.add(styles.isIn));
    let raf = 0;
    const update = () => {
      raf = 0;
      const k = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.36)));
      copy.style.opacity = String(1 - k);
      copy.style.visibility = k >= 1 ? 'hidden' : '';
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
    };
  }, []);

  return (
    <section ref={rootRef} id="top" className={`sahna-ustida ${styles.hero}`} data-tone="tun">
      <div className={styles.first}>
        <h1 className="sr-only">{profile.name}</h1>
        <div ref={copyRef} className={styles.copy}>
          <div className={styles.text}>
            <p className={styles.role}>{tr(profile.role, lang)}</p>
            <p className={styles.intro}>{tr(profile.intro, lang)}</p>
          </div>
          <div className={styles.ctas}>
            <Button href={LANG_META[lang].ish}>{tr(ui.hero.ctaWork, lang)}</Button>
            <Button href="#contact" variant="ghost">
              {tr(ui.hero.ctaContact, lang)}
            </Button>
          </div>
          <Switch lang={lang} className={styles.switch} />
        </div>
      </div>
    </section>
  );
}
