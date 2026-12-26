'use client';

import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import { scrollToTarget } from '@/lib/motion';
import Clock from './Clock';
import { Logo } from './Nav';
import styles from './Footer.module.css';

export default function Footer({ lang }) {
  return (
    <footer className={styles.footer} data-solid>
      <div className={`wrap ${styles.bar}`}>
        <Logo className={styles.logo} />
        <p className={styles.copy} suppressHydrationWarning>
          © {new Date().getFullYear()} {tr(profile.nameLocal, lang)}
        </p>
        <p className={styles.time}>
          {tr(ui.footer.time, lang)} <Clock />
        </p>
        <button type="button" className={styles.top} onClick={() => scrollToTarget(document.body)}>
          {tr(ui.footer.top, lang)}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </footer>
  );
}
