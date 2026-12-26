// Suratlarning oʻlchamlari va ulardagi derazalarning oʻrni (piksel).
// Suratlar public/sahna/ papkasida: w — keng ekran, t — telefon (tik ekran).
const row = (xs, x0, x1, [y0, y1], [a, b], half) =>
  xs.map((x, i) => ({
    x0: i ? Math.round((xs[i - 1] + x) / 2) : x0,
    x1: i < xs.length - 1 ? Math.round((x + xs[i + 1]) / 2) : x1,
    y0,
    y1,
    win: [x - half, a, x + half, b],
  }));

export const SHOTS = {
  wide: {
    dir: '/sahna/w/',
    tall: false,
    hero: {
      w: 2048,
      h: 1280,
      strip: [412, 848],
      frames: 8,
      cells: row([219, 622, 1024, 1426, 1829], 0, 2048, [412, 848], [473, 762], 132),
      order: [2, 1, 3, 0, 4],
      focus: [1012, 640],
    },
  },
  tall: {
    dir: '/sahna/t/',
    tall: true,
    hero: {
      w: 1080,
      h: 2100,
      strip: [544, 1484],
      frames: 8,
      // pastki qator, keyin tepa qator
      cells: [...row([312, 768], 0, 1080, [1000, 1484], [1062, 1388], 149), ...row([312, 768], 0, 1080, [544, 1008], [614, 940], 149)],
      order: [0, 3, 2, 1],
      focus: [312, 1225],
    },
  },
};
