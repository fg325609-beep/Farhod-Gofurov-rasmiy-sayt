'use client';

import { useStage, useTyping, useProgress } from './hooks';
import s from './Screens.module.css';

// ToshkentGPT ekranlari — rasm emas, toʻliq HTML/CSS. Mahsulot oʻzbekcha
// boʻlgani uchun ekranlar matni barcha tillarda oʻzbekcha qoladi.

function Logo({ size = 26 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/toshkentgpt-sm.webp" alt="" width={size} height={size} className={s.logo} loading="lazy" decoding="async" />
  );
}

function AppHeader({ mode = 'Chat' }) {
  return (
    <div className={s.header}>
      <Logo />
      <span className={s.brand}>ToshkentGPT</span>
      <span className={s.toggle}>
        <span className={mode === 'Chat' ? s.toggleOn : ''}>Chat</span>
        <span className={mode === 'Code' ? s.toggleOn : ''}>Code</span>
      </span>
    </div>
  );
}

function Composer({ text = 'Xabar yozing…' }) {
  return (
    <div className={s.composer}>
      <span className={s.plus}>+</span>
      <span className={s.placeholder}>{text}</span>
      <span className={s.send}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

function Show({ when, children, className = '' }) {
  return <div className={`${s.show} ${when ? s.in : ''} ${className}`}>{children}</div>;
}

// ---------------------------------------------------------------- Suhbat ---
const CHAT_ANSWER =
  'Jigar, vahima qilma! Bugun uchta ish qil:\n1. Eng qiyin 3 mavzuni takrorla\n2. 20 ta test yech\n3. Erta yot — miya dam olsin\nXohlasang, hozir test tuzib beraman.';

export function ChatScreen({ active }) {
  const st = useStage(active, [350, 1150, 1900]);
  const { shown, done } = useTyping(CHAT_ANSWER, st >= 3, 75);
  return (
    <div className={s.app}>
      <AppHeader />
      <div className={s.thread}>
        <Show when={st >= 1} className={s.meRow}>
          <p className={s.me}>Brat, ertaga imtihon. Qanday tayyorlansam?</p>
        </Show>
        <Show when={st >= 2} className={s.aiRow}>
          <Logo size={22} />
          <div className={s.aiCol}>
            {st < 3 ? (
              <p className={s.thinking}>
                Oʻylayapman
                <span className={s.dots} />
              </p>
            ) : (
              <>
                <span className={s.think}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M8 2.2a4.3 4.3 0 0 0-2.6 7.7V12h5.2V9.9A4.3 4.3 0 0 0 8 2.2zM6.2 14h3.6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  Fikrlash jarayoni · 3 soniya
                </span>
                <p className={s.ai}>
                  {shown}
                  {!done ? <span className={s.caret} /> : null}
                </p>
              </>
            )}
            <div className={`${s.sources} ${done ? s.in : ''}`}>
              <span>
                <i />
                wikipedia.org
              </span>
              <span>
                <i />
                kun.uz
              </span>
              <span>
                <i />
                +2 manba
              </span>
            </div>
            <div className={`${s.chips} ${done ? s.in : ''}`}>
              <span>Test tuzib ber</span>
              <span>Konspekt yoz</span>
            </div>
          </div>
        </Show>
      </div>
      <Composer />
    </div>
  );
}

// ------------------------------------------------------------ Fayl/video ---
const CLIPS = [
  { t: 'Pulni qayerga sarflash kerak?', d: '0:42', g: 'linear-gradient(160deg,#2f9e96,#14315f 70%)' },
  { t: '1-xato: reja yoʻq', d: '0:37', g: 'linear-gradient(160deg,#e4a93b,#5b2a2a 75%)' },
  { t: 'Eng zoʻr maslahat', d: '0:51', g: 'linear-gradient(160deg,#6d5df0,#1b1f4b 70%)' },
];

export function FilesScreen({ active }) {
  const st = useStage(active, [250, 1800, 2300]);
  const p = useProgress(st >= 1, 1400);
  const { shown } = useTyping('Koʻrdim. 47 daqiqalik suhbatdan 5 ta klip chiqdi:', st >= 2, 60);
  return (
    <div className={s.app}>
      <AppHeader />
      <div className={s.thread}>
        <Show when={st >= 1} className={s.meRow}>
          <div className={s.file}>
            <span className={s.fileIcon}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4.5h8.5L16 8v7.5H4z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M8.5 9.5v4l3.2-2z" fill="currentColor" />
              </svg>
            </span>
            <span className={s.fileMeta}>
              <b>podkast_47daqiqa.mp4</b>
              <small>{p < 100 ? `2,4 GB · ${p}%` : '2,4 GB · yuklandi'}</small>
              <i className={s.bar}>
                <i style={{ transform: `scaleX(${p / 100})` }} />
              </i>
            </span>
          </div>
        </Show>
        <Show when={st >= 2} className={s.aiRow}>
          <Logo size={22} />
          <div className={s.aiCol}>
            <p className={s.ai}>{shown}</p>
            <div className={s.clips}>
              {CLIPS.map((c, i) => (
                <div key={c.t} className={`${s.clip} ${st >= 3 ? s.in : ''}`} style={{ background: c.g, transitionDelay: `${i * 120}ms` }}>
                  <span className={s.clipHook}>{c.t}</span>
                  <span className={s.clipDur}>{c.d}</span>
                  <span className={s.clipPlay} />
                </div>
              ))}
            </div>
          </div>
        </Show>
      </div>
      <Composer />
    </div>
  );
}

// ------------------------------------------------------------------ Ovoz ---
const BARS = [6, 10, 15, 9, 18, 24, 13, 20, 28, 17, 11, 22, 30, 19, 12, 25, 16, 9, 21, 14, 8, 18, 26, 12, 7, 15, 10, 6];

export function VoiceScreen({ active }) {
  const st = useStage(active, [500, 1300, 2000]);
  const playing = st >= 3;
  const p = useProgress(playing, 6000);
  const sec = Math.min(6, Math.floor((p / 100) * 6));
  return (
    <div className={s.app}>
      <div className={s.header}>
        <Logo />
        <span className={s.brand}>Ovoz studiyasi</span>
      </div>
      <div className={s.studio}>
        <div className={s.textCard}>Assalomu alaykum! Bugun sizga zoʻr yangilik bor.</div>
        <div className={s.row}>
          <span className={`${s.pill} ${st < 1 ? s.pillOn : ''}`}>Ayol</span>
          <span className={`${s.pill} ${st >= 1 ? s.pillOn : ''}`}>Erkak</span>
          <span className={`${s.pill} ${s.pillGold} ${st >= 2 ? s.pillOn : ''}`}>Quvonch</span>
        </div>
        <div className={`${s.player} ${playing ? s.playing : ''}`}>
          <span className={s.play}>
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.2v9.6L13 8z" fill="currentColor" />
              </svg>
            )}
          </span>
          <div className={s.wave}>
            {BARS.map((h, i) => (
              <i key={i} style={{ '--h': `${h}px`, '--d': `${(i % 7) * 90}ms`, opacity: (i / BARS.length) * 100 < p ? 1 : 0.35 }} />
            ))}
          </div>
          <span className={s.dur}>0:0{sec} / 0:06</span>
        </div>
        <div className={s.download}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          MP3 yuklab olish
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Code ---
const CODE = [
  [
    ['k', 'const '],
    ['v', 'scene'],
    ['p', ' = '],
    ['k', 'new '],
    ['f', 'THREE.Scene'],
    ['p', '();'],
  ],
  [
    ['k', 'const '],
    ['v', 'tower'],
    ['p', ' = '],
    ['f', 'makeTower'],
    ['p', '({ '],
    ['v', 'height'],
    ['p', ': '],
    ['n', '375'],
    ['p', ' });'],
  ],
  [
    ['v', 'scene'],
    ['p', '.'],
    ['f', 'add'],
    ['p', '('],
    ['v', 'tower'],
    ['p', ', '],
    ['f', 'snow'],
    ['p', '('],
    ['n', '1200'],
    ['p', '));'],
  ],
  [
    ['v', 'renderer'],
    ['p', '.'],
    ['f', 'render'],
    ['p', '('],
    ['v', 'scene'],
    ['p', ', '],
    ['s', "'9:16'"],
    ['p', ');'],
  ],
];

export function CodeScreen({ active }) {
  const st = useStage(active, [300, 900, 1500, 2100, 2700, 3200]);
  const p = useProgress(st >= 6, 2600);
  return (
    <div className={s.app}>
      <AppHeader mode="Code" />
      <div className={s.codeWrap}>
        <Show when={st >= 1} className={s.meRow}>
          <p className={s.me}>Qor yogʻayotgan tungi Toshkent, 3D</p>
        </Show>
        <div className={`${s.preview} ${st >= 6 ? s.previewOn : ''}`}>
          <svg className={s.tower} viewBox="0 0 60 160" aria-hidden="true">
            <path d="M30 4v34" stroke="#f3f4f6" strokeWidth="1.6" />
            <path d="M27 38h6l2 28h-10z" fill="#c9d4ff" />
            <circle cx="30" cy="70" r="9" fill="#5b8cff" />
            <path d="M28 79h4l1 34h-6z" fill="#c9d4ff" />
            <path d="M30 108 12 156M30 108l18 48M30 112v44" stroke="#c9d4ff" strokeWidth="2.2" />
            <circle cx="30" cy="70" r="3" fill="#e4a93b" />
          </svg>
          <span className={s.snow} />
          <span className={`${s.snow} ${s.snow2}`} />
          <span className={s.render}>
            Kompyuteringizda render · {p}%<i style={{ transform: `scaleX(${p / 100})` }} />
          </span>
        </div>
        <pre className={s.code}>
          {CODE.map((line, li) => (
            <span key={li} className={`${s.codeLine} ${st >= li + 2 ? s.in : ''}`}>
              <em>{li + 1}</em>
              {line.map(([t, txt], ti) => (
                <span key={ti} className={s[`c_${t}`]}>
                  {txt}
                </span>
              ))}
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}

// -------------------------------------------------------- Kompyuter ilovasi ---
export function DesktopScreen({ active }) {
  const st = useStage(active, [300, 900, 1900, 2900, 3500, 3900]);
  const { shown } = useTyping('Tekshirdim: brauzerda 38 ta tab ochiq, 6,1 GB xotira band. Keraksiz jarayonlarni yopaymi?', st >= 2, 80);
  return (
    <div className={`${s.app} ${s.desk}`}>
      <div className={s.chrome}>
        <i />
        <i />
        <i />
        <span>ToshkentGPT</span>
      </div>
      <div className={s.deskBody}>
        <aside className={s.side}>
          <div className={s.sideBrand}>
            <Logo size={20} />
            ToshkentGPT
          </div>
          {['Chat', 'Code', 'Kompyuter', 'Agentlar'].map((x) => (
            <span key={x} className={x === 'Kompyuter' ? s.sideOn : ''}>
              {x}
            </span>
          ))}
        </aside>
        <div className={s.deskMain}>
          <Show when={st >= 1} className={s.meRow}>
            <p className={s.me}>Kompyuterim nega sekin?</p>
          </Show>
          <Show when={st >= 2} className={s.aiRow}>
            <Logo size={22} />
            <p className={s.ai}>{shown}</p>
          </Show>
          <Show when={st >= 6} className={s.aiRow}>
            <Logo size={22} />
            <p className={`${s.ai} ${s.ok}`}>Tayyor — 2,3 GB xotira boʻshadi.</p>
          </Show>
          <div className={`${s.dialog} ${st >= 3 && st < 5 ? s.dialogOn : ''}`} role="presentation">
            <b>Ruxsat berasizmi?</b>
            <span>Chromeʼning 12 ta keraksiz jarayonini yopish</span>
            <div>
              <span className={`${s.allow} ${st >= 4 ? s.pressed : ''}`}>Ruxsat berish</span>
              <span className={s.deny}>Yoʻq</span>
            </div>
          </div>
          <span className={`${s.pointer} ${st >= 3 ? s.pointerGo : ''} ${st >= 4 ? s.pointerClick : ''}`} aria-hidden="true">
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
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------- Telegram ---
const TG_BARS = [5, 9, 14, 8, 12, 17, 10, 6, 13, 18, 11, 7, 15, 9, 5, 11, 16, 8, 6, 12];

export function TelegramScreen({ active }) {
  const st = useStage(active, [300, 1000, 1900, 2600]);
  return (
    <div className={`${s.app} ${s.tg}`}>
      <div className={s.tgHead}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Logo size={34} />
        <span className={s.tgName}>
          <b>ToshkentGPT</b>
          <small>bot</small>
        </span>
      </div>
      <div className={s.tgThread}>
        <Show when={st >= 1} className={s.tgOutRow}>
          <p className={s.tgOut}>
            <span className={s.cmd}>/ovoz</span> Salom, bugun havo zoʻr!
          </p>
        </Show>
        <Show when={st >= 2}>
          <div className={s.tgIn}>
            <span className={s.tgPlay}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.2v9.6L13 8z" fill="currentColor" />
              </svg>
            </span>
            <span className={s.tgWave}>
              {TG_BARS.map((h, i) => (
                <i key={i} style={{ height: h }} />
              ))}
            </span>
            <small>0:03</small>
          </div>
        </Show>
        <Show when={st >= 3} className={s.tgOutRow}>
          <p className={s.tgOut}>
            <span className={s.cmd}>/tolov</span>
          </p>
        </Show>
        <Show when={st >= 4}>
          <div className={s.tgIn}>
            <p>Tarifni tanlang — Telegram Stars bilan:</p>
          </div>
          <div className={s.tgKeys}>
            {['Pro', 'Max', 'Ultra'].map((x) => (
              <span key={x}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="#f5c542" />
                </svg>
                {x}
              </span>
            ))}
          </div>
        </Show>
      </div>
      <div className={s.tgInput}>Xabar</div>
    </div>
  );
}

export const SCREENS = {
  chat: ChatScreen,
  files: FilesScreen,
  voice: VoiceScreen,
  code: CodeScreen,
  desktop: DesktopScreen,
  telegram: TelegramScreen,
};
