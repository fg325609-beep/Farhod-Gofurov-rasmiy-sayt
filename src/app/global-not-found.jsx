import '@fontsource-variable/onest';
import '@fontsource-variable/noto-serif-display/standard.css';
import '@fontsource-variable/noto-serif-display/standard-italic.css';
import './globals.css';
import Link from 'next/link';
import styles from './not-found.module.css';

export const metadata = {
  title: '404 — Farhod Gʻofurov',
  description: 'Bunday sahifa yoʻq. This page does not exist.',
  robots: { index: false },
  icons: { icon: '/icon.svg' },
};

export default function GlobalNotFound() {
  return (
    <html lang="uz">
      <body>
        <main className={styles.page}>
          <p className={styles.code} aria-hidden="true">
            404
          </p>
          <h1 className={styles.title}>Bunday sahifa yoʻq</h1>
          <p className={styles.sub} lang="en">
            This page does not exist.
          </p>
          <Link className="btn btn-primary" href="/">
            <span className="btn-roll">
              <span>Bosh sahifaga qaytish</span>
              <span aria-hidden="true">Bosh sahifaga qaytish</span>
            </span>
          </Link>
        </main>
      </body>
    </html>
  );
}
