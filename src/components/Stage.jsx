'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { stage } from '@/lib/oyna/stage';
import { ochilgach } from '@/lib/parda';
import styles from './Stage.module.css';

// Butun sahifa ortida turadigan suratlar. Birinchi surat oddiy <img> boʻlib darhol
// chiqadi, keyin canvas aynan oʻsha joyga tushadi va chiroqlarni boshqaradi
// (src/lib/oyna/sahna.js). Skroll oʻrni shu yerda hisoblanadi.
const TALL = '(max-aspect-ratio: 95/100)';

export default function Stage() {
  const hostRef = useRef(null);
  const stillRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const still = stillRef.current;
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const tall = window.matchMedia(TALL);
    let scene = null;
    let dead = false;
    let last = 0;
    let timer = 0;
    const box = { s0: 1, cTop: 1e9, vh: 1 };
    const slow = { n: 0, sum: 0 };

    const measure = () => {
      const top = (el) => el.getBoundingClientRect().top + window.scrollY;
      const story = document.getElementById('story');
      const contact = document.getElementById('contact');
      box.vh = window.innerHeight;
      if (story) box.s0 = Math.max(1, top(story));
      box.cTop = contact ? top(contact) : 1e9;
      if (!scene) return;
      const a = host.getBoundingClientRect();
      const b = still.getBoundingClientRect();
      scene.frame = { left: b.left - a.left, top: b.top - a.top, width: b.width };
      scene.resize(host.clientWidth || 1, host.clientHeight || 1, window.devicePixelRatio || 1);
    };

    // Skroll → sahna. Koʻrinmasa false.
    const place = () => {
      const y = window.scrollY;
      const inContact = y + box.vh > box.cTop && y > box.s0;
      if (y > box.s0 && !inContact) return false;
      const q = Math.min(0, -1 + y / box.s0);
      if (q !== scene.q || inContact !== scene.contact) scene.dirty = Math.max(scene.dirty, 4);
      scene.q = q;
      scene.contact = inContact;
      return true;
    };

    const tick = (time) => {
      if (!scene?.hero) return;
      if (document.hidden || !place()) {
        last = 0;
        return;
      }
      const raw = last ? (time - last) * 1000 : 16;
      last = time;
      scene.step(Math.min(raw, 80) / 1000);
      if (scene.dirty <= 0) return;
      scene.dirty -= 1;
      scene.draw();
      if (!host.classList.contains(styles.on)) {
        host.classList.add(styles.on);
        root.dataset.oyna = 'on';
        // Chiroqlar parda ochilgandan keyin yonadi — mehmon buni koʻrib qolsin
        ochilgach(() => {
          if (!stage.chosen) timer = setTimeout(() => !dead && !stage.chosen && stage.setPower(true), reduced ? 0 : 750);
        });
      }
      host.parentElement.classList.toggle(
        'uy-kursor',
        !coarse && scene.pointer.target > 0 && scene.hitWindow(scene.pointer.x, scene.pointer.y) >= 0,
      );
      // Sekin qurilmada aniqlik bir pogʻona pasayadi — harakat silliq qoladi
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
      scene.pointer.x = e.clientX / window.innerWidth;
      scene.pointer.y = e.clientY / host.clientHeight;
      scene.pointer.target = e.target.closest?.('a,button,input,[data-solid]') ? 0 : 1;
      scene.dirty = Math.max(scene.dirty, 3);
    };
    const onLeave = () => {
      if (scene) scene.pointer.target = 0;
    };
    const onClick = (e) => {
      if (!scene?.hero || e.target.closest?.('a,button,input,[data-solid]')) return;
      if (place()) scene.tap(e.clientX / window.innerWidth, e.clientY / host.clientHeight);
    };
    const pick = () => scene.use(tall.matches ? 'tall' : 'wide').catch((err) => console.warn('Suratlar yuklanmadi:', err?.message));
    const onTall = () => {
      if (!scene) return;
      pick();
      requestAnimationFrame(measure);
    };

    import('@/lib/oyna/sahna')
      .then(({ Sahna }) => {
        if (dead) return;
        scene = new Sahna(host.querySelector('canvas'), { reduced, coarse });
        if (process.env.NODE_ENV !== 'production' || window.location.search.includes('sinov')) window.__oyna = scene;
        measure();
        stage.attach(scene);
        gsap.ticker.add(tick);
        return pick();
      })
      .catch((err) => console.warn('Sahna ishga tushmadi:', err?.message));

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    ro.observe(host);
    tall.addEventListener('change', onTall);
    window.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    window.addEventListener('click', onClick);
    // Devorga yozish Onest shriftida oʻlchanadi — shrift kelgach qayta chiziladi
    document.fonts?.load("700 100px 'Onest Variable'", 'AʻЯ').then(() => {
      if (scene) scene.sheet = null;
    });
    const off = stage.subscribe(() => scene && (scene.dirty = Math.max(scene.dirty, 60)));
    return () => {
      dead = true;
      clearTimeout(timer);
      off();
      gsap.ticker.remove(tick);
      ro.disconnect();
      tall.removeEventListener('change', onTall);
      window.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
      delete root.dataset.oyna;
      stage.attach(null);
    };
  }, []);

  return (
    <div ref={hostRef} className={styles.stage} aria-hidden="true">
      <picture>
        <source media={TALL} srcSet="/sahna/t/hero-off.webp" width={1080} height={2100} />
        {/* Birinchi surat: oʻlchami va oʻrni CSSʼda, canvas ham aynan shu yerga chizadi. */}
        {}
        <img
          data-birinchi
          ref={stillRef}
          className={styles.still}
          src="/sahna/w/hero-off.webp"
          width={2048}
          height={1280}
          alt=""
          fetchPriority="high"
        />
      </picture>
      <noscript>
        <picture>
          <source media={TALL} srcSet="/sahna/t/hero-on.webp" />
          {}
          <img className={styles.still} src="/sahna/w/hero-on.webp" alt="" />
        </picture>
      </noscript>
      <canvas className={styles.canvas} />
    </div>
  );
}
