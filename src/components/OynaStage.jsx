'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { stage } from '@/lib/oyna/stage';
import styles from './OynaStage.module.css';

// Butun sahifa ortida turadigan bitta canvas. Skroll oʻrnini dvigatelga
// uzatadi va bino koʻrinmayotgan paytda chizishni toʻxtatadi.
export default function OynaStage() {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    // ?sifat=yuqori — sifat avtomatik pasaymaydi (video yozish yoki kuchli kompyuter uchun).
    const best = new URLSearchParams(window.location.search).get('sifat') === 'yuqori';
    let engine = null;
    let dead = false;
    let last = 0;
    let skip = 0;
    let n = 0;
    let dirty = 30;
    const box = { heroH: 1, s0: 0, sH: 1, cTop: 1e9, vh: 1 };

    const measure = () => {
      const top = (el) => el.getBoundingClientRect().top + window.scrollY;
      const story = document.getElementById('story');
      const contact = document.getElementById('contact');
      box.vh = window.innerHeight;
      if (story) {
        box.s0 = top(story);
        box.sH = story.offsetHeight;
        box.heroH = Math.max(1, box.s0);
      }
      box.cTop = contact ? top(contact) : 1e9;
      engine?.ready && engine.resize();
      dirty = 30;
    };

    // Skroll → sahna. Koʻrinmasa false.
    const place = () => {
      const y = window.scrollY;
      const inContact = y + box.vh > box.cTop && y > box.s0 + box.sH;
      if (y > box.s0 + box.sH && !inContact) return false;
      const q = y < box.s0 ? -1 + y / box.heroH : Math.min(4, ((y - box.s0) / Math.max(1, box.sH - box.vh)) * 4);
      if (q !== engine.q || inContact !== engine.contact) dirty = 30;
      engine.q = q;
      engine.contact = inContact;
      return true;
    };

    const tick = (time) => {
      if (!engine) return;
      try {
        if (!engine.ready) {
          if (!engine.poll()) return;
          measure();
          host.classList.add(styles.on);
          setTimeout(() => !dead && !stage.chosen && stage.setPower(true), reduced ? 0 : 450);
        }
      } catch (err) {
        console.warn('Bino chizilmadi, oʻrniga surat koʻrsatiladi:', err?.message);
        fail();
        return;
      }
      if (document.hidden || !place()) {
        last = 0;
        return;
      }
      n += 1;
      if (skip && n % skip) return;
      const raw = last ? (time - last) * 1000 : 16;
      last = time;
      if (reduced && dirty <= 0) return;
      dirty -= 1;
      engine.step(Math.min(raw, 80) / 1000);
      engine.draw();
      if (!reduced && !best) {
        engine.govern(raw / (skip || 1));
        if (engine.budget <= 0.17e6 && engine.slow > 60 && skip < 3) skip = 3;
      }
    };

    const fail = () => {
      gsap.ticker.remove(tick);
      engine = null;
      stage.attach(null);
      host.classList.add(styles.fallback);
      host.classList.add(styles.on);
      // Surat ham kalitga boʻysunadi.
      if (!stage.chosen) stage.setPower(true);
      dim();
    };
    // Faqat surat rejimida koʻrinadi (CSS: .fallback.dark).
    const dim = () => host.classList.toggle(styles.dark, !stage.power);

    const norm = (e) => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2];
    const onMove = (e) => {
      if (!engine || e.pointerType === 'touch') return;
      [engine.pointer.x, engine.pointer.y] = norm(e);
      engine.pointer.target = e.target.closest?.('[data-solid]') ? 0 : 1;
    };
    const onLeave = () => {
      if (!engine) return;
      engine.pointer.target = 0;
      engine.pointer.x = 0;
      engine.pointer.y = 0;
    };
    const onClick = (e) => {
      if (!engine?.ready || e.target.closest?.('a,button,input,[data-solid]')) return;
      if (place()) engine.ripple(...norm(e));
      dirty = 60;
    };
    const wake = () => {
      dirty = 40;
    };
    const onLost = (e) => {
      e.preventDefault();
      fail();
    };

    // Dvigatel birinchi chizishga xalaqit bermasligi uchun alohida yuklanadi.
    import('@/lib/oyna/engine')
      .then(({ Oyna }) => {
        if (dead) return;
        engine = new Oyna(canvas, { reduced, coarse });
        if (process.env.NODE_ENV !== 'production') window.__oyna = engine;
        stage.attach(engine);
        measure();
        gsap.ticker.add(tick);
      })
      .catch(() => !dead && fail());

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    ro.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('click', onClick);
    window.addEventListener('input', wake);
    canvas.addEventListener('webglcontextlost', onLost);
    const off = stage.subscribe(() => {
      wake();
      dim();
    });
    return () => {
      dead = true;
      off();
      gsap.ticker.remove(tick);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('input', wake);
      canvas.removeEventListener('webglcontextlost', onLost);
      stage.attach(null);
    };
  }, []);

  return (
    <div ref={hostRef} className={styles.stage} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
