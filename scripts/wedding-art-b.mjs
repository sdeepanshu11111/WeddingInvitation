#!/usr/bin/env node
/**
 * Paints the pictures of the wedding page's "court album" look (components/wedding-b): public/wedding-b/<name>.webp, and
 * <name>-l.webp for wide screens. Everything is drawn by code in a headless Chrome canvas (petals, leaves, stone, cloth),
 * then lit like a relief and saved small; nothing is traced or licensed. Same seeds, same pictures.
 *
 *   node scripts/wedding-art-b.mjs [--only=opening-sandhya,fn-*] [--out=dir]
 */
import ffmpeg from "ffmpeg-static";
import puppeteer from "puppeteer";
import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const arg = (k) => process.argv.slice(2).find((a) => a.startsWith("--" + k + "="))?.split("=")[1];
const only = arg("only")?.split(",");
const outDir = path.resolve(arg("out") || "public/wedding-b");

// [name, phone width, desktop width (0 = the same file), quality]
const P = ["sandhya", "chandni", "gulabi", "subah"];
const A = [
  ["paper", 420, 0, 90], ["attire", 640, 780, 58], ["flecks", 520, 0, 60], ["posies", 480, 0, 72], ["meadow", 700, 0, 60], ["meadow-wide", 1440, 0, 48], ["map", 700, 860, 58], ["letter", 520, 0, 68], ["rod", 640, 0, 66],
  ["silk-0", 210, 0, 62], ["silkmask-0", 105, 0, 40],
  ...["haldi", "mehendi", "sangeet", "wedding", "reception", "ring", "other"].map((n) => ["fn-" + n, 660, 840, 56]),
  ...P.flatMap((p) => [["border-" + p, 512, 0, 68], ["opening-" + p, 760, 900, 56], ["window-" + p, 560, 740, 56], ["closing-" + p, 720, 0, 62], ["closing-wide-" + p, 1400, 0, 54]]),
];

const wanted = (n) => !only || only.some((p) => new RegExp("^" + p.split("*").join(".*") + "$").test(n));
// Soft shadows live in the alpha channel, which WebP keeps without loss: fewer steps there halve the file.
const toWebp = (png, file, w, q) =>
  new Promise((ok, no) => {
    const p = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "png_pipe", "-i", "-", "-vf", "scale=" + w + ":-1:flags=lanczos,format=rgba,lutrgb=a='round(val/" + (/silk-/.test(file) ? 8.5 : 17) + ")*" + (/silk-/.test(file) ? 8.5 : 17) + "'", "-c:v", "libwebp", "-pix_fmt", "yuva420p", "-compression_level", "6", "-quality", String(q), file]);
    p.on("error", no).on("close", (c) => (c ? no(new Error("ffmpeg " + c)) : ok()));
    p.stdin.end(png);
  });

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"], protocolTimeout: 600000 });
try {
  const queue = A.filter(([n]) => wanted(n));
  await Promise.all(
    [1, 2, 3, 4].map(async () => {
      while (queue.length) {
        const [name, w, wide, q] = queue.shift();
        const page = await browser.newPage();
        const url = await page.evaluate("(" + painter + ")()[" + JSON.stringify(name) + "]().canvas.toDataURL('image/png')");
        await page.close();
        const png = Buffer.from(url.split(",")[1], "base64");
        for (const [size, file] of [[w, name + ".webp"], ...(wide ? [[wide, name + "-l.webp"]] : [])]) {
          await toWebp(png, path.join(outDir, file), size, q);
          console.log(file, Math.round((await stat(path.join(outDir, file))).size / 1024) + " KB");
        }
      }
    }),
  );
} finally {
  await browser.close();
}

/** Runs in the browser page: every picture is painted here, stroke by stroke. */
function painter() {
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

/* ---- the four palettes, as painted ---- */
const PAL = {
  sandhya: { lit: "#F6C9A2", stone: "#D98F75", shade: "#7B3A5C", trim: "#FFE9CC", gold: "#D9A441", glow: "#FFD778", dusk: "#552549", accent: "#A83A4E", sky: ["#24124A", "#4F2466", "#9C3862", "#E5774F", "#FBC177", "#FFDDA0"], water: ["#C4605A", "#5A2A5C", "#1E1240"], glowSky: "#FFE0A0", hill: ["#8A3A62", "#5B2A58"], cloud: ["#F2937A", "#A23E66"], stars: 0.9, ground: "#3B1845", ground2: "#5A2560", bank: "#2F4A3A", band: "#8E1F3A", fl: [ROSE, IVORY, GOLDF, CORAL], pads: null },
  chandni: { lit: "#DCE5E4", stone: "#9DB4C2", shade: "#33506F", trim: "#F6F6EC", gold: "#D9B25A", glow: "#FFD778", dusk: "#1B3350", accent: "#2C6A86", sky: ["#050C24", "#0B1F45", "#1A416A", "#3E7390", "#8DB9BC", "#DCE6CF"], water: ["#4A7D90", "#133556", "#061027"], glowSky: "#F4F1D8", hill: ["#2C5C78", "#173A55"], cloud: ["#A9C9CF", "#3A6A88"], stars: 1.3, ground: "#08152F", ground2: "#133458", bank: "#17394A", band: "#1B4A6E", fl: [WHITE, BLUE, IVORY, ["#274E8C", "#6FA3D8", "#D5EAF5"]], pads: ["#2F6A6B", "#3F8278", "#22555C", "#5A9A88"] },
  gulabi: { lit: "#FFD9C6", stone: "#F2A394", shade: "#A2406A", trim: "#FFF1E2", gold: "#DFA544", glow: "#FFE08E", dusk: "#7E2850", accent: "#C2255C", sky: ["#7A1450", "#B92A62", "#E05C7C", "#F79B8E", "#FFCFA6", "#FFE9C4"], water: ["#EE8E8C", "#A63A68", "#560F3E"], glowSky: "#FFF0C4", hill: ["#C2527A", "#93305E"], cloud: ["#FFC2B0", "#DB5F82"], stars: 0.25, ground: "#97174F", ground2: "#B92A62", bank: "#4A5C3A", band: "#A81E4E", fl: [WHITE, GOLDF, ["#D9527E", "#FBC0C4", "#FFF1EC"], IVORY], pads: null },
  subah: { lit: "#FFF3E0", stone: "#F0CDAE", shade: "#B97A72", trim: "#FFFDF6", gold: "#D09A3C", glow: "#F2A65A", dusk: "#8E5A5E", accent: "#C04A4E", sky: ["#BFE0DC", "#DDEBDC", "#FBEBCB", "#FCD6B0", "#F9BFA0", "#FFE6BE"], water: ["#BFE0D6", "#7DB9B4", "#3F8288"], glowSky: "#FFF6D6", hill: ["#C3B1A6", "#9CB09A"], cloud: ["#FFFFFF", "#F5C3AE"], stars: 0, ground: "#F8E3C2", ground2: "#EBC79A", bank: "#5E7F4A", band: "#A5213F", fl: [RED, CORAL, BLUE, GOLDF], pads: null },
};
const SC = {};
const rules = (g, x, y, w, h, L) => gilt(g, (l) => { for (const [d, t] of L) { l.lineWidth = t; l.lineJoin = "miter"; l.strokeRect(x - d, y - d, w + d * 2, h + d * 2); } }, { sh: 2 * (g.S || 1) });
const bloomOf = (g, i, x, y, s, p) => { const c = p.fl[i % p.fl.length]; [rose, poppy, marigold, star, lotus][{ 0: 0, 1: 4, 2: 2, 3: 0 }[i % 4]](g, x, y, s, { c, a: 0 }); };

/** The vine border: square corners and edges that repeat, drawn for CSS border-image (slice 128 of 640). */
function hashiya(name) {
  const p = PAL[name], B = 128, N = 640, S = 2, g = mk(N * S, N * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); const light = name === "subah";
  g.fillStyle = css(p.ground); g.fillRect(0, 0, N, N);
  const gr = (l) => { l.fillStyle = lin(l, 0, 0, 0, B, [css(p.ground2, 0), css(p.ground2, 0.9), css(p.ground2, 0)]); };
  const edge = (r) => { g.save(); g.translate(N / 2, N / 2); g.rotate((r * PI) / 2); g.translate(-N / 2, -N / 2); g.beginPath(); g.rect(B, 0, N - 2 * B, B); g.clip(); vine(); g.restore(); };
  const M = B / 2 + 1, P = 192, yv = (x) => M + sin(((x - B) / P) * TAU) * 21;
  const vine = () => {
    // gold scroll underneath
    for (let k = -1; k < 6; k++) { const x0 = B + k * 96, s = k % 2 ? -1 : 1; for (const [dx, q] of [[14, 0], [62, 1]]) { const c = [x0 + dx + 8, M + s * (q ? -36 : 38)], pts = []; for (let i = 0; i < 18; i++) { const a = i * 0.42 + (s > 0 ? 0 : PI), R = 13 - i * 0.62; pts.push([c[0] + cos(a) * R, c[1] + sin(a) * R]); } brush(g, pts, 1.7, 0.7, p.gold, 0.9); g.fillStyle = css(p.gold); g.beginPath(); g.arc(pts[17][0], pts[17][1], 1.8, 0, TAU); g.fill(); } }
    const q = []; for (let x = B - P; x <= N - B + P; x += 6) q.push([x, yv(x)]); brush(g, q, 5.4, 5.4, dark("#4C6B3C", 0.5)); brush(g, q, 4, 4, light ? "#5C7F43" : "#7F9A55"); brush(g, q.map((z) => [z[0], z[1] - 1]), 1.1, 1.1, "#D8E0A0", 0.7);
    for (let k = -4; k < 8; k++) { seed(40 + (((k % 4) + 4) % 4)); const x = B + k * 96 + 48, s = ((k % 2) + 2) % 2 ? 1 : -1, y = M + s * 21, i = ((k % 4) + 4) % 4; // the crest
      for (const [dx, a, l] of [[-24, s > 0 ? 1.15 : -1.15, 25], [-30, s > 0 ? -1.35 : 1.35, 24], [23, s > 0 ? 1.95 : -1.95, 25], [29, s > 0 ? -1.75 : 1.75, 24]]) leaf(g, x + dx, yv(x + dx), a, l, { wr: 0.42, sh: 1.5 });
      bud(g, x + 33, yv(x + 33) - s * 4, -s * 1.45, 17, p.fl[(i + 2) % 4]); star(g, x - 33, yv(x - 33) - s * 24, 9.5, { c: p.fl[(i + 1) % 4], a: 0.3 });
      bloomOf(g, i, x, y - s * 3 + (i === 1 ? 13 : 0), i === 1 ? 33 : 30, p); } };
  for (let r = 0; r < 4; r++) edge(r);
  for (let r = 0; r < 4; r++) { g.save(); g.translate(N / 2, N / 2); g.rotate((r * PI) / 2); g.translate(-N / 2, -N / 2); g.beginPath(); g.rect(0, 0, B, B); g.clip(); g.fillStyle = css(p.ground); g.fillRect(0, 0, B, B); seed(70);
    for (const [x, y] of [[26, 26], [100, 26], [26, 100], [102, 102]]) { const pts = []; for (let i = 0; i < 16; i++) { const a = i * 0.45 + x, R = 12 - i * 0.62; pts.push([x + cos(a) * R, y + sin(a) * R]); } brush(g, pts, 1.7, 0.7, p.gold, 0.9); }
    const c = spl([[M, B + 6], [M, 100], [70, 70], [100, M], [B + 6, M]]); brush(g, c, 5.4, 5.4, dark("#4C6B3C", 0.5)); brush(g, c, 4, 4, light ? "#5C7F43" : "#7F9A55");
    for (let i = 0; i < 9; i++) leaf(g, 64, 64, 0.35 + (i / 9) * TAU, 47, { wr: 0.36, sh: 2 }); if (name === "subah" || name === "sandhya") poppy(g, 64, 64, 34, { c: p.fl[0], a: 0.5 }); else rose(g, 64, 64, 34, { c: p.fl[2] === GOLDF ? p.fl[0] : p.fl[2] }); g.restore(); }
  relief(g, { r: [[1, 0]], lum: 7, lr: 1, amb: 0.68, dif: 0.42, spec: 0.12, pow: 10 });
  gilt(g, (l) => { l.lineJoin = "miter"; for (const [d, t] of [[3, 6], [12, 1.6], [B - 14, 1.6], [B - 4, 6.4]]) { l.lineWidth = t; l.strokeRect(d, d, N - d * 2, N - d * 2); } }, { sh: 3 });
  g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(B, B, N - 2 * B, N - 2 * B); return shrink(g, N); }
for (const n of Object.keys(PAL)) SC["border-" + n] = () => hashiya(n);

/** Handmade paper, near white, tinted by CSS; tiles. */
SC.paper = () => { const N = 420, g = mk(N, N), im = g.createImageData(N, N), a = noise(N, N, 140, 4, 21), b = noise(N, N, 7, 3, 22), c = noise(N, N, 2, 1, 23); for (let i = 0; i < N * N; i++) { const v = 249 + (a[i] - 0.5) * 26 + (b[i] - 0.5) * 9 + (c[i] - 0.5) * 7; im.data.set([v, v - 0.5, v - 2, 255], i * 4); } g.putImageData(im, 0, 0); seed(24);
  for (let i = 0; i < 230; i++) { const x = rr(0, N), y = rr(0, N), l = rr(6, 34), t = rr(0, TAU), q = [[0, 0]]; let an = t; for (let k = 0; k < 6; k++) { an += rr(-0.5, 0.5); q.push([q[k][0] + cos(an) * l / 6, q[k][1] + sin(an) * l / 6]); } const col = rnd() > 0.45 ? "#FFFFFF" : pick(["#A98F6E", "#C2A98A", "#8E7A66"]), al = rr(0.16, 0.42), wd = rr(0.5, 1.2); for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) brush(g, q.map((z) => [x + dx + z[0], y + dy + z[1]]), 0.3, 0.2, col, al, wd); } return g; };
/** Gold flecks and torn leaf (zar-afshan); tiles, transparent. */
SC.flecks = () => { const N = 520, g = mk(N * 2, N * 2); g.setTransform(2, 0, 0, 2, 0, 0); g.S = 2; seed(31); gilt(g, (l) => { for (let i = 0; i < 70; i++) { const x = rr(8, N - 8), y = rr(8, N - 8), s = pow(rnd(), 4) * 3.4 + 0.5, P = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; P.push([x + cos(a) * s * rr(0.5, 1.2), y + sin(a) * s * rr(0.4, 1.1)]); } poly(l, P); l.closePath(); l.fill(); } }, { sh: 1, sa: 0.25 }); return shrink(g, N); };

/* ---- the lake palace picture ---- */
function lakeScene(g, p, name, o) { // o: x, y, w, h, line (the waterline), cx, k (palace scale), bed
  const { x, y, w, h, line, cx, k } = o; seed(11); sky(g, x, y, w, line - y, p, { stars: o.stars });
  const R = o.moon; if (R) moon(g, R[0], R[1], R[2], p);
  for (const [a, b, c, d] of o.clouds || []) cloud(g, a, b, c, p.cloud, { a: d });
  hills(g, x, line + 4, w, h * 0.16, mix(p.hill[0], p.sky[3], 0.3), 14); hills(g, x, line + 4, w, h * 0.09, p.hill[1], 17);
  if (o.trees) for (const [tx, th, kind] of o.trees) { seed(90 + (tx | 0)); (kind ? tree : cypress)(g, tx, line + 6, th, kind ? { n: 20, m: 18, c: p.pads ? [["#0F3440", "#1F5C5E", "#6FA79A"]] : undefined } : { n: 420, c: p.pads ? ["#0A2230", "#164A50", "#5B9A92"] : undefined }); }
  g.save(); g.translate(cx - 600 * k, line - 44 * k); g.scale(k, k); const S = g.S; g.S = S * k; seed(12); palace(g, p); g.S = S; g.restore();
  g.fillStyle = lin(g, 0, line - h * 0.12, 0, line, [css(p.glowSky, 0), css(p.glowSky, 0.16)]); g.fillRect(x, line - h * 0.12, w, h * 0.12);
  seed(13); water(g, x, line, w, y + h - line, p, { glint: R ? R[0] : cx, ma: 0.6 }); }
const boat = (g, x, y, s, p) => { g.save(); g.shadowColor = "rgba(8,6,24,.55)"; g.shadowBlur = 7 * (g.S || 1); g.shadowOffsetY = 5 * (g.S || 1); g.beginPath(); g.moveTo(x - s, y - s * 0.24); g.quadraticCurveTo(x - s * 0.72, y + s * 0.14, x - s * 0.2, y + s * 0.15); g.lineTo(x + s * 0.3, y + s * 0.15); g.quadraticCurveTo(x + s * 0.8, y + s * 0.12, x + s * 1.02, y - s * 0.34); g.quadraticCurveTo(x + s * 0.6, y - s * 0.04, x, y - s * 0.04); g.quadraticCurveTo(x - s * 0.7, y - s * 0.04, x - s, y - s * 0.24); g.fillStyle = lin(g, 0, y - s * 0.2, 0, y + s * 0.15, ["#E8B45A", p.accent, dark(p.accent, 0.55)]); g.fill(); g.restore(); brush(g, spl([[x - s, y - s * 0.24], [x - s * 0.5, y - s * 0.05], [x, y - s * 0.03], [x + s * 0.55, y - s * 0.07], [x + s * 1.02, y - s * 0.34]]), 1.4, 1.6, "#FFE29A", 1, 2.4);
  for (let i = 0; i < 9; i++) { g.fillStyle = "#FFE29A"; g.beginPath(); g.arc(x - s * 0.55 + i * s * 0.14, y + s * 0.045, s * 0.018, 0, TAU); g.fill(); } glow(g, x, y - s * 0.3, s * 0.9, "#FFC766", 0.5); chhatri(g, x, y - s * 0.05, s * 0.72, p, { h: 0.62 }); swag(g, [x - s * 0.36, y - s * 0.5], [x + s * 0.36, y - s * 0.5], s * 0.08, max(1.6, s * 0.03)); brush(g, [[x + s * 0.72, y - s * 0.62], [x + s * 0.5, y + s * 0.3]], 1.6, 1.6, "#6E3F1A"); lantern(g, x - s * 0.82, y - s * 0.42, s * 0.075); };

/** First folio: trees and domes break out of the gold frame on to the paper. Transparent above. 900 x 1540. */
function opening(name) {
  const p = PAL[name], W = 900, H = 1540, S = 2, g = mk(W * S, H * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); const F = [104, 600, 692, 800], cx = 450, line = 1122, k = 0.69;
  const scene = mk(W * S, H * S); scene.S = S; scene.setTransform(S, 0, 0, S, 0, 0);
  lakeScene(scene, p, name, { x: F[0] - 4, y: F[1] - 80, w: F[2] + 8, h: F[3] + 84, line, cx, k, moon: name === "subah" ? null : [250, 730, name === "chandni" ? 34 : 24], clouds: [[230, 800, 260, 0.75], [690, 760, 230, 0.7], [640, 880, 200, 0.5]], trees: [[150, 250, 1], [760, 270, 1], [196, 230, 0], [716, 220, 0]] });
  boat(scene, 236, 1236, 70, p); seed(21); lotusBed(scene, 90, 810, 1300, 1420, 62, { n: 40, f: 9, pc: p.pads, c: name === "chandni" ? [WHITE, WHITE, PINK] : undefined });
  // the picture inside the arch, spandrels around it
  g.save(); g.shadowColor = "rgba(40,16,20,.5)"; g.shadowBlur = 26 * S; g.shadowOffsetY = 12 * S; g.fillStyle = css(p.ground); g.fillRect(...F); g.restore();
  g.fillStyle = lin(g, 0, F[1], 0, F[1] + 260, [p.ground, p.ground2]); g.fillRect(...F); seed(33);
  for (const s of [-1, 1]) { const X = (x) => cx + s * x; const v = stem(g, [[X(330), 860], [X(318), 760], [X(290), 690], [X(215), 648], [X(110), 634]], 4, 2, "#7F9A55"); for (let i = 5; i < v.length; i += 4) leaf(g, v[i][0], v[i][1], rr(-3, 3), 24, { sh: 1.5 }); rose(g, X(304), 652, 30, { c: p.fl[0] }); star(g, X(322), 712, 14, { c: p.fl[1] }); marigold(g, X(238), 634, 17, { c: p.fl[2] }); star(g, X(180), 630, 12, { c: p.fl[1] }); bud(g, X(324), 776, PI / 2, 20, p.fl[3]); bud(g, X(128), 628, s > 0 ? PI : 0, 17, p.fl[3]); }
  const arch = (l) => lobedA(l, cx, 1400, 664, 762, 240, 6);
  clipTo(g, () => arch(g), () => lay(g, scene)); clipTo(g, () => arch(g), () => { g.save(); g.shadowColor = "rgba(20,6,20,.7)"; g.shadowBlur = 16 * S; g.shadowOffsetX = 5 * S; g.shadowOffsetY = 8 * S; g.beginPath(); g.rect(0, 400, W, 1200); lobedP(g, cx, 1400, 664, 762, 240, 6); g.fillStyle = "#000"; g.fill("evenodd"); g.restore(); });
  gilt(g, (l) => { l.lineWidth = 8; arch(l); l.stroke(); l.lineWidth = 1.8; lobedA(l, cx, 1410, 690, 786, 248, 6); l.stroke(); }, { sh: 6 });
  rules(g, ...F, [[3, 9], [-9, 2], [13, 2.4]]);
  // the great dome breaks the frame
  clipTo(g, () => { poly(g, [[360, 480], [540, 480], [540, 703], [360, 703]]); g.closePath(); }, () => { g.save(); g.translate(cx - 600 * k, line - 44 * k); g.scale(k, k); g.S = S * k; seed(12); dome(g, 600, -566, 88, p, { sh: 1 }); g.restore(); g.S = S; });
  // planting in front
  const tc = p.pads ? ["#0C2A33", "#1C5557", "#6BA596"] : undefined;
  seed(51); cypress(g, 58, 1424, 940, { w: 0.135, vine: name === "chandni" ? WHITE : p.fl[0] === RED ? CORAL : PINK, n: 1500, c: tc }); seed(52); cypress(g, 842, 1424, 1000, { w: 0.13, vine: name === "chandni" ? WHITE : p.fl[0] === RED ? CORAL : PINK, n: 1500, c: tc });
  seed(53); plant(g, 140, 1450, 215, "iris", { c: name === "chandni" ? BLUE : VIOL, fs: 0.13 }); plant(g, 40, 1460, 150, "poppy", { c: name === "chandni" ? IVORY : RED, n: 4 }); plant(g, 860, 1460, 160, "marigold", { n: 4 }); 
  seed(54); lotusBed(g, 250, 640, 1392, 1440, 66, { n: 16, f: 5, pc: p.pads, c: name === "chandni" ? [WHITE, PINK] : undefined });
  for (let i = 0; i < 26; i++) tuft(g, i < 13 ? rr(6, 240) : rr(640, 894), rr(1440, 1474), rr(24, 44));
  seed(55); peacock(g, 722, 1430, 1.36, -1, { drop: 0 });
  relief(g, { r: [[1, 0.6]], lum: 5, lr: 1, amb: 0.74, dif: 0.34 }); grain(g, 2.4, 3, 8); return shrink(g, W); }
for (const n of Object.keys(PAL)) SC["opening-" + n] = () => opening(n);

/* ---- last folio: the palace across the lake, with two peacocks on the parapet ---- */
function closing(name, wide) {
  const p = PAL[name], W = wide ? 1800 : 900, H = wide ? 1040 : 1580, S = wide ? 1.5 : 2, g = mk(W * S, H * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0);
  const line = wide ? 806 : 1180, cx = W / 2, day = name === "subah";
  lakeScene(g, p, name, { x: 0, y: 0, w: W, h: H, line, cx, k: wide ? 0.5 : 0.6, stars: wide ? 260 : 170, moon: day ? null : wide ? [1440, 250, 46] : [772, 762, 34], clouds: wide ? [[250, 440, 420, 0.7], [1570, 500, 380, 0.7], [600, 570, 260, 0.5], [1200, 580, 240, 0.5]] : [[130, 800, 330, 0.75], [810, 860, 300, 0.7], [420, 640, 220, 0.45]], trees: wide ? [[90, 250, 1], [250, 190, 1], [1700, 260, 1], [1540, 180, 1], [360, 210, 0], [410, 170, 0], [1420, 210, 0], [1470, 170, 0]] : [[40, 220, 1], [866, 230, 1]] });
  boat(g, cx - (wide ? 470 : 280), line + (wide ? 76 : 92), wide ? 62 : 58, p); boat(g, cx + (wide ? 430 : 262), line + (wide ? 50 : 60), wide ? 46 : 42, p);
  seed(61); for (let i = 0; i < (wide ? 26 : 14); i++) { const x = rr(60, W - 60), y = rr(line + 60, H - 190), s = 5 + ((y - line) / (H - line)) * 6; g.fillStyle = "#C7702C"; g.beginPath(); g.ellipse(x, y, s * 1.4, s * 0.5, 0, 0, TAU); g.fill(); flame(g, x, y - s * 0.2, s); }
  seed(62); lotusBed(g, -20, W + 20, H - 210, H - 96, 78, { n: wide ? 60 : 34, f: wide ? 18 : 10, pc: p.pads, c: name === "chandni" ? [WHITE, WHITE, PINK] : undefined });
  g.save(); g.shadowColor = "rgba(10,4,20,.6)"; g.shadowBlur = 20 * S; g.shadowOffsetY = -6 * S; g.fillStyle = css(p.trim); g.fillRect(0, H - 66, W, 66); g.restore(); seed(63); balustrade(g, -20, H + 6, W + 40, 78, p);
  seed(64); peacock(g, cx - (wide ? 235 : 150), H - 74, 1.5, -1, { drop: 0.62 }); seed(65); peacock(g, cx + (wide ? 235 : 150), H - 74, 1.5, 1, { drop: 0.62 });
  // a mango branch and lanterns from above
  for (const s of [-1, 1]) { const X = (x) => (s < 0 ? x : W - x); seed(66 + s); const L = wide ? 330 : 190; const q = spl([[X(-20), 26], [X(L * 0.4), 34], [X(L * 0.75), 22], [X(L), 40]]); brush(g, q, 13, 3, "#4A2C24"); for (let i = 0; i < (wide ? 60 : 40); i++) { const z = q[(rnd() * (q.length - 1)) | 0]; leaf(g, z[0], z[1] + rr(-6, 6), PI / 2 + rr(-1.5, 1.5), rr(38, 74), { wr: 0.26, sh: 3, c: p.pads ? pick([["#0F3440", "#1F5C5E", "#6FA79A"], ["#123A3A", "#2F6F66", "#8DB9A2"]]) : pick(GREEN) }); } for (const [d, l] of wide ? [[70, 190], [165, 120], [262, 160]] : [[48, 175], [132, 112]]) { strand(g, X(d - 26), 40, l * 0.72, 7); lantern(g, X(d), 40 + l, wide ? 26 : 23); } for (let i = 0; i < 6; i++) star(g, X(rr(10, L)), rr(20, 70), rr(9, 14), { c: p.fl[1] === IVORY ? PINK : p.fl[1] }); }
  relief(g, { r: [[1, 0]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); grain(g, 2.4, 3, 8); return shrink(g, W); }
for (const n of Object.keys(PAL)) { SC["closing-" + n] = () => closing(n, 0); SC["closing-wide-" + n] = () => closing(n, 1); }

/** The palace window the couple's photo stands in: 800 x 1120; the opening (its hole) is an arch 508 x 652 at (146, 232). */
function windowFrame(name) {
  const p = PAL[name], W = 800, H = 1120, S = 2, g = mk(W * S, H * S), cx = 400; g.S = S; g.setTransform(S, 0, 0, S, 0, 0); const Y = 884;
  g.save(); g.shadowColor = "rgba(40,14,24,.45)"; g.shadowBlur = 22 * S; g.shadowOffsetY = 12 * S; g.fillStyle = css(p.lit); g.fillRect(84, 190, 632, Y - 190); g.restore();
  seed(81); wall(g, 84, 190, 632, Y - 190, { ...p, stone: mix(p.lit, p.stone, 0.55), shade: mix(p.stone, p.shade, 0.6) });
  // inlaid panel round the arch
  g.fillStyle = css(p.trim); g.fillRect(122, 214, 556, Y - 214); rules(g, 122, 214, 556, 690, [[-4, 2], [-12, 1]]);
  for (const s of [-1, 1]) { const X = (x) => cx + s * x; seed(82); const v = stem(g, [[X(252), 470], [X(256), 380], [X(236), 300], [X(160), 262], [X(74), 246]], 4.4, 2.2, "#7F9A55"); for (let i = 3; i < v.length; i += 3) leaf(g, v[i][0], v[i][1], rr(-3, 3), 25, { sh: 1.5 }); rose(g, X(224), 270, 28, { c: p.fl[0] }); star(g, X(168), 252, 13, { c: p.fl[1] === IVORY ? p.fl[2] : p.fl[1] }); marigold(g, X(246), 344, 15, { c: p.fl[2] }); bud(g, X(74), 246, s > 0 ? PI : 0, 17, p.fl[3]); star(g, X(118), 244, 10, { c: p.fl[3] }); }
  const hole = (l) => lobedA(l, cx, Y, 508, 652, 210, 6);
  g.save(); g.globalCompositeOperation = "destination-out"; hole(g); g.fill(); g.restore();
  // the arch's thickness, then its gold
  { const l = mk(W * S, H * S); l.S = S; l.setTransform(S, 0, 0, S, 0, 0); hole(l); l.lineWidth = 34; l.strokeStyle = css(mix(p.lit, p.trim, 0.4)); l.stroke(); l.globalCompositeOperation = "destination-out"; lobedA(l, cx, Y + 2, 508, 652, 210, 6); l.fill(); l.globalCompositeOperation = "source-over"; relief(l, { r: [[3, 5], [8, 8]], amb: 0.55, dif: 0.6, spec: 0.2 }); lay(g, l, { sh: 12 * S, sa: 0.55 }); }
  gilt(g, (l) => { l.lineWidth = 5; lobedA(l, cx, Y, 512, 656, 212, 6); l.stroke(); l.lineWidth = 1.6; lobedA(l, cx, Y, 546, 676, 220, 6); l.stroke(); }, { sh: 5 });
  // pilasters
  for (const s of [-1, 1]) { g.save(); g.shadowColor = "rgba(40,14,24,.5)"; g.shadowBlur = 12 * S; g.shadowOffsetX = 4 * S; g.fillStyle = css(p.lit); g.fillRect(cx + s * 300 - 21, 200, 42, Y - 200); g.restore(); pillar(g, cx + s * 300, Y, 46, Y - 196, p); for (let i = 0; i < 6; i++) { const y = 330 + i * 70; star(g, cx + s * 300, y, 9, { c: i % 2 ? p.fl[1] : p.fl[0], a: PI / 2 }); for (const a of [-2.4, -0.74, 2.4, 0.74]) leaf(g, cx + s * 300, y, a, 15, { vein: 0, wr: 0.34 }); } }
  // eave, curved roof, domes
  seed(83); frieze(g, 78, 168, 644, 30, p, 22); eave(g, 84, 156, 632, p, 30);
  g.save(); g.shadowColor = "rgba(40,14,24,.4)"; g.shadowBlur = 10 * S; g.beginPath(); g.moveTo(84, 134); g.bezierCurveTo(200, 26, 320, 8, 400, 6); g.bezierCurveTo(480, 8, 600, 26, 716, 134); g.closePath(); g.fillStyle = lin(g, 84, 0, 716, 120, [lite(p.trim, 0.4), p.trim, p.lit, p.stone, mix(p.stone, p.shade, 0.6)]); g.fill(); g.restore();
  clipTo(g, () => { g.beginPath(); g.moveTo(84, 134); g.bezierCurveTo(200, 26, 320, 8, 400, 6); g.bezierCurveTo(480, 8, 600, 26, 716, 134); g.closePath(); }, () => { for (let i = -14; i <= 14; i++) brush(g, spl([[400 + i * 24, 140], [400 + i * 18, 70], [400 + i * 6, 0]], 6), 1.6, 0.8, p.shade, 0.35); for (let i = 0; i < 500; i++) { const x = rr(84, 716), y = rr(0, 134); brush(g, [[x, y], [x + (400 - x) * 0.05, y - 16]], 0.4, 0.4, rnd() > 0.5 ? "#fff" : p.shade, 0.25, 1); } });
  gilt(g, (l) => { l.lineWidth = 4; l.beginPath(); l.moveTo(84, 134); l.bezierCurveTo(200, 26, 320, 8, 400, 6); l.bezierCurveTo(480, 8, 600, 26, 716, 134); l.stroke(); }, { sh: 3 }); for (let i = 0; i < 17; i++) { const x = 160 + i * 30, t = (x - 400) / 316; leaf(g, x, 128 - (1 - t * t) * 0, -PI / 2, 26 + (1 - t * t) * 34, { wr: 0.4, vein: 0, b: 0, c: [p.accent, mix(p.accent, p.gold, 0.35), p.gold], x: { out: 0.5 } }); }
  // the balcony
  g.save(); g.shadowColor = "rgba(40,14,24,.5)"; g.shadowBlur = 18 * S; g.shadowOffsetY = 10 * S; g.beginPath(); g.moveTo(66, 936); g.bezierCurveTo(130, 1040, 300, 1020, 400, 1106); g.bezierCurveTo(500, 1020, 670, 1040, 734, 936); g.closePath(); g.fillStyle = lin(g, 66, 0, 734, 0, [p.trim, p.lit, p.stone, mix(p.stone, p.shade, 0.7)]); g.fill(); g.restore();
  clipTo(g, () => { g.beginPath(); g.moveTo(66, 936); g.bezierCurveTo(130, 1040, 300, 1020, 400, 1106); g.bezierCurveTo(500, 1020, 670, 1040, 734, 936); g.closePath(); }, () => { for (let i = -7; i <= 7; i++) blade(g, { x: 400 + i * 46, y: 926, a: PI / 2 - i * 0.075, l: 170 - abs(i) * 14, w: 50, p: prof.lotus, b: i * 0.02, c: [p.lit, mix(p.trim, p.lit, 0.5), i % 2 ? p.accent : p.gold].map((c) => mix(c, p.lit, 0.3)), hair: 30, sh: 4 }); });
  seed(84); balustrade(g, 58, 944, 684, 86, p); for (const s of [-1, 1]) dome(g, cx + s * 342, 850, 17, p);
  // roses over the balcony and up one side
  seed(85); const RC = name === "chandni" ? [WHITE, IVORY, ["#6FA3D8", "#BBD8EC", "#FFFFFF"]] : [p.fl[0], p.fl[3], PINK];
  const v1 = stem(g, [[742, 960], [752, 860], [730, 760], [752, 640], [734, 520], [750, 420], [728, 330]], 8, 2.5, "#5E7F45"), v2 = stem(g, [[752, 952], [640, 938], [560, 950], [480, 936], [420, 944]], 7, 2.5, "#5E7F45"), v3 = stem(g, [[40, 950], [140, 936], [230, 948], [300, 938]], 6, 2.5, "#5E7F45"), v4 = stem(g, [[52, 950], [44, 860], [64, 780], [50, 700]], 6, 2.5, "#5E7F45");
  for (const v of [v1, v2, v3, v4]) for (let i = 1; i < v.length; i += 1) leaf(g, v[i][0], v[i][1], rr(-PI, PI), rr(20, 36), { sh: 2, wr: 0.44 });
  for (const [x, y, r] of [[742, 944, 42], [688, 962, 31], [752, 872, 32], [728, 806, 25], [752, 742, 27], [740, 660, 21], [748, 584, 23], [734, 505, 18], [746, 430, 16], [622, 948, 27], [566, 958, 20], [500, 944, 19], [450, 950, 13], [52, 950, 38], [104, 962, 27], [160, 944, 25], [220, 954, 18], [272, 946, 14], [46, 880, 25], [62, 820, 18], [50, 752, 15]]) r > 17 ? rose(g, x, y, r, { c: pick(RC) }) : star(g, x, y, r, { c: pick([WHITE, RC[2]]) });
  for (const [x, y, a] of [[728, 330, -PI / 2], [420, 944, PI], [300, 938, 0], [50, 700, -PI / 2]]) bud(g, x, y, a, 20, RC[0]);
  relief(g, { r: [[1, 0.8]], lum: 6, lr: 1, amb: 0.72, dif: 0.38, spec: 0.06 }); grain(g, 2.4, 3, 8); return shrink(g, W); }
for (const n of Object.keys(PAL)) SC["window-" + n] = () => windowFrame(n);

/** Silk hanging from a rod, as light and shade only: the couple's own colour shows through. 300 x 620. */
const silk = (i, mask) => { const W = 300, H = 620, S = 2, w = W * S, h = H * S, g = mk(w, h), im = g.createImageData(w, h), D = im.data, n = noise(w, h, 60, 3, 90 + i), F = 5.5 + i; const fold = (u, v) => sin(u * F + i + sin(v * 2.2 + i) * 0.5) * 0.6 + sin(u * F * 2.1 + 1.3 + v * 0.7) * 0.27 + sin(u * F * 3.7 + 2.1 - v) * 0.14;
  for (let y = 0; y < h; y++) { const v = y / h, half = w * (0.27 + 0.2 * pow(v, 0.7)), cx = w * (0.5 + 0.02 * sin(v * 3 + i)); for (let x = 0; x < w; x++) { const u = (x - cx) / half, q = y * w + x; if (abs(u) > 1.03) continue; const f = fold(u, v), hem = 0.955 + f * 0.02 - u * u * 0.012, a = max(0, min(1, (1 - abs(u)) * half / 2)) * max(0, min(1, ((hem - v) * h) / 2)) * min(1, y / 3); if (a <= 0) continue;
      if (mask) { D.set([0, 0, 0, a * 255], q * 4); continue; } const e = 0.012, s = (fold(u + e, v) - fold(u - e, v)) / (2 * e), d = 0.045 + 0.055 * (0.3 + v * 0.7); let L = 0.5 - s * d * 1.05 + f * 0.13 + (n[q] - 0.5) * 0.12; L -= pow(abs(u), 7) * 0.24; L -= max(0, 0.06 - v) * 3.2; const sp = pow(max(0, L - 0.55) * 2.2, 2.4) * 0.8;
      let r, gg, b, al; const z = hem - v, band = z < 0.012 || (z > 0.022 && z < 0.03) || (z > 0.105 && z < 0.112), bz = z > 0.036 && z < 0.1; let gold = band ? 1 : 0; if (bz) { const m = ((u * 5.2 + 50) % 1) - 0.5, k = (z - 0.068) / 0.03; gold = abs(m) * 1.9 + abs(k) < 0.95 ? (abs(m) * 1.9 + abs(k) > 0.62 || abs(m) * 1.9 + abs(k) < 0.25 ? 1 : 0) : (abs(abs(m) - 0.5) < 0.09 && abs(k) < 0.55 ? 1 : 0); } if (z > 0.14 && v > 0.07) { const ro = floor(v * 13), m = ((u * 3.2 + (ro % 2) * 0.5 + 50) % 1) - 0.5, k = ((v * 13) % 1) - 0.5; if (abs(m) * 2.1 + abs(k) * 1.6 < 0.3 && !(abs(m) * 2.1 + abs(k) * 1.6 < 0.1)) gold = 0.9; }
      if (gold) { const t = 0.32 + L * 0.95 + (n[(q * 7) % n.length] - 0.5) * 0.3, c = ramp(["#5E3208", "#B87A22", "#F0C865", "#FFF3C4"], t); [r, gg, b] = c; al = a * gold; } else if (L < 0.5) { r = 40; gg = 4; b = 20; al = min(0.6, (0.5 - L) * 1.3) * a; } else { r = gg = 255; b = 248; al = min(0.75, (L - 0.5) * 0.62 + sp) * a; } D.set([r, gg, b, al * 255], q * 4); } } g.putImageData(im, 0, 0); return shrink(g, W); };
for (const i of [0, 1]) { SC["silk-" + i] = () => silk(i, 0); SC["silkmask-" + i] = () => silk(i, 1); }
/** The carved rod they hang from. 800 x 84 */
SC.rod = () => { const S = 2, g = mk(800 * S, 84 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(95); gilt(g, (l) => { l.beginPath(); l.roundRect(46, 34, 708, 15, 7); l.fill(); for (const x of [44, 756]) { l.beginPath(); l.arc(x, 41, 17, 0, TAU); l.fill(); l.beginPath(); l.arc(x + (x < 400 ? -21 : 21), 41, 9, 0, TAU); l.fill(); } for (let i = 0; i < 25; i++) { l.beginPath(); l.ellipse(76 + i * 27, 41, 4.5, 11, 0, 0, TAU); l.fill(); } }, { sh: 6, relief: { r: [[2, 3], [6, 7]], tex: 2 } }); return shrink(g, 800); };

/* ---- the functions, as small miniatures: 800 x 500, no people, so nobody is drawn wrongly ---- */
const V = (fn) => () => { const S = 2, g = mk(800 * S, 500 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); fn(g); relief(g, { r: [[1, 0]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); grain(g, 2.4, 3, 8); return shrink(g, 800); };
const COURT = { lit: "#FBE0B4", stone: "#EDB983", shade: "#A8643F", trim: "#FFF8E6", gold: "#D9A441", glow: "#FFDC86", dusk: "#7A4A3A", accent: "#C8453A" };
const kalash = (g, x, y, s) => { brass(g, x, y, [[s * 0.2, -s * 1.02], [s * 0.3, -s * 0.94], [s * 0.18, -s * 0.84], [s * 0.42, -s * 0.6], [s * 0.5, -s * 0.38], [s * 0.36, -s * 0.12], [s * 0.2, 0]]); g.fillStyle = "#B3223B"; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(x + i * s * 0.14, y - s * 0.42 + abs(i) * -s * 0.008, s * 0.035, s * 0.05, 0, 0, TAU); g.fill(); } };
const coconut = (g, x, y, s) => { for (let i = 0; i < 7; i++) leaf(g, x, y, -PI / 2 + (i - 3) * 0.42, s * 0.75, { wr: 0.42, sh: 1, b: (i - 3) * 0.1 }); g.fillStyle = rad(g, x - s * 0.08, y - s * 0.35, s * 0.36, ["#D9A066", "#8E5429", "#5B3016"]); g.beginPath(); g.ellipse(x, y - s * 0.24, s * 0.22, s * 0.3, 0, 0, TAU); g.fill(); brush(g, [[x, y - s * 0.5], [x + s * 0.02, y - s * 0.72]], s * 0.1, 1, "#B98650"); };
const canopySwags = (g, x0, x1, y, n, d, r, cs) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) swag(g, [x0 + i * w, y], [x0 + (i + 1) * w, y], d, r, cs); };
const pot = (g, x, y, s, kind, c) => { brass(g, x, y, [[s * 0.36, -s * 0.62], [s * 0.44, -s * 0.56], [s * 0.36, -s * 0.46], [s * 0.46, -s * 0.3], [s * 0.3, -s * 0.06], [s * 0.34, 0]]); for (let i = 0; i < 16; i++) leaf(g, x + rr(-0.3, 0.3) * s, y - s * 0.6, -PI / 2 + rr(-1.4, 1.4), s * rr(0.4, 0.75), { sh: 1.5 }); for (const [dx, dy, r] of [[-0.42, -0.86, 0.2], [0.44, -0.88, 0.19], [-0.2, -1.16, 0.2], [0.24, -1.18, 0.21], [0, -0.86, 0.24], [0.02, -1.42, 0.17], [-0.5, -1.16, 0.13], [0.52, -1.2, 0.13]]) kind(g, x + dx * s, y + dy * s, r * s, { c: pick(c) }); };
function cushionSeat(g, x, y, w, c) { g.save(); g.shadowColor = "rgba(20,6,14,.45)"; g.shadowBlur = 7 * g.S; g.fillStyle = lin(g, 0, y - w * 0.13, 0, y, [lite(c, 0.4), c, dark(c, 0.45)]); g.beginPath(); g.roundRect(x - w / 2, y - w * 0.14, w, w * 0.14, w * 0.06); g.fill(); g.restore(); g.strokeStyle = "#EBC468"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - w * 0.48, y - w * 0.07); g.lineTo(x + w * 0.48, y - w * 0.07); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = "#F6D98A"; g.beginPath(); g.ellipse(x - w * 0.4 + i * w * 0.1, y - w * 0.105, 1.6, 2.4, 0, 0, TAU); g.fill(); } }

SC["fn-haldi"] = V((g) => { seed(101); const p = COURT; sky(g, 0, 0, 800, 200, { sky: ["#A9DCE0", "#D9EEDD", "#FFF3CE"] }); for (const [x, h] of [[90, 210], [300, 170], [540, 180], [720, 220]]) { seed(x); tree(g, x, 250, h, { n: 22, m: 18 }); }
  seed(102); wall(g, 0, 120, 800, 200, p); merlons(g, 0, 106, 800, p, 22); frieze(g, 0, 104, 800, 18, p, 44); for (let i = 0; i < 5; i++) { const x = 80 + i * 160; g.fillStyle = css(p.trim); g.fillRect(x - 60, 138, 120, 182); lobedA(g, x, 320, 92, 158, 58, 4); g.fillStyle = lin(g, 0, 160, 0, 320, ["#4F9C94", "#A9CFA0", "#E6E3A0"]); g.fill(); clipTo(g, () => lobedA(g, x, 320, 92, 158, 58, 4), () => { for (let k = 0; k < 9; k++) leaf(g, x + rr(-46, 46), 322, -PI / 2 + rr(-0.5, 0.5), rr(40, 90), {}); g.save(); g.shadowColor = "rgba(60,20,10,.8)"; g.shadowBlur = 24; g.shadowOffsetX = 8; g.beginPath(); g.rect(x - 90, 100, 180, 300); lobedP(g, x, 320, 92, 158, 58, 4); g.fill("evenodd"); g.restore(); }); lobedA(g, x, 320, 92, 158, 58, 4); g.strokeStyle = css(p.gold); g.lineWidth = 3; g.stroke(); for (const s of [-1, 1]) star(g, x + s * 44, 156, 8, { c: CORAL, a: 0.3 }); }
  tiles(g, 0, 320, 800, 180, "#F7DDB2", "#E39A5C", { s: 60, d: 13 });
  seed(103); canopySwags(g, 0, 800, 122, 5, 30, 8); for (let i = 0; i <= 5; i++) strand(g, i * 160, 128, i % 5 ? 100 : 120, 7.5); 
  plantain(g, 60, 440, 330); plantain(g, 742, 440, 330);
  // the low seat under a parasol of flowers
  g.save(); g.shadowColor = "rgba(60,20,10,.5)"; g.shadowBlur = 14 * g.S; g.shadowOffsetY = 6 * g.S; g.fillStyle = lin(g, 0, 366, 0, 404, ["#E08A2E", "#A9480F"]); g.fillRect(268, 366, 264, 30); g.restore(); for (const x of [278, 512]) brass(g, x, 414, [[7, -20], [9, -12], [5, -5], [8, 0]]); frieze(g, 268, 372, 264, 16, { ...p, trim: "#FFE9B0" }, 20); cushionSeat(g, 400, 368, 236, "#F4B21E"); bolster(g, 400, 340, 170, 44, "#F2A01E"); for (const s of [-1, 1]) bolster(g, 400 + s * 86, 352, 60, 30, "#E0541E");
  for (let k = -4; k <= 4; k++) swag(g, [400, 14], [400 + k * 66, 214 - (16 - k * k) * 2.4], 10 + abs(k) * 5, 6.4, k % 2 ? [GOLDF] : [MG[1], MG[3]]); swag(g, [136, 214], [664, 214], -36, 8); 
  lotus(g, 400, 36, 26, { a: PI, c: CORAL });
  // rangoli and the bowls
  for (const [r, n, c, s] of [[118, 34, MG[1], 7], [94, 28, GOLDF, 7.5], [68, 20, ROSE, 7], [42, 13, MG[3], 7]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; pom(g, 400 + cos(a) * r, 450 + sin(a) * r * 0.32, s * (0.9 + sin(a) * 0.12), c); } marigold(g, 400, 450, 15);
  urli(g, 160, 480, 168); urli(g, 628, 482, 128, { fill: "#F2B01E", n: 0 }); g.fillStyle = rad(g, 616, 432, 60, ["#FFE57A", "#F6B81F", "#D98A10"]); g.beginPath(); g.ellipse(628, 443, 52, 20, 0, PI, TAU); g.ellipse(628, 443, 52, 9, 0, 0, PI); g.fill(); kalash(g, 716, 478, 62); coconut(g, 716, 420, 46); kalash(g, 262, 446, 34); for (const x of [556, 520]) { brass(g, x, 470, [[17, -12], [18, -10], [8, 0]]); g.fillStyle = x > 540 ? "#C23A2B" : "#F6E8CC"; g.beginPath(); g.ellipse(x, 458, 14, 4.5, 0, 0, TAU); g.fill(); } petalsOn(g, 60, 400, 680, 96, 46); });

SC["fn-mehendi"] = V((g) => { seed(111); const p = { ...PAL.subah, accent: "#2F7D62" }; sky(g, 0, 0, 800, 300, { sky: ["#8CC9BE", "#C9E4C4", "#FBEFC4", "#FFDDA8"] }); cloud(g, 560, 110, 280, ["#FFFFFF", "#F7D9B4"], { a: 0.8 }); hills(g, 0, 330, 800, 100, "#8FB48E", 14); for (const [x, h] of [[330, 190], [372, 165], [690, 200], [735, 230], [778, 200]]) { seed(x); cypress(g, x, 312, h, { n: 500 }); } seed(112); chhatri(g, 545, 306, 130, p); balustrade(g, 280, 322, 520, 42, p);
  g.fillStyle = lin(g, 0, 318, 0, 500, ["#6F9A4C", "#4E8246", "#2F6238"]); g.fillRect(0, 318, 800, 182); for (let i = 0; i < 900; i++) { const x = rr(0, 800), y = 320 + pow(rnd(), 0.8) * 180, s = 6 + (y - 320) * 0.07; brush(g, [[x, y], [x + rr(-2, 2), y - s]], 1.2, 0.3, pick(["#8FBF5E", "#3E7340", "#B9D27A", "#2C5A34"]), 0.6); }
  seed(113); for (let i = 0; i < 12; i++) plant(g, 20 + i * 70, 346 + (i % 2) * 6, 46, pick(["rose", "poppy", "marigold"]), { n: 3, c: pick([ROSE, CORAL, GOLDF, WHITE]) });
  // the mango tree and its swing
  const bough = spl([[70, 236], [150, 150], [250, 96], [420, 76], [600, 92], [720, 70]]); brush(g, bough, 30, 7, dark("#5B3A2C", 0.4)); brush(g, bough, 26, 5, "#6B4634"); brush(g, bough.map((z) => [z[0], z[1] - 6]), 5, 1, "#A97B58", 0.7); seed(114); tree(g, 92, 420, 520, { n: 36, m: 26, w: 0.75, fruit: 1 }); seed(115); for (let i = 0; i < 150; i++) { const z = bough[(rnd() * bough.length) | 0]; if (z[0] < 150) continue; leaf(g, z[0] + rr(-26, 26), z[1] + rr(-44, 22), atan2(0.7, rr(-1, 1)), rr(30, 54), { wr: 0.28 }); } for (const [x, y] of [[250, 128], [388, 122], [610, 126], [690, 108]]) { g.fillStyle = rad(g, x - 3, y, 16, ["#FFE58A", "#F2A02E", "#C4481F"]); g.beginPath(); g.ellipse(x, y + 5, 9, 12, 0.25, 0, TAU); g.fill(); }
  for (const x of [330, 520]) { brush(g, [[x, 88], [x + (x < 400 ? -6 : 6), 330]], 3, 3, "#C9A25A"); for (let i = 0; i < 17; i++) { const y = 100 + i * 13.4, xx = x + (x < 400 ? -6 : 6) * (i / 17); star(g, xx, y, 8.5, { c: i % 3 ? WHITE : PINK }); if (i % 2) leaf(g, xx, y, rr(-PI, PI), 15, { vein: 0 }); } }
  g.save(); g.shadowColor = "rgba(10,30,14,.55)"; g.shadowBlur = 16 * g.S; g.shadowOffsetY = 30 * g.S; g.fillStyle = lin(g, 0, 326, 0, 348, ["#C9742E", "#7A3A14"]); g.fillRect(296, 328, 260, 17); g.restore(); frieze(g, 296, 330, 260, 12, { ...COURT, accent: "#2F7D62" }, 24); cushionSeat(g, 426, 329, 244, "#D9527E"); bolster(g, 426, 300, 150, 40, "#1F7A63"); for (const s of [-1, 1]) bolster(g, 426 + s * 84, 312, 56, 28, "#F2A01E"); canopySwags(g, 298, 554, 346, 4, 14, 5, [GOLDF, WHITE]);
  // the henna tray on a carpet
  carpet(g, 236, 404, 420, 80, ["#1F6B5A", "#8E1F3A", "#F2B05A"]); brass(g, 446, 462, [[92, -14], [95, -10], [70, 0]]); g.fillStyle = lin(g, 350, 0, 540, 0, ["#C98A2C", "#FFE9A3", "#B87A24"]); g.beginPath(); g.ellipse(446, 448, 92, 17, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(110,60,10,.6)"; g.lineWidth = 1; g.beginPath(); g.ellipse(446, 448, 80, 13, 0, 0, TAU); g.stroke(); urli(g, 412, 455, 58, { fill: "#4B3A1C", n: 0 }); g.fillStyle = rad(g, 408, 434, 26, ["#7A6A34", "#43391A"]); g.beginPath(); g.ellipse(412, 438, 23, 8, 0, PI, TAU); g.ellipse(412, 438, 23, 4, 0, 0, PI); g.fill(); for (const [x, y, a] of [[466, 452, -0.35], [492, 446, -0.1], [478, 460, 0.12]]) { poly(g, [[x, y], [x + cos(a) * 40, y + sin(a) * 40 - 6], [x + cos(a) * 40 + 4, y + sin(a) * 40 + 7]]); g.closePath(); g.fillStyle = lin(g, x, y, x + 40, y, ["#2F5B34", "#6FA05A", "#E9C75A"]); g.fill(); g.strokeStyle = "rgba(20,40,20,.6)"; g.stroke(); } rose(g, 376, 446, 13); marigold(g, 520, 440, 11); bolster(g, 300, 446, 84, 32, "#C2255C"); bolster(g, 596, 446, 84, 32, "#F2A01E"); seed(116); plant(g, 720, 496, 150, "rose"); plant(g, 180, 498, 90, "iris"); plant(g, 648, 498, 80, "marigold", { n: 4 }); });

SC["fn-sangeet"] = V((g) => { seed(121); const p = { ...PAL.chandni, sky: ["#0C0B33", "#231A5C", "#4A2C7C", "#8E4A8C", "#E08A86"], water: ["#8A5490", "#33246A", "#141040"], cloud: ["#8E6AB4", "#43307E"], glowSky: "#FFEFC0", hill: ["#4A3A7E", "#2E2560"], lit: "#E3C9D6", stone: "#A98BB4", shade: "#4A3370", trim: "#FBEDE6", accent: "#8E2A5E", dusk: "#2E1C4E" };
  lakeScene(g, p, "x", { x: 0, y: 0, w: 800, h: 360, line: 246, cx: 400, k: 0.265, stars: 150, moon: [604, 74, 26], clouds: [[190, 150, 250, 0.7], [690, 176, 220, 0.6]], trees: [[60, 130, 1], [742, 140, 1], [150, 90, 0], [650, 90, 0]] });
  for (let i = 0; i < 16; i++) flame(g, rr(40, 760), rr(262, 292), 3); seed(122); balustrade(g, 0, 336, 800, 46, { ...p, trim: "#F6DCC8", lit: "#D9AFA6" }); tiles(g, 0, 336, 800, 164, "#B27A86", "#7C4A72", { s: 60, d: 13 });
  // lanterns on strings
  for (const [a, b, d] of [[[-10, 20], [270, 8], 46], [[270, 8], [530, 8], 52], [[530, 8], [810, 20], 46]]) { swag(g, a, b, d, 4.6, [WHITE, GOLDF]); for (const t of [0.22, 0.5, 0.78]) lantern(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sin(t * PI) * d + 44, 13.5, t === 0.5 ? "#D93A5E" : "#E0701E"); }
  carpet(g, 118, 374, 564, 112, ["#7A1236", "#2A1A5E", "#E88A4A"], { m: 17 }); bolster(g, 230, 398, 130, 42, "#C2255C"); bolster(g, 570, 398, 130, 42, "#C2255C"); bolster(g, 400, 392, 150, 42, "#E08A1E");
  // sitar
  g.save(); g.translate(300, 462); g.rotate(-0.5); g.shadowColor = "rgba(10,4,20,.6)"; g.shadowBlur = 8 * g.S; g.fillStyle = lin(g, 0, -9, 0, 9, ["#D98A3A", "#7A3A14"]); g.fillRect(20, -7, 212, 14); g.fillStyle = rad(g, -10, -10, 46, ["#F2B25A", "#B4621E", "#5E2A0C"]); g.beginPath(); g.ellipse(0, 0, 36, 31, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(206, 14, 15, 14, 0, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = lin(g, 0, -20, 0, 20, ["#F6D9A0", "#D9A05A"]); g.beginPath(); g.ellipse(4, 0, 27, 23, 0, 0, TAU); g.fill(); g.strokeStyle = "#5E2A0C"; g.lineWidth = 1; g.stroke(); for (let i = 0; i < 14; i++) { g.fillStyle = "#FFE9A3"; g.fillRect(40 + i * 12, -8, 1.8, 16); } for (let i = -2; i <= 2; i++) brush(g, [[-14, i * 2.4], [228, i * 2]], 0.6, 0.6, "#FFF6D8", 0.9); for (let i = 0; i < 6; i++) { g.fillStyle = "#4A200A"; g.fillRect(150 + i * 13, -16, 3, 9); g.beginPath(); g.arc(151 + i * 13, -17, 3.6, 0, TAU); g.fill(); } g.fillStyle = "#4A200A"; g.fillRect(-10, -9, 4, 18); g.restore();
  // tabla
  const drum = (x, y, w, h, c) => { brass(g, x, y, [[w * 0.42, -h], [w * 0.52, -h * 0.55], [w * 0.36, -h * 0.05], [w * 0.3, 0]], c); for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * 2; brush(g, [[x + t * w * 0.41, y - h], [x + t * w * 0.47, y - h * 0.5], [x + t * w * 0.32, y - 3]], 1.6, 1.4, "#F3E2BC", 0.9); } for (const [r, c2] of [[0.45, "#C98A4A"], [0.4, "#F8EBCF"], [0.32, "#EAD3A4"], [0.17, "#1D1218"]]) { g.fillStyle = css(c2); g.beginPath(); g.ellipse(x, y - h, w * r, w * r * 0.34, 0, 0, TAU); g.fill(); } };
  drum(516, 470, 78, 58, ["#5E1420", "#B3223B", "#E8707A", "#B3223B", "#5E1420"]); drum(592, 474, 62, 62, ["#5E2A0C", "#A85A24", "#E0A05A", "#A85A24", "#5E2A0C"]);
  for (const s of [-1, 1]) { lampStand(g, 400 + s * 344, 486, 214); lampStand(g, 400 + s * 306, 430, 128); } petalsOn(g, 100, 400, 600, 92, 34); glow(g, 400, 420, 380, "#FFB45A", 0.18); });

SC["fn-wedding"] = V((g) => { seed(131); const p = PAL.sandhya; lakeScene(g, p, "x", { x: 0, y: 0, w: 800, h: 330, line: 246, cx: 400, k: 0.3, stars: 60, moon: null, clouds: [[120, 120, 230, 0.7], [700, 130, 230, 0.7]], trees: [[70, 150, 1], [736, 160, 1]] }); tiles(g, 0, 312, 800, 188, "#D99A84", "#A85A66", { s: 60, d: 13 });
  // platform
  g.save(); g.shadowColor = "rgba(30,6,20,.6)"; g.shadowBlur = 16 * g.S; g.fillStyle = lin(g, 0, 396, 0, 440, ["#FFF0D8", "#D9A088"]); g.fillRect(120, 398, 560, 42); g.restore(); frieze(g, 120, 400, 560, 18, { ...COURT, accent: "#A31F37" }, 36); poly(g, [[120, 400], [680, 400], [624, 330], [176, 330]]); g.closePath(); g.fillStyle = lin(g, 0, 330, 0, 400, ["#C98A78", "#F6D8BE"]); g.fill(); clipTo(g, () => { poly(g, [[150, 394], [650, 394], [606, 336], [194, 336]]); }, () => carpet(g, 150, 336, 500, 58, ["#7A1226", "#B3223B", "#F2B05A"], { m: 10, fringe: 0 }));
  const P2 = { ...COURT, lit: "#FFE7C0", trim: "#FFF8E6" }; for (const x of [214, 586]) pillar(g, x, 338, 20, 218, P2);
  // drapes at the back
  for (const s of [-1, 1]) { const X = (x) => 400 + s * x; const L = spl([[X(182), 112], [X(150), 200], [X(172), 262], [X(168), 334]], 8), R = spl([[X(60), 112], [X(104), 190], [X(150), 258], [X(140), 334]], 8); cloth(g, L.concat([...R].reverse()), "#B3223B", { sh: 6, n: 9, buti: 16, f: (t, v) => { const i = min(L.length - 1, Math.round(v * (L.length - 1))); return [L[i][0] + (R[i][0] - L[i][0]) * t, L[i][1] + (R[i][1] - L[i][1]) * t]; } }); brush(g, R, 3, 3, "#EBC468"); swag(g, [X(180), 256], [X(140), 256], 6, 5.5); }
  // the fire
  g.save(); g.shadowColor = "rgba(30,6,20,.6)"; g.shadowBlur = 8 * g.S; for (const [w, y, h] of [[96, 392, 10], [78, 382, 10], [60, 372, 10]]) { g.fillStyle = lin(g, 0, y - h, 0, y, ["#D9623A", "#8E2A1E"]); g.fillRect(400 - w / 2, y - h, w, h); g.fillStyle = "#FFE9C4"; for (let i = 0; i < w / 10; i++) { g.beginPath(); g.arc(400 - w / 2 + 5 + i * 10, y - h / 2, 1.5, 0, TAU); g.fill(); } } g.restore(); glow(g, 400, 340, 170, "#FFA63A", 0.7); for (const [dx, l, w, c] of [[-13, 40, 22, ["#D9341A", "#F6842A", "#FFD257"]], [14, 44, 22, ["#D9341A", "#F6842A", "#FFD257"]], [0, 68, 34, ["#C92F12", "#F6761F", "#FFC945"]], [0, 40, 18, ["#FF9A2A", "#FFD95C", "#FFF6C4"]]]) blade(g, { x: 400 + dx, y: 366, a: -PI / 2 + dx * 0.012, l: l * 1.12, w: w * 1.1, b: dx * -0.02, p: prof.lotus, c, hair: 14, out: 0 });
  for (const s of [-1, 1]) { cushionSeat(g, 400 + s * 118, 392, 116, "#A31F37"); bolster(g, 400 + s * 118, 372, 84, 30, "#D9782A"); }
  // front pillars, canopy
  for (const x of [158, 642]) { pillar(g, x, 424, 30, 320, P2); for (let i = 0; i < 24; i++) { const y = 150 + i * 10.6; marigold(g, x + sin(i * 0.75) * 13, y, 8.5, { c: MG[i % 4] }); } }
  const top = [[112, 104], [400, 26], [688, 104], [688, 128], [112, 128]]; cloth(g, spl([[112, 104], [250, 78], [400, 26], [550, 78], [688, 104]], 8).concat([[688, 130], [112, 130]]), "#A31F37", { sh: 10, n: 22, f: (t, v) => [400 + (t - 0.5) * (120 + 456 * v), 26 + v * 106] }); brush(g, spl([[112, 104], [250, 78], [400, 26], [550, 78], [688, 104]], 8), 4, 4, "#EBC468"); frieze(g, 106, 122, 588, 20, { ...P2, accent: "#1F5C4A" }, 34); brass(g, 400, 28, [[2, -34], [7, -26], [4, -18], [11, -8], [6, 0]]);
  canopySwags(g, 110, 690, 144, 6, 34, 8); for (let i = 1; i < 6; i++) strand(g, 110 + i * 96.7, 146, i === 3 ? 44 : 62, 6.5, [WHITE, WHITE, ROSE]); for (const x of [214, 586]) lantern(g, x, 226, 14);
  for (const s of [-1, 1]) { const x = 400 + s * 330; for (const [dy, k] of [[0, 56], [-50, 45], [-91, 36]]) kalash(g, x, 484 + dy, k); coconut(g, x, 358, 40); lampStand(g, 400 + s * 268, 492, 118); } seed(133); pot(g, 28, 498, 64, marigold, [GOLDF, MG[1]]); pot(g, 772, 498, 64, marigold, [GOLDF, MG[1]]); petalsOn(g, 200, 442, 400, 54, 40, [ROSE, GOLDF, RED]); });

SC["fn-reception"] = V((g) => { seed(141); const p = { ...COURT, lit: "#2F7468", stone: "#1F5650", shade: "#0E2F33", trim: "#F6E6C6", accent: "#8E1F3A", dusk: "#0E2F33" }; g.fillStyle = lin(g, 0, 0, 0, 340, ["#0F3A3C", "#1F5E58", "#2F7468"]); g.fillRect(0, 0, 800, 340); for (let j = 0; j < 12; j++) for (let i = 0; i < 28; i++) { const x = i * 30 + (j % 2) * 15, y = 60 + j * 24; for (const a of [-PI / 2, -PI / 2 - 0.8, -PI / 2 + 0.8]) blade(g, { x, y, a, l: 9, w: 4.4, c: ["#D9A441", "#E9C878", "#F6E2A8"], hair: 0, out: 0 }); }
  for (const x of [92, 236, 564, 708]) { g.fillStyle = css(p.trim); g.fillRect(x - 52, 92, 104, 232); lobedA(g, x, 316, 82, 210, 60, 4); g.fillStyle = lin(g, 0, 110, 0, 316, ["#7A3A1E", "#E08A3A", "#FFD98A"]); g.fill(); clipTo(g, () => lobedA(g, x, 316, 82, 210, 60, 4), () => { glow(g, x, 250, 90, "#FFE39A", 0.6); pot(g, x, 312, 52, rose, [ROSE, IVORY, CORAL]); g.save(); g.shadowColor = "rgba(40,10,10,.9)"; g.shadowBlur = 24; g.shadowOffsetX = 8; g.beginPath(); g.rect(x - 90, 60, 180, 300); lobedP(g, x, 316, 82, 210, 60, 4); g.fill("evenodd"); g.restore(); }); lobedA(g, x, 316, 82, 210, 60, 4); g.strokeStyle = "#D9A441"; g.lineWidth = 3; g.stroke(); }
  for (const x of [20, 164, 310, 490, 636, 780]) pillar(g, x, 330, 26, 262, { ...COURT, lit: "#F6E0C0", stone: "#D9A98A", shade: "#8E5A4E" }); frieze(g, 0, 40, 800, 30, { ...COURT, accent: "#8E1F3A" }, 34); eave(g, 0, 38, 800, COURT, 16); 
  // flower arch behind the seat
  seed(142); for (let i = 0; i < 74; i++) { const a = PI + (i / 73) * PI, x = 400 + cos(a) * 106 + rr(-9, 9), y = 218 + sin(a) * 132 + rr(-9, 9); if (i % 3 === 0) leaf(g, x, y, a + rr(-0.8, 0.8), 28, { sh: 1.5 }); } for (const s of [-1, 1]) for (let i = 0; i < 12; i++) leaf(g, 400 + s * 106 + rr(-10, 10), 220 + i * 10, rr(-3, 3), 26, {}); for (let i = 0; i < 46; i++) { const t = i / 45, u = t < 0.2 ? [294, 340 - t * 5 * 122] : t > 0.8 ? [506, 218 + (t - 0.8) * 5 * 122] : (() => { const a = PI + ((t - 0.2) / 0.6) * PI; return [400 + cos(a) * 106, 218 + sin(a) * 132]; })(); const r = rr(9, 17); (i % 3 ? rose : star)(g, u[0] + rr(-8, 8), u[1] + rr(-8, 8), r, { c: pick([IVORY, ROSE, PINK, IVORY, WHITE]) }); }
  // the floor and the dais
  tiles(g, 0, 330, 800, 170, "#C9B08E", "#8E6A5A", { s: 64, d: 13 }); g.fillStyle = lin(g, 0, 330, 0, 500, [css("#FFE9B8", 0.35), css("#FFE9B8", 0)]); g.fillRect(0, 330, 800, 170); g.save(); g.shadowColor = "rgba(20,6,14,.6)"; g.shadowBlur = 14 * g.S; g.fillStyle = lin(g, 0, 366, 0, 398, ["#FFF0D8", "#D9A97E"]); g.fillRect(230, 366, 340, 26); g.restore(); frieze(g, 230, 370, 340, 16, COURT, 24); poly(g, [[346, 392], [454, 392], [506, 500], [294, 500]]); g.closePath(); g.fillStyle = "#8E1F3A"; g.fill(); clipTo(g, () => { poly(g, [[346, 392], [454, 392], [506, 500], [294, 500]]); }, () => { for (let i = 0; i < 7; i++) carpet(g, 280, 392 + i * 18, 240, 18, ["#7A1226", "#A3203A", "#F2B05A"], { m: 5, fringe: 0 }); }); for (const s of [-1, 1]) brush(g, [[400 + s * 54, 392], [400 + s * 106, 500]], 3, 5, "#EBC468");
  // the seat for two
  g.save(); g.shadowColor = "rgba(20,6,14,.6)"; g.shadowBlur = 12 * g.S; g.beginPath(); g.moveTo(306, 356); g.bezierCurveTo(300, 280, 316, 254, 350, 262); g.bezierCurveTo(376, 240, 392, 224, 400, 216); g.bezierCurveTo(408, 224, 424, 240, 450, 262); g.bezierCurveTo(484, 254, 500, 280, 494, 356); g.closePath(); g.fillStyle = "#D9A441"; g.fill(); g.restore(); gilt(g, (l) => { l.lineWidth = 11; l.beginPath(); l.moveTo(306, 356); l.bezierCurveTo(300, 280, 316, 254, 350, 262); l.bezierCurveTo(376, 240, 392, 224, 400, 216); l.bezierCurveTo(408, 224, 424, 240, 450, 262); l.bezierCurveTo(484, 254, 500, 280, 494, 356); l.stroke(); }, { sh: 3 }); g.beginPath(); g.moveTo(314, 352); g.bezierCurveTo(310, 290, 324, 266, 352, 274); g.bezierCurveTo(380, 252, 392, 242, 400, 234); g.bezierCurveTo(408, 242, 420, 252, 448, 274); g.bezierCurveTo(476, 266, 490, 290, 486, 352); g.closePath(); g.fillStyle = lin(g, 0, 236, 0, 352, ["#C2354F", "#A31F37", "#6E0F24"]); g.fill(); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = 330 + i * 17.5 + (j % 2) * 8, y = 276 + j * 14; if (abs(x - 400) > 78) continue; g.fillStyle = "#F6D98A"; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } cushionSeat(g, 400, 366, 194, "#B3223B"); for (const s of [-1, 1]) { brass(g, 400 + s * 98, 372, [[9, -52], [12, -46], [6, -38], [7, -14], [10, 0]]); bolster(g, 400 + s * 62, 345, 46, 26, "#EBC468"); }
  // chandeliers
  for (const [x, y, k] of [[400, 60, 1.05], [164, 40, 0.8], [636, 40, 0.8]]) { brush(g, [[x, 0], [x, y]], 2, 2, "#C98A2C"); glow(g, x, y + 40 * k, 130 * k, "#FFE0A0", 0.55); brass(g, x, y + 66 * k, [[3, -72], [9, -62], [4, -52], [13, -36], [5, -18], [9, -8], [1, 0]].map((q) => [q[0] * k, q[1] * k])); for (const [r, yy, n] of [[62, 34, 9], [38, 14, 7]]) { g.strokeStyle = "#E2B252"; g.lineWidth = 2.4 * k; g.beginPath(); g.ellipse(x, y + yy * k, r * k, r * 0.2 * k, 0, 0, TAU); g.stroke(); for (let i = 0; i < n; i++) { const xx = x + (i / (n - 1) - 0.5) * 2 * r * k, yy2 = y + yy * k + sqrtY(i / (n - 1)) * r * 0.2 * k; brush(g, [[xx, yy2], [xx, yy2 - 11 * k]], 3 * k, 3 * k, "#FFF8E6"); flame(g, xx, yy2 - 11 * k, 4.2 * k); for (let j = 0; j < 4; j++) { g.fillStyle = css(j % 2 ? "#FFFFFF" : "#D5EAF0", 0.92); g.beginPath(); g.ellipse(xx, yy2 + (5 + j * 5) * k, 1.7 * k, 2.4 * k, 0, 0, TAU); g.fill(); } } } }
  seed(143); pot(g, 196, 470, 82, rose, [ROSE, IVORY, CORAL, PINK]); pot(g, 604, 470, 82, rose, [ROSE, IVORY, CORAL, PINK]); lampStand(g, 72, 488, 170); lampStand(g, 728, 488, 170); petalsOn(g, 300, 410, 200, 84, 22, [IVORY, ROSE]); });
const sqrtY = (t) => Math.sqrt(max(0, 1 - pow(t * 2 - 1, 2)));

SC["fn-ring"] = V((g) => { seed(151); const p = PAL.gulabi; const sc = mk(1600, 1000); sc.S = 2; sc.setTransform(2, 0, 0, 2, 0, 0); lakeScene(sc, p, "x", { x: 0, y: 0, w: 800, h: 400, line: 270, cx: 400, k: 0.33, stars: 40, moon: [548, 92, 20], clouds: [[250, 130, 220, 0.8], [640, 170, 180, 0.6]], trees: [[180, 150, 1], [620, 150, 1]] });
  wall(g, 0, 0, 800, 400, { ...COURT, lit: "#F9D9CC", stone: "#E8A9A0", shade: "#A4587A" }); g.fillStyle = "#FFF3E6"; g.fillRect(158, 20, 484, 370); clipTo(g, () => lobedA(g, 400, 390, 420, 350, 150, 6), () => lay(g, sc)); clipTo(g, () => lobedA(g, 400, 390, 420, 350, 150, 6), () => { g.save(); g.shadowColor = "rgba(60,10,40,.8)"; g.shadowBlur = 26; g.shadowOffsetX = 9; g.shadowOffsetY = 10; g.beginPath(); g.rect(0, -60, 800, 600); lobedP(g, 400, 390, 420, 350, 150, 6); g.fill("evenodd"); g.restore(); }); gilt(g, (l) => { l.lineWidth = 6; lobedA(l, 400, 390, 420, 350, 150, 6); l.stroke(); l.lineWidth = 2; l.strokeRect(164, 26, 472, 380); }, { sh: 4 }); seed(152); for (const s of [-1, 1]) { rose(g, 400 + s * 204, 62, 24, { c: ROSE }); star(g, 400 + s * 168, 46, 12, { c: IVORY }); for (const a of [0.4, 1.6, 2.8]) leaf(g, 400 + s * 204, 62, a + (s > 0 ? 0 : 0.3), 40, {}); }
  for (const s of [-1, 1]) { const X = (x) => 400 + s * x; const L = spl([[X(420), 0], [X(400), 160], [X(410), 420]], 8), R = spl([[X(230), 0], [X(268), 150], [X(330), 260]], 8); cloth(g, [...L, ...[...R].reverse()], "#C2255C", { sh: 8, n: 10, buti: 26, f: (t, v) => { const i = min(L.length - 1, Math.round(v * (L.length - 1))); return [L[i][0] + (R[i][0] - L[i][0]) * t, L[i][1] + (R[i][1] - L[i][1]) * t]; } }); brush(g, R, 5, 5, "#EBC468"); }
  // the table
  g.save(); g.shadowColor = "rgba(40,6,24,.5)"; g.shadowBlur = 16 * g.S; g.fillStyle = lin(g, 0, 384, 0, 500, ["#FFF3E2", "#F0CDB4", "#C98A84"]); g.fillRect(0, 392, 800, 108); g.restore(); frieze(g, 0, 392, 800, 18, { ...COURT, accent: "#C2255C" }, 46);
  g.save(); g.shadowColor = "rgba(40,6,24,.6)"; g.shadowBlur = 16 * g.S; g.shadowOffsetY = 8 * g.S; g.beginPath(); g.moveTo(262, 446); g.quadraticCurveTo(250, 380, 300, 392); g.quadraticCurveTo(400, 372, 500, 392); g.quadraticCurveTo(550, 380, 538, 446); g.quadraticCurveTo(400, 480, 262, 446); g.closePath(); g.fillStyle = lin(g, 0, 380, 0, 464, ["#D9527E", "#A81E4E", "#5E0F30"]); g.fill(); g.restore(); swag(g, [264, 444], [536, 444], 20, 5, [GOLDF, WHITE]); 
  gilt(g, (l) => { l.lineWidth = 9; for (const [x, y] of [[372, 368], [424, 374]]) { l.beginPath(); l.ellipse(x, y, 37, 41, 0, 0, TAU); l.stroke(); } }, { sh: 6, relief: { r: [[2, 4], [5, 9]], tex: 0.6, spec: 1, pow: 30 } }); const gem = (x, y, s) => { glow(g, x, y, s * 4, "#FFFFFF", 0.7); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU; poly(g, [[x, y], [x + cos(a) * s, y + sin(a) * s], [x + cos(b) * s, y + sin(b) * s]]); g.closePath(); g.fillStyle = css(["#FFFFFF", "#CFE6F2", "#EAF6FB", "#9CC3D9", "#FFFFFF", "#B7D8E8", "#F6FCFF", "#DCEEF6"][i]); g.fill(); } poly(g, [0, 1, 2, 3, 4, 5].map((i) => [x + cos((i / 6) * TAU) * s * 0.5, y + sin((i / 6) * TAU) * s * 0.5])); g.closePath(); g.fillStyle = "#FFFFFF"; g.fill(); }; gem(424, 326, 14); gem(410, 332, 5); gem(438, 332, 5);
  seed(153); for (const s of [-1, 1]) { pot(g, 400 + s * 210, 484, 78, rose, [ROSE, IVORY, PINK, CORAL]); lampStand(g, 400 + s * 326, 490, 150); } petalsOn(g, 270, 462, 260, 32, 20, [ROSE, IVORY, PINK]); });

SC["fn-other"] = V((g) => { seed(161); const p = PAL.sandhya; const q = { ...p, sky: ["#7FB9C4", "#C3DCCB", "#FCE3B4", "#FBC99A"], glowSky: "#FFF3CE", hill: ["#B59C9A", "#8E9A84"], cloud: ["#FFFFFF", "#F3C6A6"], stars: 0, water: ["#BFDDD0", "#6FA9A6", "#3F7F86"] };
  sky(g, 0, 0, 800, 270, q); cloud(g, 160, 120, 250, q.cloud); cloud(g, 660, 100, 230, q.cloud); hills(g, 0, 270, 800, 60, "#A8A48C", 14); g.save(); g.translate(400 - 600 * 0.325, 260); g.scale(0.325, 0.325); g.S = 0.65; seed(12); palace(g, p, { plinth: 0 }); g.S = 2; g.restore();
  g.fillStyle = lin(g, 0, 256, 0, 500, ["#7FA85A", "#4E8246", "#2F6238"]); g.fillRect(0, 256, 800, 244); for (let i = 0; i < 1100; i++) { const x = rr(0, 800), y = 262 + pow(rnd(), 0.8) * 236, s = 4 + (y - 256) * 0.05; brush(g, [[x, y], [x + rr(-2, 2), y - s]], 1.1, 0.3, pick(["#8FBF5E", "#3E7340", "#B9D27A", "#2C5A34"]), 0.55); }
  poly(g, [[372, 258], [428, 258], [560, 500], [240, 500]]); g.closePath(); g.fillStyle = "#F6DFC0"; g.fill(); clipTo(g, () => { poly(g, [[380, 258], [420, 258], [520, 500], [280, 500]]); g.closePath(); }, () => water(g, 260, 258, 280, 242, q, { ma: 0.7, squash: 1 })); for (const s of [-1, 1]) { brush(g, [[400 + s * 20, 258], [400 + s * 120, 500]], 3, 9, "#FFFBF0"); brush(g, [[400 + s * 28, 258], [400 + s * 160, 500]], 2, 5, "#C98A78"); }
  for (const [x, y, k] of [[400, 330, 0.5], [400, 430, 1]]) { for (let i = 0; i < 26; i++) { const t = (i / 25 - 0.5) * 2, h = 60 * k * (1.25 - abs(t) * 0.35); brush(g, spl([[x, y], [x + t * 13 * k, y - h], [x + t * 34 * k, y + 4]], 7), 1.6 * k, 0.6, "#FFFFFF", 0.75); } lotus(g, x, y + 8 * k, 26 * k); }
  for (let i = 0; i < 5; i++) { const t = i / 4, y = 290 + t * t * 190, d = 62 + t * t * 220, h = 110 + t * 210; for (const s of [-1, 1]) { seed(170 + i); cypress(g, 400 + s * d, y, h, { n: 500 + i * 160, vine: i > 2 ? PINK : null }); } } seed(162); for (let i = 0; i < 5; i++) { const t = i / 4; for (const s of [-1, 1]) plant(g, 400 + s * (90 + t * t * 215 + 16), 310 + t * t * 184, 46 + t * 70, pick(["rose", "poppy", "marigold", "iris"]), { n: 4 }); } seed(163); peacock(g, 196, 470, 0.95, -1, { drop: 0.1 }); });

/** Flowers from the album's plant studies, on nothing: 900 x 440, wide 2200 x 440. */
const MEADOW = [[[96, 330, "iris", {}], [804, 330, "poppy", { c: RED }], [252, 236, "rose", { c: ROSE }], [648, 236, "star", { c: IVORY }], [380, 158, "marigold", { n: 4 }], [530, 162, "lily", { n: 4, c: CORAL }], [24, 170, "lily", { n: 3, c: PINK }], [876, 170, "iris", { n: 3, c: BLUE }], [452, 92, "star", { n: 3 }]],
  [[120, 340, "iris", {}], [2080, 340, "poppy", { c: RED }], [330, 300, "rose", { c: ROSE }], [1880, 300, "iris", { c: BLUE }], [520, 240, "poppy", { c: CORAL }], [1690, 240, "rose", { c: IVORY }], [690, 200, "star", { c: IVORY }], [1510, 205, "marigold", {}], [850, 150, "lily", { n: 4, c: PINK }], [1350, 156, "star", { n: 4, c: PINK }], [990, 112, "marigold", { n: 4 }], [1215, 116, "lily", { n: 4, c: CORAL }], [1100, 84, "star", { n: 3 }], [20, 200, "poppy", { n: 3, c: IVORY }], [2180, 200, "marigold", { n: 3 }], [228, 170, "marigold", { n: 4 }], [1985, 170, "star", { n: 4 }], [430, 150, "lily", { n: 3, c: CORAL }], [1785, 150, "lily", { n: 3, c: VIOL }], [610, 120, "iris", { n: 3 }], [1600, 120, "poppy", { n: 3, c: ROSE }]]];
const meadow = (k) => { const W = k ? 2200 : 900, S = k ? 1.5 : 2, g = mk(W * S, 440 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(171); const Y = 414; for (const [x, h, kind, o] of MEADOW[k]) plant(g, x, Y, h, kind, o); for (let i = 0; i < W / 20; i++) tuft(g, rr(6, W - 6), Y + rr(-4, 14), rr(20, 42));
  const fly = (x, y, s, a, c) => { g.save(); g.translate(x, y); g.rotate(a); for (const q of [-1, 1]) { blade(g, { x: 0, y: 0, a: -PI / 2 + q * 0.75, l: s, w: s * 0.8, p: prof.round, c: [dark(c[0], 0.3), c[1], c[2]], hair: 16, sh: 3 }); blade(g, { x: 0, y: 0, a: PI / 2 - q * 0.85, l: s * 0.72, w: s * 0.56, p: prof.round, c: [dark(c[0], 0.2), c[1], c[2]], hair: 12, sh: 2 }); g.fillStyle = css(c[0]); g.beginPath(); g.arc(q * s * 0.48, -s * 0.5, s * 0.08, 0, TAU); g.fill(); } brush(g, [[0, -s * 0.32], [0, s * 0.36]], s * 0.1, s * 0.03, "#2A1220"); for (const q of [-1, 1]) brush(g, spl([[0, -s * 0.3], [q * s * 0.1, -s * 0.55], [q * s * 0.22, -s * 0.66]], 5), 0.9, 0.9, "#2A1220"); g.restore(); }; fly(k ? 930 : 352, k ? 210 : 132, 30, 0.35, GOLDF); fly(k ? 1160 : 566, k ? 160 : 74, 24, -0.5, ["#274E8C", "#6FA3D8", "#D5EAF5"]); relief(g, { r: [[1, 0.8]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); return shrink(g, W); };
SC.meadow = () => meadow(0); SC["meadow-wide"] = () => meadow(1);

/** The map card: 800 x 540, a painted country with a lake, not a real one. */
SC.map = () => { const S = 2, g = mk(800 * S, 540 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(181); g.fillStyle = lin(g, 0, 0, 800, 540, ["#FBF0CC", "#F1E9B6", "#DDE6AE", "#F6E6B8"]); g.fillRect(0, 0, 800, 540); for (let i = 0; i < 2600; i++) { const x = rr(0, 800), y = rr(0, 540); brush(g, [[x, y], [x + rr(6, 26), y + rr(-2, 2)]], 0.3, 0.3, pick(["#B9C07A", "#F9EFC9", "#D9B98A", "#A9B36E"]), 0.28, rr(1, 3)); }
  const lake = spl([[250, 150], [380, 96], [560, 118], [680, 200], [664, 320], [540, 392], [400, 372], [300, 400], [180, 344], [160, 236], [250, 150]], 12), river = spl([[640, 340], [700, 420], [690, 480], [760, 560]], 10), river2 = spl([[210, 180], [130, 120], [110, 50], [40, -10]], 10);
  const wet = (f) => { g.save(); g.shadowColor = "rgba(70,50,20,.6)"; g.shadowBlur = 9 * S; f(); g.restore(); }; wet(() => { brush(g, river, 34, 46, "#3F8E98"); brush(g, river2, 30, 22, "#3F8E98"); poly(g, lake); g.closePath(); g.fillStyle = lin(g, 160, 100, 660, 400, ["#7FC2BC", "#3F8E98", "#256A80"]); g.fill(); }); g.strokeStyle = "#FFF6DA"; g.lineWidth = 3; poly(g, lake); g.closePath(); g.stroke();
  clipTo(g, () => { poly(g, lake); g.closePath(); }, () => { for (let y = 100; y < 400; y += 9) for (let x = 150 + ((y / 9) % 2) * 17; x < 690; x += 34) brush(g, spl([[x, y], [x + 8, y - 4], [x + 17, y], [x + 26, y + 4], [x + 34, y]], 4), 0.8, 0.8, rnd() > 0.5 ? "#CDEBE2" : "#1F5E74", 0.38); });
  const road = (P) => { const q = spl(P, 12); brush(g, q, 13, 13, "#9A6A3A"); brush(g, q, 10, 10, "#F6E3BC"); for (let i = 2; i < q.length - 1; i += 3) brush(g, [q[i], q[i + 1]], 1.8, 1.8, "#B3543A"); }; road([[-10, 440], [120, 452], [250, 430], [380, 424], [500, 440], [620, 420], [810, 300]]); road([[380, 424], [372, 500], [400, 560]]); road([[810, 90], [720, 110], [640, 70], [480, 56], [300, 70], [180, 40], [150, -10]]);
  const hill = (x, y, s) => { for (const [dx, k] of [[-0.5, 0.75], [0.55, 0.7], [0, 1]]) { const X = x + dx * s, h = s * k; poly(g, spl([[X - h * 0.72, y], [X - h * 0.3, y - h * 0.62], [X, y - h * 0.92], [X + h * 0.34, y - h * 0.56], [X + h * 0.76, y]], 7)); g.closePath(); g.fillStyle = lin(g, X - h * 0.6, 0, X + h * 0.7, 0, ["#E9C49A", "#C98A78", "#8E5A6E"]); g.fill(); g.fillStyle = lin(g, 0, y - h * 0.45, 0, y, ["rgba(222,214,158,0)", "rgba(222,214,158,1)"]); g.fill(); for (let i = 0; i < 16; i++) brush(g, [[X + rr(-0.2, 0.2) * h, y - h * rr(0.5, 0.85)], [X + rr(-0.6, 0.6) * h, y - h * rr(0.04, 0.3)]], 0.4, 1.4, rnd() > 0.5 ? "#FBE3C0" : "#7A4660", 0.45); } }; seed(182); for (const [x, y, s] of [[70, 200, 60], [60, 290, 66], [110, 350, 52], [740, 230, 58], [752, 390, 60], [560, 60, 34], [400, 40, 30]]) hill(x, y, s);
  g.save(); g.translate(428 - 600 * 0.205, 276); g.scale(0.205, 0.205); g.S = 0.41; seed(12); g.fillStyle = css("#D9C08A"); g.beginPath(); g.ellipse(600, 30, 700, 120, 0, 0, TAU); g.fill(); palace(g, PAL.sandhya); g.S = 2; g.restore(); brush(g, spl([[430, 290], [436, 340], [424, 380], [400, 424]], 8), 7, 9, "#F6E3BC"); boat(g, 262, 270, 30, PAL.sandhya); boat(g, 590, 250, 26, PAL.sandhya); boat(g, 330, 342, 22, PAL.sandhya);
  seed(183); const T = []; for (let i = 0; i < 46; i++) { const x = rr(10, 790), y = rr(40, 535); const L = pow((x - 420) / 285, 2) + pow((y - 250) / 175, 2) < 1; if (L || (abs(y - 436) < 24) || (x < 150 && y < 170) || (x > 640 && y > 380)) continue; T.push([x, y]); } T.sort((a, b) => a[1] - b[1]); for (const [x, y] of T) rnd() > 0.45 ? tree(g, x, y, 58, { n: 9, m: 12, fruit: rnd() > 0.5 }) : cypress(g, x, y, 62, { n: 130 }); seed(184); lotusBed(g, 200, 360, 316, 372, 24, { n: 14, f: 5 }); lotusBed(g, 540, 640, 300, 350, 22, { n: 10, f: 4 }); chhatri(g, 214, 446, 42, PAL.sandhya); chhatri(g, 640, 440, 38, PAL.sandhya); chhatri(g, 690, 118, 34, PAL.sandhya);
  // compass
  const cx = 710, cy = 474; g.save(); g.shadowColor = "rgba(50,20,20,.5)"; g.shadowBlur = 8 * S; g.fillStyle = "#3B1845"; g.beginPath(); g.arc(cx, cy, 43, 0, TAU); g.fill(); g.restore(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; blade(g, { x: cx, y: cy, a, l: i % 4 === 0 ? 40 : i % 2 ? 22 : 30, w: 11, p: prof.lotus, c: i % 4 === 0 ? ["#C98A2C", "#F6DB8E", "#FFF6D0"] : [ROSE[0], ROSE[1], ROSE[2]], hair: 5, lw: 0.7 }); } marigold(g, cx, cy, 9); gilt(g, (l) => { l.lineWidth = 3.4; l.beginPath(); l.arc(cx, cy, 44, 0, TAU); l.stroke(); l.lineWidth = 1; l.beginPath(); l.arc(cx, cy, 37, 0, TAU); l.stroke(); poly(l, [[cx, cy - 66], [cx - 8, cy - 48], [cx + 8, cy - 48]]); l.fill(); }, { sh: 3 });
  g.fillStyle = rad(g, 400, 270, 520, ["rgba(90,50,20,0)", "rgba(90,50,20,0)", "rgba(90,50,20,.32)"]); g.fillRect(0, 0, 800, 540); relief(g, { r: [[1, 0]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); grain(g, 3, 3, 8); return shrink(g, 800); };

/** The reply: an envelope among flowers. 640 x 400 */
SC.letter = () => { const S = 2, g = mk(640 * S, 400 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(191); for (const [x, y, a, l] of [[110, 300, 2.5, 120], [100, 260, 3.4, 120], [120, 330, 2.0, 80], [530, 300, 0.6, 120], [540, 260, -0.25, 120], [520, 330, 1.1, 80], [140, 120, -2.4, 90], [500, 120, -0.75, 90]]) spray(g, x, y, a, l, { b: rr(-0.5, 0.5), sh: 2 });
  g.save(); g.translate(320, 206); g.rotate(-0.04); g.save(); g.shadowColor = "rgba(40,12,24,.5)"; g.shadowBlur = 20 * S; g.shadowOffsetY = 10 * S; g.fillStyle = lin(g, -200, -120, 200, 120, ["#FFFBF0", "#F6E6C8", "#EAD2A8"]); g.fillRect(-196, -118, 392, 240); g.restore(); for (let i = 0; i < 260; i++) { const x = rr(-194, 180), y = rr(-116, 118); brush(g, [[x, y], [x + rr(4, 18), y + rr(-3, 3)]], 0.3, 0.3, rnd() > 0.5 ? "#FFFFFF" : "#C9A878", 0.4, 0.9); } g.save(); g.shadowColor = "rgba(60,20,24,.45)"; g.shadowBlur = 9 * S; g.shadowOffsetY = 4 * S; poly(g, [[-196, -118], [196, -118], [0, 36]]); g.closePath(); g.fillStyle = lin(g, 0, -118, 0, 36, ["#8E1F3A", "#A82846", "#6E1230"]); g.fill(); g.restore(); clipTo(g, () => { poly(g, [[-196, -118], [196, -118], [0, 36]]); g.closePath(); }, () => { for (let j = 0; j < 8; j++) for (let i = -10; i <= 10; i++) { const x = i * 24 + (j % 2) * 12, y = -108 + j * 20; for (const a of [-PI / 2, -PI / 2 - 0.9, -PI / 2 + 0.9]) blade(g, { x, y: y + 5, a, l: 9, w: 4.4, c: ["#D9A441", "#E9C878", "#F6E2A8"], hair: 0, out: 0 }); } }); g.restore();
  gilt(g, (l) => { l.translate(320, 206); l.rotate(-0.04); l.lineJoin = "miter"; l.lineWidth = 4.5; poly(l, [[-196, -118], [0, 36], [196, -118]]); l.stroke(); l.lineWidth = 2; l.strokeRect(-186, -108, 372, 220); l.lineWidth = 5; l.strokeRect(-196, -118, 392, 240); }, { sh: 3 }); seed(192); lotus(g, 320, 258, 50, { c: PINK });
  for (const [x, y, r, k] of [[112, 316, 42, rose], [168, 344, 30, poppy], [78, 268, 27, marigold], [524, 316, 42, rose], [470, 346, 28, marigold], [562, 268, 27, poppy], [124, 104, 22, marigold], [516, 100, 22, rose]]) { for (const a of [0.6, 2.2, 3.9, 5.2]) leaf(g, x, y, a + rr(-0.3, 0.3), r * 1.5, { sh: 2 }); k(g, x, y, r, { c: k === rose ? pick([ROSE, CORAL]) : undefined }); } for (const [x, y] of [[214, 352], [424, 354], [56, 316], [590, 318], [152, 90], [490, 86]]) star(g, x, y, 14); relief(g, { r: [[1, 0.8]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); return shrink(g, 640); };

/** Four small flowers in a row (dividers, the thread between functions, notes): 4 x 120 */
SC.posies = () => { const S = 3, g = mk(480 * S, 120 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(201); const L = (x, n, l) => { for (let i = 0; i < n; i++) leaf(g, x, 60, (i / n) * TAU + 0.4, l, { sh: 1.5, wr: 0.4 }); }; L(60, 6, 52); rose(g, 60, 60, 35, { c: ROSE }); L(180, 6, 52); marigold(g, 180, 60, 34); for (const [a, l] of [[0.05, 56], [PI - 0.05, 56], [0.5, 44], [PI - 0.5, 44]]) leaf(g, 300, 78, a, l, { sh: 1.5, b: 0 }); lotus(g, 300, 84, 46); L(420, 5, 52); star(g, 420, 60, 40, { a: -PI / 2 }); relief(g, { r: [[1, 0.8]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 }); return shrink(g, 480); };

/** What guests wear, laid out: a turban, slippers, bangles and flowers for the hair. 800 x 330, on nothing. */
SC.attire = () => { const S = 2.5, g = mk(800 * S, 330 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); seed(211);
  const fold = (P, w, c) => { const q = spl(P, 9); g.save(); g.shadowColor = "rgba(40,4,20,.55)"; g.shadowBlur = 5 * S; g.shadowOffsetY = 2 * S; brush(g, q, w * 0.55, w * 0.5, c, 1, w); g.restore(); const off = (k) => q.map((z, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = sin((i / (q.length - 1)) * PI) * 0.5 + 0.5; return [z[0] + ((b[1] - a[1]) / d) * w * k * t, z[1] - ((b[0] - a[0]) / d) * w * k * t]; }); for (let i = 0; i < 26; i++) { const k = rr(-0.46, 0.46); brush(g, off(k), 0.4, 0.4, k > rr(-0.3, 0.2) ? lite(c, 0.5) : dark(c, 0.5), 0.34, rr(0.8, 2.4)); } brush(g, off(0.3), 0.6, 0.6, lite(c, 0.8), 0.6, 2.2); brush(g, off(-0.44), 1, 1, "#EBC468", 0.95, 1.7); };
  // turban
  const X = 178, Y = 196, R1 = "#C2243F", R2 = "#A3182F"; g.save(); g.shadowColor = "rgba(40,10,20,.45)"; g.shadowBlur = 16 * S; g.shadowOffsetY = 9 * S; g.restore();
  fold([[X + 60, Y + 6], [X + 118, Y + 44], [X + 126, Y + 96], [X + 158, Y + 122]], 34, R1); 
  const dome2 = () => { g.beginPath(); g.moveTo(X - 112, Y + 22); g.bezierCurveTo(X - 134, Y - 50, X - 86, Y - 122, X - 6, Y - 124); g.bezierCurveTo(X + 82, Y - 124, X + 134, Y - 52, X + 112, Y + 22); g.bezierCurveTo(X + 60, Y + 52, X - 60, Y + 52, X - 112, Y + 22); g.closePath(); };
  g.save(); g.shadowColor = "rgba(40,10,20,.4)"; g.shadowBlur = 14 * S; g.shadowOffsetY = 8 * S; dome2(); g.fillStyle = R2; g.fill(); g.restore();
  clipTo(g, dome2, () => { const arcs = (cx, cy, s, n) => { for (let i = 0; i < n; i++) { const r = 252 - i * 21, P = []; for (let k = 0; k <= 5; k++) { const a = -PI / 2 - s * (-0.62 + (k / 5) * 2.0); P.push([cx + cos(a) * r, cy + sin(a) * r]); } fold(P, 29, i % 2 ? R1 : "#D8344C"); } };
    arcs(X + 72, Y + 122, 1, 9); g.save(); g.beginPath(); g.moveTo(X + 6, Y - 140); g.quadraticCurveTo(X - 26, Y - 40, X - 50, Y + 80); g.lineTo(X + 170, Y + 80); g.lineTo(X + 170, Y - 160); g.closePath(); g.clip(); arcs(X - 84, Y + 126, -1, 9); g.restore();
    g.fillStyle = rad(g, X - 40, Y - 70, 210, ["rgba(255,220,220,.2)", "rgba(60,0,20,0)", "rgba(50,0,20,.55)"]); g.fillRect(X - 150, Y - 140, 300, 220); });
  fold([[X - 113, Y + 6], [X - 62, Y + 30], [X, Y + 38], [X + 62, Y + 30], [X + 113, Y + 6]], 30, R1);
  for (const [a, l, c] of [[-1.95, 110, ["#EBC468", "#FFF3D0", "#FFFFFF"]], [-1.62, 122, ["#EBC468", "#FFF8E6", "#FFFFFF"]], [-1.3, 104, ["#EBC468", "#FFF3D0", "#FFFFFF"]]]) blade(g, { x: X, y: Y - 40, a, l, w: 30, b: (a + 1.62) * 1.4, p: prof.lotus, c, vein: 26, hair: 40, sh: 3, lw: 0.7, rib: "#D9A441" }); marigold(g, X, Y - 16, 24, { c: ["#8A5A17", "#D9A441", "#FBE7A6"] }); g.fillStyle = rad(g, X - 4, Y - 20, 13, ["#FF9AA8", "#C2142F", "#5E0A1A"]); g.beginPath(); g.arc(X, Y - 16, 10.5, 0, TAU); g.fill(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.fillStyle = rad(g, X + cos(a) * 25 - 1, Y - 17 + sin(a) * 25, 5, ["#FFFFFF", "#F3E9DA", "#C9B9A4"]); g.beginPath(); g.arc(X + cos(a) * 25, Y - 16 + sin(a) * 25, 3.7, 0, TAU); g.fill(); }
  // slippers with a curled toe
  const shoe = (x, y, k, c) => { g.save(); g.translate(x, y); g.scale(k, k); const P = spl([[-86, -46], [-92, -14], [-78, 6], [-20, 8], [40, 8], [92, 4], [124, -14], [130, -42], [112, -52], [104, -38], [100, -26], [70, -34], [36, -46], [10, -38], [-20, -26], [-56, -34], [-86, -46]], 8); g.save(); g.shadowColor = "rgba(40,10,20,.5)"; g.shadowBlur = 11 * S; g.shadowOffsetY = 7 * S; poly(g, P); g.closePath(); g.fillStyle = lin(g, 0, -50, 0, 10, [lite(c, 0.28), c, dark(c, 0.5)]); g.fill(); g.restore(); clipTo(g, () => { poly(g, P); g.closePath(); }, () => { g.fillStyle = lin(g, -60, 0, 20, 0, [dark(c, 0.75), dark(c, 0.55)]); g.beginPath(); g.ellipse(-28, -46, 58, 17, 0.02, 0, TAU); g.fill(); for (let i = 0; i < 90; i++) { const xx = rr(-90, 120), yy = rr(-44, 8); brush(g, [[xx, yy], [xx + rr(6, 18), yy + rr(-3, 3)]], 0.3, 0.3, rnd() > 0.5 ? lite(c, 0.5) : dark(c, 0.5), 0.35, 1); } for (const [xx, yy, r] of [[58, -16, 13], [28, -20, 9], [84, -14, 7], [-66, -16, 9]]) for (let i = 0; i < 8; i++) blade(g, { x: xx, y: yy, a: (i / 8) * TAU, l: r, w: r * 0.55, p: prof.lotus, c: ["#C98A2C", "#F0C865", "#FFF3C4"], hair: 2, out: 0.5, lw: 0.6 }); for (let i = 0; i < 24; i++) { g.fillStyle = "#F6DB8E"; g.beginPath(); g.arc(-84 + i * 8, 1, 1.9, 0, TAU); g.fill(); } brush(g, [[-90, 7], [40, 9], [120, -4]], 6, 5, "#C98A2C"); }); brush(g, P.slice(64), 3, 3, "#EBC468"); brush(g, spl([[-88, -46], [-56, -33], [-20, -25], [10, -37], [36, -45]], 8), 3.4, 3.4, "#EBC468"); marigold(g, 116, -54, 8, { c: ROSE }); g.restore(); };
  shoe(398, 226, 0.86, "#1F6B5A"); shoe(430, 286, 0.98, "#1F6B5A");
  // bangles, a stack leaning on another
  const ring = (x, y, r, k, c) => { g.save(); g.translate(x, y); g.rotate(k); g.shadowColor = "rgba(40,10,20,.45)"; g.shadowBlur = 5 * S; g.shadowOffsetY = 3 * S; g.lineWidth = 7; g.strokeStyle = lin(g, -r, -r, r, r, [lite(c, 0.6), c, dark(c, 0.45), c, lite(c, 0.5)]); g.beginPath(); g.ellipse(0, 0, r, r * 0.62, 0, 0, TAU); g.stroke(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 1.2; g.strokeStyle = css("#FFF6D8", 0.8); g.beginPath(); g.ellipse(-0.6, -1.6, r, r * 0.62, 0, PI * 0.95, PI * 1.7); g.stroke(); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; g.fillStyle = c === "#D9A441" ? "#FFF1B8" : "#F0C865"; g.beginPath(); g.arc(cos(a) * r, sin(a) * r * 0.62, 1.5, 0, TAU); g.fill(); } g.restore(); };
  ["#D9A441", "#C2243F", "#D9A441", "#1F6B5A", "#C2243F", "#D9A441", "#D9527E", "#C2243F", "#D9A441"].forEach((c, i) => ring(664, 252 - i * 9.5, 62 - (i % 2), 0, c)); ["#D9A441", "#C2243F", "#D9A441"].forEach((c, i) => ring(744 + i * 7, 230 - i * 4, 44, 1.15, c));
  // jasmine and roses for the hair
  g.translate(-196, 28); seed(212); const vine = spl([[566, 118], [620, 84], [680, 96], [740, 70], [778, 104]], 10); vine.forEach((z, i) => { if (i % 2 === 0) leaf(g, z[0], z[1], rr(-3, 3), 24, { sh: 1.5 }); }); vine.forEach((z, i) => { if (i % 2) star(g, z[0] + rr(-5, 5), z[1] + rr(-7, 7), rr(10, 13)); }); for (const [x, y, r] of [[600, 98, 21], [650, 86, 25], [704, 88, 20]]) rose(g, x, y, r, { c: x === 650 ? ROSE : CORAL });
  relief(g, { r: [[1, 0.6]], lum: 5, lr: 1, amb: 0.76, dif: 0.33 }); return shrink(g, 900); };
return SC;
}
