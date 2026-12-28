import { ish } from '@/content/ish';
import { profile } from '@/content/profile';
import { LANG_META } from '@/content/ui';
import { tr } from '@/lib/i18n';
import RevealText from '../RevealText';
import Button, { ExternalIcon } from '../Button';
import styles from './Yakun.module.css';

const T = ish.end;

export default function Yakun({ lang }) {
  return (
    <section className={`band t-tun ${styles.yakun}`} data-tone="tun" data-solid aria-labelledby="yakun-title">
      <div className="wrap">
        <RevealText as="h2" id="yakun-title" className={styles.title} text={tr(T.title, lang)} />
        <div className={styles.row}>
          <p className="lead">{tr(T.text, lang)}</p>
          <div className={styles.ctas}>
            {profile.links.telegram ? (
              <Button href={profile.links.telegram} external icon={<ExternalIcon />}>
                {tr(T.write, lang)}
              </Button>
            ) : null}
            <Button href={LANG_META[lang].path} variant="ghost">
              {tr(T.home, lang)}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
