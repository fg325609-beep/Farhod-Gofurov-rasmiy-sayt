// Tovushlar: kalit, tugma, chiroq. Fayl yoʻq — brauzerning oʻzi yaratadi (WebAudio).
// Sayt jim ochiladi; faqat odam menyudagi tugmani bossa yoqiladi.
let ctx = null;
let on = false;
const subs = new Set();

export const ovozHolati = () => on;
/** Oʻtgan safar tovush yoqilgan boʻlsa, birinchi bosishda oʻzi tiklanadi (brauzer shuni talab qiladi). */
export function ovozTikla() {
  try {
    if (localStorage.getItem('ovoz') !== '1') return;
  } catch {
    return;
  }
  // Tugmaning oʻzi bosilsa aralashmaymiz: uning bosilishi baribir yoqadi
  window.addEventListener('pointerup', (e) => !on && !e.target.closest?.('[data-ovoz]') && ovozAlmash(), { once: true });
}
export function ovozKuzat(f) {
  subs.add(f);
  return () => subs.delete(f);
}
export function ovozAlmash() {
  on = !on;
  if (on) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) on = false;
    else {
      ctx = ctx || new C();
      ctx.resume?.();
      tovush('kalit');
    }
  }
  try {
    localStorage.setItem('ovoz', on ? '1' : '0');
  } catch {}
  subs.forEach((f) => f());
}

function noise(dur) {
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}
function hit({ freq, q = 1, dur, gain, type = 'bandpass', at = 0 }) {
  const t = ctx.currentTime + at;
  const src = noise(dur + 0.02);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}
function tone({ freq, to = freq, dur, gain, type = 'sine', at = 0 }) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.02, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const PLAY = {
  // divordagi kalit: ikki qismli «chiq»
  kalit() {
    hit({ freq: 2600, q: 2.2, dur: 0.035, gain: 0.5 });
    hit({ freq: 900, q: 1.4, dur: 0.06, gain: 0.35, at: 0.012 });
  },
  // mexanik klaviatura
  tugma() {
    hit({ freq: 3400 + Math.random() * 900, q: 1.6, dur: 0.022, gain: 0.3 });
    hit({ freq: 420 + Math.random() * 90, q: 1.1, dur: 0.07, gain: 0.34, at: 0.01 });
  },
  // lampochka yonishi: uchqun va past gʻuvillash
  yon() {
    [0, 0.05, 0.11].forEach((at) => hit({ freq: 5200, q: 0.8, dur: 0.03, gain: 0.16, at }));
    tone({ freq: 100, dur: 0.9, gain: 0.05, type: 'triangle', at: 0.1 });
    tone({ freq: 200, dur: 0.7, gain: 0.02, type: 'sine', at: 0.1 });
  },
  och() {
    tone({ freq: 190, to: 60, dur: 0.22, gain: 0.07, type: 'triangle' });
  },
  oyna() {
    hit({ freq: 700, q: 0.7, dur: 0.16, gain: 0.12 });
  },
  // kamera fokusni topganda: ikki qisqa «pi-pip»
  fokus() {
    tone({ freq: 2100, dur: 0.05, gain: 0.026 });
    tone({ freq: 2100, dur: 0.07, gain: 0.026, at: 0.085 });
  },
  tayyor() {
    tone({ freq: 660, dur: 0.16, gain: 0.05 });
    tone({ freq: 990, dur: 0.3, gain: 0.045, at: 0.11 });
  },
};
export function tovush(name) {
  if (!on || !ctx || document.hidden) return;
  try {
    PLAY[name]?.();
  } catch {}
}
