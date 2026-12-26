'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import { ui, LANGS, LANG_META } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { getLenis } from '@/lib/motion';
import styles from './Nav.module.css';

const hasWork = ['experience', 'education', 'startups', 'ideas', 'bots', 'works'].some((k) => profile[k]?.length);

export function navItems(lang) {
  return [
    { id: 'story', label: tr(ui.nav.story, lang) },
    { id: 'about', label: tr(ui.nav.about, lang) },
    { id: 'toshkentgpt', label: tr(ui.nav.project, lang) },
    hasWork ? { id: 'work', label: tr(ui.nav.work, lang) } : null,
    { id: 'contact', label: tr(ui.nav.contact, lang) },
  ].filter(Boolean);
}

export function Logo({ className }) {
  return (
    <span className={className}>
      F<span className="accent">ʻ</span>
    </span>
  );
}

export default function Nav({ lang }) {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const items = navItems(lang);

  // Pastga skroll — menyu yashirinadi, yuqoriga — qaytadi.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Qaysi boʻlim ekranda — menyuda belgilanadi.
  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mobil menyu: skrollni toʻxtatish, Esc bilan yopish, fokusni boshqarish.
  useEffect(() => {
    const lenis = getLenis();
    const btn = btnRef.current;
    if (open) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      const first = panelRef.current?.querySelector('a');
      first?.focus();
      const onKey = (e) => {
        if (e.key === 'Escape') setOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        lenis?.start();
        document.body.style.overflow = '';
        btn?.focus();
      };
    }
    return undefined;
  }, [open]);

  return (
    <header
      data-solid
      className={`${styles.nav} ${hidden && !open ? styles.hidden : ''} ${solid ? styles.solid : ''} ${open ? styles.isOpen : ''}`}
    >
      <div className={`wrap ${styles.bar}`}>
        <a href={LANG_META[lang].path} className={styles.logoLink} aria-label={`${profile.name} — ${tr(ui.home, lang)}`}>
          <Logo className={styles.logo} />
        </a>

        <nav className={styles.links} aria-label={tr(ui.menu, lang)}>
          {items.map((i) => (
            <a
              key={i.id}
              href={`#${i.id}`}
              className={active === i.id ? styles.current : ''}
              aria-current={active === i.id ? 'location' : undefined}
            >
              {i.label}
            </a>
          ))}
        </nav>

        <div className={styles.langs} role="group" aria-label={tr(ui.language, lang)}>
          {LANGS.map((l) => (
            <a
              key={l}
              href={LANG_META[l].path}
              hrefLang={l}
              lang={l}
              className={l === lang ? styles.langOn : ''}
              aria-current={l === lang ? 'true' : undefined}
              title={LANG_META[l].label}
            >
              {LANG_META[l].short}
            </a>
          ))}
        </div>

        <button
          ref={btnRef}
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={styles.menuLabel}>{open ? tr(ui.close, lang) : tr(ui.menu, lang)}</span>
          <span className={styles.burger} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <div id="mobile-menu" ref={panelRef} className={styles.panel} hidden={!open}>
        <nav aria-label={tr(ui.menu, lang)}>
          <ul className={styles.panelList}>
            {items.map((i, idx) => (
              <li key={i.id} style={{ '--k': idx }}>
                <a href={`#${i.id}`} onClick={() => setOpen(false)}>
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.panelFoot}>
          {LANGS.map((l) => (
            <a
              key={l}
              href={LANG_META[l].path}
              hrefLang={l}
              lang={l}
              className={l === lang ? styles.langOn : ''}
              aria-current={l === lang ? 'true' : undefined}
            >
              {LANG_META[l].label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
