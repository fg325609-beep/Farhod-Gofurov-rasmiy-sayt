'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { stage } from '@/lib/oyna/stage';
import styles from './Buyumlar.module.css';

// Hikoya boʻlimlari ustidagi shaffof canvas: buyumlar va ularni bogʻlaydigan kabel
// (src/lib/oyna/buyum.js). Yirik harflar uning ostida, matn esa ustida turadi.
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
    const slow = { n: 0, sum: 0 };

    const measure = () => {
      if (!scene) return;
      scene.resize(canvas.clientWidth || 1, canvas.clientHeight || 1, window.devicePixelRatio || 1);
      // Izohlar (callout) buyumning oʻrni va kattaligiga bogʻlanadi
      scene.scenes.forEach((sc) => {
        const p = scene.spot(sc.key);
        sc.front.style.setProperty('--ox', `${p.x.toFixed(1)}px`);
        sc.front.style.setProperty('--oy', `${p.y.toFixed(1)}px`);
        sc.front.style.setProperty('--os', p.s.toFixed(4));
      });
      still = 0;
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
        // s: 0 — endi koʻrina boshladi, 1 — ekranga toʻliq keldi, keyin yopishib turgan davri
        sc.s = Math.min(1, Math.max(0, 1 - a.top / vh)) + (Math.max(0, -a.top) / Math.max(1, a.height - vh)) * 1.4;
        sc.s = Math.min(2.4, sc.s);
        if (a.bottom > -vh * 0.1 && a.top < vh * 1.1) near = true;
        const A = scene.assembly(sc);
        sc.art.classList.toggle('yigildi', A >= 0.985);
        if (sc.key === 'tok') {
          const v = scene.lamp.toFixed(3);
          if (sc.lampWas !== v) {
            sc.art.style.setProperty('--nur', v);
            sc.lampWas = v;
          }
        }
      });
      // Kabelning oxiri: ToshkentGPT telefoni
      const dev = show && Array.from(show.querySelectorAll('[data-telefon]')).find((d) => d.offsetParent !== null);
      scene.end = null;
      if (dev) {
        const s = show.getBoundingClientRect();
        const d = dev.getBoundingClientRect();
        if (s.top < vh * 1.05 && s.bottom > -40) {
          const mid = d.top + d.height / 2;
          const p = Math.min(1, Math.max(0, (vh * 0.9 - s.top) / Math.max(vh * 0.4, vh * 0.3 - s.top + mid)));
          scene.end = { x: d.left + d.width / 2, y: d.bottom, w: d.width, h: d.height, top: s.top, lap: dev.dataset.telefon === 'laptop' };
          scene.end.p = reduced ? 1 : p;
          show.dataset.tok = scene.end.p > 0.985 ? 'bor' : 'yoq';
          near = true;
          show.dataset.tok = scene.end.p > 0.985 ? 'bor' : 'yoq';
        }
      }
      return near;
    };

    const tick = (time) => {
      if (!scene?.kabel || document.hidden) return;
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
      scene?.kick(Math.max(-0.5, Math.min(0.5, (y - lastY) * 0.0012)));
      lastY = y;
    };
    const offKey = stage.onKey((code) => scene?.press(code));

    import('@/lib/oyna/buyum')
      .then(async ({ Buyumlar: Engine }) => {
        if (dead) return;
        scene = new Engine(canvas, { reduced, coarse });
        scene.scenes = arts.map((art, i) => ({
          i,
          key: art.dataset.sahna,
          light: art.dataset.tone === 'kun',
          art,
          front: art.querySelector('[data-old]'),
          side: art.dataset.tomon === 'ong' ? 1 : -1,
          s: 0,
          top: 1e5,
          atop: 1e5,
          bottom: 1e5,
        }));
        if (window.location.search.includes('sinov')) window.__buyum = scene;
        measure();
        gsap.ticker.add(tick);
        await scene.load();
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
