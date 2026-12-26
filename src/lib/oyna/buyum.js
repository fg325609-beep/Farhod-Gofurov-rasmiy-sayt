import { PARTS, ANCHOR } from './parts';

// ============================================================================
// Buyumlar: deraza romi, lampochka, klaviatura va AI chip. Har bir qism alohida
// suratga olingan (shaffof fonda), shu yerda skroll bilan yigʻiladi. Ularni bitta
// kabel bogʻlaydi: u boʻlimdan boʻlimga oʻtib, oxirida telefonga ulanadi.
// Hammasi oddiy canvasda, video kartaga ogʻirlik tushmaydi.
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const out = (t) => 1 - (1 - t) ** 3;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const DIR = '/sahna/';

async function load(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const blob = await res.blob();
  if (window.createImageBitmap) return createImageBitmap(blob);
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return img;
}

// ---------- Rom: qayerdan uchib keladi [dx, dy, burilish], navbati ----------
const ROM = [
  ['rt', 60, -230, -0.18, 0],
  ['rc', -640, -60, 0.14, 0.04],
  ['ro', 660, 60, -0.12, 0.08],
  ['rp', -80, 560, 0.16, 0.12],
  ['shisha', 430, -330, 0.1, 0.3],
  ['st', -120, -400, 0.2, 0.42],
  ['sc', -760, 90, -0.16, 0.46],
  ['so', 720, -70, 0.18, 0.5],
  ['sp', 120, 640, -0.14, 0.54],
  ['rezina', -520, 260, -0.12, 0.66],
  ['tutqich', 420, 300, 0.9, 0.78],
];
const AI = [
  ['uya', 0, 0],
  ['plata', 1.25, 0.12],
  ['kristall', 2.35, 0.26],
  ['qopqoq', 3.6, 0.4],
];

// ---------- Klaviatura ----------
const U = 0.1905;
const ROWS = [
  [
    ['o1', 1, 'Escape', 'esc'],
    ...'1234567890'.split('').map((c) => ['k1', 1, `Digit${c}`, c]),
    ['k1', 1, 'Minus', '-'],
    ['k1', 1, 'Equal', '='],
    ['g2', 2, 'Backspace', '←'],
  ],
  [
    ['g15', 1.5, 'Tab', 'tab'],
    ...'QWERTYUIOP'.split('').map((c) => ['k1', 1, `Key${c}`, c]),
    ['k1', 1, 'BracketLeft', '['],
    ['k1', 1, 'BracketRight', ']'],
    ['g15', 1.5, 'Backslash', '\\'],
  ],
  [
    ['g175', 1.75, 'CapsLock', 'caps'],
    ...'ASDFGHJKL'.split('').map((c) => ['k1', 1, `Key${c}`, c]),
    ['k1', 1, 'Semicolon', ';'],
    ['k1', 1, 'Quote', 'ʻ'],
    ['o225', 2.25, 'Enter', 'enter'],
  ],
  [
    ['g225', 2.25, 'ShiftLeft', 'shift'],
    ...'ZXCVBNM'.split('').map((c) => ['k1', 1, `Key${c}`, c]),
    ['k1', 1, 'Comma', ','],
    ['k1', 1, 'Period', '.'],
    ['k1', 1, 'Slash', '/'],
    ['g275', 2.75, 'ShiftRight', 'shift'],
  ],
  [
    ['g125', 1.25, 'ControlLeft', 'ctrl'],
    ['g125', 1.25, 'MetaLeft', ''],
    ['g125', 1.25, 'AltLeft', 'alt'],
    ['k625', 6.25, 'Space', ''],
    ['g125', 1.25, 'AltRight', 'alt'],
    ['g125', 1.25, 'MetaRight', 'fn'],
    ['g125', 1.25, 'ContextMenu', ''],
    ['g125', 1.25, 'ControlRight', 'ctrl'],
  ],
];
const vec = (a, b) => [a[0] - b[0], a[1] - b[1]];
const K = ANCHOR.kod;
const KX = vec(K.x, K[0]);
const KY = vec(K.y, K[0]);
const KZ = vec(K.z, K[0]);
const KB = vec(K.keyz, K[0]);
// tugmacha ustining markazi (rasm markaziga nisbatan)
const KT = [K.top[0] - K.keyz[0] + K[0][0] - 750, K.top[1] - K.keyz[1] + K[0][1] - 500];
const KEYS = ROWS.flatMap((row, r) => {
  let x = 0;
  return row.map(([img, w, code, label]) => {
    const u = (x + w / 2 - 7.5) * U;
    const v = (2 - r) * U;
    x += w;
    const n = r * 17 + x * 3.1;
    return {
      img,
      w,
      code,
      label,
      x: KB[0] + KX[0] * u + KY[0] * v,
      y: KB[1] + KX[1] * u + KY[1] * v,
      ink: img[0] === 'k' ? '#2a3342' : img[0] === 'o' ? '#fff3e4' : '#d9d4c8',
      delay: hash(n) * 0.52 + (1 - (x / 15) * 0.5) * 0.1,
      spin: (hash(n + 5) - 0.5) * 1.6,
      drift: (hash(n + 9) - 0.5) * 260,
      down: 0,
    };
  });
});

export class Buyumlar {
  constructor(canvas, { reduced = false, coarse = false } = {}) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.reduced = reduced;
    this.coarse = coarse;
    this.now = 0;
    this.scenes = [];
    this.sheets = {};
    this.pointer = { x: 0.5, y: 0.5, on: 0, target: 0 };
    this.lean = { x: 0, y: 0 };
    this.swing = { a: 0, v: 0 };
    this.lamp = 0;
    this.write = 0; // klaviaturada yozilyapti: buyum pastga suriladi, soʻz ochiq koʻrinadi
    this.lampOff = false;
    this.end = null; // kabel ulanadigan joy (telefon)
    this.lap = 0; // 1 — telefon oʻrnida noutbuk turibdi
    this.plug = 0.18;
    this.quality = 1;
    this.pressed = new Map();
  }

  // Navbat bilan yuklanadi: foydalanuvchi yetib borguncha tayyor boʻladi.
  async load() {
    this.kabel = await load(`${DIR}kabel.webp`);
    for (const n of ['rom', 'mis', 'tok', 'kod', 'ai', 'vilka']) this.sheets[n] = await load(`${DIR}${n}.webp`);
  }

  resize(w, h, dpr) {
    this.W = w;
    this.H = h;
    this.wide = w / h > 1;
    const k = Math.min(dpr, 2, 2560 / w) * this.quality;
    this.k = k;
    const cw = Math.round(w * k);
    const ch = Math.round(h * k);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
      this.draw();
    }
  }

  /** Buyumning sahnadagi oʻrni va kattaligi (piksel, sahna tepasidan). */
  spot(key) {
    const { W, H, wide } = this;
    const S = wide
      ? {
          rom: [0.5, 0.47, Math.min(H * 0.8, W * 0.52) / 1160],
          tok: [0.5, 0, Math.min(H * 0.92, W * 0.74) / 1240],
          kod: [0.5, 0.46, Math.min(W * 0.66, H * 1.06) / 1430],
          ai: [0.5, 0.52, Math.min(H * 0.86, W * 0.56) / 1130],
        }
      : {
          rom: [0.5, 0.36, Math.min(H * 0.56, W * 1.22) / 1160],
          tok: [0.5, 0, Math.min(H * 0.64, W * 1.5) / 1240],
          kod: [0.5, 0.35, Math.min(W * 1.0, H * 0.8) / 1430],
          ai: [0.5, 0.42, Math.min(H * 0.6, W * 1.12) / 1130],
        };
    const [x, y, s] = S[key];
    // Lampochka kabelga osilgan: kabel uchi — tepadagi nuqta
    const top = key === 'tok' ? H * (wide ? 0.115 : 0.1) + (1240 / 2 - ANCHOR.tok.kabel[1]) * s : y * H;
    // Telefon yonboshlagan: joy past, shuning uchun buyum matnning yonida turadi
    const low = wide && H < 520 ? (key === 'rom' || key === 'kod' ? -0.17 : 0.17) : 0;
    return { x: (x + low) * W, y: top, s };
  }

  // ---------- Kabel yoʻli ----------
  path() {
    const { W, H, wide, now } = this;
    this.thick = wide ? clamp(W * 0.0098, 10, 17) : 9;
    this.plug = (this.thick * 1.75) / 126;
    const pts = [];
    const add = (sc, list) => {
      sc.from = Math.max(0, pts.length - 1);
      // Past ekranda buyum chetga suriladi — kabel ham u bilan birga egiladi
      const push = this.spot(sc.key).x / W - 0.5;
      list.forEach(([x, y, calm], i) => {
        const w = this.reduced ? 0 : 1;
        const n = pts.length;
        const edge = i === list.length - 1 || calm ? 0 : 1;
        pts.push([
          (x + push * Math.max(0, 1 - Math.abs(2 * x - 1) ** 2)) * W +
            Math.sin(now * 0.7 + n * 1.7) * 7 * w * edge +
            this.lean.x * 10 * edge,
          sc.top + y * H + Math.cos(now * 0.6 + n * 2.3) * 6 * w * edge,
        ]);
      });
      sc.to = pts.length - 1;
    };
    // Oʻralgan kabel: bir tekis halqalar (3-qiymat — alohida tebranmasin)
    const coil = (cx, cy, r, turns, px, py, from = -Math.PI / 2) => {
      const o = [];
      const n = turns * 8;
      for (let i = 0; i <= n; i++) {
        const a = from + (i / 8) * Math.PI * 2;
        o.push([cx + r * Math.cos(a) + (i / 8) * px, cy + ((r * W) / H) * 1.05 * Math.sin(a) + (i / 8) * py, 1]);
      }
      return o;
    };
    // Har boʻlimda kabel matn turmagan tomondan chiqib ketadi
    // prettier-ignore
    const P = wide
      ? {
          rom: [[0.78, -1.15], [0.8, -0.55], [0.79, -0.06], [0.77, 0.1], [0.68, 0.24], [0.52, 0.36], [0.41, 0.5], [0.47, 0.66], [0.56, 0.76], [0.45, 0.88], [0.31, 0.93], [0.19, 0.985]],
          tok: [[0.17, 0.035], [0.235, 0.082], [0.37, 0.108], [0.5, 0.115], [0.64, 0.1], [0.79, 0.07], [0.9, 0.14], [0.925, 0.36], [0.86, 0.6], [0.87, 0.84], [0.84, 1]],
          kod: [[0.8, 0.09], ...coil(0.79, 0.17, 0.021, 4, -0.0125, 0.012), [0.58, 0.36], [0.48, 0.5], [0.36, 0.66], [0.26, 0.76], [0.2, 0.9], [0.22, 1]],
          ai: [[0.24, 0.14], [0.31, 0.3], [0.42, 0.52], [0.52, 0.62], [0.66, 0.7], [0.78, 0.79], [0.87, 0.89], [0.93, 1]],
        }
      : {
          rom: [[0.9, -1.15], [0.91, -0.55], [0.9, -0.06], [0.9, 0.05], [0.74, 0.14], [0.5, 0.25], [0.3, 0.38], [0.46, 0.5], [0.78, 0.56], [0.95, 0.66], [0.972, 0.8], [0.972, 1]],
          tok: [[0.93, 0.05], [0.72, 0.09], [0.5, 0.1], [0.28, 0.09], [0.07, 0.13], [0.03, 0.3], [0.03, 0.6], [0.03, 1]],
          kod: [[0.07, 0.05], ...coil(0.2, 0.115, 0.05, 3, 0.032, 0.006), [0.52, 0.22], [0.66, 0.36], [0.84, 0.5], [0.965, 0.6], [0.972, 0.8], [0.972, 1]],
          ai: [[0.9, 0.09], [0.74, 0.22], [0.5, 0.42], [0.3, 0.55], [0.46, 0.63], [0.8, 0.645], [0.965, 0.72], [0.972, 0.86], [0.972, 1]],
        };
    this.scenes.forEach((sc) => add(sc, P[sc.key]));
    if (this.end) {
      const e = this.end;
      const sc = { key: 'end', top: 0, p: e.p };
      sc.from = pts.length;
      const last = pts[pts.length - 1];
      const y0 = Math.max(e.top, last[1] + 1);
      const side = wide ? W * 0.978 : W * 0.972;
      const drop = this.plug * 363;
      // Telefon: kabel pastdan ulanadi. Noutbuk: orqasidan kirib ketadi.
      const phone = [
        [mix(last[0], side, 0.8), y0 + H * 0.08],
        [side, y0 + H * 0.24],
        [side, mix(y0 + H * 0.24, e.y - 80, 0.6)],
        [side - 2, e.y - 70],
        [mix(side, e.x, 0.16), e.y + drop * 0.9],
        [mix(side, e.x, 0.7), e.y + drop + (wide ? 62 : 52)],
        [e.x + 4, e.y + drop + 34],
        [e.x, e.y + drop],
      ];
      const lid = [
        phone[0],
        phone[1],
        [side, mix(y0 + H * 0.24, e.y - e.h, 0.5)],
        [side, e.y - e.h * 1.05],
        [side - 4, e.y - e.h * 0.72],
        [mix(side, e.x, 0.3), e.y - e.h * 0.5],
        [mix(side, e.x, 0.7), e.y - e.h * 0.42],
        [e.x, e.y - e.h * 0.4],
      ];
      phone.forEach((q, i) => pts.push([mix(q[0], lid[i][0], this.lap), mix(q[1], lid[i][1], this.lap)]));
      sc.to = pts.length - 1;
      this.tail = sc;
    } else this.tail = null;
    return pts;
  }

  stroke() {
    const { g, W, H, kabel } = this;
    const pts = this.path();
    if (!kabel || pts.length < 4) return;
    const all = this.tail ? [...this.scenes, this.tail] : this.scenes;
    // Kabel uchi: skroll qayergacha yetgan boʻlsa
    let tip = 0;
    all.forEach((sc) => {
      const r = sc.key === 'end' ? sc.p : ss(0.12, 1.32, sc.s);
      if (r > 0) tip = Math.max(tip, sc.from + (sc.to - sc.from) * (this.reduced ? 1 : r));
    });
    if (tip <= 0) return;
    const w = this.thick;
    const dist = (p, q) => Math.max(0.5, Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1])));
    // Markazga tortilgan Catmull–Rom: nuqtalar orasi har xil boʻlsa ham ilmoq hosil boʻlmaydi
    const at = (t) => {
      const i = Math.min(pts.length - 2, Math.floor(t));
      const f = t - i;
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p0 = pts[i - 1] || [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
      const p3 = pts[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
      const a = dist(p0, p1);
      const b = dist(p1, p2);
      const c = dist(p2, p3);
      const q = (k) => {
        const m1 = p2[k] - p1[k] + b * ((p1[k] - p0[k]) / a - (p2[k] - p0[k]) / (a + b));
        const m2 = p2[k] - p1[k] + b * ((p3[k] - p2[k]) / c - (p3[k] - p1[k]) / (b + c));
        return (2 * (p1[k] - p2[k]) + m1 + m2) * f ** 3 + (-3 * (p1[k] - p2[k]) - 2 * m1 - m2) * f * f + m1 * f + p1[k];
      };
      return [q(0), q(1)];
    };
    // 1) koʻrinadigan nuqtalarni teng qadam bilan yigʻish
    const run = [];
    const step = 2.2;
    let prev = at(0);
    let left = 0;
    for (let i = 0; i < Math.min(pts.length - 1, Math.ceil(tip)); i++) {
      const lo = Math.min(pts[Math.max(0, i - 1)][1], pts[i][1], pts[i + 1][1], pts[Math.min(pts.length - 1, i + 2)][1]);
      const hi = Math.max(pts[Math.max(0, i - 1)][1], pts[i][1], pts[i + 1][1], pts[Math.min(pts.length - 1, i + 2)][1]);
      if (hi < -60 || lo > H + 60) {
        prev = at(Math.min(tip, i + 1));
        run.push(null);
        continue;
      }
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      const n = Math.max(6, Math.ceil(len / 9));
      const top = Math.min(1, tip - i);
      for (let k = 1; k <= n; k++) {
        const p = at(i + (k / n) * top);
        let d = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        while (left + d >= step) {
          const f = (step - left) / d;
          prev = [mix(prev[0], p[0], f), mix(prev[1], p[1], f)];
          d = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
          left = 0;
          run.push(prev);
        }
        left += d;
        prev = p;
      }
    }
    // 2) yorugʻ fondagi soya
    this.scenes.forEach((sc) => {
      if (!sc.light || sc.bottom < 0 || sc.atop > H) return;
      g.save();
      g.beginPath();
      g.rect(0, sc.atop, W, sc.bottom - sc.atop);
      g.clip();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [dx, dy, lw, a] of [
        [9, 15, 2.1, 0.05],
        [7, 11, 1.4, 0.07],
        [5, 8, 0.9, 0.08],
      ]) {
        g.beginPath();
        let pen = false;
        for (let i = 0; i < run.length; i += 3) {
          const p = run[i];
          if (!p) {
            pen = false;
            continue;
          }
          if (pen) g.lineTo(p[0] + dx, p[1] + dy);
          else g.moveTo(p[0] + dx, p[1] + dy);
          pen = true;
        }
        g.lineWidth = w * lw;
        g.strokeStyle = `rgba(66,44,20,${a})`;
        g.stroke();
      }
      g.restore();
    });
    // 3) kabelning oʻzi: har boʻlakka yoʻnalishiga mos soyalangan kesim
    const { k } = this;
    const L = kabel.width;
    for (let i = 1; i < run.length; i++) {
      const p = run[i];
      const o = run[i - 1];
      if (!p || !o) continue;
      const dx = p[0] - o[0];
      const dy = p[1] - o[1];
      const d = Math.hypot(dx, dy);
      if (d > 8 || d < 0.01) continue;
      const c = dx / d;
      const s = dy / d;
      // Halqada θ burchakdagi urinma (−sinθ, −cosθ) — ekranda y pastga
      const th = Math.atan2(-c, -s);
      const u = (((th / (Math.PI * 2)) % 1) + 1) % 1;
      g.setTransform(c * k, s * k, -s * k, c * k, p[0] * k, p[1] * k);
      g.drawImage(kabel, Math.min(L - 2, Math.floor(u * L)), 0, 1, kabel.height, -step - 0.9, -w / 2, step + 1.8, w);
    }
    g.setTransform(k, 0, 0, k, 0, 0);
    // 4) uchi: vilka yoki yalangʻoch mis tola va uchqun
    const e = run[run.length - 1];
    const f = run[run.length - 5];
    if (!e || !f || e[1] < -80 || e[1] > H + 80) return;
    const an = Math.atan2(e[1] - f[1], e[0] - f[0]);
    if (this.tail && this.tail.p > 0.02 && this.sheets.vilka) {
      const v = this.sheets.vilka;
      const z = this.plug;
      g.save();
      g.translate(e[0], e[1]);
      g.rotate(an - Math.PI / 2);
      g.drawImage(v, (-v.width / 2) * z, -32 * z, v.width * z, v.height * z);
      g.restore();
      return;
    }
    if (tip >= pts.length - 1.02) return;
    g.save();
    g.translate(e[0], e[1]);
    g.rotate(an);
    g.lineCap = 'round';
    [-0.2, 0, 0.2].forEach((q) => {
      g.strokeStyle = q ? '#c9783f' : '#f0b07a';
      g.lineWidth = w * 0.16;
      g.beginPath();
      g.moveTo(-2, q * w);
      g.lineTo(w * 1.1, q * w * 1.7);
      g.stroke();
    });
    const pulse = 0.75 + 0.25 * Math.sin(this.now * 23) * Math.sin(this.now * 7.1);
    const r = w * 5.2 * pulse;
    const gl = g.createRadialGradient(w, 0, 0, w, 0, r);
    gl.addColorStop(0, 'rgba(255,240,210,0.95)');
    gl.addColorStop(0.12, 'rgba(255,196,110,0.6)');
    gl.addColorStop(0.45, 'rgba(255,150,60,0.16)');
    gl.addColorStop(1, 'rgba(255,140,50,0)');
    g.fillStyle = gl;
    g.fillRect(w - r, -r, r * 2, r * 2);
    g.restore();
  }

  // Qurilma ustiga tushgan qism oʻchiriladi: kabel uning ichiga yoki orqasiga kirgandek koʻrinadi
  hide() {
    const e = this.end;
    if (!e) return;
    const { g } = this;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    g.roundRect(e.x - e.w / 2, e.y - e.h, e.w, e.h, mix(e.w * 0.17, 12, this.lap));
    if (this.lap > 0.02) g.rect(e.x - e.w * 0.58, e.y - 2, e.w * 1.16 * this.lap, 18);
    g.fill();
    g.restore();
  }

  // ---------- Vaqt ----------
  step(dt) {
    if (!this.reduced) this.now += dt;
    const clock = performance.now();
    if (this.end) this.lap += ((this.end.lap ? 1 : 0) - this.lap) * (1 - Math.exp(-dt * 5));
    const p = this.pointer;
    p.on += (p.target - p.on) * (1 - Math.exp(-dt * 7));
    this.lean.x += ((p.x - 0.5) * 2 * p.target - this.lean.x) * (1 - Math.exp(-dt * 3.2));
    this.lean.y += ((p.y - 0.5) * 2 * p.target - this.lean.y) * (1 - Math.exp(-dt * 3.2));
    // Lampochka: osilgan mayatnik
    const s = this.swing;
    s.v += (-s.a * 9 - s.v * 1.1) * dt;
    s.a += s.v * dt;
    const tok = this.scenes.find((x) => x.key === 'tok');
    const want = tok && !this.lampOff && this.assembly(tok) >= 0.985 ? 1 : 0;
    if (want && !this.lampAt) this.lampAt = this.now;
    if (!want) this.lampAt = 0;
    const age = this.now - this.lampAt;
    const goal = want ? (this.reduced ? 1 : age < 0.07 ? 0.8 : age < 0.17 ? 0.1 : age < 0.25 ? 0.7 : age < 0.33 ? 0.2 : 1) : 0;
    this.lamp += (goal - this.lamp) * (1 - Math.exp(-dt * (want ? 24 : 12)));
    this.write += ((this.typing && this.wide ? 1 : 0) - this.write) * (1 - Math.exp(-dt * 6));
    KEYS.forEach((q) => {
      const until = this.pressed.get(q.code) || 0;
      const h = until > clock || this.hover === q ? 1 : 0;
      q.down += (h - q.down) * (1 - Math.exp(-dt * (h ? 40 : 16)));
    });
  }
  press(code) {
    this.pressed.set(code, performance.now() + 130);
  }
  kick(v) {
    this.swing.v += v;
  }
  /** Yigʻilish darajasi: boʻlim ekranga kirayotganda boshlanadi. */
  assembly(sc) {
    return this.reduced ? 1 : clamp((sc.s - 0.42) / (sc.key === 'kod' ? 1.0 : 1.12));
  }

  // ---------- Chizish ----------
  part(sheet, name, x, y, s, { rot = 0, a = 1 } = {}) {
    const img = this.sheets[sheet];
    const P = PARTS[sheet]?.[name];
    if (!img || !P || a <= 0.003) return;
    const { g } = this;
    const [sx, sy, w, h, dx, dy] = P;
    g.globalAlpha = a;
    if (rot) {
      g.save();
      g.translate(x + (dx + w / 2) * s, y + (dy + h / 2) * s);
      g.rotate(rot);
      g.drawImage(img, sx, sy, w, h, (-w / 2) * s, (-h / 2) * s, w * s, h * s);
      g.restore();
    } else g.drawImage(img, sx, sy, w, h, x + dx * s, y + dy * s, w * s, h * s);
    g.globalAlpha = 1;
  }
  shadow(x, y, rx, ry, a) {
    if (a <= 0.003) return;
    const { g } = this;
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    f.addColorStop(0, `rgba(58,38,18,${0.34 * a})`);
    f.addColorStop(0.5, `rgba(58,38,18,${0.16 * a})`);
    f.addColorStop(1, 'rgba(58,38,18,0)');
    g.fillStyle = f;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
  }
  halo(x, y, r, a, c = '255,176,92') {
    if (a <= 0.003) return;
    const { g } = this;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, `rgba(${c},${0.55 * a})`);
    f.addColorStop(0.25, `rgba(${c},${0.24 * a})`);
    f.addColorStop(0.6, `rgba(${c},${0.06 * a})`);
    f.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Havoda uchib yurgan mis qirindi, vint va gaykalar
  bits(sc, near) {
    const img = this.sheets.mis;
    if (!img) return;
    const { g, W, H, now, wide } = this;
    const n = wide ? 22 : 12;
    for (let i = 0; i < n; i++) {
      const q = i * 7.3 + sc.i * 131;
      const depth = hash(q + 1);
      const front = depth > 0.72;
      if (front !== near) continue;
      const size = (wide ? clamp(H / 900, 0.5, 1.15) : 0.62) * (front ? 74 + 60 * hash(q + 2) : 26 + 46 * depth);
      const x = hash(q + 3) * W + Math.sin(now * 0.3 + q) * 14 - this.lean.x * 40 * depth;
      const y = sc.top + ((hash(q + 4) * 1.5 - 0.1 - (sc.s - 1) * (0.16 + depth * 0.5)) % 1.5) * H + Math.cos(now * 0.4 + q) * 12;
      if (y < sc.atop + size * 0.5 || y > sc.bottom - size * 0.5 || y < -size || y > H + size) continue;
      // Matn turgan burchakka kirmaydi
      const inCopy = wide ? (sc.side > 0 ? x > W * 0.62 : x < W * 0.38) && y > sc.top + H * 0.76 : y > sc.top + H * 0.66;
      if (inCopy) continue;
      const row = Math.floor(hash(q + 5) * 9);
      const f = (((now * (0.35 + hash(q + 6) * 0.8) + sc.s * 5 * (hash(q + 7) - 0.5)) * 2 + hash(q + 8) * 12) % 12) + 12;
      const a = Math.floor(f) % 12;
      g.save();
      g.translate(x, y);
      g.rotate(now * 0.22 * (hash(q + 9) - 0.5) + q);
      g.globalAlpha = ss(0.1, 0.6, sc.s) * (front ? 0.96 : 0.62 + 0.38 * depth);
      g.drawImage(img, a * 128, row * 128, 128, 128, -size / 2, -size / 2, size, size);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  draw() {
    const { g, k, W, H } = this;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    const seen = this.scenes.filter((sc) => sc.bottom > -40 && sc.atop < H + 40);
    if (!seen.length && !this.end) return;
    seen.forEach((sc) => this.bits(sc, false));
    seen.forEach((sc) => {
      if (sc.key !== 'tok' || this.lamp < 0.01) return;
      g.save();
      g.beginPath();
      g.rect(0, sc.atop, W, sc.bottom - sc.atop);
      g.clip();
      this.halo(...this.lampSpot(sc), Math.max(W, H) * 0.62, this.lamp);
      g.restore();
    });
    this.stroke();
    this.hide();
    seen.forEach((sc) => {
      const p = this.spot(sc.key);
      const bob = this.reduced ? 0 : Math.sin(this.now * 0.9 + sc.i) * H * 0.006;
      g.save();
      // Telefonda matn butun enni egallaydi: buyum oldingi boʻlimning matni ustiga chiqmasin
      if (!this.wide && sc.i) {
        g.beginPath();
        g.rect(0, sc.atop, W, H * 3);
        g.clip();
      }
      this[sc.key](sc, p.x - this.lean.x * 8, sc.top + p.y + (sc.key === 'tok' ? 0 : bob), p.s);
      g.restore();
    });
    seen.forEach((sc) => this.bits(sc, true));
  }

  rom(sc, x, y, s) {
    const A = this.assembly(sc);
    const { g } = this;
    this.shadow(x + 14 * s, y + 620 * s, 470 * s, 54 * s, ss(0.5, 1, A));
    const whole = ss(0.965, 1, A);
    if (whole < 1) {
      ROM.forEach(([n, dx, dy, r, d]) => {
        const t = out(clamp((A - d * 0.62) / 0.42));
        const u = 1 - t;
        const l = (this.lean.x * 16 * u * (dx > 0 ? 1 : -1)) / s;
        this.part('rom', n, x + (dx * 1.15 * u + l) * s, y + dy * 1.1 * u * s, s, {
          rot: r * u,
          a: ss(0, 0.25, clamp((A - d * 0.62) / 0.42 + 0.12)),
        });
      });
    }
    if (whole > 0) {
      this.part('rom', 'shisha', x, y, s, { a: whole });
      this.part('rom', 'yaxlit', x, y, s, { a: whole });
    }
    g.globalAlpha = 1;
  }

  lampSpot(sc) {
    const p = this.spot('tok');
    const top = [p.x, sc.top + p.y - (1240 / 2 - ANCHOR.tok.kabel[1]) * p.s];
    const r = (ANCHOR.tok.tola[1] - ANCHOR.tok.kabel[1]) * p.s;
    return [top[0] - Math.sin(this.swing.a) * r, top[1] + Math.cos(this.swing.a) * r];
  }
  tok(sc, x, y, s) {
    const A = this.assembly(sc);
    const { g, now, lamp } = this;
    const px = this.spot('tok').x;
    const py = y - (1240 / 2 - ANCHOR.tok.kabel[1]) * s;
    const sway = this.reduced ? 0 : Math.sin(now * 0.8) * 0.012;
    g.translate(px, py);
    g.rotate(this.swing.a + sway);
    g.translate(-px, -py);
    x = px;
    const drop = back(clamp(A / 0.42));
    const H = this.H;
    const Py = y - (1 - drop) * H * 0.55;
    // Kolba pastdan koʻtarilib, patronga buraladi
    const up = (d) => (1 - out(clamp((A - d) / (0.9 - d)))) * H * 0.95;
    const turn = Math.sin(clamp((A - 0.8) / 0.16) * Math.PI * 4) * 4 * (1 - clamp((A - 0.8) / 0.16)) * s;
    const a1 = up(0.2);
    const a2 = up(0.3);
    const a3 = up(0.42);
    const tilt = (d) => a3 * 0.00016 * d;
    this.part('tok', 'ich', x + turn, y + a2, s, { rot: tilt(-1) });
    if (lamp > 0.01) this.part('tok', 'ich1', x + turn, y + a2, s, { a: lamp });
    this.part('tok', 'tola0', x + turn, y + a2, s, { rot: tilt(-1), a: 1 - lamp });
    if (lamp > 0.01) {
      const [fx, fy] = [x, y + (ANCHOR.tok.tola[1] - 620) * s];
      this.halo(fx, fy, 330 * s, lamp * 1.3, '255,150,58');
      this.part('tok', 'tola1', x, y + a2, s, { a: lamp });
      this.halo(fx, fy, 190 * s, lamp * 0.9, '255,206,140');
    }
    this.part('tok', 'sokol', x + turn, y + a1, s, { rot: tilt(1) });
    if (lamp > 0.01) this.part('tok', 'sokol1', x + turn, y + a1, s, { a: lamp });
    this.part('tok', 'kolba', x + turn, y + a3, s, { rot: tilt(-0.6) });
    this.part('tok', 'patron', x, Py, s);
    if (lamp > 0.01) this.part('tok', 'patron1', x, Py, s, { a: lamp });
    if (lamp > 0.01) this.halo(x, y + (ANCHOR.tok.tola[1] - 620) * s, 520 * s, lamp * 0.42);
  }

  kod(sc, x, y, s) {
    y += this.write * this.H * 0.1;
    const A = this.assembly(sc);
    const { g } = this;
    const rise = (1 - out(clamp(A / 0.34))) * this.H * 0.5;
    this.shadow(x, y + 330 * s, 760 * s, 150 * s, ss(0.1, 0.4, A));
    this.part('kod', 'asos', x, y + rise, s, { a: ss(0, 0.12, A) });
    // Harflar tugmaga bosilgan: matn klaviatura tekisligida yotadi
    const ax = [KX[0] * U, KX[1] * U];
    const ay = [-KY[0] * U, -KY[1] * U];
    this.keysAt = { x, y: y + rise, s, on: A > 0.95 };
    for (const q of KEYS) {
      const t = clamp((A - 0.2 - q.delay * 0.62) / 0.34);
      if (t <= 0) continue;
      const land = t < 0.82 ? (t / 0.82) ** 2 : 1 - Math.sin(((t - 0.82) / 0.18) * Math.PI) * 0.028;
      const u = 1 - land;
      const kx = x + (q.x + q.drift * u) * s;
      const ky = y + rise + (q.y - KZ[1] * 0.045 * q.down) * s - u * this.H * 0.95;
      const rot = q.spin * u;
      this.part('kod', q.img, kx, ky, s, { rot, a: ss(0, 0.1, t) });
      if (q.label && t > 0.05) {
        const small = q.label.length > 1;
        const z = s / 100;
        const cx = kx + KT[0] * s;
        const cy = ky + KT[1] * s;
        g.save();
        if (rot) {
          g.translate(kx, ky);
          g.rotate(rot);
          g.translate(-kx, -ky);
        }
        g.transform(ax[0] * z, ax[1] * z, ay[0] * z, ay[1] * z, cx, cy);
        g.font = `600 ${small ? 21 : 31}px 'Onest Variable', 'Onest', system-ui, sans-serif`;
        g.textAlign = small && q.w > 1 ? 'left' : 'center';
        g.textBaseline = 'middle';
        g.globalAlpha = 0.86;
        g.fillStyle = q.ink;
        g.fillText(q.label, small && q.w > 1 ? -q.w * 50 + 26 : 0, 1);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }

  ai(sc, x, y, s) {
    const A = this.assembly(sc);
    const { now, H } = this;
    const lift = vec(ANCHOR.ai.z, ANCHOR.ai[0])[1];
    const heat = ss(0.9, 1, A) * (0.78 + 0.22 * Math.sin(now * 2.2));
    this.halo(x, y + 40 * s, 900 * s, heat * 0.55, '255,140,60');
    AI.forEach(([n, h, d], i) => {
      const t = clamp((A - d * 0.3) / 0.36);
      const come = 1 - out(t);
      // avval tik ustun boʻlib turadi, keyin birin-ketin joyiga tushadi
      const fall = 1 - back(clamp((A - 0.46 - i * 0.12) / 0.26));
      const yy = y + (lift * h * Math.max(-0.02, fall) + lift * 0.02) * s - come * H * 0.8 * (i ? 1 : -0.7);
      if (n === 'qopqoq' && heat > 0.01) this.halo(x, y + (lift * 0.35 + 60) * s, 420 * s, heat * 1.5, '255,170,84');
      this.part('ai', n, x - this.lean.x * 6 * h * fall, yy, s, { rot: come * (i % 2 ? 0.12 : -0.1), a: ss(0, 0.2, t) });
    });
  }

  // ---------- Bosish va sichqoncha ----------
  keyAt(px, py) {
    const q = this.keysAt;
    if (!q?.on) return null;
    let best = null;
    let min = 1e9;
    for (const key of KEYS) {
      const dx = (px - (q.x + (key.x + KT[0]) * q.s)) / q.s;
      const dy = (py - (q.y + (key.y + KT[1]) * q.s)) / q.s;
      // ekrandan klaviatura tekisligiga
      const det = KX[0] * KY[1] - KX[1] * KY[0];
      const u = (dx * KY[1] - dy * KY[0]) / det / U;
      const v = (KX[0] * dy - KX[1] * dx) / det / U;
      if (Math.abs(u) > key.w / 2 || Math.abs(v) > 0.5) continue;
      const d = u * u + v * v;
      if (d < min) {
        min = d;
        best = key;
      }
    }
    return best;
  }
  overLamp(px, py) {
    const sc = this.scenes.find((q) => q.key === 'tok');
    if (!sc || sc.bottom < 0 || sc.atop > this.H || this.assembly(sc) < 0.95) return false;
    const [x, y] = this.lampSpot(sc);
    const r = 210 * this.spot('tok').s;
    return Math.hypot(px - x, py - y) < r * 1.25;
  }
}
