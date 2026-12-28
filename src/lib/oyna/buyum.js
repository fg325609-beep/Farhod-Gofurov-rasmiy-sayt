import { KADR } from './kadr-data';
import { Kadrlar, Navbat, blit } from './kadr';

// ============================================================================
// Buyumlar: deraza, lampochka, klaviatura va AI chip. Har biri haqiqiy suratlar
// ketma-ketligi (public/kadr) — skroll kinoni oldinga-orqaga aylantiradi, kamera
// buyum atrofida yuradi. Ularni bitta kabel bogʻlaydi: u oxirida telefonga ulanadi.
// Hammasi oddiy canvasda, video kartaga ogʻirlik tushmaydi.
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const DIR = '/sahna/';
const UZ = 2;
const EDGE = [-1e5, -1e5, 1e5, 1e5]; // kadrning hamma cheti yumshoq eriydi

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

// ---------- Kino qayerda boshlanadi va tugaydi ----------
// kirish: boʻlim ekranga kirayotganda kinoning qancha qismi oʻtadi; tamom: yopishib turgan
// davrning qayerida oxirgi kadr keladi (undan keyin buyum bilan oʻynash mumkin).
const FILM = {
  rom: { kirish: 0.1, dan: 0.35, tamom: 0.9, zoom: 1.62, y: 0.47 },
  tok: { kirish: 0.15, dan: 0.2, tamom: 0.8, zoom: 0, y: 0 },
  kod: { kirish: 0.12, dan: 0.2, tamom: 0.8, zoom: 1.14, y: 0.5 },
  ai: { kirish: 0.12, dan: 0.1, tamom: 0.82, zoom: 1.3, y: 0.5 },
};
const A = 1280 / 800;
/** Lampochka qaysi kadrda yonishi (suratdagi lipillash bilan bir xil). */
const lit = (u) => {
  const t = u * 0.9;
  if (t < 0.735) return 0;
  if (t < 0.75) return 0.7;
  if (t < 0.765) return 0.08;
  if (t < 0.78) return 0.5;
  if (t < 0.79) return 0.12;
  return ss(0.78, 0.86, t);
};
// mis.webp qatorlari: vint, gayka va lenta qirindi (ingichka simlar yorugʻ fonda chiziqqa oʻxshab qoladi)
const ROWS = [7, 8, 7, 8, 5, 3];
const KEYS = (KADR.kod.keys || []).map((q) => ({ ...q, down: 0 }));

export class Buyumlar {
  constructor(canvas, { reduced = false, coarse = false, tall = false } = {}) {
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
    this.on = 1; // lampochka kaliti: 1 — yoniq
    this.write = 0; // klaviaturada yozilyapti: buyum pastga suriladi, soʻz ochiq koʻrinadi
    this.lampOff = false;
    this.end = null; // kabel ulanadigan joy (telefon)
    this.lap = 0; // 1 — telefon oʻrnida noutbuk turibdi
    this.plug = 0.18;
    this.quality = 1;
    this.pressed = new Map();
    this.root = null;
    // Telefonga har ikkinchi kadr yetarli: trafik va xotira ikki baravar tejaladi
    this.lite = tall || coarse;
    this.pool = new Navbat(this.lite ? 4 : 6);
    this.films = {};
  }

  async load() {
    if (!this.reduced) {
      for (const key of Object.keys(FILM)) {
        this.films[key] = new Kadrlar({ dir: `/kadr/${key}/`, all: KADR[key].n, half: this.lite, cap: this.lite ? 11 : 18 });
        this.pool.add(this.films[key]);
      }
    }
    const still = this.lite ? 't-' : '';
    const get = (name, url) =>
      load(url)
        .then((img) => {
          this.sheets[name] = img;
        })
        .catch((err) => console.warn('Surat yuklanmadi:', err?.message));
    await get('kabel', `${DIR}kabel.webp`);
    await Promise.all(['mis', 'vilka'].map((n) => get(n, `${DIR}${n}.webp`)));
    // Oxirgi pozalar: tiniqroq surat va bosilgan / oʻchirilgan holatlar
    for (const n of ['rom-end', 'tok-on', 'tok-off', 'kod-up', 'kod-down', 'ai-on']) await get(n, `/kadr/poza/${still}${n}.webp`);
  }
  stop() {
    this.pool.stop();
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

  /** Kadrning ekrandagi oʻrni (piksel, sahna tepasidan). */
  fit(key) {
    const { W, H, wide } = this;
    const F = FILM[key];
    let w;
    let h;
    let x;
    let y;
    if (wide) {
      const k = Math.min(Math.max(W / 1280, H / 800), (H / 800) * 1.16);
      w = 1280 * k;
      h = 800 * k;
      // Telefon yonboshlagan: joy past, shuning uchun buyum matnning yonida turadi
      const low = H < 520 ? (key === 'kod' ? -0.17 : 0.17) : 0;
      x = (W - w) / 2 + low * W;
      y = (H - h) / 2;
      if (key === 'tok') y = Math.min(0, y);
    } else if (key === 'tok') {
      h = Math.min(H * 0.66, W * 1.5);
      w = h * A;
      x = (W - w) / 2;
      y = H * 0.075;
    } else {
      w = Math.min(W * F.zoom, H * 0.86);
      h = w / A;
      x = (W - w) / 2;
      y = H * F.y - h / 2;
    }
    return { x, y, w, h };
  }
  /** Romning yaqindan surati keng ekranda oʻng chetga taqalib turadi — cheti xira boʻlib qolmaydi. */
  aside(r) {
    return this.wide && this.H >= 520 ? Math.max(0, (this.W - r.w) / 2 + 12) : 0;
  }
  /** Izoh bogʻlangan qism kinoning shu joyida qayerda (0…1). */
  track(key, name, u) {
    const T = KADR[key].iz?.[name];
    if (!T) return null;
    const f = clamp(u) * (T.length - 1);
    const i = Math.min(T.length - 2, Math.floor(f));
    return [mix(T[i][0], T[i + 1][0], f - i), mix(T[i][1], T[i + 1][1], f - i)];
  }
  /** Suratdagi nuqta (0…1) ekranda qayerda. */
  spot(sc, p) {
    const r = sc.rect;
    if (sc.tik) {
      const { cx, cy, rot, k, mx, my } = sc.tik;
      const x = (p[0] * 1280 - mx) * k;
      const y = (p[1] * 800 - my) * k;
      return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
    }
    return [r.x + p[0] * r.w, r.y + p[1] * r.h];
  }

  /**
   * Tik ekranda lampochka qismlari qiyalab emas, tikkasiga terilib turadi: kadr buyum oʻqi
   * boʻyicha buriladi va ekranga sigʻdiriladi. Yigʻilib boʻlganda odatdagi joyiga qaytadi.
   */
  upright(sc, r) {
    const { W, H } = this;
    const u = Math.max(sc.u, 0.24);
    const a = this.track('tok', 'patron', u);
    const b = this.track('tok', 'past', u);
    if (!a || !b) return null;
    const dx = (b[0] - a[0]) * 1280;
    const dy = (b[1] - a[1]) * 800;
    const mx = ((a[0] + b[0]) / 2) * 1280;
    const my = ((a[1] + b[1]) / 2) * 800;
    const m = ss(0.5, 0.8, sc.u);
    const k1 = r.h / 800;
    return {
      rot: Math.PI / 2 - Math.atan2(dy, dx),
      k: mix(Math.min((H * 0.54) / Math.hypot(dx, dy), (W * 2.2) / 1280), k1, m),
      cx: mix(W * 0.47, r.x + mx * k1, m),
      cy: mix(sc.top + H * 0.47, r.y + my * k1, m),
      mx,
      my,
    };
  }

  // ---------- Kabel yoʻli ----------
  path() {
    const { W, H, wide, now } = this;
    this.thick = wide ? clamp(W * 0.0098, 10, 17) : 9;
    this.plug = (this.thick * 1.75) / 126;
    const pts = [];
    const add = (sc, list) => {
      sc.from = Math.max(0, pts.length - 1);
      list.forEach(([x, y, calm, girth], i) => {
        const w = this.reduced ? 0 : 1;
        const n = pts.length;
        const edge = i === list.length - 1 || calm ? 0 : 1;
        const p = [
          x * W + Math.sin(now * 0.7 + n * 1.7) * 7 * w * edge + this.lean.x * 10 * edge,
          sc.top + y * H + Math.cos(now * 0.6 + n * 2.3) * 6 * w * edge,
        ];
        p.uz = calm === UZ; // keyingi nuqtagacha chizilmaydi
        p.w = girth;
        pts.push(p);
      });
      sc.to = pts.length - 1;
    };
    // Oʻralgan kabel: bir tekis halqalar (3-qiymat — alohida tebranmasin)
    // Kabel tepadan tushib kelgani uchun halqa oʻng (dir = 1) yoki chap (dir = -1) yonidan boshlanadi: sinmaydi
    const coil = (cx, cy, r, turns, px, py, dir = 1) => {
      const o = [];
      const n = turns * 8 + 1;
      for (let i = 0; i <= n; i++) {
        const a = (dir > 0 ? 0 : Math.PI) + dir * (i / 8) * Math.PI * 2;
        o.push([cx + r * Math.cos(a) + (i / 8) * px, cy + ((r * W) / H) * 1.05 * Math.sin(a) + (i / 8) * py, 1]);
      }
      return o;
    };
    // Rom suratining oxirida kabel profil ichidan chiqib, pastga tushadi — shu yerdan davom etadi
    const rom = this.scenes.find((q) => q.key === 'rom');
    const out = this.exit(rom);
    this.root = out;
    const x0 = out.x / W;
    const trail = [...out.trail, [out.x, out.y, out.w]].map((q) => [q[0] / W, q[1] / H, 1, q[2]]);
    const go = (d) => x0 + (out.dx * d * H) / W; // rom suratidagi kabel qaysi tomonga ketayotgan boʻlsa, oʻsha yoʻnalish
    // Har boʻlimda kabel matn turmagan tomondan chiqib ketadi. UZ — kabel ekrandan chiqib, boshqa tomondan kiradi.
    // prettier-ignore
    const P = wide
      ? {
          rom: trail,
          tok: [[go(0.09), 0.09, 1], [mix(go(0.18), 0, 0.42), 0.19], [mix(go(0.2), 0, 0.82), 0.255], [-0.05, 0.27, UZ], [1.05, 0.075], [0.975, 0.105], [0.93, 0.2], [0.925, 0.4], [0.87, 0.6], [0.875, 0.84], [0.84, 1]],
          kod: [[0.832, 0.035], [0.823, 0.085, 1], ...coil(0.8, 0.13, 0.021, 4, -0.0125, 0.012), [0.6, 0.3], [0.48, 0.5], [0.34, 0.7], [0.2, 0.8], [0.13, 0.9], [0.14, 1]],
          ai: [[0.19, 0.045], [0.34, 0.032], [0.47, 0.1], [0.54, 0.3], [0.6, 0.56], [0.72, 0.78], [0.86, 0.9], [0.93, 1]],
        }
      : {
          rom: [...trail, [mix(x0, -0.1, 0.5), out.y / H + 0.053, 1], [-0.12, out.y / H + 0.075, UZ], [1.12, out.y / H + 0.05], [0.985, out.y / H + 0.085], [0.968, out.y / H + 0.17], [0.972, 1]],
          tok: [[0.93, 0.045], [0.72, 0.09], [0.5, 0.078], [0.28, 0.07], [0.07, 0.12], [0.03, 0.3], [0.03, 0.6], [0.03, 1]],
          kod: [[0.085, 0.03], [0.142, 0.075, 1], ...coil(0.2, 0.115, 0.05, 3, 0.032, 0.006, -1), [0.52, 0.22], [0.66, 0.36], [0.84, 0.5], [0.965, 0.6], [0.972, 0.8], [0.972, 1]],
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
  /** Rom suratidagi kabel boʻlim pastini qayerda kesib oʻtadi, u yerda qanchalik yoʻgʻon va qay tomonga ketmoqda. */
  exit(rom) {
    const { W, H } = this;
    const C = KADR.rom.cable;
    const r = this.fit('rom');
    r.x += this.aside(r);
    // Telefonda kadr pasti yumshoq eriydi, shuning uchun kabel sal tepadan ulanadi
    const y = Math.min(H, r.y + r.h * (this.wide ? 1 : 0.965));
    const x = W * 0.2;
    if (!C?.length || !rom) return { x, y, w: this.thick * 3, dx: -0.6, trail: [] };
    const at = (t) => (y - r.y) / r.h - t; // kadr ulushida: shu balandlikdan t qadar tepada
    let i = 1;
    while (i < C.length - 1 && C[i][1] < at(0)) i++;
    // Qiyalik bir necha kesim boʻyicha olinadi (bitta kesim surat donadorligiga sezgir)
    const [ax, ay, aw] = C[Math.max(0, i - 4)];
    const [bx, by, bw] = C[i];
    const slope = (p, q) => ((q[0] - p[0]) * r.w) / Math.max(1, (q[1] - p[1]) * r.h);
    const dx = slope([ax, ay], [bx, by]);
    // Surat ostida kabel xuddi suratdagi izdan yuradi: ulangan joyi bilinmaydi
    const trail = C.filter((c) => c[1] < at(0) - 0.012)
      .slice(-6)
      .map((c, j, a) => {
        const d = slope(a[Math.max(0, j - 1)], a[Math.min(a.length - 1, j + 1)]);
        return [r.x + c[0] * r.w, r.y + c[1] * r.h, (c[2] * r.w) / Math.hypot(1, d)];
      });
    return {
      trail,
      x: r.x + bx * r.w + (at(0) - by) * r.h * dx,
      y,
      w: clamp(((bw + ((at(0) - by) * (bw - aw)) / (by - ay)) * r.w) / Math.hypot(1, dx), this.thick, this.thick * 10),
      dx: clamp(dx, -1.6, 1.6),
    };
  }

  stroke() {
    const { g, W, H } = this;
    const { kabel } = this.sheets;
    const pts = this.path();
    if (!kabel || pts.length < 4) return;
    const all = this.tail ? [...this.scenes, this.tail] : this.scenes;
    // Kabel uchi: skroll qayergacha yetgan boʻlsa
    let tip = 0;
    all.forEach((sc) => {
      const r = sc.key === 'end' ? sc.p : sc.key === 'rom' ? ss(0.95, 1, sc.u) : ss(0.02, 1.3, sc.s);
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
      const p0 = pts[i - 1] && !pts[i - 1].uz ? pts[i - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
      const p3 = pts[i + 2] && !p2.uz ? pts[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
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
    // Rom profilidan chiqqan joyda kabel kameraga yaqin — yoʻgʻon boshlanib, ingichkalashadi
    const k0 = this.root ? this.root.w / this.thick : 1;
    const n0 = this.root ? this.root.trail.length : 0; // shu nuqtagacha yoʻgʻonligi suratdagidek
    let len0 = 0;
    const taper = H * (this.wide ? 0.52 : 0.2);
    const girth = (i, f) => (i < n0 ? mix(pts[i].w, pts[i + 1].w, f) / this.thick : 1 + (k0 - 1) * Math.exp(-((len0 / taper) ** 1.7)));
    for (let i = 0; i < Math.min(pts.length - 1, Math.ceil(tip)); i++) {
      const lo = Math.min(pts[Math.max(0, i - 1)][1], pts[i][1], pts[i + 1][1], pts[Math.min(pts.length - 1, i + 2)][1]);
      const hi = Math.max(pts[Math.max(0, i - 1)][1], pts[i][1], pts[i + 1][1], pts[Math.min(pts.length - 1, i + 2)][1]);
      if (hi < -60 || lo > H + 60 || pts[i].uz) {
        prev = at(Math.min(tip, i + 1));
        if (i >= n0) len0 += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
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
          if (i >= n0) len0 += step;
          prev.push(girth(i, (k / n) * top));
          run.push(prev);
        }
        left += d;
        prev = p;
      }
    }
    // 2) yorugʻ fondagi soya: sakkiz baravar kichik tuvalga chiziladi, kattalashganda oʻzi yumshaydi
    const light = this.scenes.filter((sc) => sc.light && sc.key !== 'rom' && sc.bottom > 0 && sc.atop < H);
    if (light.length) {
      const z = 8;
      const m = 48; // chetdagi zaxira: soya siljiganda ekran chetida kesilmasin
      const soft = (this.soft ||= document.createElement('canvas'));
      const sw = Math.ceil((W + m * 2) / z);
      const sh = Math.ceil((H + m * 2) / z);
      if (soft.width !== sw || soft.height !== sh) {
        soft.width = sw;
        soft.height = sh;
      }
      const q = soft.getContext('2d');
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.clearRect(0, 0, sw, sh);
      q.scale(1 / z, 1 / z);
      q.translate(m, m);
      q.lineCap = 'round';
      q.lineJoin = 'round';
      q.lineWidth = w * 1.1;
      q.strokeStyle = '#3c2710';
      q.beginPath();
      let pen = false;
      for (let i = 0; i < run.length; i += 3) {
        const p = run[i];
        if (p && pen) q.lineTo(p[0], p[1]);
        else if (p) q.moveTo(p[0], p[1]);
        pen = !!p;
      }
      q.stroke();
      light.forEach((sc) => {
        g.save();
        g.beginPath();
        g.rect(0, sc.atop, W, sc.bottom - sc.atop);
        g.clip();
        g.globalAlpha = 0.085;
        for (const [dx, dy] of [
          [5, 9],
          [12, 11],
          [8, 17],
          [15, 19],
        ])
          g.drawImage(soft, dx - m, dy - m, sw * z, sh * z);
        g.restore();
      });
    }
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
      g.setTransform(c * k, s * k, s * k, -c * k, p[0] * k, p[1] * k);
      g.drawImage(kabel, Math.min(L - 2, Math.floor(u * L)), 0, 1, kabel.height, -step - 0.9, (-w * p[2]) / 2, step + 1.8, w * p[2]);
    }
    g.setTransform(k, 0, 0, k, 0, 0);
    // 4) uchi: vilka yoki yalangʻoch mis tola va uchqun
    const e = run[run.length - 1];
    const f = run[run.length - 5];
    if (!e || !f || e[1] < -80 || e[1] > H + 80) return;
    const an = Math.atan2(e[1] - f[1], e[0] - f[0]);
    const z0 = w * Math.min(2.6, e[2]);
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
      g.lineWidth = z0 * 0.16;
      g.beginPath();
      g.moveTo(-2, q * z0);
      g.lineTo(z0 * 1.1, q * z0 * 1.7);
      g.stroke();
    });
    const pulse = 0.75 + 0.25 * Math.sin(this.now * 23) * Math.sin(this.now * 7.1);
    const r = z0 * 5.2 * pulse;
    const gl = g.createRadialGradient(z0, 0, 0, z0, 0, r);
    gl.addColorStop(0, 'rgba(255,240,210,0.95)');
    gl.addColorStop(0.12, 'rgba(255,196,110,0.6)');
    gl.addColorStop(0.45, 'rgba(255,150,60,0.16)');
    gl.addColorStop(1, 'rgba(255,140,50,0)');
    g.fillStyle = gl;
    g.fillRect(z0 - r, -r, r * 2, r * 2);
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
    if (g.roundRect) g.roundRect(e.x - e.w / 2, e.y - e.h, e.w, e.h, mix(e.w * 0.17, 12, this.lap));
    else g.rect(e.x - e.w / 2, e.y - e.h, e.w, e.h);
    if (this.lap > 0.02) g.rect(e.x - e.w * 0.58, e.y - 2, e.w * 1.16 * this.lap, 18);
    g.fill();
    g.restore();
  }

  // ---------- Vaqt ----------
  /** Kinoning joriy oʻrni: e — boʻlim ekranga kirishi, p — yopishib turgan davri. */
  aim(sc) {
    const F = FILM[sc.key];
    if (this.reduced) return 1;
    if (sc.p <= 0) return clamp((sc.e - F.dan) / (1 - F.dan)) * F.kirish;
    return F.kirish + (1 - F.kirish) * clamp(sc.p / F.tamom);
  }
  step(dt) {
    if (!this.reduced) this.now += dt;
    const clock = performance.now();
    if (this.end) this.lap += ((this.end.lap ? 1 : 0) - this.lap) * (1 - Math.exp(-dt * 5));
    const p = this.pointer;
    p.on += (p.target - p.on) * (1 - Math.exp(-dt * 7));
    this.lean.x += ((p.x - 0.5) * 2 * p.target - this.lean.x) * (1 - Math.exp(-dt * 3.2));
    this.lean.y += ((p.y - 0.5) * 2 * p.target - this.lean.y) * (1 - Math.exp(-dt * 3.2));
    let here = 0;
    this.scenes.forEach((sc, i) => {
      if (sc.atop < this.H * 0.5) here = i;
      const to = this.aim(sc);
      const d = to - sc.u;
      sc.u = this.reduced || Math.abs(d) > 0.4 ? to : sc.u + d * (1 - Math.exp(-dt * 13));
      if (Math.abs(to - sc.u) < 0.0005) sc.u = to;
      sc.rect = this.place(sc);
      sc.tik = sc.key === 'tok' && !this.wide && !this.reduced ? this.upright(sc, sc.rect) : null;
    });
    const moved = here !== this.here;
    this.here = here;
    this.scenes.forEach((sc, i) => {
      const film = this.films[sc.key];
      if (!film) return;
      film.far = Math.abs(i - here);
      film.seek(sc.u);
    });
    if (moved) this.pool.pump();
    // Lampochka: osilgan mayatnik
    const s = this.swing;
    s.v += (-s.a * 9 - s.v * 1.1) * dt;
    s.a += s.v * dt;
    const tok = this.scenes.find((x) => x.key === 'tok');
    if (tok && tok.u < 0.93) this.lampOff = false;
    this.on += ((this.lampOff ? 0 : 1) - this.on) * (1 - Math.exp(-dt * 18));
    this.lamp = tok ? lit(tok.u) * this.on : 0;
    this.write += ((this.typing && this.wide ? 1 : 0) - this.write) * (1 - Math.exp(-dt * 6));
    KEYS.forEach((q) => {
      const until = this.pressed.get(q.code) || 0;
      const h = until > clock || this.hover === q ? 1 : 0;
      q.down += (h - q.down) * (1 - Math.exp(-dt * (h ? 40 : 16)));
    });
  }
  /** Kadr hozir qayerda: rom avval binodagi derazaning ustida turadi, keyin undan ajralib chiqadi. */
  place(sc) {
    const r = this.fit(sc.key);
    // Rom matndan sal chetroqda turadi, yaqindan koʻrsatilganda oʻng chetga taqaladi
    if (sc.key === 'rom' && this.wide && this.H >= 520) r.x += mix(0.03 * this.W, this.aside(r), ss(0.52, 0.7, sc.u));
    const shift = -this.lean.x * 9;
    const up = -this.lean.y * 5;
    if (sc.key === 'rom' && sc.e < 1 && this.house && !this.reduced) {
      const [x0, y0, x1] = KADR.rom.win;
      const b = this.house;
      const k0 = b.w / ((x1 - x0) * 1280);
      const m = ss(0.1, 0.96, sc.e);
      const k = Math.exp(mix(Math.log(k0), Math.log(r.w / 1280), m));
      const ax = b.x - x0 * 1280 * k0;
      const ay = b.y - y0 * 800 * k0;
      const cx = mix(ax + 640 * k0, r.x + r.w / 2 + shift, m);
      const cy = mix(ay + 400 * k0, r.y + r.h / 2 + up, m);
      return { x: cx - 640 * k, y: cy - 400 * k, w: 1280 * k, h: 800 * k };
    }
    return { x: r.x + shift, y: sc.top + r.y + (sc.key === 'tok' ? 0 : up), w: r.w, h: r.h };
  }
  press(code) {
    this.pressed.set(code, performance.now() + 130);
  }
  kick(v) {
    this.swing.v += v;
  }

  // ---------- Chizish ----------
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

  // Havoda uchib yurgan mis qirindi, vint va gaykalar
  bits(sc, near) {
    const img = this.sheets.mis;
    if (!img) return;
    const { g, W, H, now, wide } = this;
    const n = wide ? 16 : 9;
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
      const row = ROWS[Math.floor(hash(q + 5) * ROWS.length)];
      const f = (((now * (0.35 + hash(q + 6) * 0.8) + sc.s * 5 * (hash(q + 7) - 0.5)) * 2 + hash(q + 8) * 12) % 12) + 12;
      const a = Math.floor(f) % 12;
      g.save();
      g.translate(x, y);
      g.rotate(now * 0.22 * (hash(q + 9) - 0.5) + q);
      // Oldingi planda uchganlari faqat chetda: buyumning yuzini toʻsmaydi
      const side = front && wide ? ss(0.33, 0.4, Math.abs(x / W - 0.5)) : 1;
      g.globalAlpha = ss(0.1, 0.6, sc.s) * side * (front ? 0.96 : 0.62 + 0.38 * depth);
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
    const seen = this.scenes.filter((sc) => sc.rect && sc.bottom > -40 && sc.atop < H + 40);
    if (!seen.length && !this.end) return;
    seen.forEach((sc) => {
      if (sc.key === 'kod') this.bits(sc, false);
      if (sc.key !== 'tok' || this.lamp < 0.01) return;
      g.save();
      g.beginPath();
      g.rect(0, sc.atop, W, sc.bottom - sc.atop);
      g.clip();
      const [x, y] = this.lampSpot(sc);
      this.halo(x, y, Math.max(W, H) * 0.62, this.lamp);
      g.restore();
    });
    this.stroke();
    this.hide();
    seen.forEach((sc) => {
      g.save();
      if (sc.key === 'ai') this.aura(sc, sc.rect);
      // Har buyum oʻz boʻlimi ichida qoladi, faqat rom tepadagi devordan chiqib keladi
      const from = sc.i ? Math.max(-9, sc.atop) : -H;
      const to = Math.min(H + 99, sc.bottom);
      g.beginPath();
      g.rect(-9, from, W + 18, Math.max(0, to - from));
      g.clip();
      this[sc.key](sc, sc.rect);
      g.restore();
    });
    seen.forEach((sc) => {
      if (sc.key === 'kod') this.bits(sc, true);
    });
  }

  /** Joriy kadr; oxirgi pozada ustiga tiniq surat tushadi. */
  film(sc, r, still, edge) {
    const { g, W, H } = this;
    const img = this.films[sc.key]?.get();
    const s = still && this.sheets[still];
    const top = s ? ss(0.985, 1, sc.u) : 0;
    const box = edge || [0, sc.e < 1 && sc.key === 'rom' ? -1e4 : sc.top, W, sc.top + H];
    // Chipdan keyingi boʻlim ham qorongʻi: plata chegarada kesilmaydi, qorongʻiga singib ketadi
    const low = sc.key === 'ai' ? sc.bottom : Infinity;
    if (img && top < 1) blit(g, img, r, box, sc.a ?? 1, low);
    if (top > 0) blit(g, s, r, box, top, low);
    return !!(img || top);
  }

  rom(sc, r) {
    const { g, W, H } = this;
    sc.a = 1;
    if (sc.e < 1 && this.house && !this.reduced) {
      // Deraza devordan ajraladi: oʻrnida qorongʻi oʻyiq qoladi
      const b = this.house;
      const a = ss(0.03, 0.1, sc.e);
      sc.a = a;
      if (a > 0.01) {
        g.save();
        g.beginPath();
        g.rect(0, 0, W, Math.min(H, sc.atop));
        g.clip();
        g.globalAlpha = a;
        const f = g.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
        f.addColorStop(0, '#04070d');
        f.addColorStop(0.2, '#0a111d');
        f.addColorStop(1, '#101a2b');
        g.fillStyle = f;
        g.shadowColor = 'rgba(0,0,0,0.6)';
        g.shadowBlur = b.w * 0.05 * this.k;
        g.fillRect(b.x - b.w * 0.045, b.y - b.w * 0.02, b.w * 1.09, b.h * 1.04);
        g.restore();
      }
    }
    if (sc.a <= 0.01) return;
    this.shadow(r.x + r.w * 0.5, r.y + r.h * 0.965, r.w * 0.27, r.h * 0.04, ss(0.5, 1, sc.e) * (1 - ss(0.5, 0.64, sc.u)));
    this.film(sc, r, 'rom-end');
  }

  lampSpot(sc) {
    const T = KADR.tok.tola;
    const r = sc.rect;
    const x = r.x + r.w * 0.5;
    const d = T[1] * r.h;
    return [x - Math.sin(this.swing.a) * d, r.y + Math.cos(this.swing.a) * d];
  }
  tok(sc, r) {
    const { g, now, lamp, W, H } = this;
    const hang = ss(0.72, 0.82, sc.u);
    const turn = (this.swing.a + (this.reduced ? 0 : Math.sin(now * 0.8) * 0.01)) * hang;
    const x = r.x + r.w * 0.5;
    if (Math.abs(turn) > 0.0002) {
      g.translate(x, r.y);
      g.rotate(turn);
      g.translate(-x, -r.y);
    }
    if (sc.tik) {
      const { cx, cy, rot, k, mx, my } = sc.tik;
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      this.film(sc, { x: -mx * k, y: -my * k, w: 1280 * k, h: 800 * k }, 'tok-on', EDGE);
      g.restore();
    } else this.film(sc, r, 'tok-on');
    const off = this.sheets['tok-off'];
    if (off && this.on < 0.995 && sc.u > 0.93) {
      // Oʻchiq holat: yoniq kadr oʻrniga oʻsha pozadagi oʻchiq surat
      g.save();
      g.globalCompositeOperation = 'source-over';
      blit(g, off, r, [0, sc.top, W, sc.top + H], 1 - this.on);
      g.restore();
    }
    if (lamp > 0.01) {
      const y = r.y + KADR.tok.tola[1] * r.h;
      g.globalCompositeOperation = 'lighter';
      this.halo(x, y, r.h * 0.2, lamp * 0.5, '255,120,30');
      this.halo(x, y, r.h * 0.42, lamp * 0.34, '255,150,64');
    }
  }

  kod(sc, r) {
    const { g } = this;
    const y = r.y + this.write * this.H * 0.12;
    const q = { ...r, y };
    this.keysAt = { ...q, on: sc.u > 0.985 };
    this.shadow(r.x + r.w * 0.5, y + r.h * 0.94, r.w * 0.4, r.h * 0.07, ss(0.03, 0.12, sc.u));
    this.film(sc, q, 'kod-up');
    const down = this.sheets['kod-down'];
    if (!down || sc.u < 0.985) return;
    const sx = down.width / q.w;
    const sy = down.height / q.h;
    for (const key of KEYS) {
      if (key.down < 0.02) continue;
      // Bosilgan tugma: «hammasi bosilgan» suratidan faqat shu tugmaning oʻrni olinadi
      g.save();
      g.beginPath();
      key.hull.forEach(([a, b], i) => (i ? g.lineTo(q.x + a * q.w, q.y + b * q.h) : g.moveTo(q.x + a * q.w, q.y + b * q.h)));
      g.closePath();
      g.clip();
      g.globalAlpha = clamp(key.down * 1.25);
      const [bx, by, bw, bh] = key.box;
      g.drawImage(down, bx * q.w * sx, by * q.h * sy, bw * q.w * sx, bh * q.h * sy, q.x + bx * q.w, q.y + by * q.h, bw * q.w, bh * q.h);
      g.restore();
    }
  }

  /** Yongan chipning nuri keyingi qorongʻi boʻlimga ham oʻtadi, shuning uchun u kesilmaydi. */
  aura(sc, r) {
    const on = ss(0.8, 0.98, sc.u);
    if (on > 0.01) this.halo(r.x + r.w * 0.5, r.y + r.h * 0.5, r.w * 0.52, on * (0.42 + 0.1 * Math.sin(this.now * 2)), '255,128,48');
  }
  ai(sc, r) {
    const { g, now } = this;
    this.film(sc, r, 'ai-on');
    if (sc.u < 0.97 || this.reduced) return;
    // Yoʻllar boʻylab chipdan tashqariga yugurayotgan signal
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const a = ss(0.97, 1, sc.u);
    KADR.ai.traces.forEach((T, i) => {
      const f = (now * (0.34 + 0.22 * hash(i + 3)) + hash(i)) % 1.35;
      if (f > 1.15) return;
      const total = T.len;
      let pos = f * total;
      let j = 1;
      while (j < T.d.length - 1 && T.d[j] < pos) j++;
      pos = Math.min(pos, total);
      const t = clamp((pos - T.d[j - 1]) / Math.max(1e-6, T.d[j] - T.d[j - 1]));
      const x = r.x + mix(T.p[j - 1][0], T.p[j][0], t) * r.w;
      const y = r.y + mix(T.p[j - 1][1], T.p[j][1], t) * r.h;
      const v = a * Math.sin(clamp(f / 1.15) * Math.PI);
      const z = r.w * 0.013;
      const q = g.createRadialGradient(x, y, 0, x, y, z);
      q.addColorStop(0, `rgba(255,236,200,${0.95 * v})`);
      q.addColorStop(0.25, `rgba(255,150,60,${0.6 * v})`);
      q.addColorStop(1, 'rgba(255,110,30,0)');
      g.fillStyle = q;
      g.fillRect(x - z, y - z, z * 2, z * 2);
    });
  }

  // ---------- Bosish va sichqoncha ----------
  keyAt(px, py) {
    const q = this.keysAt;
    if (!q?.on || py < q.y || py > q.y + q.h) return null;
    const x = (px - q.x) / q.w;
    const y = (py - q.y) / q.h;
    for (const key of KEYS) {
      const [bx, by, bw, bh] = key.box;
      if (x < bx || x > bx + bw || y < by || y > by + bh) continue;
      const P = key.top;
      let inside = true;
      for (let i = 0; i < 4 && inside; i++) {
        const [ax, ay] = P[i];
        const [cx, cy] = P[(i + 1) % 4];
        inside = (cx - ax) * (y - ay) - (cy - ay) * (x - ax) > -0.0004;
      }
      if (inside) return key;
    }
    return null;
  }
  overLamp(px, py) {
    const sc = this.scenes.find((q) => q.key === 'tok');
    if (!sc?.rect || sc.bottom < 0 || sc.atop > this.H || sc.u < 0.94) return false;
    const [x, y] = this.lampSpot(sc);
    return Math.hypot(px - x, py - y) < sc.rect.h * 0.24;
  }
}
