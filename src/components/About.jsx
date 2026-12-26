import Image from 'next/image';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import RevealText from './RevealText';
import Statement from './Statement';
import Age from './Age';
import styles from './About.module.css';

export default function About({ lang }) {
  const edu = profile.education?.[0];
  const course = profile.education?.[1];
  const facts = [
    { k: tr(ui.about.fullName, lang), v: tr(profile.fullName, lang) },
    profile.birthDate ? { k: tr(ui.about.age, lang), v: <Age birthDate={profile.birthDate} lang={lang} /> } : null,
    { k: tr(ui.about.now, lang), v: tr(profile.now, lang) },
    { k: tr(ui.about.city, lang), v: tr(profile.city, lang) },
    edu
      ? { k: tr(ui.about.education, lang), v: `${tr(edu.place, lang)}. ${tr(edu.field, lang)}, ${tr(edu.when, lang).split(', ').pop()}` }
      : null,
    course ? { k: tr(ui.about.course, lang), v: `${tr(course.place, lang)}. ${tr(course.field, lang)}` } : null,
  ].filter(Boolean);

  return (
    <section id="about" className={`section day sheet ${styles.about}`} aria-labelledby="about-title" data-solid>
      <div className={`wrap ${styles.grid}`}>
        {/* Rasm — oyna ichida: ekranga kirganda atlas pardalar ochiladi. */}
        <figure className={styles.window} data-aos="window">
          <div className={styles.frame}>
            <div className={styles.view}>
              {profile.photo ? (
                <Image
                  className={styles.photo}
                  src={profile.photo.src}
                  alt={tr(ui.about.photoAlt, lang)}
                  width={profile.photo.width}
                  height={profile.photo.height}
                  sizes="(max-width: 900px) 90vw, 40vw"
                />
              ) : (
                <span className={styles.mono} aria-hidden="true">
                  F<i>ʻ</i>
                </span>
              )}
              <span className={`${styles.curtain} ${styles.left}`} aria-hidden="true" />
              <span className={`${styles.curtain} ${styles.right}`} aria-hidden="true" />
              <span className={styles.glare} aria-hidden="true" />
            </div>
          </div>
          <span className={styles.sill} aria-hidden="true" />
          {!profile.photo ? <figcaption className="sr-only">{profile.name}</figcaption> : null}
        </figure>

        <div className={styles.body}>
          <RevealText as="h2" id="about-title" className="h2" text={tr(ui.about.title, lang)} />
          <Statement text={tr(profile.statement, lang)} className={styles.statement} />
        </div>

        <dl className={styles.facts}>
          {facts.map((f, i) => (
            <div key={i} className={styles.fact} data-aos="fade-up" data-aos-delay={(i % 3) * 90}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
