/* The mehrab: a white marble arch inlaid with flowers, over a moonlit garden with a water channel and a lit garden pavilion.
   For nikah designs. node scripts/wedding-art.mjs --theme=mehrab [--only=arch-noor,fn-*] [--draft]. How it works: kit.mjs.

   Rules of this world: no living beings anywhere, no mosque (the building is a garden pavilion: flat roof, open arches),
   no Arabic writing, no sacred words. Geometry, flowers, water, glass and light.

   The same names and sizes as palace.mjs: sky, arch, opening, closing, closing-wide, window, border per mood, fn-<kind>.
   rule, letter and wear-* are this theme's own versions of the shared ones. */
const MOODS = ["noor", "gulab", "subah"], each = (n, ...r) => MOODS.map((m) => [n + "-" + m, ...r]);
const WEAR = { gharara: 300, anarkali: 280 };
export const pictures = [
  ...each("sky", 780, 0, 72), ...each("arch", 780, 0, 68), ...each("opening", 1920, 0, 62), ...each("closing", 780, 0, 70), ...each("closing-wide", 1920, 0, 58), ...each("window", 640, 860, 72), ...each("border", 512, 0, 64),
  ...["wedding", "walima", "mehendi", "mayun", "music", "henna-music", "door"].map((n) => ["fn-" + n, 720, 1000, 62]),
  ["rule", 560, 0, 80], ["letter", 460, 640, 76],
  ...Object.entries(WEAR).flatMap(([n, w]) => [["wear-" + n, w, 0, 74], ["wear-" + n + "-zari", w, 0, 70]]),
];

/* ---- the pieces of this theme, and its light ---- */
function parts() {
  const { rnd, ss, mix3, along, circle, rect, rrect, flat, Board, light } = window.S, A = window.ART, { petal, leaf, vine, blossom, curl, marble, GOLDS, BR, f1, chhatri } = A;
  /** A Mughal pointed arch: x its centre, y its foot, k how much of the height is the arch itself. */
  function pointed(x, y, w, h, k = 0.5, o = {}) {
    const a = w / 2, s = y - h * (1 - k), H = h * k, X = (q) => f1(x + a * q), Y = (q) => f1(s - H * q);
    const L = `C${X(-1)} ${Y(0.46)} ${X(-0.7)} ${Y(0.7)} ${X(-0.3)} ${Y(0.865)}C${X(-0.18)} ${Y(0.915)} ${X(-0.06)} ${Y(0.95)} ${X(0)} ${Y(1)}`, R = `C${X(0.06)} ${Y(0.95)} ${X(0.18)} ${Y(0.915)} ${X(0.3)} ${Y(0.865)}C${X(0.7)} ${Y(0.7)} ${X(1)} ${Y(0.46)} ${X(1)} ${f1(s)}`;
    return o.crown ? `M${X(-1)} ${f1(s)}${L}${R}` : `M${X(-1)} ${f1(y)}V${f1(s)}${L}${R}V${f1(y)}` + (o.open ? "" : "Z");
  }
  /** Pierced stone: eight-pointed stars and the crosses between them, inside x, y, w, h. */
  function stars(b, x, y, w, h, g, o) {
    const nx = Math.max(1, Math.round(w / g)), s = w / nx, ny = Math.ceil(h / s) + 1; let d = "";
    const y0 = y + (h - (Math.round(h / s)) * s) / 2, sq = (cx, cy, r, t) => "M" + [0, 1, 2, 3].map((i) => f1(cx + Math.cos(t + i * 1.5708) * r) + " " + f1(cy + Math.sin(t + i * 1.5708) * r)).join("L") + "Z";
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx; i++) { const cx = x + (i + 0.5) * s, cy = y0 + (j + 0.5) * s; d += sq(cx, cy, s * 0.5, 0) + sq(cx, cy, s * 0.5, 0.7854); }
    b.piece(d, { w: o.w ?? s * 0.09, h: o.h ?? s * 0.11, z: o.z, ...o.st });
  }
  /** Coloured stones laid flush in marble (parchin kari): polished, hardly raised. c: [edge, heart]. */
  const STONE = { rough: 0.3, metal: 0, m: "marble" };
  const slip = (l, w) => `M0 ${f1(-l * 0.12)}C${f1(w * 0.34)} ${f1(-l * 0.2)} ${f1(w * 0.56)} ${f1(-l * 0.62)} ${f1(w * 0.22)} ${f1(-l * 0.9)}Q${f1(w * 0.08)} ${f1(-l * 0.98)} 0 ${f1(-l * 1.04)}Q${f1(-w * 0.08)} ${f1(-l * 0.98)} ${f1(-w * 0.22)} ${f1(-l * 0.9)}C${f1(-w * 0.56)} ${f1(-l * 0.62)} ${f1(-w * 0.34)} ${f1(-l * 0.2)} 0 ${f1(-l * 0.12)}Z`;
  /** Each petal is a sliver of stone, dark at the throat, with a pale vein. */
  const shade = (c, l, w) => (u, v) => { const t = -v / l; return mix3(mix3(c[0], c[1], ss(0.2, 0.95, t) * 0.95), c[0], 0.55 * Math.exp(-((u / (w * 0.07)) ** 2)) * (1 - t)); };
  function inlaid(b, x, y, r, c, o = {}) {
    const n = o.n ?? 6, rot = o.rot ?? 0, w = (r * 5.2) / n;
    if (r > 6.5) for (let i = 0; i < n; i++) b.at(x, y, { rot: rot + ((i + 0.5) * 360) / n, z: o.z ?? 0 }, () => b.piece(slip(r * 0.98, w * 0.7), { ...STONE, h: 0.4, r: 0.6, c: shade([c[0], mix3(c[0], c[1], 0.45)], r, w) }));
    for (let i = 0; i < n; i++) b.at(x, y, { rot: rot + (i * 360) / n, z: (o.z ?? 0) + 0.25 }, () => b.piece(slip(r, w), { ...STONE, h: 0.5, r: 0.7, c: shade(c, r, w) }));
    b.piece(circle(x, y, r * 0.15), { ...GOLDS, h: 1, r: 0.8, z: (o.z ?? 0) + 0.7 });
  }
  /** A flower from the side, as on the dado of a tomb garden's pavilions: a cup of five petals on a stem. */
  function cup(b, x, y, r, rot, c, z = 0) {
    b.at(x, y, { rot, z }, () => { for (const [a, l, q] of [[-62, 0.92, 0], [62, 0.92, 0], [-32, 1.06, 0.3], [32, 1.06, 0.3], [0, 1, 0.6]]) b.at(0, 0, { rot: a, z: q }, () => b.piece(slip(r * l, r * 0.66), { ...STONE, h: 0.5, r: 0.7, c: shade(c, r * l, r * 0.66) })); b.piece(circle(0, 0, r * 0.14), { ...GOLDS, h: 1, z: 1 }); });
  }
  const VINE = { ...STONE, c: "#1E4A38", c2: "#4F8468", stem: "#C99A45", sm: "gold", w: 1.15, l: 11, lw: 4.4, gap: 7.6, h: 0.5, lift: 0, lz: 0.2 };
  const stem = (b, path, o = {}) => vine(b, path, { ...VINE, ...o });
  /** One side of the arch, filled: the corner is at 0, 0 and the flowers run to the left along the top and down the jamb. r: size. */
  function spandrel(b, x, y, sx, r, c, z) {
    b.at(x, y, { sx, z, s: r / 20 }, () => {
      const scroll = (cx, cy, q, a, t, dir, e, n, big) => { stem(b, curl(cx, cy, q, a, t, dir), { l: big ? 10 : 7, lw: big ? 4.2 : 3.2, gap: big ? 7.4 : 6, w: big ? 1.2 : 1, taper: 0.5 }); inlaid(b, cx, cy, e, c[n], { n: big ? 8 : 6, z: 0.9, rot: a * 40 }); };
      scroll(-8, 14, 25, 2.6, 1.15, 1, 13.5, 0, 1);
      stem(b, "M-29 27C-44 34 -52 6 -76 10C-94 13 -106 4 -126 2", { l: 10, off: 3 }); stem(b, "M6 36C20 46 8 58 11 76C13 90 8 98 9 108", { l: 10, off: 3 });
      scroll(-55, 24, 12, -2.2, 1.1, -1, 7.4, 1); scroll(-88, 20, 9, -1.9, 1.05, 1, 5.6, 2); scroll(-4, 62, 11, -0.4, 1.1, 1, 7, 1);
      for (const [px, py, q, k] of [[-126, 2, -88, 0], [9, 108, 178, 0], [-66, 2, -20, 2], [24, 72, 96, 2], [-40, 4, 10, 1], [24, 44, 70, 1]]) cup(b, px, py, k ? 8 : 11, q, c[k], 0.8);
      inlaid(b, -100, 1, 5, c[1], { n: 5, z: 0.8 });
    });
  }
  /** A running vine in a framed band: x, y its upper left corner. */
  function bandPanel(b, x, y, w, h, c, z) {
    b.piece(rrect(x, y, w, h, 3) + rrect(x + 2, y + 2, w - 4, h - 4, 2), { ...GOLDS, h: 1.2, r: 1, z: z - 0.2 }); const n = 2 * Math.round(w / h / 1.7), s = (w - 16) / n, m = y + h / 2; let d = `M${x + 8} ${m}`; for (let i = 0; i < n; i++) d += `Q${f1(x + 8 + s * (i + 0.5))} ${f1(m + (i % 2 ? 1 : -1) * h * 0.52)} ${f1(x + 8 + s * (i + 1))} ${m}`;
    stem(b, d, { taper: 0, z, l: h * 0.24, lw: h * 0.1, gap: h * 0.16, w: 1.2 }); for (let i = 0; i < n; i++) { const q = i % 2 ? 1 : -1, cx = x + 8 + s * (i + 0.5); inlaid(b, cx, m + q * h * 0.2, h * (i % 4 === 1 ? 0.27 : 0.23), c[[0, 1, 0, 2][i % 4]], { z: z + 0.8, n: i % 4 === 0 ? 8 : 6, rot: i * 17 }); if (i) inlaid(b, x + 8 + s * i, m, h * 0.085, c[(i + 1) % 3], { z: z + 0.7, n: 5 }); }
  }
  /** A flowering plant in an upright panel, growing from its foot at 0, 0; h tall. */
  function plantPanel(b, x, y, h, w, c, z) {
    b.at(x, y, { z }, () => { const n = Math.round(h / 46), p = h / n; let d = "M0 0"; for (let i = 0; i < n; i++) d += `C${(i % 2 ? -1 : 1) * w * 0.5} ${f1(-p * (i + 0.3))} ${(i % 2 ? -1 : 1) * w * 0.5} ${f1(-p * (i + 0.7))} 0 ${f1(-p * (i + 1))}`; stem(b, d, { taper: 0.1, l: 10, lw: 4.8 });
      for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; inlaid(b, s * w * 0.36, -p * (i + 0.5), w * 0.27, c[i % 3], { z: 0.8, rot: i * 14 }); stem(b, `M0 ${f1(-p * (i + 0.12))}C${-s * w * 0.2} ${f1(-p * (i + 0.2))} ${-s * w * 0.32} ${f1(-p * (i + 0.3))} ${-s * w * 0.32} ${f1(-p * (i + 0.44))}`, { l: 7, lw: 3.4, gap: 7, w: 1.1 }); cup(b, -s * w * 0.32, -p * (i + 0.42), w * 0.2, 0, c[(i + 1) % 3], 0.8); }
      cup(b, 0, -h, w * 0.3, 0, c[0], 0.8); });
  }
  /** A lantern of brass and glass (fanoos), 100 tall, standing on y; hang: length of the chain above it. */
  function fanoos(b, x, y, s, z, o = {}) {
    const e = o.lamp ?? 1, g = o.c ?? "#FFA83E", R = (v) => { const t = (-15 - v) / 55; return 11 + 11 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.1 + t * 0.86))), 0.85); }, on = (u, v) => Math.sqrt(Math.max(0, R(v) ** 2 - u * u)), G = { ...BR, rough: 0.28 };
    b.at(x, y, { s, z }, () => {
      b.lathe(-5, 0, (v) => 17 - (v > -2 ? 0 : 1.4), G); b.lathe(-11, -5, (v) => 9 + 6 * Math.pow((v + 11) / 6, 2), G); b.lathe(-17, -11, (v) => 14.5 - Math.abs(v + 14) * 0.7, G);
      b.lathe(-70, -15, R, { m: [0, 0.1, 0.6], c: (th, v, cs) => mix3("#E0651A", "#FFC65E", cs * cs * (0.35 + 0.75 * Math.exp(-(((v + 38) / 17) ** 2)))), glow: (th, v) => e * (0.26 + 0.9 * Math.exp(-(((v + 38) / 15) ** 2))) * (0.3 + 0.7 * Math.cos(th) ** 2) });
      // the brass net over the glass
      for (const q of [-1.25, -0.8, -0.27, 0.27, 0.8, 1.25]) { let d = ""; for (let i = 0; i <= 16; i++) { const v = -15 - (i / 16) * 55; d += (i ? "L" : "M") + f1(R(v) * Math.sin(q)) + " " + f1(v); } b.piece(d, { ...G, w: 1.5, h: 1.4, add: on }); }
      for (const v of [-26, -58]) b.piece(`M${-R(v) + 0.6} ${v}H${R(v) - 0.6}`, { ...G, w: 1.7, h: 1.5, add: (u) => on(u, v) });
      for (const q of [-0.53, 0, 0.53, 1.02, -1.02]) { const v = -42, cx = R(v) * Math.sin(q), rx = 5.4 * Math.cos(q); let d = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, r = i % 2 ? 0.52 : 1; d += (i ? "L" : "M") + f1(cx + Math.sin(a) * rx * r) + " " + f1(v - Math.cos(a) * 7.5 * r); } b.piece(d + "Z", { ...G, w: 1, h: 1, add: on }); }
      // its cap
      b.lathe(-75, -69, (v) => 13 + (v + 75) * 0.35, G); b.lathe(-91, -74, (v) => 12.5 * Math.pow(Math.max(0, 1 - Math.pow((-74 - v) / 17.5, 1.7)), 0.7), { ...G, add: (th) => 0.7 * Math.cos(th * 9) }); b.ball(0, -92, 2.6, G); b.piece(circle(0, -98, 4), { ...G, w: 1.7, h: 1.6, z: 1 });
      if (o.hang) for (let i = 0; i * 4.4 < o.hang / s; i++) b.piece(circle(0, -104 - i * 4.4, i % 2 ? 1.1 : 2, 2.5), { ...G, w: 1.1, h: 1.1, z: 1 });
    });
    o.fires?.push([x, y - 40 * s, s]);
  }
  /** An open rose, cut from cool stone or fresh: c = [fold, petal, edge]. */
  const RC = { rose: ["#7E1230", "#CF4266", "#F3A3AE"], blush: ["#C46A72", "#F3BFB8", "#FFF0E8"], ivory: ["#C9A878", "#F6E6CC", "#FFFDF4"], red: ["#4E0714", "#A3182F", "#DC5560"] };
  function rose(b, x, y, r, z, c = RC.rose, sd = 0) {
    b.at(x, y, { z, rot: sd * 47 }, () => { b.piece(circle(0, 0, r * 0.62), { h: r * 0.4, m: "petal", c: c[0] });
      [[1, 5, 0], [0.84, 5, 0.17], [0.66, 5, 0.33], [0.49, 4, 0.47], [0.33, 3, 0.58]].forEach(([q, n, h], k) => { for (let i = 0; i < n; i++) { const l = r * q * (0.95 + 0.1 * rnd(i, k + sd)), w = l * (n === 5 ? 1.02 : 1.24);
        b.at(0, 0, { rot: (i * 360) / n + k * 33 + 10 * rnd(i, k * 5 + sd), z: h * r }, () => b.piece(`M0 0C${w * 0.56} ${-l * 0.08} ${w * 0.7} ${-l * 0.82} ${w * 0.3} ${-l * 0.98}Q0 ${-l * 1.08} ${-w * 0.3} ${-l * 0.98}C${-w * 0.7} ${-l * 0.82} ${-w * 0.56} ${-l * 0.08} 0 0Z`, { m: "petal", h: r * 0.07, r: r * 0.08, c: (u, v) => { const t = -v / l; return t < 0.74 ? mix3(c[0], c[1], ss(0.2, 0.74, t)) : mix3(c[1], c[2], ss(0.74, 1.02, t)); }, add: (u, v) => r * (0.32 * ss(0.15, 0.86, -v / l) - 0.13 * ss(0.86, 1.06, -v / l) + 0.05 * Math.pow((2 * u) / w, 2)) })); } });
    });
  }
  /** Jasmine: small white stars and buds. */
  const jasmine = (b, x, y, r, z, sd = 0) => blossom(b, x, y, r, { z, n: 5, wide: 0.62, rot: sd * 31, c: ["#D9DDB4", "#FFFDF3"] });
  /** A small heap of roses and jasmine on a ledge at y; w wide. */
  function posy(b, x, y, w, z, cs = ["rose", "blush"], sd = 1) {
    for (let i = 0; i < 7; i++) leaf(b, x + (i - 3) * w * 0.13, y - w * 0.12, -100 + i * 33, w * 0.32, w * 0.13, { z: z - 1, lift: 2, c: "#24482F", c2: "#6E9360" });
    rose(b, x - w * 0.17, y - w * 0.16, w * 0.21, z + 2, RC[cs[0]], sd); rose(b, x + w * 0.2, y - w * 0.13, w * 0.17, z + 1, RC[cs[1]], sd + 1);
    for (const [dx, dy, r] of [[-0.42, -0.07, 0.085], [0.02, -0.33, 0.085], [0.42, -0.06, 0.08], [0.03, -0.05, 0.08], [0.36, -0.24, 0.07]]) jasmine(b, x + dx * w, y + dy * w, w * r, z + 5, dx * 9);
  }
  /** A cut glass bottle of attar with a gold stopper, 46 tall. */
  function attar(b, x, y, s, z, c = "#D9853A") {
    b.at(x, y, { s, z }, () => { b.lathe(-26, 0, (v) => { const t = -v / 26; return 13 * Math.pow(Math.sin(Math.PI * (0.16 + t * 0.72)), 0.7); }, { m: [0, 0.05, 0.9], c, emit: 0.14, add: (th) => 1 * Math.abs(Math.cos(th * 5)) }); b.lathe(-1.6, 0.6, () => 8, GOLDS); b.lathe(-31, -25, () => 4.4, { m: [0, 0.06, 0.8], c }); b.lathe(-33, -30, () => 6, GOLDS); b.lathe(-44, -33, (v) => 5 * Math.pow(Math.sin(Math.PI * Math.min(1, (-32 - v) / 13)), 0.6), GOLDS); b.ball(0, -45, 1.6, GOLDS); });
  }

  /** The marble front guests look through: pointed arches inlaid with flowers, a cornice of little niches, a ledge of
      pierced stone. foot: top of the ledge. arches: [{ x, w, h, k, r (size of the inlay), sx, sy (its corner, from the arch's) }].
      Between o.quiet[0] and [1] nothing may change with height: the page stretches the picture there. */
  function front(b, W, H, o) {
    const c = marble(o.stone, o.vein, 0.018, 0.24), t = marble(o.trim, o.vein, 0.018, 0.18), st = { m: "marble", rough: 0.36, c }, tr = { m: "marble", rough: 0.32, c: t }, { foot, arches } = o, all = rect(-60, -60, W + 120, H + 120);
    const cut = (d) => arches.map((a) => pointed(a.x, foot + 60, a.w + d * 2, a.h + 60 + d * 1.25, (a.h * a.k) / (a.h + 60))).join(""), line = (a, d) => pointed(a.x, foot + 40, a.w + d * 2, a.h + 40 + d * 1.25, (a.h * a.k) / (a.h + 40), { open: 1 });
    b.piece(all + cut(19), { ...st, h: 4, r: 3, z: 34 }); b.piece(all + cut(9), { ...tr, h: 5, r: 5, z: 21 }); b.piece(all + cut(0), { ...st, h: 5, r: 4, z: 6 });
    for (const a of arches) { b.piece(line(a, 14.5), { ...GOLDS, w: 2.4, h: 2.2, z: 25.4 }); b.piece(line(a, 22.5), { ...GOLDS, w: 1.4, h: 1, z: 37.6 });
      // a fringe of buds along the arch
      const y1 = foot - a.h * (1 - a.k), p = along(pointed(a.x, y1, a.w + 1, a.h * a.k + 0.6, 1, { crown: 1 }), a.bud ?? 11.4, 6); p.forEach((q) => { const lean = Math.abs(Math.sin(q.a)); if (Math.abs(q.x - a.x) < 5 || lean > 0.985) return; b.at(q.x, q.y, { s: 1.06 - 0.5 * Math.max(0, lean - 0.5), rot: (q.a * 180) / Math.PI + 180, z: 9 }, () => { b.piece(petal(9.4, 7.4), { ...tr, h: 3, r: 2.4 }); b.piece(circle(0, -10, 1.5), { ...GOLDS, h: 2, z: 0.6 }); }); }); }
    for (const a of arches) for (const s of [-1, 1]) spandrel(b, a.x + s * (a.w / 2 + (a.sx ?? 0)), foot - a.h + (a.sy ?? 10), s, a.r ?? 20, o.gems, 38);
    for (const [x, y0, y1, w] of o.panels ?? []) { b.piece(rrect(x - w / 2, y0, w, y1 - y0, 3) + rrect(x - w / 2 + 2, y0 + 2, w - 4, y1 - y0 - 4, 2), { ...GOLDS, h: 1.2, r: 1, z: 37.8 }); plantPanel(b, x, y1 - 12, y1 - y0 - 30, w - 8, o.gems, 38); }
    for (const q of o.bands ?? []) bandPanel(b, ...q, o.gems, 38);
    for (const [x, y, w] of o.frames ?? []) b.piece(`M${x} ${foot + 20}V${y}H${x + w}V${foot + 20}`, { ...GOLDS, w: 1.8, h: 1.4, z: 37.4 });
    // slim columns
    for (const x of o.columns ?? []) b.at(x, 0, { z: 31 }, () => { const y0 = o.colTop, y1 = foot + 4, r = o.colR ?? 9; b.lathe(y0, y1, (v) => { const q = v - y0, e = y1 - v; return r * (q < 6 ? 1.6 : q < 24 ? 1.05 + 0.5 * Math.pow(1 - (q - 6) / 18, 1.5) : e < 8 ? 1.6 : e < 26 ? 1.04 + 0.5 * Math.sin(((26 - e) / 18) * 3.14) : 0.9); }, { ...tr, flat: 0.95, add: (th, v) => (v - y0 > 26 && y1 - v > 28 ? 1.1 * Math.abs(Math.cos(th * 4)) : 0) }); for (const v of [y0 + 26, y1 - 28]) b.lathe(v - 1.8, v + 1.8, () => r * 1.1, GOLDS); });
    // the cornice: two rows of little hanging niches
    b.at(0, o.cornice ?? 0, () => { b.piece(rect(-60, -80, W + 120, 94), { ...tr, h: 6, r: 5, z: 60 }); b.piece(rect(-60, 13.4, W + 120, 3.2), { ...GOLDS, h: 2.4, r: 1.6, z: 60 });
      const n = Math.round(W / (o.cell ?? 26)), s = W / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * s; b.piece(pointed(x, 11, s * 0.74, 24, 0.55), { ...st, mode: "cut", h: 2.4, r: 1.4 }); b.piece(pointed(x, 11, s * 0.74, 24, 0.55), { ...GOLDS, w: 1, h: 1, z: 65.4 }); cup(b, x, 4, 7, 0, o.gems[i % 3], 63); }
      for (let i = -1; i <= n; i++) { const a = s * 0.5, hh = 13; b.at((i + 1) * s, 15, { z: 50 }, () => { b.piece(`M${-a} 0H${a}C${a * 0.9} ${hh * 0.55} ${a * 0.3} ${hh * 0.5} 0 ${hh}C${-a * 0.3} ${hh * 0.5} ${-a * 0.9} ${hh * 0.55} ${-a} 0Z`, { ...tr, h: 4, r: 3 }); b.ball(0, hh + 1, 1.7, { ...GOLDS }); }); } });
    // the ledge
    b.piece(rect(-60, foot, W + 120, H), { ...st, h: 4, r: 3, z: 44 });
    for (const [x, w] of o.jali) { const y = foot + o.drop, h = o.high; b.piece(rrect(x - w / 2, y, w, h, 3), { h: 10, r: 1, p: "flat", mode: "cut", ...st, c: o.deep }); stars(b, x - w / 2, y, w, h, o.star ?? 21, { z: 39, st: tr, w: o.net ?? 2, h: 3 }); b.piece(rrect(x - w / 2 - 4, y - 4, w + 8, h + 8, 4) + rrect(x - w / 2 + 1, y + 1, w - 2, h - 2, 3), { ...tr, h: 4, r: 2.6, z: 45 }); b.piece(rrect(x - w / 2 - 6.4, y - 6.4, w + 12.8, h + 12.8, 5) + rrect(x - w / 2 - 5, y - 5, w + 10, h + 10, 4), { ...GOLDS, h: 1, r: 0.7, z: 47.6 }); }
    b.piece(rect(-60, foot - 8, W + 120, 17), { ...tr, h: 7, r: 6, z: 54 }); b.piece(rect(-60, foot + 11, W + 120, 1.8), { ...GOLDS, h: 1.4, r: 0.9, z: 48 }); b.piece(rect(-60, foot + o.drop + o.high + 11, W + 120, 30), { ...tr, h: 6, r: 5, z: 50 });
    if (o.plaque) { const [x, y, w, h] = o.plaque; b.piece(rrect(x - 4, y - 4, w + 8, h + 8, 14), { ...GOLDS, h: 5, r: 4, z: 52 }); b.piece(rrect(x, y, w, h, 11), { h: 3, r: 3, z: 57, mode: "over", m: "marble", c: marble(o.tablet, o.vein, 0.02, 0.3) }); }
  }

  /** The garden pavilion (baradari), lit from inside: 1200 x 640, standing on y = 640. A flat roof with a curved bangla roof on
      its upper room and an open kiosk on each corner. */
  function pavilion(b, o) {
    const st = { m: "stone", rough: 0.55, c: marble(o.stone, o.dark, 0.008, 0.45) }, tr = { m: "stone", rough: 0.5, c: marble(o.trim, o.stone, 0.01, 0.4) }, both = { m: "stone", c: st.c, trim: tr.c, dark: "#FF9A38", lamp: o.lamp * 0.55 }, F = 640, FIRE = [0, 0.9, 0];
    const bay = (x, y, w, h, z, e = 1) => {
      b.piece(rect(x - w * 0.62, y - h * 1.13, w * 1.24, h * 1.13), { ...tr, h: 4, r: 3, z: z + 4 }); b.piece(rect(x - w * 0.56, y - h * 1.09, w * 1.12, h * 1.09) + pointed(x, y + 2, w * 1.02, h * 1.02), { ...st, h: 3, r: 2, z: z + 8 });
      b.piece(pointed(x, y, w, h), { mode: "over", h: 0.1, z: z - 3, m: FIRE, c: "#FF9233", glow: (u, v) => 0.6 * o.lamp * e * (0.42 + 0.85 * ss(y - h, y - h * 0.1, v)) * (1.12 - Math.abs(u - x) / w) });
      b.piece(pointed(x, y, w * 0.46, h * 0.66), { mode: "over", h: 0.1, z: z - 2, m: FIRE, c: "#FFC271", emit: o.lamp * e * 0.95 }); b.piece(pointed(x, y, w * 0.56, h * 0.74, 0.5, { open: 1 }), { ...tr, w: w * 0.045, h: 3, z: z - 2 });
      b.piece(`M${x} ${y - h}V${y - h * 0.84}`, { ...GOLDS, w: 1.6, h: 1, z: z + 2 }); b.ball(x, y - h * 0.8, w * 0.06, { m: FIRE, c: "#FFE3A0", emit: o.lamp * 1.7, z: z + 2 });
      b.piece(rect(x - w * 0.5, y - h * 0.15, w, h * 0.15), { ...st, mode: "over", h: 2, z: z - 1, c: "#FF8E2C", m: FIRE, emit: o.lamp * 0.22 }); stars(b, x - w * 0.5, y - h * 0.15, w, h * 0.15, h * 0.15, { z, st: tr, w: 2.2, h: 2.4 }); b.piece(rect(x - w * 0.52, y - h * 0.165, w * 1.04, 4), { ...tr, h: 3, r: 2, z: z + 1 });
    };
    const eave = (x, y, w, z, d) => { b.piece(`M${x} ${y}H${x + w}L${x + w + d * 0.9} ${y + d}H${x - d * 0.9}Z`, { ...tr, h: 3, r: 2, z: z + 6, add: (u, v) => (v - y) * 1.1 }); const n = Math.round(w / 26); for (let i = 0; i < n; i++) b.piece(rect(x + (i + 0.36) * (w / n), y + d, 7, 11), { ...st, h: 7, r: 3, z: z + 2 }); };
    const rail = (x, y, w, h, z) => { b.piece(rect(x, y - h, w, h), { ...st, h: 2, r: 1, z }); const n = Math.round(w / (h * 1.9)), s = w / n; for (let i = 0; i < n; i++) { b.piece(rect(x + i * s + 5, y - h + 7, s - 10, h - 13), { ...st, mode: "cut", h: 4, r: 1, p: "flat", c: o.dark }); stars(b, x + i * s + 5, y - h + 7, s - 10, h - 13, h - 13, { z: z - 1, st: tr, w: 2, h: 2.4 }); } b.piece(rect(x - 3, y - h - 3, w + 6, 8), { ...tr, h: 5, r: 3, z: z + 1 }); for (let i = 0; i <= n; i++) { b.piece(rect(x + i * s - 4, y - h - 6, 8, h + 6), { ...tr, h: 5, r: 3, z: z + 1 }); b.ball(x + i * s, y - h - 8, 4.4, { ...tr, z: z + 1 }); } };
    // the terrace it stands on
    b.piece(rect(30, F - 62, 1140, 70), { ...st, h: 5, r: 3, z: 70 }); b.piece(rect(22, F - 66, 1156, 10), { ...tr, h: 6, r: 4, z: 74 }); for (let i = 0; i < 26; i++) { const x = 58 + i * 43.4; if (Math.abs(x - 600) < 132) continue; b.piece(pointed(x, F - 4, 27, 40), { mode: "cut", h: 4, r: 2, ...st }); }
    for (const s of [0, 1]) rail(s ? 742 : 34, F - 62, 424, 36, 76);
    for (let i = 0; i < 6; i++) b.piece(rect(600 - 92 - i * 15, F - 62 + i * 10.4, 184 + i * 30, 11), { ...tr, h: 3, r: 2, z: 80 + i * 8 });
    // the hall of five arches
    const y0 = 316; b.piece(rect(196, y0, 808, F - 62 - y0), { ...st, h: 3, r: 2, z: 20 }); b.piece(rect(446, y0 - 14, 308, F - 48 - y0), { ...st, h: 4, r: 3, z: 34 }); b.piece(rect(446, y0 - 14, 308, 6), { ...tr, h: 4, r: 3, z: 37 });
    bay(600, F - 62, 168, 206, 38, 1.05); for (const s of [-1, 1]) { bay(600 + s * 219, F - 62, 104, 178, 24); bay(600 + s * 341, F - 62, 88, 178, 24, 0.86); }
    for (const s of [-1, 1]) for (const d of [158, 280, 398]) b.at(600 + s * d, 0, () => b.lathe(y0 + 20, F - 62, (v) => 8 * (v < y0 + 34 || v > F - 78 ? 1.5 : 1), { ...tr, z: d < 200 ? 40 : 26 }));
    for (const s of [-1, 1]) for (const [x, y] of [[508, 372], [692, 372]]) if ((x < 600) === s < 0) inlaid(b, x, y, 11, o.gem, { n: 8, z: 50 });
    eave(180, y0, 840, 28, 26); rail(204, y0 - 4, 792, 34, 26); eave(438, y0 - 34, 324, 44, 18);
    // the upper room and its curved roof
    b.piece(rect(470, 170, 260, 122), { ...st, h: 3, r: 2, z: 20 }); bay(600, y0 - 40, 70, 90, 24, 1); for (const s of [-1, 1]) bay(600 + s * 84, y0 - 40, 50, 84, 24, 0.9);
    b.piece("M428 190C462 180 500 112 600 104C700 112 738 180 772 190C742 192 700 158 600 154C500 158 458 192 428 190Z", { ...tr, h: 8, r: 8, z: 54 }); b.piece("M448 186C480 172 516 72 600 66C684 72 720 172 752 186C716 176 684 150 600 146C516 150 484 176 448 186Z", { ...st, h: 16, r: 26, z: 40, add: (u, v) => 1.1 * Math.cos((u - 600) * 0.2) }); b.piece("M430 189C462 180 500 156 600 152C700 156 738 180 770 189", { ...GOLDS, w: 3, h: 2.4, z: 62 });
    for (const [x, y, s] of [[552, 84, 0.8], [600, 72, 1.1], [648, 84, 0.8]]) b.at(x, y, { s, z: 46 }, () => { b.lathe(-6, 6, () => 7, GOLDS); b.ball(0, -10, 6.4, GOLDS); b.ball(0, -21, 4, GOLDS); b.lathe(-44, -22, (v) => 2.4 * ((v + 44) / 22), GOLDS); });
    for (const s of [-1, 1]) { chhatri(b, 600 + s * 356, y0 - 36, 92, { ...both, z: 26 }); chhatri(b, 600 + s * 214, y0 - 36, 58, { ...both, z: 22 }); }
    b.grain(0.14, 1.4);
  }
  /* The light. noor: a moonlit night. gulab: the last rose light. subah: early morning. The keys are those of PLACE.MOODS. */
  const G = (rose, blue, amber) => [rose, blue, amber];
  const MOODS = {
    noor: { id: "mn", sky: ["#040D16", "#08222F", "#12454F", "#3F7A7A", "#A9CDBB"], water: ["#33696C", "#0C2E38", "#04131B"], hill: ["#1B4A50", "#103640"], lawn: ["#3F7768", "#1C5244", "#0C2F2A", "#051B1A"], blade: ["#6FB08C", "#2B6E55", "#0E3A33"], tree: ["#041A1C", "#0E3F3A", "#3E8069"], kerb: ["#CFE0D6", "#8FB0AB"],
      stone: { stone: "#C9D6D3", dark: "#8AA3A4", trim: "#EDF3EE", lamp: 1, gem: ["#8E1F3A", "#E8A0A0"] }, night: { L: [-0.7, -0.5, 0.42], key: [0.66, 0.84, 0.96], top: [0.1, 0.2, 0.28], bot: [0.24, 0.18, 0.14], front: [0.06, 0.1, 0.13], glow: 3.4, rim: 0.4, x: 0.76 },
      arch: { stone: "#E3E3D8", trim: "#F6F3E8", vein: "#96A79C", deep: "#0E3A38", tablet: "#FBF7EC" }, gems: G(["#5C1A1C", "#A8554A"], ["#143C44", "#4C8086"], ["#74542A", "#BC9A62"]), inside: { L: [-0.5, -0.62, 0.62], key: [1.02, 1.02, 0.98], top: [0.26, 0.36, 0.42], bot: [0.62, 0.42, 0.25], front: [0.17, 0.2, 0.21], glow: 3, rim: 0.4, x: 0.72 },
      room: { paper: "#F3F4EE", shade: "#D5DDD6", vein: "#8FA8A0" }, moon: "#FFF6DA" },
    gulab: { id: "mg", sky: ["#1C0A2A", "#4A1646", "#96345F", "#DB7A74", "#FCCB9C"], water: ["#C86A74", "#5E2350", "#200C2A"], hill: ["#8E3E62", "#5E2A50"], lawn: ["#9A6A62", "#5A4A44", "#33353A", "#1D1C2A"], blade: ["#B58A66", "#5C6A4A", "#2C3A38"], tree: ["#1E1428", "#3A3440", "#7E6A56"], kerb: ["#FBDCCB", "#C9909A"],
      stone: { stone: "#ECC5BA", dark: "#B87F88", trim: "#FCE9DC", lamp: 1, gem: ["#A3183F", "#F6B0A8"] }, night: { L: [-0.75, -0.35, 0.45], key: [1.4, 0.86, 0.72], top: [0.32, 0.17, 0.34], bot: [0.46, 0.24, 0.24], front: [0.16, 0.09, 0.15], glow: 3.4, rim: 0.5, x: 0.72 },
      arch: { stone: "#F0D6CC", trim: "#FDEEE4", vein: "#C08A90", deep: "#6A1F48", tablet: "#FFF5EC" }, gems: G(["#5E1230", "#AC4E64"], ["#3A2650", "#7A6494"], ["#7A5226", "#C09A62"]), inside: { L: [-0.5, -0.62, 0.62], key: [1.4, 1.04, 0.92], top: [0.44, 0.28, 0.42], bot: [0.66, 0.38, 0.32], front: [0.28, 0.18, 0.24], glow: 3, rim: 0.5, x: 0.68 },
      room: { paper: "#FCF1EC", shade: "#F0D6CC", vein: "#C9929A" }, moon: "#FFF1D6" },
    subah: { id: "ms", day: 1, sky: ["#C4DDDA", "#DDE9DE", "#F3EDD8", "#FBDDB4", "#FDEBCB"], water: ["#CFE0D2", "#8FBDB4", "#4F8F8A"], hill: ["#B5CDBD", "#96B8A8"], lawn: ["#C5D6A4", "#8FB57C", "#5E9462", "#3F7650"], blade: ["#D9E6A8", "#7FAE6A", "#3E7A50"], tree: ["#255441", "#4B8563", "#A6C98A"], kerb: ["#FFFDF6", "#DCD2BC"],
      stone: { stone: "#F6EEDF", dark: "#D9C9AE", trim: "#FFFDF6", lamp: 0.3, gem: ["#A3183F", "#F2A79E"] }, night: { L: [-0.75, -0.42, 0.5], key: [2.0, 1.72, 1.36], top: [0.5, 0.52, 0.56], bot: [0.56, 0.46, 0.36], front: [0.3, 0.28, 0.27], glow: 2.2, rim: 0.4, x: 0.62 },
      arch: { stone: "#F3EDE0", trim: "#FFFCF4", vein: "#C9B99A", deep: "#5E8F80", tablet: "#FFFDF6" }, gems: G(["#6A1C20", "#B45C50"], ["#174A48", "#54908A"], ["#7E5C2C", "#C4A266"]), inside: { L: [-0.5, -0.62, 0.62], key: [1.7, 1.52, 1.26], top: [0.56, 0.58, 0.6], bot: [0.62, 0.52, 0.42], front: [0.4, 0.37, 0.35], glow: 2.4, rim: 0.4, x: 0.6 },
      room: { paper: "#FBF7EC", shade: "#EFE4CF", vein: "#C9B08A" }, moon: "#FFFDF2" },
  };
  void flat; void Board; void light;
  window.MEHRAB = { MOODS, pointed, stars, inlaid, cup, stem, spandrel, plantPanel, fanoos, rose, RC, jasmine, posy, attar, front, pavilion };
}

/* ---- carved and lit: the garden, the opening, the closing, the window, the small things ---- */
function carved() {
  const { Board, light, rnd, rect, rrect, circle } = window.S, A = window.ART, P2 = window.PAINT, M = window.MEHRAB, { marble, GOLDS } = A, { pointed, stars, inlaid, stem, spandrel, fanoos, rose, RC, jasmine, posy, attar, front, pavilion, MOODS } = M, { glow, evening, dither } = window.PLACE;
  const J = (window.MEHRAB_JOBS = {}), memo = {};
  const hall = (m, k, d) => (memo[m + k] ??= (async () => { const b = new Board(1200, 640, k, 2); pavilion(b, MOODS[m].stone); return light(b, { ...MOODS[m].night, sh: 0 }, d ? 6 : 30); })());
  const lampOf = (m, d) => (memo["l" + m] ??= (async () => { const b = new Board(60, 112, 3, 2); fanoos(b, 30, 108, 1, 4, { lamp: MOODS[m].day ? 0.5 : 1 }); return light(b, { ...MOODS[m].night, x: 0.9, sh: 0 }, d ? 6 : 24); })());
  const burn = (g, fl, u, day, stone) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = stone ? "source-atop" : "screen"; for (const [x, y, s] of fl) { glow(g, x * u, y * u, 92 * s * u, "#FF9A3C", day ? 0.16 : 0.5); glow(g, x * u, y * u, 34 * s * u, "#FFCF86", day ? 0.12 : 0.36); } g.restore(); };
  /** The garden, seen down its water channel. o: k pixels per unit, hor, cx, cw the pavilion, far and near: half the width of the
      channel at the pavilion and at the foot of the picture, trees [x, y, height], lights: how many lanterns a side, moon [x, y, r]. */
  const garden = (window.GARDEN = async (m, W, H, o, d) => {
    const P = MOODS[m], u = o.k, { cypress, star, brush, blade, seed, rr, pick, css, mix, lin, poly, clipTo, leaf } = P2, hor = o.hor, cx = o.cx, D = H - hor;
    const [c, g] = evening(W * u, H * u, hor * u, P, { u, castle: await hall(m, d ? 0.8 : o.sharp ?? 1, d), cx: cx * u, cw: o.cw * u, at: o.at, hills: o.hills ?? 0.9 });
    g.S = u; g.lineCap = g.lineJoin = "round"; g.setTransform(u, 0, 0, u, 0, 0); seed(o.sd ?? 7);
    // t: 0 at the pavilion, 1 at the foot; a road narrows with distance like this
    const yy = (t) => hor + D * t, hw = (t) => o.far + (o.near - o.far) * t, quad = (s, a, b2, t0, t1) => [[cx + s * hw(t0) * a, yy(t0)], [cx + s * hw(t0) * b2, yy(t0)], [cx + s * hw(t1) * b2, yy(t1)], [cx + s * hw(t1) * a, yy(t1)]];
    const fill = (p, f) => { poly(g, p); g.closePath(); g.fillStyle = f; g.fill(); };
    if (o.moon) { const [x, y, r] = o.moon; g.save(); g.globalCompositeOperation = "screen"; glow(g, x, y, r * 8, P.day ? "#FFFFFF" : "#CFE6DA", P.day ? 0.3 : 0.45); glow(g, x, y, r * 2.6, P.moon, 0.4); g.globalCompositeOperation = "source-over"; const q = document.createElement("canvas"), n = Math.ceil(r * u * 2 + 4); q.width = q.height = n; const h = q.getContext("2d"), R = r * u; h.fillStyle = P.moon; h.beginPath(); h.arc(n / 2, n / 2, R, 0, 7); h.fill(); h.globalCompositeOperation = "destination-out"; h.beginPath(); h.arc(n / 2 + R * 0.46, n / 2 - R * 0.24, R * 0.84, 0, 7); h.fill(); g.drawImage(q, x - n / 2 / u, y - n / 2 / u, n / u, n / u); g.restore(); }
    // the trees behind the garden wall, left and right of the pavilion
    for (let i = 0; i < W * 5; i++) { const x = rr(-10, W + 10), q = Math.abs(x - cx) / (o.cw * 0.5); if (q < 0.93) continue; const top = (13 + 17 * Math.abs(Math.sin(x * 0.045 + 1)) + 9 * rnd(Math.round(x / 7), 5)) * (o.wood ?? 1) * Math.min(1, (q - 0.9) * 5), k = rr(0, 1), y = hor - k * top, s = rr(1, 2.6) * (o.wood ?? 1); g.fillStyle = css(mix(mix(P.tree[0], P.tree[1], Math.min(1, k * 0.8 + rr(-0.1, 0.35))), P.sky[3], P.day ? 0.42 : 0.24), 0.92); g.beginPath(); g.ellipse(x, y, s, s * 0.6, rr(-1, 1), 0, 7); g.fill(); }
    // lawns
    for (const s of [-1, 1]) { const out = s < 0 ? -20 : W + 20, L = [[cx + s * hw(0) * 1.14, hor - 1], [out, hor - 1], [out, H + 4], [cx + s * hw(1) * 1.14, H + 4]];
      fill(L, lin(g, 0, hor, 0, H, P.lawn)); clipTo(g, () => { poly(g, L); g.closePath(); }, () => {
        for (let i = 0; i < (W * D) / 26; i++) { const t = Math.pow(rr(0, 1), 1.4), x = rr(0, W), y = yy(t), l = (0.8 + 7.5 * t) * (o.grass ?? 1); brush(g, [[x, y], [x + rr(-0.25, 0.25) * l, y - l]], 0.35 + t * 0.8, 0.2, pick(P.blade), 0.32); }
        // a cross path of marble: the garden is in four
        for (const [t, e] of o.cross ?? [[0.26, 0.075]]) { const y = yy(t), h = D * e; g.fillStyle = lin(g, 0, y, 0, y + h, [P.kerb[0], P.kerb[1]]); g.globalAlpha = P.day ? 0.9 : 0.72; g.fillRect(-10, y, W + 20, h); g.globalAlpha = 1; g.fillStyle = css(P.lawn[3], 0.5); g.fillRect(-10, y + h, W + 20, h * 0.35); } }); }
    // the marble edge of the water, and the shadow under it
    for (const s of [-1, 1]) { fill(quad(s, 0.9, 1, 0, 1), css(P.water[2], 0.42)); fill(quad(s, 0.98, 1.17, 0, 1), lin(g, 0, hor, 0, H, P.day ? [P.kerb[0], P.kerb[0], P.kerb[1]] : [P.kerb[0], P.kerb[1], mix(P.kerb[1], P.lawn[3], 0.5)])); const e = [0, 1].map((t) => [cx + s * hw(t) * 0.985, yy(t)]); brush(g, e, 0.3, 1.6, "#FFFFFF", P.day ? 0.9 : 0.5); }
    // flower beds along it: roses and jasmine
    const beds = []; for (const s of [-1, 1]) for (let i = 0; i < (o.beds ?? 90); i++) beds.push([s, Math.pow(rnd(i, s + 3), 1.25), rnd(i, s + 6), i]); beds.sort((a, b) => a[1] - b[1]);
    for (const [s, t, q, i] of beds) { if ((o.cross ?? [[0.26, 0.075]]).some(([ct, e]) => t > ct - 0.01 && t < ct + e + 0.01)) continue; const x = cx + s * hw(t) * (1.24 + 0.2 * q) , y = yy(t), z = (0.8 + 5.2 * t) * (o.bloom ?? 1); for (let k = 0; k < 3; k++) { g.fillStyle = css(pick(P.tree), 0.95); g.beginPath(); g.ellipse(x + rr(-1, 1) * z, y + z * 0.3, z * 0.95, z * 0.6, rr(-1, 1), 0, 7); g.fill(); } const col = [["#8E1F3A", "#D9516E", "#F6A9B0"], ["#C9D2B0", "#FFFFFF", "#FFFFFF"], ["#C97A80", "#F6C6C0", "#FFF0EA"]][i % 3]; if (z > 2) star(g, x, y - z * 0.5, z * 0.92, { c: col, n: i % 3 === 1 ? 5 : 6 }); else { g.fillStyle = col[1]; g.beginPath(); g.arc(x, y - z * 0.4, z * 0.6, 0, 7); g.fill(); } }
    // fountains down the middle
    for (const t of o.jets ?? [0.12, 0.3, 0.6]) { const y = yy(t), h = (6 + 40 * t) * (o.jet ?? 1); g.save(); g.globalCompositeOperation = "screen"; glow(g, cx, y - h * 0.5, h * 0.9, "#DFF3EA", P.day ? 0.4 : 0.26); for (let i = 0; i < 26; i++) { const a = rr(-1, 1), r = h * (0.14 + 0.2 * Math.abs(a)); brush(g, [[cx, y], [cx + a * r * 0.4, y - h * rr(0.8, 1)], [cx + a * r * 0.9, y - h * rr(0.5, 0.72)], [cx + a * r * 1.25, y]], 0.4, 0.3, "#FFFFFF", 0.32, 0.5 + t * 1.1); } for (const r of [0.34, 0.56]) { g.strokeStyle = css("#EAF7F0", 0.4); g.lineWidth = 0.4 + t; g.beginPath(); g.ellipse(cx, y, h * r, h * r * 0.2, 0, 0, 7); g.stroke(); } g.restore(); }
    // cypresses, far to near
    for (const [x, y, h] of [...(o.trees ?? [])].sort((a, b) => a[1] - b[1])) { g.fillStyle = css(P.lawn[3], P.day ? 0.28 : 0.55); g.beginPath(); g.ellipse(x + h * 0.05, y, h * 0.13, h * 0.022, 0, 0, 7); g.fill(); cypress(g, x, y, h, { n: d ? 260 : Math.round(300 + h * 4), w: 0.19, c: P.tree }); }
    // lanterns on the marble edge
    const l = await lampOf(m, d), fl = []; for (const s of [-1, 1]) for (const t of o.lights ?? [0.05, 0.2, 0.46, 0.84]) { const x = cx + s * hw(t) * 1.08, y = yy(t) + 0.5, h = (9 + 40 * t) * (o.lamp ?? 1), w = h * (60 / 112); g.globalAlpha = 0.36; g.save(); g.translate(x - s * hw(t) * 0.16, y); g.scale(1, -0.8); g.drawImage(l, -w / 2, -h, w, h); g.restore(); g.globalAlpha = 1; g.drawImage(l, x - w / 2, y - h * 0.965, w, h); fl.push([x, y - h * 0.4, h / 104]); }
    burn(g, fl, u, P.day); g.setTransform(1, 0, 0, 1, 0, 0); void blade; void leaf; return [c, g, P, u];
  });
  const STAND = [[45, 0.86], [92, 0.6], [298, 0.6], [345, 0.86]]; // lanterns on the ledge: x, size
  const PHONE = { k: 2, hor: 640, cx: 195, cw: 176, far: 13, near: 118, hills: 1, wood: 0.9, moon: [316, 543, 10], trees: [[96, 648, 52], [294, 648, 52], [84, 664, 84], [306, 664, 84], [62, 700, 142], [328, 700, 142]], lights: [0.06, 0.18, 0.36], jets: [0.1, 0.27], cross: [[0.2, 0.05]], lamp: 1, bloom: 1.1 };
  for (const m of Object.keys(MOODS)) {
    J["sky-" + m] = async (d) => { const [c, g] = await garden(m, 390, 844, PHONE, d); burn(g, STAND.map(([x, s]) => [x, 744 - 40 * s, s]), 2, MOODS[m].day); dither(g, c.width, c.height); return c; };
    J["arch-" + m] = async (d) => {
      const P = MOODS[m], u = 2.4, W = 390, H = 560, foot = 460, b = new Board(W, H, u, 2), fl = [], a = { x: 195, w: 310, h: 398, k: 0.456, r: 16, sx: 1, sy: 5 };
      front(b, W, H, { ...P.arch, gems: P.gems, foot, cornice: 8, frames: [[8, 42, 374]], drop: 30, high: 52, star: 26, jali: [[38, 52], [352, 52]], plaque: [82, 488, 226, 54], arches: [a] });
      const lamp = P.day ? 0.45 : 0.9; for (const s of [-1, 1]) fanoos(b, 195 + s * 112, 168, 0.5, 30, { hang: 62, fires: fl, lamp });
      for (const [x, s] of STAND) fanoos(b, x, foot - 6, s, 66, { fires: fl, lamp });
      posy(b, 14, foot - 5, 34, 62, ["rose", "blush"], 3); posy(b, 376, foot - 5, 34, 62, ["blush", "rose"], 5); posy(b, 69, foot - 5, 24, 64, ["blush", "rose"], 7); posy(b, 321, foot - 5, 24, 64, ["rose", "blush"], 9);
      attar(b, 119, foot - 6, 0.62, 64, "#C9762E"); attar(b, 271, foot - 6, 0.62, 64, "#A8324E"); for (const x of [134, 146, 244, 256]) jasmine(b, x, foot - 6, 5, 62, x);
      b.grain(0.08); const [c, g] = window.PLACE.canvas(W * u, H * u); g.drawImage(await light(b, { ...P.inside, sh: 0 }, d ? 6 : 40), 0, 0); g.save(); g.beginPath(); g.rect(0, 0, W * u, 236 * u); g.rect(0, 342 * u, W * u, H * u); g.clip(); burn(g, fl, u, P.day, true); g.restore(); return c; };
    J["opening-" + m] = async (d) => {
      const foot = 684, [c, g, P, u] = await garden(m, 1440, 820, { k: 1.4, hor: 612, cx: 720, cw: 226, far: 20, near: 250, wood: 1.6, hills: 1.5, moon: [905, 420, 14], bloom: 1.5, beds: 120, trees: [[546, 620, 92], [894, 620, 92], [520, 646, 150], [920, 646, 150], [340, 630, 120], [1100, 630, 120], [270, 654, 190], [1170, 654, 190], [180, 626, 110], [1260, 626, 110], [120, 648, 170], [1320, 648, 170]], lights: [0.05, 0.17, 0.36], jets: [0.1, 0.3], jet: 1.6, lamp: 1.5, cross: [[0.17, 0.05]] }, d), b = new Board(1440, 820, u, 2), fl = [];
      front(b, 1440, 820, { ...P.arch, gems: P.gems, foot, cornice: 14, cell: 30, frames: [[34, 158, 364], [414, 62, 612], [1042, 158, 364]], bands: [[34, 72, 364, 62], [1042, 72, 364, 62]], drop: 32, high: 62, star: 20.6, jali: [[68, 82], [178, 82], [288, 82], [398, 82], [508, 82], [932, 82], [1042, 82], [1152, 82], [1262, 82], [1372, 82]], plaque: [592, 716, 256, 54], arches: [{ x: 216, w: 292, h: 482, k: 0.46, r: 17.5, sx: 0, sy: -14 }, { x: 720, w: 540, h: 590, k: 0.5, r: 32, sx: 0, sy: 2, bud: 13 }, { x: 1224, w: 292, h: 482, k: 0.46, r: 17.5, sx: 0, sy: -14 }] });
      const lamp = P.day ? 0.45 : 0.9; for (const s of [-1, 1]) { fanoos(b, 720 + s * 186, 300, 0.86, 30, { hang: 120, fires: fl, lamp }); fanoos(b, 720 + s * 504, 400, 0.86, 30, { hang: 128, fires: fl, lamp }); }
      for (const [x, s] of [[100, 1.05], [156, 0.72], [332, 1.05], [478, 0.78], [530, 1.15], [910, 1.15], [962, 0.78], [1108, 1.05], [1284, 0.72], [1340, 1.05]]) fanoos(b, x, foot - 6, s, 66, { fires: fl, lamp });
      [[40, 44], [216, 50], [404, 48], [584, 40], [856, 40], [1036, 48], [1224, 50], [1400, 44]].forEach(([x, w], i) => posy(b, x, foot - 5, w, 62, i % 2 ? ["rose", "blush"] : ["blush", "rose"], i * 2 + 1)); for (const [x, q] of [[272, "#C9762E"], [434, "#A8324E"], [1006, "#C9762E"], [1168, "#A8324E"]]) attar(b, x, foot - 6, 0.8, 64, q);
      b.grain(0.08); g.drawImage(await light(b, { ...P.inside, sh: 0 }, d ? 6 : 36), 0, 0); burn(g, fl, u, P.day); dither(g, c.width, c.height, 3); return c; };
    J["closing-" + m] = async (d) => { const [c, g] = await garden(m, 390, 760, { k: 2, hor: 566, cx: 195, cw: 372, far: 28, near: 176, hills: 1.3, wood: 1.3, moon: [322, 318, 14], trees: [[34, 578, 104], [356, 578, 104], [16, 612, 178], [376, 612, 178]], lights: [0.04, 0.17, 0.4, 0.76], jets: [0.14, 0.4], lamp: 1.24, bloom: 1.5, cross: [[0.26, 0.07]], jet: 1.2 }, d); dither(g, c.width, c.height); return c; };
    J["closing-wide-" + m] = async (d) => { const [c, g] = await garden(m, 1440, 820, { k: 1.4, hor: 612, cx: 1010, cw: 740, far: 58, near: 330, hills: 1.8, wood: 2.2, moon: [170, 120, 26], trees: [[596, 626, 170], [1424, 626, 170], [540, 664, 270], [470, 622, 120], [390, 618, 100], [310, 622, 120], [230, 618, 100], [140, 626, 150], [50, 640, 210]], lights: [0.04, 0.17, 0.4, 0.78], jets: [0.14, 0.42], lamp: 1.9, bloom: 2, beds: 130, cross: [[0.26, 0.07]], jet: 2.2, grass: 1.4 }, d); dither(g, c.width, c.height); return c; };
    // the frame of the photo: a marble niche inlaid with flowers, on a shelf
    J["window-" + m] = async (d) => {
      const P = MOODS[m], R = P.room, b = new Board(366, 560, 2.6, 2), X = 170, foot = 436, st = { m: "marble", rough: 0.34, c: marble(R.paper, R.vein, 0.018, 0.2) }, dk = { m: "marble", rough: 0.4, c: marble(R.shade, R.vein, 0.018, 0.26) };
      const hole = (e) => pointed(X, foot + 20, 208 + e * 2, 344 + e * 1.25, 0.42);
      b.at(13, 20, () => { // 340 x 520 on a board of 366 x 560, so nothing touches the edge; no shadow in it (sh: 0), the page lays one under it
      b.piece(rect(26, 46, 288, 400) + hole(16), { ...st, h: 5, r: 3, z: 14 }); b.piece(rect(30, 50, 280, 396) + hole(8), { ...dk, h: 5, r: 4, z: 5 }); b.piece(rect(32, 52, 276, 392) + hole(0), { ...st, h: 4, r: 3 });
      b.piece(pointed(X, foot + 10, 208 + 24, 334 + 16, 0.415, { open: 1 }), { ...GOLDS, w: 2, h: 1.8, z: 9.6 });
      for (const [e, w] of [[33, 1.8], [52, 1.2]]) b.piece(`M${e} 446V${e + 20}H${340 - e}V446`, { ...GOLDS, w, h: 1.2, z: 18.6 });
      // a running vine between the two gold lines
      { const run = (x0, y0, x1, y1, n) => { const dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; let q = `M${x0} ${y0}`; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; q += `Q${(x0 + dx * (i + 0.5) + nx * s * 9).toFixed(1)} ${(y0 + dy * (i + 0.5) + ny * s * 9).toFixed(1)} ${(x0 + dx * (i + 1)).toFixed(1)} ${(y0 + dy * (i + 1)).toFixed(1)}`; } stem(b, q, { z: 19, taper: 0, l: 8, lw: 4, gap: 8, w: 1.1 }); for (let i = 0; i < n; i++) inlaid(b, x0 + dx * (i + 0.5) + nx * (i % 2 ? 1 : -1) * 3, y0 + dy * (i + 0.5) + ny * (i % 2 ? 1 : -1) * 3, i % 2 ? 4.4 : 6, P.gems[i % 3], { z: 19.8, rot: i * 20 }); }; run(42.5, 430, 42.5, 76, 12); run(297.5, 430, 297.5, 76, 12); run(56, 62.5, 284, 62.5, 8); for (const x of [42.5, 297.5]) inlaid(b, x, 62.5, 8, P.gems[0], { n: 8, z: 20 }); }
      for (const s of [-1, 1]) spandrel(b, X + s * 98, 92, s, 12.6, P.gems, 19);
      // the top: niches, a moulding, a row of buds
      b.piece(rect(18, 34, 304, 15), { ...st, h: 6, r: 5, z: 24 }); b.piece(rect(18, 47.4, 304, 2), { ...GOLDS, h: 1.4, r: 1, z: 26 }); for (let i = 0; i < 19; i++) b.at(26 + i * 16, 34, { z: 20 }, () => { b.piece("M-7 0V-6C-7 -12 -3 -14 0 -19C3 -14 7 -12 7 -6V0Z", { ...st, h: 5, r: 3 }); if (i % 2 === 0) inlaid(b, 0, -7, 3.2, P.gems[(i / 2) % 3], { n: 5, z: 5 }); });
      // the shelf
      b.piece(rect(10, foot, 320, 12), { ...st, h: 8, r: 5, z: 30 }); b.piece(rect(16, foot + 12, 308, 48), { ...dk, h: 3, r: 2, z: 20 }); b.piece(rect(16, foot + 13.4, 308, 1.8), { ...GOLDS, h: 1.4, r: 0.9, z: 23 });
      for (let i = 0; i < 6; i++) { const x = 25 + i * 49.2, y = foot + 20, w = 44, h = 32; b.piece(rrect(x, y, w, h, 2), { mode: "cut", h: 6, r: 1, p: "flat", ...dk, c: P.day ? "#B9A888" : P.arch.deep }); stars(b, x, y, w, h, 16, { z: 18, st, w: 1.5, h: 2.4 }); b.piece(rrect(x - 2.4, y - 2.4, w + 4.8, h + 4.8, 3) + rrect(x + 1, y + 1, w - 2, h - 2, 2), { ...st, h: 3, r: 2, z: 21 }); }
      b.piece(rect(10, foot + 57, 320, 11), { ...st, h: 7, r: 5, z: 28 });
      for (const s of [-1, 1]) { fanoos(b, X + s * 137, foot + 2, 0.72, 40, { lamp: 0.6 }); posy(b, X + s * 106, foot + 3, 36, 40, s < 0 ? ["rose", "blush"] : ["blush", "rose"], 4 + s); posy(b, X + s * 159, foot + 3, 20, 40, ["blush", "rose"], 8 + s); }
      });
      b.grain(0.06); void circle; return light(b, { key: [2.0, 1.82, 1.56], top: [0.7, 0.71, 0.75], x: 0.57, sh: 0 }, d ? 8 : 40); };
  }

  /* ---- small things: rule, letter, clothes ---- */
  const warm = { key: [2.0, 1.78, 1.46], top: [0.7, 0.7, 0.72], x: 0.57 }, GEMS = MOODS.noor.gems;
  window.LAMP = lampOf; window.ATTAR = (c, d) => (memo["a" + c] ??= (async () => { const b = new Board(36, 52, 4, 2); attar(b, 18, 48, 1, 4, c); return light(b, { ...MOODS.noor.night, x: 0.95, sh: 0 }, d ? 6 : 24); })());
  J.rule = async (d) => { const b = new Board(300, 48, 2, 3), X = 150, Y = 25; for (const s of [-1, 1]) b.at(X, Y, { sx: s }, () => { stem(b, "M24 0C48 -10 62 10 90 0C108 -6 118 3 134 0", { m: "gold", c: "#E3B25A", metal: 1, rough: 0.3, flat: true, stem: "#E3B25A", w: 1.6, l: 10, lw: 4.6, gap: 9 }); b.ball(140, 0, 2.4, GOLDS); });
    for (const t of [0, 45]) b.at(X, Y, { rot: t, z: t ? 1.5 : 0 }, () => b.piece(rect(-13, -13, 26, 26) + rect(-10.6, -10.6, 21.2, 21.2), { ...GOLDS, h: 1.8, r: 1.1 })); rose(b, X, Y, 10, 2, RC.rose, 2); return light(b, warm, d ? 8 : 48); };
  J.letter = async (d) => { const b = new Board(256, 210, 3, 2); b.at(126, 106, { s: 1.12 }, () => b.at(-100, -112, () => A.ICON.letter(b))); b.at(126, 106, { s: 1.12 }, () => b.at(0, -4, { rot: -5 }, () => { const wax = { m: [0, 0.24, 0.35], c: "#8E1424" }; b.piece(circle(0, 16, 14.2), { ...wax, mode: "over", h: 0.8, r: 1, z: 17 }); for (const t of [0, 45]) b.at(0, 16, { rot: t, z: 17.6 }, () => b.piece(rect(-7.4, -7.4, 14.8, 14.8) + rect(-5.6, -5.6, 11.2, 11.2), { ...wax, c: "#A81C2E", h: 1.6, r: 0.9 })); b.piece(circle(0, 16, 2.6), { ...wax, c: "#A81C2E", h: 2, z: 17.6 }); })); const L = (x, y, r, l) => A.leaf(b, x, y, r, l, l * 0.38, { z: 6, c: "#24482F", c2: "#6E9360", lift: 2 });
    L(66, 176, -70, 36); L(72, 182, -110, 30); L(112, 184, 100, 28); rose(b, 78, 171, 20, 24, RC.rose, 2); rose(b, 107, 180, 15, 22, RC.blush, 4); jasmine(b, 92, 156, 8, 30, 1); jasmine(b, 56, 184, 8, 24, 2); jasmine(b, 126, 188, 7, 22, 5);
    L(196, 176, 70, 34); L(188, 180, 110, 28); rose(b, 186, 170, 16, 24, RC.blush, 6); rose(b, 207, 177, 11, 22, RC.rose, 3); jasmine(b, 197, 157, 7.5, 28, 3); jasmine(b, 170, 182, 7, 24, 4); b.grain(0.08); return light(b, { ...warm, x: 0.6, sh: 0.5 }, d ? 8 : 40); };
  const CL = { m: "cloth", c: "#F4F1EC" }, Z = { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 }, { f1, petal } = A, { ss, mix } = window.S;
  const hanger = (b, w) => { b.piece("M0 -16C8 -20 8 -30 0 -30C-6 -30 -8 -25 -6 -21", { ...GOLDS, w: 2, h: 1.8, z: 6 }); b.piece(`M${-w} 4Q${-w * 0.4} -12 0 -14Q${w * 0.4} -12 ${w} 4`, { ...GOLDS, w: 3.4, h: 3, z: 3 }); };
  const buti = (b, x, y, s, rot = 0) => b.at(x, y, { s, rot }, () => { for (const k of [-34, 0, 34]) b.at(0, 0, { rot: k }, () => b.piece(petal(7, 4), Z)); b.piece(circle(0, 2, 1.3), Z); });
  const CLOTHES = {
    /** Gharara: a short kurti, trousers gathered at the knee and very wide below it, a dupatta. 180 x 222. */
    gharara: [180, 222, (b) => b.at(92, 34, () => { hanger(b, 30);
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => { b.piece("M20 0C34 4 41 14 44 30C48 46 50 60 51 74L38 77C36 60 33 46 28 34Z", { ...CL, h: 7, r: 7, z: 4, add: (u, v) => 0.8 * Math.sin(v * 0.24) }); b.piece("M37.4 70L50.6 67L51 74L38 77Z", Z); });
      // trousers first, the kurti hangs over them
      const Yk = 122, top = 80, bot = 178, hw = (v) => (v < Yk ? 19 + 1.6 * Math.sin((v - top) * 0.07) : 19 + 24 * Math.pow((v - Yk) / (bot - Yk), 0.62));
      for (const s of [-1, 1]) { const cx = (v) => s * (19.5 + 23 * ss(Yk - 26, bot, v)); let q = ""; const n = 30; for (let i = 0; i <= n; i++) { const v = mix(top, bot, i / n); q += (i ? "L" : "M") + f1(cx(v) - hw(v)) + " " + f1(v); } for (let i = 0; i <= 16; i++) { const x = -1 + i / 8; q += "L" + f1(cx(bot) + x * hw(bot)) + " " + f1(bot + 5 * (1 - x * x) + 1.4 * Math.cos(i * 3.14)); } for (let i = n; i >= 0; i--) { const v = mix(top, bot, i / n); q += "L" + f1(cx(v) + hw(v)) + " " + f1(v); }
        b.piece(q + "Z", { ...CL, h: 8, r: 9, z: s < 0 ? 2 : 3, add: (u, v) => { const x = (u - cx(v)) / hw(v), k = ss(Yk, bot, v); return v < Yk ? 0.8 * Math.sin(x * 6) : (1.4 + 6.5 * k) * Math.abs(Math.sin(x * 7.4 + 0.3)) + 1.6 * Math.exp(-(((v - Yk - 4) / 4) ** 2)) * Math.sin(x * 26); } });
        const band = (v, h, o = Z) => { let d = ""; for (let i = 0; i <= 16; i++) { const x = -1.02 + i * 0.1275; d += (i ? "L" : "M") + f1(cx(v) + x * hw(v)) + " " + f1(v + 5 * (1 - x * x) * ss(Yk, bot, v)); } for (let i = 16; i >= 0; i--) { const x = -1.02 + i * 0.1275; d += "L" + f1(cx(v + h) + x * hw(v + h)) + " " + f1(v + h + 5 * (1 - x * x) * ss(Yk, bot, v + h)); } b.piece(d + "Z", o); };
        band(Yk - 5, 7); band(Yk - 9, 1.6); band(149, 1.8); band(153, 11); band(166, 1.8); band(171, 8); for (let i = 0; i < 6; i++) { const x = -0.84 + i * 0.336; b.at(cx(159) + x * hw(159), 158.5 + 4 * (1 - x * x), () => b.piece("M0 -4C3.6 -1.6 3 2.4 0 4C-3 2.4 -3.6 -1.6 0 -4Z", { ...CL, mode: "paint", h: 0.9 })); } for (let i = 0; i < 4; i++) { const x = -0.66 + i * 0.44; buti(b, cx(139) + x * hw(139), 140, 0.62, x * 14); } }
      b.piece("M-12 -6Q0 12 12 -6L26 1C29 22 27 40 29 58C32 74 36 86 38 96Q0 106 -38 96C-36 86 -32 74 -29 58C-27 40 -29 22 -26 1Z", { ...CL, h: 11, r: 12, z: 14, add: (u, v) => 1.8 * ss(56, 96, v) * Math.sin(u * 0.36 + 0.5) + 1.2 * Math.exp(-(((Math.abs(u) - 11) / 8) ** 2) - ((v - 22) / 8) ** 2) });
      b.piece("M-37 88Q0 98 37 88L38 96Q0 106 -38 96Z M-36 83.6Q0 93.6 36 83.6V85.4Q0 95.4 -36 85.4Z", Z); b.piece("M-12 -6Q0 12 12 -6L17 -3Q0 21 -17 -3Z", Z); b.piece("M-3 10H3V44Q0 49 -3 44Z", Z); for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) buti(b, s * (10 + k * 10 + (r % 2) * 3), 30 + r * 15, 0.62);
      b.piece("M22 -5C38 10 46 36 52 66C60 104 62 130 62 158L42 161C42 136 40 112 34 84C28 54 22 26 12 -3Z", { m: "cloth", c: "#EAE4DA", h: 5, r: 3, z: 27, add: (u, v) => 2 * Math.sin((u - v * 0.26) * 0.8) }); b.piece("M62 144L42 147L42 153L62.4 150Z M62.4 153L42 156V161L62 158Z", Z);
    })],
    /** A long frock (anarkali) with full sleeves, falling in panels. 170 x 222. */
    anarkali: [170, 222, (b) => b.at(85, 34, () => { hanger(b, 30); const top = 44, bot = 176, hw = (v) => 20 + 50 * Math.pow(ss(top - 20, bot + 40, v), 0.9);
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => { b.piece("M20 0C34 4 42 16 46 34C52 58 56 78 58 98L46 101C43 80 38 56 29 34Z", { ...CL, h: 7, r: 7, z: 14, add: (u, v) => 0.8 * Math.sin(v * 0.22) }); b.piece("M44.6 89L57 86L58 98L46 101Z", Z); });
      b.piece("M-12 -6Q0 12 12 -6L26 1C28 16 24 32 21 46Q0 52 -21 46C-24 32 -28 16 -26 1Z", { ...CL, h: 10, r: 10, z: 7, add: (u, v) => 1.4 * Math.exp(-(((Math.abs(u) - 11) / 8) ** 2) - ((v - 22) / 8) ** 2) });
      let q = ""; for (let i = 0; i <= 24; i++) { const v = mix(top, bot, i / 24); q += (i ? "L" : "M") + f1(-hw(v)) + " " + f1(v); } for (let i = 0; i <= 30; i++) { const x = -1 + i / 15; q += "L" + f1(x * hw(bot)) + " " + f1(bot + 9 * (1 - x * x) + 1.4 * Math.cos(x * 20)); } for (let i = 24; i >= 0; i--) { const v = mix(top, bot, i / 24); q += "L" + f1(hw(v)) + " " + f1(v); }
      b.piece(q + "Z", { ...CL, h: 9, r: 11, z: 4, add: (u, v) => { const x = u / hw(v), k = ss(top, bot, v); return (1.4 + 7.6 * k) * Math.abs(Math.sin(x * 6.6 + 0.3)) + 1.6 * k * Math.sin(x * 14); } });
      const band = (v, h) => { let d = ""; for (let i = 0; i <= 30; i++) { const x = -1.02 + i * 0.068; d += (i ? "L" : "M") + f1(x * hw(v)) + " " + f1(v + 9 * (1 - x * x) * ss(top, bot, v)); } for (let i = 30; i >= 0; i--) { const x = -1.02 + i * 0.068; d += "L" + f1(x * hw(v + h)) + " " + f1(v + h + 9 * (1 - x * x) * ss(top, bot, v + h)); } b.piece(d + "Z", Z); };
      band(top - 1, 6); band(146, 1.8); band(150, 12); band(165, 1.8); band(170, 6.5); b.piece("M-12 -6Q0 12 12 -6L17 -3Q0 21 -17 -3Z", Z); b.piece("M-3.4 10H3.4V43H-3.4Z", Z); for (let i = 0; i < 4; i++) b.ball(0, 15 + i * 7, 1.5, { ...GOLDS, on: true, z: 1 });
      for (let i = 0; i < 9; i++) { const x = -0.9 + i * 0.225; b.at(x * hw(156), 156 + 8 * (1 - x * x), { rot: x * 14 }, () => b.piece("M0 -4.6C4 -2 3.4 2.8 0 4.6C-3.4 2.8 -4 -2 0 -4.6Z", { ...CL, mode: "paint", h: 0.9 })); }
      for (let r = 0; r < 5; r++) { const v = 64 + r * 17, n = 3 + r; for (let i = 0; i < n; i++) { const x = (-1 + (2 * (i + 0.5)) / n) * 0.86; buti(b, x * hw(v), v + 7 * (1 - x * x) * ss(top, bot, v), 0.8, x * 14); } }
    })],
  };
  for (const [n, [w, h, fn]] of Object.entries(CLOTHES)) for (const x of ["", "-zari"]) J["wear-" + n + x] = async (d) => {
    const b = new Board(w, h, 2, 2); fn(b); b.grain(0.14, 2.4); const c = await light(b, { L: [-0.62, -0.5, 0.6], front: [0.42, 0.42, 0.42], sh: 0.5, x: 0.56, shc: "#4A2E1E" }, d ? 8 : 40), g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { let au = 0; for (let j = 0; j < 4; j++) au += b.mat[((y * 2 + (j >> 1)) * b.W + k * 2 + (j & 1)) * 4] > 0.5 ? 0.25 : 0; const i = (y * c.width + k) * 4; if (x) D[i + 3] *= au; else { const l = au < 0.5 ? Math.min(255, (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) * 1.04) : 170; D[i] = D[i + 1] = D[i + 2] = l; } }
    g.putImageData(im, 0, 0); return c; };
  return J;
}

/* ---- painted: the flower border and the functions ---- */
function painted() {
  const { seed, rnd, rr, pick, sin, cos, PI, min, max, abs, TAU, css, mix, lite, dark, mk, lin, rad, clipTo, poly, spl, brush, leaf, ROSE, WHITE, IVORY, PINK, GOLDF, RED, rose, marigold, star, bud, relief, shrink, gilt, pillar, balustrade, tiles, swag, strand, glow, brass, cloth, bolster, carpet, urli, petalsOn, pot, cushionSeat, blade, prof, pom, MG } = window.PAINT;
  const J = window.MEHRAB_JOBS, { scene } = window.PLACE, M = window.MEHRAB, { MOODS } = M;
  const BLUSH = ["#D98A8A", "#F6CFC6", "#FFF3EC"], MOGRA = ["#C6CBA0", "#FBF9EA", "#FFFFFF"], CREAMR = ["#D9B27A", "#F9E8C8", "#FFFDF4"];
  /** The pointed arch of the carved pictures, as a path to paint. */
  const archP = (g, x, y, w, h, k = 0.5) => { const a = w / 2, s = y - h * (1 - k), H = h * k, X = (q) => x + a * q, Y = (q) => s - H * q; g.moveTo(X(-1), y); g.lineTo(X(-1), s); g.bezierCurveTo(X(-1), Y(0.46), X(-0.7), Y(0.7), X(-0.3), Y(0.865)); g.bezierCurveTo(X(-0.18), Y(0.915), X(-0.06), Y(0.95), X(0), Y(1)); g.bezierCurveTo(X(0.06), Y(0.95), X(0.18), Y(0.915), X(0.3), Y(0.865)); g.bezierCurveTo(X(0.7), Y(0.7), X(1), Y(0.46), X(1), s); g.lineTo(X(1), y); g.closePath(); };
  const arch = (g, ...a) => { g.beginPath(); archP(g, ...a); };
  const box = (g, x, y, w, h) => { g.beginPath(); g.rect(x, y, w, h); };
  /** White marble: soft light, a few veins. p: lit, stone, shade, vein. */
  const STONE = { lit: "#FFFBF0", stone: "#F0E6D4", shade: "#C2AE98", vein: "#B7A890", gold: "#C9973F", trim: "#FFFDF6" };
  const NIGHT = { lit: "#EAEDE4", stone: "#C6D0C8", shade: "#7E9792", vein: "#8FA8A0", gold: "#CFA04C", trim: "#F6F5EA" };
  const marble = (g, x, y, w, h, p) => { g.fillStyle = lin(g, x, y, x + w * 0.7, y + h, [p.lit, mix(p.lit, p.stone, 0.5), p.stone]); g.fillRect(x, y, w, h); clipTo(g, () => box(g, x, y, w, h), () => { for (let i = 0; i < (w * h) / 5200; i++) { const a = rr(x, x + w), b = rr(y, y + h), q = [[a, b]]; for (let k = 0; k < 6; k++) q.push([q[k][0] + rr(6, 22), q[k][1] + rr(-12, 16)]); brush(g, spl(q, 5), 0.3, 1, p.vein, rr(0.1, 0.3)); } }); };
  /** Pierced stone: eight-pointed stars. */
  const jali = (g, x, y, w, h, s, col, lw = 1.6) => { g.strokeStyle = css(col); g.lineWidth = lw; g.lineJoin = "miter"; g.beginPath(); const nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const t of [0, PI / 4]) for (let k = 0; k <= 4; k++) { const a = t + (k * PI) / 2, px = x + i * s + cos(a) * s * 0.5, py = y + j * s + sin(a) * s * 0.5; g[k ? "lineTo" : "moveTo"](px, py); } g.stroke(); g.lineJoin = "round"; };
  /** Flowers of coloured stone in a corner of the marble, growing away from it. */
  const inlay = (g, x, y, s, f = 1) => { const S = (q) => spl(q.map(([a, b]) => [x + a * s * f, y + b * s])); for (const q of [[[0, 0], [22, 14], [42, 4], [64, 12], [88, 6]], [[0, 0], [12, 22], [2, 42], [10, 62]]]) { const z = S(q); brush(g, z, 1.2 * s, 0.8 * s, "#B88A3E"); z.forEach((p, i) => { if (i % 4 === 2) leaf(g, p[0], p[1], rr(-3, 3), 11 * s, { vein: 0, hair: 1, wr: 0.34, c: ["#1E4A38", "#3E735A", "#6E9A7C"] }); }); }
    const fl = (a, b, r, c) => star(g, x + a * s * f, y + b * s, r * s, { c, n: 6, eye: "#D9B05A" }); fl(0, 0, 11, ["#5C1A1C", "#94403A", "#B9705F"]); fl(42, 4, 7, ["#174A48", "#3F7C78", "#74A8A0"]); fl(2, 42, 7, ["#74542A", "#B08C52", "#D6BC86"]); fl(88, 6, 6, ["#5C1A1C", "#94403A", "#B9705F"]); fl(10, 62, 6, ["#174A48", "#3F7C78", "#74A8A0"]); };
  /** A wall with pointed openings: what is behind shows through them. A: [[x, y foot, w, h, k]]. */
  const arcade = (g, x0, y0, w, h, A, p) => { const l = mk(g.canvas.width, g.canvas.height); l.S = g.S; l.setTransform(g.getTransform()); marble(l, x0, y0, w, h, p); l.globalCompositeOperation = "destination-out"; for (const a of A) { arch(l, ...a); l.fill(); } l.globalCompositeOperation = "source-over"; l.setTransform(1, 0, 0, 1, 0, 0);
    // the shadow the wall throws on what stands behind it
    for (const a of A) clipTo(g, () => arch(g, ...a), () => { g.save(); g.shadowColor = "rgba(8,22,26,.75)"; g.shadowBlur = 22; g.shadowOffsetX = 8; g.shadowOffsetY = 8; g.beginPath(); g.rect(a[0] - a[2], a[1] - a[3] - 60, a[2] * 2, a[3] + 160); archP(g, ...a); g.fillStyle = css(p.stone); g.fill("evenodd"); g.restore(); });
    const T = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(l.canvas, 0, 0); g.setTransform(T);
    for (const [x, y, aw, ah, k] of A) { g.strokeStyle = css(p.shade, 0.55); g.lineWidth = 5; arch(g, x, y + 8, aw + 5, ah + 11, k); g.stroke(); gilt(g, (q) => { q.lineWidth = 2; arch(q, x, y + 8, aw + 14, ah + 17, k); q.stroke(); q.lineWidth = 1.4; q.strokeRect(x - aw / 2 - 15, y - ah - 22, aw + 30, ah + 60); }, { sh: 2 }); for (const s of [-1, 1]) inlay(g, x + s * (aw / 2 - 1), y - ah - 5, min(0.62, aw / 300) , -s); } };
  /** The cornice: a row of small niches. */
  const cornice = (g, y, h, p) => { g.fillStyle = lin(g, 0, y, 0, y + h, [p.trim, p.lit, p.stone]); g.fillRect(0, y, 800, h); g.fillStyle = css(p.shade, 0.4); g.fillRect(0, y + h, 800, 5); for (let i = 0; i < 32; i++) { const x = 12.5 + i * 25; arch(g, x, y + h * 0.84, 17, h * 0.7, 0.55); g.fillStyle = lin(g, 0, y, 0, y + h, [mix(p.shade, p.stone, 0.5), p.lit]); g.fill(); g.strokeStyle = css(p.gold); g.lineWidth = 0.9; g.stroke(); star(g, x, y + h * 0.56, 4, { c: [["#5C1A1C", "#94403A", "#B9705F"], ["#174A48", "#3F7C78", "#74A8A0"]][i % 2], n: 5 }); } g.fillStyle = css(p.gold); g.fillRect(0, y + h - 2, 800, 1.6); };
  /** The lantern of the carved pictures. (x, y): its foot, h its height; chain: up to this y. */
  const lamp = async (g, x, y, h, d, chain) => { const c = await window.LAMP("noor", d), w = (h * 60) / 112; if (chain !== undefined) { brush(g, [[x, chain], [x, y - h * 0.95]], 1.1, 1.1, "#B8863A"); for (let q = chain; q < y - h; q += 5) { g.fillStyle = "#F0CF86"; g.fillRect(x - 0.8, q, 1.2, 2); } } else { g.fillStyle = "rgba(20,16,20,.35)"; g.beginPath(); g.ellipse(x + h * 0.06, y - 1, h * 0.26, h * 0.05, 0, 0, TAU); g.fill(); } glow(g, x, y - h * 0.4, h * 1.25, "#FFB04A", 0.42); g.drawImage(c, x - w / 2, y - h * 0.965, w, h); };
  const bottle = async (g, x, y, h, c, d) => { const q = await window.ATTAR(c, d), w = (h * 36) / 52; g.fillStyle = "rgba(20,16,20,.3)"; g.beginPath(); g.ellipse(x + 2, y, w * 0.42, h * 0.06, 0, 0, TAU); g.fill(); g.drawImage(q, x - w / 2, y - h * 0.94, w, h); };
  const garden = async (g, mood, o, d) => { const [c] = await window.GARDEN(mood, 800, 500, { k: 2, cx: 400, far: 22, near: 170, hills: 1.3, wood: 1.4, bloom: 1.2, lights: [0.06, 0.22, 0.5], jets: [0.14], cross: [[0.3, 0.06]], ...o }, d); g.drawImage(c, 0, 0, 800, 500); };
  /** A low marble dais with a pierced front. */
  const dais = (g, x, y, w, h, p, col) => { poly(g, [[x + 26, y - 26], [x + w - 26, y - 26], [x + w, y], [x, y]]); g.closePath(); g.fillStyle = lin(g, 0, y - 26, 0, y, [p.stone, p.lit]); g.fill(); g.save(); g.shadowColor = "rgba(16,20,24,.5)"; g.shadowBlur = 16 * g.S; g.shadowOffsetY = 5 * g.S; g.fillStyle = css(p.lit); g.fillRect(x, y, w, h); g.restore(); const n = Math.round(w / 62), s = w / n; for (let i = 0; i < n; i++) { const a = x + i * s + 6, b = s - 12; g.fillStyle = css(col); g.fillRect(a, y + 7, b, h - 13); clipTo(g, () => box(g, a, y + 7, b, h - 13), () => jali(g, a, y + 7 + (h - 13) / 2, b, 1, h - 13, p.lit, 2)); g.strokeStyle = css(p.gold); g.lineWidth = 1; g.strokeRect(a - 2, y + 5, b + 4, h - 9); } g.fillStyle = css(p.gold); g.fillRect(x, y, w, 1.8); };
  /** A seat for one: a gilt back in the shape of the arch, velvet, bolsters. (x, y): its floor. */
  const seat = (g, x, y, w, c) => { const back = (q, e) => arch(q, x, y - 30, w - e * 2, 122 - e, 0.62); g.save(); g.shadowColor = "rgba(16,10,20,.55)"; g.shadowBlur = 14 * g.S; back(g, 0); g.fillStyle = "#C9973F"; g.fill(); g.restore(); back(g, 7); g.fillStyle = lin(g, 0, y - 150, 0, y - 30, [lite(c, 0.18), c, dark(c, 0.42)]); g.fill(); clipTo(g, () => back(g, 9), () => { for (let j = 0; j < 8; j++) for (let i = -5; i <= 5; i++) { const a = x + i * 14 + (j % 2) * 7, b = y - 130 + j * 13; brush(g, [[a - 7, b - 6.5], [a, b], [a + 7, b - 6.5]], 0.7, 0.7, dark(c, 0.5), 0.5); g.fillStyle = "#F3D48E"; g.beginPath(); g.arc(a, b, 1.3, 0, TAU); g.fill(); } }); gilt(g, (q) => { q.lineWidth = 5; back(q, 3); q.stroke(); }, { sh: 3 }); star(g, x, y - 154, 7, { c: CREAMR, n: 8, eye: "#94403A" });
    for (const s of [-1, 1]) { brass(g, x + s * (w / 2 - 2), y, [[7, -58], [9, -53], [5, -46], [6, -16], [8, 0]]); g.fillStyle = "#C9973F"; g.fillRect(x + (s < 0 ? -w / 2 : w / 2 - 14), y - 58, 14, 6); } g.fillStyle = lin(g, 0, y - 14, 0, y, ["#E9C97E", "#9A6A24"]); g.fillRect(x - w / 2 + 2, y - 14, w - 4, 11); cushionSeat(g, x, y - 12, w - 10, c); for (const s of [-1, 1]) bolster(g, x + s * (w * 0.25), y - 30, w * 0.36, 22, s < 0 ? "#D9A84E" : "#EDE0C6"); };
  /** Roses and jasmine on strings, close together: the curtain between the two seats. */
  const strings = (g, x0, x1, y0, len, gap, r) => { const n = Math.max(1, Math.round(abs(x1 - x0) / gap)); for (let i = 0; i <= n; i++) { const x = x0 + (i * (x1 - x0)) / n, l = len(i / n), z = r * (i % 3 === 1 ? 0.92 : 0.8), m = Math.round(l / (z * 1.95)), o = (i * 4 + Math.floor(rnd() * 3)) % 9; brush(g, [[x, y0], [x, y0 + l]], 0.6, 0.6, "#7E9A6A", 0.8); for (let k = 0; k < m; k++) { const y = y0 + (k + 0.5) * (l / m); if ((k + o) % 9 === 6) { leaf(g, x, y, rr(-PI, PI), r * 2.6, { vein: 0 }); rose(g, x, y, r * 1.3, { c: [ROSE, BLUSH, IVORY, ROSE][(i + k) % 4] }); } else if ((k + i) % 3) bud(g, x, y - z, PI / 2 + rr(-0.35, 0.35), z * 2.5, MOGRA); else star(g, x + rr(-0.6, 0.6), y, z * 1.24, { c: MOGRA, eye: "#E8D27A" }); } bud(g, x, y0 + l, PI / 2, r * 2.4, i % 2 ? ROSE : BLUSH); } };
  const tray = (g, x, y, w) => { brass(g, x, y, [[w * 0.48, -10], [w * 0.5, -7], [w * 0.36, 0]]); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, ["#C98A2C", "#FFE9A3", "#B87A24"]); g.beginPath(); g.ellipse(x, y - 10, w * 0.48, w * 0.09, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(110,60,10,.55)"; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 10, w * 0.42, w * 0.07, 0, 0, TAU); g.stroke(); };
  const bowl = (g, x, y, w, inside) => { brass(g, x, y, [[w * 0.5, -w * 0.34], [w * 0.46, -w * 0.2], [w * 0.2, -w * 0.03], [w * 0.24, 0]]); g.fillStyle = "#7A4A16"; g.beginPath(); g.ellipse(x, y - w * 0.34, w * 0.47, w * 0.1, 0, 0, TAU); g.fill(); inside?.(x, y - w * 0.36, w * 0.4); };
  const heap = (g, x, y, w, c, s = 4, n = 40) => { const P = []; for (let i = 0; i < n; i++) { const a = rr(0, PI), q = Math.sqrt(rnd()); P.push([x + cos(a) * w * q, y - sin(a) * w * 0.42 * q]); } P.sort((a, b) => a[1] - b[1]); for (const [a, b] of P) { const k = pick(c); g.fillStyle = rad(g, a - s * 0.3, b - s * 0.4, s * 1.5, [lite(k, 0.5), k, dark(k, 0.45)]); g.beginPath(); g.ellipse(a, b, s, s * 0.72, rr(-0.6, 0.6), 0, TAU); g.fill(); } };
  /** Henna on a brass tray. */
  const henna = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); tray(g, 0, 0, 190); urli(g, -34, -7, 58, { fill: "#4B3A1C", n: 0 }); g.fillStyle = rad(g, -38, -28, 26, ["#7A6A34", "#43391A"]); g.beginPath(); g.ellipse(-34, -24, 23, 8, 0, PI, TAU); g.ellipse(-34, -24, 23, 4, 0, 0, PI); g.fill(); for (const [a, b, t] of [[16, -10, -0.35], [44, -16, -0.1], [30, -4, 0.12]]) { poly(g, [[a, b], [a + cos(t) * 40, b + sin(t) * 40 - 6], [a + cos(t) * 40 + 4, b + sin(t) * 40 + 7]]); g.closePath(); g.fillStyle = lin(g, a, b, a + 40, b, ["#2F5B34", "#6FA05A", "#E9C75A"]); g.fill(); g.strokeStyle = "rgba(20,40,20,.6)"; g.stroke(); } rose(g, -72, -14, 12, { c: BLUSH }); rose(g, 72, -20, 10, { c: ROSE }); g.restore(); };
  const drum = (g, x, y, w, h, c) => { brass(g, x, y, [[w * 0.42, -h], [w * 0.52, -h * 0.55], [w * 0.36, -h * 0.05], [w * 0.3, 0]], c); for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * 2; brush(g, [[x + t * w * 0.41, y - h], [x + t * w * 0.47, y - h * 0.5], [x + t * w * 0.32, y - 3]], 1.6, 1.4, "#F3E2BC", 0.9); } for (const [r, c2] of [[0.45, "#C98A4A"], [0.4, "#F8EBCF"], [0.32, "#EAD3A4"], [0.17, "#1D1218"]]) { g.fillStyle = css(c2); g.beginPath(); g.ellipse(x, y - h, w * r, w * r * 0.34, 0, 0, TAU); g.fill(); } };
  /** A harmonium, for a qawwali evening. */
  const harmonium = (g, x, y, w) => { const h = w * 0.34; g.save(); g.shadowColor = "rgba(16,8,10,.55)"; g.shadowBlur = 10 * g.S; g.shadowOffsetY = 4 * g.S; g.fillStyle = lin(g, 0, y - h, 0, y, ["#B0632E", "#7A3A16", "#4A200C"]); g.fillRect(x - w / 2, y - h, w, h); g.restore(); poly(g, [[x - w * 0.47, y - h * 1.36], [x + w * 0.47, y - h * 1.36], [x + w / 2, y - h], [x - w / 2, y - h]]); g.closePath(); g.fillStyle = "#8E4A20"; g.fill(); const n = 21, k = (w * 0.88) / n; for (let i = 0; i < n; i++) { const a = x - w * 0.44 + i * k; g.fillStyle = lin(g, 0, y - h * 1.24, 0, y - h, ["#FFFDF4", "#E6D9BE"]); g.fillRect(a + 0.5, y - h * 1.24, k - 1, h * 0.26); if (![2, 6].includes(i % 7)) { g.fillStyle = "#22140F"; g.fillRect(a + k * 0.68, y - h * 1.24, k * 0.62, h * 0.15); } } for (let i = 0; i < 6; i++) { const a = x - w * 0.36 + i * w * 0.145; g.fillStyle = rad(g, a - 1, y - h * 0.62, 6, ["#FFF3C0", "#C98A2C"]); g.beginPath(); g.arc(a, y - h * 0.6, 4.2, 0, TAU); g.fill(); } g.strokeStyle = "#D9A84E"; g.lineWidth = 1.6; g.strokeRect(x - w * 0.46, y - h * 0.36, w * 0.92, h * 0.25); clipTo(g, () => box(g, x - w * 0.46, y - h * 0.36, w * 0.92, h * 0.25), () => jali(g, x - w * 0.46, y - h * 0.235, w * 0.92, 1, h * 0.25, "#E9C97E", 1.2));
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? "#5E1420" : "#A8324E"; poly(g, [[x - w * 0.46, y - h * 1.36 - i * h * 0.06], [x + w * 0.46, y - h * 1.36 - i * h * 0.06], [x + w * 0.455, y - h * 1.42 - i * h * 0.06], [x - w * 0.455, y - h * 1.42 - i * h * 0.06]]); g.closePath(); g.fill(); } g.fillStyle = lin(g, 0, y - h * 1.9, 0, y - h * 1.78, ["#C97840", "#8E4A20"]); g.fillRect(x - w * 0.46, y - h * 1.9, w * 0.92, h * 0.13); };

  J["fn-wedding"] = scene(async (g, d) => { seed(201); await garden(g, "noor", { hor: 292, cw: 250, near: 150, far: 18, moon: [506, 118, 12], trees: [[262, 306, 120], [538, 306, 120], [232, 318, 160], [568, 318, 160], [60, 306, 130], [128, 300, 96], [672, 300, 96], [742, 306, 130]] }, d);
    seed(202); arcade(g, 0, 0, 800, 356, [[400, 364, 392, 322, 0.5], [92, 364, 132, 268, 0.42], [708, 364, 132, 268, 0.42]], NIGHT); cornice(g, 0, 26, NIGHT);
    tiles(g, 0, 352, 800, 148, "#E3E2D4", "#8FA89E", { s: 60, d: 13 }); g.fillStyle = lin(g, 0, 352, 0, 500, ["rgba(255,206,130,.22)", "rgba(255,206,130,0)"]); g.fillRect(0, 352, 800, 148);
    await lamp(g, 92, 208, 66, d, 100); await lamp(g, 708, 208, 66, d, 100);
    dais(g, 142, 404, 516, 30, NIGHT, "#1C5048"); clipTo(g, () => { poly(g, [[176, 400], [624, 400], [604, 380], [196, 380]]); }, () => carpet(g, 170, 376, 460, 28, ["#1C5048", "#7A1A34", "#E0B064"], { m: 6, fringe: 0 }));
    // the frame of the curtain, wound with leaves and roses
    seed(203); for (const s of [-1, 1]) brass(g, 400 + s * 198, 404, [[6, -276], [4, -262], [4, -20], [9, -12], [11, 0]]); brush(g, [[202, 132], [598, 132]], 5, 5, "#C9973F");
    seat(g, 272, 400, 124, "#1F5E50"); seat(g, 528, 400, 124, "#8E2340");
    // the curtain of roses and jasmine between the two seats
    strings(g, 350, 450, 134, (t) => 236 - 26 * Math.abs(sin(t * PI * 2)), 9.1, 5.4);
    for (const s of [-1, 1]) strings(g, 400 + s * 66, 400 + s * 194, 134, (t) => 58 - 30 * sin(t * PI), 10.6, 4.8);
    for (let i = 0; i < 74; i++) leaf(g, 204 + i * 5.36, 132 + rr(-7, 7), rr(-PI, PI), rr(18, 28), { sh: 1.5, c: ["#234A36", "#3F7556", "#86AE80"] }); for (let i = 0; i < 33; i++) { const x = 204 + i * 12.2; rose(g, x, 131 + rr(-5, 5), rr(8.5, 13), { c: [ROSE, IVORY, BLUSH, RED][i % 4] }); if (i % 2) star(g, x + 6, 124 + rr(-3, 14), 5, { c: MOGRA, eye: "#E8D27A" }); }
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { rose(g, 400 + s * 198 + rr(-5, 5), 146 + i * 9, 9 - i * 0.4, { c: [ROSE, IVORY, BLUSH][i % 3] }); if (i % 2) leaf(g, 400 + s * 198, 150 + i * 9, rr(-PI, PI), 18, {}); } }
    // the low table: dates, attar, a rose
    g.save(); g.shadowColor = "rgba(16,10,20,.5)"; g.shadowBlur = 12 * g.S; g.fillStyle = lin(g, 0, 440, 0, 462, ["#C98A4A", "#6E3A18"]); g.fillRect(326, 440, 148, 12); g.restore(); for (const x of [336, 464]) brass(g, x, 474, [[5, -22], [7, -16], [4, -8], [6, 0]]); tray(g, 400, 446, 132); bowl(g, 372, 440, 38, (x, y, w) => heap(g, x, y + 2, w, ["#5E2A16", "#7A3A1E", "#8E4A24"], 3.4, 34)); await bottle(g, 410, 440, 34, "#C9762E", d); await bottle(g, 432, 441, 27, "#A8324E", d); rose(g, 450, 436, 9, { c: RED });
    for (const s of [-1, 1]) { await lamp(g, 400 + s * 296, 486, 104, d); await lamp(g, 400 + s * 250, 470, 66, d); pot(g, 400 + s * 364, 492, 74, rose, [ROSE, IVORY, BLUSH, RED]); } petalsOn(g, 210, 446, 380, 48, 44, [ROSE, BLUSH, IVORY]); glow(g, 400, 330, 330, "#FFC070", 0.14); });

  // Walima: the table is laid in the garden, the pavilion lit behind it.
  J["fn-walima"] = scene(async (g, d) => { seed(211); await garden(g, "noor", { hor: 262, cw: 372, near: 120, far: 28, moon: [630, 112, 12], lights: [0.08], jets: [], wood: 2, cross: [[0.16, 0.05]], trees: [[150, 280, 150], [650, 280, 150], [98, 296, 196], [702, 296, 196], [40, 304, 224], [760, 304, 224]] }, d);
    // lanterns and jasmine on strings
    for (const [a, b, q] of [[[-10, 10], [268, 4], 44], [[268, 4], [532, 4], 50], [[532, 4], [810, 10], 44]]) { swag(g, a, b, q, 4.4, [MOGRA, MOGRA, MOGRA, ROSE]); for (const t of a[0] > 0 && b[0] < 800 ? [0.16, 0.84] : [0.2, 0.5, 0.8]) await lamp(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sin(t * PI) * q + (t === 0.5 ? 70 : 58), t === 0.5 ? 58 : 46, d, a[1] + (b[1] - a[1]) * t + sin(t * PI) * q); }
    // carpet, bolsters, the long cloth
    seed(212); carpet(g, 60, 336, 680, 60, ["#143E3A", "#7A1A34", "#E0B064"], { m: 9 }); for (const [x, c] of [[150, "#1F6B5A"], [274, "#A8324E"], [400, "#D9A84E"], [526, "#A8324E"], [650, "#1F6B5A"]]) bolster(g, x, 370, 112, 36, c);
    const T = [[108, 366], [692, 366], [772, 510], [28, 510]]; g.save(); g.shadowColor = "rgba(8,12,18,.6)"; g.shadowBlur = 18 * g.S; poly(g, T); g.closePath(); g.fillStyle = lin(g, 0, 366, 0, 500, ["#E6DDC8", "#FFFBEF", "#F3E8D2"]); g.fill(); g.restore();
    clipTo(g, () => { poly(g, T); g.closePath(); }, () => { const at = (t, v) => { const w = 584 + (744 - 584) * v; return [400 + (t - 0.5) * w, 366 + 144 * v]; }; poly(g, [at(0.03, 0), at(0.97, 0), at(0.97, 1), at(0.03, 1)]); g.closePath(); g.strokeStyle = "#C9973F"; g.lineWidth = 2; g.stroke(); poly(g, [at(0.05, 0.09), at(0.95, 0.09), at(0.95, 1), at(0.05, 1)]); g.closePath(); g.strokeStyle = "rgba(30,90,78,.75)"; g.lineWidth = 1.4; g.stroke(); for (let i = 0; i < 34; i++) { const [x, y] = at(0.045 + (i / 33) * 0.91, 0.05); star(g, x, y, 3.6, { c: [["#1F5E50", "#2F7A68", "#4F9A84"], ["#8E2340", "#B23E5A", "#D9708A"]][i % 2], n: 5 }); } poly(g, [at(0.2, 0.3), at(0.8, 0.3), at(0.82, 0.86), at(0.18, 0.86)]); g.closePath(); g.fillStyle = "#1F5E50"; g.fill(); g.strokeStyle = "#D9A84E"; g.lineWidth = 2.4; g.stroke(); clipTo(g, () => { poly(g, [at(0.2, 0.3), at(0.8, 0.3), at(0.82, 0.86), at(0.18, 0.86)]); g.closePath(); }, () => jali(g, 180, 400, 450, 90, 30, "#2F7A68", 1.4)); });
    // plates at the back
    const plate = (x, y, r) => { g.fillStyle = "rgba(60,40,30,.25)"; g.beginPath(); g.ellipse(x + 2, y + 3, r, r * 0.3, 0, 0, TAU); g.fill(); for (const [q, c] of [[1, "#D9A84E"], [0.93, "#FFFDF6"], [0.62, "#E6DCC8"], [0.58, "#FFFBF0"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * q, r * q * 0.3, 0, 0, TAU); g.fill(); } }; for (const x of [172, 286, 400, 514, 628]) { plate(x, 386, 26); g.fillStyle = "rgba(255,196,110,.9)"; g.fillRect(x + 33, 374, 9, 12); g.strokeStyle = "#D9A84E"; g.lineWidth = 1; g.strokeRect(x + 33, 371, 9, 15); }
    // biryani under its lid lifted, bread, fruit, sweets, tea
    seed(213); const handi = (x, y, w, lid) => { brass(g, x, y, [[w * 0.3, -w * 0.62], [w * 0.34, -w * 0.57], [w * 0.29, -w * 0.52], [w * 0.5, -w * 0.3], [w * 0.4, -w * 0.06], [w * 0.24, 0]]); if (lid) { brass(g, x, y - w * 0.6, [[1.4, -w * 0.3], [w * 0.05, -w * 0.25], [w * 0.03, -w * 0.21], [w * 0.2, -w * 0.13], [w * 0.31, -w * 0.02], [w * 0.31, 0]]); } };
    handi(240, 462, 92, 1); handi(566, 462, 92, 1);
    g.fillStyle = "rgba(10,20,18,.4)"; g.beginPath(); g.ellipse(404, 466, 104, 17, 0, 0, TAU); g.fill(); tray(g, 400, 466, 206); heap(g, 400, 456, 82, ["#F6DE9A", "#FFF3D0", "#F2B23E", "#FFFBEA", "#E98A2A"], 3.3, 620); for (let i = 0; i < 16; i++) leaf(g, 400 + rr(-58, 58), 446 - rr(0, 22), rr(-PI, 0), 9, { vein: 0, c: ["#2F6A3A", "#5E9A4E", "#9CC97A"] }); for (let i = 0; i < 12; i++) { const x = 400 + rr(-60, 60), y = 448 - rr(0, 20); brush(g, [[x, y], [x + 5, y - 2], [x + 9, y + 1]], 1.6, 0.8, "#8E3A1A", 0.9); }
    for (let i = 0; i < 5; i++) { const y = 480 - i * 5, x = 318 + [0, 3, -2, 2, 0][i]; g.fillStyle = "rgba(70,30,10,.55)"; g.beginPath(); g.ellipse(x + 1, y + 2.4, 33, 9, 0, 0, TAU); g.fill(); g.fillStyle = rad(g, x - 6, y - 4, 40, ["#FBDDA0", "#E0A052", "#A85E26"]); g.beginPath(); g.ellipse(x, y, 32, 8.6, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(110,54,20,.7)"; g.lineWidth = 0.9; g.stroke(); if (i === 4) for (let k = 0; k < 16; k++) { g.fillStyle = "rgba(130,66,24,.6)"; g.beginPath(); g.ellipse(x + rr(-22, 22), y + rr(-4.6, 4.6), 1.5, 0.7, 0, 0, TAU); g.fill(); } } bowl(g, 486, 476, 54, (x, y, w) => { heap(g, x, y, w, ["#A3182F", "#C2354F", "#E98A2A", "#8FA83E"], 7, 26); }); bowl(g, 146, 470, 50, (x, y, w) => heap(g, x, y, w, ["#FFF3DC", "#F6DDB0", "#E9C27A"], 6, 26)); bowl(g, 660, 470, 50, (x, y, w) => heap(g, x, y, w, ["#5E2A16", "#7A3A1E", "#94502A"], 4.6, 40));
    for (const x of [96, 706]) { pot(g, x, 500, 58, rose, [ROSE, IVORY, BLUSH, RED]); } petalsOn(g, 170, 478, 460, 20, 26, [ROSE, BLUSH]); glow(g, 400, 420, 360, "#FFC070", 0.16); });

  /** A courtyard with pierced screens: mehendi in green, mayun in yellow. */
  const yard = async (g, d, o) => { seed(o.sd); await garden(g, "subah", { hor: 292, cw: 260, near: 130, far: 16, trees: [[276, 304, 104], [524, 304, 104], [250, 314, 140], [550, 314, 140]] }, d);
    // light behind the screens at the sides
    for (const x of [96, 704]) { arch(g, x, 350, 136, 256, 0.42); g.fillStyle = lin(g, 0, 90, 0, 350, o.behind); g.fill(); clipTo(g, () => arch(g, x, 350, 136, 256, 0.42), () => { for (let k = 0; k < 16; k++) leaf(g, x + rr(-64, 64), 352, -PI / 2 + rr(-0.5, 0.5), rr(50, 150), { c: o.leaves }); jali(g, x - 68, 96, 136, 260, 27.2, "#7E8A72", 5); jali(g, x - 68.6, 95.2, 136, 260, 27.2, "#FFFBEF", 3.6); }); }
    seed(o.sd + 1); arcade(g, 0, 0, 800, 352, [[400, 360, 332, 306, 0.5], [96, 360, 136, 266, 0.42], [704, 360, 136, 266, 0.42]], STONE); cornice(g, 0, 26, STONE); tiles(g, 0, 348, 800, 152, "#FBF1DC", o.tile, { s: 60, d: 13 });
    // silk drawn to the sides of the middle arch
    for (const s of [-1, 1]) { const X = (x) => 400 + s * x, L = spl([[X(176), 40], [X(172), 160], [X(180), 236], [X(176), 352]], 8), R = spl([[X(14), 40], [X(96), 118], [X(158), 214], [X(146), 352]], 8); cloth(g, [...L, ...[...R].reverse()], o.silk, { sh: 7, n: 10, buti: 17, f: (t, v) => { const i = min(L.length - 1, Math.round(v * (L.length - 1))); return [L[i][0] + (R[i][0] - L[i][0]) * t, L[i][1] + (R[i][1] - L[i][1]) * t]; } }); brush(g, R, 4, 4, "#E9C468"); swag(g, [X(186), 230], [X(150), 224], 8, 6, o.flowers); strand(g, X(170), 236, 60, 6, o.flowers); }
    brush(g, [[212, 40], [588, 40]], 5, 5, "#C9973F"); swag(g, [214, 42], [400, 42], 24, 7, o.flowers); swag(g, [400, 42], [586, 42], 24, 7, o.flowers); for (const x of [214, 400, 586]) rose(g, x, 42, 14, { c: o.big }); await lamp(g, 400, 150, 58, d, 56);
    // the seat
    seed(o.sd + 2); g.save(); g.shadowColor = "rgba(50,34,16,.5)"; g.shadowBlur = 14 * g.S; g.shadowOffsetY = 6 * g.S; g.fillStyle = lin(g, 0, 372, 0, 396, ["#C98A4A", "#7A4418"]); g.fillRect(276, 372, 248, 20); g.restore(); for (const x of [288, 512]) brass(g, x, 410, [[7, -20], [9, -12], [5, -5], [8, 0]]); clipTo(g, () => box(g, 280, 376, 240, 12), () => jali(g, 280, 382, 240, 1, 12, "#F0CF86", 1.2)); cushionSeat(g, 400, 374, 226, o.seat); bolster(g, 400, 346, 156, 42, o.back); for (const s of [-1, 1]) bolster(g, 400 + s * 80, 358, 60, 30, o.sides); };
  J["fn-mehendi"] = scene(async (g, d) => { await yard(g, d, { sd: 221, behind: ["#BFE0C4", "#DDE8B0", "#8FBF8A"], leaves: ["#3E7A50", "#6FA56A", "#BCD68A"], tile: "#A9C49A", silk: "#3E8A5E", flowers: [MOGRA, MOGRA, GOLDF], big: IVORY, seat: "#2F7D5A", back: "#E0A62E", sides: "#C2355E" });
    seed(224); carpet(g, 178, 412, 444, 78, ["#1F5E4A", "#8E2340", "#EBBE62"], { m: 11 }); bolster(g, 240, 440, 82, 30, "#E0A62E"); bolster(g, 560, 440, 82, 30, "#C2355E"); henna(g, 400, 478, 1.02);
    pot(g, 60, 480, 84, rose, [ROSE, BLUSH, IVORY]); pot(g, 740, 480, 84, rose, [ROSE, BLUSH, IVORY]); await lamp(g, 132, 480, 84, d); await lamp(g, 668, 480, 84, d); petalsOn(g, 120, 400, 560, 94, 34, [ROSE, BLUSH, MOGRA]); });
  J["fn-mayun"] = scene(async (g, d) => { await yard(g, d, { sd: 231, behind: ["#FFF0C0", "#FBDD8A", "#E9B95A"], leaves: ["#6E8A3E", "#A9B454", "#E0D27A"], tile: "#EBC27A", silk: "#E3A21E", flowers: [GOLDF, GOLDF, MOGRA], big: CREAMR, seat: "#E8A317", back: "#F6D36A", sides: "#5E9A5A" });
    seed(234); carpet(g, 178, 412, 444, 78, ["#A8620E", "#D9961A", "#FFF0BE"], { m: 11 }); urli(g, 296, 482, 132, { fill: "#F2B01E", n: 0 }); g.fillStyle = rad(g, 284, 434, 60, ["#FFE98A", "#F2BC2A", "#D08E14"]); g.beginPath(); g.ellipse(296, 444, 54, 20, 0, PI, TAU); g.ellipse(296, 444, 54, 9, 0, 0, PI); g.fill(); urli(g, 470, 484, 150, { fill: "#4F8F8A", c: [GOLDF, MOGRA, ROSE, MOGRA] }); await bottle(g, 378, 480, 36, "#C9862E", d); brass(g, 586, 478, [[8, -46], [13, -42], [7, -34], [18, -18], [10, 0]]);
    pot(g, 60, 480, 84, marigold, [GOLDF, MG[3]]); pot(g, 740, 480, 84, marigold, [GOLDF, MG[3]]); await lamp(g, 132, 480, 84, d); await lamp(g, 668, 480, 84, d); petalsOn(g, 120, 400, 560, 94, 40, [GOLDF, MOGRA, GOLDF]); });

  /** An evening of music on a terrace over the garden; with henna in front when both share an evening. */
  const music = (sd, both) => scene(async (g, d) => { seed(sd); await garden(g, "noor", { hor: 250, cw: 330, cx: 400, near: 110, far: 22, moon: [630, 112, 11], lights: [0.1, 0.3], wood: 1.7, trees: [[190, 268, 130], [610, 268, 130], [150, 280, 170], [650, 280, 170], [84, 270, 130], [716, 270, 130], [30, 290, 200], [770, 290, 200]] }, d);
    seed(sd + 1); balustrade(g, 0, 344, 800, 46, { ...NIGHT, trim: "#EEF0E6", dusk: "#12403E" }); tiles(g, 0, 344, 800, 156, "#CDD3C6", "#6E8E86", { s: 60, d: 13 });
    for (const [a, b, q] of [[[-10, 14], [270, 4], 44], [[270, 4], [530, 4], 48], [[530, 4], [810, 14], 44]]) { swag(g, a, b, q, 4.4, [MOGRA, MOGRA, MOGRA, ROSE]); for (const t of a[0] > 0 && b[0] < 800 ? [0.16, 0.84] : [0.2, 0.5, 0.8]) await lamp(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sin(t * PI) * q + (t === 0.5 ? 68 : 56), t === 0.5 ? 56 : 45, d, a[1] + (b[1] - a[1]) * t + sin(t * PI) * q); }
    seed(sd + 2); carpet(g, 84, 376, 632, 112, both ? ["#143E3A", "#7A1A34", "#E0B064"] : ["#7A1A34", "#143E3A", "#E0B064"], { m: 16 }); bolster(g, 206, 400, 140, 42, "#1F6B5A"); bolster(g, 594, 400, 140, 42, "#1F6B5A"); bolster(g, 400, 396, 150, 42, "#D9A84E");
    if (both) henna(g, 272, 476, 1.35); else harmonium(g, 312, 474, 154); drum(g, 498, 474, 78, 60, ["#143E3A", "#1F6B5A", "#5EA08E", "#1F6B5A", "#143E3A"]); drum(g, 576, 477, 62, 64, ["#5E2A0C", "#A85A24", "#E0A05A", "#A85A24", "#5E2A0C"]);
    for (const s of [-1, 1]) { await lamp(g, 400 + s * 352, 486, 118, d); await lamp(g, 400 + s * 308, 398, 70, d); } petalsOn(g, 110, 402, 580, 84, 30, [ROSE, BLUSH, MOGRA]); glow(g, 400, 420, 380, "#FFC070", 0.14); });
  J["fn-music"] = music(241, false); J["fn-henna-music"] = music(251, true);

  // Any other function: the door of a house that expects guests.
  J["fn-door"] = scene(async (g, d) => { seed(261); marble(g, 0, 0, 800, 360, NIGHT); cornice(g, 0, 26, NIGHT);
    for (const s of [-1, 1]) { const x = 400 + s * 270; arch(g, x, 306, 108, 226, 0.46); g.fillStyle = lin(g, 0, 90, 0, 306, ["#12403E", "#1F5E54", "#C98A4A"]); g.fill(); clipTo(g, () => arch(g, x, 306, 108, 226, 0.46), () => { jali(g, x - 54, 82, 108, 230, 27, "#2F7A6A", 1.6); glow(g, x, 240, 110, "#FFC070", 0.5); g.save(); g.shadowColor = "rgba(6,20,22,.9)"; g.shadowBlur = 24; g.shadowOffsetX = 9; g.beginPath(); g.rect(x - 110, 30, 220, 330); archP(g, x, 306, 108, 226, 0.46); g.fill("evenodd"); g.restore(); }); gilt(g, (q) => { q.lineWidth = 2.6; arch(q, x, 306, 112, 230, 0.46); q.stroke(); q.lineWidth = 1.4; q.strokeRect(x - 68, 58, 136, 252); }, { sh: 2 }); await lamp(g, x, 304, 108, d); for (const f of [-1, 1]) inlay(g, x + f * 52, 78, 0.34, -f); }
    // the doorway
    g.save(); g.shadowColor = "rgba(8,22,24,.55)"; g.shadowBlur = 18 * g.S; g.shadowOffsetX = 6 * g.S; marble(g, 262, 36, 276, 322, STONE); g.restore(); g.fillStyle = css(STONE.lit); g.fillRect(262, 36, 276, 322); marble(g, 262, 36, 276, 322, STONE); const door = (l, e = 0) => arch(l, 400, 356, 204 + e, 280 + e * 0.6, 0.46);
    clipTo(g, () => door(g), () => { g.fillStyle = "#4A2412"; g.fillRect(290, 40, 220, 330); for (const s of [-1, 1]) { const x0 = s < 0 ? 298 : 401.5, w = 100.5; g.fillStyle = lin(g, x0, 0, x0 + w, 0, s < 0 ? ["#8E4A24", "#B26A38", "#7A3A1A"] : ["#B26A38", "#8E4A24", "#6A3016"]); g.fillRect(x0, 40, w, 320); for (let i = 0; i < 26; i++) brush(g, [[x0 + rr(2, w - 2), 40], [x0 + rr(2, w - 2), 360]], 1, 1, i % 2 ? "#D99A60" : "#4A2010", 0.16);
        for (const [y, h] of [[96, 96], [204, 96], [312, 34]]) { const a = x0 + 12, b = w - 24; g.fillStyle = "rgba(50,16,6,.55)"; g.fillRect(a - 2, y - 2, b + 4, h + 4); g.fillStyle = lin(g, 0, y, 0, y + h, ["#7A3A1C", "#A05A30"]); g.fillRect(a, y, b, h); clipTo(g, () => box(g, a, y, b, h), () => { jali(g, a + b / 6, y + b / 6, b, h, b / 3, "#3E1A0C", 3.4); jali(g, a + b / 6, y + b / 6 - 0.8, b, h, b / 3, "#D9A04E", 1.8); }); for (let j = 0; j < Math.round(h / (b / 3)); j++) for (let i = 0; i < 3; i++) { g.fillStyle = rad(g, a + b / 6 + (i * b) / 3 - 1, y + b / 6 + (j * b) / 3 - 1, 5, ["#FFF0B8", "#B87A24"]); g.beginPath(); g.arc(a + b / 6 + (i * b) / 3, y + b / 6 + (j * b) / 3, 3, 0, TAU); g.fill(); } } g.strokeStyle = "#E2B252"; g.lineWidth = 3; g.beginPath(); g.arc(400 + s * 10, 252, 9, 0, TAU); g.stroke(); }
      g.fillStyle = "rgba(40,8,4,.75)"; g.fillRect(398.6, 40, 2.8, 320); g.save(); g.shadowColor = "rgba(30,10,4,.95)"; g.shadowBlur = 28; g.shadowOffsetX = 10; g.shadowOffsetY = 10; g.beginPath(); g.rect(200, 0, 400, 420); archP(g, 400, 356, 204, 280, 0.46); g.fill("evenodd"); g.restore(); });
    gilt(g, (l) => { l.lineWidth = 5; door(l); l.stroke(); l.lineWidth = 2; l.strokeRect(269, 43, 262, 316); }, { sh: 3 }); for (const s of [-1, 1]) inlay(g, 400 + s * 112, 62, 0.72, -s);
    // roses and jasmine over the door
    seed(263); swag(g, [262, 44], [400, 44], 20, 6, [MOGRA, MOGRA, ROSE]); swag(g, [400, 44], [538, 44], 20, 6, [MOGRA, MOGRA, ROSE]); for (const s of [-1, 1]) { strings(g, 400 + s * 138 - 9, 400 + s * 138 + 9, 48, (t) => 96 + 44 * sin(t * PI), 9, 4.6); for (let i = 0; i < 5; i++) leaf(g, 400 + s * 138, 44, i * 1.3, 24, {}); rose(g, 400 + s * 138, 44, 14, { c: ROSE }); } rose(g, 400, 46, 13, { c: BLUSH });
    tiles(g, 0, 352, 800, 148, "#E3E2D4", "#8FA89E", { s: 60, d: 13 }); for (const [w, y, h] of [[330, 356, 14], [392, 370, 16], [460, 386, 18]]) { g.save(); g.shadowColor = "rgba(20,30,30,.5)"; g.shadowBlur = 10 * g.S; g.shadowOffsetY = 3 * g.S; g.fillStyle = lin(g, 0, y, 0, y + h, ["#FFFDF4", "#EDE6D6", "#B9BCAE"]); g.fillRect(400 - w / 2, y, w, h); g.restore(); }
    for (const s of [-1, 1]) { for (const [dx, y, h] of [[146, 370, 40], [178, 386, 48], [212, 404, 58]]) await lamp(g, 400 + s * dx, y, h, d); pot(g, 400 + s * 300, 446, 92, rose, [ROSE, IVORY, BLUSH, RED]); } clipTo(g, () => { poly(g, [[322, 404], [478, 404], [548, 500], [252, 500]]); }, () => { for (let i = 0; i < 6; i++) carpet(g, 240, 404 + i * 17, 320, 17, ["#143E3A", "#1F5E50", "#E0B064"], { m: 5, fringe: 0 }); }); for (const s of [-1, 1]) brush(g, [[400 + s * 78, 404], [400 + s * 148, 500]], 3, 5, "#D9A84E"); petalsOn(g, 90, 410, 620, 84, 34, [ROSE, BLUSH, MOGRA]); glow(g, 400, 420, 320, "#FFC070", 0.12); });

  /* The border: gold cartouches linked by eight-pointed stars, a flower in each, as on the margin of an album page. */
  const EDGE = { noor: { a: ROSE, b: MOGRA, c: BLUSH, leaf: ["#2F6A4E", "#6FA57C", "#BCD9A8"], gold: "#D9AE58" }, gulab: { a: MOGRA, b: ["#C9507A", "#F3A3B4", "#FFE6E4"], c: CREAMR, leaf: ["#5E7A4A", "#93A870", "#D3DCA6"], gold: "#E3B563" }, subah: { a: ROSE, b: MOGRA, c: ["#C98A3E", "#F0C27A", "#FFF0D0"], leaf: ["#2F6A4E", "#6FA57C", "#CBE0AE"], gold: "#C9973F" } };
  for (const [name, p] of Object.entries(EDGE)) J["border-" + name] = () => { const B = 128, N = 640, S = 2, g = mk(N * S, N * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0);
    const line = (path, w = 2.6) => { g.strokeStyle = css(dark(p.gold, 0.45)); g.lineWidth = w + 1.4; path(); g.stroke(); g.strokeStyle = css(p.gold); g.lineWidth = w; path(); g.stroke(); g.strokeStyle = css(lite(p.gold, 0.6), 0.8); g.lineWidth = w * 0.3; path(); g.stroke(); };
    const cart = (x, y, w, h) => () => { const a = w / 2, b = h / 2; g.beginPath(); g.moveTo(x - a, y); g.bezierCurveTo(x - a * 0.84, y - b * 0.1, x - a * 0.86, y - b * 0.62, x - a * 0.56, y - b * 0.7); g.bezierCurveTo(x - a * 0.34, y - b * 0.74, x - a * 0.16, y - b * 0.8, x, y - b); g.bezierCurveTo(x + a * 0.16, y - b * 0.8, x + a * 0.34, y - b * 0.74, x + a * 0.56, y - b * 0.7); g.bezierCurveTo(x + a * 0.86, y - b * 0.62, x + a * 0.84, y - b * 0.1, x + a, y); g.bezierCurveTo(x + a * 0.84, y + b * 0.1, x + a * 0.86, y + b * 0.62, x + a * 0.56, y + b * 0.7); g.bezierCurveTo(x + a * 0.34, y + b * 0.74, x + a * 0.16, y + b * 0.8, x, y + b); g.bezierCurveTo(x - a * 0.16, y + b * 0.8, x - a * 0.34, y + b * 0.74, x - a * 0.56, y + b * 0.7); g.bezierCurveTo(x - a * 0.86, y + b * 0.62, x - a * 0.84, y + b * 0.1, x - a, y); g.closePath(); };
    const eight = (x, y, r) => () => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU - PI / 2, q = i % 2 ? r * 0.76 : r; g[i ? "lineTo" : "moveTo"](x + cos(a) * q, y + sin(a) * q); } g.closePath(); };
    const spray = (x, y, k, big, small) => { for (const s of [-1, 1]) { const q = spl([[x, y + 4], [x + s * 22, y + 11 * k], [x + s * 42, y - 2 * k], [x + s * 58, y + 1]]); brush(g, q, 2.4, 1.2, p.leaf[1]); for (const [i, a] of [[6, -0.9], [9, 0.8], [14, -0.8], [19, 0.8], [23, -0.6]]) if (q[i]) leaf(g, q[i][0], q[i][1], s > 0 ? a : PI - a, 17, { wr: 0.42, sh: 1.5, c: p.leaf }); star(g, x + s * 40, y - 3 * k, 10, { c: small, a: 0.3, eye: "#E8D27A" }); bud(g, x + s * 58, y + 1, s > 0 ? 0 : PI, 14, big); } for (const a of [0.7, 2.44, -0.7, -2.44]) leaf(g, x, y, a, 32, { wr: 0.42, sh: 2, c: p.leaf }); rose(g, x, y, 21, { c: big }); };
    for (let r = 0; r < 4; r++) { g.save(); g.translate(N / 2, N / 2); g.rotate((r * PI) / 2); g.translate(-N / 2, -N / 2); g.save(); g.beginPath(); g.rect(B, 0, N - 2 * B, B); g.clip(); const M2 = B / 2 + 1, P = (N - 2 * B) / 2;
      for (let k = 0; k < 2; k++) { const x = B + (k ? 299 : 85); line(cart(x, M2, 170, 86)); seed(80 + k); spray(x, M2, k ? -1 : 1, k ? p.c : p.a, p.b); } for (const x of [B, N - B]) { g.fillStyle = css(p.gold); g.beginPath(); g.arc(x, M2, 4.6, 0, TAU); g.fill(); } for (const k of [1]) { const x = B + P * k; line(eight(x, M2, 20), 2.2); star(g, x, M2, 11, { c: k % 2 ? p.a : p.b, n: 8, eye: "#E8D27A" }); for (const s of [-1, 1]) { g.fillStyle = css(p.gold); g.beginPath(); g.arc(x, M2 + s * 34, 3, 0, TAU); g.fill(); leaf(g, x, M2 + s * 30, (s * PI) / 2 - 0.7, 14, { c: p.leaf, vein: 0 }); leaf(g, x, M2 + s * 30, (s * PI) / 2 + 0.7, 14, { c: p.leaf, vein: 0 }); } } g.restore();
      // the corner: a large star
      g.save(); g.beginPath(); g.rect(0, 0, B, B); g.clip(); line(eight(65, 65, 47)); line(eight(65, 65, 38), 1.4); seed(90); for (let i = 0; i < 8; i++) leaf(g, 65, 65, (i / 8) * TAU + 0.39, 33, { wr: 0.4, sh: 2, c: p.leaf }); rose(g, 65, 65, 20, { c: p.a }); for (const [x, y] of [[20, 20], [110, 20], [20, 110], [110, 110]]) star(g, x, y, 9, { c: p.b, eye: "#E8D27A" }); g.restore(); g.restore(); }
    relief(g, { r: [[1, 0]], lum: 7, lr: 1, amb: 0.7, dif: 0.4, spec: 0.12, pow: 10 }); g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(B, B, N - 2 * B, N - 2 * B); return shrink(g, N); };
  void PINK; void RED; void max; void abs; void blade; void prof; void pillar;
  return J;
}

export const draw = [parts, carved, painted];
