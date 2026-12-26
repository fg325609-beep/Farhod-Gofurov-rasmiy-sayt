// Oynalar brauzerga aylanganda ichida koʻrinadigan 8 ta ekran (kod, sayt,
// chat, grafik, telefon, forma, galereya, video) — bitta teksturada chiziladi.
const C = {
  bg: '#0a1238',
  panel: '#141f5a',
  line: '#27357c',
  gan: '#f2eee6',
  dim: '#8d97cf',
  fir: '#43d1c6',
  zar: '#edb84e',
  anr: '#e5484d',
};

function rr(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  g.fill();
}

const PAINT = [
  // kod muharriri
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.bg);
    rr(g, 0, 0, 26, 256, 0, '#0e1746');
    const cols = [C.fir, C.gan, C.zar, C.anr, C.dim];
    const rows = [
      [0, 60, 40],
      [1, 48, 70, 22],
      [2, 36, 52],
      [2, 82, 28],
      [2, 30, 30, 50],
      [1, 24],
      [0, 20],
      [0, 74, 40],
      [1, 58, 34, 26],
      [2, 90],
      [1, 40, 20],
      [0, 18],
    ];
    rows.forEach((r, i) => {
      let x = 40 + r[0] * 16;
      r.slice(1).forEach((w, k) => {
        rr(g, x, 16 + i * 19, w, 8, 3, cols[(i * 2 + k) % cols.length]);
        x += w + 8;
      });
      rr(g, 9, 18 + i * 19, 8, 4, 2, C.line);
    });
  },
  // sayt
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.gan);
    rr(g, 16, 14, 34, 9, 4, C.bg);
    [150, 180, 210].forEach((x) => rr(g, x, 16, 22, 5, 2, '#9aa3cc'));
    rr(g, 16, 46, 120, 22, 4, C.bg);
    rr(g, 16, 74, 92, 22, 4, C.bg);
    rr(g, 16, 108, 104, 6, 3, '#9aa3cc');
    rr(g, 16, 120, 84, 6, 3, '#9aa3cc');
    rr(g, 16, 138, 56, 20, 10, C.anr);
    rr(g, 152, 44, 88, 116, 12, C.fir);
    rr(g, 168, 64, 56, 56, 28, C.zar);
    [0, 1, 2].forEach((i) => rr(g, 16 + i * 77, 180, 69, 60, 8, ['#c9d1f2', '#f0d49a', '#bfe9e4'][i]));
  },
  // chat
  (g) => {
    rr(g, 0, 0, 256, 256, 0, '#0a0a12');
    rr(g, 96, 24, 144, 34, 14, C.zar);
    rr(g, 16, 74, 168, 12, 6, C.gan);
    rr(g, 16, 94, 190, 12, 6, C.gan);
    rr(g, 16, 114, 120, 12, 6, C.gan);
    rr(g, 128, 146, 112, 32, 14, C.zar);
    rr(g, 16, 192, 96, 12, 6, C.fir);
    rr(g, 16, 222, 224, 24, 12, '#22222e');
    rr(g, 216, 225, 18, 18, 9, C.zar);
  },
  // grafik
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.panel);
    [0, 1, 2].forEach((i) => rr(g, 14 + i * 78, 14, 70, 48, 8, C.bg));
    [C.fir, C.zar, C.anr].forEach((c, i) => rr(g, 24 + i * 78, 34, 38, 14, 4, c));
    rr(g, 14, 74, 226, 168, 10, C.bg);
    [40, 62, 54, 88, 76, 110, 126].forEach((h, i) => rr(g, 30 + i * 29, 226 - h, 18, h, 5, i === 6 ? C.zar : C.fir));
  },
  // telefon ekranlari
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.fir);
    [28, 138].forEach((x, i) => {
      rr(g, x, 26, 92, 204, 18, C.bg);
      rr(g, x + 7, 34, 78, 188, 12, i ? C.gan : C.panel);
      rr(g, x + 14, 46, 50, 12, 5, i ? C.bg : C.gan);
      rr(g, x + 14, 68, 64, 56, 8, i ? C.zar : C.anr);
      [134, 152, 170].forEach((y) => rr(g, x + 14, y, 64, 10, 5, i ? '#c9cfe8' : C.line));
      rr(g, x + 14, 192, 64, 18, 9, i ? C.anr : C.zar);
    });
  },
  // forma
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.zar);
    rr(g, 44, 30, 168, 196, 14, C.gan);
    rr(g, 62, 48, 92, 14, 5, C.bg);
    [82, 118, 154].forEach((y) => rr(g, 62, y, 132, 24, 7, '#d8dcf0'));
    [82, 118].forEach((y, i) => rr(g, 72, y + 8, [58, 78][i], 8, 4, C.bg));
    rr(g, 62, 190, 132, 24, 12, C.bg);
  },
  // galereya
  (g) => {
    rr(g, 0, 0, 256, 256, 0, C.bg);
    const cs = [C.anr, C.fir, C.gan, C.zar, C.line, C.anr, C.gan, C.fir, C.zar];
    for (let i = 0; i < 9; i++) {
      const x = 14 + (i % 3) * 78;
      const y = 14 + Math.floor(i / 3) * 78;
      rr(g, x, y, 70, 70, 6, cs[i]);
      g.fillStyle = 'rgba(10,18,56,0.35)';
      g.beginPath();
      g.moveTo(x + 35, y + 10);
      g.lineTo(x + 60, y + 35);
      g.lineTo(x + 35, y + 60);
      g.lineTo(x + 10, y + 35);
      g.fill();
    }
  },
  // video montaj
  (g) => {
    rr(g, 0, 0, 256, 256, 0, '#0a0f2c');
    rr(g, 14, 14, 228, 130, 8, C.anr);
    g.fillStyle = C.gan;
    g.beginPath();
    g.moveTo(112, 52);
    g.lineTo(156, 79);
    g.lineTo(112, 106);
    g.fill();
    rr(g, 70, 122, 116, 10, 5, C.gan);
    [
      [14, 90, C.fir],
      [108, 60, C.zar],
      [172, 70, C.fir],
    ].forEach(([x, w, c]) => rr(g, x, 160, w, 24, 5, c));
    [
      [14, 50, C.line],
      [68, 110, C.anr],
      [182, 60, C.line],
    ].forEach(([x, w, c]) => rr(g, x, 190, w, 18, 5, c));
    for (let i = 0; i < 38; i++) rr(g, 14 + i * 6, 228 - ((i * 37) % 13), 3, 4 + ((i * 37) % 13) * 1.4, 1, C.dim);
    rr(g, 132, 152, 3, 92, 1, C.gan);
  },
];

export function paintScreens() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const g = cv.getContext('2d');
  PAINT.forEach((fn, i) => {
    g.save();
    g.translate((i % 4) * 256, Math.floor(i / 4) * 256);
    g.beginPath();
    g.rect(0, 0, 256, 256);
    g.clip();
    fn(g);
    g.restore();
  });
  return cv;
}
