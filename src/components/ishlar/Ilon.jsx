'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { tovush } from '@/lib/tovush';
import styles from './Natija.module.css';

const GW = 20;
const GH = 14;
const DIRS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};

const fresh = () => ({
  body: [
    [8, 7],
    [7, 7],
    [6, 7],
    [5, 7],
  ],
  dir: [1, 0],
  turn: [],
  food: [14, 7],
  score: 0,
  dead: false,
});

// Ishlaydigan «ilon»: strelkalar, WASD, telefonda surish yoki tugmalar.
export default function Ilon({ compact = false }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const game = useRef(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [on, setOn] = useState(false);
  const [over, setOver] = useState(false);

  const paint = useCallback((k = 1) => {
    const cv = canvasRef.current;
    const s = game.current;
    if (!cv || !s) return;
    const g = cv.getContext('2d');
    const c = cv.width / GW;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = 'rgba(255,255,255,0.045)';
    for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) g.fillRect(x * c + c * 0.46, y * c + c * 0.46, c * 0.08, c * 0.08);
    // olma
    const [fx, fy] = s.food;
    const fr = c * 0.34;
    const f = g.createRadialGradient((fx + 0.4) * c, (fy + 0.36) * c, 0, (fx + 0.5) * c, (fy + 0.5) * c, fr);
    f.addColorStop(0, '#ff9d6b');
    f.addColorStop(1, '#d1401f');
    g.fillStyle = f;
    g.beginPath();
    g.arc((fx + 0.5) * c, (fy + 0.5) * c, fr, 0, Math.PI * 2);
    g.fill();
    // ilon: bitta uzluksiz tana, chetdan oʻtganda uziladi
    const p = s.body.map(([x, y], i) => {
      const n = s.prev?.[i] || [x, y];
      const far = Math.abs(n[0] - x) + Math.abs(n[1] - y) > 1.5;
      return far ? [x, y] : [n[0] + (x - n[0]) * k, n[1] + (y - n[1]) * k];
    });
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (let i = p.length - 1; i > 0; i--) {
      const [ax, ay] = p[i];
      const [bx, by] = p[i - 1];
      if (Math.abs(ax - bx) + Math.abs(ay - by) > 1.8) continue;
      const t = i / p.length;
      g.strokeStyle = `hsl(${40 + t * 6} ${82 - t * 22}% ${62 - t * 22}%)`;
      g.lineWidth = c * (0.72 - t * 0.26);
      g.beginPath();
      g.moveTo((ax + 0.5) * c, (ay + 0.5) * c);
      g.lineTo((bx + 0.5) * c, (by + 0.5) * c);
      g.stroke();
    }
    const [hx, hy] = p[0];
    g.fillStyle = '#ffd98a';
    g.beginPath();
    g.arc((hx + 0.5) * c, (hy + 0.5) * c, c * 0.42, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a1204';
    const [dx, dy] = s.dir;
    [-1, 1].forEach((q) => {
      g.beginPath();
      g.arc((hx + 0.5 + dx * 0.14 - dy * q * 0.17) * c, (hy + 0.5 + dy * 0.14 + dx * q * 0.17) * c, c * 0.07, 0, Math.PI * 2);
      g.fill();
    });
  }, []);

  const turn = useCallback((d) => {
    const s = game.current;
    if (!s || s.dead) return;
    const last = s.turn[s.turn.length - 1] || s.dir;
    if (d[0] + last[0] === 0 && d[1] + last[1] === 0) return;
    if (d[0] === last[0] && d[1] === last[1]) return;
    if (s.turn.length < 3) s.turn.push(d);
  }, []);

  const start = () => {
    game.current = fresh();
    setScore(0);
    setOver(false);
    setOn(true);
    hostRef.current.focus({ preventScroll: true });
    tovush('tugma');
  };

  useEffect(() => {
    game.current = game.current || fresh();
    paint();
  }, [paint]);

  useEffect(() => {
    if (!on) return undefined;
    let raf = 0;
    let last = performance.now();
    const free = (s) => {
      for (;;) {
        const q = [Math.floor(Math.random() * GW), Math.floor(Math.random() * GH)];
        if (!s.body.some(([x, y]) => x === q[0] && y === q[1])) return q;
      }
    };
    const tick = (now) => {
      const s = game.current;
      const pace = Math.max(70, 150 - s.score * 4);
      if (now - last > 400) last = now - pace;
      if (now - last >= pace) {
        last += pace;
        s.prev = s.body.map((q) => [...q]);
        if (s.turn.length) s.dir = s.turn.shift();
        const head = [(s.body[0][0] + s.dir[0] + GW) % GW, (s.body[0][1] + s.dir[1] + GH) % GH];
        if (s.body.slice(0, -1).some(([x, y]) => x === head[0] && y === head[1])) {
          s.dead = true;
          setOn(false);
          setOver(true);
          setBest((b) => Math.max(b, s.score));
          tovush('och');
          paint(1);
          return;
        }
        s.body.unshift(head);
        s.prev.unshift(s.prev[0]);
        if (head[0] === s.food[0] && head[1] === s.food[1]) {
          s.score += 1;
          s.food = free(s);
          setScore(s.score);
          tovush('tugma');
        } else {
          s.body.pop();
          s.prev.pop();
        }
      }
      paint(Math.min(1, (now - last) / pace));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, paint]);

  const swipe = useRef(null);
  return (
    <div
      ref={hostRef}
      className={`${styles.ilon} ${compact ? styles.ixcham : ''}`}
      tabIndex={-1}
      onKeyDown={(e) => {
        const d = DIRS[e.code];
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        turn(d);
      }}
    >
      <div className={styles.hisob}>
        <span>
          Ball <b>{score}</b>
        </span>
        <span>
          Rekord <b>{Math.max(best, score)}</b>
        </span>
      </div>
      <div
        className={styles.maydon}
        onPointerDown={(e) => {
          swipe.current = [e.clientX, e.clientY];
        }}
        onPointerMove={(e) => {
          if (!swipe.current || !on) return;
          const dx = e.clientX - swipe.current[0];
          const dy = e.clientY - swipe.current[1];
          if (Math.hypot(dx, dy) < 22) return;
          turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
          swipe.current = [e.clientX, e.clientY];
        }}
        onPointerUp={() => {
          swipe.current = null;
        }}
      >
        <canvas ref={canvasRef} width={1200} height={840} />
        {!on ? (
          <div className={styles.parda}>
            {over ? <p>Oʻyin tugadi. Ball: {score}</p> : <p>{compact ? 'Barmoq bilan surib boshqaring' : 'Strelkalar bilan boshqaring'}</p>}
            <button type="button" className={styles.asosiy} onClick={start}>
              {over ? 'Yana bir marta' : 'Oʻynash'}
            </button>
          </div>
        ) : null}
      </div>
      {compact ? (
        <div className={styles.tugmalar} aria-hidden="true">
          {[
            ['ArrowLeft', 'm14 6-6 6 6 6'],
            ['ArrowUp', 'm6 14 6-6 6 6'],
            ['ArrowDown', 'm6 10 6 6 6-6'],
            ['ArrowRight', 'm10 6 6 6-6 6'],
          ].map(([k, d]) => (
            <button key={k} type="button" tabIndex={-1} onPointerDown={() => turn(DIRS[k])}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} />
              </svg>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
