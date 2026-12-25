/* The temple: South Indian weddings. A pillared granite mandapam with mango leaves and jasmine, a gopuram across its tank at
   first light, brass kuthuvilakku lamps, banana trees and a kolam. The tower carries pilasters and kudu arches, no figures.
   node scripts/wedding-art.mjs --theme=temple [--only=arch-dawn,fn-*] [--draft]. How it works: kit.mjs.

   Same pictures and sizes as the palace (palace.mjs). The lamps, the banana trees and the kolam of the phone's opening stand in
   sky-<mood>: they belong to the foot of the screen, and the pillars in front of them stretch.
   The functions are in temple.scenes.mjs. */
import { scenes } from "./temple.scenes.mjs";

const MOODS = ["dawn", "kumkum", "day"], each = (n, ...r) => MOODS.map((m) => [n + "-" + m, ...r]);
export const pictures = [
  ...each("sky", 780, 0, 64), ...each("arch", 780, 0, 64), ...each("opening", 1920, 0, 56), ...each("closing", 780, 0, 56), ...each("closing-wide", 1920, 0, 50), ...each("window", 620, 860, 56, 20), ...each("border", 512, 0, 48, 20),
  ["rule", 560, 0, 80], ...[["kanchi", 212], ["veshti", 230]].flatMap(([n, w]) => [["wear-" + n, w, 0, 74], ["wear-" + n + "-zari", w, 0, 70]]),
  ...["haldi", "mehendi", "sangeet", "henna-music", "wedding", "reception", "ring", "home"].map((n) => ["fn-" + n, 720, 1000, 60]),
];

/* ---- the light of three hours, and the pieces of a temple ---- */
function parts() {
  const { Board, light, mix3, ss, rnd, noise, fbm, along, circle, rect, rrect, flat, hex } = window.S, A = window.ART, { petal, leaf, marigold, MG, bud, lotus, flame, GOLDS, BR, f1, petals, blossom } = A;
  const RED = "#A3271B", LIME = "#F6E9D2", LEAF = ["#1F4A2A", "#5E9244"];
  const M = {
    dawn: { id: "td", at: [0, 0.4, 0.74, 0.94, 1], room: { stone: "#CDB994", dark: "#927A58", trim: "#E6D6B4" }, arch: { stone: "#BCA78C", dark: "#6F5F50", trim: "#DCC9A8", tablet: "#FBF3E2" }, inside: { L: [-0.5, -0.62, 0.62], key: [1.42, 1.06, 0.74], top: [0.24, 0.38, 0.46], bot: [0.56, 0.38, 0.27], front: [0.2, 0.21, 0.23], glow: 3, rim: 0.5, x: 0.72 }, sky: ["#052836", "#0D4655", "#2C7278", "#E8A468", "#FFDC98"], water: ["#8C8F74", "#144A55", "#062430"], hill: ["#3E7472", "#27595F"], stone: { stone: "#D9BC8E", dark: "#8E6F55", trim: "#F3DEB2", lamp: 1 }, night: { L: [-0.75, -0.3, 0.42], key: [1.5, 1.0, 0.62], top: [0.16, 0.3, 0.4], bot: [0.46, 0.3, 0.2], front: [0.12, 0.15, 0.18], glow: 3.2, rim: 0.5, x: 0.72 } },
    kumkum: { id: "tk", at: [0, 0.38, 0.72, 0.93, 1], room: { stone: "#D2B08A", dark: "#96694C", trim: "#EBD0AC" }, arch: { stone: "#C09778", dark: "#7A4A3E", trim: "#E3BF98", tablet: "#FCF2E0" }, inside: { L: [-0.5, -0.62, 0.62], key: [1.46, 0.92, 0.6], top: [0.4, 0.2, 0.26], bot: [0.66, 0.32, 0.2], front: [0.26, 0.14, 0.15], glow: 3, rim: 0.5, x: 0.7 }, sky: ["#33060F", "#6E1024", "#AE2F2C", "#F08C3E", "#FFCF74"], water: ["#C05A3A", "#5C1424", "#22060F"], hill: ["#8C2C33", "#601729"], stone: { stone: "#D9A272", dark: "#8E4E40", trim: "#F6CF9A", lamp: 1 }, night: { L: [-0.75, -0.3, 0.42], key: [1.6, 0.86, 0.46], top: [0.34, 0.14, 0.18], bot: [0.5, 0.24, 0.16], front: [0.16, 0.08, 0.1], glow: 3.3, rim: 0.5, x: 0.72 } },
    day: { id: "ty", day: 1, at: [0, 0.4, 0.74, 0.94, 1], room: { stone: "#D9CAA8", dark: "#A08C68", trim: "#EFE3C6" }, arch: { stone: "#D9CAB0", dark: "#9A886F", trim: "#F1E6CE", tablet: "#FFFBF1" }, inside: { L: [-0.5, -0.62, 0.62], key: [1.72, 1.46, 1.12], top: [0.5, 0.56, 0.6], bot: [0.6, 0.5, 0.38], front: [0.38, 0.37, 0.34], glow: 2.6, rim: 0.4, x: 0.6 }, sky: ["#CDE7E6", "#E2F0E4", "#F8F0D6", "#FFE2AE", "#FFE9BE"], water: ["#C6DDCB", "#8FBFB6", "#5E9C98"], hill: ["#A8CBB2", "#86B39C"], stone: { stone: "#EBD3A6", dark: "#C09E72", trim: "#FBEBCB", lamp: 0.4 }, night: { L: [-0.75, -0.42, 0.5], key: [2.1, 1.66, 1.14], top: [0.44, 0.5, 0.56], bot: [0.58, 0.46, 0.34], front: [0.28, 0.27, 0.26], glow: 2.2, rim: 0.4, x: 0.6 } },
  };
  /** Granite: grey-gold, with dark and light grains in it. */
  const granite = (c, dark) => { c = hex(c); dark = hex(dark); return (u, v) => { const n = noise(u * 1.3, v * 1.3), s = noise(u * 2.9 + 40, v * 2.9); return mix3(mix3(c, dark, 0.2 * fbm(u * 0.04, v * 0.04, 3) + 0.42 * ss(0.7, 0.92, s)), "#FFF6E4", 0.3 * ss(0.74, 0.95, n)); }; };
  /** Red and white bands, as on the walls of every temple in the south. */
  const bands = (w, off = 0) => (u) => { const q = ((((u + off) / w) % 2) + 2) % 2, e = Math.min(Math.abs(q - 1), Math.min(q, 2 - q)) * w; return mix3(q < 1 ? LIME : RED, "#7E3A2A", 0.18 * (1 - ss(0, 1.2, e)) + 0.12 * noise(u * 0.9, 3)); };
  /** A kudu: the horseshoe arch on every eave, with a lotus in it. (x, y) is its foot, r its half width. */
  function kudu(b, x, y, r, o, z = 0, plain) {
    b.at(x, y, { z }, () => {
      b.piece(`M${-r * 1.18} 0C${-r * 1.5} ${-r * 0.35} ${-r * 1.36} ${-r * 0.62} ${-r * 1.08} ${-r * 0.8}C${-r * 1.02} ${-r * 1.5} ${-r * 0.4} ${-r * 1.72} 0 ${-r * 2.35}C${r * 0.4} ${-r * 1.72} ${r * 1.02} ${-r * 1.5} ${r * 1.08} ${-r * 0.8}C${r * 1.36} ${-r * 0.62} ${r * 1.5} ${-r * 0.35} ${r * 1.18} 0Z`, { ...o.tr, h: r * 0.3, r: r * 0.24 });
      if (plain) { b.piece(circle(0, -r * 0.72, r * 0.52), { ...GOLDS, rough: 0.4, h: r * 0.3, z: r * 0.24 }); return; }
      b.piece(circle(0, -r * 0.76, r * 0.8), { ...GOLDS, w: r * 0.14, h: r * 0.14, z: r * 0.28 }); b.piece(circle(0, -r * 0.76, r * 0.66), { mode: "over", z: r * 0.06, h: 0.2, m: "stone", c: o.dark });
      for (let i = 0; i < 8; i++) b.at(0, -r * 0.76, { rot: i * 45, z: r * 0.08 }, () => b.piece(petal(r * 0.6, r * 0.4), { ...GOLDS, h: r * 0.1, add: (u, v) => r * 0.16 * Math.pow(Math.max(0, -v / (r * 0.6)), 2) })); b.ball(0, -r * 0.76, r * 0.13, { ...GOLDS, z: r * 0.16 });
    });
  }
  /** The curved stone eave (kapota) from x0 to x1: y its upper line, h how far it falls. */
  function kapota(b, x0, x1, y, h, o, z, k = {}) {
    b.piece(rect(x0, y, x1 - x0, h), { ...o.st, h: 0, p: "flat", z, add: (u, v) => { const q = (v - y) / h; return h * 0.72 * Math.sqrt(Math.max(0, 1 - (1 - q) * (1 - q))); } });
    b.piece(rect(x0 - h * 0.1, y + h * 0.9, x1 - x0 + h * 0.2, h * 0.16), { ...GOLDS, h: h * 0.1, r: h * 0.07, z: z + h * 0.7 });
    const n = k.n ?? Math.max(1, Math.round((x1 - x0) / (h * 2.3))), s = (x1 - x0) / n; for (let i = 0; i < n; i++) kudu(b, x0 + (i + 0.5) * s, y + h * 0.94, k.r ?? h * 0.4, o, z + h * 0.72, k.plain);
    b.piece(rect(x0, y - h * 0.1, x1 - x0, h * 0.13), { ...o.tr, h: h * 0.08, r: h * 0.05, z: z + 0.5 });
  }
  const stones = (s) => ({ st: { m: "stone", rough: 0.62, c: granite(s.stone, s.dark) }, tr: { m: "stone", rough: 0.55, c: granite(s.trim, s.stone) }, dark: s.dark });
  /** A palm: trunk to (x, y), fronds of length l. */
  function palm(b, x0, y0, x, y, l, z, seed = 1) {
    b.piece(`M${x0} ${y0}Q${(x0 + x) / 2 + (x0 - x) * 0.3} ${(y0 + y) / 2} ${x} ${y}`, { w: l * 0.075, h: l * 0.03, z, m: "wood", c: "#7A6248", add: (u, v) => Math.cos(v * 1.1) * 0.6 });
    for (let i = 0; i < 11; i++) { const a = -3.5 + i * 0.39 + rnd(i, seed) * 0.2, up = Math.sin(a), L = l * (0.85 + 0.25 * rnd(i, seed + 3)), ex = x + Math.cos(a) * L, ey = y + up * L * 0.62 + L * 0.34, cx = x + Math.cos(a) * L * 0.55, cy = y + up * L * 0.95 - L * 0.1;
      const p = along(`M${x} ${y}Q${cx} ${cy} ${ex} ${ey}`, L * 0.052); p.forEach((q, j) => { const t = j / p.length, w = L * 0.3 * Math.sin(Math.min(1, t * 1.15 + 0.16) * 2.9); for (const s of [-1, 1]) leaf(b, q.x, q.y, (q.a * 180) / Math.PI + 90 + s * (62 - t * 26), Math.max(3, w), L * 0.045, { z: z + 2 + i * 0.3, c: "#1F4A33", c2: "#7FA353", lift: 2, plain: true, h: L * 0.012, ...(rnd(i * 31 + j, s) > 0.5 ? { c: "#4C7D42" } : {}) }); }); }
    for (let i = 0; i < 5; i++) b.ball(x + (i - 2) * l * 0.035, y + l * 0.05 + (i % 2) * l * 0.03, l * 0.032, { m: "leaf", c: i % 2 ? "#C98A2E" : "#7E9A3E", z: z + 6 });
  }
  /** The gopuram, its walls and pillared halls: 1200 x 1000, standing on y = 1000, the middle at x = 600. */
  function gopuram(b, s) {
    const o = stones(s), { st, tr } = o, GG = { ...GOLDS, rough: 0.36 }, X = 600;
    const lit = (d, e, c = "#FF9A38", y0 = 0, y1 = 1000) => b.piece(d, { mode: "over", h: 0.1, z: 0, m: [0, 0.9, 0], c, ...e, glow: (u, v) => 0.62 * s.lamp * (0.45 + 0.8 * ss(y0, y1, v)) });
    palm(b, 210, 860, 188, 560, 150, 0, 1); palm(b, 330, 860, 318, 640, 118, 0, 5); palm(b, 1010, 860, 1030, 540, 156, 0, 9); palm(b, 900, 860, 898, 650, 112, 0, 14); palm(b, 120, 880, 122, 676, 100, 0, 21); palm(b, 1086, 880, 1090, 690, 96, 0, 27);
    // the wall round the temple, red and white at its foot
    b.piece(rect(-20, 812, 1240, 160), { ...st, h: 4, r: 2, z: 20 }); b.piece(rect(-20, 872, 1240, 90), { m: "stone", rough: 0.8, c: bands(17), h: 1, r: 0.6, z: 24 }); kapota(b, -20, 1220, 796, 22, o, 26, { r: 8, plain: 1, n: 34 });
    for (let i = 0; i < 20; i++) { const x = 30 + i * 60; if (Math.abs(x - X) < 220) continue; b.at(x, 794, () => { b.lathe(-22, 0, (v) => 13 * Math.pow(Math.max(0, 1 - Math.pow(-v / 23, 2.4)), 0.5) + 1, { ...tr, z: 22, flat: 0.7 }); b.lathe(-32, -20, (v) => 1 + 2.6 * Math.exp(-(((v + 25) / 3) ** 2)), { ...GG, z: 26 }); }); }
    // two pillared halls, lit from inside
    for (const sd of [-1, 1]) { const c = X + sd * 352, w = 236; lit(rect(c - w / 2, 836, w, 126), { z: 46 }, "#FF9A38", 800, 960); b.piece(rect(c - w / 2 - 8, 790, w + 16, 50), { ...st, h: 4, r: 2, z: 50 }); kapota(b, c - w / 2 - 18, c + w / 2 + 18, 800, 26, o, 54, { r: 9.5, plain: 1, n: 8 }); petals(b, c - w / 2 - 10, c + w / 2 + 10, 796, 15, 14, { ...tr, z: 56, up: 1 });
      for (let i = 0; i < 6; i++) { const x = c - w / 2 + 6 + (i * (w - 12)) / 5; b.at(x, 0, { z: 50 }, () => b.lathe(832, 962, (v) => (v < 840 ? 12 : v < 850 ? 9 : v > 950 ? 10 : v > 896 && v < 912 ? 8 : 6.4), { ...tr })); b.piece(`M${x - 17} 832H${x + 17}Q${x + 14} 842 ${x + 7} 846H${x - 7}Q${x - 14} 842 ${x - 17} 832Z`, { ...tr, h: 3, r: 2, z: 60 }); }
      b.piece(rect(c - w / 2 - 12, 956, w + 24, 12), { ...tr, h: 5, r: 3, z: 62 }); }
    // the stone storeys of the gate
    const tier = (y0, y1, w, z, n) => { b.piece(rect(X - w, y0, w * 2, y1 - y0), { ...st, h: 5, r: 3, z }); for (let i = 0; i < n; i++) for (const sd of [-1, 1]) { const x = X + sd * (92 + ((w - 104) * i) / (n - 1)); b.at(x, 0, { z: z + 2 }, () => b.lathe(y0 + 26, y1 - 12, (v) => (v < y0 + 36 ? 9 : v < y0 + 46 ? 5 + 3 * Math.sin((v - y0 - 36) * 0.314) : v > y1 - 22 ? 8 : 5.4), { ...tr, flat: 0.8 })); if (i < n - 1) { const g = (w - 104) / (n - 1), xx = x + (sd * g) / 2; b.piece(rect(xx - g * 0.2, y0 + 58, g * 0.4, y1 - y0 - 86), { ...st, mode: "cut", h: 4, r: 1.5 }); kudu(b, xx, y0 + 62, g * 0.2, o, z + 4, 1); } } b.piece(rect(X - w - 6, y1 - 14, w * 2 + 12, 14), { ...tr, h: 6, r: 4, z: z + 4 }); };
    tier(798, 962, 232, 80, 5); kapota(b, X - 246, X + 246, 790, 26, o, 88, { r: 10, plain: 1, n: 13 }); tier(652, 792, 216, 76, 5); kapota(b, X - 232, X + 232, 640, 28, o, 86, { r: 11, plain: 1, n: 11 }); b.piece(rect(X - 236, 938, 472, 24), { ...tr, h: 6, r: 4, z: 92 });
    // the great door
    b.piece(rect(X - 74, 676, 148, 290), { ...tr, h: 6, r: 4, z: 90 }); b.piece(rect(X - 60, 692, 120, 274), { ...GG, h: 3, r: 3, z: 95 }); lit(rect(X - 52, 700, 104, 266), { z: 70 }, "#FF9A38", 660, 960); lit(rect(X - 26, 770, 52, 196), { z: 71, h: 0.6 }, "#FFD07A", 700, 900);
    for (let j = 0; j < 9; j++) for (const sd of [-1, 1]) b.ball(X + sd * 44, 716 + j * 28, 2.6, { m: [0, 0.9, 0], c: "#FFE09A", emit: s.lamp * 1.5, z: 80 }); kudu(b, X, 690, 26, o, 98);
    // seven storeys, each a little smaller
    let y = 640; const H = [92, 82, 73, 65, 58, 52], W = [206, 184, 164, 146, 130, 116];
    H.forEach((h, i) => { const w = W[i], z = 74 - i * 7, by = y; y -= h; const v0 = by - h * 0.5;
      b.piece(rect(X - w, by - h - 6, w * 2, h + 8), { ...st, h: 4, r: 2, z });
      for (const q of [0.3, 0.46, 0.62, 0.78, 0.94]) for (const sd of [-1, 1]) b.at(X + sd * w * q, 0, { z: z + 2 }, () => b.lathe(v0, by, (v) => h * (v < v0 + h * 0.1 ? 0.085 : 0.05), { ...tr, flat: 0.8 }));
      for (const [k, q] of [0.38, 0.54, 0.7, 0.86].entries()) for (const sd of [-1, 1]) { const x = X + sd * w * q, on = rnd(i * 9 + k, sd + 4) > 0.36; if (on) lit(rect(x - w * 0.034, by - h * 0.36, w * 0.068, h * 0.34), { z: z + 2.4 }, "#FF9A38", by - h * 0.5, by); else b.piece(rect(x - w * 0.034, by - h * 0.36, w * 0.068, h * 0.34), { ...st, mode: "cut", h: 3, r: 1 }); }
      // the opening in the middle of every storey
      b.piece(rect(X - w * 0.24, by - h * 0.62, w * 0.48, h * 0.62), { ...tr, h: 5, r: 3, z: z + 7 }); lit(rect(X - w * 0.115, by - h * 0.42, w * 0.23, h * 0.42), { z: z + 6 }, "#FFAA48", by - h * 0.6, by); for (const sd of [-1, 1]) b.at(X + sd * w * 0.17, 0, { z: z + 10 }, () => b.lathe(by - h * 0.44, by, () => h * 0.055, { ...tr }));
      kapota(b, X - w * 1.06, X + w * 1.06, by - h * 0.62, h * 0.2, o, z + 8, { r: h * 0.095, plain: 1, n: 11 - i });
      // the little shrines along the edge: round ones at the corners, long ones between, a kudu gable in the middle
      const top = by - h * 0.62, sh = h * 0.42; for (const sd of [-1, 1]) { b.at(X + sd * w * 0.92, top, { z: z + 8 }, () => { b.piece(rect(-sh * 0.36, -sh * 0.36, sh * 0.72, sh * 0.38), { ...st, h: 3, r: 1.5 }); b.lathe(-sh * 0.92, -sh * 0.32, (v) => sh * 0.46 * Math.pow(Math.max(0, 1 - Math.pow((-v - sh * 0.32) / (sh * 0.62), 2.2)), 0.5), { ...GG, z: 2, flat: 0.8, add: (th) => 0.7 * Math.cos(th * 10) }); b.lathe(-sh * 1.24, -sh * 0.86, (v) => sh * (0.02 + 0.07 * Math.exp(-(((-v - sh * 1) / (sh * 0.07)) ** 2))), { ...GG, z: 6 }); });
        for (const q of [0.62]) { const lw = w * 0.17; b.at(X + sd * w * q, top, { z: z + 8 }, () => { b.piece(rect(-lw * 0.86, -sh * 0.34, lw * 1.72, sh * 0.36), { ...st, h: 3, r: 1.5 }); b.piece(`M${-lw} ${-sh * 0.3}C${-lw * 1.06} ${-sh * 0.66} ${-lw * 0.9} ${-sh * 0.86} ${-lw * 0.8} ${-sh * 0.9}H${lw * 0.8}C${lw * 0.9} ${-sh * 0.86} ${lw * 1.06} ${-sh * 0.66} ${lw} ${-sh * 0.3}Z`, { ...tr, h: sh * 0.24, r: sh * 0.3, z: 2 }); kudu(b, 0, -sh * 0.3, sh * 0.24, o, sh * 0.26, 1); for (const k of [-0.5, 0, 0.5]) b.at(k * lw, 0, () => b.lathe(-sh * 1.16, -sh * 0.84, (v) => sh * (0.018 + 0.06 * Math.exp(-(((-v - sh * 0.96) / (sh * 0.06)) ** 2))), { ...GG, z: 5 })); }); } }
      kudu(b, X, top + h * 0.02, h * 0.24, o, z + 16, h < 60 ? 1 : 0); });
    // the wagon roof and its row of gold pots
    const rw = 112; b.piece(rect(X - rw, y - 12, rw * 2, 18), { ...st, h: 4, r: 2, z: 40 }); petals(b, X - rw, X + rw, y - 8, 13, 11, { ...tr, z: 42, up: 1 });
    b.piece(`M${X - rw - 14} ${y - 12}C${X - rw - 20} ${y - 50} ${X - rw + 2} ${y - 84} ${X - rw + 12} ${y - 94}H${X + rw - 12}C${X + rw - 2} ${y - 84} ${X + rw + 20} ${y - 50} ${X + rw + 14} ${y - 12}Z`, { ...GG, rough: 0.42, h: 26, r: 42, z: 34, add: (u) => 1.1 * Math.cos(u * 0.62) }); b.piece(rect(X - rw - 16, y - 18, rw * 2 + 32, 8), { ...tr, h: 5, r: 3, z: 58 });
    for (const [q, r] of [[0, 22], [-0.56, 14], [0.56, 14]]) kudu(b, X + q * rw, y - 18, r, o, 62);
    for (const sd of [-1, 1]) b.piece(`M${X + sd * (rw - 4)} ${y - 88}Q${X + sd * (rw + 22)} ${y - 112} ${X + sd * (rw + 16)} ${y - 132}Q${X + sd * (rw - 2)} ${y - 122} ${X + sd * (rw - 22)} ${y - 92}Z`, { ...GG, h: 6, r: 5, z: 46 });
    for (let i = 0; i < 7; i++) b.at(X - 78 + i * 26, y - 90, { z: 44 }, () => b.lathe(-54, 0, (v) => { const q = -v; return 1.1 + 4.6 * Math.exp(-(((q - 4) / 3.4) ** 2)) + 8.6 * Math.exp(-(((q - 17) / 6.4) ** 2)) + 4 * Math.exp(-(((q - 31) / 3) ** 2)) + (q > 36 ? 2.4 * (54 - q) / 18 : 0); }, GOLDS));
    // the steps down to the tank
    for (let i = 0; i < 5; i++) b.piece(rect(-20, 960 + i * 9, 1240, 11), { ...tr, h: 3, r: 2, z: 100 + i * 7, ...(i === 0 ? { m: "stone", c: bands(17) } : {}) });
    b.grain(0.18, 1.6);
  }
  /** A square pillar with its bracket, as in every mandapam hall. top, foot: its ends; r half its width. */
  function pillar(b, x, top, foot, r, o, z = 40, k = {}) {
    const { st, tr } = o; b.at(x, 0, { z }, () => {
      const block = (y0, y1, w, h = 6) => { b.piece(rect(-w, y0, w * 2, y1 - y0), { ...st, h, r: 3.4, z: r * 0.55 }); b.piece(rect(-w + 3, y0 + 3, w * 2 - 6, y1 - y0 - 6) + rect(-w + 5, y0 + 5, w * 2 - 10, y1 - y0 - 10), { ...tr, h: 1.6, r: 0.9, z: r * 0.55 + h - 0.4 }); };
      const rose = (y, R) => { for (let i = 0; i < 8; i++) b.at(0, y, { rot: i * 45, z: r * 0.55 + 6 }, () => b.piece(petal(R, R * 0.62), { ...tr, h: 1.6, add: (u, v) => 2 * Math.pow(-v / R, 2) })); for (let i = 0; i < 8; i++) b.at(0, y, { rot: i * 45 + 22, z: r * 0.55 + 7.6 }, () => b.piece(petal(R * 0.56, R * 0.36), { ...GOLDS, h: 1.4, add: (u, v) => 1.4 * Math.pow(-v / R, 2) })); };
      // the shaft: eight sides, the same from top to bottom
      b.piece(rect(-r * 0.82, top + 30, r * 1.64, foot - top - 30), { ...st, h: 0, p: "flat", add: (u) => { const q = Math.abs(u) / r; return r * (q < 0.32 ? 0.62 : q < 0.6 ? 0.62 - (q - 0.32) * 0.9 : 0.37 - (q - 0.6) * 1.5); } });
      // capital: plank, cushion, neck, and pearl loops
      b.piece(rect(-r * 1.5, top + 28, r * 3, 9), { ...tr, h: 5, r: 3, z: r * 0.62 }); b.lathe(top + 37, top + 58, (v) => r * (0.86 + 0.44 * Math.sin(((v - top - 37) / 21) * 3.14)), { ...tr, flat: 0.8, z: 4, add: (th) => 0.9 * Math.cos(th * 12) }); b.lathe(top + 58, top + 62, () => r * 0.98, { ...GOLDS, flat: 0.9 });
      for (const q of [-0.42, 0.42]) b.beads(`M${(q - 0.38) * r} ${top + 66}Q${q * r} ${top + 66 + r * 1.05} ${(q + 0.38) * r} ${top + 66}`, 1.35, 3.1, { ...GOLDS, z: r * 0.6 }); b.beads(`M0 ${top + 66}V${top + 66 + r * 1.2}`, 1.35, 3.1, { ...GOLDS, z: r * 0.64 });
      const y1 = top + 72 + r * 1.35; block(y1, y1 + r * 2.1, r); rose(y1 + r * 1.05, r * 0.72); b.lathe(y1 + r * 2.1 + 3, y1 + r * 2.1 + 7, () => r * 0.98, { ...GOLDS, flat: 0.9 });
      const y2 = foot - r * 2.1 - 9; block(y2, y2 + r * 2.1, r); rose(y2 + r * 1.05, r * 0.72); b.lathe(y2 - 7, y2 - 3, () => r * 0.98, { ...GOLDS, flat: 0.9 }); b.piece(rect(-r * 1.25, foot - 11, r * 2.5, 13), { ...tr, h: 6, r: 4, z: r * 0.62 });
      // the bracket: a curling arm to each side that ends in a hanging lotus bud
      for (const sd of [-1, 1]) if (k.only === undefined || k.only === sd) b.at(0, top, { sx: sd, z: r * 0.3 }, () => { const l = k.arm ?? r * 2.3; b.piece(`M0 -4H${r + l}V4C${r + l} 14 ${r + l * 0.82} 17 ${r + l * 0.62} 15C${r + l * 0.4} 13 ${r + l * 0.3} 24 0 29Z`, { ...st, h: 8, r: 5 }); b.piece(`M${r * 0.4} 2H${r + l - 5}V4C${r + l - 5} 10 ${r + l * 0.78} 12 ${r + l * 0.6} 10.5C${r + l * 0.38} 9 ${r + l * 0.26} 17 ${r * 0.4} 20Z`, { ...tr, w: 1.3, h: 1.3, z: 8 }); b.piece(`M${r + l * 0.93} 9V17`, { ...tr, w: 4, h: 4, z: 2 }); for (const a of [150, 180, 210]) b.at(r + l * 0.93, 15, { rot: a, z: 4 }, () => b.piece(petal(13, 7), { ...GOLDS, h: 2.4 })); });
      b.piece(rect(-r * 1.15, top - 4, r * 2.3, 33), { ...tr, h: 7, r: 4, z: r * 0.62 });
    });
  }
  /** Mango leaves on a string, in shallow loops from x0 to x1, marigolds where it is tied and jasmine hanging there. */
  function thoranam(b, x0, x1, y, n, dip, o = {}) {
    const z = o.z ?? 40, l = o.l ?? 24, w = (x1 - x0) / n; let d = `M${x0} ${y}`; for (let i = 0; i < n; i++) d += `Q${x0 + (i + 0.5) * w} ${y + dip * 2} ${x0 + (i + 1) * w} ${y}`;
    b.piece(d, { w: 1.6, h: 1.4, z, m: "cloth", c: "#D9B25A" });
    along(d, l * 0.36, l * 0.2).forEach((p, i) => leaf(b, p.x, p.y - 1, 180 + 9 * (rnd(i, 5) - 0.5) - (p.a * 180) / Math.PI * 0.25, l * (0.94 + 0.14 * rnd(i, 7)), l * 0.36, { z: z + (i % 2) * 1.6, lift: l * 0.12, c: i % 5 === 3 ? "#2E5A2C" : LEAF[0], c2: i % 3 ? LEAF[1] : "#83A94A" }));
    const r = o.r ?? l * 0.25; along(d, r * 1.72, r).forEach((p, i) => marigold(b, p.x, p.y - r * 0.2, r, { z: z + 5, c: i % 6 === 5 ? MG.ivory : i % 6 < 3 ? MG.orange : MG.yellow }));
    for (let i = o.ends ? 0 : 1; i <= n - (o.ends ? 0 : 1); i++) { const x = x0 + i * w, q = o.drop?.[i] ?? l * 1.3; mogra(b, x, y + r, q, l * 0.3, z + 7); marigold(b, x, y, r * 1.6, { z: z + 8, c: MG.orange }); }
  }
  /** A string of jasmine: pairs of buds, a marigold now and then, a tuft at the end. */
  function mogra(b, x, y, l, s, z, o = {}) {
    const g = s * 0.62, n = Math.floor(l / g); for (let i = 0; i < n; i++) { const yy = y + i * g, sw = Math.sin(i * 0.4 + x) * s * 0.05; for (const a of [-62, 62, 150, 210]) bud(b, x + sw, yy, a + 24 * (rnd(i, a) - 0.5), s * (0.9 + 0.2 * rnd(i, 3)), { z: z + rnd(i, a + 1) * 1.5 }); if (o.every && i % o.every === o.every - 1) marigold(b, x + sw, yy, s * 0.72, { z: z + 3, c: (i / o.every) % 2 < 1 ? MG.orange : MG.yellow }); }
    marigold(b, x, y + l, s * 0.72, { z: z + 3, c: MG.yellow }); for (const a of [160, 180, 200]) bud(b, x, y + l + s * 0.4, a, s * 1.05, { z: z + 1 });
  }
  /** A banana leaf from (x, y): it leaves at angle a (degrees, 0 = up), bends by `bend` and hangs at the end. */
  function plantainLeaf(b, x, y, a, l, w, bend, z, o = {}) {
    const N = 26, mid = []; let px = x, py = y; for (let i = 0; i <= N; i++) { const t = i / N, an = ((a + bend * Math.pow(t, 1.35)) * Math.PI) / 180; mid.push([px, py, an]); px += (Math.sin(an) * l) / N; py -= (Math.cos(an) * l) / N; }
    const half = (t) => w * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(Math.max(0, (t - 0.07) / 0.93), 0.62)), 0.6), A1 = [], B1 = [];
    mid.forEach(([mx, my, an], i) => { const t = i / N, h = half(t), c = Math.cos(an), s = Math.sin(an); const tear = (sd) => (rnd(i + (o.seed ?? 0) * 40, sd) > 0.84 && t > 0.2 && t < 0.92 ? 0.62 : 1); const L = h * tear(1), R = h * tear(2); A1.push([mx - c * L, my - s * L]); B1.push([mx + c * R, my + s * R]); });
    const sx0 = o.day ? "#236B33" : "#174D2C", sx1 = o.c2 ?? "#83AE48";
    const near = (u, v) => { let q = 0, best = 1e9; for (let i = 0; i <= N; i += 2) { const e = (u - mid[i][0]) ** 2 + (v - mid[i][1]) ** 2; if (e < best) { best = e; q = i; } } const [mx, my, an] = mid[q], dx = u - mx, dy = v - my; return [(q + (dx * Math.sin(an) - dy * Math.cos(an)) / (l / N)) / N, dx * Math.cos(an) + dy * Math.sin(an)]; };
    const at = {}; const get = (u, v) => { const k = Math.round(u * 6) * 100003 + Math.round(v * 6); return (at[k] ??= near(u, v)); };
    b.piece("M" + A1.concat(B1.reverse()).map((q) => f1(q[0]) + " " + f1(q[1])).join("L") + "Z", { h: w * 0.05, r: w * 0.05, z, m: "leaf", rough: 0.5,
      c: (u, v) => { const [t, d] = get(u, v), e = Math.abs(d) / (w * 0.5); return mix3(mix3(sx0, sx1, 0.18 + 0.42 * e + 0.3 * t), d < 0 ? "#DCE98E" : "#0F3A24", (d < 0 ? 0.22 : 0.26) + 0.12 * Math.cos((t * l - Math.abs(d) * 0.55) * 0.95)); },
      add: (u, v) => { const [t, d] = get(u, v), e = Math.abs(d) / (w * 0.5); return w * (0.2 * Math.sqrt(Math.min(1, e)) - 0.1 * e * e) + 0.55 * Math.cos((t * l - Math.abs(d) * 0.55) * 0.95) + 6 * Math.sin(t * 3.1); } });
    b.piece("M" + mid.map((q) => f1(q[0]) + " " + f1(q[1])).join("L"), { w: w * 0.075, h: w * 0.05, z: z + w * 0.06 + 3, m: "leaf", c: "#D3DE96" });
  }
  /** A banana plant tied where guests come in: foot (x, y), h high. */
  function plantain(b, x, y, h, z, o = {}) {
    const f = o.flip ? -1 : 1, top = y - h * 0.52, w = h * 0.052;
    for (const [a, l, bend, dz] of (o.leaves ?? [[-16, 0.5, -60, 0], [22, 0.52, 58, 1], [-46, 0.5, -76, 4], [50, 0.5, 74, 5], [4, 0.5, 26, 8]])) plantainLeaf(b, x, top + 6, a * f, h * l, h * 0.17, bend * f, z + dz, { seed: a, ...o });
    b.at(x, 0, { z }, () => b.lathe(top - 4, y, (v) => w * (0.72 + 0.4 * ((v - top) / (y - top))), { m: "leaf", rough: 0.5, c: (th, v) => mix3("#6F8F45", "#C7CE86", 0.45 + 0.4 * Math.sin(th * 3 + noise(th * 4, v * 0.03) * 5)), add: (th, v) => 0.5 * Math.cos(th * 9) }));
    // the bunch and its dark red flower
    if (o.fruit !== 0) { const X = x + f * h * 0.075, Y = top + h * 0.02, k = h / 236; b.piece(`M${x} ${top}Q${X + f * 4 * k} ${top - 10 * k} ${X} ${Y + 62 * k}`, { w: 4 * k, h: 3 * k, z: z + 14, m: "leaf", c: "#8FA24C" }); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) b.at(X + (i - 2) * 4.6 * k * (1 - r * 0.1), Y + 6 * k + r * 9 * k, { rot: (i - 2) * 15, z: z + 16 + (3 - r) + (2 - Math.abs(i - 2)) }, () => b.piece(`M${-2.4 * k} ${-6 * k}Q${-3 * k} ${6 * k} 0 ${7 * k}Q${3 * k} ${6 * k} ${2.4 * k} ${-6 * k}Z`, { h: 2.6 * k, r: 2.4 * k, m: "leaf", c: r > 1 ? "#8FA83E" : "#C9B23A" })); b.at(X, Y + 60 * k, { rot: 180, z: z + 15 }, () => { for (const a of [-14, 14, 0]) b.at(0, 0, { rot: a, z: a ? 0 : 2 }, () => b.piece(petal(22 * k, 13 * k), { h: 5 * k, m: "petal", c: (u, v) => mix3("#4A0F24", "#A03048", -v / (22 * k)) })); }); }
  }
  /** Kuthuvilakku: the tall brass lamp, five flames. */
  function vilakku(b, x, y, h, z, fl) {
    const s = h / 100; b.at(x, y, { s, z }, () => {
      const g = (v, c, w) => Math.exp(-(((-v - c) / w) ** 2)); b.lathe(-100, 0, (v) => { const q = -v; if (q < 4) return 17; if (q < 7) return 15.4; if (q < 14) return 14 - (q - 7) * 1.25; if (q > 71 && q < 77) return 6 + 13 * Math.sin(((q - 71) / 6) * 1.57); if (q >= 77 && q < 79) return 19.4; if (q >= 79) return Math.max(0.5, 2 + 4.6 * g(v, 84, 2.6) + 3 * g(v, 90.5, 1.9) - (q > 92 ? (q - 92) * 0.18 : 0)); return 2.1 + 3.6 * g(v, 18, 2.2) + 4.6 * g(v, 27, 2.4) + 2.4 * g(v, 33, 1.4) + 4.4 * g(v, 48, 2.6) + 2.4 * g(v, 54, 1.4) + 3.4 * g(v, 66, 2); }, { ...GOLDS, c: "#D9A44E", rough: 0.24 });
      b.piece("M-19 -78Q0 -82 19 -78Q0 -73.4 -19 -78Z", { ...GOLDS, h: 1.4, z: 17 });
      for (const [dx, dy, k] of [[-17.5, -79, 0.3], [17.5, -79, 0.3], [-9.4, -77.4, 0.34], [9.4, -77.4, 0.34], [0, -76.8, 0.37]]) flame(b, dx, dy, k, 20);
      marigold(b, 0, -60, 4.6, { z: 7, c: MG.orange }); for (const sd of [-1, 1]) { marigold(b, sd * 4, -59, 3.6, { z: 5, c: MG.yellow }); for (let i = 0; i < 6; i++) bud(b, sd * (4 + i * 0.35), -56 + i * 3.4, 180 - sd * 14, 4.4, { z: 6 }); }
    }); fl?.push([x, y - 84 * s, s * 1.5]);
  }
  /** Kolam: the white line drawing at the door, lying on the floor (R across, seen from the front). */
  function kolam(b, x, y, R, o = {}) {
    b.at(x, y, { sy: o.sy ?? 0.32 }, () => { const L = { mode: o.loose ? "over" : "paint", h: o.loose ? 0.3 : 0, p: "flat", m: "stone", c: "#FFFBF0", rough: 0.9 }, w = o.w ?? 2.4, line = (d, k = 1) => b.piece(d, { ...L, w: w * k });
      for (let i = 0; i < 16; i++) b.at(0, 0, { rot: i * 22.5 }, () => { line(`M0 ${-R * 0.66}C${R * 0.13} ${-R * 0.74} ${R * 0.13} ${-R * 0.9} 0 ${-R}C${-R * 0.13} ${-R * 0.9} ${-R * 0.13} ${-R * 0.74} 0 ${-R * 0.66}`); b.piece(circle(R * 0.19, -R * 0.97, w * 0.9), L); });
      line(circle(0, 0, R * 0.64)); line(circle(0, 0, R * 0.58), 0.7); for (let i = 0; i < 8; i++) b.at(0, 0, { rot: i * 45 }, () => { b.piece(petal(R * 0.54, R * 0.34), { ...L, c: i % 2 ? "#C4412A" : "#E9A92B" }); line(petal(R * 0.54, R * 0.34)); line(`M0 ${-R * 0.14}V${-R * 0.42}`, 0.7); }); b.piece(circle(0, 0, R * 0.1), L); });
  }
  /** The floor of the hall in front of us, from y0 to y1. */
  function floor(b, W, y0, y1, o) { const red = { m: "stone", rough: 0.45, c: (u, v) => mix3("#6E2A1C", "#A34A32", 0.35 + 0.5 * fbm(u * 0.03, v * 0.09, 4)) }; b.piece(rect(-60, y0, W + 120, y1 - y0 + 40), { ...red, h: 2, r: 1.5, z: 2 }); let d = ""; for (let y = y0 + 11, s = 13; y < y1; y += s, s *= 1.3) d += `M-20 ${f1(y)}H${W + 20}`; b.piece(d, { w: 0.8, h: 0.7, mode: "cut" }); b.piece(rect(-60, y0 - 3, W + 120, 5), { ...o.tr, h: 4, r: 2.4, z: 3 }); }
  /** What frames the opening: eave, beam, pillars, thoranam and the plinth. */
  function mandapam(b, W, H, o) {
    const s = stones(o), { st, tr } = s, { foot, u = 1 } = o, B = o.beam;
    b.at(0, 0, () => { b.piece(rect(-60, B - 36 * u, W + 120, 36 * u), { ...st, h: 5, r: 3, z: 40 }); b.piece(rect(-60, B - 7 * u, W + 120, 7 * u), { ...tr, h: 5, r: 3, z: 43 }); b.beads(`M3 ${B - 11 * u}H${W}`, 1.7 * u, 4.6 * u, { ...GOLDS, z: 44 }); petals(b, 0, W, B - 15 * u, 15 * u, 14 * u, { ...tr, up: 1, z: 44, gold: true }); });
    kapota(b, -40, W + 40, B - 66 * u, 34 * u, s, 52, { r: 12.5 * u, n: o.kudus });
    b.piece(rect(-60, -60, W + 120, B - 64 * u + 60), { ...st, h: 5, r: 3, z: 46 });
    for (const [x, only] of o.pillars) pillar(b, x, B, foot + 2, o.r, s, 24, { only, arm: o.arm });
    b.piece(rect(-60, foot, W + 120, H), { ...st, h: 4, r: 3, z: 40 }); const y = foot + 21, h = H - foot - 34;
    b.piece(rect(-60, y, W + 120, h), { m: "stone", rough: 0.7, c: bands(o.band ?? 13, -W / 2 + (o.band ?? 13) / 2), h: 0.8, r: 0.5, z: 44.6 });
    b.piece(rect(-60, foot - 7, W + 120, 15), { ...tr, h: 7, r: 6, z: 50 }); b.beads(`M4 ${foot + 14}H${W}`, 2, 6.2, { ...GOLDS, z: 45 }); b.piece(rect(-60, y + h, W + 120, 30), { ...tr, h: 6, r: 5, z: 48 });
    { const [px, py, w, hh] = o.plaque; b.piece(rrect(px - 5, py - 5, w + 10, hh + 10, 10), { ...GOLDS, h: 5, r: 4, z: 50 }); b.piece(rrect(px, py, w, hh, 7), { h: 3, r: 3, z: 55, mode: "over", m: "marble", c: o.tablet }); }
  }
  /** The frame of the photo: a small stone shrine front, 340 x 520, open from (53, 142) to (287, 420). */
  function shrine(b, R) {
    const o = stones(R), { st, tr } = o, X = 170, GG = { ...GOLDS, rough: 0.34 };
    // wagon roof with five gold pots
    b.piece(rect(X - 92, 66, 184, 22), { ...st, h: 5, r: 3, z: 10 }); petals(b, X - 96, X + 96, 76, 13, 12, { ...tr, z: 13, up: 1 });
    b.piece(`M${X - 104} 68C${X - 108} 46 ${X - 94} 32 ${X - 86} 28H${X + 86}C${X + 94} 32 ${X + 108} 46 ${X + 104} 68Z`, { ...tr, h: 16, r: 22, z: 10, add: (u) => 0.7 * Math.cos(u * 0.66) }); b.piece(rect(X - 107, 64, 214, 5), { ...GG, h: 3, r: 2, z: 25 }); kudu(b, X, 65, 15, o, 27); for (const s of [-1, 1]) kudu(b, X + s * 60, 65, 9, o, 26, 1);
    for (let i = 0; i < 5; i++) b.at(X - 60 + i * 30, 30, { z: 18 }, () => b.lathe(-28, 0, (v) => { const q = -v; return 0.7 + 2.6 * Math.exp(-(((q - 2) / 2) ** 2)) + 4.6 * Math.exp(-(((q - 9) / 3.4) ** 2)) + 2.2 * Math.exp(-(((q - 16.5) / 1.6) ** 2)) + (q > 19 ? 1.3 * (28 - q) / 9 : 0); }, GOLDS));
    // eave and beam
    kapota(b, X - 156, X + 156, 86, 28, o, 18, { r: 10.5, n: 7 }); b.piece(rect(X - 142, 114, 284, 29), { ...st, h: 5, r: 3, z: 12 }); petals(b, X - 140, X + 140, 136, 13, 12, { ...tr, z: 17, up: 1, gold: true }); b.piece(rect(X - 144, 136, 288, 7), { ...tr, h: 5, r: 3, z: 16 });
    for (const [x, s] of [[34, 1], [306, -1]]) { b.piece(rect(x - 19, 140, 38, 284), { ...st, h: 3, r: 2, z: 2 }); pillar(b, x, 142, 424, 14, o, 6, { only: s, arm: 24 }); }
    thoranam(b, 78, 262, 144, 3, 5, { z: 30, l: 17, r: 4.2, ends: 1, drop: [28, 18, 18, 28] });
    for (const x of [59, 281]) mogra(b, x, 172, 96, 6.4, 24, { every: 9 });
    // the plinth
    b.piece(rect(X - 154, 420, 308, 11), { ...tr, h: 7, r: 5, z: 28 }); b.piece(rect(X - 146, 431, 292, 24), { m: "stone", rough: 0.7, c: bands(9.12, -X + 4.56), h: 1, r: 0.6, z: 22 }); b.piece(rect(X - 154, 455, 308, 9), { ...tr, h: 6, r: 4, z: 26 }); b.beads(`M${X - 150} 459H${X + 152}`, 1.6, 5.2, { ...GOLDS, z: 32 }); petals(b, X - 145, X + 145, 463, 17, 19, { ...tr, z: 18, up: -1, gold: true }); b.piece(rect(X + 162.5, 440, 40, 50), { mode: "clear" }); /* the row ends with one petal too many on the right */ b.piece(rect(X - 148, 462, 296, 12), { ...st, h: 4, r: 3, z: 14 });
    lotus(b, X, 440, 27, { z: 36, c: ["#FBE6D8", "#D0506E"] }); for (const s of [-1, 1]) { marigold(b, X + s * 26, 434, 8, { z: 36, c: MG.orange }); marigold(b, X + s * 39, 436, 6, { z: 36, c: MG.ivory }); }
  }
  window.TEMPLE = { M, RED, LIME, granite, bands, kudu, kapota, stones, palm, gopuram, pillar, thoranam, mogra, plantain, plantainLeaf, vilakku, kolam, floor, mandapam, shrine };
}

/* ---- carved: the opening, the closing, the window, the clothes ---- */
function carved() {
  const { Board, light, rnd, ss, circle, rect } = window.S, A = window.ART, { diya, marigold, MG, lotus, leaf, GOLDS, petal } = A, { canvas, glow, evening, lamps, dither } = window.PLACE, T = window.TEMPLE, { M, gopuram, stones } = T;
  const J = (window.TEMPLE_JOBS = {}), memo = {};
  const tower = (window.TOWER = (m, k, d) => (memo[m + k] ??= (async () => { const b = new Board(1200, 1000, k, 2); gopuram(b, M[m].stone); return light(b, { ...M[m].night, sh: 0 }, d ? 6 : 30); })()));
  const burn = (g, fl, u, day, stone) => { g.globalCompositeOperation = stone ? "source-atop" : "screen"; for (const [x, y, s] of fl) { glow(g, x * u, y * u, 74 * s * u, "#FF9436", day ? 0.26 : 0.5); glow(g, x * u, y * u, 22 * s * u, "#FFD08A", day ? 0.25 : 0.5); } g.globalCompositeOperation = "source-over"; };
  /** The first sun on the stone: the sky's haze over a far building is too much for a gopuram's gold. */
  const sun = (window.TOWER_SUN = (g, k, cx, cw, hor) => { const h = (cw * k.height) / k.width; g.globalAlpha = 0.72; g.imageSmoothingQuality = "high"; g.drawImage(k, cx - cw / 2, hor - h + 1, cw, h); g.globalAlpha = 1; });
  const place = async (m, W, H, o, d) => { const P = M[m], u = o.k, k = await tower(m, d ? 0.8 : 1.2, d), [c, g] = evening(W * u, H * u, o.hor * u, P, { u, castle: k, cx: o.cx * u, cw: o.cw * u, at: P.at, sun: o.sun && o.sun * u, hills: o.hills }); sun(g, k, o.cx * u, o.cw * u, o.hor * u); if (o.lamps) await lamps(g, P, u, o.lamps.map(([x, y, s]) => [x * u, y * u, s]), o.hor * u, H * u, d ? 6 : 24); return [c, g, P, u]; };
  /** Lotus pads and flowers on the tank. */
  const pond = (b, L) => { for (const [x, y, s, f] of L) { b.at(x, y, { sy: 0.36 }, () => b.piece(`M0 0L${s * 0.3} ${s}C${s * 0.9} ${s * 0.9} ${s} ${s * 0.3} ${s} 0C${s} ${-s * 1.3} ${-s} ${-s * 1.3} ${-s} 0C${-s} ${s * 0.6} ${-s * 0.5} ${s} ${-s * 0.1} ${s}Z`, { h: 1.6, r: 1.4, z: 1, m: "leaf", c: (u, v) => { const a = Math.atan2(v, u); return [0.03 + 0.05 * (1 + Math.cos(a * 11)) * 0.5, 0.13 + 0.09 * Math.hypot(u, v) / s, 0.055]; } })); if (f) lotus(b, x + s * 0.1, y - s * 0.02, s * 0.62 * f, { z: 3, c: f > 0.9 ? ["#FBE3DC", "#D9567A"] : ["#FFF3E2", "#F3C9C0"] }); } };
  const water = async (g, m, W, y, h, u, L, d) => { const b = new Board(W, h, u, 2); pond(b, L.map(([x, yy, s, f]) => [x, yy - y, s, f])); g.drawImage(await light(b, { ...M[m].inside, sh: 0.4 }, d ? 6 : 24), 0, y * u); };
  for (const m of Object.keys(M)) {
    const P = M[m], S = { ...stones(P.arch) }, dy = P.day;
    J["sky-" + m] = async (d) => { const [c, g, , u] = await place(m, 390, 844, { k: 2, hor: 654, cx: 195, cw: 146, hills: 1 }, d), b = new Board(390, 264, u, 2), fl = [], F = 244; await water(g, m, 390, 640, 60, u, [[150, 674, 9, 0.8], [246, 670, 8, 0.9], [118, 680, 11, 1], [276, 681, 11, 0.8]], d);
      T.floor(b, 390, 192, 264, S); T.kolam(b, 195, 219, 70); T.plantain(b, 26, F, 236, 14, { day: dy, leaves: [[-20, 0.4, -40, 0], [14, 0.46, 74, 2], [40, 0.42, 90, 5], [-6, 0.44, 14, 7]] }); T.plantain(b, 364, F, 236, 14, { day: dy, flip: 1, leaves: [[-20, 0.4, -40, 0], [14, 0.46, 74, 2], [40, 0.42, 90, 5], [-6, 0.44, 14, 7]] });
      T.vilakku(b, 74, 240, 132, 34, fl); T.vilakku(b, 316, 240, 132, 34, fl); b.grain(0.1); g.drawImage(await light(b, { ...P.inside, sh: 0.4 }, d ? 6 : 36), 0, 500 * u); burn(g, fl.map(([x, y, s]) => [x, y + 500, s]), u, dy); dither(g, c.width, c.height); return c; };
    J["arch-" + m] = async (d) => { const u = 2.4, foot = 400, b = new Board(390, 500, u, 2), fl = [];
      T.mandapam(b, 390, 500, { ...P.arch, foot, beam: 62, kudus: 7, r: 17, arm: 34, pillars: [[8, 1], [382, -1]], plaque: [82, 428, 226, 54] });
      T.thoranam(b, 62, 328, 65, 4, 5, { z: 58, l: 21, r: 5, ends: 1, drop: [40, 18, 12, 18, 40] }); for (const [x, l] of [[33, 148], [357, 148]]) T.mogra(b, x, 96, l, 8.4, 52, { every: 9 });
      for (const [x, s] of [[122, 0.72], [268, 0.72]]) diya(b, x, foot - 18 * s + 1, s, 58, fl); for (const [x, y, r, k] of [[52, -6, 9, "orange"], [68, -4, 6.5, "ivory"], [338, -6, 9, "orange"], [322, -4, 6.5, "ivory"], [150, -4, 6, "yellow"], [240, -4, 6, "yellow"]]) marigold(b, x, foot + y, r, { z: 60, c: MG[k] }); lotus(b, 24, foot + 3, 21, { z: 62, c: ["#FBE3DC", "#D9567A"] }); lotus(b, 366, foot + 3, 21, { z: 62, c: ["#FBE3DC", "#D9567A"] });
      b.grain(0.14); const [c, g] = canvas(390 * u, 500 * u); g.drawImage(await light(b, { ...P.inside, sh: 0 }, d ? 6 : 40), 0, 0); g.save(); g.beginPath(); g.rect(0, 342 * u, 390 * u, 500 * u); g.clip(); burn(g, fl, u, dy, true); g.restore(); return c; };
    J["opening-" + m] = async (d) => { const foot = 706, [c, g, , u] = await place(m, 1440, 820, { k: 1.4, hor: 640, cx: 720, cw: 164, hills: 1.2 }, d), fl = []; await water(g, m, 1440, 616, 70, u, [[640, 655, 12, 1], [812, 651, 11, 0.8], [600, 661, 15, 0.8], [850, 661, 15, 1], [180, 655, 14, 1], [250, 651, 11, 0.8], [1240, 655, 14, 1], [1180, 651, 11, 0.8]], d);
      const b = new Board(1440, 820, u, 2); T.floor(b, 1440, 664, 722, S); T.kolam(b, 720, 687, 104, { sy: 0.2, w: 3.4 }); for (const x of [218, 1222]) T.kolam(b, x, 687, 74, { sy: 0.2, w: 3 });
      T.mandapam(b, 1440, 820, { ...P.arch, foot, beam: 76, u: 1.14, kudus: 21, band: 20, r: 24, arm: 62, pillars: [[22, 1], [414], [1026], [1418, -1]], plaque: [592, 739, 256, 54] });
      for (const [x, f, h] of [[84, 0, 330], [1356, 1, 330], [466, 0, 248], [974, 1, 248]]) T.plantain(b, x, foot, h, 40, { day: dy, flip: f }); for (const [x, h] of [[330, 196], [1110, 196], [552, 168], [888, 168]]) T.vilakku(b, x, foot - 2, h, 74, fl);
      T.thoranam(b, 504, 936, 80, 5, 7, { z: 62, l: 27, r: 6.6, ends: 1, drop: [72, 40, 26, 26, 40, 72] }); T.thoranam(b, 112, 324, 80, 3, 7, { z: 62, l: 27, r: 6.6, ends: 1, drop: [72, 40, 40, 72] }); T.thoranam(b, 1116, 1328, 80, 3, 7, { z: 62, l: 27, r: 6.6, ends: 1, drop: [72, 40, 40, 72] }); for (const x of [450, 990]) T.mogra(b, x, 116, 236, 10.5, 56, { every: 9 });
      for (const x of [640, 800, 180, 256, 1184, 1260]) diya(b, x, foot - 18, 1, 58, fl); for (let i = 0; i < 30; i++) { const x = 24 + i * 48; if (Math.abs(x - 720) > 100) marigold(b, x + rnd(i, 3) * 14, foot - 5, 6 + rnd(i, 4) * 4, { z: 60, c: MG[["orange", "ivory", "yellow"][i % 3]] }); } for (const x of [600, 840, 414, 1026]) lotus(b, x, foot + 3, 27, { z: 72, c: ["#FBE3DC", "#D9567A"] });
      b.grain(0.14); g.drawImage(await light(b, { ...P.inside, sh: 0.35 }, d ? 6 : 36), 0, 0); burn(g, fl, u, dy); dither(g, c.width, c.height, 3); return c; };
    J["closing-" + m] = async (d) => { const [c, g, , u] = await place(m, 390, 760, { k: 2, hor: 610, cx: 195, cw: 402, hills: 1.2, lamps: [[66, 652, 0.4], [326, 660, 0.44], [138, 690, 0.56], [262, 700, 0.62], [196, 664, 0.36]] }, d); await water(g, m, 390, 610, 150, u, [[20, 690, 22, 1], [58, 712, 26, 0.8], [8, 736, 28, 1], [372, 694, 22, 0.8], [336, 716, 26, 1], [384, 738, 28, 0.9], [110, 732, 18, 0], [286, 738, 18, 0]], d); dither(g, c.width, c.height); return c; };
    J["closing-wide-" + m] = async (d) => { const [c, g, , u] = await place(m, 1440, 820, { k: 1.4, hor: 640, cx: 1078, cw: 730, hills: 1.8, lamps: [[330, 690, 0.5], [560, 730, 0.8], [760, 700, 0.55], [900, 752, 0.85], [1120, 716, 0.6], [1010, 690, 0.4], [460, 676, 0.4]] }, d); await water(g, m, 1440, 640, 180, u, [[60, 712, 34, 1], [140, 742, 40, 0.8], [30, 770, 44, 1], [220, 716, 24, 0], [260, 768, 34, 1], [1390, 716, 34, 0.8], [1310, 748, 40, 1], [1420, 776, 44, 0.9], [1230, 770, 30, 0]], d); dither(g, c.width, c.height); return c; };
    /* The photo window: drawn 340 x 520 on a board of 366 x 560, so nothing touches the edge; no shadow in it (sh: 0), the page lays one under it. */
    J["window-" + m] = async (d) => { const b = new Board(366, 560, 2.6, 2); b.at(13, 20, () => T.shrine(b, P.room)); b.grain(0.12); return light(b, { key: [2.0, 1.78, 1.46], top: [0.7, 0.7, 0.74], x: 0.57, sh: 0 }, d ? 8 : 40); };
  }
  /** The line under a heading: a kolam of one endless gold thread round its dots. */
  J.rule = async (d) => { const b = new Board(300, 48, 2, 3), y = 24, g = { ...GOLDS, w: 1.7, h: 1.5 };
    for (const sd of [-1, 1]) b.at(150, y, { sx: sd }, () => { let a = "M22 0", c = "M22 0"; const L = [[22, 9], [44, 7.4], [64, 6], [82, 4.6], [97, 3.4]]; L.forEach(([x, h], i) => { const e = L[i + 1]?.[0] ?? 108, s = i % 2 ? -1 : 1; a += `C${x + 5} ${-h * 1.3 * s} ${e - 5} ${-h * 1.3 * s} ${e} 0`; c += `C${x + 5} ${h * 1.3 * s} ${e - 5} ${h * 1.3 * s} ${e} 0`; b.ball((x + e) / 2, 0, 1.7 - i * 0.12, { ...GOLDS }); }); b.piece(a, g); b.piece(c, { ...g, z: 0.4 }); b.piece("M108 0H130", { ...g, w: 1.2 }); b.ball(134, 0, 2, GOLDS); });
    lotus(b, 150, 36, 24, { c: ["#FBE9CF", "#D0647A"], z: 2 }); b.grain(0.08); return light(b, { key: [2.0, 1.78, 1.46], top: [0.7, 0.7, 0.72], x: 0.57 }, d ? 8 : 48); };

  /* ---- clothes: white cloth, tinted by the page; -zari is its gold ---- */
  const CL = { m: "cloth", c: "#F4F1EC" }, Z = { ...GOLDS, rough: 0.4, mode: "paint", h: 0.7 };
  /** A Kanchipuram silk over the rail: broad gold borders with the row of temple spires, and the end of the saree in front. */
  function kanchi(b) {
    b.at(60, 6, () => { const fold = (u, v) => 3.4 * Math.abs(Math.sin(u * 0.2 + 0.4)) + 1.2 * Math.sin(u * 0.5 + v * 0.012);
      b.piece("M-50 4Q0 -3 50 4L52 188Q0 194 -52 188Z", { ...CL, c: "#E9E4DA", h: 5, r: 4, z: 2, add: fold }); b.piece("M-46 2Q0 -5 46 2L44 158Q0 164 -44 158Z", { ...CL, h: 5, r: 4, z: 10, add: (u, v) => fold(u * 0.9 + 4, v) });
      for (const s of [-1, 1]) { b.piece(`M${s * 46} 2L${s * 31} -1L${s * 30} 160L${s * 44} 158Z`, Z); for (let i = 0; i < 15; i++) b.piece(`M${s * 30.6} ${6 + i * 8}L${s * 24} ${10 + i * 8}L${s * 30.6} ${14 + i * 8}Z`, Z); b.piece(`M${s * 38} 4V122`, { ...CL, w: 1.6, mode: "paint", h: 0.6 }); }
      b.piece("M-30 122H30V126H-30Z M-30 129H30V155H-30Z M-30 158H30V160H-30Z", Z); for (let i = 0; i < 8; i++) b.piece(`M${-30 + i * 7.5} 122L${-26.25 + i * 7.5} 113L${-22.5 + i * 7.5} 122Z`, Z);
      for (let i = 0; i < 4; i++) b.at(-21 + i * 14, 142, () => { b.piece("M0 -9C6 -4 6 4 0 9C-6 4 -6 -4 0 -9Z", { ...CL, mode: "paint", h: 0.8 }); b.piece("M0 -4C3 -2 3 2 0 4C-3 2 -3 -2 0 -4Z", Z); });
      for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) b.at(-15 + i * 15 + (r % 2 ? 4 : -4), 18 + r * 20, () => { for (const a of [-36, 0, 36]) b.at(0, 0, { rot: a }, () => b.piece(petal(6.4, 3.8), Z)); });
      b.piece("M-52 176L52 176L52 179L-52 179Z M-52 182L52 182L52 188Q0 194 -52 188Z", Z); });
  }
  /** Shirt and veshti: white, with one gold line down the cloth. */
  function veshti(b) {
    b.at(65, 34, () => { b.piece("M0 -16C8 -20 8 -30 0 -30C-6 -30 -8 -25 -6 -21", { ...GOLDS, w: 2, h: 1.8, z: 6 }); b.piece("M-34 4Q-14 -12 0 -14Q14 -12 34 4", { ...GOLDS, w: 3.4, h: 3, z: 3 });
      b.piece("M-31 82H31L38 172Q0 180 -38 172Z", { ...CL, c: "#FFFDF8", h: 6, r: 6, z: 2, add: (u, v) => 2.6 * Math.abs(Math.sin(u * 0.2 + 0.7)) + Math.sin(u * 0.5) }); b.piece("M8 84L14 84L20 175L12 176Z", { ...Z }); b.piece("M-37.4 164Q0 172 37.4 164L38 172Q0 180 -38 172Z", Z);
      for (const s of [-1, 1]) b.at(0, 0, { sx: s }, () => { b.piece("M24 0C38 3 46 12 49 28L52 62L36 65L28 34Z", { ...CL, h: 8, r: 8, z: 3, add: (u, v) => 0.8 * Math.sin(v * 0.3 + u * 0.2) }); b.piece("M35.4 58.5L51.5 55.6L52 62L36 65Z", { ...Z, h: 0.4 }); });
      b.piece("M-12 -8Q0 -3 12 -8L30 1C33 30 32 60 34 96Q0 103 -34 96C-32 60 -33 30 -30 1Z", { ...CL, h: 10, r: 14, z: 6, add: (u, v) => 1.6 * ss(50, 96, v) * Math.sin(u * 0.3 + 1) + 0.6 * Math.sin((v + Math.abs(u)) * 0.14) }); b.piece("M0 -4V46", { w: 1.5, h: 1.5, r: 0.8, mode: "cut" }); b.piece("M-12 -9Q0 -4 12 -9L13 -1Q0 5 -13 -1Z", { ...CL, h: 4, r: 3, z: 15 }); for (let i = 0; i < 4; i++) b.ball(2.4, 9 + i * 11, 1.7, { ...GOLDS, on: true, z: 1 });
      b.piece("M13 -6L30 1C32 40 29 80 31 128H13C14 90 14 40 13 -6Z", { m: "cloth", c: "#EFE7DA", h: 6, r: 3, z: 16, add: (u, v) => 1.7 * Math.sin((u - v * 0.02) * 0.95) }); b.piece("M13 -6L17 -4C18 40 17.4 90 17 128H13C14 90 14 40 13 -6Z M27 0L30 1C32 40 29 80 31 128H27C26 80 28 40 27 0Z M13 114H31V122H13Z", Z); });
  }
  for (const [n, f, w, h] of [["kanchi", kanchi, 120, 202], ["veshti", veshti, 130, 216]]) for (const x of ["", "-zari"]) J["wear-" + n + x] = async (d) => {
    const b = new Board(w, h, 2, 2); f(b); b.grain(0.14, 2.4); const c = await light(b, { L: [-0.62, -0.5, 0.6], front: [0.42, 0.42, 0.42], sh: 0.5, x: 0.56, shc: "#4A2E1E" }, d ? 8 : 40), g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { let au = 0; for (let j = 0; j < 4; j++) au += b.mat[((y * 2 + (j >> 1)) * b.W + k * 2 + (j & 1)) * 4] > 0.5 ? 0.25 : 0; const i = (y * c.width + k) * 4; if (x) D[i + 3] *= au; else D[i] = D[i + 1] = D[i + 2] = au < 0.5 ? Math.min(255, (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) * 1.04) : 170; }
    g.putImageData(im, 0, 0); return c; };
}

export const draw = [parts, carved, scenes];
