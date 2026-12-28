'use client';

import { useStage, useTyping } from '../showcase/hooks';
import { tr } from '@/lib/i18n';
import styles from './Sahnalar.module.css';

// Oʻrnatish qadamlari qurilma ekranida. Hamma oʻlcham cqw da: ekran qanday boʻlsa,
// ichidagisi ham shunga moslashadi. Oynalar umumiy koʻrinishda chizilgan.
const W = {
  downloads: { uz: 'Yuklamalar', en: 'Downloads', ru: 'Загрузки' },
  today: { uz: 'Bugun', en: 'Today', ru: 'Сегодня' },
  blueTitle: { uz: 'Windows kompyuteringizni himoya qildi', en: 'Windows protected your PC', ru: 'Система Windows защитила ваш компьютер' },
  blueText: {
    uz: 'Tanilmagan ilova ishga tushishi toʻxtatildi.',
    en: 'An unrecognized app was prevented from starting.',
    ru: 'Запуск неопознанного приложения был остановлен.',
  },
  more: { uz: 'Batafsil', en: 'More info', ru: 'Подробнее' },
  run: { uz: 'Baribir ishga tushirish', en: 'Run anyway', ru: 'Выполнить в любом случае' },
  dont: { uz: 'Ishga tushirmaslik', en: 'Don’t run', ru: 'Не выполнять' },
  app: { uz: 'Ilova', en: 'App', ru: 'Приложение' },
  installing: { uz: 'Oʻrnatilyapti', en: 'Installing', ru: 'Установка' },
  privacy: 'Privacy & Security',
  blocked: {
    uz: '“ToshkentGPT” ochilishi toʻxtatildi.',
    en: '“ToshkentGPT” was blocked to protect your Mac.',
    ru: 'Запуск «ToshkentGPT» был заблокирован.',
  },
  newTab: { uz: 'Yangi varaq', en: 'New tab', ru: 'Новая вкладка' },
  history: { uz: 'Tarix', en: 'History', ru: 'История' },
  install: { uz: 'Ilovani oʻrnatish', en: 'Install app', ru: 'Установить приложение' },
  copy: { uz: 'Nusxalash', en: 'Copy', ru: 'Скопировать' },
  bookmark: { uz: 'Xatchoʻp qoʻshish', en: 'Add Bookmark', ru: 'Добавить закладку' },
  home: { uz: 'Bosh ekranga qoʻshish', en: 'Add to Home Screen', ru: 'На экран «Домой»' },
};

const Logo = ({ className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/toshkentgpt-sm.webp" alt="" width={96} height={96} className={className} />
);
const Shot = ({ kind }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/qurilma/bosh-${kind}.webp`}
    alt=""
    className={styles.shot}
    width={kind === 'w' ? 2160 : 804}
    height={kind === 'w' ? 1350 : 1600}
  />
);
function Kursor({ at, click, slow }) {
  return (
    <span
      className={`${styles.kursor} ${click ? styles.bosdi : ''} ${slow ? styles.sekin : ''}`}
      style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
    >
      <svg viewBox="0 0 20 20">
        <path
          d="M4 2.5 15.5 11l-5.2.9 2.9 5.1-2.2 1.2-2.9-5.1L4 16.5z"
          fill="#fff"
          stroke="#111"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
const Barmoq = ({ at, click }) => (
  <span className={`${styles.barmoq} ${click ? styles.bosdi : ''}`} style={{ left: `${at[0]}%`, top: `${at[1]}%` }} />
);

// ---------- Kompyuter: umumiy oxirgi qadam ----------
function Ochildi({ os, on }) {
  const st = useStage(on, [250, 1150, 1500]);
  return (
    <div className={`${styles.ish} ${styles[os]}`}>
      <div className={styles.pastki}>
        <i />
        <i />
        <span className={`${styles.belgi} ${st >= 1 && st < 3 ? styles.sakra : ''}`}>
          <Logo />
        </span>
        <i />
        <i />
      </div>
      <div className={`${styles.ilova} ${st >= 2 ? styles.ilovaOn : ''}`}>
        <div className={styles.shapka}>
          <b />
          <b />
          <b />
          <span>ToshkentGPT</span>
        </div>
        <Shot kind="w" />
      </div>
      <Kursor at={st >= 1 ? [50.5, 94] : [72, 60]} click={st === 1} />
    </div>
  );
}

// ---------- Windows ----------
function Win0({ on, lang }) {
  const st = useStage(on, [500, 1500, 1750, 2600]);
  return (
    <div className={`${styles.ish} ${styles.win}`}>
      <div className={styles.oyna}>
        <div className={styles.shapkaWin}>
          <span>{tr(W.downloads, lang)}</span>
          <em>− □ ×</em>
        </div>
        <div className={styles.fayllar}>
          <p>{tr(W.today, lang)}</p>
          <span className={st >= 2 ? styles.tanlandi : ''}>
            <Logo />
            ToshkentGPT-Setup.exe
            <small>117 MB</small>
          </span>
          <span>
            <i /> hisobot.pdf <small>2 MB</small>
          </span>
          <span>
            <i /> rasm-04.jpg <small>4 MB</small>
          </span>
        </div>
      </div>
      <div className={styles.panelWin}>
        <i />
        <i />
        <i />
        <i />
      </div>
      <Kursor at={st >= 1 ? [38, 34] : [76, 78]} click={st === 2 || st === 3} />
    </div>
  );
}
function Win1({ on, lang }) {
  const st = useStage(on, [900, 1500, 1700, 2900, 3500]);
  return (
    <div className={`${styles.ish} ${styles.win}`}>
      <div className={styles.kok}>
        <h5>{tr(W.blueTitle, lang)}</h5>
        <p>{tr(W.blueText, lang)}</p>
        {st < 3 ? <u>{tr(W.more, lang)}</u> : <p className={styles.qator}>{tr(W.app, lang)}: ToshkentGPT-Setup.exe</p>}
        <div>
          {st >= 3 ? <span className={`${styles.tugma} ${st >= 5 ? styles.tugmaOn : ''}`}>{tr(W.run, lang)}</span> : null}
          <span className={styles.tugma}>{tr(W.dont, lang)}</span>
        </div>
      </div>
      <Kursor at={st >= 4 ? [41, 72] : st >= 1 ? [22, 46] : [70, 84]} click={st === 2 || st === 5} />
    </div>
  );
}
function Win2({ on, lang }) {
  const st = useStage(on, [200, 1700]);
  return st < 2 ? (
    <div className={`${styles.ish} ${styles.win}`}>
      <div className={styles.kichik}>
        <Logo />
        <b>{tr(W.installing, lang)}</b>
        <span className={st >= 1 ? styles.toldi : ''}>
          <i />
        </span>
      </div>
    </div>
  ) : (
    <Ochildi os="win" on={on} />
  );
}

// ---------- macOS ----------
function Mac0({ on }) {
  const st = useStage(on, [600, 1300, 2700, 3000]);
  return (
    <div className={`${styles.ish} ${styles.mac}`}>
      <div className={styles.dmg}>
        <div className={styles.shapka}>
          <b />
          <b />
          <b />
          <span>ToshkentGPT</span>
        </div>
        <div className={styles.dmgIchi}>
          <span className={styles.joy}>
            <span className={`${styles.sudra} ${st >= 2 ? styles.sudraOn : ''} ${st >= 4 ? styles.sudraKirdi : ''}`}>
              <Logo />
            </span>
            ToshkentGPT
          </span>
          <svg viewBox="0 0 60 24" className={styles.strelka}>
            <path
              d="M2 12h52M44 3l11 9-11 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.joy}>
            <span className={`${styles.papka} ${st >= 3 ? styles.papkaOn : ''}`} />
            Applications
          </span>
        </div>
      </div>
      <Kursor at={st >= 2 ? [70, 47] : st >= 1 ? [30, 47] : [60, 84]} slow={st >= 2} click={st === 2} />
    </div>
  );
}
function Mac1({ on, lang }) {
  const st = useStage(on, [900, 2100, 2500]);
  return (
    <div className={`${styles.ish} ${styles.mac}`}>
      <div className={styles.sozlama}>
        <aside>
          <i />
          <i />
          <i />
          <span>{W.privacy}</span>
          <i />
          <i />
        </aside>
        <div>
          <h5>{W.privacy}</h5>
          <section>
            <p>{tr(W.blocked, lang)}</p>
            <span className={`${styles.anyway} ${st >= 2 ? styles.anywayOn : ''}`}>Open Anyway</span>
          </section>
          <hr />
          <hr />
        </div>
      </div>
      <Kursor at={st >= 1 ? [77, 31] : [44, 80]} click={st === 2} />
    </div>
  );
}

// ---------- Linux ----------
function Terminal({ on, code, lines }) {
  const { shown, done } = useTyping(code, on, 46);
  const st = useStage(on && done, [350, 700, 1050, 1500]);
  return (
    <div className={`${styles.ish} ${styles.linux}`}>
      <div className={styles.term}>
        <div className={styles.shapka}>
          <b />
          <b />
          <b />
          <span>~/Downloads</span>
        </div>
        <pre>
          <i>farhod@pc</i>:~/Downloads$ {shown}
          {done ? '' : '▍'}
          {lines.slice(0, st).map((l) => `\n${l}`)}
          {st >= lines.length ? '\n' : ''}
          {st >= lines.length ? <em>✓ ToshkentGPT</em> : null}
        </pre>
      </div>
    </div>
  );
}

// ---------- Telefon ----------
function Status() {
  return (
    <div className={styles.status}>
      <span>09:41</span>
      <span>
        <svg viewBox="0 0 34 12">
          <path d="M1 9h2v2H1zM5 7h2v4H5zM9 4h2v7H9zM13 1h2v10h-2z" fill="currentColor" />
          <rect x="20" y="1.5" width="12" height="8" rx="2" fill="none" stroke="currentColor" />
          <rect x="21.5" y="3" width="7" height="5" rx="1" fill="currentColor" />
        </svg>
      </span>
    </div>
  );
}
function Sayt({ top, bottom, children }) {
  return (
    <div className={`${styles.tel} ${top ? styles.telTop : ''} ${bottom ? styles.telBottom : ''}`}>
      <Status />
      {top}
      <div className={styles.sahifa}>
        <Shot kind="m" />
      </div>
      {bottom}
      {children}
    </div>
  );
}
const Manzil = ({ text, menu, on }) => (
  <div className={styles.manzil}>
    <span>
      <svg viewBox="0 0 16 16">
        <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      {text}
    </span>
    {menu ? (
      <b className={on ? styles.menuOn : ''}>
        <i />
        <i />
        <i />
      </b>
    ) : null}
  </div>
);
const Ulash = ({ on }) => (
  <div className={styles.asboblar}>
    <svg viewBox="0 0 24 24">
      <path d="m15 5-7 7 7 7" />
    </svg>
    <svg viewBox="0 0 24 24" opacity="0.35">
      <path d="m9 5 7 7-7 7" />
    </svg>
    <svg viewBox="0 0 24 24" className={on ? styles.ulashOn : ''}>
      <path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2" />
    </svg>
    <svg viewBox="0 0 24 24">
      <path d="M4 5h7v14H4zM13 5h7v14h-7z" />
    </svg>
  </div>
);
function Tel0({ os, on }) {
  const { shown } = useTyping('toshkentgpt.uz', on, 34);
  const bar = <Manzil text={shown || ' '} menu={os === 'android'} />;
  const st = useStage(on, [900]);
  return (
    <Sayt
      top={os === 'android' ? bar : null}
      bottom={
        os === 'ios' ? (
          <div className={styles.pastBar}>
            {bar}
            <Ulash />
          </div>
        ) : null
      }
    >
      <div className={`${styles.oq} ${st >= 1 ? styles.oqOff : ''}`} />
    </Sayt>
  );
}
function Android1({ on, lang }) {
  const st = useStage(on, [700, 1300, 2300, 2800]);
  return (
    <Sayt top={<Manzil text="toshkentgpt.uz" menu on={st >= 1} />}>
      <div className={`${styles.menyu} ${st >= 2 ? styles.menyuOn : ''}`}>
        <span>{tr(W.newTab, lang)}</span>
        <span>{tr(W.history, lang)}</span>
        <span>{tr(W.downloads, lang)}</span>
        <span className={`${styles.kerak} ${st >= 4 ? styles.kerakOn : ''}`}>
          <svg viewBox="0 0 24 24">
            <path d="M7 3h10v18H7zM12 8v6m-2.5-2.5L12 14l2.5-2.5" />
          </svg>
          {tr(W.install, lang)}
        </span>
      </div>
      <Barmoq at={st >= 3 ? [64, 29.4] : [92, 10.4]} click={st === 1 || st === 4} />
    </Sayt>
  );
}
function Ios1({ on, lang }) {
  const st = useStage(on, [700, 1300, 2300, 2900]);
  return (
    <Sayt
      bottom={
        <div className={styles.pastBar}>
          <Manzil text="toshkentgpt.uz" />
          <Ulash on={st >= 1} />
        </div>
      }
    >
      <div className={`${styles.varaq} ${st >= 2 ? styles.varaqOn : ''}`}>
        <span className={styles.varaqBosh}>
          <Logo />
          <b>ToshkentGPT</b>
          <small>toshkentgpt.uz</small>
        </span>
        <span>{tr(W.copy, lang)}</span>
        <span>{tr(W.bookmark, lang)}</span>
        <span className={`${styles.kerak} ${st >= 4 ? styles.kerakOn : ''}`}>
          {tr(W.home, lang)}
          <svg viewBox="0 0 24 24">
            <path d="M5 5h14v14H5zM12 9v6M9 12h6" />
          </svg>
        </span>
      </div>
      <Barmoq at={st >= 3 ? [52, 93.4] : [62, 94.6]} click={st === 1 || st === 4} />
    </Sayt>
  );
}
function TelBosh({ on }) {
  const st = useStage(on, [300, 1500, 1900]);
  return (
    <div className={`${styles.tel} ${styles.boshEkran}`}>
      <Status />
      <div className={styles.belgilar}>
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} />
        ))}
        <span className={`${styles.yangi} ${st >= 1 ? styles.yangiOn : ''}`}>
          <Logo />
          ToshkentGPT
        </span>
      </div>
      <div className={`${styles.toliq} ${st >= 3 ? styles.toliqOn : ''}`}>
        <Shot kind="m" />
      </div>
      <Barmoq at={st >= 2 ? [86, 37] : [60, 70]} click={st === 2} />
    </div>
  );
}

export function Sahna({ os, step, lang, code, live }) {
  let view = null;
  if (os === 'win')
    view = [<Win0 key="0" on={live} lang={lang} />, <Win1 key="1" on={live} lang={lang} />, <Win2 key="2" on={live} lang={lang} />][step];
  if (os === 'mac')
    view = [<Mac0 key="0" on={live} />, <Mac1 key="1" on={live} lang={lang} />, <Ochildi key="2" os="mac" on={live} />][step];
  if (os === 'linux')
    view = [
      <Terminal
        key="0"
        on={live}
        code={code}
        lines={['Reading package lists... Done', 'Unpacking toshkentgpt ...', 'Setting up toshkentgpt ...']}
      />,
      <Terminal key="1" on={live} code={code} lines={['ToshkentGPT-linux-x64.AppImage']} />,
      <Ochildi key="2" os="linux" on={live} />,
    ][step];
  if (os === 'android')
    view = [<Tel0 key="0" os="android" on={live} />, <Android1 key="1" on={live} lang={lang} />, <TelBosh key="2" on={live} />][step];
  if (os === 'ios')
    view = [<Tel0 key="0" os="ios" on={live} />, <Ios1 key="1" on={live} lang={lang} />, <TelBosh key="2" on={live} />][step];
  return <div className={styles.quti}>{view}</div>;
}
