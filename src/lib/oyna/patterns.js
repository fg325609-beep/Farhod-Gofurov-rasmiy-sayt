import { COLS, ROWS } from './shader';

// Oynalar bilan chiziladigan naqshlar. Har bir funksiya (ustun, qavat, vaqt)
// uchun [r, g, b, yorugʻlik] qaytaradi (0…1).
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export const INK = {
  firuza: hex('#43d1c6'),
  zarhal: hex('#f0a93a'),
  anor: hex('#ee3f46'),
  ganch: hex('#fff1dc'),
  lojuvard: hex('#4a6cff'),
  iliq: hex('#ffc27a'),
};

export function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
}

const mod = (a, n) => ((a % n) + n) % n;
const OFF = [0.35, 0.45, 0.9, 0.0];

// Atlas (ikat): ichma-ich romblar, chetlari ip boʻyicha siljigan.
export function atlas(i, j, t, main = 'firuza', flow = 1) {
  const w = 13;
  const h = 15;
  const feather = (hash(i, 3) - 0.5) * 1.7;
  const col = Math.floor((i + 0.5) / w);
  const x = mod(i + 0.5, w) - w / 2;
  const y = mod(j + 0.5 + feather + t * 0.55 * flow + (mod(col, 2) ? h / 2 : 0), h) - h / 2;
  const d = Math.abs(x) / (w / 2) + Math.abs(y) / (h / 2);
  const second = main === 'zarhal' ? 'firuza' : 'zarhal';
  if (d < 0.2) return [...INK[main === 'anor' ? 'ganch' : 'anor'], 1];
  if (d < 0.42) return [...INK[second], 0.95];
  if (d < 0.6) return OFF;
  if (d < 0.8) return [...INK.ganch, 0.8];
  if (d < 1.0) return [...INK[main], 0.95];
  if (Math.abs(x) > w / 2 - 0.9 && Math.abs(y) < 1.6) return [...INK[main === 'anor' ? 'zarhal' : 'anor'], 0.8];
  return OFF;
}

// Panjara: diagonal toʻr.
export function panjara(i, j, t, main = 'zarhal', flow = 1) {
  const s = t * 0.8 * flow;
  const a = mod(i + j + s, 7);
  const b = mod(i - j + s, 7);
  if (a < 1 && b < 1) return [...INK.ganch, 1];
  if (a < 1.05 || b < 1.05) return [...INK[main], 0.95];
  if (Math.abs(a - 4) < 0.6 && Math.abs(b - 4) < 0.6) return [...INK[main === 'firuza' ? 'zarhal' : 'firuza'], 0.85];
  return OFF;
}

// Toʻlqin: qator-qator tok.
export function tolqin(i, j, t, main = 'firuza', flow = 1) {
  const y = ROWS / 2 + Math.sin(i * 0.34 + t * 1.6 * flow) * 4.2 + Math.sin(i * 0.13 - t * 0.9 * flow) * 3.2;
  const d = Math.abs(j + 0.5 - y);
  if (d < 1.1) return [...INK.ganch, 1];
  if (d < 2.6) return [...INK[main], 0.95];
  if (d < 4.2) return [...INK[main === 'zarhal' ? 'anor' : 'zarhal'], 0.55];
  return OFF;
}

export const NAQSH = { atlas, panjara, tolqin };

// Oddiy oqshom: odamlar uyda.
export function hayot(i, j, t) {
  const r = hash(i, j);
  const slow = Math.sin(t * 0.13 + r * 80) > -0.55 ? 1 : 0;
  const on = r > 0.34 ? 1 : 0;
  const c = r > 0.93 ? INK.firuza : r > 0.86 ? INK.anor : INK.iliq;
  return [...c, on * slow * (0.5 + 0.5 * hash(i + 9, j))];
}

const MARK = {
  ai: [
    '..###...#####',
    '.#...#....#..',
    '#.....#...#..',
    '#.....#...#..',
    '#######...#..',
    '#.....#...#..',
    '#.....#...#..',
    '#.....#...#..',
    '#.....#.#####',
  ],
  play: [
    '##.........',
    '####.......',
    '######.....',
    '########...',
    '##########.',
    '###########',
    '##########.',
    '########...',
    '######.....',
    '####.......',
    '##.........',
  ],
  kod: [
    '...#.....##.#...',
    '..#......##..#..',
    '.#......##....#.',
    '#.......##.....#',
    '#......##......#',
    '.#.....##.....#.',
    '..#...##.....#..',
    '...#..##....#...',
  ],
};

/** Belgi (AI, ▶, </>) — bino markazida, atrofida yurib turgan «agent» chiroqlari. */
export function mark(name, i, j, t, ink) {
  const rows = MARK[name];
  const w = rows[0].length;
  const h = rows.length;
  const x = i - Math.round((COLS - w) / 2);
  const y = Math.round((ROWS + h) / 2) - 1 - j;
  if (rows[y] && rows[y][x] === '#') return [...INK[ink], 1];
  // tashqi halqa boʻylab aylanuvchi uchta nuqta
  const cx = i + 0.5 - COLS / 2;
  const cy = (j + 0.5 - ROWS / 2) * 1.35;
  const rad = Math.hypot(cx, cy);
  if (Math.abs(rad - 13.6) < 0.75) {
    const an = Math.atan2(cy, cx);
    for (let k = 0; k < 3; k++) {
      const d = mod(an - t * 0.9 - (k * Math.PI * 2) / 3, Math.PI * 2);
      const tail = Math.max(0, 1 - (Math.PI * 2 - d) / 1.25);
      if (tail > 0) return [...INK[['firuza', 'zarhal', 'anor'][k]], 0.2 + 0.8 * tail * tail];
    }
  }
  const r = hash(i * 1.7, j * 2.3);
  return [...INK.iliq, r > 0.86 && rad > 14.5 ? 0.16 : 0];
}
