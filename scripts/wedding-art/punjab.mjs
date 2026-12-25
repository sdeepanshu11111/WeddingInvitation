/* Punjab: a brick haveli's doorway in golden light, mustard fields behind it, phulkari sewn thread by thread, wheat, marigold.
   For Sikh and Punjabi weddings. A wedding house and its fields; the gurdwara (fn-anand-karaj) only from
   outside: no interior, no Khanda, no flag, no scripture.
   node scripts/wedding-art.mjs --theme=punjab [--only=arch-golden,fn-*] [--draft]. How it works: kit.mjs.
   The threads and the things of the house (dhol, chooda, kalire, wheat): punjab.sewn.mjs. The functions: punjab.scenes.mjs.

   sky-<mood>      phones: sky, haveli and field, 390 x 844
   arch-<mood>     phones: the doorway in front, 390 x 540: the top 320 and the lowest 200 keep their size, the 20 between are
                   stretched, so there the jambs must be the same all the way down (no bricks, no beads)
   opening-<mood>  from 600px: both in one, 1440 x 820.   closing-<mood> 390 x 760, closing-wide-<mood> 1440 x 820
   window-<mood>   the carved timber window of the photo, 340 x 520
   border          phulkari on nothing, 512 square with corners of 102 (one for every mood: threads keep their colours)
   rule, letter    wheat instead of the lotus;   wear-* two clothes more;   fn-<kind> 800 x 500 */
import { scenes } from "./punjab.scenes.mjs";
import { sewn, things } from "./punjab.sewn.mjs";

/** The night pictures of a phone at a lower quality: dark skies are heavy to store and do not show it. */
const NIGHT = 28;
const each = (n, w, wide, q, step) => ["golden", "night", "morning"].map((m) => [n + "-" + m, w, wide, m === "night" && /^(sky|arch|closing)$/.test(n) ? NIGHT : q, step]);
export const pictures = [
  ...each("sky", 780, 0, 50), ...each("arch", 780, 0, 42), ...each("opening", 1920, 0, 50), ...each("closing", 780, 0, 46), ...each("closing-wide", 1920, 0, 54), ...each("window", 640, 860, 36, 6),
  ["border", 512, 0, 26, 40], ["rule", 560, 0, 80], ["letter", 460, 640, 74],
  ...[["suit", 260], ["phulkari", 170]].flatMap(([n, w]) => [["wear-" + n, w, 0, 74], ["wear-" + n + "-zari", w, 0, 34, 40]]),
  ...["haldi", "mehendi", "henna-music", "sangeet", "wedding", "anand-karaj", "reception", "ring", "home"].map((n) => ["fn-" + n, 700, 1000, 42]),
];

/* ---- the light, the haveli, the doorway, the field ---- */
function carved() {
  const { Board, light, rnd, mix3, ss, fbm, noise, circle, rect, rrect, along } = window.S, A = window.ART, { foils, diya, marigold, MG, marble, petal, leaf, blossom, toran, vine, flame, GOLDS, f1 } = A, { canvas, glow, evening, dither } = window.PLACE, K = window.PUNJAB, { sewOn, F, wheat, sheaf, tassel, wood } = K;
  const J = window.PUNJAB_JOBS, memo = {};
  const MOODS = (K.MOODS = {
    golden: { id: "pg", at: [0, 0.44, 0.76, 0.93, 1], sky: ["#35122A", "#6E2430", "#B2492B", "#EE9A3F", "#FFD98C"], water: ["#B0702A", "#6E4A1C", "#3A2410"], hill: ["#A85A34", "#6A3A2A"], sun: 1,
      brick: "#A9563A", mortar: "#D9A67C", trim: "#F0D2A8", timber: "#5E3018", cloth: "#7E1230", field: ["#7A4A10", "#D98C16", "#FFC02E", "#FFE58C"], stalk: ["#4A5220", "#7E8A34"], path: ["#D99A58", "#8A5430"], tree: "#5A3A22", lamp: 1,
      inside: { L: [-0.5, -0.62, 0.62], key: [1.72, 1.16, 0.7], top: [0.42, 0.3, 0.42], bot: [0.7, 0.4, 0.24], front: [0.3, 0.2, 0.22], glow: 3, rim: 0.5, x: 0.7 }, night: { L: [-0.8, -0.3, 0.45], key: [1.7, 0.98, 0.52], top: [0.3, 0.18, 0.3], bot: [0.5, 0.28, 0.16], front: [0.17, 0.1, 0.14], glow: 3.2, rim: 0.5, x: 0.76 } },
    night: { id: "pn", at: [0, 0.4, 0.74, 0.93, 1], sky: ["#050B20", "#0D1F48", "#274478", "#B27A62", "#F5BC74"], water: ["#4A4A3A", "#1E2A34", "#080F1E"], hill: ["#33406A", "#1E294C"],
      brick: "#9A5F54", mortar: "#C2A394", trim: "#E3D3C2", timber: "#4E2E22", cloth: "#8A1734", field: ["#3E3A22", "#9A7A24", "#DDB23C", "#FFE79A"], stalk: ["#1E3428", "#46603A"], path: ["#8A6A5A", "#3A3440"], tree: "#16203A", lamp: 1.1,
      inside: { L: [-0.5, -0.62, 0.62], key: [1.02, 0.96, 0.98], top: [0.2, 0.28, 0.5], bot: [0.62, 0.4, 0.24], front: [0.15, 0.16, 0.25], glow: 3, rim: 0.45, x: 0.74 }, night: { L: [-0.7, -0.5, 0.42], key: [0.78, 0.76, 0.9], top: [0.1, 0.16, 0.34], bot: [0.42, 0.26, 0.16], front: [0.07, 0.08, 0.15], glow: 3.4, rim: 0.4, x: 0.76 } },
    morning: { id: "pm", day: 1, at: [0, 0.4, 0.72, 0.92, 1], sky: ["#A6CCDD", "#CDE2E0", "#F5EED6", "#FFE3AC", "#FFD691"], water: ["#E3BC5A", "#B0983E", "#6E7A34"], hill: ["#C9C49A", "#A3AE7E"],
      brick: "#C27A58", mortar: "#EBCDA8", trim: "#FBEFD8", timber: "#7A4526", cloth: "#A11C3C", field: ["#A8720E", "#ECAA14", "#FFD02E", "#FFF0A0"], stalk: ["#4E7A34", "#93AE4E"], path: ["#EBC797", "#BC8A5C"], tree: "#5E7E4C", lamp: 0.4,
      inside: { L: [-0.5, -0.62, 0.62], key: [1.85, 1.6, 1.24], top: [0.56, 0.58, 0.62], bot: [0.62, 0.5, 0.36], front: [0.4, 0.38, 0.36], glow: 2.6, rim: 0.4, x: 0.6 }, night: { L: [-0.75, -0.42, 0.5], key: [2.2, 1.75, 1.2], top: [0.55, 0.55, 0.6], bot: [0.6, 0.46, 0.3], front: [0.32, 0.29, 0.28], glow: 2.2, rim: 0.4, x: 0.6 } },
  });

  /** Nanakshahi brick: thin, flat and never two alike. */
  const brick = (K.brick = (P, bw = 15, bh = 5, up = 1) => {
    const at = (u, v) => { const r = Math.floor(v / bh), q = (u + (r & 1) * bw * 0.5 + rnd(r, 3) * 2) / bw, i = Math.floor(q), fx = q - i, fy = v / bh - r, e = Math.min(Math.min(fx, 1 - fx) * bw, Math.min(fy, 1 - fy) * bh); return [r, i, ss(0.12 * up, 0.75 * up, e)]; };
    return { m: "stone", rough: 0.8, c: (u, v) => { const [r, i, t] = at(u, v), k = rnd(r, i + 5); return mix3(P.mortar, mix3(mix3(P.brick, "#5A2A1E", 0.45 * rnd(i, r + 2)), P.trim, k > 0.86 ? 0.35 : 0.12 * k), 0.12 + 0.88 * t); }, add: (u, v) => { const [r, i, t] = at(u, v); return up * (t * (0.75 + 0.45 * rnd(r, i)) + 0.35 * noise(u * 1.3, v * 1.3) * t); } };
  });
  const lime = (P) => ({ m: "marble", rough: 0.55, c: marble(P.trim, P.mortar, 0.03, 0.4) });

  /* ---- the haveli: 1200 x 760, standing on y = 760 ---- */
  function haveli(b, P) {
    const br = brick(P, 26, 9, 1.3), tr = lime(P), wd = wood(P.timber), dk = { mode: "over", h: 0.1, m: [0, 0.9, 0], c: "#FF9330" }; let id = 0;
    const pane = (x, y, w, h, z, n = 4) => { const e = P.lamp * (rnd(id++, 5) < 0.12 ? 0.25 : 0.55 + 0.45 * rnd(id, 6)); b.piece(foils(x, y, w, h, n), { ...dk, z, glow: (u, v) => 0.62 * e * (0.5 + 0.75 * ss(y - h, y - h * 0.1, v)) * (1 - 0.35 * Math.abs(u - x) / w) }); };
    const win = (x, y, w, h, z) => { b.piece(rect(x - w * 0.78, y - h * 1.24, w * 1.56, h * 1.26), { ...tr, h: 4, r: 3, z }); b.piece(foils(x, y, w * 1.16, h * 1.08, 4), { ...wd, h: 3, r: 2, z: z + 3 }); pane(x, y, w, h, z + 1);
      let d = `M${x} ${y - h * 0.98}V${y}M${x - w / 2} ${f1(y - h * 0.62)}H${x + w / 2}`; for (const s of [-0.25, 0.25]) d += `M${f1(x + s * w)} ${f1(y - h * 0.62)}V${y}`; for (const q of [0.2, 0.41]) d += `M${x - w / 2} ${f1(y - h * q)}H${x + w / 2}`; b.piece(d, { w: w * 0.055, h: 2.4, z: z + 2, ...wd }); b.piece(rect(x - w * 0.86, y, w * 1.72, 7), { ...tr, h: 7, r: 3, z: z + 2 }); };
    const band = (x, y, w, z, h = 9) => { b.piece(rect(x - 3, y, w + 6, h), { ...tr, h: 6, r: 3, z }); b.piece(rect(x - 1, y + h + 5, w + 2, 3), { ...tr, h: 3, r: 1.5, z }); };
    const teeth = (x, y, w, z) => { const n = Math.round(w / 17), s = w / n; for (let i = 0; i < n; i++) b.piece(rect(x + i * s + s * 0.2, y, s * 0.6, 9), { ...tr, h: 7, r: 2, z }); };
    const parapet = (x, y, w, z) => { b.piece(rect(x, y - 30, w, 32), { ...br, h: 2, r: 1.5, z }); const n = Math.round(w / 46), s = w / n; for (let i = 0; i < n; i++) b.piece(foils(x + (i + 0.5) * s, y - 4, s * 0.5, 21, 2), { h: 2.4, r: 1, p: "flat", mode: "cut", m: "stone", c: mix3(P.brick, "#3A1A18", 0.7) }); band(x, y - 36, w, z + 1, 7); for (let i = 0; i <= n; i++) if (i % 2 === 0) b.at(x + i * s, y - 36, () => b.lathe(-22, 0, (v) => (v < -15 ? 2 + (22 + v) * 0.4 : v < -11 ? 2.4 : 6.5 * Math.sqrt(Math.max(0.05, 1 - ((v + 5) / 7.4) ** 2))), { ...tr, z: z + 2 })); };
    /** A roof bent like a bow, as Punjab's balconies have it. */
    const bangla = (x, y, w, h, z) => { b.piece(`M${x - w / 2} ${y}C${x - w * 0.34} ${y - h * 1.1} ${x + w * 0.34} ${y - h * 1.1} ${x + w / 2} ${y}Q${x} ${y - h * 0.52} ${x - w / 2} ${y}Z`, { ...tr, h: 13, r: h * 0.5, z }); b.piece(`M${x - w / 2} ${y}Q${x} ${y - h * 0.52} ${x + w / 2} ${y}`, { ...wd, w: 4, h: 4, z: z + 7 }); for (const k of [-0.2, 0, 0.2]) b.at(x + k * w, y - h * (k ? 0.72 : 0.8), () => b.lathe(-h * 0.36, 2, (v) => (v < -h * 0.2 ? 1 : v < -h * 0.08 ? 3 : 1.8), { ...GOLDS, z: z + 6 })); };
    const jharokha = (x, y, w, h, z) => { b.piece(rect(x - w / 2, y - h, w, h), { ...wd, h: 9, r: 3, z }); for (const k of [-0.31, 0, 0.31]) { b.piece(foils(x + k * w, y - h * 0.3, w * 0.25, h * 0.56, 3), { ...tr, h: 0.6, z: z + 9, mode: "over" }); pane(x + k * w, y - h * 0.3, w * 0.2, h * 0.52, z + 8, 3); }
      for (let i = 0; i < 9; i++) b.at(x - w * 0.44 + (i * w * 0.88) / 8, 0, () => b.lathe(y - h * 0.24, y - 2, (v) => 1.9 + 1.2 * Math.sin((v - y) * 0.5), { ...wd, z: z + 8 })); for (const q of [0.28, 0.02]) b.piece(rect(x - w * 0.55, y - h * q - 3, w * 1.1, 6), { ...tr, h: 7, r: 3, z: z + 8 });
      for (const k of [-0.36, 0, 0.36]) b.piece(`M${f1(x + k * w - 6)} ${y + 3}H${f1(x + k * w + 6)}Q${f1(x + k * w + 5)} ${y + 18} ${f1(x + k * w)} ${y + 24}Q${f1(x + k * w - 5)} ${y + 18} ${f1(x + k * w - 6)} ${y + 3}Z`, { ...wd, h: 9, z: z - 2 }); bangla(x, y - h + 4, w * 1.26, h * 0.34, z + 6); };
    const T = 760;
    // the rooms on the roof, then the two wings
    for (const x of [236, 964]) { b.piece(rect(x - 74, 176, 148, 110), { ...br, h: 3, r: 2, z: 4 }); for (const d of [-46, 0, 46]) win(x + d, 274, 24, 56, 8); band(x - 74, 176, 148, 8, 7); bangla(x, 180, 176, 44, 10); }
    b.piece(rect(70, 300, 1060, 460), { ...br, h: 3, r: 2, z: 12 }); parapet(70, 302, 1060, 14); band(66, 316, 1068, 18); teeth(70, 330, 1060, 14); band(66, 512, 1068, 18); teeth(70, 526, 1060, 14); band(66, 742, 1068, 20, 18);
    for (const x of [70, 1108]) b.piece(rect(x, 300, 22, 460), { ...tr, h: 5, r: 3, z: 15 });
    for (const s of [-1, 1]) { const X = (d) => 600 + s * d; win(X(478), 486, 44, 98, 17); win(X(214), 486, 44, 98, 17); jharokha(X(346), 496, 132, 148, 26); for (const d of [478, 390, 302, 214]) win(X(d), 722, 50, 132, 17); }
    // the gateway
    b.piece(rect(450, 214, 300, 546), { ...br, h: 4, r: 3, z: 38 }); parapet(450, 216, 300, 40); band(446, 230, 308, 44); teeth(450, 244, 300, 40); for (const x of [450, 726]) b.piece(rect(x, 214, 24, 546), { ...tr, h: 5, r: 3, z: 41 }); jharokha(600, 408, 206, 146, 50); band(446, 430, 308, 44, 8);
    b.piece(rect(482, 446, 236, 314), { ...tr, h: 5, r: 4, z: 42 }); b.piece(foils(600, T, 196, 288, 6, 0.4), { ...br, c: P.brick, h: 2, r: 2, z: 44 }); b.piece(foils(600, T, 172, 272, 6, 0.4), { ...wd, h: 4, r: 3, z: 46 }); b.piece(foils(600, T, 146, 254, 6, 0.4), { ...dk, z: 34, c: "#FFA23C", glow: (u, v) => 0.66 * P.lamp * (0.45 + 0.85 * ss(500, 750, v)) * (1.12 - Math.abs(u - 600) / 110) });
    for (const s of [-1, 1]) { const x = 600 + s * 62; b.piece(rect(x - 17, 560, 34, 200), { ...wd, h: 5, r: 2, z: 36 }); for (let r = 0; r < 5; r++) { b.piece(rect(x - 12, 568 + r * 38, 24, 30), { ...wd, h: 2.4, r: 2, z: 41 }); b.ball(x, 583 + r * 38, 3.4, { ...GOLDS, z: 42 }); } } b.piece(rect(527, 554, 146, 8), { ...wd, h: 7, r: 3, z: 37 });
    for (const s of [-1, 1]) for (const [x, y, r] of [[92, 474, 15]]) for (let i = 0; i < 10; i++) b.at(600 + s * x, y, { rot: i * 36, z: 47 }, () => b.piece(petal(r, r * 0.5), { ...tr, h: 2.4 }));
    for (const [i, w] of [262, 320, 384].entries()) b.piece(rect(600 - w / 2, 730 + i * 10, w, 11), { ...tr, h: 4, r: 2, z: 50 + i * 9 });
    // flowers over the gate and lights on every edge
    along("M486 452Q543 500 600 456Q657 500 714 452", 9).forEach((p, i) => marigold(b, p.x, p.y, 6.4, { z: 58, c: MG[["orange", "yellow", "orange", "ivory"][i % 4]], rings: [[1, 8, 0], [0.55, 6, 0.4]] })); for (const s of [-1, 1]) for (let i = 0; i < 19; i++) marigold(b, 600 + s * 112, 458 + i * 10, 6.2, { z: 58, c: MG[["orange", "yellow", "ivory"][i % 3]], rings: [[1, 8, 0], [0.55, 6, 0.4]] });
    const bulbs = (d, z, gap = 10) => b.beads(d, 2.3, gap, { m: [0, 0.5, 0], c: "#FFC25A", emit: 1.5 * P.lamp, z });
    if (!P.day) { for (const [x0, n, w, y, z] of [[70, 4, 95, 314, 26], [750, 4, 95, 314, 26], [450, 3, 100, 228, 52]]) for (let i = 0; i < n; i++) bulbs(`M${x0 + i * w} ${y}Q${x0 + (i + 0.5) * w} ${y + 38} ${x0 + (i + 1) * w} ${y}`, z); }
    b.grain(0.16, 1.4);
  }
  const house = (K.house = (m, k, d) => (memo[m + k] ??= (async () => { const P = MOODS[m], b = new Board(1200, 760, k, 2); haveli(b, P); return light(b, { ...P.night, sh: 0 }, d ? 6 : 30); })()));

  /* ---- the field ---- */
  const G = window.PAINT;
  /** Mustard in flower from the horizon to the eye, with the path to the house in it. Pixels; u = pixels in a unit. */
  const field = (K.field = (g, W, H, hor, P, u, o = {}) => {
    const { seed, rr, rnd: r, brush, css, mix, lite, dark, ramp, lin, poly } = G, D = H - hor, cx = o.cx ?? W / 2, ex = o.ex ?? cx, near = o.near ?? 12, [c0, c1, c2, c3] = P.field; seed(o.seed ?? 5);
    // trees along the horizon
    for (let i = 0; i < W / u / 9; i++) { const x = r() * W, s = (4 + r() * 9) * u * (o.trees ?? 1); if (o.clear && Math.abs(x - cx) < o.clear) continue; const c = mix(P.tree, P.sky[4], 0.05 + r() * 0.2); for (let k = 0; k < 70; k++) { const a = r() * 6.283, q = Math.sqrt(r()), up = -Math.sin(a) * q; g.fillStyle = css(up + rr(-0.4, 0.4) > 0.25 ? mix(c, P.sky[4], 0.22) : dark(c, 0.12 * r() + 0.1), 0.92); g.beginPath(); g.ellipse(x + Math.cos(a) * q * s * 0.95, hor - s * (0.72 + up * 0.5), s * rr(0.1, 0.2), s * rr(0.08, 0.14), a, 0, 7); g.fill(); } brush(g, [[x, hor], [x, hor - s * 0.6]], s * 0.12, s * 0.1, dark(c, 0.3)); }
    g.fillStyle = lin(g, 0, hor, 0, H, [mix(c2, P.sky[4], 0.3), mix(c1, P.stalk[1], 0.25), mix(c0, P.stalk[0], 0.6), dark(P.stalk[0], 0.35)]); g.fillRect(0, hor - u, W, D + u);
    // the path
    const pw = (t) => (o.path?.[0] ?? 5) * u + (o.path?.[1] ?? 60) * u * t, px = (t) => cx + (ex - cx) * t + Math.sin(t * 5) * (o.bend ?? 0) * u * t, L = [], R = []; for (let i = 0; i <= 30; i++) { const t = i / 30; L.push([px(t) - pw(t), hor + D * t]); R.push([px(t) + pw(t), hor + D * t]); }
    if (o.path !== 0) { poly(g, L.concat([...R].reverse())); g.closePath(); g.fillStyle = lin(g, 0, hor, 0, H, [mix(P.path[0], P.sky[4], 0.4), P.path[0], P.path[1]]); g.fill(); g.save(); poly(g, L.concat([...R].reverse())); g.closePath(); g.clip(); for (const s of [-0.45, 0.45]) brush(g, [...Array(20)].map((_, i) => [px(i / 19) + s * pw(i / 19), hor + D * (i / 19)]), u, u * 14, P.path[1], 0.5); for (let i = 0; i < 700; i++) { const t = Math.pow(r(), 0.7), x = px(t) + rr(-1, 1) * pw(t), l = (2 + t * 16) * u; brush(g, [[x, hor + D * t], [x + l, hor + D * t + rr(-0.5, 0.5) * u]], 0.3, 0.3, r() > 0.5 ? lite(P.path[0], 0.4) : dark(P.path[1], 0.3), 0.35, (0.4 + t * 1.6) * u); } g.restore(); }
    // the plants, far to near
    let y = hor; while (y < H + near * 2 * u) { const t = (y - hor) / D, s = (0.7 + near * Math.pow(t, 1.15)) * u, n = Math.ceil(W / (s * 1.15)); for (let i = 0; i <= n; i++) { const x = (i + rr(-0.6, 0.6)) * s * 1.15; if (o.path !== 0) { const q = Math.min(t, 1), d = Math.abs(x - px(q)) - pw(q); if (d < -s * 0.2 * r()) continue; }
        const yy = y + rr(-0.5, 0.5) * s, li = r(); if (s > 2.4 * u) { brush(g, [[x + rr(-0.3, 0.3) * s, yy + s * 3], [x, yy]], s * 0.13, s * 0.08, li > 0.5 ? P.stalk[1] : P.stalk[0], 1); if (r() < 0.7) { const a = rr(-0.9, 0.9) - (r() < 0.5 ? Math.PI : 0); brush(g, [[x, yy + s * rr(1.1, 2)], [x + Math.cos(a) * s * 0.5, yy + s * 1.2 + Math.sin(a) * s * 0.4], [x + Math.cos(a) * s, yy + s * 1.5]], s * 0.1, s * 0.05, P.stalk[li > 0.4 ? 1 : 0], 0.95, s * 0.3); } }
        const m = s < 1.6 * u ? 3 : s < 5 * u ? 7 : 11; for (let k = 0; k < m; k++) { const a = r() * 6.283, q = Math.sqrt(r()) * s * 0.62, fx = x + Math.cos(a) * q, fy = yy + Math.sin(a) * q * 0.8 - s * 0.2, v = 0.42 + 0.3 * li - 0.38 * Math.sin(a) * (q / s) - 0.22 * Math.cos(a) * (q / s) + rr(-0.1, 0.12), c = ramp([c0, c1, c2, c3], v), z = s * rr(0.17, 0.27);
          if (s > 7 * u) for (let j = 0; j < 4; j++) { const b = a + j * 1.571; g.fillStyle = css(j & 1 ? c : lite(c, 0.16)); g.beginPath(); g.ellipse(fx + Math.cos(b) * z * 0.6, fy + Math.sin(b) * z * 0.6, z * 0.62, z * 0.46, b, 0, 7); g.fill(); } else { g.fillStyle = css(c); g.beginPath(); g.ellipse(fx, fy, z, z * 0.8, 0, 0, 7); g.fill(); } if (s > 7 * u) { g.fillStyle = css(dark(c1, 0.3)); g.beginPath(); g.arc(fx, fy, z * 0.18, 0, 7); g.fill(); } } }
      y += Math.max(0.8 * u, s * 0.62); }
    // light over the far rows, shade at the feet
    g.fillStyle = lin(g, 0, hor - 6 * u, 0, hor + D * 0.45, [css(P.sky[4], P.day ? 0.25 : 0.24), css(P.sky[4], 0)]); g.fillRect(0, hor, W, D * 0.45); g.globalCompositeOperation = "multiply"; g.fillStyle = lin(g, 0, hor + D * 0.3, 0, H, ["#ffffff", P.day ? "#EBDDBB" : P.id === "pn" ? "#7C80A0" : "#D3A27C"]); g.fillRect(0, hor + D * 0.3, W, D * 0.7 + 1); g.globalCompositeOperation = "source-over";
  });
  const lampCut = {}, cut = (P, d) => (lampCut[P.id] ??= (async () => { const b = new Board(48, 56, 4, 2); diya(b, 24, 36, 1, 8); return light(b, { ...P.night, x: 0.9, sh: 0 }, d ? 6 : 24); })());
  /** Clay lamps on the ground. */
  const lamps = (K.lamps = async (g, P, u, list, d) => { const l = await cut(P, d); g.imageSmoothingQuality = "high"; for (const [x, y, s] of list) { const w = 48 * s * u, h = 56 * s * u; g.fillStyle = "rgba(30,14,8,.4)"; g.beginPath(); g.ellipse(x * u, y * u + 2 * s * u, 20 * s * u, 4 * s * u, 0, 0, 7); g.fill(); g.drawImage(l, x * u - w / 2, y * u - h * 0.92, w, h); g.globalCompositeOperation = "screen"; glow(g, x * u, (y - 26 * s) * u, 50 * s * u, "#FF9C3C", P.day ? 0.35 : 0.8); g.globalCompositeOperation = "source-over"; } });

  /** Sky, haveli and field. o: hor, cx, cw (the house), k, lamps, sun [x, y, r], rest for field(). */
  const place = (K.place = async (m, W, H, o, d) => {
    const P = MOODS[m], u = o.k, [c, g] = evening(W * u, H * u, o.hor * u, P, { u, at: P.at, hills: o.hills ?? 0.34, sun: (o.sun?.[0] ?? o.cx) * u, moon: P.id === "pn" && o.moon ? o.moon.map((q) => q * u) : undefined });
    if (P.sun && o.sun) { const [x, y, r] = o.sun.map((q) => q * u); g.globalCompositeOperation = "screen"; glow(g, x, y, r * 9, "#FFB54A", 0.6); glow(g, x, y, r * 3, "#FFE7A0", 0.7); g.globalCompositeOperation = "source-over"; g.fillStyle = "#FFF3C4"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (P.day && o.sun) { const [x, y, r] = o.sun.map((q) => q * u); g.globalCompositeOperation = "screen"; glow(g, x, y, r * 12, "#FFF6D0", 0.7); g.globalCompositeOperation = "source-over"; }
    const h = await house(m, d ? 0.8 : o.sharp ?? 1, d), cw = o.cw * u, ch = (cw * h.height) / h.width, top = o.hor * u - ch + 2 * u, left = o.cx * u - cw / 2; g.imageSmoothingQuality = "high";
    if (!P.day) { g.globalCompositeOperation = "screen"; glow(g, o.cx * u, top + ch * 0.6, cw * 0.66, "#FF9A45", 0.36); g.globalCompositeOperation = "source-over"; } g.drawImage(h, left, top, cw, ch);
    if (!P.day) { g.globalCompositeOperation = "screen"; g.filter = "blur(" + (7 * cw) / 460 + "px) brightness(0.8) contrast(1.5)"; g.globalAlpha = 0.36; g.drawImage(h, left, top, cw, ch); g.filter = "none"; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    field(g, W * u, H * u, o.hor * u, P, u, { cx: o.cx * u, ex: (o.ex ?? o.cx) * u, clear: cw * 0.44, near: o.near, path: o.path, trees: o.trees, bend: o.bend });
    if (!P.day) { g.globalCompositeOperation = "screen"; g.save(); g.translate(o.cx * u, o.hor * u); g.scale(1, 0.34); glow(g, 0, 0, cw * 0.5, "#FFA04A", 0.5); g.restore(); g.globalCompositeOperation = "source-over"; }
    if (o.lamps) await lamps(g, P, u, o.lamps, d); return [c, g, P, u];
  });

  /* ---- the doorway: brick, a lime moulding, a timber arch, phulkari over it and over the ledge ---- */
  function doorway(b, W, H, o, P) {
    const br = brick(P), tr = lime(P), wd = wood(P.timber), { foot, arches } = o, all = rect(-60, -60, W + 120, H + 120), holes = (d) => arches.map((a) => foils(a.x, foot + 60, a.w + d * 2, a.h + 60 + d, a.n ?? 6, a.k)).join("");
    b.piece(all + holes(24), { ...br, h: 3, r: 2, z: 36 }); b.piece(all + holes(17), { ...tr, h: 6, r: 4, z: 33 }); b.piece(all + holes(12), { ...br, c: mix3(P.brick, "#4A1A16", 0.35), add: undefined, h: 2, r: 2, z: 28 }); b.piece(all + holes(0), { ...wd, h: 6, r: 4.5, z: 14 }); 
    for (const a of arches) { const q = (d) => foils(a.x, foot + 60, a.w + d * 2, a.h + 60 + d, a.n ?? 6, a.k, { open: 1 }); b.piece(q(10.4), { ...GOLDS, w: 1.7, h: 1.6, z: 20 }); for (const p of along(q(6), 11, 4)) if (p.y < o.bare[0] || p.y > o.bare[1]) b.ball(p.x, p.y, 1.9, { ...GOLDS, z: 19.4 }); }
    // a roundel of lime in each corner, ears of wheat from it
    for (const a of arches) for (const sd of [-1, 1]) if (!(a.only && a.only !== sd)) b.at(a.x + sd * (a.w / 2 - a.sx), foot - a.h + a.sy, { sx: sd, z: 39 }, () => { const R = a.sr; b.piece(circle(0, 0, R * 1.24), { ...tr, h: 3, r: 2.5 }); b.piece(circle(0, 0, R * 1.06), { ...tr, c: mix3(P.brick, "#5A1A1A", 0.4), h: 0.4, z: 1, mode: "over" }); for (let i = 0; i < 16; i++) b.at(0, 0, { rot: i * 22.5, z: 1.4 }, () => b.piece(petal(R * 1, R * 0.36), { ...tr, h: 2.2, add: (u, v) => 2.2 * Math.pow(-v / R, 2) })); for (let i = 0; i < 10; i++) b.at(0, 0, { rot: i * 36, z: 3.6 }, () => b.piece(petal(R * 0.62, R * 0.32), { ...GOLDS, h: 1.8, add: (u, v) => 2 * Math.pow(-v / R, 2) })); b.ball(0, 0, R * 0.2, { ...tr, z: 5 });
      if (a.vines) { const vo = { ...tr, w: 2.6, l: R * 0.66, lw: R * 0.34, gap: R * 0.4, z: 1, lz: 0.5, flat: true, c: P.trim, stem: P.trim, lift: 2.4, h: 2.2 }; for (const [d2, x2, y2, t2] of a.vines) { vine(b, d2, vo); blossom(b, x2, y2, R * t2, { z: 2, c: [P.trim, P.trim], m: "marble" }); } } });
    // columns of turned timber
    for (const x of o.columns) b.at(x, 0, { z: 30 }, () => { const y0 = o.colTop, y1 = foot + 4, r = o.colR; b.lathe(y0, y1, (v) => { const q = v - y0, e = y1 - v; return r * (q < 6 ? 1.6 : q < 12 ? 1.2 : q < 30 ? 1.2 + 0.36 * Math.sin(((q - 12) / 18) * 3.14) : e < 8 ? 1.65 : e < 32 ? 1.05 + 0.5 * Math.sin(((32 - e) / 24) * 3.14) : 0.94); }, { ...wd, add: (th, v) => (v - y0 > 34 && y1 - v > 34 ? 0.8 * Math.cos(th * 9) : v - y0 > 12 && v - y0 < 30 ? 1.1 * Math.abs(Math.cos(th * 5)) : 0) }); for (const v of [y0 + 33, y1 - 35]) b.lathe(v - 2, v + 2, () => r * 1.14, { ...GOLDS }); });
    // the phulkari over the door: cloth, threads, points and tassels
    { const top = -10, y = o.val, n = Math.round(W / o.point), s = W / n, dip = o.dip ?? 11, z = 52; let d = `M-20 ${top}H${W + 20}V${y}`; for (let i = n; i >= -0; i--) d += `L${f1((i + 0.5) * s)} ${y + dip}L${f1(i * s)} ${y}`; d += `L${f1(-0.5 * s)} ${y + dip}Z`;
      const fold = (u, v) => 2.2 * Math.sin((u / s) * 6.283 * 0.5 + 0.8) * ss(top, y, v) + 0.9 * Math.sin((u / s) * 6.283 * 1.5 + v * 0.03);
      b.piece(d, { m: "cloth", rough: 0.8, h: 2.4, r: 2, z, c: (u, v) => mix3(P.cloth, "#2E0614", 0.35 * noise(u * 0.9, v * 0.9)), add: (u, v) => fold(u, v) + 0.18 * Math.sin(u * 5) * Math.sin(v * 5) });
      const c = o.motif, mid = y - c - 6; sewOn(b, [-10, top, W + 20, y + dip - top], (u, v) => { if (v > y - 4) { const x = Math.abs((((u / s) % 1) + 1) % 1 - 0.5) * 2, q = (v - y) / dip; return q + x < 0.72 && v > y - 1.5 ? [q + x < 0.28 ? "white" : q + x < 0.5 ? "pink" : "gold", "h"] : v < y - 1.5 && v > y - 3.5 ? ["gold", "v"] : null; } if (v > mid - c - 5 && v < mid - c - 2.4) return ["gold", "v"]; if (v < mid - c - 5) return F.zig(u, v - (mid - c - 5), 13, 9); const i = Math.floor(u / s), x = (u - (i + 0.5) * s) / c, w = (v - mid) / c; return i & 1 ? F.flower(x, w) : F.diamond(x, w); }, { p: o.pitch ?? 1.15, need: z - 4 });
      b.piece(rect(-20, o.beam - 5, W + 40, 9), { ...wd, h: 7, r: 4, z: 56 }); b.piece(rect(-20, o.beam + 4.4, W + 40, 1.8), { ...GOLDS, h: 1.6, z: 60 });
      for (let i = 0; i < n; i++) tassel(b, (i + 0.5) * s, y + dip - 1, 0.8 * (o.tas ?? 1), z + 3, i % 2 ? "pink" : "orange"); }
    // marigolds under it
    for (const [d, r] of o.swags) toran(b, d, r, { z: 60, leaf: 2.1 }); for (const [x, y, n, r] of o.strands) { for (let i = 0; i < n; i++) marigold(b, x, y + i * r * 1.55, r * (0.94 + 0.12 * rnd(i, 4)), { z: 60, c: MG[["orange", "orange", "yellow", "yellow", "ivory"][i % 5]], rings: [[1, 10, 0], [0.68, 8, 0.3], [0.38, 5, 0.5]] }); tassel(b, x, y + n * r * 1.55 - 1, 1.25, 60, "pink"); }
    // the ledge and the cloth over it
    b.piece(rect(-60, foot, W + 120, H), { ...br, h: 3, r: 2, z: 44 }); const hem = foot + o.fall, fz = 50, sw = o.fold; let d = `M-20 ${foot + 4}H${W + 20}V${hem}`; for (let x = W + 20; x >= -20; x -= 6) d += `L${f1(x)} ${f1(hem + 1.6 * Math.sin((x / sw) * 6.283))}`; const fold = (u, v) => 2.6 * (0.5 + 0.5 * Math.sin((u / sw) * 6.283)) * ss(foot + 6, hem, v) + 0.6 * Math.sin(u * 0.31 + v * 0.02);
    b.piece(d + "Z", { m: "cloth", rough: 0.8, h: 3, r: 2, z: fz, c: (u, v) => mix3(P.cloth, "#2E0614", 0.35 * noise(u * 0.9, v * 0.9)), add: fold }); const c2 = o.big, my = foot + 13 + c2;
    sewOn(b, [-10, foot, W + 20, o.fall + 8], (u, v) => { const x0 = (((u - W / 2) / (c2 * 2.1)) % 1 + 1) % 1, i = Math.floor((u - W / 2) / (c2 * 2.1)), w = (v - my) / c2; if (Math.abs(w) < 1.04) return F[i & 1 ? "flower" : "bagh"]((x0 - 0.5) * 2.1, w); const e = v - (my + c2 + 2); return e > 0 && e < 2 ? ["gold", "v"] : e >= 3 && e < 12 ? F.zig(u, e - 3, 11, 8) : v < my - c2 - 1.5 && v > my - c2 - 4 ? ["gold", "v"] : null; }, { p: o.pitch2 ?? 1.3, need: fz - 3 });
    for (let x = 2; x < W; x += o.fringe ?? 9) tassel(b, x, hem + 1.6 * Math.sin((x / sw) * 6.283) - 2, 0.72, fz + 2, Math.round(x / 9) % 3 ? "gold" : "pink");
    b.piece(rect(-60, foot - 8, W + 120, 16), { ...tr, h: 7, r: 6, z: 53 }); b.piece(rect(-60, foot + 9.5, W + 120, 1.8), { ...GOLDS, h: 1.6, z: 56 });
    { const [x, y, w, h] = o.plaque; b.piece(rrect(x - 7, y - 7, w + 14, h + 14, 12), { ...wd, h: 7, r: 5, z: 58 }); b.piece(rrect(x - 3, y - 3, w + 6, h + 6, 9), { ...GOLDS, h: 3, r: 2.4, z: 63 }); b.piece(rrect(x, y, w, h, 8), { h: 2, r: 2, z: 65, mode: "over", ...lime(P), c: marble("#FBF1DE", P.mortar, 0.02, 0.2) }); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) b.ball(x - 5 + i * (w + 10), y - 5 + j * (h + 10), 2.4, { ...GOLDS, z: 65 }); }
  }
  const burn = (g, fl, u, P, stone) => { g.globalCompositeOperation = stone ? "source-atop" : "screen"; for (const [x, y, s] of fl) { glow(g, x * u, y * u, 74 * s * u, "#FF9436", P.day ? 0.22 : 0.5); glow(g, x * u, y * u, 20 * s * u, "#FFD08A", P.day ? 0.22 : 0.5); } g.globalCompositeOperation = "source-over"; };
  const blooms = (b, foot, L) => { for (const [x, dy, r, c] of L) marigold(b, x, foot + dy, r, { z: 66, c: MG[c] }); };
  for (const m of Object.keys(MOODS)) {
    const P = MOODS[m];
    J["sky-" + m] = async (d) => { const [c, g] = await place(m, 390, 844, { k: 2, hor: 634, cx: 195, cw: 214, near: 10, path: [5, 46], sun: [66, 588, 11], lamps: P.day ? undefined : [[181, 662, 0.16], [209, 662, 0.16], [173, 684, 0.24], [217, 684, 0.24], [160, 716, 0.36], [230, 716, 0.36]] }, d); burn(g, [[104, 716, 0.8], [286, 716, 0.8]], 2, P); dither(g, c.width, c.height); return c; };
    J["arch-" + m] = async (d) => { const u = 2.4, W = 390, H = 540, foot = 440, b = new Board(W, H, u, 2), fl = [];
      doorway(b, W, H, { foot, bare: [306, 350], beam: 4, val: 40, point: 32.5, dip: 10, motif: 12.5, arches: [{ x: 195, w: 330, h: 376, k: 0.42, n: 7, sx: 21, sy: 54, sr: 13 }], columns: [7, 383], colR: 10, colTop: 214, swags: [["M-4 52Q40 92 88 62", 6], ["M302 62Q350 92 394 52", 6]], strands: [[88, 60, 5, 6], [302, 60, 5, 6], [26, 74, 16, 6], [364, 74, 16, 6]], fall: 74, fold: 48.75, big: 23, plaque: [82, 468, 226, 54] }, P);
      sheaf(b, 42, foot + 2, 0.86, { z: 58 }); sheaf(b, 348, foot + 2, 0.86, { z: 58, flip: 1 }); for (const x of [104, 286]) diya(b, x, foot - 15, 0.82, 60, fl); blooms(b, foot, [[70, -5, 8, "orange"], [82, -3, 6, "yellow"], [320, -5, 8, "orange"], [308, -3, 6, "yellow"], [128, -3, 6, "ivory"], [262, -3, 6, "ivory"], [12, -4, 9, "yellow"], [378, -4, 9, "yellow"]]);
      b.grain(0.1); const [c, g] = canvas(W * u, H * u); g.drawImage(await light(b, { ...P.inside, sh: 0 }, d ? 6 : 40), 0, 0); g.save(); g.beginPath(); g.rect(0, 342 * u, W * u, H * u); g.clip(); burn(g, fl, u, P, true); g.restore(); return c; };
    J["opening-" + m] = async (d) => { const foot = 690, W = 1440, H = 820, [c, g, , u] = await place(m, W, H, { k: 1.4, hor: 592, cx: 720, cw: 222, near: 13, path: [6, 74], sun: [236, 548, 16], trees: 1.5, lamps: P.day ? undefined : [[702, 616, 0.22], [738, 616, 0.22], [692, 638, 0.32], [748, 638, 0.32], [678, 668, 0.46], [762, 668, 0.46]] }, d), b = new Board(W, H, u, 2), fl = [];
      doorway(b, W, H, { foot, bare: [0, 0], beam: 5, val: 56, point: 48, dip: 15, motif: 18, pitch: 1.5, pitch2: 1.6, tas: 1.2, arches: [{ x: 218, w: 300, h: 520, k: 0.36, n: 6, sx: 2, sy: 14, sr: 17, vines: [["M-18 -8C-34 -18 -46 -4 -62 -10", -65, -10, 0.4], ["M14 18C24 34 14 50 24 66", 25, 69, 0.4]] }, { x: 720, w: 552, h: 610, k: 0.44, n: 8, sx: 44, sy: 76, sr: 23, vines: [["M-26 -12C-46 -24 -66 -2 -92 -12", -95, -12, 0.42], ["M20 24C34 46 22 66 36 92", 37, 96, 0.4]] }, { x: 1222, w: 300, h: 520, k: 0.36, n: 6, sx: 2, sy: 14, sr: 17, vines: [["M-18 -8C-34 -18 -46 -4 -62 -10", -65, -10, 0.4], ["M14 18C24 34 14 50 24 66", 25, 69, 0.4]] }], columns: [28, 408, 1032, 1412], colR: 14, colTop: 300, swags: [["M408 72Q500 128 590 88", 8], ["M850 88Q940 128 1032 72", 8], ["M-10 72Q100 130 218 86Q330 130 408 72", 8], ["M1032 72Q1110 130 1222 86Q1340 130 1450 72", 8]], strands: [[590, 88, 6, 8], [850, 88, 6, 8], [408, 82, 24, 8], [1032, 82, 24, 8], [218, 90, 4, 8], [1222, 90, 4, 8]], fall: 96, fold: 72, big: 30, fringe: 11, plaque: [592, 716, 256, 54] }, P);
      for (const [x, s, f] of [[470, 1.35, 0], [970, 1.35, 1], [86, 1.25, 0], [1354, 1.25, 1]]) sheaf(b, x, foot + 2, s, { z: 58, flip: f }); for (const [x, s] of [[170, 1.05], [270, 1.05], [552, 1.05], [888, 1.05], [1170, 1.05], [1270, 1.05]]) diya(b, x, foot - 18 * s, s, 60, fl); for (let i = 0; i < 30; i++) { const x = 20 + i * 48.3; if (Math.abs(x - 720) > 120) marigold(b, x + rnd(i, 3) * 14, foot - 5, 6 + rnd(i, 4) * 4.5, { z: 66, c: MG[["orange", "ivory", "yellow", "orange"][i % 4]] }); }
      b.grain(0.1); g.drawImage(await light(b, { ...P.inside, sh: 0 }, d ? 6 : 36), 0, 0); burn(g, fl, u, P); dither(g, c.width, c.height, 3); return c; };
    J["closing-" + m] = async (d) => { const L = P.day ? undefined : [[164, 590, 0.28], [226, 590, 0.28], [151, 616, 0.38], [239, 616, 0.38], [132, 652, 0.54], [258, 652, 0.54], [106, 702, 0.76], [284, 702, 0.76]], [c, g] = await place(m, 390, 760, { k: 2, sharp: 1.2, hor: 560, cx: 195, cw: 440, near: 17, path: [18, 96], moon: [330, 290, 12], lamps: L }, d); dither(g, c.width, c.height); return c; };
    J["closing-wide-" + m] = async (d) => { const L = P.day ? undefined : [[952, 634, 0.42], [1040, 634, 0.42], [938, 662, 0.54], [1047, 662, 0.54], [915, 706, 0.76], [1058, 706, 0.76], [882, 768, 1.05], [1074, 768, 1.05]], [c, g] = await place(m, 1440, 820, { k: 1.4, sharp: 1.2, hor: 604, cx: 1000, ex: 960, cw: 790, near: 19, path: [32, 150], trees: 2.2, sun: [170, 536, 24], moon: [150, 110, 20], lamps: L }, d); dither(g, c.width, c.height); return c; };
    J["window-" + m] = async (d) => { const b = new Board(340, 520, 2.6, 2); K.window(b, P, { brick, lime }); b.grain(0.08); return light(b, { key: P.id === "pn" ? [1.85, 1.75, 1.62] : [2.05, 1.76, 1.4], top: [0.7, 0.7, 0.74], x: 0.6, sh: 0 }, d ? 8 : 40); };
  }
}

export const draw = [sewn, things, carved, scenes];
