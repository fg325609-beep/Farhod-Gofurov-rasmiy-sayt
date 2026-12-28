'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ish } from '@/content/ish';
import { tr } from '@/lib/i18n';
import { reducedMotion } from '@/lib/motion';
import { tovush } from '@/lib/tovush';
import Choyxona from './Choyxona';
import Ilon from './Ilon';
import Mashq from './Mashq';
import styles from './Namuna.module.css';

// ToshkentGPTʼning ishlaydigan namunasi. Boshlangʻich ekran — mahsulotning haqiqiy surati,
// suhbat qismi esa jonli HTML. Oʻlchamlar chizma pikselida: kompyuter 1440×900, telefon
// 402×800; tashqaridagi blok uni ekranga moslab kattalashtiradi.
const D = ish.demo;

// Mahsulot oʻzbekcha gaplashadi, shuning uchun suhbatlar hamma tilda oʻzbekcha qoladi.
const CHATS = {
  sayt: {
    title: 'Choyxona uchun sayt',
    mode: 'Code',
    ask: 'Choyxonamga sayt kerak. Menyu va joy band qilish boʻlsin.',
    think: [
      'Bitta sahifa yetadi: menyu, hisob va band qilish.',
      'Ranglar: chinor yashili, choy sargʻishi.',
      'Telefonda ham qulay boʻlsin.',
    ],
    say: 'Boʻldi, jigar! Sayt tayyor: taom qoʻshib, joy band qilib koʻr.',
    file: 'choyxona.html',
    code: [
      '<header>Chinor choyxonasi</header>',
      '<h1>Choy damlandi, joy tayyor</h1>',
      '<ul id="menyu"></ul>',
      '<button id="band">Joy band qilish</button>',
      '',
      '<script>',
      "const menyu = [['Osh', 45000], ['Lagʻmon', 38000],",
      "  ['Somsa', 12000], ['Koʻk choy', 8000]];",
      'const savat = {};',
      '',
      'function qoʻsh(taom, n) {',
      '  savat[taom] = Math.max(0, (savat[taom] || 0) + n);',
      '  hisobla();',
      '}',
      '',
      'function hisobla() {',
      '  const jami = menyu.reduce((s, [t, narx]) =>',
      '    s + narx * (savat[t] || 0), 0);',
      "  band.textContent = jami + ' soʻm, band qilish';",
      '}',
      '</script>',
    ],
  },
  ilon: {
    title: 'Ilon oʻyini',
    mode: 'Code',
    ask: 'Ilon oʻyini yozib ber, rangi oltin boʻlsin.',
    think: ['Toʻr: 20 ga 14 katak.', 'Har olmada tezlik ozgina oshadi.', 'Telefonda surish bilan boshqariladi.'],
    say: 'Tayyor! Oʻyna, keyin rekordingni ayt.',
    file: 'ilon.js',
    code: [
      'const ilon = [{ x: 8, y: 7 }, { x: 7, y: 7 }];',
      'let yoʻl = { x: 1, y: 0 };',
      'let olma = yangiOlma();',
      '',
      'function qadam() {',
      '  const bosh = {',
      '    x: (ilon[0].x + yoʻl.x + 20) % 20,',
      '    y: (ilon[0].y + yoʻl.y + 14) % 14,',
      '  };',
      '  if (tegdi(bosh)) return tugadi();',
      '  ilon.unshift(bosh);',
      '  if (bosh.x === olma.x && bosh.y === olma.y) {',
      '    ball += 1;',
      '    olma = yangiOlma();',
      '  } else ilon.pop();',
      '  chiz();',
      '}',
      '',
      'onkeydown = (e) => burish(e.key);',
      'setInterval(qadam, 120);',
    ],
  },
  imtihon: {
    title: 'Ertaga matematikadan imtihon',
    mode: 'Chat',
    ask: 'Jigar, ertaga matematikadan imtihon. Bir kunda qanday tayyorlansam boʻladi?',
    think: ['Vaqt kam: hammasini emas, eng koʻp tushadiganini takrorlash kerak.', 'Kun oxirida dam boʻlsin, uyqusiz imtihon yomon oʻtadi.'],
    say: 'Vahima qilma, jigar! Bir kun ham yetadi, faqat toʻgʻri taqsimlaymiz:',
    list: [
      ['Ertalab, 2 soat.', 'Eng koʻp tushadigan 3 mavzuni takrorla: funksiya, hosila, integral.'],
      ['Tushdan keyin, 2 soat.', '20 ta test yech, xatolaringni alohida daftarga yoz.'],
      ['Kechqurun, 1 soat.', 'Faqat oʻsha xatolarni qayta koʻr.'],
      ['Soat 22:00 da uxla.', 'Miya kechasi eslab qoladi.'],
    ],
    more: 'Xohlasang, hozir hosiladan mashq tuzib beraman. Boshlaymizmi?',
    next: 'Hosiladan mashq tuzib ber',
  },
};
const ORDER = ['imtihon', 'sayt', 'ilon'];

const KW = /(&lt;\/?[a-z0-9]+|\b(?:const|let|function|return|if|else)\b|'[^']*'|"[^"]*"|\b\d+\b|&gt;)/g;
function paintLine(line) {
  return line.split(KW).map((p, i) => {
    if (!p) return null;
    let c = '';
    if (/^(const|let|function|return|if|else)$/.test(p)) c = styles.kw;
    else if (/^['"]/.test(p)) c = styles.str;
    else if (/^\d+$/.test(p)) c = styles.num;
    return c ? (
      <span key={i} className={c}>
        {p}
      </span>
    ) : (
      p
    );
  });
}

function Icon({ d, size = 18 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
const I = {
  up: 'M12 19V5M5.5 11.5 12 5l6.5 6.5',
  plus: 'M12 5v14M5 12h14',
  clip: 'm20 11-8.6 8.6a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.5a1.7 1.7 0 0 1-2.4-2.4l7.9-7.8',
  brain:
    'M12 5a3 3 0 0 0-5.6-1.5A3.4 3.4 0 0 0 4 9a3.6 3.6 0 0 0 .6 6A3.5 3.5 0 0 0 12 18V5zm0 0a3 3 0 0 1 5.6-1.5A3.4 3.4 0 0 1 20 9a3.6 3.6 0 0 1-.6 6A3.5 3.5 0 0 1 12 18',
  chat: 'M4 12a8 8 0 1 1 3.2 6.4L4 20l1.2-3.6A8 8 0 0 1 4 12z',
  code: 'm8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
  down: 'm6 9 6 6 6-6',
};

// Suhbat ssenariysi: savol yoziladi → oʻylaydi → kod/javob oqib keladi → natija ochiladi
const PHASE = { yozadi: 0, oylaydi: 1, javob: 2, tayyor: 3 };

function useChat(id, run) {
  const [st, set] = useState({ phase: 0, ask: 0, code: 0, say: 0 });
  useEffect(() => {
    if (!id) return undefined;
    const c = CHATS[id];
    const total = c.code?.length || 0;
    const words = c.say.split(' ').length + (c.list ? c.list.length * 8 : 0);
    if (reducedMotion()) {
      const t = setTimeout(() => set({ phase: 3, ask: c.ask.length, code: total, say: words }), 0);
      return () => clearTimeout(t);
    }
    const t0 = performance.now();
    const tType = 240 + c.ask.length * 17;
    const tThink = tType + 900;
    const tCode = tThink + total * 95;
    const tSay = tCode + words * 42;
    let raf = 0;
    let was = '';
    const tick = (now) => {
      const t = now - t0;
      const next = {
        phase: t < tType ? 0 : t < tThink ? 1 : t < tSay ? 2 : 3,
        ask: Math.min(c.ask.length, Math.floor(Math.max(0, t - 240) / 17)),
        code: Math.min(total, Math.floor(Math.max(0, t - tThink) / 95)),
        say: Math.min(words, Math.floor(Math.max(0, t - tCode) / 42)),
      };
      const key = Object.values(next).join();
      if (key !== was) {
        was = key;
        set(next);
      }
      if (next.phase < 3) raf = requestAnimationFrame(tick);
      else tovush('tayyor');
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      set({ phase: 0, ask: 0, code: 0, say: 0 });
    };
  }, [id, run]);
  return st;
}

export default function Namuna({ kind = 'w', lang, auto = false }) {
  const [id, setId] = useState(null);
  const [run, setRun] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const touched = useRef(false);
  const threadRef = useRef(null);
  const c = id ? CHATS[id] : null;
  const st = useChat(id, run);

  const go = useCallback((next) => {
    setQuiz(false);
    setOpen(false);
    setId(next);
    setRun((n) => n + 1);
  }, []);
  const pick = (next) => {
    touched.current = true;
    tovush('tugma');
    go(next);
  };

  // Ekran ichiga kirilganda namuna oʻzi boshlanadi (odam hali hech narsa bosmagan boʻlsa)
  useEffect(() => {
    if (!auto || touched.current || id) return undefined;
    const t = setTimeout(() => !touched.current && go('sayt'), reducedMotion() ? 0 : 900);
    return () => clearTimeout(t);
  }, [auto, id, go]);

  // Suhbat oqib borganda oxiri koʻrinib tursin
  const toEnd = useCallback(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, []);
  useEffect(toEnd, [toEnd, st.phase, st.code, st.say, quiz]);

  const send = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    touched.current = true;
    window.open(ish.ask + encodeURIComponent(q), '_blank', 'noopener,noreferrer');
  };

  const sayWords = c ? c.say.split(' ') : [];
  const inList = Math.max(0, st.say - sayWords.length);
  const typing = c && st.phase === PHASE.yozadi;
  const coding = c?.code;
  const ready = st.phase === PHASE.tayyor;
  const caption = id && lang !== 'uz' ? tr(D.captions[id], lang) : '';

  const result = coding ? (
    <div className={`${styles.result} ${st.phase >= 2 ? styles.resultOn : ''}`}>
      <div className={styles.tabs}>
        <span className={styles.dot} />
        <span>{ready ? 'Natija' : c.file}</span>
        <span className={styles.live}>{ready ? 'ishlayapti' : 'yozilyapti'}</span>
      </div>
      <pre className={`${styles.code} ${ready ? styles.codeOff : ''}`} aria-hidden="true">
        {c.code.slice(0, st.code).map((l, i) => (
          <span key={i}>
            <em>{i + 1}</em>
            {paintLine(l)}
            {'\n'}
          </span>
        ))}
      </pre>
      {ready ? (
        <div className={styles.view}>{id === 'sayt' ? <Choyxona compact={kind === 'm'} /> : <Ilon compact={kind === 'm'} />}</div>
      ) : null}
    </div>
  ) : null;

  return (
    <div className={`${styles.app} ${styles[kind]}`} lang="uz">
      {/* Boshlangʻich ekran: mahsulotning haqiqiy surati */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.start}
        src={`/qurilma/bosh-${kind}.webp`}
        alt=""
        width={kind === 'w' ? 2160 : 804}
        height={kind === 'w' ? 1350 : 1600}
      />

      {kind === 'w' ? (
        <div className={styles.side}>
          <p>Bugun</p>
          <button type="button" className={!id ? styles.sideOn : ''} onClick={() => pick(null)}>
            Yangi suhbat
          </button>
          {ORDER.map((k) => (
            <button key={k} type="button" className={id === k ? styles.sideOn : ''} aria-pressed={id === k} onClick={() => pick(k)}>
              {CHATS[k].title}
            </button>
          ))}
          <p>Kecha</p>
          <span>Biznes reja tuzamiz</span>
          <span>Podkastdan klip</span>
        </div>
      ) : null}

      <div className={`${styles.mode} ${c?.mode === 'Code' ? styles.modeCode : ''}`} aria-hidden="true">
        <span>
          <Icon d={I.chat} size={15} /> Chat
        </span>
        <span>
          <Icon d={I.code} size={15} /> Code
        </span>
      </div>

      {kind === 'm' && !c ? (
        <div className={styles.picks}>
          {ORDER.map((k) => (
            <button key={k} type="button" onClick={() => pick(k)}>
              <b>{CHATS[k].title}</b>
              <span>{CHATS[k].ask}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className={`${styles.panel} ${c ? styles.panelOn : ''} ${coding ? styles.split : ''}`} inert={!c}>
        {c ? (
          <>
            <div className={styles.talk}>
              <div ref={threadRef} className={styles.thread}>
                {kind === 'm' ? (
                  <button type="button" className={styles.back} onClick={() => pick(null)}>
                    Boshqa namuna
                  </button>
                ) : null}
                {!typing ? <p className={styles.me}>{c.ask}</p> : null}
                {st.phase >= 1 ? (
                  <div className={styles.ai}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/toshkentgpt-sm.webp" alt="" width={30} height={30} />
                    <div>
                      {st.phase === 1 ? (
                        <p className={styles.thinking}>Oʻylayapman</p>
                      ) : (
                        <>
                          <button type="button" className={styles.think} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                            <Icon d={I.brain} size={15} /> Fikrlash jarayoni <Icon d={I.down} size={14} />
                          </button>
                          {open ? (
                            <ul className={styles.why}>
                              {c.think.map((t) => (
                                <li key={t}>{t}</li>
                              ))}
                            </ul>
                          ) : null}
                          {kind === 'm' ? result : null}
                          <p className={styles.say}>{sayWords.slice(0, st.say).join(' ')}</p>
                          {c.list ? (
                            <ol className={styles.list}>
                              {c.list.map(([a, b], i) => {
                                const n = Math.max(0, inList - i * 8);
                                const w = `${a} ${b}`.split(' ').slice(0, n >= 8 ? 99 : n);
                                const bold = a.split(' ').length;
                                return n ? (
                                  <li key={a}>
                                    <b>{w.slice(0, bold).join(' ')}</b> {w.slice(bold).join(' ')}
                                  </li>
                                ) : null;
                              })}
                            </ol>
                          ) : null}
                          {ready && c.more && !quiz ? (
                            <>
                              <p className={styles.say}>{c.more}</p>
                              <button
                                type="button"
                                className={styles.chip}
                                onClick={() => {
                                  touched.current = true;
                                  setQuiz(true);
                                }}
                              >
                                {c.next}
                              </button>
                            </>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                ) : null}
                {quiz ? (
                  <>
                    <p className={styles.me}>{c.next}</p>
                    <div className={styles.ai}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/toshkentgpt-sm.webp" alt="" width={30} height={30} />
                      <Mashq onStep={toEnd} />
                    </div>
                  </>
                ) : null}
              </div>
            </div>
            {kind === 'w' ? result : null}
          </>
        ) : null}
      </div>

      <form className={`${styles.composer} ${c ? styles.composerOn : ''} ${coding ? styles.composerSplit : ''}`} onSubmit={send}>
        <input
          type="text"
          value={typing ? c.ask.slice(0, st.ask) : text}
          readOnly={!!typing}
          placeholder="Nima qilib beray, jigar?"
          aria-label={tr(D.note, lang)}
          enterKeyHint="send"
          autoComplete="off"
          onFocus={() => {
            touched.current = true;
          }}
          onChange={(e) => setText(e.target.value)}
        />
        <span className={styles.tools} aria-hidden="true">
          <Icon d={I.plus} />
          <Icon d={I.clip} />
          <Icon d={I.brain} />
          <span>Oʻylash</span>
        </span>
        <button type="submit" className={text.trim() || typing ? styles.sendOn : ''} aria-label="Yuborish">
          <Icon d={I.up} />
        </button>
      </form>
      <p className={`${styles.note} ${coding ? styles.composerSplit : ''}`} lang={lang}>
        {caption ? <b>{caption} </b> : null}
        {tr(D.note, lang)}
      </p>
    </div>
  );
}
