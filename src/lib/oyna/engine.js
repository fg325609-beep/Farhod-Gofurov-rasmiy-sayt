import { VERT, FRAG, COLS, ROWS } from './shader';
import { paintScreens } from './screens';
import { textColumns } from './font';
import { NAQSH, INK, hayot, mark, hash } from './patterns';

// ============================================================================
// Bino dvigateli. React bilmaydi: OynaStage unga faqat «qayerdamiz»ni aytadi
// (q — hikoya oʻrni, contact — aloqa boʻlimi), qolganini oʻzi hisoblaydi.
//   q = -1 … 0   bosh ekran (−1) hikoyaga (0) oʻtadi
//   q =  0 … 1   Rom    q = 1 … 2  Tok    q = 2 … 3  Kod    q = 3 … 4  AI
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Kamera holatlari: e — koʻz, l — nishon, f — koʻrish burchagi, s — siljish.
const FOCUS = [11, 6];
const POSES = {
  wide: [
    [-1, { e: [-8.5, 2.2, 16.5], l: [10.5, 11.4, 0], f: 54, s: [-0.34, 0.03] }],
    [-0.55, { e: [-3.5, 3.2, 12.5], l: [11.5, 9.6, 0], f: 50, s: [-0.3, 0] }],
    [0.05, { e: [10.55, 6.75, 2.05], l: [11.55, 7.42, 0], f: 46, s: [-0.34, 0] }],
    [0.85, { e: [11.25, 7.2, 1.62], l: [11.52, 7.4, 0], f: 46, s: [-0.36, 0] }],
    [1.22, { e: [16.5, 1.25, 11.5], l: [20.5, 10.4, 0], f: 58, s: [-0.36, 0] }],
    [1.88, { e: [21.5, 1.7, 14.5], l: [21.5, 10.6, 0], f: 56, s: [-0.36, 0] }],
    [2.2, { e: [23.4, 9.6, 5.6], l: [21.4, 10.4, 0], f: 50, s: [-0.42, 0] }],
    [2.88, { e: [20.2, 11.2, 6.6], l: [20.8, 11.1, 0], f: 50, s: [-0.42, 0] }],
    [3.25, { e: [9, 7.5, 46], l: [20, 11.4, 0], f: 46, s: [-0.25, 0] }],
    [4, { e: [15, 8.5, 49], l: [20, 11.4, 0], f: 46, s: [-0.25, 0] }],
  ],
  tall: [
    [-1, { e: [-3.2, 1.9, 13.5], l: [8.2, 12.8, 0], f: 62, s: [0, -0.1] }],
    [-0.55, { e: [0.5, 2.6, 11], l: [9.5, 10.5, 0], f: 58, s: [0, -0.12] }],
    [0.05, { e: [10.6, 6.9, 2.5], l: [11.56, 7.4, 0], f: 52, s: [0, -0.26] }],
    [0.85, { e: [11.1, 7.2, 2.2], l: [11.53, 7.4, 0], f: 52, s: [0, -0.27] }],
    [1.22, { e: [18.5, 1.3, 10], l: [20.5, 9.4, 0], f: 66, s: [0, -0.2] }],
    [1.88, { e: [20.5, 1.7, 13], l: [20.5, 10.2, 0], f: 64, s: [0, -0.2] }],
    [2.2, { e: [21.5, 10, 6.6], l: [20.6, 10.4, 0], f: 54, s: [0, -0.34] }],
    [2.88, { e: [20.2, 11.2, 7.4], l: [20.4, 11.1, 0], f: 54, s: [0, -0.34] }],
    [3.25, { e: [15, 8, 58], l: [20, 11.4, 0], f: 58, s: [0, -0.24] }],
    [4, { e: [18.5, 8.6, 61], l: [20, 11.4, 0], f: 58, s: [0, -0.24] }],
  ],
};
const CONTACT = {
  wide: { e: [20, 4.2, 36], l: [20, 11.4, 0], f: 48, s: [0, -0.12] },
  tall: { e: [20, 5.4, 71], l: [20, 12, 0], f: 58, s: [0, -0.25] },
};

function lerpPose(a, b, t) {
  const v = (p, q) => p.map((x, i) => mix(x, q[i], t));
  return { e: v(a.e, b.e), l: v(a.l, b.l), f: mix(a.f, b.f, t), s: v(a.s, b.s) };
}

function poseAt(list, q) {
  if (q <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    if (q <= list[i][0]) {
      const [q0, a] = list[i - 1];
      const [q1, b] = list[i];
      return lerpPose(a, b, ease((q - q0) / (q1 - q0)));
    }
  }
  return list[list.length - 1][1];
}

export class Oyna {
  constructor(canvas, { reduced = false, coarse = false } = {}) {
    this.canvas = canvas;
    this.reduced = reduced;
    this.coarse = coarse;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;

    this.q = -1;
    this.contact = false;
    this.power = false;
    this.powerAt = -1e9;
    this.now = 0;
    this.lastNow = 0;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0, on: 0, target: 0 };
    this.ripples = [];
    this.cfg = { naqsh: 'atlas', rang: 'firuza', tezlik: 1, oyna: 'brauzer' };
    this.flow = 0;
    this.text = null;
    this.idle = ['SALOM'];
    this.kodCur = 0;

    this.cur = new Float32Array(COLS * ROWS * 4);
    this.light = new Uint8Array(COLS * ROWS * 4);
    this.state = new Uint8Array(COLS * ROWS * 4);
    this.scale = Math.min(globalThis.devicePixelRatio || 1, coarse ? 1.5 : 1.35);
    this.budget = coarse ? 0.62e6 : 1.5e6;
    this.slow = 0;
    this.frames = 0;
    this.compile();
  }

  compile() {
    const { gl } = this;
    this.ext = gl.getExtension('KHR_parallel_shader_compile');
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    this.vs = mk(gl.VERTEX_SHADER, VERT);
    this.fs = mk(gl.FRAGMENT_SHADER, FRAG);
    this.prog = gl.createProgram();
    gl.attachShader(this.prog, this.vs);
    gl.attachShader(this.prog, this.fs);
    gl.linkProgram(this.prog);
    this.ready = false;
  }

  /** Shader tayyor boʻlganini tekshiradi (sahifani toʻxtatib qoʻymaydi). */
  poll() {
    if (this.ready) return true;
    const { gl, prog, ext } = this;
    if (ext && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getShaderInfoLog(this.fs) || gl.getProgramInfoLog(prog) || 'link');
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.U = {};
    [
      'uRes',
      'uTime',
      'uEye',
      'uCam',
      'uTan',
      'uShift',
      'uTok',
      'uTokOn',
      'uDusk',
      'uSide',
      'uGain',
      'uFar',
      'uLight',
      'uState',
      'uScreens',
    ].forEach((n) => {
      this.U[n] = gl.getUniformLocation(prog, n);
    });
    const tex = (unit, min, mag) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.tLight = tex(0, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    this.tState = tex(1, gl.NEAREST, gl.NEAREST);
    this.tScreens = tex(2, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paintScreens());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(this.U.uLight, 0);
    gl.uniform1i(this.U.uState, 1);
    gl.uniform1i(this.U.uScreens, 2);
    this.ready = true;
    this.resize();
    return true;
  }

  resize() {
    const { canvas, gl } = this;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    let s = this.scale;
    if (w * h * s * s > this.budget) s = Math.sqrt(this.budget / (w * h));
    this.w = Math.max(1, Math.round(w * s));
    this.h = Math.max(1, Math.round(h * s));
    this.aspect = w / h;
    if (canvas.width !== this.w || canvas.height !== this.h) {
      canvas.width = this.w;
      canvas.height = this.h;
      gl.viewport(0, 0, this.w, this.h);
    }
  }

  setPower(on) {
    if (on === this.power) return;
    this.power = on;
    this.powerAt = this.now;
  }

  say(text) {
    this.text = text && text.trim() ? text : null;
    this.textAt = this.now;
  }

  ripple(nx, ny) {
    const hit = this.pick(nx, ny);
    if (!hit) return false;
    this.ripples.push({ x: hit[0], y: hit[1], t: this.now });
    if (this.ripples.length > 5) this.ripples.shift();
    return true;
  }

  // Ekran nuqtasi → oyna (ustun, qavat).
  pick(nx, ny) {
    const c = this.cam;
    if (!c) return null;
    const x = nx * this.aspect * c.tan + c.s[0];
    const y = ny * c.tan + c.s[1];
    const d = [0, 1, 2].map((i) => c.r[i] * x + c.u[i] * y + c.d[i]);
    if (d[2] >= -1e-4) return null;
    const t = -c.e[2] / d[2];
    const px = c.e[0] + d[0] * t;
    const py = c.e[1] + d[1] * t - 0.85;
    if (px < 0 || py < 0 || px >= COLS || py >= ROWS) return null;
    return [px, py];
  }

  camera(dt) {
    const p = this.pointer;
    const k = 1 - Math.exp(-dt * 3.2);
    p.sx += (p.x - p.sx) * k;
    p.sy += (p.y - p.sy) * k;
    p.on += (p.target - p.on) * (1 - Math.exp(-dt * 6));
    const kind = this.aspect > 0.95 ? 'wide' : 'tall';
    let pose = this.contact ? CONTACT[kind] : poseAt(POSES[kind], this.q);
    if (kind === 'tall') {
      // Uzoq kadrlarda bino ekran enini toʻldirsin: planshetda kamera yaqinlashadi.
      const near = mix(1, clamp(0.47 / this.aspect, 0.58, 1), this.contact ? 1 : ss(3, 3.25, this.q));
      pose = { ...pose, e: pose.e.map((v, i) => pose.l[i] + (v - pose.l[i]) * near) };
    }
    const dist = Math.hypot(pose.e[0] - pose.l[0], pose.e[1] - pose.l[1], pose.e[2] - pose.l[2]);
    const sway = this.reduced ? 0 : 1;
    const amp = dist * 0.045 * sway;
    const e = [
      pose.e[0] + p.sx * amp + Math.sin(this.now * 0.23) * dist * 0.006 * sway,
      pose.e[1] + p.sy * amp * 0.6 + Math.sin(this.now * 0.31) * dist * 0.004 * sway,
      pose.e[2],
    ];
    const l = pose.l;
    let d = [l[0] - e[0], l[1] - e[1], l[2] - e[2]];
    let n = Math.hypot(...d);
    d = d.map((v) => v / n);
    let r = [-d[2], 0, d[0]];
    n = Math.hypot(...r);
    r = r.map((v) => v / n);
    const u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];
    let f = pose.f;
    // Oʻrtacha nisbatlarda (planshet) bino sigʻishi uchun burchakni kengaytiramiz.
    if (kind === 'wide' && this.aspect < 1.5) f *= mix(1.22, 1, clamp((this.aspect - 0.95) / 0.55));
    this.cam = { e, r, u, d, tan: Math.tan((f * Math.PI) / 360), s: pose.s };
  }

  // Har bir oynaning yangi rangi va holati.
  lights(dt) {
    const { q, now, cur, light, state, cfg } = this;
    const t = this.reduced ? 6 : now;
    this.flow += dt * cfg.tezlik;
    const heroK = 1 - ss(-0.62, -0.3, q);
    const rom = q < -0.3 ? 1 - ss(-0.42, -0.3, q) : ss(0.08, 0.72, q);
    const tok = ss(0.98, 1.82, q) * 33 + (q > 1.82 ? 4 : 0);
    const inKod = q > 2.0 && q < 3.12;
    const kodT = cfg.oyna === 'brauzer' ? ss(2.05, 2.5, q) * (1 - ss(2.98, 3.2, q)) : 0;
    this.kodCur = this.reduced ? kodT : this.kodCur + (kodT - this.kodCur) * (1 - Math.exp(-dt * 5));
    const kod = this.contact || q < 2 ? 0 : this.kodCur;
    const marks = [
      ['ai', 'firuza'],
      ['play', 'anor'],
      ['kod', 'zarhal'],
    ];
    const mi = marks[Math.floor(t / 3.2) % 3];
    let fast = this.reduced ? 1 : 1 - Math.exp(-dt * 10);
    const since = now - this.powerAt;

    let cols = null;
    let scroll = 0;
    if (this.contact) {
      const msg = this.text || this.idle[Math.floor(t / 4.5) % this.idle.length];
      if (msg !== this.msg) {
        this.msg = msg;
        this.msgCols = textColumns(msg);
        this.msgAt = now;
      }
      cols = this.msgCols;
      const room = COLS - 2;
      if (cols.length > room) {
        const span = cols.length + 10;
        fast = 1; // yuguruvchi satr aniq koʻrinsin
        scroll = this.reduced ? 0 : ((now - this.msgAt) * 6) % span;
      }
    }

    const hit = p2(this);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const k = (j * COLS + i) * 4;
        const rnd = hash(i + 3, j + 5);
        let c;
        let on = 1;
        if (this.contact) {
          const top = 15 - j;
          let lit = 0;
          if (cols && top >= 0 && top < 7) {
            if (cols.length > COLS - 2) {
              const x = Math.floor(i + scroll) - 3;
              const xx = ((x % (cols.length + 10)) + cols.length + 10) % (cols.length + 10);
              lit = cols[xx] ? cols[xx][top] : 0;
            } else {
              const x = i - Math.floor((COLS - cols.length) / 2);
              const born = this.reduced ? 1 : clamp((now - this.msgAt) * 26 - x);
              lit = cols[x] ? cols[x][top] * born : 0;
            }
          }
          if (lit > 0) c = [...(top < 3 ? INK.ganch : top < 5 ? INK.zarhal : INK.anor), 1.0 * lit];
          else c = [...INK.lojuvard, rnd > 0.8 && (j < 6 || j > 17) ? 0.22 : 0];
        } else if (q < -0.3) {
          c = NAQSH.atlas(i, j, t * 0.35, 'firuza', 1);
          // yoqilish toʻlqini: chap pastdan oʻngga va yuqoriga
          const delay = i * 0.028 + j * 0.05 + rnd * 0.45;
          if (this.power) {
            const x = since - delay;
            on = x < 0 ? 0 : x < 0.32 && !this.reduced ? (Math.sin(x * 90 + rnd * 40) > 0.1 ? 0.9 : 0.12) : 1;
          } else on = since > rnd * 0.4 ? 0 : 1;
          on *= heroK > rnd * 0.92 ? 1 : 0;
        } else if (q < 0.98) {
          // ustaxona: faqat bitta-ikkita chiroq
          const dx = i - FOCUS[0];
          const dy = j - FOCUS[1];
          c = [...INK.iliq, dx === 0 && dy === 0 ? 0.62 * ss(0.55, 0.8, q) : rnd > 0.9 && i > 12 ? 0.14 : 0];
        } else if (q < 2.0) {
          const rx = Math.floor((i + 0.5) / 5 + 0.5) * 5;
          const path = Math.abs(rx - 20) * 0.38 + j + 0.9 + Math.abs(i + 0.5 - rx) * 1.1;
          c = hayot(i, j, t);
          if (c[3] === 0 && rnd > 0.55) c = [...INK.iliq, 0.45];
          const lead = tok - path;
          on = lead > 0 ? 1 : 0;
          if (lead > 0 && lead < 1.4 && !this.reduced) c = [...INK.ganch, 1];
        } else if (inKod) {
          c = NAQSH[cfg.naqsh](i, j, this.flow, cfg.rang, 1);
          if (cfg.oyna === 'brauzer') c = [c[0], c[1], c[2], 0.3 + c[3] * 0.7];
        } else {
          c = mark(mi[0], i, j, t, mi[1]);
        }

        let r = c[0];
        let g = c[1];
        let b = c[2];
        let a = c[3] * on;

        if (hit && (this.power || q > -0.3)) {
          const d2 = (i + 0.5 - hit[0]) ** 2 + (j + 0.5 - hit[1]) ** 2;
          const h =
            Math.exp(-d2 * (q > -0.4 && q < 1 && !this.contact ? 3.2 : 0.42)) *
            this.pointer.on *
            (q > -0.4 && q < 0.9 && !this.contact ? 0.45 : 1);
          if (h > 0.02) {
            if (a < 0.2) {
              r = INK.iliq[0];
              g = INK.iliq[1];
              b = INK.iliq[2];
            }
            a = Math.max(a, h);
          }
        }
        for (const rp of this.ripples) {
          const age = now - rp.t;
          if (age > 2.2) continue;
          const d = Math.hypot(i + 0.5 - rp.x, j + 0.5 - rp.y);
          const ring = Math.exp(-((d - age * 13) ** 2) * 0.55) * (1 - age / 2.2);
          if (ring > 0.04) {
            r = mix(r, 1, ring);
            g = mix(g, 0.95, ring);
            b = mix(b, 0.86, ring);
            a = Math.max(a, ring);
          }
        }

        // rang oʻzgarishi: oʻchiq oyna yangi rangni darhol oladi
        const ck = cur[k + 3] < 0.05 ? 1 : fast;
        cur[k] += (r - cur[k]) * ck;
        cur[k + 1] += (g - cur[k + 1]) * ck;
        cur[k + 2] += (b - cur[k + 2]) * ck;
        cur[k + 3] += (a - cur[k + 3]) * (on > 0 && on < 1 ? Math.min(1, fast * 3) : fast);
        light[k] = clamp(cur[k]) * 255;
        light[k + 1] = clamp(cur[k + 1]) * 255;
        light[k + 2] = clamp(cur[k + 2]) * 255;
        light[k + 3] = clamp(cur[k + 3]) * 255;

        const far = Math.hypot(i - FOCUS[0], (j - FOCUS[1]) * 1.2);
        const romC = q < -0.3 || q > 0.95 || this.contact ? 1 : q < -0.3 ? rom : clamp(rom * (1 + 0.55) - Math.min(far * 0.09, 0.55));
        const kd = Math.hypot(i - 21, j - 10) * 0.05;
        const kodC = clamp(kod * (1 + 0.8) - Math.min(kd, 0.6) - rnd * 0.2);
        state[k] = romC * 255;
        state[k + 1] = kodC * 255;
        state[k + 2] = (i === FOCUS[0] && j === FOCUS[1] ? 0.72 : 0.15 + 0.75 * hash(i + 31, j + 2)) * 255;
        state[k + 3] = 255;
      }
    }
    this.u = {
      tok,
      tokOn: this.contact ? 0 : ss(0.86, 1.02, q) * (1 - ss(2.0, 2.16, q)),
      dusk: this.contact ? 0.16 : mix(1, 0.12, ss(-0.8, 0.1, q)),
      gain: this.contact ? 2.5 : q < -0.3 ? 1.85 : mix(1.55, 2.4, ss(3.05, 3.3, q)),
      far: this.contact ? 1 : ss(3.05, 3.3, q),
      side: this.contact ? 0 : q < -0.3 ? (this.power ? ss(0.3, 1.6, since) : 0) * heroK : ss(1.3, 1.8, q),
    };
  }

  step(dt) {
    this.now += dt;
    this.camera(dt);
    this.lights(dt);
  }

  draw() {
    const { gl, U, cam, u } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.light);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.state);
    gl.uniform2f(U.uRes, this.w, this.h);
    gl.uniform1f(U.uTime, this.reduced ? 6 : this.now % 600);
    gl.uniform3f(U.uEye, cam.e[0], cam.e[1], cam.e[2]);
    gl.uniformMatrix3fv(U.uCam, false, [...cam.r, ...cam.u, ...cam.d]);
    gl.uniform1f(U.uTan, cam.tan);
    gl.uniform2f(U.uShift, cam.s[0], cam.s[1]);
    gl.uniform1f(U.uTok, u.tok);
    gl.uniform1f(U.uTokOn, u.tokOn);
    gl.uniform1f(U.uDusk, u.dusk);
    gl.uniform1f(U.uSide, u.side);
    gl.uniform1f(U.uGain, u.gain);
    gl.uniform1f(U.uFar, u.far);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Sekin qurilmada piksel sonini bosqichma-bosqich kamaytiradi. */
  govern(ms) {
    if (ms > 400) return;
    this.frames++;
    this.slow = this.slow * 0.93 + ms * 0.07;
    if (this.frames < 40) return;
    if (this.slow > 24 && this.budget > 0.16e6) {
      this.budget *= 0.72;
      this.frames = 0;
      this.slow = 16;
      this.resize();
    }
  }

  destroy() {
    const e = this.gl.getExtension('WEBGL_lose_context');
    if (e) e.loseContext();
  }
}

function p2(o) {
  if (o.pointer.on < 0.02 || !o.cam) return null;
  return o.pick(o.pointer.x, o.pointer.y);
}
