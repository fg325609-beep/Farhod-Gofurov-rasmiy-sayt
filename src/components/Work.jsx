import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr, period } from '@/lib/i18n';
import RevealText from './RevealText';
import { ExternalIcon } from './Button';
import styles from './Work.module.css';

// Har xil roʻyxatlarni bitta koʻrinishga keltiramiz: chapda davr, keyin nom va tavsif.
function rows(kind, items, lang) {
  const now = tr(ui.work.present, lang);
  const span = (it) => (it.when ? tr(it.when, lang) : period(it.from, it.to, now));
  return items.map((it) => {
    switch (kind) {
      case 'experience':
        return { left: span(it), title: tr(it.role, lang), sub: tr(it.org, lang), text: tr(it.text, lang), href: it.url };
      case 'education':
        return { left: span(it), title: tr(it.place, lang), sub: tr(it.field, lang), text: tr(it.text, lang), href: it.url };
      case 'startups':
        return { left: span(it), title: it.name, sub: tr(it.role, lang), text: tr(it.text, lang), href: it.url };
      case 'ideas':
        return { left: it.year ? String(it.year) : '', title: it.name, sub: tr(it.status, lang), text: tr(it.text, lang), href: it.url };
      case 'bots':
        return {
          left: '',
          title: it.name,
          sub: it.handle ? `@${it.handle}` : '',
          text: tr(it.text, lang),
          href: it.handle ? `https://t.me/${it.handle}` : it.url,
        };
      default:
        return {
          left: it.year ? String(it.year) : '',
          title: it.name,
          sub: (it.tags || []).join(', '),
          text: tr(it.text, lang),
          href: it.url,
        };
    }
  });
}

const GROUPS = ['experience', 'education', 'startups', 'ideas', 'bots', 'works'];

export default function Work({ lang }) {
  const groups = GROUPS.filter((k) => profile[k]?.length || profile[`${k}Note`]).map((k) => ({
    k,
    title: tr(ui.work[k], lang),
    rows: rows(k, profile[k], lang),
  }));
  if (!groups.length) return null;

  return (
    <section id="work" className={`section day ${styles.work}`} data-solid aria-labelledby="work-title">
      <div className="wrap">
        <RevealText as="h2" id="work-title" className={`h2 ${styles.title}`} text={tr(ui.work.title, lang)} />
        <div className={styles.groups}>
          {groups.map((g) => (
            <section key={g.k} className={styles.group} aria-label={g.title}>
              <h3 className={styles.groupTitle} data-aos="fade-up">
                {g.title}
                {g.rows.length ? <sup>{g.rows.length}</sup> : null}
              </h3>
              {g.rows.length ? null : (
                <p className={styles.note} data-aos="fade-up">
                  {tr(profile[`${g.k}Note`], lang)}
                </p>
              )}
              <ul className={styles.rows}>
                {g.rows.map((r, i) => {
                  const inner = (
                    <>
                      <span className={styles.left}>{r.left}</span>
                      <span className={styles.name}>
                        <span className={styles.nameText}>{r.title}</span>
                        {r.sub ? <span className={styles.sub}>{r.sub}</span> : null}
                      </span>
                      <span className={styles.text}>{r.text}</span>
                      <span className={styles.go} aria-hidden="true">
                        {r.href ? <ExternalIcon /> : null}
                      </span>
                    </>
                  );
                  return (
                    <li key={i} className={styles.rowWrap} data-aos="fade-up" data-aos-delay={i * 80}>
                      <span className={styles.rule} data-aos="line" data-aos-delay={i * 80} aria-hidden="true" />
                      {r.href ? (
                        <a className={`${styles.row} ${styles.link}`} href={r.href} target="_blank" rel="noopener noreferrer">
                          {inner}
                          <span className="sr-only"> ({tr(ui.work.open, lang)})</span>
                        </a>
                      ) : (
                        <div className={styles.row}>{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
