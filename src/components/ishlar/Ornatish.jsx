'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ish, fileUrl } from '@/content/ish';
import { QALPOQ } from '@/content/qalpoq';
import { QR } from '@/content/qr';
import { tr } from '@/lib/i18n';
import { reducedMotion } from '@/lib/motion';
import { tovush } from '@/lib/tovush';
import RevealText from '../RevealText';
import Button, { ExternalIcon } from '../Button';
import { Device } from '../showcase/Showcase';
import { Sahna } from './Sahnalar';
import styles from './Ornatish.module.css';

const T = ish.install;
const OS = ish.os;
const [AW, AH] = QALPOQ.size;
const STEP_MS = 5200;

const capVars = (kind, w) => {
  const [x, y, kw] = QALPOQ.map[`${kind}${w}`];
  return { '--w': w, '--kw': kw, '--x': x, '--y': y, '--aw': AW, '--ah': AH };
};
const WIDTH = { win: 2.5, mac: 2, linux: 2, android: 2.5, ios: 2 };

// Mehmonning qurilmasi (faqat brauzer oʻzi aytgan maʼlumotdan)
function detect() {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/windows/i.test(ua)) return 'win';
  if (/mac os x|macintosh/i.test(ua)) return 'mac';
  if (/linux|cros/i.test(ua)) return 'linux';
  return 'win';
}
const none = () => () => {};

// GitHub soatiga cheklangan soʻrov beradi, shuning uchun javob brauzerda 6 soat saqlanadi
const KEEP = 6 * 3600e3;
async function latest() {
  const ready = { v: ish.release.version, mb: {} };
  try {
    const old = JSON.parse(localStorage.getItem('tgpt-versiya') || 'null');
    if (old && Date.now() - old.at < KEEP) return old;
  } catch {}
  try {
    const res = await fetch(ish.release.api);
    if (!res.ok) return ready;
    const d = await res.json();
    const mb = {};
    (d.assets || []).forEach((a) => (mb[a.name] = Math.round(a.size / 1048576)));
    const out = { v: String(d.tag_name || '').replace(/^\D+/, '') || ready.v, mb, at: Date.now() };
    try {
      localStorage.setItem('tgpt-versiya', JSON.stringify(out));
    } catch {}
    return out;
  } catch {
    return ready;
  }
}

function Copy({ value, lang }) {
  const [ok, setOk] = useState(false);
  return (
    <div className={styles.buyruq}>
      <code>{value}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setOk(true);
            setTimeout(() => setOk(false), 1800);
          } catch {}
        }}
      >
        <span aria-live="polite">{tr(ok ? T.copied : T.copy, lang)}</span>
      </button>
    </div>
  );
}

// Oʻrnatish: qurilma tanlanadi (klaviatura qalpoqchalari), chapda fayl va qadamlar,
// oʻngda oʻsha qadam ekranda qanday koʻrinishi.
export default function Ornatish({ lang }) {
  const mine = useSyncExternalStore(none, detect, () => 'win');
  const [picked, setPicked] = useState(null);
  const [step, setStep] = useState(0);
  const [hold, setHold] = useState(false);
  const [seen, setSeen] = useState(false);
  const [rel, setRel] = useState(null);
  const rootRef = useRef(null);
  const key = picked || mine;
  const os = OS.find((o) => o.key === key);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  // Qadamlar oʻzi almashib turadi; odam qadamni oʻzi tanlasa toʻxtaydi
  useEffect(() => {
    if (!seen || hold || reducedMotion()) return undefined;
    const t = setTimeout(() => setStep((s) => (s + 1) % os.steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [seen, hold, step, os]);

  // Eng yangi versiya va fayl hajmlari GitHubʼdan olinadi (boʻlmasa — tayyor raqamlar)
  useEffect(() => {
    if (!seen || rel) return undefined;
    let dead = false;
    latest().then((d) => !dead && setRel(d));
    return () => {
      dead = true;
    };
  }, [seen, rel]);

  const choose = (k) => {
    tovush('tugma');
    setPicked(k);
    setStep(0);
    setHold(false);
  };
  const onKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = (OS.findIndex((o) => o.key === key) + d + OS.length) % OS.length;
    choose(OS[i].key);
    e.currentTarget.querySelectorAll('[role=tab]')[i].focus();
  };

  return (
    <section
      ref={rootRef}
      id="ornatish"
      className={`section band t-kun ${styles.ornatish}`}
      data-tone="kun"
      data-solid
      aria-labelledby="ornatish-title"
    >
      <div className="wrap">
        <div className={styles.head}>
          <RevealText as="h2" id="ornatish-title" className={styles.title} text={tr(T.title, lang)} />
          <p className={`lead ${styles.lead}`}>{tr(T.lead, lang)}</p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label={tr(T.pick, lang)} onKeyDown={onKey}>
          {OS.map((o) => {
            const on = o.key === key;
            return (
              <button
                key={o.key}
                type="button"
                role="tab"
                id={`tab-${o.key}`}
                aria-selected={on}
                aria-controls="ornatish-panel"
                tabIndex={on ? 0 : -1}
                className={`${styles.cap} ${on ? styles.capOn : ''}`}
                style={capVars(on ? 'o' : 'g', WIDTH[o.key])}
                onClick={() => choose(o.key)}
              >
                <span>{o.name}</span>
                {o.key === mine ? <small>{tr(T.yours, lang)}</small> : null}
              </button>
            );
          })}
        </div>

        <div id="ornatish-panel" role="tabpanel" aria-labelledby={`tab-${key}`} className={styles.grid}>
          <div className={styles.info}>
            <p className={styles.need}>{tr(os.need, lang)}</p>
            <div className={styles.files}>
              {os.files.map((f, i) => (
                <div key={f.file} className={styles.file}>
                  <Button href={fileUrl(f.file)} variant={i ? 'ghost' : 'primary'} magnetic={false}>
                    {f.label ? `${tr(T.download, lang)}: ${tr(f.label, lang)}` : tr(T.download, lang)}
                  </Button>
                  <p>
                    {f.file}
                    <span>
                      {rel?.mb[f.file] || f.mb} {tr(T.size, lang)}
                    </span>
                  </p>
                </div>
              ))}
              {os.files.length ? (
                <p className={styles.ver}>
                  {tr(T.version, lang)} {rel?.v || ish.release.version}
                </p>
              ) : (
                <div className={styles.qrRow}>
                  <svg className={styles.qr} viewBox={`-3 -3 ${QR.n + 6} ${QR.n + 6}`} role="img" aria-label="QR: toshkentgpt.uz">
                    <rect x="-3" y="-3" width={QR.n + 6} height={QR.n + 6} rx="2.4" fill="#fff" />
                    <path d={QR.d} fill="#0c1422" shapeRendering="crispEdges" />
                  </svg>
                  <div>
                    <p className={styles.qrText}>{tr(T.qr, lang)}</p>
                    <Button href={ish.url} external magnetic={false} icon={<ExternalIcon />}>
                      {tr(T.openSite, lang)}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <ol className={styles.steps} aria-label={tr(T.steps, lang)}>
              {os.steps.map((s, i) => (
                <li key={i} className={i === step ? styles.stepOn : ''}>
                  <button
                    type="button"
                    aria-current={i === step ? 'step' : undefined}
                    onClick={() => {
                      setStep(i);
                      setHold(true);
                    }}
                  >
                    <span className={styles.raqam}>{i + 1}</span>
                    <b>{tr(s.title, lang)}</b>
                  </button>
                  <div className={styles.batafsil}>
                    <div>
                      <p>{tr(s.text, lang)}</p>
                      {s.code ? <Copy value={s.code} lang={lang} /> : null}
                    </div>
                  </div>
                  <span
                    key={`${key}-${step}-${hold}`}
                    className={`${styles.vaqt} ${!hold && seen ? styles.vaqtOn : ''}`}
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.device} aria-hidden="true">
            <Device kind={os.device}>
              <Sahna key={`${key}-${step}`} os={key} step={step} lang={lang} code={os.steps[step].code} live={seen} />
            </Device>
          </div>
        </div>
      </div>
    </section>
  );
}
