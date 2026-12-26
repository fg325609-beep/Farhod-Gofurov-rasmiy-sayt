'use client';

import { useEffect, useRef } from 'react';

// Matndagi harflar sichqoncha yaqinlashganda ogʻirligini oʻzgartiradi
// (oʻzgaruvchan shrift). Harflar kengligi qotiriladi — qator sakramaydi.
// fit={maxPx}: eng uzun soʻz konteynerga sigʻadigan qilib shrift kichraytiriladi.
export default function ProximityText({ text, as: Tag = 'span', className, rest = 700, near = 260, fit = 0 }) {
  const ref = useRef(null);

  // Soʻz konteynerga sigʻsin (soʻz ichida qator boʻlinmaydi).
  useEffect(() => {
    if (!fit) return undefined;
    const root = ref.current;
    const host = root.parentElement;
    const words = () => Array.from(root.querySelectorAll('[data-word]'));
    const run = () => {
      root.style.fontSize = '100px';
      root.querySelectorAll('[data-pc]').forEach((b) => {
        b.style.width = '';
      });
      const widest = Math.max(1, ...words().map((w) => w.getBoundingClientRect().width));
      const size = Math.min(fit, (100 * host.clientWidth) / widest) * 0.99;
      root.style.fontSize = `${size.toFixed(2)}px`;
      root.dispatchEvent(new Event('pt:refit'));
    };
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(run);
    };
    run();
    const fonts = document.fonts;
    if (fonts) {
      fonts.load(`${rest} 100px ${getComputedStyle(root).fontFamily}`).then(schedule, schedule);
      fonts.addEventListener?.('loadingdone', schedule);
    }
    const ro = new ResizeObserver(schedule);
    ro.observe(host);
    return () => {
      ro.disconnect();
      fonts?.removeEventListener?.('loadingdone', schedule);
      cancelAnimationFrame(raf);
    };
  }, [fit, rest]);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;
    const root = ref.current;
    const boxes = Array.from(root.querySelectorAll('[data-pc]'));
    const glyphs = boxes.map((b) => b.firstChild);
    const cur = boxes.map(() => rest);
    let centers = [];
    let mx = 0;
    let my = 0;
    let raf = 0;
    let inside = false;

    const lock = () => {
      glyphs.forEach((g) => {
        g.style.fontVariationSettings = `'wght' ${rest}`;
      });
      boxes.forEach((b) => {
        b.style.width = '';
      });
      boxes.forEach((b) => {
        b.style.width = `${b.getBoundingClientRect().width.toFixed(2)}px`;
      });
      cur.fill(rest);
    };
    const measure = () => {
      centers = boxes.map((b) => {
        const r = b.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    const frame = () => {
      let moving = false;
      const R = Math.max(140, window.innerWidth * 0.14);
      for (let i = 0; i < boxes.length; i++) {
        const dx = mx - centers[i].x;
        const dy = (my - centers[i].y) * 1.3;
        const target = inside ? rest + (near - rest) * Math.exp(-((dx * dx + dy * dy) / (R * R)) * 2.2) : rest;
        const next = cur[i] + (target - cur[i]) * 0.15;
        if (Math.abs(next - cur[i]) > 0.4) moving = true;
        cur[i] = next;
        glyphs[i].style.fontVariationSettings = `'wght' ${next.toFixed(1)}`;
      }
      raf = moving || inside ? requestAnimationFrame(frame) : 0;
    };
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!inside) {
        inside = true;
        measure();
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => {
      inside = false;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const relock = () => {
      lock();
      measure();
    };

    lock();
    const fonts = document.fonts;
    fonts?.addEventListener?.('loadingdone', relock);
    root.addEventListener('pt:refit', relock);
    const host = root.closest('section') || root;
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', relock);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      fonts?.removeEventListener?.('loadingdone', relock);
      root.removeEventListener('pt:refit', relock);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', relock);
      window.removeEventListener('scroll', measure);
    };
  }, [rest, near]);

  const words = text.split(' ');
  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={wi}>
            <span data-word style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {Array.from(word).map((ch, i) => (
                <span key={i} data-pc style={{ display: 'inline-block', textAlign: 'center' }}>
                  <span style={{ display: 'inline-block', fontVariationSettings: `'wght' ${rest}` }}>{ch}</span>
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
