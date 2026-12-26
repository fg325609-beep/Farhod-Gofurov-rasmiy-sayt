import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { tr } from '@/lib/i18n';
import RevealText from './RevealText';
import Marquee from './Marquee';
import styles from './Skills.module.css';

export default function Skills({ lang }) {
  return (
    <section id="skills" className={`section day sheet-end ${styles.skills}`} data-solid aria-labelledby="skills-title">
      <Marquee words={profile.marquee} />
      <div className={`wrap ${styles.grid}`}>
        <RevealText as="h2" id="skills-title" className={`h2 ${styles.title}`} text={tr(ui.skills.title, lang)} />
        <div className={styles.groups}>
          {profile.skills.map((g, gi) => (
            <div key={gi} className={styles.group} data-aos="fade-up" data-aos-delay={gi * 90}>
              <h3 className={styles.groupTitle}>{tr(g.group, lang)}</h3>
              <ul className={styles.items}>
                {g.items.map((it, i) => (
                  <li key={i}>{tr(it, lang)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
