import { SHOTS } from './shots';

// ============================================================================
// Devor: oldindan suratga olingan kadrlarni bitta canvasda birlashtiradi.
// Video karta shart emas — hammasi drawImage: chiroqsiz surat ustiga chiroqli
// suratning kerakli boʻlaklari qoʻyiladi. Shuning uchun har qanday kompyuterda ishlaydi.
//   q = -1 … 0   bosh ekran: gʻisht devor, derazalar, yonadigan ism
//   contact      aloqa boʻlimi: yozilgan gap devorda yorugʻ harflar boʻlib yonadi
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const FONT = "'Onest Variable', 'Onest', system-ui, sans-serif";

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
function sheet(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}
/** Suratdan boʻlak kesadi, [chap, tepa, oʻng, past] chetlarini yumshoq eritadi (piksel). */
function cut(img, x, y, w, h, soft) {
  const c = sheet(w, h);
  const g = c.getContext('2d');
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const [l, t, r, b] = soft;
  const fade = (x0, y0, x1, y1, a, z) => {
    const f = g.createLinearGradient(x0, y0, x1, y1);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(a, 'rgba(0,0,0,1)');
    f.addColorStop(1 - z, 'rgba(0,0,0,1)');
    f.addColorStop(1, z ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    if (!a) f.addColorStop(0, 'rgba(0,0,0,1)');
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
  };
  if (l || r) fade(0, 0, w, 0, l / w, r / w);
  if (t || b) fade(0, 0, 0, h, t / h, b / h);
  return c;
}

export class Sahna {
  constructor(canvas, { reduced = false, coarse = false } = {}) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d', { alpha: true });
    this.reduced = reduced;
    this.coarse = coarse;
    this.q = -1;
    this.contact = false;
    this.now = 0;
    this.power = false;
    this.text = '';
    this.idle = ['SALOM'];
    this.pointer = { x: 0.5, y: 0.5, on: 0, target: 0 };
    this.lean = { x: 0, y: 0 };
    this.quality = 1;
    this.frame = null; // bosh ekran suratining sahifadagi oʻrni (CSS bilan bir xil)
    this.W = 1;
    this.H = 1;
    this.dirty = 30;
  }

  // ---------- Suratlar ----------
  async use(kind) {
    if (this.kind === kind) return;
    this.kind = kind;
    const S = SHOTS[kind];
    this.S = S;
    this.hero = null;
    this.wall = null;
    this.asked = false;
    const at = (n) => load(`${S.dir}${n}.webp`);
    this.at = at;
    const N = S.hero.cells.length;
    this.win = Array.from({ length: N }, (_, i) => ({ l: this.reduced ? 1 : 0, o: this.reduced ? 1 : 0, want: null, wait: 0, i }));
    this.sign = this.reduced ? 1 : 0;
    this.signAt = -1e9;

    const [off, on] = await Promise.all([at('hero-off'), at('hero-on')]);
    if (this.kind !== kind) return;
    const h = S.hero;
    const [y0, y1] = h.strip;
    const sign = cut(on, 0, 0, h.w, y0 + 24, [0, 0, 0, 48]);
    const crop = (img, sy, c) => {
      const soft = 26;
      const a = c.x0 > 0 ? soft : 0;
      const b = c.x1 < h.w ? soft : 0;
      const top = c.y0 - y0;
      return cut(img, c.x0 - a / 2, sy + top - 0, c.x1 - c.x0 + (a + b) / 2, c.y1 - c.y0, [a, 20, b, 20]);
    };
    const place = h.cells.map((c) => [c.x0 - (c.x0 > 0 ? 13 : 0), c.y0]);
    const open = h.cells.map((c) => crop(on, y0, c));
    this.hero = { off, sign, place, frames: h.cells.map(() => []), open };
    on.close?.();
    this.dirty = 30;
    if (this.power) this.setPower(true);

    // Ochilish kadrlari: oynalar yonib boʻlguncha yetib keladi, kelmasa — silliq almashadi.
    const strips = await Promise.all(Array.from({ length: h.frames }, (_, k) => at(`hero-${k}`)));
    if (this.kind !== kind) return;
    this.hero.frames = h.cells.map((c) => strips.map((s) => crop(s, 0, c)));
    strips.forEach((s) => s.close?.());
    this.hero.ready = true;
    this.dirty = 30;
    this.need();
  }

  // Aloqa boʻlimining devori keyin, oldindan yuklanadi.
  async need() {
    if (this.asked || !this.hero) return;
    this.asked = true;
    const { kind } = this;
    const [off, on] = await Promise.all([load('/sahna/devor-0.webp'), load('/sahna/devor-1.webp')]);
    if (this.kind !== kind) return;
    this.wall = [off, on];
    this.dirty = 30;
  }

  resize(w, h, dpr) {
    this.W = w;
    this.H = h;
    const k = Math.min(dpr, 2, 2720 / w) * this.quality;
    this.k = k;
    const cw = Math.max(1, Math.round(w * k));
    const ch = Math.max(1, Math.round(h * k));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
      // Oʻlcham almashsa canvas tozalanadi — miltillamasin deb darhol qayta chizamiz
      this.draw();
    }
    this.sheet = null;
    this.dirty = 30;
  }

  // ---------- Kalit ----------
  setPower(on) {
    this.power = on;
    this.dirty = 400;
    if (!this.win) return;
    if (this.reduced) {
      this.sign = on ? 1 : 0;
      this.win.forEach((w) => Object.assign(w, { l: on ? 1 : 0, o: on ? 1 : 0, want: null }));
      return;
    }
    this.signAt = this.now;
    const order = this.S.hero.order;
    this.win.forEach((w) => {
      w.want = on;
      w.wait = (on ? 0.75 : 0) + order.indexOf(w.i) * (on ? 0.24 : 0.11);
      w.at = 0;
    });
  }

  stepHero(dt) {
    // Ism: haqiqiy LED kabi bir-ikki lipillab yonadi
    const age = this.now - this.signAt;
    if (!this.reduced) {
      const f = age < 0.09 ? 0.75 : age < 0.2 ? 0.08 : age < 0.3 ? 0.9 : age < 0.4 ? 0.25 : 1;
      const goal = this.power ? f : clamp(1 - (age - 0.35) * 5);
      this.sign += (goal - this.sign) * (1 - Math.exp(-dt * 34));
    }
    let busy = age < 1.2;
    for (const w of this.win) {
      if (w.want === null) continue;
      busy = true;
      w.wait -= dt;
      if (w.wait > 0) continue;
      w.at += dt;
      if (w.want) {
        const f = w.at < 0.06 ? 0.7 : w.at < 0.13 ? 0.15 : 1;
        w.l += (f - w.l) * (1 - Math.exp(-dt * 26));
        if (w.at > 0.3) w.o = Math.min(1, w.o + dt / 1.05);
        if (w.o >= 1 && w.l > 0.995) Object.assign(w, { l: 1, want: null });
      } else {
        w.o = Math.max(0, w.o - dt / 0.62);
        if (w.o < 0.02) w.l += (0 - w.l) * (1 - Math.exp(-dt * 16));
        if (w.l < 0.004) Object.assign(w, { l: 0, o: 0, want: null });
      }
    }
    return busy;
  }

  // ---------- Bosish ----------
  /** Ekrandagi nuqta qaysi deraza ustida (bosh ekran). */
  hitWindow(x, y) {
    if (!this.hero || this.contact || this.q > -0.9 || !this.frame) return -1;
    const { left, top, k } = this.heroBox();
    const ix = (x * this.W - left) / k;
    const iy = (y * this.H - top) / k;
    return this.S.hero.cells.findIndex((c) => ix > c.win[0] && ix < c.win[2] && iy > c.win[1] && iy < c.win[3]);
  }
  /** Oʻrtadagi deraza hozir ekranda qayerda: hikoya aynan shu derazani devordan ajratib oladi. */
  windowBox() {
    if (!this.hero || !this.frame || this.contact) return null;
    const { left, top, k } = this.heroBox();
    const [x0, y0, x1, y1] = this.S.hero.cells[this.S.hero.order[0]].win;
    return { x: left + x0 * k, y: top + y0 * k, w: (x1 - x0) * k, h: (y1 - y0) * k };
  }
  tap(x, y) {
    this.dirty = 200;
    const i = this.hitWindow(x, y);
    if (i >= 0) {
      const w = this.win[i];
      const on = w.want === null ? w.l > 0.5 : w.want;
      if (this.reduced) Object.assign(w, { l: on ? 0 : 1, o: on ? 0 : 1 });
      else Object.assign(w, { want: !on, wait: 0, at: 0 });
      return;
    }
  }

  // ---------- Kameralar ----------
  cover(w, h, z, fx, fy, ax = 0.5, ay = 0.5) {
    const k = Math.max(this.W / w, this.H / h) * z;
    const left = clamp(ax * this.W - fx * w * k, this.W - w * k, 0);
    const top = clamp(ay * this.H - fy * h * k, this.H - h * k, 0);
    return { left, top, k };
  }
  heroBox() {
    const h = this.S.hero;
    const k0 = this.frame.width / h.w;
    const e = clamp((this.q + 0.95) / 0.8);
    const z = Math.exp(Math.log(this.S.tall ? 3.4 : 4.4) * e * e * (1.6 - 0.6 * e));
    const lx = this.lean.x * 9;
    const ly = this.lean.y * 6;
    const [fx, fy] = h.focus;
    // Kadr markazi asta-sekin ishxona oynasiga suriladi
    const p = ss(0, 0.75, e);
    const sx = this.frame.left + fx * k0;
    const sy = this.frame.top + fy * k0;
    const ax = mix(sx, this.W / 2, p);
    const ay = mix(sy, this.H / 2, p);
    const k = k0 * z;
    let left = ax - fx * k + (this.coarse ? 0 : lx);
    let top = ay - fy * k + (this.coarse ? 0 : ly);
    left = clamp(left, this.W - h.w * k, 0);
    top = clamp(top, this.H - h.h * k, 0);
    return { left, top, k };
  }

  // ---------- Aloqa: devorga yozish ----------
  /** Matnni qatorlarga boʻladi va sigʻadigan eng katta oʻlchamni topadi. */
  layout(text) {
    const g = this.g;
    const wide = this.W / this.H > 1;
    const maxW = this.W * (wide ? 0.8 : 0.86);
    const maxH = this.H * (wide ? 0.34 : 0.3);
    const words = text.split(/\s+/).filter(Boolean);
    let best = null;
    for (let n = 1; n <= Math.min(4, words.length); n++) {
      // n ta qatorga imkon qadar teng boʻlish
      const total = words.join(' ').length / n;
      const rows = [];
      let row = '';
      words.forEach((w, i) => {
        const left = n - rows.length;
        if (row && row.length + w.length / 2 > total && left > 1 && words.length - i >= left - 1) {
          rows.push(row);
          row = w;
        } else row = row ? `${row} ${w}` : w;
      });
      rows.push(row);
      g.font = `700 100px ${FONT}`;
      const widest = Math.max(...rows.map((r) => g.measureText(r).width + r.length * 5));
      const size = Math.min((maxW / widest) * 100, maxH / (rows.length * 1.16), this.H * (wide ? 0.2 : 0.13));
      if (!best || size > best.size) best = { size, rows };
    }
    return best;
  }
  stepWall(dt) {
    const raw = this.text.trim() || this.idle[Math.floor(this.now / 4.6) % this.idle.length];
    const msg = raw.toUpperCase().replace(/([OG])['`‘’ʼ]/g, '$1ʻ');
    if (msg !== this.msg) {
      const typed = this.text.trim() && this.msg && (msg.startsWith(this.msg) || this.msg.startsWith(msg));
      this.msg = msg;
      this.msgAt = typed ? -9 : this.now;
      this.sheet = null;
    }
    // LED kabi bir-ikki lipillab yonadi
    const age = this.now - this.msgAt;
    const goal = this.reduced ? 1 : age < 0.08 ? 0.7 : age < 0.18 ? 0.1 : age < 0.28 ? 0.85 : age < 0.36 ? 0.3 : 1;
    const v = this.neon ?? 0;
    this.neon = v + (goal - v) * (this.reduced ? 1 : 1 - Math.exp(-dt * 30));
    return Math.abs(goal - this.neon) > 0.004 || age < 1;
  }
  /** Yorugʻ harflar varagʻi: soyasi, gʻishtga tushgan nuri va yuzasi. */
  letters() {
    const { W, H, k, wall } = this;
    const z = Math.min(1, 1500 / (W * k)) * k;
    const cw = Math.round(W * z);
    const ch = Math.round(H * z);
    const { size, rows } = this.layout(this.msg);
    const wide = W / H > 1;
    const cy = H * (wide ? 0.4 : 0.36);
    const write = (g, dx, dy) => {
      g.setTransform(z, 0, 0, z, 0, 0);
      g.font = `700 ${size}px ${FONT}`;
      if ('letterSpacing' in g) g.letterSpacing = `${size * 0.05}px`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      rows.forEach((r, i) => g.fillText(r, W / 2 + dx, cy + size * (0.36 + (i - (rows.length - 1) / 2) * 1.16) + dy));
    };
    // 1) nur: xiralashgan harf niqobi orqali yorugʻ gʻisht koʻrinadi
    const far = 9999;
    const glow = sheet(cw, ch);
    const a = glow.getContext('2d');
    for (const [r, o] of [
      [size * 0.62, 0.55],
      [size * 0.26, 0.8],
      [size * 0.1, 1],
    ]) {
      a.shadowColor = `rgba(0,0,0,${o})`;
      a.shadowBlur = r * z;
      a.shadowOffsetX = far * z;
      a.fillStyle = '#000';
      write(a, -far, 0);
    }
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.shadowColor = 'transparent';
    a.globalCompositeOperation = 'source-in';
    const b = this.wallBox();
    a.drawImage(wall[1], b.left * z, b.top * z, 2048 * b.k * z, 1280 * b.k * z);
    // 2) harflar: qalinligi, yorugʻ va oʻchiq yuzasi
    const face = (fill, on) => {
      const c = sheet(cw, ch);
      const g = c.getContext('2d');
      g.shadowColor = 'rgba(2,5,12,0.85)';
      g.shadowBlur = size * 0.05 * z;
      g.shadowOffsetX = size * 0.02 * z;
      g.shadowOffsetY = size * 0.05 * z;
      g.fillStyle = on ? '#2a1c10' : '#141c2c';
      write(g, size * 0.012, size * 0.018);
      g.shadowColor = on ? 'rgba(255,190,110,0.9)' : 'transparent';
      g.shadowBlur = on ? size * 0.06 * z : 0;
      g.shadowOffsetX = 0;
      g.shadowOffsetY = 0;
      g.fillStyle = fill;
      write(g, 0, 0);
      return c;
    };
    this.sheet = { glow, on: face('#fff7ea', true), off: face('#8a9cc0', false) };
  }
  wallBox() {
    const lx = this.coarse ? 0 : -this.lean.x * 0.003;
    return this.cover(2048, 1280, 1.02, 0.5 + lx, 0.42);
  }
  drawWall() {
    const { g, wall, W, H } = this;
    if (!wall) {
      g.fillStyle = '#0c1422';
      g.fillRect(0, 0, W, H);
      return;
    }
    const b = this.wallBox();
    g.drawImage(wall[0], b.left, b.top, 2048 * b.k, 1280 * b.k);
    if (!this.msg) return;
    if (!this.sheet) this.letters();
    const v = clamp(this.neon);
    g.drawImage(this.sheet.off, 0, 0, W, H);
    g.globalAlpha = v;
    g.drawImage(this.sheet.glow, 0, 0, W, H);
    g.drawImage(this.sheet.on, 0, 0, W, H);
    g.globalAlpha = 1;
  }

  // ---------- Vaqt ----------
  step(dt) {
    this.now += dt;
    const p = this.pointer;
    const soft = 1 - Math.exp(-dt * 6);
    p.on += (p.target - p.on) * soft;
    const lx = (p.x - 0.5) * -2 * p.target;
    const ly = (p.y - 0.5) * -2 * p.target;
    this.lean.x += (lx - this.lean.x) * (1 - Math.exp(-dt * 3));
    this.lean.y += (ly - this.lean.y) * (1 - Math.exp(-dt * 3));
    let busy = Math.abs(lx - this.lean.x) + Math.abs(ly - this.lean.y) > 0.004;
    if (this.hero && this.win) busy = this.stepHero(dt) || busy;
    if (this.wall && this.contact) busy = this.stepWall(dt) || busy;
    if (busy) this.dirty = Math.max(this.dirty, 3);
  }

  // ---------- Chizish ----------
  draw() {
    const { g, k, W, H } = this;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.globalAlpha = 1;
    g.imageSmoothingQuality = 'high';
    if (!this.hero || !this.frame) {
      g.clearRect(0, 0, W, H);
      return;
    }
    if (this.contact) this.drawWall();
    else this.drawHero();
  }
  drawHero() {
    const { g, hero, S } = this;
    const { left, top, k } = this.heroBox();
    g.drawImage(hero.off, left, top, S.hero.w * k, S.hero.h * k);
    if (this.sign > 0.004) {
      g.globalAlpha = clamp(this.sign);
      g.drawImage(hero.sign, left, top, hero.sign.width * k, hero.sign.height * k);
    }
    this.win.forEach((w, i) => {
      if (w.l < 0.004) return;
      const [x, y] = hero.place[i];
      const list = hero.frames[i];
      const put = (img, a) => {
        g.globalAlpha = a;
        g.drawImage(img, left + x * k, top + y * k, img.width * k, img.height * k);
      };
      if (!list.length) {
        put(hero.open[i], w.l);
        return;
      }
      const f = w.o * (list.length - 1);
      const a = Math.floor(f);
      put(list[a], w.l);
      if (f - a > 0.01) put(list[a + 1], (f - a) * w.l);
    });
    g.globalAlpha = 1;
  }
}
