'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { profile } from '@/content/profile';
import { ui, LANGS, LANG_META } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { getLenis } from '@/lib/motion';
import { ovozAlmash, ovozHolati, ovozKuzat, ovozTikla } from '@/lib/tovush';
import Logo from './Logo';
import styles from './Nav.module.css';

const hasWork = ['experience', 'education', 'startups', 'ideas', 'bots', 'works'].some((k) => profile[k]?.length);

// Ikki sahifaning menyusi. `key` — boʻlim (#…), `href` — boshqa sahifa.
function navItems(lang, page) {
  if (page === 'ish')
    return [
      { id: 'sinov', label: tr(ui.nav.demo, lang) },
      { id: 'ornatish', label: tr(ui.nav.install, lang) },
      { id: 'journey', label: tr(ui.nav.log, lang) },
      { href: LANG_META[lang].path, label: tr(ui.home, lang) },
    ];
  return [
    { id: 'story', label: tr(ui.nav.story, lang) },
    { id: 'toshkentgpt', label: tr(ui.nav.project, lang) },
    { id: 'about', label: tr(ui.nav.about, lang) },
    hasWork ? { id: 'work', label: tr(ui.nav.work, lang) } : null,
    { id: 'contact', label: tr(ui.nav.contact, lang) },
  ].filter(Boolean);
}

function Ovoz({ lang }) {
  const on = useSyncExternalStore(ovozKuzat, ovozHolati, () => false);
  useEffect(() => ovozTikla(), []);
  return (
    <button
      type="button"
      className={`${styles.ovoz} ${on ? styles.ovozOn : ''}`}
      aria-pressed={on}
      aria-label={tr(ui.sound, lang)}
      title={tr(ui.sound, lang)}
      data-ovoz
      onClick={ovozAlmash}
    >
      <i />
      <i />
      <i />
      <i />
    </button>
  );
}

export default function Nav({ lang, page = 'bosh' }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [tone, setTone] = useState('tun');
  const [top, setTop] = useState(true);
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const items = navItems(lang, page);
  const path = (l) => (page === 'ish' ? LANG_META[l].ish : LANG_META[l].path);
  // Tepadagi ajralib turgan tugma: bosh sahifada — «Ishlarim» sahifasi, u yerda — oʻrnatish
  const main =
    page === 'ish' ? { href: '#ornatish', label: tr(ui.nav.install, lang) } : { href: LANG_META[lang].ish, label: tr(ui.nav.page, lang) };

  // Pastga skroll — menyu yashirinadi, yuqoriga — qaytadi.
  useEffect(() => {
    let last = window.scrollY;
    const zones = Array.from(document.querySelectorAll('[data-tone]'));
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < window.innerHeight * 0.4);
      // Menyu ostidagi boʻlim qorongʻimi yoki yorugʻmi — yozuv rangi shunga qarab almashadi
      const under = zones.filter((z) => z.getBoundingClientRect().top <= 38).pop();
      if (under) setTone(under.dataset.tone);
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
    const sections = items.map((i) => i.id && document.getElementById(i.id)).filter(Boolean);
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
      className={`${styles.nav} ${tone === 'kun' && !open ? styles.kun : ''} ${top && !open ? styles.clear : ''} ${hidden && !open ? styles.hidden : ''} ${open ? styles.isOpen : ''}`}
    >
      <div className={`wrap ${styles.bar}`}>
        <a href={LANG_META[lang].path} className={styles.logoLink} aria-label={`${profile.name} — ${tr(ui.home, lang)}`}>
          <Logo className={styles.logo} />
        </a>

        <nav className={styles.links} aria-label={tr(ui.menu, lang)}>
          {items
            .filter((i) => `#${i.id}` !== main.href)
            .map((i) => (
              <a
                key={i.id || i.href}
                href={i.href || `#${i.id}`}
                className={i.id && active === i.id ? styles.current : ''}
                aria-current={i.id && active === i.id ? 'location' : undefined}
              >
                {i.label}
              </a>
            ))}
        </nav>
        <a href={main.href} className={styles.main} data-magnetic>
          {main.label}
        </a>

        <Ovoz lang={lang} />

        <div className={styles.langs} role="group" aria-label={tr(ui.language, lang)}>
          {LANGS.map((l) => (
            <a
              key={l}
              href={path(l)}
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
            {(page === 'ish' ? items : [...items, main]).map((i, idx) => (
              <li key={i.id || i.href} style={{ '--k': idx }}>
                <a href={i.href || `#${i.id}`} className={i === main ? styles.panelMain : ''} onClick={() => setOpen(false)}>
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
              href={path(l)}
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
