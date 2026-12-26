'use client';

import { useEffect, useState } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { stage } from '@/lib/oyna/stage';
import { ExternalIcon } from './Button';
import ProximityText from './ProximityText';
import { tashkentTime } from './Clock';
import styles from './Contact.module.css';

const NAMES = { telegram: 'Telegram', phone: 'Telefon', email: 'Email', linkedin: 'LinkedIn', instagram: 'Instagram', github: 'GitHub' };
const PHONE = { uz: 'Telefon', en: 'Phone', ru: 'Телефон' };

function entry(k, raw, lang) {
  if (k === 'phone') return { k, name: PHONE[lang], href: `tel:${raw.replace(/[^+\d]/g, '')}`, show: raw, copy: raw };
  if (k === 'email') return { k, name: NAMES[k], href: `mailto:${raw}`, show: raw, copy: raw };
  const last = new URL(raw).pathname.split('/').filter(Boolean).pop() || '';
  const show = k === 'linkedin' ? last.replace(/-[a-z0-9]{6,}$/i, '') : k === 'github' ? last : `@${last}`;
  return { k, name: NAMES[k], href: raw, show, external: true };
}

function Copy({ value, lang }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={styles.copy}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setOk(true);
          setTimeout(() => setOk(false), 1800);
        } catch {}
      }}
    >
      <span aria-live="polite">{tr(ok ? ui.contact.copied : ui.contact.copy, lang)}</span>
      <span className="sr-only"> {value}</span>
    </button>
  );
}

export default function Contact({ lang }) {
  const [text, setText] = useState('');
  const links = Object.keys(NAMES)
    .filter((k) => profile.links[k])
    .map((k) => entry(k, profile.links[k], lang));
  const tg = profile.links.telegram;

  // Hech kim yozmayotganda bino salomlashadi va Toshkent vaqtini koʻrsatadi.
  useEffect(() => {
    const set = () => stage.setIdle(ui.contact.idle[lang].map((x) => (x === '@time' ? tashkentTime() : x)));
    set();
    const id = setInterval(set, 10000);
    return () => clearInterval(id);
  }, [lang]);

  const type = (v) => {
    setText(v);
    stage.say(v);
  };

  return (
    <section id="contact" className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.screen}>
        <div className={styles.shade} aria-hidden="true" />
        <div className={`wrap ${styles.board}`}>
          <h2 id="contact-title" className={styles.title}>
            <ProximityText text={tr(ui.contact.title, lang)} rest={760} near={260} />
          </h2>
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              stage.wave();
              e.currentTarget.querySelector('input').blur();
            }}
          >
            <label htmlFor="board">{tr(ui.contact.board, lang)}</label>
            <div className={styles.field}>
              <input
                id="board"
                type="text"
                value={text}
                maxLength={48}
                autoComplete="off"
                enterKeyHint="done"
                placeholder={tr(ui.contact.placeholder, lang)}
                aria-describedby="board-hint"
                onChange={(e) => type(e.target.value)}
              />
              {tg ? (
                <a
                  className="btn btn-primary"
                  href={text.trim() ? `${tg}?text=${encodeURIComponent(text.trim())}` : tg}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn-roll">
                    <span>{tr(ui.contact.send, lang)}</span>
                    <span aria-hidden="true">{tr(ui.contact.send, lang)}</span>
                  </span>
                </a>
              ) : null}
            </div>
            <p id="board-hint">{tr(ui.contact.boardHint, lang)}</p>
          </form>
        </div>
      </div>

      <div className={styles.panel} data-solid>
        <div className="wrap">
          <p className={styles.lead}>{tr(ui.contact.text, lang)}</p>
          <ul className={styles.links}>
            {links.map((l, i) => (
              <li key={l.k} data-aos="fade-up" data-aos-delay={(i % 3) * 80}>
                <a className={styles.link} href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <span className={styles.net}>{l.name}</span>
                  <span className={styles.handle}>{l.show}</span>
                  <span className={styles.arrow} aria-hidden="true">
                    <ExternalIcon />
                  </span>
                </a>
                {l.copy ? <Copy value={l.copy} lang={lang} /> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
