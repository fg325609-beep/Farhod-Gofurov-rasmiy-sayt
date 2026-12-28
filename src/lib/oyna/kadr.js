// ============================================================================
// Kadrlar: oldindan suratga olingan kino. Skroll qayerda boʻlsa, oʻsha kadr chiqadi.
// Fayllar avval siyrak (har 8-kadr), keyin zich yuklanadi — sahna darhol jonlanadi.
// Ochilgan suratlar xotirani toʻldirmasin deb faqat joriy kadr atrofida saqlanadi.
// ============================================================================

const AHEAD = [0, 1, 2, -1, 3, 4, -2, 5, 6, 7, 8]; // skroll yoʻnalishidagi kadrlar oldin ochiladi
const pad = (i) => String(i).padStart(3, '0');

/** Trafik tejash rejimi yoki sekin internet: faqat har 4-kadr yuklanadi. */
const slowNet = () => {
  const c = typeof navigator !== 'undefined' && navigator.connection;
  return !!c && (c.saveData || /(^|-)[23]g$/.test(c.effectiveType || ''));
};

function levels(n) {
  const seen = new Set();
  const out = [];
  const put = (i, level) => {
    if (i < 0 || i >= n || seen.has(i)) return;
    seen.add(i);
    out.push([i, level]);
  };
  put(0, 0);
  put(n - 1, 0);
  (slowNet() ? [8, 4] : [8, 4, 2, 1]).forEach((step, level) => {
    for (let i = 0; i < n; i += step) put(i, level);
  });
  return out;
}

export class Kadrlar {
  constructor({ dir, all, half = false, cap = 24 }) {
    const n = half ? Math.ceil(all / 2) : all;
    this.dir = dir;
    this.n = n;
    this.all = all;
    this.cap = cap;
    this.blobs = new Array(n);
    this.bmp = new Map();
    this.busy = new Set();
    this.todo = levels(n);
    this.far = 9;
    this.at = 0;
    this.dirSign = 1;
  }

  url(i) {
    return `${this.dir}${pad(Math.round((i * (this.all - 1)) / (this.n - 1)))}.webp`;
  }

  /** Joriy oʻrin (0…1): kerakli kadrlarni ochadi, uzoqdagilarini boʻshatadi. */
  seek(u) {
    const c = Math.round(Math.min(1, Math.max(0, u)) * (this.n - 1));
    if (c !== this.at) this.dirSign = c > this.at ? 1 : -1;
    this.at = c;
    if (this.far > 1.6) {
      this.rest();
      return;
    }
    // Qoʻshni boʻlimning kinosi faqat birinchi kadrlarini tayyorlab turadi
    const near = this.far < 1;
    for (const k of near ? AHEAD : AHEAD.slice(0, 4)) {
      if (this.busy.size >= 3) break;
      const i = c + k * this.dirSign;
      if (this.blobs[i] && !this.bmp.has(i) && !this.busy.has(i)) this.open(i);
    }
    // Yaqin kadrlar hali yuklanmagan boʻlsa — siyraklaridan eng yaqini
    if (!this.nearest(c) && this.busy.size < 3) {
      for (let d = 1; d < this.n; d++) {
        const i = this.blobs[c - d] ? c - d : c + d;
        if (this.blobs[i] && !this.busy.has(i)) {
          this.open(i);
          break;
        }
      }
    }
    const cap = near ? this.cap : Math.ceil(this.cap / 4);
    while (this.bmp.size > cap) {
      let worst = -1;
      let max = -1;
      for (const i of this.bmp.keys()) {
        const d = Math.abs(i - c);
        if (d > max) {
          max = d;
          worst = i;
        }
      }
      this.bmp.get(worst).close?.();
      this.bmp.delete(worst);
    }
  }

  async open(i) {
    this.busy.add(i);
    try {
      let img;
      if (window.createImageBitmap) img = await createImageBitmap(this.blobs[i]);
      else {
        img = new Image();
        img.src = URL.createObjectURL(this.blobs[i]);
        await img.decode();
      }
      this.bmp.set(i, img);
    } catch {
      this.blobs[i] = undefined;
    }
    this.busy.delete(i);
  }

  nearest(c) {
    if (this.bmp.has(c)) return this.bmp.get(c);
    let best = null;
    let min = 1e9;
    for (const [i, img] of this.bmp) {
      const d = Math.abs(i - c);
      if (d < min) {
        min = d;
        best = img;
      }
    }
    return best;
  }
  get() {
    return this.nearest(this.at);
  }
  rest() {
    if (!this.bmp.size) return;
    this.bmp.forEach((b) => b.close?.());
    this.bmp.clear();
  }
}

/** Yuklash navbati: ekranga eng yaqin sahnaning eng kerakli kadrlari birinchi. */
export class Navbat {
  constructor(limit = 6) {
    this.limit = limit;
    this.live = 0;
    this.sets = [];
    this.dead = false;
    this.full = false; // sinov uchun: hammasi yuklansin
  }
  add(set) {
    this.sets.push(set);
    this.pump();
    return set;
  }
  next() {
    let best = null;
    let min = 1e9;
    for (const s of this.sets) {
      if (!s.todo.length) continue;
      // Uzoqdagi boʻlimlar siyrak yuklanadi, zich kadrlar mehmon yaqinlashganda olinadi (trafik tejaladi)
      if (!this.full && s.todo[0][1] >= 2 && s.far > 1.2) continue;
      const cost = s.todo[0][1] + s.far * 1.7;
      if (cost < min) {
        min = cost;
        best = s;
      }
    }
    return best;
  }
  pump() {
    while (!this.dead && this.live < this.limit) {
      const s = this.next();
      if (!s) return;
      // Navbatdagi kadrlar ichidan joriy oʻringa yaqinrogʻi oldin olinadi
      const level = s.todo[0][1];
      let k = 0;
      let min = 1e9;
      for (let j = 0; j < s.todo.length && s.todo[j][1] === level; j++) {
        const d = Math.abs(s.todo[j][0] - s.at);
        if (d < min) {
          min = d;
          k = j;
        }
      }
      const [[i]] = s.todo.splice(k, 1);
      this.live += 1;
      this.take(s, i, 1).finally(() => {
        this.live -= 1;
        this.pump();
      });
    }
  }
  async take(s, i, again) {
    try {
      const res = await fetch(s.url(i), { priority: 'low' });
      if (!res.ok) throw new Error(String(res.status));
      s.blobs[i] = await res.blob();
    } catch {
      if (again && !this.dead) await this.take(s, i, again - 1);
    }
  }
  stop() {
    this.dead = true;
    this.sets.forEach((s) => s.rest());
  }
}

let sheet = null;

/**
 * Kadrni joylaydi. box — boʻlim chegarasi [chap, tepa, oʻng, past]: kadrning unga yetmagan
 * tomonlari yumshoq eriydi (kesilgan chiziq koʻrinmaydi), yetgan tomonlari toza kesiladi.
 * low — shu balandlikka kelganda surat butunlay erib boʻladi (boʻlim tugaydigan joy).
 */
export function blit(g, img, r, box, a = 1, low = Infinity) {
  const { x, y, w, h } = r;
  const melt = low < y + h;
  const left = x > box[0] + 10;
  const right = x + w < box[2] - 10;
  const top = y > box[1] + 6;
  const bottom = y + h < box[3] - 6;
  g.globalAlpha = a;
  if (!left && !right && !top && !bottom && !melt) {
    g.drawImage(img, x, y, w, h);
    g.globalAlpha = 1;
    return;
  }
  if (!sheet) sheet = document.createElement('canvas');
  if (sheet.width !== img.width || sheet.height !== img.height) {
    sheet.width = img.width;
    sheet.height = img.height;
  }
  const s = sheet.getContext('2d');
  s.globalCompositeOperation = 'copy';
  s.drawImage(img, 0, 0);
  s.globalCompositeOperation = 'destination-in';
  const fade = (x1, y1, m, from, to) => {
    const f = s.createLinearGradient(0, 0, x1, y1);
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
      const v = t * t * (3 - 2 * t);
      if (from) f.addColorStop(t * m, `rgba(0,0,0,${v})`);
      if (to) f.addColorStop(1 - t * m, `rgba(0,0,0,${v})`);
    });
    s.fillStyle = f;
    s.fillRect(0, 0, img.width, img.height);
  };
  if (left || right) fade(img.width, 0, Math.min(0.1, 130 / w), left, right);
  if (top || bottom) fade(0, img.height, Math.min(0.14, 90 / h), top, bottom);
  if (melt) {
    const end = ((low - y) / h) * img.height;
    const f = s.createLinearGradient(0, end - (150 / h) * img.height, 0, end);
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => f.addColorStop(t, `rgba(0,0,0,${1 - t * t * (3 - 2 * t)})`));
    s.fillStyle = f;
    s.fillRect(0, 0, img.width, img.height);
  }
  g.drawImage(sheet, x, y, w, h);
  g.globalAlpha = 1;
}
