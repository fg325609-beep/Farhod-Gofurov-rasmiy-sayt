'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { stage } from '@/lib/oyna/stage';
import { tovush } from '@/lib/tovush';
import styles from './Buyumlar.module.css';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Hikoya boʻlimlari ustidagi shaffof canvas: skroll bilan aylanadigan kino, buyumlar
// va ularni bogʻlaydigan kabel (src/lib/oyna/buyum.js). Yirik harflar uning ostida,
// matn va izohlar esa ustida turadi.
export default function Buyumlar() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const arts = Array.from(document.querySelectorAll('[data-sahna]'));
    const show = document.getElementById('toshkentgpt');
    let scene = null;
    let dead = false;
    let last = 0;
    let still = 0;
    let wasLit = false;
    const slow = { n: 0, sum: 0 };

    const measure = () => {
      if (!scene) return;
      scene.resize(canvas.clientWidth || 1, canvas.clientHeight || 1, window.devicePixelRatio || 1);
      scene.scenes.forEach((sc) =>
        sc.notes.forEach((n) => {
          n.w = n.text.offsetWidth;
          n.shown = true;
        }),
      );
      still = 0;
    };

    // Izoh: nuqta buyum qismi bilan birga yuradi, yozuv joyida turadi, ingichka chiziq ularni bogʻlaydi
    const notes = (sc) => {
      if (!sc.rect) return;
      const { W, H } = scene;
      const f = scene.fit(sc.key);
      if (scene.wide)
        sc.notes.forEach((n) => {
          const on = sc.u >= n.from && sc.u <= n.to && sc.e >= 1;
          if (on !== n.on) {
            n.el.classList.toggle('izoh-on', on);
            n.on = on;
          }
          if (!on && !n.shown) return;
          n.shown = on;
          const P = scene.track(sc.key, n.key, sc.u);
          if (!P) return;
          const [x, sy] = scene.spot(sc, P);
          const y = sy - sc.top;
          const pad = Math.max(20, W * 0.028);
          const lx = clamp(f.x + n.x * f.w, pad, W - pad - n.w);
          const ly = clamp(f.y + n.y * f.h, 84, H - 60);
          const ex = lx > x ? lx - 10 : lx + n.w + 10;
          const len = Math.hypot(ex - x, ly - y);
          n.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          n.line.style.width = `${len.toFixed(1)}px`;
          n.line.style.transform = `rotate(${Math.atan2(ly - y, ex - x).toFixed(4)}rad)`;
          n.text.style.transform = `translate3d(${(lx - x).toFixed(1)}px, ${(ly - y).toFixed(1)}px, 0) translateY(-50%)`;
        });
      // Izohlar chiqqanidan keyin orqadagi yirik harflar chekinadi: diqqat buyumda va matnda
      const dim = sc.notes.length > 0 && sc.u >= sc.notes[0].from && sc.e >= 1;
      if (dim !== sc.dim) {
        sc.art.classList.toggle('xira', dim);
        sc.dim = dim;
      }
    };

    const place = () => {
      const vh = window.innerHeight;
      let near = false;
      scene.scenes.forEach((sc) => {
        const a = sc.art.getBoundingClientRect();
        const f = sc.front.getBoundingClientRect();
        sc.atop = a.top;
        sc.bottom = a.bottom;
        sc.top = f.top;
        // e: boʻlim ekranga kirishi (0…1), p: yopishib turgan davri (0…1), s: kabel uchun umumiy oʻlchov
        sc.e = clamp(1 - a.top / vh);
        sc.p = clamp(-a.top / Math.max(1, a.height - vh));
        sc.s = sc.e + sc.p * 1.4;
        if (a.bottom > -vh * 0.1 && a.top < vh * 1.1) near = true;
        const part = sc.u >= sc.turn ? '2' : '1';
        if (sc.part !== part) {
          sc.art.dataset.qism = part;
          sc.part = part;
        }
        if (sc.key === 'tok') {
          const v = scene.lamp.toFixed(3);
          if (sc.lampWas !== v) {
            sc.art.style.setProperty('--nur', v);
            sc.lampWas = v;
          }
          const lit = scene.lamp > 0.6;
          if (lit !== wasLit && a.top < vh * 0.5 && a.bottom > vh * 0.5) tovush(lit ? 'yon' : 'och');
          wasLit = lit;
        }
        notes(sc);
      });
      const first = scene.scenes[0];
      scene.house = first && first.e > 0 && first.e < 1 ? stage.engine?.windowBox?.() || null : null;
      // Kabelning oxiri: ToshkentGPT telefoni
      const dev = show && Array.from(show.querySelectorAll('[data-telefon]')).find((d) => d.offsetParent !== null);
      scene.end = null;
      if (dev) {
        const s = show.getBoundingClientRect();
        const d = dev.getBoundingClientRect();
        if (s.top < vh * 1.05 && s.bottom > -40) {
          const mid = d.top + d.height / 2;
          const p = clamp((vh * 0.9 - s.top) / Math.max(vh * 0.4, vh * 0.3 - s.top + mid));
          scene.end = { x: d.left + d.width / 2, y: d.bottom, w: d.width, h: d.height, top: s.top, lap: dev.dataset.telefon === 'laptop' };
          scene.end.p = reduced ? 1 : p;
          show.dataset.tok = scene.end.p > 0.985 ? 'bor' : 'yoq';
          near = true;
        }
      }
      return near;
    };

    const tick = (time) => {
      if (!scene || document.hidden) return;
      const near = place();
      if (!near) {
        if (!still) scene.draw();
        still = 1;
        last = 0;
        return;
      }
      still = 0;
      const raw = last ? (time - last) * 1000 : 16;
      last = time;
      scene.typing = stage.typing;
      scene.step(Math.min(raw, 60) / 1000);
      scene.draw();
      if (raw < 200) {
        slow.n += 1;
        slow.sum += raw;
        if (slow.n >= 50) {
          if (slow.sum / slow.n > 30 && scene.quality > 0.5) {
            scene.quality -= 0.2;
            measure();
          }
          slow.n = 0;
          slow.sum = 0;
        }
      }
    };

    const onMove = (e) => {
      if (!scene || e.pointerType === 'touch') return;
      const p = scene.pointer;
      const vx = e.movementX || 0;
      p.x = e.clientX / window.innerWidth;
      p.y = e.clientY / window.innerHeight;
      p.target = 1;
      const over = scene.overLamp(e.clientX, e.clientY);
      if (over) scene.kick(-vx * 0.004);
      scene.hover = scene.keyAt(e.clientX, e.clientY);
      root.classList.toggle('buyum-kursor', over || !!scene.hover);
    };
    const onLeave = () => {
      if (!scene) return;
      scene.pointer.target = 0;
      scene.hover = null;
    };
    const onClick = (e) => {
      if (!scene || e.target.closest?.('a,button,input')) return;
      if (scene.overLamp(e.clientX, e.clientY)) {
        scene.lampOff = !scene.lampOff;
        scene.kick(e.clientX > window.innerWidth / 2 ? 0.5 : -0.5);
        return;
      }
      const key = scene.keyAt(e.clientX, e.clientY);
      if (key) stage.press(key.code);
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      scene?.kick(clamp((y - lastY) * 0.0012, -0.5, 0.5));
      lastY = y;
    };
    const offKey = stage.onKey((code) => {
      scene?.press(code);
      tovush('tugma');
    });

    import('@/lib/oyna/buyum')
      .then(async ({ Buyumlar: Engine }) => {
        if (dead) return;
        scene = new Engine(canvas, { reduced, coarse, tall: window.innerWidth < 760 });
        scene.scenes = arts.map((art, i) => ({
          i,
          key: art.dataset.sahna,
          light: art.dataset.tone === 'kun',
          art,
          front: art.querySelector('[data-old]'),
          side: art.dataset.tomon === 'ong' ? 1 : -1,
          turn: Number(art.dataset.burilish) || 0.6,
          notes: Array.from(art.querySelectorAll('[data-izoh]'), (el) => ({
            el,
            line: el.querySelector('i'),
            text: el.querySelector('span'),
            key: el.dataset.izoh,
            from: Number(el.dataset.dan),
            to: Number(el.dataset.gacha),
            x: Number(el.dataset.x),
            y: Number(el.dataset.y),
            w: 0,
            on: false,
            shown: true,
          })),
          u: 0,
          e: 0,
          p: 0,
          s: 0,
          top: 1e5,
          atop: 1e5,
          bottom: 1e5,
        }));
        if (window.location.search.includes('sinov')) window.__buyum = scene;
        measure();
        gsap.ticker.add(tick);
        await scene.load();
        still = 0;
      })
      .catch((err) => console.warn('Buyumlar yuklanmadi:', err?.message));

    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    window.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      dead = true;
      offKey();
      scene?.stop();
      gsap.ticker.remove(tick);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
