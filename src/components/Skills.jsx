'use client';

import { useEffect, useRef } from 'react';
import { profile } from '@/content/profile';
import { ui } from '@/content/ui';
import { QALPOQ } from '@/content/qalpoq';
import { tr } from '@/lib/i18n';
import { gsap, reducedMotion } from '@/lib/motion';
import { tovush } from '@/lib/tovush';
import RevealText from './RevealText';
import styles from './Skills.module.css';

const SIZES = [1.5, 2, 2.5, 3, 3.5, 4, 5];
const [AW, AH] = QALPOQ.size;

// Yozuv uzunligiga qarab qalpoqcha eni tanlanadi (klaviatura birligida)
function cap(text, kind) {
  const wide = /[а-яё]/i.test(text) ? 0.172 : 0.155;
  const w = SIZES.find((s) => s >= text.length * wide + 0.86) || 5;
  const [x, y, kw] = QALPOQ.map[`${kind}${w}`];
  return { '--w': w, '--kw': kw, '--x': x, '--y': y, '--aw': AW, '--ah': AH };
}

// Koʻnikmalar — haqiqiy klaviatura qalpoqchalari. Boʻlim ekranga kirganda ular tepadan
// toʻkiladi, ushlab otsa boʻladi. JS boʻlmasa yoki «kamroq harakat» yoqilgan boʻlsa —
// guruhlab terilgan oddiy roʻyxat.
export default function Skills({ lang }) {
  const areaRef = useRef(null);

  useEffect(() => {
    const area = areaRef.current;
    if (reducedMotion()) return undefined;
    let dead = false;
    let stop = null;

    const start = async () => {
      const mod = await import('matter-js');
      if (dead) return;
      const { Engine, Bodies, Body, Composite, Constraint, Sleeping, Events, Vector } = mod.default || mod;
      const els = Array.from(area.querySelectorAll('[data-qalpoq]'));
      // Hisob aniqroq qilinadi: ogʻir uyum tagidagi qalpoqchalar bir-birining ichiga kirmasin
      const engine = Engine.create({ enableSleeping: true, positionIterations: 18, velocityIterations: 12 });
      engine.gravity.y = 1.15;
      const W = area.clientWidth;
      const H = area.clientHeight;
      const sizes = els.map((el) => [el.offsetWidth, el.offsetHeight]);
      area.classList.add(styles.jonli);
      const wall = { isStatic: true, friction: 0.6, restitution: 0.15 };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + 100, W * 3, 200, wall),
        Bodies.rectangle(-100, H / 2 - 1500, 200, H + 4000, wall),
        Bodies.rectangle(W + 100, H / 2 - 1500, 200, H + 4000, wall),
      ]);
      // Tepadan navbat bilan tushadi: avval yirik sarlavhalar, keyin qolganlari
      const order = els.map((el, i) => i).sort((a, b) => sizes[b][0] - sizes[a][0]);
      const bodies = [];
      let row = 0;
      let x = 0;
      order.forEach((i) => {
        const [w, h] = sizes[i];
        if (x + w > W * 0.94) {
          x = 0;
          row += 1;
        }
        const slack = Math.max(0, W - w);
        const px = Math.min(slack, x + 8 + Math.random() * 40) + w / 2;
        x += w + 26 + Math.random() * 60;
        const b = Bodies.rectangle(px, -h - row * h * 1.9 - Math.random() * 40, w * 0.985, h * 0.985, {
          chamfer: { radius: h * 0.1 },
          friction: 0.55,
          frictionAir: 0.008,
          restitution: 0.16,
          density: 0.0016,
          angle: (Math.random() - 0.5) * 0.7,
          sleepThreshold: 90,
        });
        bodies[i] = b;
      });
      Composite.add(engine.world, bodies);

      let lastHit = 0;
      Events.on(engine, 'collisionStart', (e) => {
        const now = performance.now();
        if (now - lastHit < 55) return;
        const hard = e.pairs.some((p) => Vector.magnitude(Vector.sub(p.bodyA.velocity, p.bodyB.velocity)) > 5);
        if (!hard) return;
        lastHit = now;
        tovush('tugma');
      });

      const paint = () =>
        bodies.forEach((b, i) => {
          const [w, h] = sizes[i];
          els[i].style.transform =
            `translate3d(${(b.position.x - w / 2).toFixed(1)}px, ${(b.position.y - h / 2).toFixed(1)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
        });
      paint();

      // Ushlab otish (sichqoncha) va bosib sakratish (barmoq)
      let grab = null;
      const local = (e) => {
        const r = area.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const down = (e) => {
        const el = e.target.closest?.('[data-qalpoq]');
        if (!el || e.button) return;
        const b = bodies[els.indexOf(el)];
        Sleeping.set(b, false);
        const p = local(e);
        if (e.pointerType === 'touch') {
          grab = { b, p, touch: true };
          return;
        }
        e.preventDefault();
        const c = Constraint.create({
          pointA: p,
          bodyB: b,
          pointB: Vector.rotate(Vector.sub(p, b.position), 0),
          length: 0.01,
          stiffness: 0.16,
          damping: 0.12,
        });
        Composite.add(engine.world, c);
        grab = { b, p, c };
        area.classList.add(styles.ushladi);
      };
      const move = (e) => {
        if (!grab?.c) return;
        const p = local(e);
        grab.c.pointA = { x: Math.min(W - 4, Math.max(4, p.x)), y: Math.min(H - 4, p.y) };
        grab.moved = grab.moved || Math.hypot(p.x - grab.p.x, p.y - grab.p.y) > 6;
        Sleeping.set(grab.b, false);
      };
      const up = (e) => {
        if (!grab) return;
        const { b, c, moved, touch, p } = grab;
        grab = null;
        if (c) Composite.remove(engine.world, c);
        area.classList.remove(styles.ushladi);
        const q = local(e);
        if (moved || (touch && Math.hypot(q.x - p.x, q.y - p.y) > 10)) return;
        // Shunchaki bosildi — qalpoqcha sakraydi
        Sleeping.set(b, false);
        Body.setVelocity(b, { x: (b.position.x - q.x) * 0.06, y: -11 });
        Body.setAngularVelocity(b, (b.position.x - q.x) * 0.0016 + (Math.random() - 0.5) * 0.06);
        tovush('tugma');
      };
      const cancel = () => {
        if (grab?.c) Composite.remove(engine.world, grab.c);
        grab = null;
        area.classList.remove(styles.ushladi);
      };
      area.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);

      let rest = 0;
      let acc = 0;
      const tick = (time, delta) => {
        const r = area.getBoundingClientRect();
        if (document.hidden || r.bottom < -80 || r.top > window.innerHeight + 80) return;
        const idle = !grab && bodies.every((b) => b.isSleeping);
        rest = idle ? rest + 1 : 0;
        if (rest > 3) return;
        acc = Math.min(50, acc + delta);
        while (acc >= 16) {
          Engine.update(engine, 8);
          Engine.update(engine, 8);
          acc -= 16;
        }
        // Devordan sirgʻib chiqib ketgani boʻlsa — qaytadan tashlanadi
        bodies.forEach((b) => {
          if (b.position.y > H + 160 || b.position.x < -160 || b.position.x > W + 160) {
            Body.setPosition(b, { x: W * (0.2 + Math.random() * 0.6), y: -80 });
            Body.setVelocity(b, { x: 0, y: 0 });
          }
        });
        paint();
      };
      gsap.ticker.add(tick);

      stop = () => {
        gsap.ticker.remove(tick);
        area.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
        area.classList.remove(styles.jonli, styles.ushladi);
        els.forEach((el) => (el.style.transform = ''));
        stop = null;
      };
    };

    area.classList.add(styles.kutadi);
    let seen = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || seen) return;
        seen = true;
        start().catch((err) => {
          console.warn('Qalpoqchalar:', err?.message);
          area.classList.remove(styles.kutadi);
        });
      },
      { threshold: 0.3 },
    );
    io.observe(area);

    // Ekran eni oʻzgarsa oʻlchamlar ham oʻzgaradi — qaytadan toʻkiladi
    let width = area.clientWidth;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      if (Math.abs(area.clientWidth - width) < 12) return;
      width = area.clientWidth;
      if (!seen) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        stop?.();
        start();
      }, 260);
    });
    ro.observe(area);
    return () => {
      dead = true;
      clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      stop?.();
      area.classList.remove(styles.kutadi);
    };
  }, []);

  return (
    <section id="skills" className={`band t-kun ${styles.skills}`} data-tone="kun" data-solid aria-labelledby="skills-title">
      <div className={`wrap ${styles.head}`}>
        <RevealText as="h2" id="skills-title" className={`h2 ${styles.title}`} text={tr(ui.skills.title, lang)} />
        <p className={styles.hint}>{tr(ui.skills.hint, lang)}</p>
      </div>
      <div ref={areaRef} className={styles.area}>
        {profile.skills.map((g, gi) => {
          const title = tr(g.group, lang);
          return (
            <div key={gi} className={styles.group}>
              <h3 className={`${styles.cap} ${styles.dark}`} style={cap(title, g.accent ? 'o' : 'g')} data-qalpoq>
                <span>{title}</span>
              </h3>
              <ul className={styles.items}>
                {g.items.map((it, i) => {
                  const text = tr(it, lang);
                  return (
                    <li key={i} className={styles.cap} style={cap(text, 'k')} data-qalpoq>
                      <span>{text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
