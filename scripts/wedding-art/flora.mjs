/* What the church (chapel.mjs) and the garden (garden.mjs) share: roses, eucalyptus, candles, lanterns, strings of lights, arches
   of any height, a gown and a suit, the letter, the flower border. Runs in the page before the theme's own functions: window.FL.
   Carved things take a Board, painted ones (names ending in P) a 2D context. */
export function flora() {
  const { Board, light, hex, mix3, clamp, ss, rnd, fbm, noise, along, circle, rect, rrect } = window.S, A = window.ART, { leaf, petal, blossom, vine, flame, marble, GOLDS, BR, f1 } = A;
  const P = window.PAINT, { mk, css, lin, rad, brush, blade, spl, prof, seed, rr, pick, dark, lite, relief, shrink, layer, clipTo, poly } = P, { sin, cos, PI, sqrt, atan2, abs, min, max, floor } = Math, TAU = PI * 2;

  /* ---- arches: any width and rise. rise = half the width is a round arch, more is pointed. d: that much wider all round. ---- */
  const arcPts = (x, y, w, h, rise, d = 0, n = 22) => {
    const a = w / 2, R = (a * a + rise * rise) / (2 * a), c = R - a, sy = y - h + rise, r = R + d, top = Math.acos(clamp(c / r, -1, 1)), L = [];
    for (let i = 0; i <= n; i++) { const t = (i / n) * top; L.push([x + c - r * cos(t), sy - r * sin(t)]); }
    return [L, L.slice(0, -1).reverse().map(([p, q]) => [2 * x - p, q]), sy, a + d];
  };
  /** kind: "" closed down to y, "open" the same without the sill, "arc" only the curve. */
  const arch = (x, y, w, h, rise, d = 0, kind = "") => { const [L, R, , a] = arcPts(x, y, w, h, rise, d), q = [...L, ...R].map((p) => f1(p[0]) + " " + f1(p[1])).join("L"); return kind === "arc" ? "M" + q : `M${f1(x - a)} ${y}L${q}L${f1(x + a)} ${y}${kind ? "" : "Z"}`; };

  /* ---- carved flowers ---- */
  const RC = { ivory: ["#B99C6A", "#F3E4C6", "#FFFCF3"], white: ["#B4B79A", "#F4F1E4", "#FFFFFF"], blush: ["#A85A5C", "#EDB9B0", "#FFEDE6"], pink: ["#8A2C4E", "#DC7F98", "#FBD3D6"], coral: ["#9A3420", "#E88A66", "#FFD2B4"], lilac: ["#5E3E86", "#B193CE", "#EBDDF4"], wine: ["#3E0716", "#96203C", "#D9626E"], blue: ["#33507E", "#8FAAD0", "#E2ECF6"] };
  const GR = [["#2C4A34", "#7E9A68"], ["#35553F", "#93AB7E"], ["#28483A", "#6E9474"]], EU = [["#4E6C5E", "#A3BBA6"], ["#5B786A", "#B5C9B4"], ["#46665A", "#93AF9C"]];
  /** A garden rose: rings of cupped petals, tight in the middle. */
  function rose(b, x, y, r, o = {}) {
    const c = o.c ?? RC.ivory, sd = o.seed ?? x * 0.31 + y * 0.77, k = r * b.kk(), rings = k > 26 ? [[1, 6, 0, 1.02], [0.82, 5, 0.17, 1.08], [0.64, 5, 0.33, 1.04], [0.47, 4, 0.47, 1.1], [0.32, 3, 0.59, 1.25], [0.19, 3, 0.68, 1.3]] : k > 11 ? [[1, 5, 0, 1.12], [0.74, 5, 0.22, 1.05], [0.5, 4, 0.42, 1.08], [0.28, 3, 0.58, 1.25]] : [[1, 5, 0, 1.15], [0.62, 4, 0.3, 1.1], [0.3, 3, 0.5, 1.2]];
    b.at(x, y, { z: o.z ?? 0, rot: sd * 57 }, () => {
      b.piece(circle(0, 0, r * 0.75), { h: r * 0.3, m: "petal", c: c[0] });
      rings.forEach(([q, n, z, wd], i) => { for (let j = 0; j < n; j++) {
        const l = r * q * (0.95 + 0.1 * rnd(j, i + sd)), w = l * wd;
        b.at(0, 0, { rot: (j * 360) / n + i * 37 + 9 * rnd(j, i * 3 + sd) }, () => b.piece(`M0 0C${f1(w * 0.42)} ${f1(-l * 0.1)} ${f1(w * 0.74)} ${f1(-l * 0.62)} ${f1(w * 0.44)} ${f1(-l * 0.9)}Q${f1(w * 0.2)} ${f1(-l * 1.05)} 0 ${f1(-l * 0.98)}Q${f1(-w * 0.2)} ${f1(-l * 1.05)} ${f1(-w * 0.44)} ${f1(-l * 0.9)}C${f1(-w * 0.74)} ${f1(-l * 0.62)} ${f1(-w * 0.42)} ${f1(-l * 0.1)} 0 0Z`, { z: z * r, h: r * 0.07, r: r * 0.07, m: "petal", c: (u, v) => { const t = -v / l; return t < 0.7 ? mix3(c[0], c[1], ss(0.3, 0.72, t)) : mix3(c[1], c[2], ss(0.7, 1, t)); }, add: (u, v) => r * (0.26 * ss(0.25, 0.86, -v / l) - 0.13 * ss(0.86, 1.05, -v / l) + 0.07 * (u / w)) }));
      } });
    });
  }
  /** Eucalyptus: round grey-green leaves in pairs. */
  function euca(b, x, y, rot, l, o = {}) {
    b.at(x, y, { rot, z: o.z ?? 0 }, () => { const n = o.n ?? 6, c = o.c ?? EU[floor(rnd(x, y) * 3)], bend = (o.b ?? (rnd(y, x) - 0.5) * 0.7) * l, at = (t) => [bend * t * t, -l * t];
      b.piece(`M0 0Q0 ${f1(-l * 0.5)} ${f1(bend)} ${f1(-l)}`, { w: 1.3, h: 1, m: "leaf", c: "#7A6A4C" });
      for (let i = 1; i <= n; i++) { const t = i / n, [px, py] = at(t), s = l * 0.2 * (1.25 - t * 0.6); for (const sd of i === n ? [0] : [-1, 1]) b.at(px, py, { rot: (2 * bend * t / l) * 57 + sd * (66 - t * 26), z: 0.6 + (i % 2) * 0.7 }, () => b.piece(`M0 0C${f1(s * 0.6)} ${f1(-s * 0.16)} ${f1(s * 0.56)} ${f1(-s * 1.02)} 0 ${f1(-s * 1.1)}C${f1(-s * 0.56)} ${f1(-s * 1.02)} ${f1(-s * 0.6)} ${f1(-s * 0.16)} 0 0Z`, { h: s * 0.14, p: "soft", m: "leaf", rough: 0.6, c: (u, v) => mix3(c[0], c[1], 0.35 + 0.65 * ss(-s, s, u - v - s * 0.4)), add: (u, v) => -s * 0.05 * Math.exp(-abs(u) / (s * 0.05)) + s * 0.2 * (-v / s) })); } });
  }
  /** Flowers and leaves along a path, as a florist would wire them. o: r flower size, w how far they stray, cs colours, full (t) => 0..1.2
      thickness along the way, gap, z, small (share of small blossoms), seed. */
  function garland(b, path, o) {
    const pts = along(path, o.gap ?? o.r * 1.35), n = pts.length, z = o.z ?? 40, sd = o.seed ?? 1, F = o.full ?? (() => 1), w = o.w ?? o.r;
    const spot = (p, i, k, amt) => { const d = (rnd(i, k + sd) - 0.5) * 2 * w * amt; return [p.x - sin(p.a) * d, p.y + cos(p.a) * d]; };
    b.piece(path, { w: 2.4, h: 2, z: z - 3, m: "leaf", c: "#4A5A3A" });
    pts.forEach((p, i) => { const f = F(i / n); if (f < 0.12) return; const an = (p.a * 180) / PI + 90;
      for (const s of [-1, 1]) { const [x, y] = spot(p, i, s, 0.5 * f), q = o.r * (1.9 + 1.5 * rnd(i, 5 + s)) * (0.55 + 0.45 * f); if (rnd(i, 8 + s + sd) < (o.euca ?? 0.45)) euca(b, x, y, an + s * (38 + 60 * rnd(i, 9 + s)) + 180 * (rnd(i, 11) > 0.7), q * 1.25, { z: z - 1.5, n: 5 }); else leaf(b, x, y, an + s * (40 + 70 * rnd(i, 12 + s)), q, q * 0.44, { z: z - 1, c: GR[i % 3][0], c2: GR[i % 3][1], lift: q * 0.16 }); } });
    pts.forEach((p, i) => { const f = F(i / n), u = rnd(i, 21 + sd); if (f < 0.2) return; const [x, y] = spot(p, i, 22, f * 0.8), c = o.cs[floor(rnd(i, 24 + sd) * o.cs.length)];
      if (u < (o.small ?? 0.34)) { blossom(b, x, y, o.r * (0.5 + 0.25 * rnd(i, 25)) * (0.6 + 0.4 * f), { z: z + 2, c: [c[1], c[2]], rot: u * 360 }); return; }
      rose(b, x, y, o.r * (0.62 + 0.72 * Math.pow(rnd(i, 26 + sd), 1.4)) * (0.45 + 0.6 * f), { z: z + 1 + rnd(i, 27) * 3, c, seed: i + sd }); });
  }
  /** A loose bunch round a point: list of [dx, dy, r, colour]. */
  const bunch = (b, x, y, L, o = {}) => { const z = o.z ?? 40; for (let i = 0; i < (o.leaves ?? 9); i++) { const a = -180 + (360 * i) / (o.leaves ?? 9) + 20 * rnd(i, x), l = (o.l ?? 26) * (0.8 + 0.5 * rnd(i, y)); i % 2 ? euca(b, x, y, a, l * 1.2, { z: z - 2, n: 5 }) : leaf(b, x, y, a, l, l * 0.42, { z: z - 1, c: GR[i % 3][0], c2: GR[i % 3][1], lift: 3 }); } for (const [dx, dy, r, c] of L) r < 5 ? blossom(b, x + dx, y + dy, r, { z: z + 3, c: [c[1], c[2]] }) : rose(b, x + dx, y + dy, r, { z: z + 2, c }); };

  /* ---- light: candles, lanterns, strings of lamps. `fl` remembers where they burn: x, y, size ---- */
  function candle(b, x, y, h, r, z, fl) {
    b.at(x, y, { z }, () => {
      b.lathe(-h, 0, (v) => r * (v < -h + 1.5 ? 0.95 : 1), { m: [0, 0.5, 0.9], c: (th, v) => mix3("#FFE3AC", "#FFF6E2", ss(-h, -h * 0.35, v)), glow: (th, v) => 0.34 * ss(-h * 0.35, -h, v), flat: 0.8 });
      b.piece(`M${-r} ${-h}Q0 ${f1(-h - r * 0.42)} ${r} ${-h}Q0 ${f1(-h + r * 0.42)} ${-r} ${-h}Z`, { h: 1, z: r * 0.8, mode: "over", m: [0, 0.4, 0.9], c: "#FFDFA0", emit: 0.5 });
      b.piece(`M0 ${-h}V${-h - 5}`, { w: 1, h: 1, z: r * 0.8 + 1, m: "cloth", c: "#4A2A18" }); flame(b, 0, -h - 3, 0.5, r * 0.8 + 2);
    }); fl?.push([x, y - h - 12, 0.9]); }
  /** A brass lantern with a candle in it; y is its foot, s = 1 is 46 high. */
  function lantern(b, x, y, s, z, fl) {
    b.at(x, y, { s, z }, () => {
      b.piece(rrect(-13, -34, 26, 32, 1), { h: 1, z: 2, m: [0, 0.2, 0], c: "#FFB765", glow: (u, v) => 0.2 + 0.75 * Math.exp(-((u / 9) ** 2) - (((v + 15) / 13) ** 2)) });
      b.at(0, -3, () => { b.lathe(-12, 0, () => 5, { m: [0, 0.5, 0.9], c: "#FFF0D2", z: 3, emit: 0.35 }); }); flame(b, 0, -15, 0.42, 9);
      for (const u of [-13, 0, 13]) b.piece(`M${u} -35V-2`, { w: u ? 2.6 : 1.1, h: u ? 3 : 1.4, z: u ? 10 : 12, ...BR }); b.piece(rrect(-16, -4, 32, 5, 1.6), { h: 4, z: 9, ...BR }); b.piece("M-16 -34H16L8 -43H-8Z", { h: 4, r: 3, z: 9, ...BR }); b.piece(rect(-16.5, -35.5, 33, 2.4), { h: 3, z: 12, ...GOLDS }); b.piece(circle(0, -47, 4), { w: 1.4, h: 1.6, z: 10, ...GOLDS });
    }); fl?.push([x, y - 20 * s, s]); }
  /** A string of small lamps hanging from p to q. */
  function lights(b, p, q, sag, n, r, z, fl) {
    const at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + sag * 4 * t * (1 - t)]; let d = ""; for (let i = 0; i <= 40; i++) d += (i ? "L" : "M") + at(i / 40).map(f1).join(" ");
    b.piece(d, { w: r * 0.36, h: r * 0.3, z, m: "cloth", c: "#5E4632" });
    for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); b.piece(rect(x - r * 0.3, y, r * 0.6, r * 0.8), { ...BR, h: r * 0.4, z: z + r * 0.2 }); b.ball(x, y + r * 1.55, r, { m: [0, 0.2, 0], c: "#FFD48A", emit: 1.5, z: z + r * 0.2 }); fl?.push([x, y + r * 1.55, r]); } }

  /* ---- stone in courses, a wall of blocks: still between y0 and y1, where a phone stretches the picture ---- */
  const ashlar = (c, vein, o = {}) => { const m = marble(c, vein, 0.02, 0.18), h = o.bh ?? 27, w = o.bw ?? 58, off = o.off ?? 0, [y0, y1] = o.still ?? [1e6, 1e6], q = (v) => ss(y0 - 10, y0, v) * (1 - ss(y1, y1 + 10, v)), dk = hex(o.dark ?? vein);
    return { c: (u, v) => { const r = floor((v - off) / h), k = floor(u / w + (r % 2 ? 0.5 : 0)), a = m(u, v), t = (1 - q(v)) * 0.2 * rnd(r * 7 + k, 3); return [0, 1, 2].map((i) => a[i] * (1 - t) + dk[i] * t); },
      add: (u, v) => { const r = floor((v - off) / h), fy = v - off - r * h, fu = u / w + (r % 2 ? 0.5 : 0), fx = (fu - floor(fu)) * w, d = min(fy, h - fy, fx, w - fx); return -1.5 * (1 - ss(0.2, 1.7, d)) * (1 - q(v)); } }; };
  /** Leaves and flowers cut in stone. */
  const stoneRose = (b, x, y, r, st, z) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) b.at(x, y, { rot: i * 72 + k * 36, z: z + k * r * 0.13 }, () => { const l = r * (1 - k * 0.28), w = l * 1.05; b.piece(`M0 0C${w * 0.6} ${-l * 0.2} ${w * 0.7} ${-l * 0.9} 0 ${-l}C${-w * 0.7} ${-l * 0.9} ${-w * 0.6} ${-l * 0.2} 0 0Z`, { ...st, add: undefined, h: r * 0.1, r: r * 0.1, z: 0, add: (u, v) => r * 0.2 * Math.pow(max(0, -v / l), 1.6) }); }); b.ball(x, y, r * 0.17, { ...GOLDS, z: z + r * 0.4 }); };
  /** Four rounded lobes in a ring, as in church stonework. */
  const quatre = (x, y, r) => { const q = r * 0.5, a = r * 0.52; return [[0, -a], [a, 0], [0, a], [-a, 0]].map(([p, s]) => circle(x + p, y + s, q)).join(""); };

  /* ---- a shrub or the crown of a tree: a leafy ball ---- */
  function bush(b, x, y, rx, ry, o = {}) {
    const c = o.c ?? ["#22402F", "#5E8658"], n = o.n ?? 90, z = o.z ?? 0; b.at(x, y, { z }, () => {
      b.at(0, 0, { sx: rx / ry }, () => b.lathe(-ry, ry, (v) => sqrt(max(0, ry * ry - v * v)) * (0.92 + 0.12 * fbm(v * 0.09 + x, y, 2)), { m: "leaf", rough: 0.7, flat: 0.5, c: (th, v) => mix3(c[0], c[1], 0.1 + 0.5 * fbm(th * 4 + x, v * 0.08, 3)), add: (th, v) => ry * 0.12 * fbm(th * 5, v * 0.16 + x, 3) }));
      for (let i = 0; i < n; i++) { const a = rnd(i, x) * TAU, q = sqrt(rnd(i, y)) * 0.97, l = (o.l ?? ry * 0.17) * (0.7 + 0.6 * rnd(i, 3)), u = cos(a) * q * rx, v = sin(a) * q * ry; leaf(b, u, v, (a * 180) / PI + 90 + (rnd(i, 6) - 0.5) * 100, l, l * 0.5, { z: ry * 0.5 * sqrt(max(0, 1 - q * q)) + ry * 0.07, c: c[0], c2: mix3(c[1], "#C9D6A0", 0.3 * rnd(i, 7)), h: l * 0.1, lift: l * 0.3 }); }
      if (o.fl) for (let i = 0; i < (o.nf ?? 16); i++) { const a = rnd(i, 31 + x) * TAU, q = sqrt(rnd(i, 32 + y)) * 0.86; rose(b, cos(a) * q * rx, sin(a) * q * ry, (o.fr ?? ry * 0.13) * (0.8 + 0.5 * rnd(i, 33)), { c: o.fl[i % o.fl.length], z: ry * 0.5 * sqrt(max(0, 1 - q * q)) + ry * 0.12 }); } }); }
  /** A cypress, dark and slim; y its foot. */
  const cypress = (b, x, y, h, o = {}) => { const w = h * (o.w ?? 0.105), c = o.c ?? ["#1D3A30", "#52785A"]; b.at(x, y, { z: o.z ?? 0 }, () => { b.lathe(-h, 0, (v) => { const q = -v / h; return w * Math.pow(max(0, sin(PI * Math.pow(q, 0.55))), 0.72) * (0.9 + 0.2 * noise(v * 0.1, x)) + 1.5; }, { m: "leaf", rough: 0.75, flat: 0.8, c: (th, v) => mix3(c[0], c[1], fbm(th * 5 + x, v * 0.05, 3)), add: (th, v) => w * 0.34 * fbm(th * 6 + v * 0.02, v * 0.11 + x, 3) }); }); };

  /* ---- clothes: white, tinted by the page ---- */
  const CL = { m: "cloth", c: "#F4F1EC" }, GP = { ...GOLDS, rough: 0.4, mode: "paint", h: 0.8 };
  const hanger = (b, w) => { b.piece("M0 -16C8 -20 8 -30 0 -30C-6 -30 -8 -25 -6 -21", { ...GOLDS, w: 2, h: 1.8, z: 6 }); b.piece(`M${-w} 4Q${-w * 0.4} -12 0 -14Q${w * 0.4} -12 ${w} 4`, { ...GOLDS, w: 3.4, h: 3, z: 3 }); };
  /** An evening gown: 150 x 218. */
  function gown(b) { b.at(75, 34, () => { hanger(b, 24);
    const top = 44, bot = 176, hw = (v) => 15.5 + 50 * Math.pow(ss(top - 34, bot + 34, v), 1.25), fold = (u, v) => { const x = u / hw(v), q = ss(top, bot, v); return (0.8 + 7.5 * q) * abs(sin(x * 7 + 0.5)) + 1.8 * q * sin(x * 13 + v * 0.01); };
    let d = ""; for (let i = 0; i <= 24; i++) { const v = top + ((bot - top) * i) / 24; d += (i ? "L" : "M") + f1(-hw(v)) + " " + f1(v); } for (let i = 0; i <= 30; i++) { const x = -1 + i / 15; d += "L" + f1(x * hw(bot)) + " " + f1(bot + 7 * (1 - x * x) + 1.6 * cos(x * 14)); } for (let i = 24; i >= 0; i--) { const v = top + ((bot - top) * i) / 24; d += "L" + f1(hw(v)) + " " + f1(v); }
    b.piece(d + "Z", { ...CL, h: 8, r: 10, z: 3, add: fold });
    for (const s of [-1, 1]) b.piece(`M${s * 9} 8Q${s * 13} -4 ${s * 17} -9`, { ...CL, w: 3.4, h: 3, z: 5 });
    b.piece("M-19 9Q-12 1 -7 7Q-3 12 0 13Q3 12 7 7Q12 1 19 9C20 20 17 32 15.8 45Q0 50 -15.8 45C-17 32 -20 20 -19 9Z", { ...CL, h: 9, r: 9, z: 5, add: (u, v) => 1.7 * Math.exp(-(((abs(u) - 9.5) / 6.5) ** 2) - ((v - 18) / 8) ** 2) + 0.9 * sin((u * 0.7 + v * 0.5) * 0.9) * ss(20, 28, v) });
    b.piece("M-16 41Q0 46 16 41V47Q0 52 -16 47Z", { ...GP });
    // small gold leaves on the bodice, thinning down the skirt
    const sprig = (x, y, s, r) => b.at(x, y, { s, rot: r }, () => { for (const k of [-38, 0, 38]) b.at(0, 0, { rot: k }, () => b.piece(petal(7, 3.6), GP)); });
    for (const [x, y] of [[-10, 18], [10, 18], [0, 22], [-6, 29], [6, 29], [0, 37], [-11, 36], [11, 36]]) sprig(x, y, 0.62, 0);
    for (let r = 0; r < 7; r++) { const v = 58 + r * 17, n = 3 + (r >> 1); for (let i = 0; i < n; i++) { const x = (-1 + (2 * (i + 0.5)) / n) * 0.88; if (rnd(r, i) < 0.12) continue; sprig(x * hw(v), v + 5 * (1 - x * x) * ss(top, bot, v), 0.78, x * 18); } }
  }); }
  /** A two-piece suit with a tie: 124 x 214. */
  function suit(b) { b.at(62, 34, () => { hanger(b, 34); const lap = (u, v) => 0.8 * sin(v * 0.16 + u * 0.1) * ss(30, 70, v);
    // trousers, folded behind
    b.piece("M-19 70H19L17 166Q0 170 -17 166Z", { ...CL, h: 5, r: 4, z: 1, add: (u) => 1.6 * Math.exp(-(((abs(u) - 8.5) / 1.4) ** 2)) - 1.6 * Math.exp(-((u / 1.1) ** 2)) });
    for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => { b.piece("M25 1C38 4 45 12 47 26C50 50 50 78 48 106L33 105C32 78 31 54 27 36Z", { ...CL, h: 9, r: 9, z: 4, add: lap }); for (let i = 0; i < 3; i++) b.ball(44 - i * 0.3, 88 + i * 5.4, 1.4, { ...GOLDS, on: true, z: 1 }); });
    // shirt front and tie: lighter than the cloth, so it stays pale when tinted
    b.piece("M-13 -7Q0 -2 13 -7L13 58H-13Z", { m: "cloth", c: "#FFFFFF", h: 4, r: 3, z: 6 });
    for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => {
      b.piece("M12 -8L31 1C35 30 33 52 34 72C36 92 37 104 37 116Q22 123 5 116L-1 60L1 56L15 26Z", { ...CL, h: 9, r: 11, z: s > 0 ? 8 : 7, add: lap });
      b.piece("M11.6 -9L20 -3L26 17L19 21L22 27L1 57C4 38 10 14 10 2Z", { ...CL, h: 3, r: 1.8, z: 17 }); b.piece("M19 21L22 27", { w: 0.9, h: 1, mode: "cut" });
      b.piece("M17 82L31 80L31.6 86L17.4 88Z", { ...CL, h: 1.6, r: 1.2, z: 17 }); });
    b.piece("M-4 0H4L3 7H-3Z M-3 7H3L5.4 44L0 51L-5.4 44Z", { ...GOLDS, rough: 0.42, h: 3, r: 2.4, z: 11 }); b.piece("M12 -9Q0 -3 -12 -9L-10 -1L0 4L10 -1Z", { m: "cloth", c: "#FFFFFF", h: 2, r: 1.6, z: 12 });
    for (const y of [64, 78]) b.ball(1.6, y, 1.9, { ...GOLDS, on: true, z: 1 }); b.piece("M17 30L28 27.6L27 21L24 25L21 20L18.6 26Z", { ...GOLDS, rough: 0.42, h: 1.6, z: 17.5 });
  }); }
  /** One garment as the page needs it: grey cloth to tint, and its gold alone. */
  const wear = (fn, w, h, zari) => async (d) => { const b = new Board(w, h, 2, 2); fn(b); b.grain(0.14, 2.4); const c = await light(b, { L: [-0.62, -0.5, 0.6], front: [0.42, 0.42, 0.42], sh: 0.5, x: 0.56, shc: "#4A2E1E" }, d ? 8 : 40), g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { let au = 0; for (let j = 0; j < 4; j++) au += b.mat[((y * 2 + (j >> 1)) * b.W + k * 2 + (j & 1)) * 4] > 0.5 ? 0.25 : 0; const i = (y * c.width + k) * 4; if (zari) D[i + 3] *= au; else { const l = au < 0.5 ? min(255, (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) * 1.04) : 170; D[i] = D[i + 1] = D[i + 2] = l; } }
    g.putImageData(im, 0, 0); return c; };

  const WARM = { key: [2.0, 1.78, 1.46], top: [0.7, 0.7, 0.72], x: 0.57 };
  /** The letter: paper, wax, and flowers of the theme. */
  const letter = (cs, wax0) => async (d) => { const b = new Board(256, 210, 3, 2), pa = (c) => ({ m: "cloth", rough: 0.62, c: (u, v) => mix3(c, "#E9D9BC", 0.3 * fbm(u * 0.4, v * 0.4)) });
    b.at(126, 106, { s: 1.12 }, () => b.at(0, -4, { rot: -5 }, () => {
      b.piece(rect(-62, -74, 124, 96), { ...pa("#FFFAF0"), h: 2, r: 1.5, z: 4 }); b.piece(rect(-56, -68, 112, 84) + rect(-54, -66, 108, 80), { ...GOLDS, h: 0.8, r: 0.6, z: 6 }); for (let i = 0; i < 3; i++) b.piece(`M${-36 + i * 6} ${-46 + i * 10}H${36 - i * 6}`, { w: 1.6, h: 0.6, z: 5.6, ...GOLDS });
      b.piece(rrect(-74, -34, 148, 96, 4), { ...pa("#F3E3C6"), h: 3, r: 2.5 }); b.piece("M-74 -32L-4 26Q0 29 4 26L74 -32V58Q74 62 70 62H-70Q-74 62 -74 58Z", { ...pa("#F6E8CE"), h: 2.4, r: 2, z: 8 }); b.piece("M-72 60L-6 12Q0 8 6 12L72 60Z", { ...pa("#FBF0DB"), h: 2.4, r: 2, z: 11 }); b.piece("M-67 56L-5 15.6Q0 12 5 15.6L67 56", { ...GOLDS, w: 1.3, h: 0.8, z: 13 });
      const wax = { m: [0, 0.24, 0.35], c: wax0 }; let q = ""; for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, r = 20 + 1.6 * sin(a * 5 + 1) + 0.9 * sin(a * 9); q += (i ? "L" : "M") + f1(cos(a) * r) + " " + f1(16 + sin(a) * r); } b.piece(q + "Z", { ...wax, h: 6, r: 5, z: 13 }); b.piece(circle(0, 16, 14.5), { ...wax, mode: "cut", h: 1.8, r: 1.5 }); for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) b.at(0, 16, { rot: i * 72 + k * 36, z: 16.6 + k * 1.1 }, () => { const l = 11.5 - k * 3.3, w = l * 1.05; b.piece(`M0 0C${w * 0.6} ${-l * 0.2} ${w * 0.7} ${-l * 0.9} 0 ${-l}C${-w * 0.7} ${-l * 0.9} ${-w * 0.6} ${-l * 0.2} 0 0Z`, { ...wax, h: 1, r: 1, add: (u, v) => 1.7 * Math.pow(max(0, -v / l), 1.6) }); });
    }));
    bunch(b, 58, 168, [[0, 0, 15, cs[0]], [23, 8, 11, cs[1]], [-14, 11, 9, cs[1]], [10, -14, 4.6, cs[0]], [36, -1, 4.4, cs[2] ?? cs[0]]], { z: 10, leaves: 8, l: 25 }); bunch(b, 196, 170, [[0, 0, 12, cs[1]], [-16, 7, 8.5, cs[0]], [15, 7, 4.6, cs[2] ?? cs[0]]], { z: 10, leaves: 7, l: 21 });
    b.grain(0.1); return light(b, { ...WARM, x: 0.6, sh: 0.5 }, d ? 8 : 40); };
  /** The gold rule with a rose of the theme. */
  const rule = (c, c2) => async (d) => { const b = new Board(300, 48, 2, 3); for (const s of [-1, 1]) b.at(150, 25, { sx: s }, () => { vine(b, "M18 0C46 -9 62 9 90 0C108 -6 118 2 134 0", { m: "gold", c: "#E3B25A", flat: true, stem: "#E3B25A", sm: "gold", w: 1.7, l: 11, lw: 5, gap: 9.5, h: 1.3, lift: 1.4, taper: 0.6 }); b.ball(139, 0, 2.6, GOLDS); b.ball(145, 0, 1.6, GOLDS); for (const [a, l] of [[72, 21], [104, 19], [44, 17], [134, 15]]) leaf(b, 6, 1, a, l, l * 0.42, { c: GR[0][0], c2: GR[0][1] }); rose(b, 17, 3, 6.5, { c: c2, z: 2 }); }); rose(b, 150, 25, 14.5, { c, z: 5, seed: 3 }); b.grain(0.08); return light(b, WARM, d ? 8 : 48); };

  /* ---- the border: a climbing rose, 512 square for border-image with corners of 102 ---- */
  function border(p) {
    const B = 128, N = 640, S = 2, g = mk(N * S, N * S), M = B / 2 + 1, Q = 192, yv = (x) => M + sin(((x - B) / Q) * TAU) * 19; g.S = S; g.setTransform(S, 0, 0, S, 0, 0);
    const E = [["#4E6E5C", "#8FAE94", "#CBDCC4"], ["#456652", "#7FA083", "#BFD3B4"], ["#5C7A62", "#A0B99A", "#DAE6CE"]], oval = (x, y, a, l, w = 0.62) => blade(g, { x, y, a, l, w: l * w, b: 0.1, p: (t) => Math.pow(sin(PI * Math.pow(t, 0.8)), 0.62), c: pick(E), hair: 5, sh: 1.6, out: 0.5 });
    const vineP = () => { const q = []; for (let x = B - Q; x <= N - B + Q; x += 6) q.push([x, yv(x)]); brush(g, q, 4.6, 4.6, dark("#5E6B45", 0.5)); brush(g, q, 3.2, 3.2, "#93A070"); brush(g, q.map((z) => [z[0], z[1] - 0.8]), 0.9, 0.9, "#E2E6B8", 0.7);
      for (let k = -3; k < 7; k++) { seed(60 + (((k % 4) + 4) % 4)); const x = B + k * 96 + 48, s = ((k % 2) + 2) % 2 ? 1 : -1, y = M + s * 19, i = ((k % 4) + 4) % 4;
        for (let j = 0; j < 5; j++) { const dx = -38 + j * 17; for (const e of [-1, 1]) oval(x + dx, yv(x + dx), e * 1.1 + 0.25, 17 + (j % 2) * 4); }
        for (const [a, l] of [[s * 0.75, 40], [PI - s * 0.75, 40], [-s * 0.2, 34], [PI + s * 0.2, 34]]) blade(g, { x, y: y - s * 3, a, l, w: l * 0.42, b: 0.2, c: pick(P.GREEN), vein: 6, hair: 9, sh: 2 });
        P.rose(g, x, y - s * 4, i % 2 ? 26 : 30, { c: p.fl[i % p.fl.length] }); P.bud(g, x + 29, yv(x + 29) - s * 12, -s * 1.5, 15, p.fl[(i + 1) % p.fl.length]); P.star(g, x - 35, yv(x - 35) - s * 20, 9, { c: p.fl[(i + 1) % p.fl.length], a: 0.3 }); } };
    const side = (r, fn, x, w) => { g.save(); g.translate(N / 2, N / 2); g.rotate((r * PI) / 2); g.translate(-N / 2, -N / 2); g.beginPath(); g.rect(x, 0, w, B); g.clip(); fn(); g.restore(); };
    for (let r = 0; r < 4; r++) side(r, vineP, B, N - 2 * B);
    for (let r = 0; r < 4; r++) side(r, () => { seed(90); const c = spl([[M, B + 6], [M, 100], [70, 70], [100, M], [B + 6, M]]); brush(g, c, 4.6, 4.6, dark("#5E6B45", 0.5)); brush(g, c, 3.2, 3.2, "#93A070"); for (const [x, y] of [[121, 64], [108, 61], [64, 121], [61, 108]]) for (const e of [-1, 1]) oval(x, y, (x > y ? 0 : PI / 2) + e * 1.1, 18); for (let i = 0; i < 10; i++) i % 2 ? oval(64, 64, 0.3 + (i / 10) * TAU, 50, 0.4) : blade(g, { x: 64, y: 64, a: 0.3 + (i / 10) * TAU, l: 50, w: 20, b: 0.2, c: P.GREEN[1], vein: 6, hair: 9, sh: 2 }); P.rose(g, 64, 64, 34, { c: p.fl[0] }); for (const [x, y] of [[27, 31], [101, 28], [30, 101]]) P.star(g, x, y, 8.5, { c: p.fl[1], a: x }); }, 0, B);
    relief(g, { r: [[1, 0]], lum: 7, lr: 1, amb: 0.68, dif: 0.42, spec: 0.1, pow: 10 }); g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(B, B, N - 2 * B, N - 2 * B); return shrink(g, N); }

  /* ---- painted, for the scenes ---- */
  const archP = (g, x, y, w, h, rise, d = 0) => { const [L, R, , a] = arcPts(x, y, w, h, rise, d); g.beginPath(); g.moveTo(x - a, y); for (const q of [...L, ...R]) g.lineTo(q[0], q[1]); g.lineTo(x + a, y); g.closePath(); };
  /** Roses, small stars and leaves along points; r may be a function of 0..1. */
  const garlandP = (g, pts, r, cs, o = {}) => { const q = pts.length > 12 ? pts : spl(pts, 14), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = L[L.length - 1], R = (t) => (typeof r === "function" ? r(t) : r), at = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]; };
    for (let d = 0; d < T; ) { const s = R(d / T), [x, y] = at(d); for (let k = 0; k < (o.lv ?? 3); k++) P.leaf(g, x + rr(-0.4, 0.4) * s, y + rr(-0.4, 0.4) * s, rr(0, TAU), s * rr(1.5, 2.4), { sh: 1, wr: rr(0.36, 0.56), hair: 5, vein: s > 8 ? 5 : 0, c: pick([...P.GREEN, ["#4E6E5C", "#8FAE94", "#CBDCC4"]]) }); d += s * 1.1; }
    for (let d = 0; d < T; ) { const s = R(d / T), [x, y] = at(d), u = P.rnd(), w = (o.w ?? 0.5) * s; (u < 0.26 ? P.star : P.rose)(g, x + rr(-w, w), y + rr(-w, w), s * (u < 0.26 ? 0.62 : rr(0.8, 1.15)), { c: pick(cs) }); d += s * rr(1.1, 1.7); } };
  const bunchP = (g, x, y, s, cs, n = 8) => { for (let i = 0; i < 12; i++) P.leaf(g, x + rr(-0.3, 0.3) * s, y + rr(-0.2, 0.2) * s, -PI / 2 + rr(-1.9, 1.9), s * rr(0.6, 1), { sh: 1.4, wr: rr(0.32, 0.55), hair: 6, c: pick([...P.GREEN, ["#4E6E5C", "#8FAE94", "#CBDCC4"]]) }); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.4, q = i ? 0.46 : 0; (i % 4 === 3 ? P.star : P.rose)(g, x + cos(a) * q * s, y - s * 0.1 + sin(a) * q * s * 0.72, s * (i ? rr(0.2, 0.29) : 0.3), { c: pick(cs) }); } };
  const candleP = (g, x, y, h, w) => { g.save(); g.shadowColor = "rgba(30,10,14,.4)"; g.shadowBlur = 4 * g.S; g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, ["#E9D2A6", "#FFFBEE", "#F6E6C4", "#CDAA7A"]); g.fillRect(x - w / 2, y - h, w, h); g.restore(); g.fillStyle = "#FFEFC2"; g.beginPath(); g.ellipse(x, y - h, w / 2, w * 0.16, 0, 0, TAU); g.fill(); P.flame(g, x, y - h - 1, max(3.4, w * 0.55)); };
  const stringP = (g, p, q, sag, n, r) => { const at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + sag * 4 * t * (1 - t)], L = []; for (let i = 0; i <= 30; i++) L.push(at(i / 30)); brush(g, L, 1, 1, "#3E2C2A", 0.85); for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); g.fillStyle = "#8A5A20"; g.fillRect(x - r * 0.3, y, r * 0.6, r); P.glow(g, x, y + r * 1.8, r * 6.5, "#FFC76A", 0.5); g.fillStyle = rad(g, x - r * 0.2, y + r * 1.6, r * 1.2, ["#FFFFF0", "#FFE9A8", "#FFC058"]); g.beginPath(); g.ellipse(x, y + r * 1.8, r * 0.85, r * 1.05, 0, 0, TAU); g.fill(); } };
  /** A round table seen from a little above, cloth to the floor; returns nothing, dress it after. */
  const tableP = (g, x, y, w, h, c = "#FFF8EC") => { const e = w * 0.13; g.save(); g.shadowColor = "rgba(30,10,20,.5)"; g.shadowBlur = 14 * g.S; g.shadowOffsetY = 4 * g.S; g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.53, y + h * 0.5, x - w * 0.56, y + h * 0.8, x - w * 0.55, y + h); for (let i = 0; i <= 10; i++) g.quadraticCurveTo(x - w * 0.55 + (i + 0.0) * w * 0.11, y + h + (i % 2 ? 5 : 11) * sqrt(max(0, 1 - ((i - 5) / 5.6) ** 2)) + 3, x - w * 0.55 + i * w * 0.11, y + h + 9 * sqrt(max(0, 1 - ((i - 5) / 5.4) ** 2))); g.bezierCurveTo(x + w * 0.56, y + h * 0.8, x + w * 0.53, y + h * 0.5, x + w / 2, y); g.closePath(); g.fillStyle = lin(g, x - w * 0.55, 0, x + w * 0.55, 0, [dark(c, 0.12), c, dark(c, 0.05), dark(c, 0.34)]); g.fill(); g.restore();
    clipTo(g, () => { g.beginPath(); g.rect(x - w * 0.56, y, w * 1.12, h + 6); }, () => { for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15, u = sin((t - 0.5) * 2.7) * 0.5, xa = x + u * w, xb = x + u * w * 1.09; brush(g, [[xa, y + e * 0.6], [(xa + xb) / 2 + rr(-1, 1), y + h * 0.5], [xb, y + h]], 0.6, w * 0.022, dark(c, 0.5), 0.34); brush(g, [[xa - w * 0.018, y + e * 0.6], [xb - w * 0.02, y + h]], 0.5, w * 0.014, "#FFFFFF", 0.6); } });
    g.fillStyle = lin(g, x - w / 2, y - e, x + w / 2, y + e, ["#FFFFFF", c, dark(c, 0.14)]); g.beginPath(); g.ellipse(x, y, w / 2, e, 0, 0, TAU); g.fill(); g.strokeStyle = css(dark(c, 0.3), 0.45); g.lineWidth = 1; g.stroke(); };
  /** A slim gold banquet chair from behind (f: 1) or in front. */
  const chairP = (g, x, y, h, c = "#D9A441", seat = "#FFF3E2") => { const w = h * 0.4, B2 = (p, t = h * 0.03) => { brush(g, p, t * 1.35, t * 1.35, dark(c, 0.55)); brush(g, p, t, t, c); brush(g, p.map((q) => [q[0] - t * 0.22, q[1]]), t * 0.3, t * 0.3, "#FFF0BC", 0.9); }; for (const s of [-1, 1]) { B2([[x + s * w * 0.42, y - h * 0.42], [x + s * w * 0.5, y]]); B2([[x + s * w * 0.4, y - h], [x + s * w * 0.45, y - h * 0.42]]); } g.save(); g.shadowColor = "rgba(30,10,14,.4)"; g.shadowBlur = 4 * g.S; g.fillStyle = lin(g, 0, y - h * 0.48, 0, y - h * 0.38, [seat, dark(seat, 0.25)]); g.beginPath(); g.roundRect(x - w * 0.52, y - h * 0.48, w * 1.04, h * 0.09, h * 0.03); g.fill(); g.restore(); B2([[x - w * 0.41, y - h], [x, y - h * 1.03], [x + w * 0.41, y - h]]); B2([[x - w * 0.42, y - h * 0.62], [x + w * 0.42, y - h * 0.62]], h * 0.022); for (const k of [-0.2, 0, 0.2]) B2([[x + k * w, y - h * 1.01], [x + k * w, y - h * 0.62]], h * 0.018); B2([[x - w * 0.46, y - h * 0.2], [x + w * 0.46, y - h * 0.2]], h * 0.02); };

  window.FL = { arcPts, arch, RC, GR, EU, rose, euca, garland, bunch, candle, lantern, lights, ashlar, stoneRose, quatre, bush, cypress, gown, suit, wear, letter, rule, border, archP, garlandP, bunchP, candleP, stringP, tableP, chairP, WARM };
}
