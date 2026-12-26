// ============================================================================
// «OYNA» — bitta uchburchakda chizilgan butun bir bino.
//
// Model ham, tekstura-surat ham yoʻq: har bir piksel uchun kameradan nur
// chiqadi va shu nur bilan bino, romlar, xonalar, osmon hisoblanadi.
//   • Bino — oddiy quti; nur qaysi oynaga tushgani analitik topiladi.
//   • Har bir oynaning ichida haqiqiy chuqurlikdagi xona bor
//     (interior mapping): devor, shift, gilam, chiroq, parda, jihoz.
//   • uLight — 40×22 lik tekstura: har bir oynaning rangi va yorugʻligi.
//     Shu sabab bino ekran boʻla oladi: naqsh, belgi, matn koʻrsatadi.
//   • uState — oynaning holati: r rom yigʻilishi, g brauzerga aylanish, b parda.
// ============================================================================

export const COLS = 40;
export const ROWS = 22;

export const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uEye;
uniform mat3 uCam;
uniform float uTan;
uniform vec2 uShift;
uniform float uTok;
uniform float uTokOn;
uniform float uDusk;
uniform float uSide;
uniform float uGain; // chiroqlar kuchi
uniform float uFar;  // 1 — bino uzoqdan «ekran» sifatida koʻrinadi
uniform sampler2D uLight;
uniform sampler2D uState;
uniform sampler2D uScreens;
out vec4 outColor;

const vec2 N = vec2(${COLS}.0, ${ROWS}.0);
const float DEEP = 8.0;
const float BASE = 0.85;
const vec2 W0 = vec2(0.17, 0.22);
const vec2 W1 = vec2(0.83, 0.84);
const float REC = 0.11;
const float FR = 0.045;

const vec3 LOJ = vec3(0.0040, 0.0110, 0.0844);
const vec3 TUN = vec3(0.0021, 0.0048, 0.0331);
const vec3 GAN = vec3(0.888, 0.855, 0.791);
const vec3 FIR = vec3(0.056, 0.638, 0.565);
const vec3 ZAR = vec3(0.847, 0.479, 0.076);
const vec3 ANR = vec3(0.783, 0.065, 0.074);

float h11(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float box(float x, float lo, float hi, float w) {
  return smoothstep(lo - w, lo + w, x) * (1.0 - smoothstep(hi - w, hi + w, x));
}
float loz(vec2 q, vec2 c, vec2 r) { vec2 d = abs(q - c) / r; return d.x + d.y; }

// ---------------------------------------------------------------- osmon ---
vec3 skyBase(vec3 rd) {
  float h = max(rd.y, 0.0);
  float az = atan(rd.x, -rd.z);
  float sun = exp(-pow((az + 0.75) * 0.95, 2.0));
  vec3 hor = mix(vec3(0.016, 0.040, 0.170), mix(vec3(0.030, 0.052, 0.235), vec3(0.84, 0.25, 0.085), sun), uDusk);
  vec3 mid = mix(LOJ * 1.15, mix(vec3(0.0085, 0.021, 0.142), vec3(0.052, 0.040, 0.185), sun * 0.9), uDusk);
  vec3 c = mix(hor, mid, smoothstep(0.0, 0.26, h));
  c = mix(c, TUN * 1.2, smoothstep(0.18, 0.85, h));
  c += uDusk * vec3(0.95, 0.42, 0.10) * sun * exp(-h * 16.0) * 0.55;
  return c;
}

vec3 sky(vec3 rd) {
  vec3 c = skyBase(rd);
  float az = atan(rd.x, -rd.z);
  vec2 sp = vec2(az * 60.0, rd.y * 70.0);
  vec2 si = floor(sp);
  float sh = h21(si + 7.0);
  if (sh > 0.965) {
    vec2 sf = fract(sp) - 0.5 - (vec2(h21(si), h21(si + 3.0)) - 0.5) * 0.6;
    float tw = 0.6 + 0.4 * sin(uTime * (0.6 + sh) + sh * 90.0);
    c += vec3(0.75, 0.85, 1.0) * smoothstep(0.09, 0.0, length(sf)) * tw * smoothstep(0.10, 0.5, rd.y) * 0.55;
  }
  // Uzoqdagi shahar: ikki qatlam siluet va mayda chiroqlar.
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float x = az * (15.0 + fk * 11.0) + 3.7 * fk;
    float id = floor(x);
    float top = (0.030 + 0.075 * pow(h11(id + 11.0 * fk), 1.6)) * (1.25 - 0.45 * fk);
    if (rd.y < top && rd.y > -0.02) {
      vec3 bc = mix(skyBase(vec3(rd.x, 0.02, rd.z)), vec3(0.006, 0.011, 0.058), 0.74 + 0.20 * fk);
      vec2 g = vec2(fract(x) * 9.0, rd.y * 190.0);
      float lit = step(0.70, h21(floor(g) + id * 17.0));
      vec2 gf = fract(g);
      float m = box(gf.x, 0.25, 0.75, 0.12) * box(gf.y, 0.25, 0.75, 0.12) * lit;
      m *= box(fract(x), 0.06, 0.94, 0.02);
      bc += mix(vec3(1.0, 0.55, 0.22), FIR, step(0.86, h21(floor(g) + 5.0))) * m * 0.30;
      c = bc;
    }
  }
  return c;
}

// ---------------------------------------------------------------- atlas ---
vec3 ikat(vec2 p) {
  float th = floor(p.x * 46.0);
  p.y += (h11(th) - 0.5) * 0.13;
  vec2 q = vec2(fract(p.x) , fract(p.y));
  vec3 c = LOJ * 3.0;
  float L = loz(q, vec2(0.5), vec2(0.47, 0.50));
  if (L < 1.0) c = FIR;
  if (L < 0.80) c = GAN;
  if (L < 0.56) c = LOJ * 2.4;
  if (L < 0.40) c = ZAR;
  if (L < 0.17) c = ANR;
  return c;
}

// ----------------------------------------------------------------- xona ---
vec3 room(vec2 q, vec3 rl, vec2 id, vec3 C, float I, float open, vec2 w) {
  float s1 = h21(id + 1.7), s2 = h21(id + 9.1), s3 = h21(id + 23.3);
  vec3 warm = vec3(1.0, 0.60, 0.27);
  vec3 LC = mix(warm, C, 0.72) * I * 1.75;
  vec3 amb = vec3(0.004, 0.008, 0.034) + LC * 0.055;

  vec3 o = vec3(q, 0.0);
  vec3 d = rl;
  vec2 lo = vec2(0.02, 0.05), hi = vec2(0.98, 0.95);
  float dep = 1.15 + 0.5 * s1;
  float tx = ((d.x > 0.0 ? hi.x : lo.x) - o.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x);
  float ty = ((d.y > 0.0 ? hi.y : lo.y) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
  float tz = dep / d.z;
  float t = min(min(tx, ty), tz);
  vec3 h = o + d * t;

  vec3 wall = mix(vec3(0.62, 0.52, 0.40), mix(vec3(0.30, 0.52, 0.55), vec3(0.66, 0.40, 0.33), step(0.5, s2)), 0.55 * s3);
  vec3 base; vec3 n;
  if (t == tz) {
    n = vec3(0, 0, -1);
    base = wall * (0.92 + 0.08 * step(0.5, fract(h.x * 11.0)));
    float kind = floor(s2 * 4.0);
    if (kind < 2.0) { // devordagi gilam
      vec2 g = (h.xy - vec2(0.24, 0.34)) / vec2(0.52, 0.40);
      if (g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0) {
        base = ikat(g * vec2(3.0, 1.0)) * 0.85;
        if (min(min(g.x, 1.0 - g.x) * 1.3, min(g.y, 1.0 - g.y)) < 0.06) base = ANR * 0.7;
      }
    } else if (kind < 3.0) { // kitob javoni
      vec2 g = (h.xy - vec2(0.12, 0.10)) / vec2(0.76, 0.66);
      if (g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0) {
        float row = floor(g.y * 4.0); float gy = fract(g.y * 4.0);
        float b = floor(g.x * 22.0); float hh = 0.55 + 0.35 * h21(vec2(b, row) + id);
        vec3 bc = mix(ANR, mix(FIR, GAN, h21(vec2(b, row) + 4.0)), h21(vec2(b + 3.0, row)));
        base = gy < 0.10 ? vec3(0.30, 0.17, 0.09) : (gy < hh && h21(vec2(b, row) + 31.0) > 0.12 ? bc * 0.55 : vec3(0.07, 0.045, 0.03));
      }
    } else { // eshik va surat
      if (h.x > 0.60 && h.x < 0.86 && h.y < 0.74) base = vec3(0.34, 0.20, 0.11);
      vec2 g = abs(h.xy - vec2(0.33, 0.60)) / vec2(0.15, 0.12);
      if (max(g.x, g.y) < 1.0) base = max(g.x, g.y) > 0.86 ? ZAR * 0.8 : mix(LOJ * 4.0, FIR, smoothstep(-1.0, 1.0, (h.y - 0.60) / 0.12));
    }
  } else if (t == tx) {
    n = vec3(-sign(d.x), 0, 0);
    base = wall * 0.86;
  } else {
    n = vec3(0, -sign(d.y), 0);
    if (d.y > 0.0) base = vec3(0.80, 0.76, 0.70);
    else {
      base = vec3(0.30, 0.17, 0.08) * (0.8 + 0.2 * step(0.5, fract(h.x * 8.0)));
      if (h.x > 0.18 && h.x < 0.82 && h.z > 0.25 && h.z < dep - 0.2) base = ikat(vec2(h.x * 2.2, h.z * 1.6)) * 0.7;
    }
  }
  vec3 lamp = vec3(0.5, 0.79, dep * 0.52);
  vec3 l = lamp - h;
  float d2 = dot(l, l);
  float ndl = max(dot(normalize(l), n), 0.0) * 0.8 + 0.2;
  vec3 col = base * (amb + LC * ndl / (1.0 + 7.0 * d2));
  // burchaklarda yumshoq soya
  float ao = min(min(h.x - lo.x, hi.x - h.x), min(h.y - lo.y, hi.y - h.y));
  if (t == tz) col *= 0.55 + 0.45 * smoothstep(0.0, 0.16, ao);
  else col *= 0.60 + 0.40 * smoothstep(0.0, 0.25, dep - h.z);

  // oʻrtadagi jihoz (xona chuqurligida suzadi — parallaks sezilsin)
  float zm = dep * 0.62;
  float tm = zm / d.z;
  if (tm < t) {
    vec2 m = (o + d * tm).xy;
    float k = floor(s3 * 5.0);
    float a = 0.0; vec3 mc = vec3(0.02);
    vec3 rim = LC * 0.16;
    if (k < 1.0) { // gul
      vec2 c = m - vec2(0.24, 0.40);
      for (int i = 0; i < 5; i++) {
        float an = (float(i) - 2.0) * 0.55 + 0.06 * sin(uTime * 0.7 + s1 * 20.0);
        vec2 r = vec2(c.x * cos(an) - c.y * sin(an), c.x * sin(an) + c.y * cos(an));
        a = max(a, 1.0 - smoothstep(0.9, 1.05, length((r - vec2(0.0, 0.11)) / vec2(0.032, 0.125))));
      }
      mc = vec3(0.03, 0.22, 0.09) * (rim * 5.0 + 0.02);
      if (abs(c.x) < 0.055 - c.y * 0.1 && c.y < 0.0 && c.y > -0.35) { a = 1.0; mc = ANR * 0.35 * (rim * 4.0 + 0.02); }
    } else if (k < 2.0) { // noutbuk oldida oʻtirgan odam
      vec2 c = m - vec2(0.60, 0.42 + 0.004 * sin(uTime * 1.3 + s1 * 30.0));
      a = 1.0 - smoothstep(0.074, 0.082, length(c - vec2(0.0, 0.10)));
      a = max(a, 1.0 - smoothstep(0.95, 1.03, length((c - vec2(0.0, -0.17)) / vec2(0.155, 0.185))));
      mc = vec3(0.010, 0.014, 0.040) + rim * 0.55 * smoothstep(0.05, 0.17, c.y) + rim * 0.12;
      vec2 s = m - vec2(0.31, 0.33);
      s.x += s.y * 0.25;
      if (abs(s.x) < 0.10 && abs(s.y) < 0.075) { a = 1.0; mc = mix(FIR, vec3(0.5, 0.8, 1.0), 0.5) * (0.55 + 0.2 * step(0.5, fract(s.y * 40.0))) * min(I * 1.6, 1.0); }
      if (m.y < 0.25) { a = 1.0; mc = vec3(0.16, 0.09, 0.045) * (rim * 5.0 + 0.03); }
    } else if (k < 3.0) { // torsher
      vec2 c = m - vec2(0.78, 0.0);
      if (abs(c.x) < 0.010 && m.y < 0.56) { a = 1.0; mc = vec3(0.05); }
      if (m.y > 0.54 && m.y < 0.70 && abs(c.x) < 0.105 - (m.y - 0.54) * 0.28) { a = 1.0; mc = mix(ZAR, C, 0.35) * I * 1.7; }
    } else if (k < 4.0) { // stol va choynak
      if (m.y < 0.27 && m.x > 0.16 && m.x < 0.84) { a = 1.0; mc = vec3(0.30, 0.17, 0.08) * (rim * 5.0 + 0.02); }
      vec2 c = (m - vec2(0.46, 0.325)) / vec2(0.075, 0.058);
      float e = min(length(c), length((c - vec2(1.15, 0.15)) / vec2(0.42, 0.22)));
      if (e < 1.0) { a = 1.0; mc = mix(LOJ * 6.0, GAN, step(0.62, fract(m.x * 34.0 + m.y * 10.0))) * (rim * 6.0 + 0.03); }
    }
    col = mix(col, mc, a);
  }
  // shiftdagi chiroq va uning shuʼlasi
  float tl = max(dot(lamp - o, d) / dot(d, d), 0.0);
  if (tl < t + 0.05) {
    vec3 g = o + d * tl - lamp;
    float gd = dot(g, g);
    col += LC * (0.0016 / (gd + 0.0016)) * 1.1 + LC * 0.010 / (gd + 0.05);
  }
  // atlas parda: ikki yondan, ozgina hilpiraydi
  vec2 cq = q + rl.xy / rl.z * 0.035;
  float side = min(cq.x - W0.x, W1.x - cq.x) / (W1.x - W0.x);
  float cover = 0.5 * (1.0 - open);
  float wave = sin(cq.x * 95.0 + sin(cq.y * 6.0 + s1 * 9.0) * 1.2 + sin(uTime * 0.5 + s2 * 20.0) * 0.6);
  float edge = cover + 0.012 * sin(cq.y * 9.0 + s2 * 12.0 + uTime * 0.6);
  float cm = 1.0 - smoothstep(edge - 0.006, edge + 0.006, side);
  if (cm > 0.0) {
    vec3 cl = mix(C, ikat(vec2(cq.x * 3.0, cq.y * 2.2 + s1)), 0.34);
    vec3 cc = cl * (LC * (0.34 + 0.16 * wave) + vec3(0.010, 0.016, 0.05));
    col = mix(col, cc, cm);
  }
  return col;
}

// ----------------------------------------------------- oyna (rom + shisha) ---
vec3 windowCol(vec2 f, vec3 rl, vec3 refl, vec2 id, vec3 C, float I, vec4 S, vec2 w, vec3 spill) {
  float k = 1.0 / max(rl.z, 0.03);
  vec2 q = f + rl.xy * k * REC;
  vec3 amb = vec3(0.034, 0.050, 0.140) + vec3(0.050, 0.030, 0.050) * uDusk;

  if (q.x < W0.x || q.x > W1.x || q.y < W0.y || q.y > W1.y) {
    // devor qalinligi (otkos)
    vec2 e = vec2(rl.x > 0.0 ? W1.x : W0.x, rl.y > 0.0 ? W1.y : W0.y);
    vec2 tt = (e - f) / (rl.xy * k + sign(rl.xy) * 1e-4);
    float z = clamp(min(tt.x, tt.y) / REC, 0.0, 1.0);
    vec3 up = tt.y < tt.x && rl.y < 0.0 ? vec3(1.25) : vec3(0.75);
    return GAN * 0.55 * (amb * up * (1.0 - 0.5 * z) + C * I * 0.42 * z * z + spill * 0.4);
  }

  float kod = S.g;
  vec2 a = q - W0, b = W1 - q;
  float topW = mix(FR, 0.098, kod);
  float dl = a.x / FR, dr = b.x / FR, db = a.y / FR, dt = b.y / topW;
  float m = min(min(dl, dr), min(db, dt));
  float mu = abs(q.x - 0.5 - 0.10 * (h21(id + 3.0) - 0.5)) / 0.021;
  float muOn = (1.0 - kod) * smoothstep(0.86, 1.0, S.r);

  // Rom profili perimetr boʻylab «chiqib boradi» (ekstruziya).
  vec2 sz = W1 - W0;
  float per = 2.0 * (sz.x + sz.y);
  float s = m == dl ? a.y : (m == dt ? sz.y + a.x : (m == dr ? sz.y + sz.x + b.y : 2.0 * sz.y + sz.x + b.x));
  float head = S.r * (per + 0.02);

  bool isFrame = m < 1.0 && s < head;
  bool isMul = !isFrame && m >= 1.0 && mu < 1.0 && a.y / sz.y < muOn;
  if (isFrame || isMul) {
    float across = isMul ? mu : abs(m * 2.0 - 1.0);
    vec3 n = vec3(0, 0, 1);
    float tilt = (isMul ? 0.0 : (0.5 - m)) * 1.5;
    if (isFrame) {
      if (m == dl) n.x = -tilt; else if (m == dr) n.x = tilt; else if (m == dt) n.y = tilt; else n.y = -tilt;
    } else n.x = (q.x - 0.5) * 20.0;
    if (kod > 0.5 && m == dt) n = vec3(0, 0, 1);
    n = normalize(n);
    vec3 key = normalize(vec3(-0.45, 0.65, 0.6));
    float li = max(dot(n, key), 0.0);
    float inner = isMul ? 1.0 : smoothstep(0.35, 1.0, m);
    vec3 col = GAN * (amb * (1.4 + 2.6 * li) * (1.0 - 0.62 * uFar) + C * I * 0.62 * inner + spill * 0.5);
    // profil qirralari va payvand choki
    float ln = isMul ? 0.0 : (1.0 - smoothstep(0.0, 0.10, abs(m - 0.42))) * 0.30 * (1.0 - kod);
    float lo2 = min(max(min(dl, dr), min(db, dt)), 9.0);
    float weld = isMul || kod > 0.3 ? 0.0 : (1.0 - smoothstep(0.0, 0.07, abs(lo2 - m))) * step(lo2, 1.0) * 0.45;
    col *= 1.0 - ln - weld;
    float tip = isFrame ? (exp(-max(head - s, 0.0) * 30.0) + 0.22 * exp(-max(head - s, 0.0) * 5.0)) * step(0.001, S.r) * (1.0 - smoothstep(0.985, 1.0, S.r)) : 0.0;
    col += vec3(1.5, 0.50, 0.12) * tip * 2.6;
    if (kod > 0.02 && m == dt) { // brauzer tugmalari
      col = mix(col, vec3(0.055, 0.075, 0.20) * (0.8 + I), kod);
      for (int i = 0; i < 3; i++) {
        float r = length(vec2(a.x - 0.045 - float(i) * 0.038, b.y - topW * 0.52));
        vec3 dc = i == 0 ? ANR : (i == 1 ? ZAR : FIR);
        col = mix(col, dc * 1.1, (1.0 - smoothstep(0.010, 0.013 + w.x, r)) * kod);
      }
      float bar = box(a.x, 0.17, sz.x - 0.05, 0.004) * box(b.y, topW * 0.28, topW * 0.76, 0.004);
      col = mix(col, vec3(0.13, 0.17, 0.36), bar * 0.8 * kod);
    }
    return col;
  }
  if (m < 1.0 && S.r < 0.999) {
    // rom hali yoʻq — ochiq gʻisht oʻrni
    return room(q, rl, id, C, I, 1.0, w) * 0.9 + GAN * amb * 0.12;
  }

  float glassOn = smoothstep(0.92, 1.0, S.r);
  vec3 col = room(q, rl, id, C, I, S.b, w);
  if (kod > 0.001) {
    vec2 lo = W0 + FR, hi = W1 - vec2(FR, topW);
    vec2 g = (q - lo) / (hi - lo);
    float tile = floor(h21(id + 40.0) * 7.999);
    vec2 tuv = (vec2(mod(tile, 4.0), floor(tile / 4.0)) + vec2(g.x, 1.0 - g.y) * 0.988 + 0.006) * vec2(0.25, 0.5);
    float lod = log2(max(max(w.x, w.y) * 420.0, 1.0));
    vec3 sc = textureLod(uScreens, tuv, lod).rgb;
    sc *= sc;
    float wipe = smoothstep(-0.03, 0.03, kod * 1.06 - (1.0 - g.y));
    vec3 scr = sc * mix(vec3(1.0), C * 1.5, 0.25) * (0.16 + 0.85 * I);
    scr += FIR * 1.4 * exp(-abs(kod * 1.06 - (1.0 - g.y)) * 60.0) * step(kod, 0.995);
    col = mix(col, scr, wipe);
  }
  float fres = 0.035 + 0.9 * pow(1.0 - clamp(rl.z, 0.0, 1.0), 4.0);
  vec3 rs = skyBase(refl) * (1.0 + 0.6 * smoothstep(0.55, 0.62, fract((q.x + q.y) * 0.9 + 0.2)));
  col = mix(col, col + rs * 1.3, fres * glassOn * (1.0 - 0.7 * kod));
  return col;
}

// ---------------------------------------------------------------- fasad ---
vec3 sideLight(vec2 id, out float I) {
  float r = h21(id + 71.0);
  I = step(0.52, r) * (0.35 + 0.6 * h21(id + 13.0)) * uSide;
  return r > 0.90 ? FIR : (r > 0.80 ? ANR * 1.1 : vec3(1.0, 0.62, 0.28));
}

vec3 facade(vec2 uv, vec3 rl, vec3 refl, float px, bool front) {
  vec2 id = clamp(floor(uv), vec2(0.0), (front ? N : vec2(DEEP, N.y)) - 1.0), f = uv - id;
  vec2 w = px * (1.0 + abs(rl.xy) / max(rl.z, 0.05)) * 0.62;
  vec3 C; float I; vec4 S = vec4(1, 0, 0.5, 0);
  vec3 blur; float bI;
  if (front) {
    vec4 L = texelFetch(uLight, ivec2(id), 0);
    C = L.rgb * L.rgb; I = L.a * uGain;
    S = texelFetch(uState, ivec2(id), 0);
    vec4 B = textureLod(uLight, (uv + vec2(0.0, 0.05)) / N, 1.35);
    blur = B.rgb * B.rgb * B.a * 1.6;
  } else {
    C = sideLight(id, I);
    S.b = h21(id + 5.0) * 0.9;
    blur = vec3(1.0, 0.62, 0.28) * 0.16 * uSide;
  }
  // devor
  vec3 amb = vec3(0.0125, 0.0215, 0.0850) + mix(vec3(0.030, 0.030, 0.085), vec3(0.200, 0.066, 0.034), front ? 0.0 : 1.0) * uDusk;
  float grain = 0.86 + 0.14 * vn(uv * 26.0) + 0.10 * (vn(uv * 5.0) - 0.5);
  float hgt = 0.65 + 0.5 * uv.y / N.y;
  vec3 wall = GAN * 0.66 * grain * amb * hgt;
  // relyef: oynalar ostidagi romb naqsh (Toshkent panel uylaridagidek)
  float lodW = smoothstep(0.03, 0.12, max(w.x, w.y));
  if (lodW < 1.0) {
    vec2 g = vec2(fract((f.x - 0.17) / 0.66 * 4.0), (f.y - 0.035) / 0.145);
    if (f.x > 0.17 && f.x < 0.83 && g.y > 0.0 && g.y < 1.0) {
      vec2 c = g - 0.5;
      float r = abs(c.x) + abs(c.y);
      float ed = smoothstep(0.50, 0.44, r) * smoothstep(0.24, 0.30, r);
      float dir = sign(c.y) * 0.8 - sign(c.x) * 0.35;
      wall *= 1.0 + ed * dir * 0.55 * (1.0 - lodW);
    }
    float seam = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    wall *= 1.0 - 0.62 * (1.0 - smoothstep(0.008, 0.016 + w.x, seam)) * (1.0 - lodW);
  } else wall *= 0.93;
  // oynadan devorga tushgan yorugʻlik
  vec2 dw = max(max(W0 - f, f - W1), 0.0);
  float near = exp(-length(dw) * 13.0);
  wall += GAN * 0.62 * grain * (C * I * 0.30 * near + blur * 0.10);

  // tok kabeli
  if (front && uTokOn > 0.001) {
    float rx = floor(uv.x / 5.0 + 0.5) * 5.0;
    float vd = abs(uv.x - rx);
    float hd = abs(f.y - 0.935);
    float fl = floor(uv.y);
    float path = abs(rx - 20.0) * 0.38 + uv.y;
    float hpath = abs(rx - 20.0) * 0.38 + fl + 0.9 + abs(uv.x - rx) * 1.1;
    float wx = 0.013 + w.x * 0.7, wy = 0.010 + w.y * 0.7;
    float v = (1.0 - smoothstep(wx * 0.6, wx * 1.4, vd));
    float hz = (1.0 - smoothstep(wy * 0.6, wy * 1.4, hd));
    float hv = uTok - path, hh2 = uTok - hpath;
    float onV = step(0.0, hv), onH = step(0.0, hh2);
    float flow = 0.62 + 0.38 * sin((path - uTime * 2.4) * 2.6);
    float flowH = 0.62 + 0.38 * sin((hpath - uTime * 2.4) * 2.6);
    vec3 tokC = mix(ZAR, vec3(1.0, 0.86, 0.55), 0.35);
    wall = mix(wall, vec3(0.004, 0.006, 0.02), max(v, hz) * 0.75 * uTokOn);
    vec3 e = tokC * (v * onV * (flow * 1.2 + 5.0 * exp(-hv * 2.2)) + hz * onH * (flowH * 0.7 + 4.0 * exp(-hh2 * 2.6)));
    e += tokC * (exp(-vd * 9.0) * onV * (0.045 + 0.7 * exp(-hv * 2.2)) + exp(-hd * 12.0) * onH * (0.018 + 0.45 * exp(-hh2 * 2.6)));
    wall += e * uTokOn;
  }

  float inside = box(f.x, W0.x, W1.x, w.x * 0.6) * box(f.y, W0.y, W1.y, w.y * 0.6);
  vec3 col = wall;
  if (inside > 0.002) {
    float lod = smoothstep(0.055, 0.15, max(w.x, w.y));
    vec3 avg = mix(vec3(1.0, 0.62, 0.30), C, 0.86) * I * 0.74 + skyBase(refl) * 0.10 + GAN * 0.010;
    vec3 win = avg;
    if (lod < 1.0) win = mix(windowCol(f, rl, refl, id, C, I, S, w, blur * 0.12), avg, lod);
    col = mix(wall, win, inside);
  }
  // tom chetidagi parapet
  float top = N.y - uv.y;
  col = mix(col, GAN * 0.55 * amb * 1.6, (1.0 - smoothstep(0.08, 0.08 + w.y, top)));
  return col;
}

vec3 shadeRay(vec3 ro, vec3 rd, float pix) {
  // bino — quti: x 0..N.x, y BASE..BASE+N.y, z -DEEP..0
  vec3 lo = vec3(0.0, 0.0, -DEEP), hi = vec3(N.x, BASE + N.y, 0.0);
  vec3 inv = 1.0 / (rd + vec3(equal(rd, vec3(0.0))) * 1e-5);
  vec3 t0 = (lo - ro) * inv, t1 = (hi - ro) * inv;
  vec3 a = min(t0, t1), b = max(t0, t1);
  float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
  float tg = rd.y < 0.0 ? -ro.y / rd.y : 1e9;
  if (tn < tf && tn > 0.0 && tn < tg) {
    vec3 p = ro + rd * tn;
    vec3 col;
    if (p.y < BASE) {
      float st = 0.8 + 0.2 * step(0.5, fract(p.x * 1.5));
      col = GAN * 0.10 * vec3(0.10, 0.12, 0.30) * st;
      vec4 B = textureLod(uLight, vec2(p.x / N.x, 0.05), 2.0);
      col += B.rgb * B.rgb * B.a * 0.05;
    } else if (tn == a.z) {
      col = facade(vec2(p.x, p.y - BASE), vec3(rd.x, rd.y, -rd.z), vec3(rd.x, rd.y, -rd.z), tn * pix, true);
    } else if (tn == a.x) {
      float sgn = rd.x > 0.0 ? 1.0 : -1.0;
      col = facade(vec2(rd.x > 0.0 ? DEEP + p.z : -p.z, p.y - BASE), vec3(rd.x > 0.0 ? rd.z : -rd.z, rd.y, abs(rd.x)), vec3(-rd.x, rd.y, rd.z), tn * pix, false);
    } else col = GAN * 0.05 * vec3(0.10, 0.14, 0.4);
    float fog = 1.0 - exp(-max(tn - 14.0, 0.0) * 0.010);
    return mix(col, skyBase(vec3(rd.x, 0.05, rd.z)), fog);
  }
  return vec3(-1.0);
}

void main() {
  vec2 nd = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 2.0 * uTan + uShift;
  vec3 rd = normalize(uCam * vec3(nd, 1.0));
  float pix = 2.0 * uTan / uRes.y;
  vec3 col = shadeRay(uEye, rd, pix);
  if (col.x < 0.0) {
    if (rd.y < -0.0005) {
      // hoʻl asfalt: aks
      float tg = -uEye.y / rd.y;
      vec3 g = uEye + rd * tg;
      float far = exp(-tg * 0.016);
      vec2 nz = vec2(vn(g.xz * vec2(2.6, 1.3) + 3.0) - 0.5, vn(g.xz * 0.7) - 0.5) * exp(-tg * 0.02);
      vec3 r = normalize(vec3(rd.x + nz.x * 0.030, -rd.y, rd.z));
      vec3 base = mix(vec3(0.0035, 0.0055, 0.022), skyBase(vec3(rd.x, 0.02, rd.z)) * 0.32, 1.0 - far);
      float puddle = mix(0.6, smoothstep(0.30, 0.72, vn(g.xz * vec2(0.42, 0.24) + 11.0)), exp(-tg * 0.022));
      float fr = 0.10 + 0.70 * pow(1.0 - max(r.y, 0.0), 4.0);
      vec3 rc = skyBase(r) * 0.8;
      if (r.z < 0.0 && g.z > 0.0) {
        float t = -g.z / r.z;
        vec2 uv = vec2(g.x + r.x * t, r.y * t - BASE);
        if (uv.x > 0.0 && uv.x < N.x && uv.y > -BASE && uv.y < N.y) {
          float rough = 0.35 + min(uv.y * 0.07, 1.6);
          vec4 B = textureLod(uLight, uv / N + vec2(nz.x * 0.02, nz.y * 0.03), rough);
          rc = B.rgb * B.rgb * B.a * 3.0 + vec3(0.004, 0.007, 0.030);
        }
      }
      col = mix(base, rc, clamp(fr * (0.55 + 0.9 * puddle), 0.0, 1.0));
      // binodan yerga tushgan yorugʻlik
      if (g.z > 0.0) {
        vec4 B = textureLod(uLight, vec2(clamp(g.x / N.x, 0.0, 1.0), 0.08), 3.0);
        float ex = max(max(-g.x, g.x - N.x), 0.0);
        col += B.rgb * B.rgb * B.a * 0.060 * exp(-g.z * 0.16 - ex * 0.3);
      }
    } else col = sky(rd);
    // bino atrofidagi yumshoq shuʼla
    if (rd.z < 0.0) {
      float t = -uEye.z / rd.z;
      vec2 uv = uEye.xy + rd.xy * t - vec2(0.0, BASE);
      vec2 o = max(max(-uv, uv - N), 0.0);
      vec4 B = textureLod(uLight, clamp(uv / N, 0.03, 0.97), 3.2);
      if (rd.y > 0.0) col += B.rgb * B.rgb * B.a * 0.13 * exp(-length(o) * 0.55);
    }
  }
  // rang, vinyetka, don
  vec2 v = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - 0.42 * dot(v, v);
  col *= 1.42;
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  col += (h21(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.016;
  outColor = vec4(col, 1.0);
}
`;
