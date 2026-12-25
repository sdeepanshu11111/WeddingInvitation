/* Everything painted: runs inside headless Chrome (see kit.mjs). painter() -> window.PAINT: a brush with bristles, petals and
   leaves (blade), flowers, trees, stone, water, sky, cloth, brass, carpets, garlands, gold leaf (gilt) and the relief()
   that lights a finished picture. Every function takes a 2D context first; g.S is its scale. Seed before you paint. */
export function painter() {
/* ---- numbers and colours ---- */
let rs = 1;
const seed = (s) => { rs = (s * 7919 + 13) >>> 0; };
const rnd = () => { rs = (rs + 0x6d2b79f5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const pick = (a) => a[(rnd() * a.length) | 0];
const { sin, cos, PI, min, max, abs, hypot, floor, atan2, pow } = Math;
const TAU = PI * 2;
const C = (c) => (typeof c === "string" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c);
const css = (c, a = 1) => { c = C(c); return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")"; };
const mix = (a, b, t) => { a = C(a); b = C(b); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
const lite = (c, t) => mix(c, "#FFF6E2", t);
const dark = (c, t) => mix(c, "#1C0A16", t);
const jit = (c, k) => { const d = rr(-k, k); return C(c).map((v) => max(0, min(255, v + d + rr(-k, k) * 0.4))); };
const ramp = (cs, t) => { t = max(0, min(0.9999, t)) * (cs.length - 1); return mix(cs[t | 0], cs[(t | 0) + 1], t % 1); };

/* ---- canvases ---- */
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext("2d", { willReadFrequently: false }); g.lineCap = g.lineJoin = "round"; return g; };
const lin = (g, x0, y0, x1, y1, cs) => { const q = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => (Array.isArray(c) && c.length === 2 ? q.addColorStop(c[0], typeof c[1] === "string" && c[1][0] !== "#" ? c[1] : css(c[1])) : q.addColorStop(i / (cs.length - 1), typeof c === "string" && c[0] !== "#" ? c : css(c)))); return q; };
const rad = (g, x, y, r, cs, r0 = 0) => { const q = g.createRadialGradient(x, y, r0, x, y, r); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), typeof c === "string" && c[0] !== "#" ? c : css(c))); return q; };
const clipTo = (g, path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
const spl = (p, n = 10) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]); return o; };

/** A brush line: a filled ribbon whose width swells and tapers. */
function brush(g, p, w0, w1, col, a = 1, wm = null) {
  const L = [], R = [], n = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const q = p[max(0, i - 1)], s = p[min(n, i + 1)], dx = s[0] - q[0], dy = s[1] - q[1], d = hypot(dx, dy) || 1, t = i / n;
    const w = (wm == null ? w0 + (w1 - w0) * t : t < 0.5 ? w0 + (wm - w0) * t * 2 : wm + (w1 - wm) * (t * 2 - 1)) / 2;
    L.push([p[i][0] - (dy / d) * w, p[i][1] + (dx / d) * w]); R.push([p[i][0] + (dy / d) * w, p[i][1] - (dx / d) * w]);
  }
  poly(g, L.concat(R.reverse())); g.closePath(); g.fillStyle = css(col, a); g.fill();
}

/* ---- one petal or leaf: every flower here is made of these ---- */
const prof = {
  leaf: (t) => pow(sin(PI * pow(t, 0.72)), 0.95),
  lance: (t) => pow(sin(PI * pow(t, 0.6)), 1.15),
  lotus: (t) => pow(sin(PI * pow(t, 0.82)), 0.72) * (1 - 0.12 * t),
  round: (t) => (t < 0.62 ? pow(sin((PI / 2) * (t / 0.62)), 0.8) : pow(cos((PI / 2) * ((t - 0.62) / 0.38)), 0.55)),
  fan: (t) => (t < 0.8 ? 0.16 + 0.84 * pow(t / 0.8, 0.9) : pow(cos((PI / 2) * ((t - 0.8) / 0.2)), 0.5)),
};
function blade(g, o) {
  const { x, y, a, l, w, b = 0, p = prof.leaf, c, hair = 14, vein = 0, sh = 0, out = 0.8, crisp = 0, lw = max(0.7, l * 0.012) } = o;
  const n = 20, M = [], A = [], B = [], N = [];
  let px = x, py = y;
  for (let i = 0; i <= n; i++) {
    const t = i / n, an = a + b * (t - 0.15);
    if (i) { px += (cos(an) * l) / n; py += (sin(an) * l) / n; }
    const nx = -sin(an), ny = cos(an), q = p(t) * w * 0.5, r1 = crisp ? 1 + sin(t * 23 + l) * crisp : 1, r2 = crisp ? 1 + sin(t * 19 + l * 2) * crisp : 1;
    M.push([px, py]); N.push([nx, ny, p(t) * w * 0.5]);
    A.push([px + nx * q * r1, py + ny * q * r1]); B.push([px - nx * q * r2, py - ny * q * r2]);
  }
  const at = (t, s) => { const f = max(0, min(n, t * n)), i = min(n - 1, f | 0), k = f - i; return [M[i][0] + (M[i + 1][0] - M[i][0]) * k + (N[i][0] * N[i][2] * (1 - k) + N[i + 1][0] * N[i + 1][2] * k) * s, M[i][1] + (M[i + 1][1] - M[i][1]) * k + (N[i][1] * N[i][2] * (1 - k) + N[i + 1][1] * N[i + 1][2] * k) * s]; };
  const shape = A.concat([...B].reverse());
  if (sh) { g.save(); g.shadowColor = "rgba(28,10,22," + (o.sa ?? 0.42) + ")"; g.shadowBlur = sh * (g.S || 1); g.shadowOffsetX = sh * 0.35 * (g.S || 1); g.shadowOffsetY = sh * 0.6 * (g.S || 1); }
  poly(g, shape); g.closePath(); g.fillStyle = lin(g, x, y, M[n][0], M[n][1], c); g.fill();
  if (sh) g.restore();
  const mid = N[n >> 1], light = mid[0] * -0.55 + mid[1] * -0.83 > 0 ? 1 : -1;
  g.save(); poly(g, shape); g.closePath(); g.clip();
  poly(g, M.concat([...(light > 0 ? B : A)].reverse())); g.closePath(); g.fillStyle = css(dark(ramp(c, 0.5), 0.55), vein ? 0.26 : 0.12); g.fill();
  if (vein) {
    for (let i = 1; i < vein; i++) for (const s of [1, -1]) { const t = i / vein; brush(g, [at(t * 0.9, 0), at(t * 0.9 + 0.09, s * 0.5), at(min(1, t * 0.9 + 0.2), s)], lw * 0.9, lw * 0.3, s === light ? lite(ramp(c, t), 0.45) : dark(ramp(c, t), 0.35), 0.5); }
  }
  for (let i = 0; i < hair; i++) {
    const s = rr(-0.96, 0.96), t0 = rr(0, 0.45), t1 = rr(0.6, 1), li = s * light + rr(-0.5, 0.5) > 0, q = [];
    for (let k = 0; k <= 5; k++) { const t = t0 + ((t1 - t0) * k) / 5; q.push(at(vein ? min(1, t0 + k * 0.03) : t, vein ? (s * k) / 5 : s)); }
    brush(g, q, lw * 0.5, lw * 0.25, li ? lite(ramp(c, t1), 0.5) : dark(ramp(c, t0), 0.38), rr(0.18, 0.5), lw * 0.95);
  }
  if (!vein) for (let i = 0; i < 2; i++) brush(g, [0.35, 0.55, 0.75, 0.95].map((t) => at(t, light * (0.8 - i * 0.14))), lw * 0.4, lw * 0.3, lite(ramp(c, 0.9), 0.75), 0.55, lw * 1.6);
  g.restore();
  if (vein) brush(g, M.slice(0, n), lw * 1.5, lw * 0.4, o.rib || lite(ramp(c, 0.6), 0.5), 0.85);
  if (out) { const oc = o.oc || dark(ramp(c, 0.35), 0.5); brush(g, A, lw * 0.7, lw * 0.5, oc, out, lw * 1.05); brush(g, B, lw * 0.7, lw * 0.5, oc, out, lw * 1.05); }
  return { tip: M[n], at };
}

/* ---- flowers: (x, y) the heart, s about the radius ---- */
const GREEN = [["#1F4A35", "#3F7A4C", "#8FB069"], ["#234B3C", "#4C8159", "#A3BC7A"], ["#2C4A2A", "#5F8544", "#B5BE6B"], ["#1C4440", "#3D7468", "#86AF93"]];
const leaf = (g, x, y, a, l, o = {}) => blade(g, { x, y, a, l, w: l * (o.wr || 0.36), b: o.b ?? rr(-0.7, 0.7), p: prof.leaf, c: (o.c || pick(GREEN)).map((q) => jit(q, 8)), hair: o.hair ?? 16, vein: o.vein ?? 7, sh: o.sh ?? 0, ...o.x });
const PINK = ["#FFF1DE", "#F6B6B4", "#D94F7C"], WHITE = ["#EBD9A8", "#FFF9EC", "#FFFFFF"], RED = ["#7E1028", "#CF2C3F", "#F0705C"], CORAL = ["#B23A3A", "#EE7B5E", "#FFC49B"], BLUE = ["#2B2A6B", "#5559A8", "#A9B2E2"], VIOL = ["#4A2468", "#8757A8", "#D3B4E3"], GOLDF = ["#BC5410", "#F59E1C", "#FFD84F"], ROSE = ["#8E1B45", "#D9527E", "#FBC0C4"], IVORY = ["#C9A66B", "#F6E3BC", "#FFFBF0"];

function lotus(g, x, y, s, o = {}) {
  const c = o.c || PINK, a0 = -PI / 2 + (o.a || 0), sh = s * 0.09, P = (a, l, w, b, k = 0) => blade(g, { x: x + sin(a) * s * 0.1, y: y - abs(sin(a)) * s * 0.02, a: a0 + a, l: s * l, w: s * w, b, p: prof.lotus, c: c.map((q, i) => jit(k ? dark(q, k) : q, 6)), hair: 26, sh, lw: max(0.7, s * 0.014) });
  if (o.bud) { for (const a of [-0.3, 0.3, 0]) P(a * (o.bud === 1 ? 0.6 : 1), 1, 0.42, -a * 0.9, a ? 0.12 : 0); for (const a of [-0.42, 0.42]) blade(g, { x, y, a: a0 + a, l: s * 0.45, w: s * 0.22, b: -a, c: GREEN[1], hair: 6 }); return; }
  for (const a of [-1.45, 1.45]) P(a, 0.78, 0.3, a * 0.5, 0.16);
  for (const a of [-1.02, -0.5, 0, 0.5, 1.02]) P(a, 1.02 - abs(a) * 0.08, 0.36, a * 0.15, 0.2);
  for (const a of [-1.72, 1.72]) P(a, 0.72, 0.28, a * 0.35, 0.04);
  for (const a of [-0.76, 0.76, -0.27, 0.27]) P(a, 0.97, 0.38, -a * 0.25, 0.08);
  for (const a of [-1.24, 1.24]) P(a, 0.82, 0.34, -a * 0.3);
  g.fillStyle = css("#E7B93F"); g.beginPath(); g.ellipse(x, y - s * 0.34, s * 0.2, s * 0.1, 0, 0, TAU); g.fill();
  for (let i = 0; i < 16; i++) brush(g, [[x + rr(-0.12, 0.12) * s, y - s * 0.25], [x + rr(-0.24, 0.24) * s, y - s * rr(0.42, 0.52)]], s * 0.012, s * 0.02, pick(["#FFE08A", "#D88A1E", "#FFF1B8"]), 1);
  for (const a of [-0.95, 0.95, -0.45, 0.45, 0]) P(a, 0.72 - abs(a) * 0.05, 0.38, -a * 0.75);
}
function rose(g, x, y, s, o = {}) {
  const c = o.c || ROSE, t0 = rr(0, TAU);
  [[7, 1, 1.02], [6, 0.8, 0.9], [6, 0.6, 0.76], [5, 0.42, 0.6], [4, 0.26, 0.42]].forEach(([n, r, w], k) => {
    for (let i = 0; i < n; i++) blade(g, { x, y, a: t0 + k * 0.7 + (i / n) * TAU + rr(-0.08, 0.08), l: s * r, w: s * w, b: rr(-0.25, 0.25), p: prof.round, crisp: 0.035, c: [dark(c[0], 0.25 + k * 0.05), mix(c[0], c[1], 0.75), jit(mix(c[1], c[2], 0.55 + k * 0.1), 8)], hair: 18, sh: s * 0.1, sa: 0.5, lw: max(0.6, s * 0.018) });
  });
  for (let i = 0; i < 5; i++) blade(g, { x, y, a: i * 1.3 + t0, l: s * 0.15, w: s * 0.16, p: prof.round, c: [dark(c[0], 0.3), c[1]], hair: 3, lw: s * 0.015 });
}
function marigold(g, x, y, s, o = {}) {
  const c = o.c || GOLDF;
  [1, 0.84, 0.68, 0.52, 0.36, 0.2].forEach((r, k) => { const n = [17, 15, 13, 10, 8, 5][k], t = rnd() * TAU; for (let i = 0; i < n; i++) blade(g, { x, y, a: t + (i / n) * TAU, l: s * r, w: (s * r * 5) / n + s * 0.1, p: prof.round, crisp: 0.06, c: [dark(c[0], s > 14 ? 0.18 : 0.02), mix(c[0], c[1], 0.7 + k * 0.05), jit(mix(c[1], c[2], 0.45 + k * 0.09), 12)], hair: s > 16 ? 4 : 1, sh: k && s > 7 ? s * 0.07 : 0, out: s > 14 ? 0.55 : 0.22, lw: max(0.5, s * 0.022) }); });
}
function poppy(g, x, y, s, o = {}) {
  const c = o.c || RED, t0 = o.a ?? rr(0, TAU);
  for (const [k, n, r] of [[0, 3, 1], [1, 3, 0.92]]) for (let i = 0; i < n; i++) blade(g, { x, y, a: t0 + k * 1.05 + (i / n) * TAU, l: s * r, w: s * 1.2, b: rr(-0.15, 0.15), p: prof.round, crisp: 0.05, c: [[0, dark(c[0], 0.75)], [0.2, dark(c[0], 0.6)], [0.34, C(c[0])], [0.72, jit(c[1], 8)], [1, jit(c[2], 8)]].map((q) => q[1]), hair: 44, sh: s * 0.1, lw: max(0.6, s * 0.013) });
  for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = rr(0.14, 0.3) * s; brush(g, [[x, y], [x + cos(a) * r, y + sin(a) * r]], s * 0.008, s * 0.012, "#2A1220", 0.8); g.fillStyle = css(pick(["#F3D27A", "#3A1A28", "#E0A53A"])); g.beginPath(); g.arc(x + cos(a) * r, y + sin(a) * r, s * 0.024, 0, TAU); g.fill(); }
  g.fillStyle = rad(g, x - s * 0.04, y - s * 0.04, s * 0.14, ["#C9D69A", "#5E7F45"]); g.beginPath(); g.arc(x, y, s * 0.12, 0, TAU); g.fill();
  for (let i = 0; i < 8; i++) brush(g, [[x, y], [x + cos((i / 8) * TAU) * s * 0.11, y + sin((i / 8) * TAU) * s * 0.11]], s * 0.012, s * 0.01, "#33502E", 0.9);
}
function star(g, x, y, s, o = {}) {
  const c = o.c || WHITE, n = o.n || 5, t0 = o.a ?? rr(0, TAU);
  for (let i = 0; i < n; i++) blade(g, { x, y, a: t0 + (i / n) * TAU, l: s, w: s * (n > 5 ? 0.5 : 0.72), b: 0.25, p: prof.lotus, c: [o.eye || "#E9A92C", c[1], c[2]], hair: s > 8 ? 9 : 3, sh: s > 6 ? s * 0.09 : 0, lw: max(0.5, s * 0.02), oc: o.oc });
  g.fillStyle = css(o.dot || "#C97A1B"); g.beginPath(); g.arc(x, y, s * 0.1, 0, TAU); g.fill();
}
function iris(g, x, y, s, o = {}) {
  const c = o.c || VIOL, P = (a, l, w, b, d = 0) => blade(g, { x, y, a: -PI / 2 + a, l: s * l, w: s * w, b, p: prof.round, crisp: 0.05, c: [d ? "#E8C65A" : dark(c[0], 0.1), jit(c[1], 8), jit(c[2], 8)], hair: 30, sh: s * 0.08, lw: max(0.6, s * 0.014) });
  P(-0.55, 0.95, 0.5, 0.9); P(0.55, 0.95, 0.5, -0.9); P(0, 1.02, 0.5, 0);
  P(-1.75, 0.95, 0.52, -1.1, 1); P(1.75, 0.95, 0.52, 1.1, 1); P(PI, 0.92, 0.6, 0.1, 1);
  P(-1.2, 0.5, 0.26, -0.5); P(1.2, 0.5, 0.26, 0.5);
}
const bud = (g, x, y, a, s, c = ROSE) => { for (const d of [-0.32, 0.32, 0]) blade(g, { x, y, a: a + d, l: s, w: s * 0.46, b: -d * 1.6, p: prof.lotus, c: [dark(c[0], 0.1), c[1], c[2]], hair: 7, lw: max(0.5, s * 0.03) }); for (const d of [-0.5, 0.5, 0]) blade(g, { x, y, a: a + d, l: s * 0.5, w: s * 0.2, b: -d, c: GREEN[1], hair: 3, lw: max(0.5, s * 0.025) }); };
const stem = (g, p, w0, w1, c = "#4C6B3C") => { const q = spl(p); brush(g, q, w0 * 1.25, w1 * 1.25, dark(c, 0.45)); brush(g, q, w0, w1, c); brush(g, q.map((z) => [z[0] - w0 * 0.18, z[1] - w0 * 0.12]), w0 * 0.35, w1 * 0.3, lite(c, 0.5), 0.75); return q; };
/** A spray: a curved stem with pairs of small leaves. */
function spray(g, x, y, a, l, o = {}) {
  const n = o.n || 7, b = o.b ?? rr(-0.8, 0.8), p = [[x, y]]; for (let i = 1; i <= 8; i++) { const an = a + (b * i) / 8; p.push([p[i - 1][0] + (cos(an) * l) / 8, p[i - 1][1] + (sin(an) * l) / 8]); }
  brush(g, p, l * 0.022, l * 0.008, dark((o.c || GREEN[1])[1], 0.25));
  for (let i = 1; i <= n; i++) { const t = i / (n + 0.4), k = min(7, (t * 8) | 0), q = p[k], an = a + b * t, z = l * (o.lr || 0.24) * (1.15 - t * 0.55); for (const s of [1, -1]) leaf(g, q[0], q[1], an + s * (0.85 - t * 0.35), z, { b: -s * 0.5, wr: o.wr || 0.42, vein: z > 14 ? 5 : 0, hair: z > 14 ? 8 : 3, c: o.c, sh: o.sh }); }
  leaf(g, p[8][0], p[8][1], a + b, l * 0.2, { b: 0, vein: 0, hair: 4, c: o.c });
}
/** A lotus pad lying on water. */
function pad(g, x, y, r, k = 0.36, o = {}) {
  const c = jit(pick(o.c || ["#3F7D5A", "#58915F", "#2F6A55", "#6E9E5F"]), 8), a0 = rr(0, TAU), P = [];
  for (let i = 0; i <= 40; i++) { const t = a0 + 0.16 + (i / 40) * (TAU - 0.32), q = r * (1 + sin(t * 7) * 0.025 + sin(t * 11) * 0.015); P.push([x + cos(t) * q, y + sin(t) * q * k]); }
  P.push([x + cos(a0) * r * 0.12, y + sin(a0) * r * 0.12 * k]);
  g.save(); g.shadowColor = "rgba(8,10,30,.5)"; g.shadowBlur = r * 0.12 * (g.S || 1); g.shadowOffsetY = r * 0.07 * (g.S || 1); poly(g, P); g.closePath(); g.fillStyle = lin(g, x - r, y - r * k, x + r, y + r * k, [lite(c, 0.42), c, dark(c, 0.42)]); g.fill(); g.restore();
  g.save(); poly(g, P); g.closePath(); g.clip();
  for (let i = 0; i < 60; i++) { const t = rnd() * TAU, r0 = rr(0.05, 0.6), r1 = rr(0.7, 1); brush(g, [[x + cos(t) * r * r0, y + sin(t) * r * r0 * k], [x + cos(t) * r * r1, y + sin(t) * r * r1 * k]], r * 0.006, r * 0.012, rnd() > 0.5 ? lite(c, 0.45) : dark(c, 0.4), 0.3); }
  for (let i = 0; i < 13; i++) { const t = a0 + (i / 13) * TAU; brush(g, [[x, y], [x + cos(t) * r, y + sin(t) * r * k]], r * 0.024, r * 0.006, lite(c, 0.5), 0.55); }
  g.restore(); poly(g, P); g.closePath(); g.strokeStyle = css(lite(c, 0.55), 0.7); g.lineWidth = max(0.6, r * 0.022); g.stroke();
}

/* ---- floats: noise, blur, light ---- */
function blurF(a, w, h, r) { r = max(1, Math.round(r)); let s = a, d = new Float32Array(w * h); const k = 1 / (2 * r + 1);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) { let v = 0; const o = y * w; for (let x = -r; x <= r; x++) v += s[o + min(w - 1, max(0, x))]; for (let x = 0; x < w; x++) { d[o + x] = v * k; v += s[o + min(w - 1, x + r + 1)] - s[o + max(0, x - r)]; } }
    const e = new Float32Array(w * h);
    for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += d[min(h - 1, max(0, y)) * w + x]; for (let y = 0; y < h; y++) { e[y * w + x] = v * k; v += d[min(h - 1, y + r + 1) * w + x] - d[max(0, y - r) * w + x]; } }
    s = e; d = new Float32Array(w * h);
  } return s; }
/** Smooth noise 0..1; `per` cells across (tiles when it divides the size evenly). */
function noise(w, h, cell, oct = 4, sd = 1) {
  const o = new Float32Array(w * h); let amp = 1, tot = 0;
  for (let k = 0; k < oct; k++) { const nx = max(1, Math.round((w / cell) * (1 << k))), ny = max(1, Math.round((h / cell) * (1 << k))), G = new Float32Array(nx * ny); seed(sd * 31 + k); for (let i = 0; i < G.length; i++) G[i] = rnd();
    for (let y = 0; y < h; y++) { const fy = (y / h) * ny, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % ny; for (let x = 0; x < w; x++) { const fx = (x / w) * nx, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % nx, a = G[y0 * nx + x0], b = G[y0 * nx + x1], c = G[y1 * nx + x0], d = G[y1 * nx + x1]; o[y * w + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy); } }
    tot += amp; amp *= 0.5; }
  for (let i = 0; i < o.length; i++) o[i] /= tot; return o; }
/** Models a layer by lighting it from the top left: its own shape gives the height, plus its light and dark, plus a texture. */
function relief(g, o = {}) {
  const w = g.canvas.width, h = g.canvas.height, im = g.getImageData(0, 0, w, h), D = im.data, A = new Float32Array(w * h), Lm = new Float32Array(w * h);
  for (let i = 0; i < A.length; i++) { A[i] = D[i * 4 + 3] / 255; Lm[i] = ((D[i * 4] + D[i * 4 + 1] + D[i * 4 + 2]) / 765) * A[i]; }
  const H = new Float32Array(w * h); for (const [r, k] of o.r || [[2, 2], [5, 5]]) { const b = blurF(A, w, h, r); for (let i = 0; i < H.length; i++) H[i] += b[i] * k; }
  if (o.lum) { const b = blurF(Lm, w, h, o.lr || 1); for (let i = 0; i < H.length; i++) H[i] += b[i] * o.lum; }
  if (o.tex) { const n = noise(w, h, o.cell || 24, 4, o.sd || 5); for (let i = 0; i < H.length; i++) H[i] += n[i] * o.tex; }
  const amb = o.amb ?? 0.62, dif = o.dif ?? 0.5, sp = o.spec ?? 0, pw = o.pow ?? 14, sc = C(o.sc || "#FFF3C8"), lx = -0.52, ly = -0.66, lz = 0.55, hx = lx * 0.6, hy = ly * 0.6, hz = 0.86;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i] < 0.55) continue; const nx = H[y * w + max(0, x - 1)] - H[y * w + min(w - 1, x + 1)], ny = H[max(0, y - 1) * w + x] - H[min(h - 1, y + 1) * w + x], nz = 1, q = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz), d = max(0, (nx * lx + ny * ly + nz * lz) * q), s = sp ? sp * pow(max(0, (nx * hx + ny * hy + nz * hz) * q), pw) : 0, m = amb + dif * d * 1.36; for (let k = 0; k < 3; k++) D[i * 4 + k] = min(255, D[i * 4 + k] * m + sc[k] * s); }
  g.putImageData(im, 0, 0); return g; }
/** Lays a layer on another with a soft shadow under it. */
function lay(g, l, o = {}) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (o.sh) { g.shadowColor = "rgba(24,8,20," + (o.sa ?? 0.45) + ")"; g.shadowBlur = o.sh; g.shadowOffsetX = o.sh * 0.3; g.shadowOffsetY = o.sh * 0.55; } g.globalAlpha = o.a ?? 1; if (o.m) g.globalCompositeOperation = o.m; g.drawImage(l.canvas, o.x || 0, o.y || 0); g.restore(); }
const layer = (g, fn, o) => { const l = mk(g.canvas.width, g.canvas.height); l.S = g.S; l.setTransform(g.getTransform()); fn(l); if (o?.relief) relief(l, o.relief); lay(g, l, o); return l; };
const GOLD = { r: [[1, 1.6], [3, 3]], tex: 5, cell: 46, amb: 0.5, dif: 0.62, spec: 0.75, pow: 22 };
const goldC = (g, x0, y0, x1, y1) => lin(g, x0, y0, x1, y1, ["#8A5A17", "#D9A441", "#F6DB8E", "#C98E2C", "#EBC468", "#9A6519", "#E2B252"]);
/** Gold leaf: whatever fn draws in white becomes raised, worn gold. */
function gilt(g, fn, o = {}) {
  const w = g.canvas.width, h = g.canvas.height, l = mk(w, h); l.S = g.S; l.setTransform(g.getTransform()); l.fillStyle = l.strokeStyle = "#fff"; fn(l);
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-atop"; l.fillStyle = goldC(l, 0, 0, w * 0.7, h); l.fillRect(0, 0, w, h);
  relief(l, { ...GOLD, ...o.relief }); lay(g, l, { sh: o.sh ?? 3 * (g.S || 1), sa: o.sa ?? 0.5 }); }
const grain = (g, k = 14, cell = 3, sd = 9) => { const w = g.canvas.width, h = g.canvas.height, im = g.getImageData(0, 0, w, h), D = im.data, n = noise(w, h, cell, 2, sd), m = noise(w, h, 120, 3, sd + 1); for (let i = 0; i < n.length; i++) if (D[i * 4 + 3]) { const d = (n[i] - 0.5) * k * 2 + (m[i] - 0.5) * k; D[i * 4] += d; D[i * 4 + 1] += d; D[i * 4 + 2] += d * 0.9; } g.putImageData(im, 0, 0); };
const shrink = (g, w, h) => { let c = g.canvas; while (c.width > w * 2.01) { const t = mk(c.width / 2, c.height / 2); t.imageSmoothingQuality = "high"; t.drawImage(c, 0, 0, t.canvas.width, t.canvas.height); c = t.canvas; } const o = mk(w, h ?? (c.height * w) / c.width); o.imageSmoothingQuality = "high"; o.drawImage(c, 0, 0, o.canvas.width, o.canvas.height); return o; };

/* ---- stone ---- */
const cuspP = (g, x, y, w, h) => { const l = x - w / 2, r = x + w / 2, s = y - h * 0.62; g.moveTo(l, y); g.lineTo(l, s); g.quadraticCurveTo(l + w * 0.02, s - h * 0.13, l + w * 0.17, s - h * 0.14); g.quadraticCurveTo(l + w * 0.2, s - h * 0.26, x - w * 0.12, s - h * 0.26); g.quadraticCurveTo(x - w * 0.06, s - h * 0.33, x, y - h); g.quadraticCurveTo(x + w * 0.06, s - h * 0.33, x + w * 0.12, s - h * 0.26); g.quadraticCurveTo(r - w * 0.2, s - h * 0.26, r - w * 0.17, s - h * 0.14); g.quadraticCurveTo(r - w * 0.02, s - h * 0.13, r, s); g.lineTo(r, y); g.closePath(); };
const cuspA = (g, ...a) => { g.beginPath(); cuspP(g, ...a); };
/** p: lit, stone, shade, trim, gold, glow (window light), dusk (window without light) */
function wall(g, x, y, w, h, p, o = {}) {
  g.fillStyle = lin(g, x, y, x + w, y + h * 0.4, o.dark ? [mix(p.lit, p.stone, 0.6), p.stone, mix(p.stone, p.shade, 0.55)] : [lite(p.lit, 0.18), p.lit, mix(p.lit, p.stone, 0.6), p.stone]); g.fillRect(x, y, w, h);
  clipTo(g, () => { g.beginPath(); g.rect(x, y, w, h); }, () => {
    for (let j = 0, n = h / 13; j < n; j++) { const yy = y + j * 13; brush(g, [[x, yy + rr(-0.5, 0.5)], [x + w / 2, yy + rr(-0.6, 0.6)], [x + w, yy + rr(-0.5, 0.5)]], 0.5, 0.5, p.shade, 0.22); for (let i = 0; i < w / 40; i++) { const xx = x + ((i * 40 + (j % 2) * 20) % w); brush(g, [[xx, yy], [xx, yy + 13]], 0.4, 0.4, p.shade, 0.18); } }
    for (let i = 0; i < (w * h) / 420; i++) { const xx = rr(x, x + w), yy = rr(y, y + h), l = rr(5, 26); brush(g, [[xx, yy], [xx + rr(-1, 1), yy + l]], 0.3, 0.3, rnd() > 0.5 ? lite(p.lit, 0.5) : p.shade, 0.16, 0.9); }
    g.fillStyle = lin(g, 0, y, 0, y + h, ["rgba(30,8,30,.0)", "rgba(30,8,30,.0)", css(p.shade, 0.42)]); g.fillRect(x, y, w, h); }); }
function frieze(g, x, y, w, h, p, n = Math.round(w / (h * 0.9))) { // a band of lotus petals
  g.fillStyle = css(p.trim); g.fillRect(x, y, w, h); g.fillStyle = css(p.shade, 0.5); g.fillRect(x, y + h, w, 1.2); const s = w / n;
  for (let i = 0; i < n; i++) { const a = x + (i + 0.5) * s; g.beginPath(); g.moveTo(a - s * 0.44, y + h); g.quadraticCurveTo(a - s * 0.46, y + h * 0.35, a, y + h * 0.12); g.quadraticCurveTo(a + s * 0.46, y + h * 0.35, a + s * 0.44, y + h); g.closePath(); g.fillStyle = lin(g, 0, y, 0, y + h, [p.accent, dark(p.accent, 0.4)]); g.fill(); g.strokeStyle = css(p.gold, 0.9); g.lineWidth = 0.7; g.stroke(); } }
function merlons(g, x, y, w, p, s = 15) { const n = Math.round(w / s), k = w / n; for (let i = 0; i < n; i++) { const a = x + i * k + k * 0.1, b = a + k * 0.8, m = (a + b) / 2; g.beginPath(); g.moveTo(a, y); g.lineTo(a, y - k * 0.55); g.quadraticCurveTo(a, y - k * 0.95, m, y - k * 1.35); g.quadraticCurveTo(b, y - k * 0.95, b, y - k * 0.55); g.lineTo(b, y); g.closePath(); g.fillStyle = lin(g, a, y, b, y, [lite(p.lit, 0.3), p.lit, p.stone]); g.fill(); g.strokeStyle = css(p.shade, 0.65); g.lineWidth = 0.7; g.stroke(); } }
function eave(g, x, y, w, p, d = 13) { // a chhajja with the shadow it throws
  g.fillStyle = lin(g, 0, y, 0, y + d * 3.2, [css(dark(p.shade, 0.35), 0.75), css(dark(p.shade, 0.35), 0)]); g.fillRect(x + d * 0.4, y, w - d * 0.8, d * 3.2);
  g.beginPath(); g.moveTo(x, y - d * 0.75); g.lineTo(x + w, y - d * 0.75); g.lineTo(x + w + d, y + d * 0.25); g.lineTo(x - d, y + d * 0.25); g.closePath(); g.fillStyle = lin(g, 0, y - d, 0, y + d * 0.3, [lite(p.trim, 0.2), p.lit, p.stone]); g.fill(); g.strokeStyle = css(p.shade, 0.7); g.lineWidth = 0.8; g.stroke();
  for (let i = 0; i <= w / 7; i++) { const t = i / (w / 7); brush(g, [[x + w * t, y - d * 0.72], [x - d + (w + 2 * d) * t, y + d * 0.22]], 0.5, 0.7, p.shade, 0.4); }
  g.fillStyle = css(p.gold, 0.85); g.fillRect(x - d, y + d * 0.25, w + d * 2, 1.3); }
function windowA(g, x, y, w, h, p, lit = 1) { // foot centre x, y
  g.save(); g.shadowColor = css(dark(p.shade, 0.3), 0.6); g.shadowBlur = 5 * (g.S || 1); g.shadowOffsetY = 2 * (g.S || 1); g.fillStyle = css(p.trim); g.fillRect(x - w * 0.66, y - h * 1.16, w * 1.32, h * 1.2); g.restore();
  g.strokeStyle = css(p.shade, 0.55); g.lineWidth = 0.8; g.strokeRect(x - w * 0.66, y - h * 1.16, w * 1.32, h * 1.2); g.strokeStyle = css(p.gold, 0.8); g.lineWidth = 0.7; g.strokeRect(x - w * 0.6, y - h * 1.11, w * 1.2, h * 1.1);
  for (const s of [-1, 1]) { g.fillStyle = css(p.accent, 0.75); g.beginPath(); g.arc(x + s * w * 0.43, y - h * 0.98, w * 0.065, 0, TAU); g.fill(); }
  cuspA(g, x, y, w, h); g.fillStyle = lit ? lin(g, 0, y - h, 0, y, [mix(p.glow, "#B4481E", 0.5), mix(p.glow, "#E8892F", 0.35), p.glow, "#FFF6D0"]) : lin(g, 0, y - h, 0, y, [dark(p.dusk, 0.35), p.dusk]); g.fill();
  clipTo(g, () => cuspA(g, x, y, w, h), () => {
    if (lit && w > 14) { for (const s of [-1, 1]) { poly(g, [[x + s * w * 0.55, y - h], [x + s * w * 0.02, y - h], [x + s * w * 0.16, y - h * 0.62], [x + s * w * 0.4, y - h * 0.42], [x + s * w * 0.55, y - h * 0.4]]); g.closePath(); g.fillStyle = css(p.accent, 0.72); g.fill(); } g.fillStyle = css("#FFFBE6"); g.beginPath(); g.ellipse(x, y - h * 0.4, w * 0.06, h * 0.05, 0, 0, TAU); g.fill(); brush(g, [[x, y - h], [x, y - h * 0.44]], 0.6, 0.6, dark(p.gold, 0.4)); }
    const jh = h * 0.3, k = w / 6; g.fillStyle = css(p.trim, 0.96); g.fillRect(x - w / 2, y - jh, w, jh); g.strokeStyle = css(lit ? "#D9812E" : p.dusk, 0.8); g.lineWidth = max(0.6, w * 0.03); g.beginPath(); for (let i = -8; i <= 8; i++) { g.moveTo(x + i * k, y); g.lineTo(x + i * k + jh, y - jh); g.moveTo(x + i * k, y); g.lineTo(x + i * k - jh, y - jh); } g.stroke(); g.fillStyle = css(p.gold); g.fillRect(x - w / 2, y - jh - 1.4, w, 2);
    g.fillStyle = lin(g, x - w / 2, 0, x - w / 4, 0, [css(p.shade, 0.6), css(p.shade, 0)]); g.fillRect(x - w / 2, y - h, w, h); });
  cuspA(g, x, y, w, h); g.strokeStyle = css(p.gold, 0.95); g.lineWidth = max(0.8, w * 0.045); g.stroke(); g.fillStyle = css(p.lit); g.fillRect(x - w * 0.74, y, w * 1.48, 3.4); g.fillStyle = css(p.shade, 0.5); g.fillRect(x - w * 0.74, y + 3.4, w * 1.48, 1); }
function dome(g, x, y, r, p, o = {}) {
  const P = () => { g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.24, y - r * 0.72, x - r * 0.62, y - r * 1.14, x, y - r * 1.62); g.bezierCurveTo(x + r * 0.62, y - r * 1.14, x + r * 1.24, y - r * 0.72, x + r, y); g.closePath(); };
  const at = (k, t) => { const u = 1 - t, X = u * u * u + 3 * u * u * t * 1.24 + 3 * u * t * t * 0.62, Y = 3 * u * u * t * 0.72 + 3 * u * t * t * 1.14 + t * t * t * 1.62; return [x + r * k * X, y - r * Y]; };
  g.save(); if (o.sh) { g.shadowColor = css(dark(p.shade, 0.4), 0.5); g.shadowBlur = 8 * (g.S || 1); } P(); g.fillStyle = lin(g, x - r, 0, x + r * 1.1, r * 0.35, [p.lit, lite(p.trim, 0.35), p.trim, p.lit, p.stone, p.shade]); g.fill(); g.restore();
  clipTo(g, P, () => {
    for (let i = 0; i < r * 1.6; i++) { const k = rr(-1, 1), t0 = rr(0, 0.6), q = []; for (let j = 0; j <= 6; j++) q.push(at(k, t0 + (j / 6) * (rr(0.7, 1) - t0))); brush(g, q, 0.4, 0.3, k < rr(-0.6, 0.6) ? lite(p.trim, 0.6) : p.shade, 0.26, r * 0.018 + 0.4); }
    for (const k of [-0.82, -0.52, -0.18, 0.18, 0.52, 0.82]) { const q = []; for (let j = 0; j <= 14; j++) q.push(at(k, j / 14)); brush(g, q, r * 0.022, 0.4, p.shade, 0.55); brush(g, q.map((z) => [z[0] - r * 0.02, z[1]]), r * 0.014, 0.3, lite(p.trim, 0.7), 0.7); }
    g.fillStyle = rad(g, x + r * 0.95, y - r * 0.15, r * 1.25, [css(p.shade, 0.6), css(p.shade, 0)]); g.fillRect(x - r * 1.3, y - r * 1.8, r * 2.6, r * 1.8);
    g.fillStyle = rad(g, x - r * 0.42, y - r * 0.8, r * 0.6, [css("#FFFFFF", 0.4), css("#FFFFFF", 0)]); g.fillRect(x - r * 1.3, y - r * 1.8, r * 2.6, r * 1.8); });
  P(); g.strokeStyle = css(p.shade, 0.6); g.lineWidth = max(0.7, r * 0.012); g.stroke();
  const n = max(7, Math.round(r / 5)), s = (2 * r) / n; for (let i = 0; i < n; i++) { const a = x - r + (i + 0.5) * s; g.beginPath(); g.moveTo(a - s * 0.5, y + 1); g.quadraticCurveTo(a - s * 0.5, y - s * 0.9, a, y - s * 1.25); g.quadraticCurveTo(a + s * 0.5, y - s * 0.9, a + s * 0.5, y + 1); g.fillStyle = lin(g, 0, y - s, 0, y, [p.gold, dark(p.gold, 0.35)]); g.fill(); }
  g.fillStyle = lin(g, x - r, 0, x + r, 0, [p.trim, p.lit, p.shade]); g.fillRect(x - r * 1.07, y, r * 2.14, r * 0.12); g.fillStyle = css(p.gold); g.fillRect(x - r * 1.07, y + r * 0.12, r * 2.14, max(0.8, r * 0.025));
  const f = max(r * 0.09, 1.6), top = y - r * 1.58; brush(g, [[x, top + f], [x, top - f * 6]], f * 0.7, f * 0.15, dark(p.gold, 0.2)); for (const [dy, q] of [[0, 1.5], [-2, 1.05], [-3.4, 0.7]]) { g.fillStyle = rad(g, x - f * 0.3, top + dy * f - f * 0.3, f * q * 1.2, ["#FFF3B8", p.gold, dark(p.gold, 0.45)]); g.beginPath(); g.ellipse(x, top + dy * f, f * q, f * q * 0.8, 0, 0, TAU); g.fill(); } }
function pillar(g, x, y, w, h, p) { // foot at y
  g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [p.lit, lite(p.trim, 0.4), p.lit, p.stone, p.shade]); g.beginPath(); g.moveTo(x - w * 0.42, y - h); g.lineTo(x + w * 0.42, y - h); g.quadraticCurveTo(x + w * 0.42, y - h * 0.6, x + w * 0.5, y - h * 0.14); g.lineTo(x - w * 0.5, y - h * 0.14); g.quadraticCurveTo(x - w * 0.42, y - h * 0.6, x - w * 0.42, y - h); g.fill();
  for (let i = -2; i <= 2; i++) brush(g, [[x + i * w * 0.16, y - h * 0.95], [x + i * w * 0.19, y - h * 0.16]], w * 0.03, w * 0.04, p.shade, 0.35);
  for (const [yy, hh, ww, c] of [[y - h * 0.14, h * 0.14, 1.35, p.lit], [y - h * 1.0, h * 0.05, 1.3, p.trim], [y - h * 0.94, h * 0.05, 1.05, p.gold], [y - h * 0.17, h * 0.03, 1.15, p.gold]]) { g.fillStyle = lin(g, x - (w * ww) / 2, 0, x + (w * ww) / 2, 0, [lite(c, 0.35), c, dark(c, 0.35)]); g.fillRect(x - (w * ww) / 2, yy, w * ww, hh); } }
function chhatri(g, x, y, w, p, o = {}) {
  const h = w * (o.h || 0.8), t = y - h; if (o.back !== 0) { g.fillStyle = lin(g, 0, t, 0, y, [css(p.glow, 0.75), css(mix(p.glow, p.stone, 0.4), 0.8)]); g.fillRect(x - w * 0.42, t, w * 0.84, h); }
  for (const k of [-0.42, -0.15, 0.15, 0.42]) pillar(g, x + w * k, y, w * 0.085, h, p);
  for (const k of [-0.285, 0, 0.285]) { g.beginPath(); g.rect(x + w * (k - 0.145), t - 1, w * 0.29, h * 0.36); cuspP(g, x + w * k, t - 1 + h * 0.36, w * 0.25, h * 0.31); g.fillStyle = css(p.lit); g.fill("evenodd"); }
  g.fillStyle = css(p.trim); g.fillRect(x - w * 0.5, y - w * 0.06, w, w * 0.08); g.fillStyle = css(p.gold); g.fillRect(x - w * 0.5, y - w * 0.075, w, 1.2); eave(g, x - w * 0.5, t, w, p, w * 0.1); dome(g, x, t - w * 0.16, w * 0.42, p); }
function jharokha(g, x, y, w, p, lit = 1) { // a hanging balcony; y is its floor
  const h = w * 0.95; g.save(); g.shadowColor = css(dark(p.shade, 0.4), 0.6); g.shadowBlur = 9 * (g.S || 1); g.shadowOffsetX = 4 * (g.S || 1); g.shadowOffsetY = 5 * (g.S || 1); g.fillStyle = css(p.lit); g.fillRect(x - w / 2, y - h, w, h);
  g.beginPath(); g.moveTo(x - w * 0.5, y); g.bezierCurveTo(x - w * 0.42, y + w * 0.3, x - w * 0.12, y + w * 0.3, x, y + w * 0.52); g.bezierCurveTo(x + w * 0.12, y + w * 0.3, x + w * 0.42, y + w * 0.3, x + w * 0.5, y); g.closePath(); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [p.trim, p.lit, p.shade]); g.fill(); g.restore();
  for (let i = -3; i <= 3; i++) brush(g, spl([[x + i * w * 0.14, y], [x + i * w * 0.1, y + w * 0.2], [x, y + w * 0.5]], 6), 1, 0.4, p.shade, 0.5);
  for (const k of [-0.32, 0, 0.32]) windowA(g, x + w * k, y - w * 0.05, w * (k ? 0.21 : 0.27), h * (k ? 0.66 : 0.76), p, lit);
  g.fillStyle = css(p.trim); g.fillRect(x - w * 0.54, y - 3, w * 1.08, 6); g.fillStyle = css(p.gold); g.fillRect(x - w * 0.54, y + 3, w * 1.08, 1.4);
  const t = y - h; eave(g, x - w * 0.52, t, w * 1.04, p, w * 0.09);
  g.beginPath(); g.moveTo(x - w * 0.52, t - w * 0.06); g.bezierCurveTo(x - w * 0.36, t - w * 0.34, x - w * 0.12, t - w * 0.42, x, t - w * 0.42); g.bezierCurveTo(x + w * 0.12, t - w * 0.42, x + w * 0.36, t - w * 0.34, x + w * 0.52, t - w * 0.06); g.closePath(); g.fillStyle = lin(g, x - w / 2, t - w * 0.4, x + w / 2, t, [lite(p.trim, 0.4), p.trim, p.lit, p.shade]); g.fill(); g.strokeStyle = css(p.shade, 0.6); g.lineWidth = 0.8; g.stroke();
  for (const k of [-0.2, 0, 0.2]) { brush(g, [[x + k * w, t - w * 0.39], [x + k * w, t - w * 0.56]], w * 0.03, 0.6, p.gold); g.fillStyle = css(p.gold); g.beginPath(); g.arc(x + k * w, t - w * 0.44, w * 0.028, 0, TAU); g.fill(); } }

/* ---- the lake palace: 1200 wide, standing on y = 0 ---- */
function palace(g, p, o = {}) {
  const lit = (i) => (o.lit === 0 ? 0 : (i * 7) % 9 !== 0);
  let k = 0; const W = (x, y, w, h) => windowA(g, x, y, w, h, p, lit(++k)), B = (x, y, w, h, d) => { wall(g, x, y, w, h, p, { dark: d }); };
  // far wings
  for (const s of [-1, 1]) { const X = (a, w) => (s < 0 ? 600 - a - w : 600 + a); B(X(330, 210), -250, 210, 250, s > 0); merlons(g, X(330, 210), -262, 210, p, 15); frieze(g, X(330, 210), -262, 210, 13, p); for (const y of [-150, -44]) for (const a of [370, 435, 500]) W(600 + s * a, y, 32, 62); eave(g, X(330, 210), -140, 210, p, 9); chhatri(g, 600 + s * 495, -278, 78, p); chhatri(g, 600 + s * 385, -278, 60, p);
    // corner towers
    B(X(540, 66), -330, 66, 330, s > 0); g.fillStyle = css(p.shade, 0.35); g.fillRect(X(540, 66) + 44, -330, 22, 330); frieze(g, X(538, 70), -342, 70, 13, p); eave(g, X(540, 66), -214, 66, p, 8); eave(g, X(540, 66), -104, 66, p, 8); for (const y of [-236, -122, -30]) W(600 + s * 573, y, 26, 54); chhatri(g, 600 + s * 573, -346, 74, p); }
  // great towers either side of the middle
  for (const s of [-1, 1]) { const x = 600 + s * 262; B(x - 72, -400, 144, 400, s > 0); g.fillStyle = lin(g, x - 72, 0, x + 72, 0, [css("#fff", 0.16), css("#fff", 0), css(p.shade, 0.0), css(p.shade, 0.4)]); g.fillRect(x - 72, -400, 144, 400); frieze(g, x - 76, -414, 152, 15, p); merlons(g, x - 76, -414, 152, p, 17); eave(g, x - 72, -286, 144, p, 11); eave(g, x - 72, -146, 144, p, 11); jharokha(g, x, -196, 88, p); for (const d of [-36, 36]) W(x + d, -308, 34, 66); for (const d of [-42, 0, 42]) W(x + d, -44, 30, 66); chhatri(g, x, -434, 104, p); for (const d of [-58, 58]) dome(g, x + d, -432, 13, p); }
  // the middle, in steps
  B(420, -300, 360, 300); frieze(g, 414, -314, 372, 15, p); eave(g, 420, -178, 360, p, 13); for (const a of [-140, -88, 88, 140]) W(600 + a, -204, 34, 66); for (const a of [-146, -96, 96, 146]) W(600 + a, -40, 36, 88);
  B(476, -450, 248, 140); frieze(g, 470, -464, 260, 15, p); merlons(g, 470, -464, 260, p, 17); eave(g, 476, -326, 248, p, 13); for (const a of [-92, -46, 46, 92]) W(600 + a, -346, 30, 70); W(600, -346, 44, 88); merlons(g, 414, -314, 62, p, 15); merlons(g, 724, -314, 62, p, 15);
  jharokha(g, 600, -204, 108, p); // over the gate
  B(520, -540, 160, 78); frieze(g, 514, -552, 172, 13, p); for (const a of [-52, 0, 52]) W(600 + a, -474, 32, 54); chhatri(g, 502, -478, 58, p); chhatri(g, 698, -478, 58, p); chhatri(g, 440, -330, 54, p); chhatri(g, 760, -330, 54, p); dome(g, 600, -566, 88, p, { sh: 1 }); for (const d of [-88, 88]) chhatri(g, 600 + d, -554, 40, p);
  // the gate and the steps to the water
  g.fillStyle = css(p.trim); g.fillRect(545, -128, 110, 128); g.strokeStyle = css(p.gold); g.lineWidth = 1.6; g.strokeRect(551, -122, 98, 122); cuspA(g, 600, 0, 78, 112); g.fillStyle = lin(g, 0, -112, 0, 0, ["#A64B1E", "#F2A33E", p.glow, "#FFF8DA"]); g.fill(); g.strokeStyle = css(p.gold); g.lineWidth = 2.4; g.stroke(); clipTo(g, () => cuspA(g, 600, 0, 78, 112), () => { cuspA(g, 600, 0, 44, 76); g.fillStyle = css("#FFFDF0", 0.75); g.fill(); g.strokeStyle = css("#C97A2B", 0.6); g.stroke(); });
  if (o.plinth !== 0) { g.fillStyle = lin(g, 0, 0, 1200, 0, [p.lit, p.stone, p.shade]); g.fillRect(-10, 0, 1220, 46); frieze(g, -10, 0, 1220, 12, p, 90); for (let i = 0; i < 24; i++) { const x = 26 + i * 50; if (x > 480 && x < 720) continue; cuspA(g, x, 46, 30, 30); g.fillStyle = lin(g, 0, 16, 0, 46, [dark(p.dusk, 0.3), mix(p.dusk, p.glow, 0.35)]); g.fill(); g.strokeStyle = css(p.trim, 0.8); g.lineWidth = 1.2; g.stroke(); }
    for (let i = 0; i < 6; i++) { const y = i * 9, w = 150 + i * 22; g.fillStyle = lin(g, 600 - w / 2, 0, 600 + w / 2, 0, [lite(p.trim, 0.3), p.trim, p.lit, p.stone]); g.fillRect(600 - w / 2, y, w, 9); g.fillStyle = css(p.shade, 0.55); g.fillRect(600 - w / 2, y + 7.4, w, 1.6); } } }

/* ---- trees ---- */
function cypress(g, x, y, h, o = {}) {
  const w = h * (o.w || 0.2), c = o.c || ["#0F2F2A", "#1F5A45", "#5B9A62"], W = (t) => w * 0.5 * pow(sin(PI * pow(t, 0.62)), 0.7) * (1 - t * 0.25);
  brush(g, [[x, y], [x, y - h * 0.12]], w * 0.12, w * 0.08, "#4A2C22"); const P = []; for (let i = 0; i <= 30; i++) P.push([x - W(i / 30), y - h * 0.06 - (i / 30) * h * 0.94]); for (let i = 30; i >= 0; i--) P.push([x + W(i / 30), y - h * 0.06 - (i / 30) * h * 0.94]);
  g.save(); g.shadowColor = "rgba(10,10,20,.4)"; g.shadowBlur = w * 0.12 * (g.S || 1); poly(g, P); g.fillStyle = css(c[0]); g.fill(); g.restore();
  const n = o.n || 900; for (let i = 0; i < n; i++) { const t = rr(0, 1), s = rr(-1, 1), z = (i / n), l = w * rr(0.12, 0.24), k = max(0, min(1, z * 0.75 - s * 0.35 + rr(-0.15, 0.2))); blade(g, { x: x + s * W(t) * 0.98, y: y - h * 0.04 - t * h * 0.94, a: -PI / 2 + s * 0.5 + rr(-0.2, 0.2), l, w: l * 0.3, c: [ramp(c, k * 0.6), jit(ramp(c, k), 8)], hair: 0, out: 0, lw: 0.6 }); }
  if (o.vine) { for (const [ph, col] of [[0, 1], [PI, 0.8]]) { const q = []; for (let i = 0; i <= 40; i++) { const t = i / 40; q.push([x + sin(t * 15 + ph) * W(t * 0.93) * 1.02, y - h * 0.05 - t * h * 0.86]); } brush(g, q, w * 0.035, w * 0.012, "#6B7F3C"); q.forEach((z, i) => { if (i % 2) { const s = w * 0.095 * (1.1 - i / 70) * col; (o.fl || star)(g, z[0] + rr(-2, 2), z[1], s, { c: o.vine, eye: "#FFE08A" }); } else leaf(g, z[0], z[1], rr(-3, 0), w * 0.15, { vein: 0, hair: 2, c: GREEN[2] }); }); } } }
function tree(g, x, y, h, o = {}) { // a mango tree: clumps of painted leaves
  const c = o.c || GREEN, w = h * (o.w || 0.8), tr = o.tr || "#5B3A2C";
  const limb = (p, a, b) => { const q = spl(p); brush(g, q, a * 1.15, b * 1.15, dark(tr, 0.5)); brush(g, q, a, b, tr); for (let i = 0; i < 12; i++) { const d = rr(-0.4, 0.4); brush(g, q.map((z) => [z[0] + d * a, z[1]]), a * 0.04, a * 0.02, d < 0 ? lite(tr, 0.4) : dark(tr, 0.45), 0.5); } };
  const by = y - h * 0.36; limb([[x, y], [x - h * 0.015, y - h * 0.2], [x + h * 0.01, by], [x, y - h * 0.62]], h * 0.07, h * 0.03); for (const s of [-1, 1]) limb([[x, by], [x + s * w * 0.17, by - h * 0.1], [x + s * w * 0.32, by - h * 0.2]], h * 0.035, h * 0.012);
  const K = []; const n = o.n || 34; for (let i = 0; i < n; i++) { const a = rr(0, TAU), r = pow(rnd(), 0.6); K.push([x + cos(a) * r * w * 0.42, y - h * 0.66 + sin(a) * r * h * 0.26]); } K.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy] of K) { const R = h * rr(0.12, 0.16); for (let i = 0; i < 16; i++) { const a = rr(0, TAU), q = rr(0.1, 0.75) * R; leaf(g, cx + cos(a) * q, cy + sin(a) * q * 0.85, a * 0.6 + 0.5, R * 0.55, { wr: 0.42, vein: 0, hair: 0, c: [dark(c[0][0], 0.3), dark(c[0][0], 0.15), dark(c[0][1], 0.25)] }); }
    const m = o.m || 26; for (let i = 0; i < m; i++) { const a = rr(0, TAU), q = R * rr(0, 0.55), l = R * rr(0.45, 0.68), up = 0.5 - sin(a) * 0.5; const G = c[(rnd() * c.length) | 0], k = up * 0.55 - cos(a) * 0.12; leaf(g, cx + cos(a) * q, cy + sin(a) * q * 0.8, atan2(sin(a) * 0.7 + 0.55, cos(a)) + rr(-0.25, 0.25), l, { wr: 0.3, vein: l > 13 ? 5 : 0, hair: l > 9 ? 4 : 1, c: G.map((v, j) => (k > 0.3 ? lite(v, (k - 0.3) * 0.7) : dark(v, 0.3 - k))) }); }
    if (o.fruit && rnd() < 0.55) { const fx = cx + rr(-0.4, 0.4) * R, fy = cy + R * 0.45, s = h * 0.022; brush(g, [[fx, fy - s * 2.2], [fx, fy]], 0.8, 0.8, "#56713A"); g.fillStyle = rad(g, fx - s * 0.4, fy + s * 0.2, s * 2.2, ["#FFE58A", "#F2A02E", "#C4481F"]); g.beginPath(); g.ellipse(fx, fy + s, s, s * 1.35, 0.25, 0, TAU); g.fill(); g.strokeStyle = "rgba(90,30,10,.6)"; g.lineWidth = 0.7; g.stroke(); }
    if (o.bloom && rnd() < 0.7) for (let i = 0; i < 4; i++) star(g, cx + rr(-0.7, 0.7) * R, cy + rr(-0.7, 0.3) * R, h * rr(0.014, 0.022), { c: o.bloom }); } }
function plantain(g, x, y, h, o = {}) {
  brush(g, [[x, y], [x + h * 0.02, y - h * 0.5]], h * 0.1, h * 0.05, "#6F8B4E"); for (let i = 0; i < 6; i++) brush(g, [[x + rr(-0.04, 0.04) * h, y], [x + rr(-0.02, 0.03) * h, y - h * 0.48]], 1, 0.6, pick(["#3E5B32", "#A9BC74"]), 0.6);
  for (const [a, l] of [[-2.7, 0.62], [-0.45, 0.62], [-2.35, 0.72], [-0.8, 0.72], [-2.0, 0.8], [-1.15, 0.8], [-1.6, 0.84]]) { const s = a < -PI / 2 ? -1 : 1; blade(g, { x: x + h * 0.02, y: y - h * 0.46, a: a - s * 0.25, l: h * l, w: h * 0.17, b: s * 1.15, p: prof.lance, c: [jit("#2E6A45", 8), jit("#5C9A55", 8), jit("#B4CE74", 8)], vein: 22, hair: 26, sh: h * 0.02, rib: "#DCE7A0", lw: max(0.7, h * 0.005) }); } }

/* ---- the peacock: feet at (x, y), looking left when f = 1; the train falls behind and down ---- */
function peacock(g, x, y, s, f = 1, o = {}) {
  g.save(); g.translate(x, y); g.scale(f * s, s); const bl = ["#0B2B6B", "#1557A6", "#39A9C9"], gr = ["#0E4A3E", "#1E8063", "#9CC25A"];
  const root = [18, -62], N = o.n || 64, drop = o.drop ?? 1;
  const F = []; for (let i = 0; i < N; i++) { const t = i / (N - 1), sp = (t - 0.5) * 2; F.push([sp, (i % 2 ? rr(0.88, 1.04) : rr(0.42, 0.9)) * (1 - abs(sp) * 0.16), i]); } F.sort((a, b) => b[1] - a[1]);
  for (const [sp, L] of F) { const q = spl([root, [58, -58 + sp * 8], [104, -34 + sp * 19 + 16 * drop], [150, 6 + sp * 30 + 50 * drop], [186, 48 + sp * 34 + 92 * drop]].map((z, i) => [root[0] + (z[0] - root[0]) * L, root[1] + (z[1] - root[1]) * (i ? L : 1)]), 7);
    for (let i = 3; i < q.length - 1; i++) { const a = atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0]); for (const d of [1, -1]) { const an = a + d * 0.62, l = 9 + i * 0.16; brush(g, [q[i], [q[i][0] + cos(an) * l, q[i][1] + sin(an) * l]], 0.9, 0.3, jit(ramp(gr, 0.25 + (i / q.length) * 0.6 + rr(-0.15, 0.15)), 10), 0.85); } }
    brush(g, q, 1, 0.5, "#E5C567", 0.9);
    const e = q[q.length - 1], a = atan2(e[1] - q[q.length - 4][1], e[0] - q[q.length - 4][0]); g.save(); g.translate(e[0], e[1]); g.rotate(a); for (const [rx, ry, c, dx] of [[11.5, 7.6, "#2F8A5C", 0], [10, 6.5, "#C9B24A", 0], [8, 5.4, "#A8602C", 0.4], [6, 4.3, "#2BA3B8", 1], [3.9, 3.1, "#122A7A", 1.6]]) { g.fillStyle = css(jit(c, 8)); g.beginPath(); g.ellipse(dx, 0, rx, ry, 0, 0, TAU); g.fill(); } g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(-3, -3, 4, 1.2, 0.2, 0, TAU); g.fill(); g.restore(); }
  for (const d of [0, 9]) { brush(g, [[4 + d, -46], [0 + d, -20], [3 + d, -1]], 4.2, 1.8, "#8C6A4A"); for (const k of [-7, 0, 6]) brush(g, [[3 + d, -1], [3 + d + k, 1.6]], 1.6, 0.7, "#8C6A4A"); }
  blade(g, { x: 38, y: -60, a: PI + 0.02, l: 60, w: 42, b: 0.55, p: prof.round, c: [gr[1], bl[1], bl[2]], hair: 70, sh: 2, lw: 0.8 });
  for (let i = 0; i < 60; i++) { const t = rnd(), px = 36 - t * 30, py = -66 + rr(-13, 13) * (1 - t * 0.3); g.strokeStyle = css(ramp(["#D9B24A", "#4FA37A", "#1F6E86"], t), 0.9); g.lineWidth = 0.8; g.beginPath(); g.arc(px, py, 3.2, -0.9, 1.3); g.stroke(); }
  blade(g, { x: 26, y: -60, a: 0.25, l: 34, w: 17, b: 0.3, p: prof.leaf, c: ["#7A4A2A", "#C98F4E", "#F0D49A"], hair: 24, vein: 6, sh: 2, lw: 0.7 });
  const nk = spl([[8, -60], [-13, -74], [-16, -93], [-9, -108], [-13, -119]], 8); brush(g, nk, 36, 9, dark(bl[0], 0.2), 1, 13); brush(g, nk, 34, 8, bl[1], 1, 12);
  nk.forEach((z, i) => { if (i % 1 === 0) for (let j = 0; j < 7; j++) { const w = 13 - (i / nk.length) * 9, d = rr(-1, 1); brush(g, [[z[0] + d * w, z[1] + 2], [z[0] + d * w + rr(-0.6, 0.6), z[1] - 5]], 0.9, 0.3, d < 0 ? bl[2] : bl[0], 0.6); } });
  g.fillStyle = css(bl[1]); g.beginPath(); g.ellipse(-15, -121, 6.6, 5.3, -0.15, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-17, -123.4, 3.6, 1.2, -0.2, 0, TAU); g.ellipse(-16.4, -119.4, 3.2, 1, 0.1, 0, TAU); g.fill(); g.fillStyle = "#150B12"; g.beginPath(); g.arc(-17, -121.5, 1.25, 0, TAU); g.fill();
  poly(g, [[-20.6, -123], [-28, -120.2], [-20.5, -118.6]]); g.closePath(); g.fillStyle = "#6E5A46"; g.fill();
  for (let i = 0; i < 6; i++) { const a = -PI / 2 + 0.55 - i * 0.22, e = [-13 + cos(a) * 15, -125 + sin(a) * 13]; brush(g, [[-13, -125], e], 0.6, 0.6, "#1C5C6E"); g.fillStyle = css("#2FA3BC"); g.beginPath(); g.ellipse(e[0], e[1], 2, 2.6, a + PI / 2, 0, TAU); g.fill(); g.fillStyle = css("#E9C75A"); g.beginPath(); g.arc(e[0], e[1], 0.8, 0, TAU); g.fill(); }
  g.restore(); }

/* ---- parts of the pictures ---- */
const lobePts = (x, y, w, h, rise, n) => { const l = x - w / 2, s = y - h + rise, P = [[l, s]]; for (let i = 1; i <= n; i++) { const th = (i / n) * (PI / 2); P.push([x - (w / 2) * cos(th) * (i === n ? 0 : 1), s - rise * (0.84 * sin(th) + (i === n ? 0.16 : 0))]); } return P; };
/** A broad cusped arch: foot centre (x, y), n lobes a side. */
function lobedP(g, x, y, w, h, rise, n = 5) {
  const P = lobePts(x, y, w, h, rise, n), half = (a, b, i, s) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = hypot(dx, dy), k = i === n - 1 ? 0.12 : 0.42, nx = (dy / L) * s, ny = (-dx / L) * s; return [mx + nx * L * k, my + ny * L * k]; };
  g.moveTo(x - w / 2, y); g.lineTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const c = half(P[i], P[i + 1], i, 1); g.quadraticCurveTo(c[0], c[1], P[i + 1][0], P[i + 1][1]); }
  const Q = P.map((p) => [2 * x - p[0], p[1]]); for (let i = n; i > 0; i--) { const c = half(Q[i], Q[i - 1], i - 1, 1); g.quadraticCurveTo(c[0], c[1], Q[i - 1][0], Q[i - 1][1]); } g.lineTo(x + w / 2, y); g.closePath(); }
const lobedA = (g, ...a) => { g.beginPath(); lobedP(g, ...a); };

function cloud(G, x, y, w, c, o = {}) { // curled, gold-edged, as the court painters drew them
  const n = o.n || 11, h = w * (o.h || 0.2), P = [], g = mk(G.canvas.width, G.canvas.height); g.setTransform(G.getTransform()); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; P.push([x - w / 2 + t * w, y - sin(t * PI) * h * rr(0.1, 0.95), w * rr(0.05, 0.085) * (0.55 + sin(t * PI) * 0.75)]); } P.sort((a, b) => a[1] - b[1]);
  for (const [px, py, r] of P) { g.fillStyle = lin(g, 0, py - r, 0, y + h * 0.4, [lite(c[0], 0.4), c[0], c[1]]); g.beginPath(); g.arc(px, py, r, 0, TAU); g.rect(px - r, py, r * 2, max(0, y + h * 0.4 - py)); g.fill();
    g.strokeStyle = css(o.rim || "#FFE3AE", 0.8); g.lineWidth = max(0.7, r * 0.045); g.beginPath(); g.arc(px, py, r, PI * 1.0, TAU); g.stroke(); g.lineWidth *= 0.7; g.beginPath(); for (let k = 0; k < 22; k++) { const a = PI * 1.15 + k * 0.3, q = r * (0.7 - k * 0.028); g[k ? "lineTo" : "moveTo"](px + cos(a) * q, py + r * 0.08 + sin(a) * q); } g.stroke(); }
  g.globalCompositeOperation = "destination-out"; g.fillStyle = lin(g, 0, y - h * 0.35, 0, y + h * 0.38, ["rgba(0,0,0,0)", "rgba(0,0,0,1)"]); g.fillRect(x - w, y - h * 0.35, w * 2, h * 2);
  lay(G, g, { a: o.a ?? 0.8 }); }
function sky(g, x, y, w, h, p, o = {}) {
  g.fillStyle = lin(g, 0, y, 0, y + h, p.sky); g.fillRect(x, y, w, h);
  for (let i = 0; i < h * 0.9; i++) { const yy = y + rr(0, h), xx = rr(x - 60, x + w), l = rr(60, 260); brush(g, [[xx, yy], [xx + l / 2, yy + rr(-3, 3)], [xx + l, yy + rr(-2, 2)]], 0.4, 0.4, jit(ramp(p.sky, min(1, max(0, (yy - y) / h + rr(-0.12, 0.12)))), 9), 0.35, rr(1.5, 6)); }
  for (let i = 0; i < (p.stars || 0) * (o.stars ?? 110); i++) { const yy = y + pow(rnd(), 1.6) * h * 0.55, xx = rr(x, x + w), r = rr(0.5, 1.7); g.fillStyle = css("#FFF4D0", rr(0.35, 0.95)); g.beginPath(); g.arc(xx, yy, r, 0, TAU); g.fill(); if (r > 1.45) { brush(g, [[xx - 6, yy], [xx + 6, yy]], 0.1, 0.1, "#FFF4D0", 0.7, 1); brush(g, [[xx, yy - 6], [xx, yy + 6]], 0.1, 0.1, "#FFF4D0", 0.7, 1); } } }
function moon(g, x, y, r, p) { g.fillStyle = rad(g, x, y, r * 5, [css(p.glowSky, 0.55), css(p.glowSky, 0.16), css(p.glowSky, 0)], r * 0.9); g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); g.fillStyle = rad(g, x - r * 0.3, y - r * 0.3, r * 1.5, ["#FFFDF2", p.glowSky, mix(p.glowSky, "#D08A4A", 0.35)]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); clipTo(g, () => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, () => { for (let i = 0; i < 50; i++) { const a = rnd() * TAU, q = r * rnd(); g.fillStyle = css(mix(p.glowSky, "#A8763C", 0.4), 0.12); g.beginPath(); g.ellipse(x + cos(a) * q, y + sin(a) * q, r * rr(0.05, 0.22), r * rr(0.04, 0.14), a, 0, TAU); g.fill(); } }); g.strokeStyle = css("#FFE9B0", 0.8); g.lineWidth = r * 0.03; g.beginPath(); g.arc(x, y, r * 1.12, 0, TAU); g.stroke(); }
function hills(g, x, y, w, h, c, sd) { seed(sd); const P = []; let v = rr(0.4, 0.8); for (let i = 0; i <= 9; i++) { P.push([x + (w * i) / 9, y - h * v]); v = max(0.25, min(1, v + rr(-0.35, 0.35))); } const q = spl(P); poly(g, q.concat([[x + w, y], [x, y]])); g.closePath(); g.fillStyle = lin(g, 0, y - h, 0, y, [lite(c, 0.16), c]); g.fill(); for (let i = 0; i < w * 0.7; i++) { const k = (rnd() * (q.length - 1)) | 0, yy = q[k][1] + pow(rnd(), 1.5) * (y - q[k][1]); const s = rr(1.5, 4.5); g.fillStyle = css(jit(rnd() > 0.5 ? lite(c, 0.15) : dark(c, 0.22), 6), 0.55); g.beginPath(); g.ellipse(q[k][0] + rr(-5, 5), yy, s, s * 0.75, 0, 0, TAU); g.fill(); } }
/** Water from y down: what stands above it mirrored, then painted ripples. */
function water(g, x, y, w, h, p, o = {}) {
  const S = g.S || 1, T = g.getTransform(), src = mk(g.canvas.width, g.canvas.height); src.drawImage(g.canvas, 0, 0);
  g.fillStyle = lin(g, 0, y, 0, y + h, p.water); g.fillRect(x, y, w, h);
  if (o.mirror !== 0) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const sx = T.a * x + T.e, Y = T.d * y + T.f, sw = T.a * w; g.setTransform(1, 0, 0, 1, 0, 0); const k = o.squash || 0.62; for (let r = 0; r < T.d * h; r += 2) { const sy = Y - r / k; if (sy < 2) break; const t = r / (T.d * h); g.globalAlpha = (o.ma ?? 0.62) * (1 - t * 0.75); g.drawImage(src.canvas, sx, sy - 3, sw, 3, sx + sin(r * 0.42 / S) * (0.6 + t * 3.4) * S + sin(r * 0.13 / S) * 1.6 * S * t, Y + r, sw, 2.4); } g.restore(); }
  clipTo(g, () => { g.beginPath(); g.rect(x, y, w, h); }, () => { let yy = y + 2, st = o.step || 4; while (yy < y + h) { const t = (yy - y) / h, l = 14 + t * 60; for (let xx = x + rr(-l, 0); xx < x + w; xx += l * rr(0.7, 1.5)) { if (rnd() < 0.18) continue; brush(g, [[xx, yy + rr(-1, 1)], [xx + l * 0.25, yy + 1.2 + t * 2.4], [xx + l * 0.5, yy + rr(-0.5, 0.5)]], 0.2, 0.2, rnd() > 0.45 ? lite(ramp(p.water, max(0, t - 0.25)), 0.38) : dark(ramp(p.water, t), 0.25), rr(0.18, 0.5), 0.7 + t * 1.5); } yy += st + t * 7; }
    if (o.glint) for (let i = 0; i < 90; i++) { const t = pow(rnd(), 1.3), xx = o.glint + rr(-1, 1) * (14 + t * 60); brush(g, [[xx - 8 - t * 12, y + t * h], [xx + 8 + t * 12, y + t * h]], 0.2, 0.2, p.glowSky, 0.55 * (1 - t * 0.6), 1.4 + t * 1.6); } }); }
/** The lotus bed: pads far to near, then flowers. */
function lotusBed(g, x0, x1, y0, y1, s, o = {}) {
  const I = [], n = o.n || 26; for (let i = 0; i < n; i++) { const t = pow(rnd(), 0.8); I.push([rr(x0, x1), y0 + (y1 - y0) * t, s * (0.35 + t * 0.75), 0]); } for (let i = 0; i < (o.f || 9); i++) { const t = (i + rr(0.1, 0.9)) / (o.f || 9), z = pow(rr(0.05, 1), 0.7); I.push([x0 + (x1 - x0) * ((t * 7.3) % 1), y0 + (y1 - y0) * z, s * (0.35 + z * 0.75), 1]); } I.sort((a, b) => a[1] + a[3] * s * 0.12 - b[1] - b[3] * s * 0.12);
  for (const [x, y, r, f] of I) { if (!f) { pad(g, x, y, r * 0.85, 0.34, { c: o.pc }); if (rnd() < 0.3) pad(g, x + r * 0.7, y + r * 0.15, r * 0.5, 0.34, { c: o.pc }); } else { const h = r * rr(0.2, 0.9), b = rnd() < 0.25; brush(g, [[x + rr(-4, 4), y + r * 0.1], [x, y - h]], r * 0.05, r * 0.04, "#557B45"); lotus(g, x, y - h, r * (b ? 0.45 : 0.72), { c: pick(o.c || [PINK, PINK, WHITE, ROSE]), bud: b ? 1 : 0, a: rr(-0.12, 0.12) }); } } }
/** Flowers standing on the ground, as in the albums' plant studies. */
function plant(g, x, y, h, kind, o = {}) {
  const n = o.n || 5, G = o.g || pick(GREEN), tops = [];
  for (let i = 0; i < n; i++) { const t = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0, hh = h * (1 - abs(t) * rr(0.2, 0.42)) * rr(0.9, 1.04), x1 = x + t * h * (o.sp || 0.34); tops.push([stem(g, [[x + t * h * 0.035, y], [x + t * h * 0.08, y - hh * 0.4], [x1 * 0.75 + x * 0.25, y - hh * 0.75], [x1, y - hh]], h * 0.013, h * 0.007, G[1]), t, hh]); }
  const long = kind === "iris" || kind === "lily";
  for (let i = 0; i < (long ? 9 : 7); i++) { const t = (i / (long ? 8 : 6) - 0.5) * 2; blade(g, { x: x + t * h * 0.03, y, a: -PI / 2 + t * (long ? 0.75 : 1.15), l: h * (long ? rr(0.55, 0.75) : rr(0.26, 0.4)), w: h * (long ? 0.05 : 0.1), b: t * 0.9, p: prof.lance, c: G.map((q) => jit(q, 8)), vein: long ? 0 : 8, hair: 14, sh: h * 0.01, lw: max(0.7, h * 0.0028) }); }
  if (!long) for (const [q, t] of tops) for (const k of [0.35, 0.55, 0.74]) { const z = q[Math.round(k * (q.length - 1))]; leaf(g, z[0], z[1], -PI / 2 + (rnd() > 0.5 ? 1 : -1) * rr(0.6, 1.1), h * 0.13, { c: G, wr: 0.4, vein: 6 }); }
  for (const [q, t] of tops.sort((a, b) => abs(b[1]) - abs(a[1]))) { const e = q[q.length - 1], s = h * (o.fs || 0.115); if (abs(t) > 0.85 && rnd() < 0.7 && kind !== "iris") { bud(g, e[0], e[1], -PI / 2 + t * 0.6, s * 1.05, o.c || ROSE); continue; }
    ({ iris: () => iris(g, e[0], e[1], s * 1.25, { c: o.c }), poppy: () => poppy(g, e[0], e[1], s, { c: o.c, a: PI / 2 + rr(-0.2, 0.2) }), rose: () => rose(g, e[0], e[1], s, { c: o.c }), marigold: () => marigold(g, e[0], e[1], s * 0.9, { c: o.c }), lotus: () => lotus(g, e[0], e[1], s * 1.4, { c: o.c }), star: () => { for (const [dx, dy, k] of [[-0.8, 0.3, 0.75], [0.8, 0.35, 0.7], [0, -0.7, 0.8], [0, 0.2, 1]]) star(g, e[0] + dx * s, e[1] + dy * s, s * 0.72 * k, { c: o.c }); }, lily: () => star(g, e[0], e[1], s * 1.2, { c: o.c || CORAL, n: 6, eye: "#7E1028" }) })[kind](); } }
const tuft = (g, x, y, s) => { for (let i = 0; i < 7; i++) blade(g, { x: x + rr(-0.2, 0.2) * s, y, a: -PI / 2 + rr(-0.9, 0.9), l: s * rr(0.5, 1), w: s * 0.1, b: rr(-0.6, 0.6), p: prof.lance, c: pick(GREEN), hair: 2, lw: 0.6 }); };

/* ---- garlands, lamps, cloth ---- */
const pom = (g, x, y, r, c) => { if (r > 5.6) return marigold(g, x, y, r, { c }); g.fillStyle = css(dark(c[0], 0.25)); g.beginPath(); g.arc(x + r * 0.12, y + r * 0.2, r * 1.02, 0, TAU); g.fill(); for (const [q, n] of [[0.72, 9], [0.4, 6], [0, 1]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + q; g.fillStyle = css(jit(mix(c[1], c[2], 0.75 - q * 0.8 + (-sin(a) - cos(a)) * 0.12), 10)); g.beginPath(); g.arc(x + cos(a) * r * q, y + sin(a) * r * q, r * 0.36, 0, TAU); g.fill(); } };
const MG = [GOLDF, ["#B23A12", "#EE6A1F", "#FFA24A"], GOLDF, ["#C9A66B", "#FFF3D6", "#FFFFFF"]];
function swag(g, a, b, dip, r, cs = MG) { const L = hypot(b[0] - a[0], b[1] - a[1]) + dip * 1.2, n = Math.round(L / (r * 1.55)); for (let i = 0; i <= n; i++) { const t = i / n; pom(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sin(t * PI) * dip, r * rr(0.92, 1.06), cs[i % cs.length]); } }
function strand(g, x, y, l, r, cs = MG, end = 1) { brush(g, [[x, y], [x, y + l]], 0.8, 0.8, "#6E8A4A"); const n = Math.round(l / (r * 1.7)); for (let i = 0; i < n; i++) pom(g, x + sin(i * 0.5) * r * 0.1, y + (i + 0.5) * (l / n), r, cs[i % cs.length]); if (end) bud(g, x, y + l - r * 0.2, PI / 2, r * 2.4, ROSE); }
const glow = (g, x, y, r, c = "#FFD777", a = 0.6) => { g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = rad(g, x, y, r, [css(c, a), css(c, a * 0.35), css(c, 0)]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const flame = (g, x, y, s) => { glow(g, x, y - s * 0.5, s * 5, "#FFC25A", 0.55); blade(g, { x, y, a: -PI / 2, l: s * 1.7, w: s * 0.85, p: prof.lotus, c: ["#F0641E", "#FFB52E", "#FFF2B0"], hair: 4, out: 0 }); blade(g, { x, y: y - s * 0.1, a: -PI / 2, l: s * 0.95, w: s * 0.45, p: prof.lotus, c: ["#FFE48A", "#FFFBE0", "#FFFFFF"], hair: 0, out: 0 }); };
/** Turned brass: half-widths down an axis. */
function brass(g, x, y, P, c = ["#6E3F10", "#C98A2C", "#FFE9A3", "#D9A03A", "#8A5416", "#E0AF52"]) { const w = max(...P.map((q) => q[0])), L = spl(P.map((q) => [-q[0], q[1]]), 5), R = L.map((q) => [-q[0], q[1]]).reverse(); g.save(); g.translate(x, y); g.save(); g.shadowColor = "rgba(20,6,14,.45)"; g.shadowBlur = 5 * (g.S || 1); g.shadowOffsetY = 2 * (g.S || 1); poly(g, L.concat(R)); g.closePath(); g.fillStyle = lin(g, -w, 0, w, 0, c); g.fill(); g.restore(); clipTo(g, () => { poly(g, L.concat(R)); g.closePath(); }, () => { for (const q of P) brush(g, [[-q[0], q[1]], [0, q[1] + q[0] * 0.08], [q[0], q[1]]], 0.7, 0.7, dark(c[0], 0.2), 0.45); for (let i = 0; i < 26; i++) { const xx = rr(-w, w), y0 = P[0][1] + rnd() * (P[P.length - 1][1] - P[0][1]); brush(g, [[xx, y0], [xx, y0 + w * 0.3]], 0.4, 0.4, xx < 0 ? "#FFF3C0" : "#5A300A", 0.35); } }); poly(g, L.concat(R)); g.closePath(); g.strokeStyle = "rgba(80,40,8,.75)"; g.lineWidth = 0.8; g.stroke(); g.restore(); }
function lampStand(g, x, y, h, lit = 1) { const s = h / 100; brass(g, x, y, [[13, 0], [14, -3], [6, -7], [3, -12], [5, -16], [2.4, -22], [2, -44], [4.4, -48], [2, -52], [2, -72], [5, -76], [2.6, -80], [13, -86], [15, -91], [13, -92]].map((q) => [q[0] * s, q[1] * s]).reverse()); brass(g, x, y, [[1.2, -104], [2.4, -99], [1.4, -95], [3, -91]].map((q) => [q[0] * s, q[1] * s])); if (lit) for (const d of [-11, 11, -4, 4]) flame(g, x + d * s, y - 91 * s, 4.6 * s); }
function lantern(g, x, y, s, c = "#D9562E") { brush(g, [[x, y - s * 4.5], [x, y - s]], 0.8, 0.8, "#8A5A20"); glow(g, x, y, s * 3.4, "#FFC765", 0.6); g.fillStyle = rad(g, x, y + s * 0.1, s * 1.1, ["#FFF3B8", "#FFC04E", c]); g.beginPath(); g.ellipse(x, y, s * 0.72, s * 0.86, 0, 0, TAU); g.fill(); for (const k of [-0.55, -0.2, 0.2, 0.55]) { g.strokeStyle = "rgba(120,60,10,.75)"; g.lineWidth = max(0.7, s * 0.05); g.beginPath(); g.ellipse(x, y, s * 0.72 * abs(k), s * 0.86, 0, k < 0 ? PI / 2 : -PI / 2, k < 0 ? PI * 1.5 : PI / 2); g.stroke(); } brass(g, x, y - s * 0.8, [[s * 0.1, -s * 0.45], [s * 0.42, -s * 0.12], [s * 0.36, 0]]); brass(g, x, y + s * 0.76, [[s * 0.36, 0], [s * 0.3, s * 0.12], [s * 0.05, s * 0.4]]); }
function cloth(g, P, c, o = {}) { // a patch of silk with folds; P is its outline, folds run along dir
  g.save(); if (o.sh) { g.shadowColor = "rgba(24,6,16,.5)"; g.shadowBlur = o.sh * (g.S || 1); g.shadowOffsetY = o.sh * 0.5 * (g.S || 1); } poly(g, P); g.closePath(); g.fillStyle = css(c); g.fill(); g.restore();
  const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys);
  clipTo(g, () => { poly(g, P); g.closePath(); }, () => { const n = o.n || 14; for (let i = 0; i < n; i++) { const t = (i + rr(0.2, 0.8)) / n, a = o.f ? o.f(t, 0) : [x0 + (x1 - x0) * t, y0], b = o.f ? o.f(t, 0.5) : [x0 + (x1 - x0) * t, (y0 + y1) / 2], d = o.f ? o.f(t, 1) : [x0 + (x1 - x0) * t, y1], w = ((x1 - x0) / n) * rr(0.5, 1), q = spl([a, b, d], 8); brush(g, q, w * 0.3, w * 0.8, dark(c, 0.55), 0.42, w * 0.6); brush(g, q.map((z) => [z[0] - w * 0.55, z[1]]), w * 0.15, w * 0.5, lite(c, 0.55), 0.4, w * 0.35); brush(g, q.map((z) => [z[0] - w * 0.55, z[1]]), 0.3, 0.8, "#FFFFFF", 0.35, 1); }
    if (o.buti) for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) { const s = o.buti, xx = x0 + i * s + (j % 2) * s * 0.5, yy = y0 + j * s * 0.8; if (xx > x1 || yy > y1) break; g.fillStyle = css(o.bc || "#F0C865", 0.8); g.beginPath(); g.ellipse(xx, yy, s * 0.1, s * 0.16, 0, 0, TAU); g.fill(); } }); }
function bolster(g, x, y, w, h, c) { g.save(); g.shadowColor = "rgba(20,6,14,.5)"; g.shadowBlur = 8 * (g.S || 1); g.shadowOffsetY = 4 * (g.S || 1); g.fillStyle = lin(g, 0, y - h, 0, y, [lite(c, 0.45), c, dark(c, 0.5)]); g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, h * 0.45); g.fill(); g.restore(); for (let i = 0; i < w / 9; i++) { const xx = x - w / 2 + h * 0.3 + i * 9; if (xx > x + w / 2 - h * 0.3) break; g.fillStyle = css("#F3CF74", 0.85); for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); g.ellipse(xx + (k === 0.5 ? 4 : 0), y - h * k, 1.3, 2, 0, 0, TAU); g.fill(); } } for (const s of [-1, 1]) { g.fillStyle = rad(g, x + s * (w / 2 - h * 0.12), y - h / 2, h * 0.5, ["#FFE79A", "#C98A2C"]); g.beginPath(); g.ellipse(x + s * (w / 2 - h * 0.1), y - h / 2, h * 0.13, h * 0.44, 0, 0, TAU); g.fill(); brush(g, [[x + s * w / 2, y - h / 2], [x + s * (w / 2 + h * 0.25), y - h * 0.2]], 2, 4, "#D9A03A"); } for (let i = 0; i < 40; i++) { const xx = rr(x - w / 2, x + w / 2 - 20), yy = y - rr(0.1, 0.95) * h; brush(g, [[xx, yy], [xx + 18, yy]], 0.3, 0.3, yy < y - h * 0.5 ? "#fff" : "#2A0A18", 0.2, 0.9); } }
function carpet(g, x, y, w, h, c, o = {}) { // seen flat, as in a miniature
  const [a, b, d] = c; g.save(); g.shadowColor = "rgba(20,6,14,.45)"; g.shadowBlur = 8 * (g.S || 1); g.fillStyle = css(a); g.fillRect(x, y, w, h); g.restore(); const m = o.m || h * 0.13;
  g.fillStyle = css(b); g.fillRect(x + m, y + m * 0.8, w - m * 2, h - m * 1.6); g.strokeStyle = css("#EBC468"); g.lineWidth = 1.4; g.strokeRect(x + m, y + m * 0.8, w - m * 2, h - m * 1.6); g.strokeRect(x + 2.5, y + 2, w - 5, h - 4);
  const F = (xx, yy, s, q) => { for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; g.fillStyle = css(q); g.beginPath(); g.ellipse(xx + cos(t) * s * 0.6, yy + sin(t) * s * 0.36, s * 0.42, s * 0.26, t, 0, TAU); g.fill(); } g.fillStyle = "#FFE79A"; g.beginPath(); g.ellipse(xx, yy, s * 0.28, s * 0.18, 0, 0, TAU); g.fill(); };
  const n = Math.round(w / (m * 1.5)); for (let i = 0; i <= n; i++) for (const yy of [y + m * 0.4, y + h - m * 0.4]) F(x + m * 0.5 + ((w - m) * i) / n, yy, m * 0.34, i % 2 ? d : "#F6E3BC"); const k = Math.round(h / (m * 1.4)); for (let i = 1; i < k; i++) for (const xx of [x + m * 0.5, x + w - m * 0.5]) F(xx, y + (h * i) / k, m * 0.32, i % 2 ? d : "#F6E3BC");
  clipTo(g, () => { g.beginPath(); g.rect(x + m, y + m * 0.8, w - m * 2, h - m * 1.6); }, () => { const s = m * 1.7; for (let j = 0; j < h / (s * 0.62); j++) for (let i = 0; i < w / s + 1; i++) { const xx = x + m + i * s + (j % 2) * s * 0.5, yy = y + m + j * s * 0.62; F(xx, yy, s * 0.17, (i + j) % 2 ? d : "#F3CF74"); for (const e of [-1, 1]) brush(g, [[xx + e * s * 0.16, yy], [xx + e * s * 0.3, yy - s * 0.12], [xx + e * s * 0.44, yy]], 0.5, 0.5, mix(d, "#F3CF74", 0.5), 0.8, 1.4); } });
  for (let i = 0; i < (w * h) / 60; i++) { const xx = rr(x, x + w), yy = rr(y, y + h); brush(g, [[xx, yy], [xx, yy + 3]], 0.4, 0.4, rnd() > 0.5 ? "#fff" : "#1A0610", 0.12); }
  if (o.fringe !== 0) for (let i = 0; i < h / 3; i++) for (const s of [0, 1]) brush(g, [[x + s * w, y + i * 3], [x + s * w + (s ? 6 : -6), y + i * 3 + 1]], 0.8, 0.4, "#F0DDB0", 0.9); }
function tiles(g, x, y, w, h, a, b, o = {}) { // floor in soft perspective
  const H = o.vy ?? y - h * 0.9; g.fillStyle = lin(g, 0, y, 0, y + h, [mix(a, b, 0.4), a]); g.fillRect(x, y, w, h); clipTo(g, () => { g.beginPath(); g.rect(x, y, w, h); }, () => { const cx = x + w / 2, R = [y]; let d = o.d || 8; while (R[R.length - 1] < y + h) { R.push(R[R.length - 1] + d); d *= 1.22; } const f = (k, yy) => cx + (k * (o.s || 46) * (yy - H)) / (y - H);
    for (let j = 0; j < R.length - 1; j++) for (let k = -30; k < 30; k++) { if ((j + k) % 2 === 0) { poly(g, [[f(k, R[j]), R[j]], [f(k + 1, R[j]), R[j]], [f(k + 1, R[j + 1]), R[j + 1]], [f(k, R[j + 1]), R[j + 1]]]); g.closePath(); g.fillStyle = css(jit(b, 5), 0.85); g.fill(); } } g.strokeStyle = css(dark(a, 0.4), 0.25); g.lineWidth = 0.8; for (const yy of R) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } g.fillStyle = lin(g, 0, y, 0, y + h * 0.5, [css(dark(a, 0.6), 0.35), css(dark(a, 0.6), 0)]); g.fillRect(x, y, w, h); for (let i = 0; i < w * 0.5; i++) { const xx = rr(x, x + w), yy = rr(y, y + h); brush(g, [[xx, yy], [xx + rr(8, 40), yy]], 0.3, 0.3, rnd() > 0.5 ? "#fff" : dark(a, 0.5), 0.14, 1); } }); }
function balustrade(g, x, y, w, h, p) { g.fillStyle = css(p.trim); g.fillRect(x, y - h, w, h); const n = Math.round(w / (h * 1.5)), s = w / n; for (let i = 0; i < n; i++) { const a = x + i * s; g.fillStyle = lin(g, a, 0, a + s, 0, [lite(p.trim, 0.3), p.lit]); g.fillRect(a, y - h, s, h); g.fillStyle = css(p.dusk, 0.62); g.fillRect(a + s * 0.12, y - h * 0.78, s * 0.76, h * 0.62); g.strokeStyle = css(p.trim); g.lineWidth = max(1, h * 0.045); clipTo(g, () => { g.beginPath(); g.rect(a + s * 0.12, y - h * 0.78, s * 0.76, h * 0.62); }, () => { const k = h * 0.21; for (let q = -1; q < 9; q++) for (let r = 0; r < 4; r++) { g.beginPath(); g.arc(a + s * 0.12 + q * k + (r % 2) * k * 0.5, y - h * 0.78 + r * k, k * 0.52, 0, TAU); g.stroke(); } }); g.fillStyle = lin(g, a - 4, 0, a + 6, 0, [lite(p.trim, 0.4), p.stone]); g.fillRect(a - h * 0.07, y - h * 1.1, h * 0.14, h * 1.1); dome(g, a, y - h * 1.1, h * 0.08, p); } g.fillStyle = css(lite(p.trim, 0.3)); g.fillRect(x, y - h * 1.02, w, h * 0.12); g.fillStyle = css(p.gold); g.fillRect(x, y - h * 0.9, w, 1.2); g.fillStyle = css(p.shade, 0.6); g.fillRect(x, y - 1.5, w, 2); }
function urli(g, x, y, w, o = {}) { const h = w * 0.3; brass(g, x, y, [[w * 0.5, -h], [w * 0.52, -h * 0.9], [w * 0.44, -h * 0.35], [w * 0.22, -h * 0.04], [w * 0.24, 0]]); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, ["#8A5416", "#FFE9A3", "#B87A24"]); g.beginPath(); g.ellipse(x, y - h, w * 0.5, w * 0.1, 0, 0, TAU); g.fill(); g.fillStyle = css(o.fill || "#2B6B73"); g.beginPath(); g.ellipse(x, y - h, w * 0.45, w * 0.08, 0, 0, TAU); g.fill(); clipTo(g, () => { g.beginPath(); g.ellipse(x, y - h - w * 0.06, w * 0.46, w * 0.14, 0, 0, TAU); }, () => { for (let i = 0; i < (o.n ?? 26); i++) { const a = rnd() * TAU, q = pow(rnd(), 0.5) * 0.92; pom(g, x + cos(a) * q * w * 0.42, y - h + sin(a) * q * w * 0.07, w * 0.03, pick(o.c || [...MG, ROSE])); } }); }
const petalsOn = (g, x, y, w, h, n, cs = [GOLDF, ROSE, CORAL]) => { for (let i = 0; i < n; i++) { const c = pick(cs), xx = rr(x, x + w), yy = rr(y, y + h), s = rr(2.5, 5) * (0.7 + ((yy - y) / h) * 0.6); blade(g, { x: xx, y: yy, a: rr(0, TAU), l: s * 2, w: s, p: prof.round, c: [c[1], c[1], c[2]], hair: 0, out: 0.5, sh: 1.2, lw: 0.6 }); } };

/* ---- the four palettes, as painted ---- */const rules = (g, x, y, w, h, L) => gilt(g, (l) => { for (const [d, t] of L) { l.lineWidth = t; l.lineJoin = "miter"; l.strokeRect(x - d, y - d, w + d * 2, h + d * 2); } }, { sh: 2 * (g.S || 1) });
const COURT = { lit: "#FBE0B4", stone: "#EDB983", shade: "#A8643F", trim: "#FFF8E6", gold: "#D9A441", glow: "#FFDC86", dusk: "#7A4A3A", accent: "#C8453A" };
const kalash = (g, x, y, s) => { brass(g, x, y, [[s * 0.2, -s * 1.02], [s * 0.3, -s * 0.94], [s * 0.18, -s * 0.84], [s * 0.42, -s * 0.6], [s * 0.5, -s * 0.38], [s * 0.36, -s * 0.12], [s * 0.2, 0]]); g.fillStyle = "#B3223B"; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(x + i * s * 0.14, y - s * 0.42 + abs(i) * -s * 0.008, s * 0.035, s * 0.05, 0, 0, TAU); g.fill(); } };
const coconut = (g, x, y, s) => { for (let i = 0; i < 7; i++) leaf(g, x, y, -PI / 2 + (i - 3) * 0.42, s * 0.75, { wr: 0.42, sh: 1, b: (i - 3) * 0.1 }); g.fillStyle = rad(g, x - s * 0.08, y - s * 0.35, s * 0.36, ["#D9A066", "#8E5429", "#5B3016"]); g.beginPath(); g.ellipse(x, y - s * 0.24, s * 0.22, s * 0.3, 0, 0, TAU); g.fill(); brush(g, [[x, y - s * 0.5], [x + s * 0.02, y - s * 0.72]], s * 0.1, 1, "#B98650"); };
const canopySwags = (g, x0, x1, y, n, d, r, cs) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) swag(g, [x0 + i * w, y], [x0 + (i + 1) * w, y], d, r, cs); };
const pot = (g, x, y, s, kind, c) => { brass(g, x, y, [[s * 0.36, -s * 0.62], [s * 0.44, -s * 0.56], [s * 0.36, -s * 0.46], [s * 0.46, -s * 0.3], [s * 0.3, -s * 0.06], [s * 0.34, 0]]); for (let i = 0; i < 16; i++) leaf(g, x + rr(-0.3, 0.3) * s, y - s * 0.6, -PI / 2 + rr(-1.4, 1.4), s * rr(0.4, 0.75), { sh: 1.5 }); for (const [dx, dy, r] of [[-0.42, -0.86, 0.2], [0.44, -0.88, 0.19], [-0.2, -1.16, 0.2], [0.24, -1.18, 0.21], [0, -0.86, 0.24], [0.02, -1.42, 0.17], [-0.5, -1.16, 0.13], [0.52, -1.2, 0.13]]) kind(g, x + dx * s, y + dy * s, r * s, { c: pick(c) }); };
function cushionSeat(g, x, y, w, c) { g.save(); g.shadowColor = "rgba(20,6,14,.45)"; g.shadowBlur = 7 * g.S; g.fillStyle = lin(g, 0, y - w * 0.13, 0, y, [lite(c, 0.4), c, dark(c, 0.45)]); g.beginPath(); g.roundRect(x - w / 2, y - w * 0.14, w, w * 0.14, w * 0.06); g.fill(); g.restore(); g.strokeStyle = "#EBC468"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - w * 0.48, y - w * 0.07); g.lineTo(x + w * 0.48, y - w * 0.07); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = "#F6D98A"; g.beginPath(); g.ellipse(x - w * 0.4 + i * w * 0.1, y - w * 0.105, 1.6, 2.4, 0, 0, TAU); g.fill(); } }
const sqrtY = (t) => Math.sqrt(max(0, 1 - pow(t * 2 - 1, 2)));
  window.PAINT = { seed, rnd, rr, pick, sin, cos, PI, min, max, abs, hypot, floor, atan2, pow, TAU, C, css, mix, lite, dark, jit, ramp, mk, lin, rad, clipTo, poly, spl, brush, prof, blade, GREEN, leaf, PINK, WHITE, RED, CORAL, BLUE, VIOL, GOLDF, ROSE, IVORY, lotus, rose, marigold, poppy, star, iris, bud, stem, spray, pad, blurF, noise, relief, lay, layer, GOLD, goldC, gilt, grain, shrink, cuspP, cuspA, wall, frieze, merlons, eave, windowA, dome, pillar, chhatri, jharokha, palace, cypress, tree, plantain, peacock, lobePts, lobedP, lobedA, cloud, sky, moon, hills, water, lotusBed, plant, tuft, pom, MG, swag, strand, glow, flame, brass, lampStand, lantern, cloth, bolster, carpet, tiles, balustrade, urli, petalsOn, COURT, kalash, coconut, canopySwags, pot, cushionSeat, sqrtY };
}
