'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ish } from '@/content/ish';
import { tr } from '@/lib/i18n';
import { gsap } from '@/lib/motion';
import { ochilgach } from '@/lib/parda';
import { Kadrlar, Navbat, blit } from '@/lib/oyna/kadr';
import { KADR } from '@/lib/oyna/kadr-data';
import Button, { ExternalIcon } from '../Button';
import Namuna from './Namuna';
import styles from './Ochilish.module.css';

const T = ish.hero;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// Kinoning birinchi qismi oʻzi aylanadi: noutbuk ochiladi, telefon burilib chiqadi.
// Ikkinchi qismini skroll aylantiradi: kamera noutbuk ekraniga kirib boradi va ekran
// ishlaydigan namunaga aylanadi.
const TURN = 0.52;
const AUTO = 3.1; // soniya
const DIVE = [0.16, 1.95]; // skroll, ekran balandligida
const SETTLE = 0.4;

const WIDE = '(min-width: 1100px) and (min-aspect-ratio: 5/4)';
const MOTION = '(prefers-reduced-motion: no-preference)';
function subscribe(cb) {
  const list = [WIDE, MOTION].map((q) => window.matchMedia(q));
  list.forEach((m) => m.addEventListener('change', cb));
  return () => list.forEach((m) => m.removeEventListener('change', cb));
}
const read = () => (window.matchMedia(WIDE).matches ? (window.matchMedia(MOTION).matches ? 'kir' : 'keng') : 'tik');

/** Namunani blok eniga moslab kattalashtiradi. */
function Taxta({ kind, lang, className }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const w = kind === 'w' ? 1440 : 402;
    const fit = () => {
      const k = el.clientWidth / w;
      el.style.setProperty('--z', k.toFixed(4));
      el.style.setProperty('--bh', `${Math.round(el.clientHeight / k)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [kind]);
  return (
    <div ref={ref} className={className}>
      <div className={styles.taxta}>
        <Namuna kind={kind} lang={lang} auto={seen && kind === 'w'} />
      </div>
    </div>
  );
}

export default function Ochilish({ lang }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const boardRef = useRef(null);
  const giantRef = useRef(null);
  const copyRef = useRef(null);
  const mode = useSyncExternalStore(subscribe, read, () => 'tik');
  const [inside, setInside] = useState(false);

  useEffect(() => {
    if (mode === 'keng') return undefined;
    const root = rootRef.current;
    const html = document.documentElement;
    const canvas = canvasRef.current;
    const g = canvas.getContext('2d');
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const lite = mode === 'tik';
    const still = !window.matchMedia(MOTION).matches;
    const film = new Kadrlar({ dir: '/kadr/qurilma/', all: KADR.qurilma.n, half: lite, cap: lite ? 12 : 22 });
    const pool = new Navbat(lite ? 4 : 6);
    film.far = 0;
    pool.add(film);
    let W = 1;
    let H = 1;
    let k = 1;
    let under = 0; // tik ekranda yirik yozuvning pasti: noutbuk uning tagida turadi
    let dirty = true;
    let shown = null;
    let was = '';
    let played = still ? AUTO : 0;
    let go = false;
    let u = 0;
    let isIn = false;
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    ochilgach(() => (go = true));

    const measure = () => {
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      k = Math.min(window.devicePixelRatio || 1, 2, 2560 / W);
      canvas.width = Math.round(W * k);
      canvas.height = Math.round(H * k);
      dirty = true;
      const b = giantRef.current.getBoundingClientRect();
      under = b.bottom - canvas.getBoundingClientRect().top;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);

    const tick = (time, delta) => {
      if (document.hidden) return;
      const top = root.getBoundingClientRect().top;
      const vh = window.innerHeight;
      const y = -top / vh;
      if (top < -root.offsetHeight || top > vh) return;
      if (go && film.blobs[0]) played = Math.min(AUTO, played + Math.min(delta, 50) / 1000);
      const first = TURN * (1 - Math.pow(1 - played / AUTO, 1.8));
      const dive = mode === 'kir' ? clamp((y - DIVE[0]) / (DIVE[1] - DIVE[0])) : 0;
      const goal = mix(first, 1, dive);
      u += (goal - u) * (1 - Math.exp(-delta * 0.014));
      if (Math.abs(goal - u) < 0.0006) u = goal;
      film.seek(u);

      // Sichqonchaga qarab ozgina siljish; ekran ichiga kirganda yoʻqoladi
      const free = 1 - smooth(clamp((u - TURN) / 0.2));
      lean.x += (lean.tx - lean.x) * (1 - Math.exp(-delta * 0.004));
      lean.y += (lean.ty - lean.y) * (1 - Math.exp(-delta * 0.004));
      const w = mode === 'kir' ? 1280 * Math.min(Math.max(W / 1280, H / 800), (H / 800) * 1.16) : Math.min(W * 1.16, H * 1.05);
      const h = w / 1.6;
      const r = {
        x: (W - w) / 2 - lean.x * 14 * free,
        y: (mode === 'kir' ? (H - h) / 2 : Math.max(H * 0.47 - h / 2, under - h * 0.07)) - lean.y * 9 * free,
        w,
        h,
      };
      const img = film.get();
      const state = `${r.x.toFixed(1)},${r.y.toFixed(1)},${W},${H}`;
      if (img && (dirty || img !== shown || state !== was)) {
        shown = img;
        was = state;
        dirty = false;
        g.setTransform(k, 0, 0, k, 0, 0);
        g.clearRect(0, 0, W, H);
        g.imageSmoothingQuality = 'high';
        blit(g, img, r, mode === 'kir' ? [0, 0, W, H] : [-1e5, -1e5, 1e5, 1e5]);
        html.dataset.film = 'on';
        root.classList.add(styles.jonli);
      }
      if (mode !== 'kir') return;

      // Yirik yozuv va matn: kamera yaqinlashganda chetga chiqadi
      const out = smooth(clamp(dive / 0.42));
      giantRef.current.style.opacity = String(1 - out);
      giantRef.current.style.transform = `translate3d(0, ${(-out * 9).toFixed(2)}vh, 0) scale(${(1 + out * 0.06).toFixed(4)})`;
      copyRef.current.style.opacity = String(1 - smooth(clamp(dive / 0.2)));
      copyRef.current.style.visibility = dive > 0.2 ? 'hidden' : '';

      // Oxirgi kadr — toʻliq ekran. Uning ustiga aynan oʻsha joyda jonli namuna tushadi,
      // keyin butun oyna koʻrinadigan oʻlchamga oʻtadi.
      const board = boardRef.current;
      const on = u > 0.985;
      const set = smooth(clamp((y - DIVE[1]) / SETTLE));
      const kIn = Math.min(W / 1440, H / 900);
      const kk = mix(w / 1440, kIn, set);
      board.style.transform = `translate3d(${((W - 1440 * kk) / 2).toFixed(1)}px, ${((H - 900 * kk) / 2).toFixed(1)}px, 0) scale(${kk.toFixed(4)})`;
      root.style.setProperty('--yon', `${((W - 1440 * kk) / 2 + 271.5 * kk).toFixed(1)}px`);
      if (on !== isIn) {
        isIn = on;
        root.classList.toggle(styles.ichkarida, on);
        setInside(on);
      }
    };
    gsap.ticker.add(tick);
    const move = (e) => {
      if (coarse || e.pointerType === 'touch') return;
      lean.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      lean.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', move, { passive: true });
    if (window.location.search.includes('sinov')) window.__film = film;
    return () => {
      gsap.ticker.remove(tick);
      pool.stop();
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      root.classList.remove(styles.jonli, styles.ichkarida);
    };
  }, [mode]);

  return (
    <>
      <section
        ref={rootRef}
        id="top"
        className={`band t-tun ${styles.och} ${mode === 'kir' ? styles.kir : ''}`}
        data-tone="tun"
        aria-labelledby="ish-title"
      >
        <div className={styles.sahna}>
          <p ref={giantRef} className={styles.giant} aria-hidden="true">
            <span>Toshkent</span>
            <span>GPT</span>
          </p>
          {/* JS boʻlmasa yoki «kamroq harakat» yoqilgan boʻlsa — bitta suratning oʻzi turadi */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.poster} src="/kadr/qurilma/043.webp" alt="" width={1280} height={800} data-birinchi />
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          <div ref={copyRef} className={styles.copy}>
            <div>
              <h1 id="ish-title" className={styles.name}>
                {ish.name}
              </h1>
              <p className="lead">{tr(T.lead, lang)}</p>
            </div>
            <div className={styles.ctas}>
              <Button href="#ornatish">{tr(T.install, lang)}</Button>
              <Button href={ish.url} external variant="ghost" icon={<ExternalIcon />}>
                {tr(T.open, lang)}
              </Button>
            </div>
            <p className={styles.hint} aria-hidden="true">
              {tr(T.scroll, lang)}
            </p>
          </div>
          {mode === 'kir' ? (
            <>
              <div className={styles.chet} aria-hidden="true" />
              <div ref={boardRef} className={styles.board} inert={!inside}>
                <Namuna kind="w" lang={lang} auto={inside} />
              </div>
            </>
          ) : null}
        </div>
        {mode === 'kir' ? <span id="sinov" className={styles.langar} data-tone="tun" /> : null}
      </section>
      {mode === 'kir' ? null : (
        <section id="sinov" className={`band t-tun ${styles.sinov}`} data-tone="tun" data-solid aria-label={tr(ish.demo.title, lang)}>
          {mode === 'keng' ? <Taxta kind="w" lang={lang} className={styles.keng} /> : <Taxta kind="m" lang={lang} className={styles.tel} />}
        </section>
      )}
    </>
  );
}
