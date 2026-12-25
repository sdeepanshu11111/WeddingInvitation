/* Places and finishing: runs inside headless Chrome (see kit.mjs). places() -> window.PLACE.
   evening()   sky, stars, moon, hills, a lit building (a cut-out canvas) and its reflection in water, from one palette
   lamps()     floating lamps; glow() light on the air; dither() so dark skies never band
   scene()     wraps an 800 x 500 painted scene: relief, colour grade, size
   MOODS       the light of the four times of day. Add your own theme's moods in your theme file, in the same form. */
export function places() {
  const { rnd, fbm, ss, Board, light } = window.S, P2 = window.PAINT;
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext("2d")]; };
  const glow = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, col + Math.round(255 * Math.pow(1 - i / 10, 2.6)).toString(16).padStart(2, "0")); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  /** The evening: hor = the waterline, o.castle stands at o.cx, o.cw wide. Units are pixels. */
  function evening(W, H, hor, P, o) {
    const [c, g] = canvas(W, H), u = o.u, day = P.day;
    const G = (y0, y1, cols, at) => { const q = g.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => q.addColorStop(at ? at[i] : i / (cols.length - 1), k)); return q; };
    g.fillStyle = G(0, hor, P.sky, o.at ?? [0, 0.36, 0.66, 0.9, 1]); g.fillRect(0, 0, W, hor + 1);
    // the last light behind the hills
    g.globalCompositeOperation = "screen"; glow(g, o.sun ?? W / 2, hor - 20 * u, 300 * u, day ? "#FFF0C8" : P.sky[4], day ? 0.8 : 0.5); g.globalCompositeOperation = "source-over";
    // thin cloud, from noise
    { const w = Math.ceil(W / 4), h = Math.ceil(hor / 4), [k, kg] = canvas(w, h), im = kg.createImageData(w, h), a = [1, 3, 5].map((i) => parseInt(P.sky[day ? 0 : 4].slice(i, i + 2), 16)), z = 4 / u;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = y / h, n = fbm(x * z * 0.007 + 3, y * z * 0.034 + f * 2, 5), q = ss(0.5, 0.74, n) * ss(0.2, 0.75, f) * (1 - 0.6 * ss(0.85, 1, f)); const i = (y * w + x) * 4; im.data[i] = a[0]; im.data[i + 1] = a[1]; im.data[i + 2] = a[2]; im.data[i + 3] = 150 * q * (day ? 1 : 0.8); }
      kg.putImageData(im, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(k, 0, 0, W, hor); }
    if (!day) for (let i = 0; i < (W * hor) / (u * u) / 900; i++) { const x = rnd(i, 1) * W, y = Math.pow(rnd(i, 2), 1.3) * hor * 0.72, r = (0.35 + Math.pow(rnd(i, 3), 5) * 0.95) * u; g.fillStyle = "#fff"; g.globalAlpha = (0.25 + 0.65 * rnd(i, 4)) * (1 - y / hor); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (r > 1.12 * u) { g.globalCompositeOperation = "screen"; glow(g, x, y, r * 6, "#FFE9C8", 0.5); g.globalCompositeOperation = "source-over"; } }
    g.globalAlpha = 1;
    if (o.moon) { const [x, y, r] = o.moon; g.globalCompositeOperation = "screen"; glow(g, x, y, r * 7, day ? "#FFF6D8" : "#F6E3BE", 0.55); g.globalCompositeOperation = "source-over"; const q = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, "#FFFDF4"); q.addColorStop(1, "#F2DFB8"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#C9B08A"; for (let i = 0; i < 9; i++) { g.globalAlpha = 0.13; g.beginPath(); g.arc(x + (rnd(i, 7) - 0.5) * r * 1.2, y + (rnd(i, 8) - 0.5) * r * 1.2, r * (0.08 + rnd(i, 9) * 0.2), 0, 7); g.fill(); } g.globalAlpha = 1; }
    // hills, each ridge nearer and darker
    [[70, 0.0032, 0.42, 0], [46, 0.006, 0.7, 40], [26, 0.011, 1, 90]].forEach(([h, f, a, s], k) => { g.beginPath(); g.moveTo(0, hor); for (let x = 0; x <= W; x += 2) g.lineTo(x, hor - (h * (0.25 + 1.25 * fbm((x / u) * f + s, k * 7 + 1, 5)) - 4) * u * (o.hills ?? 1)); g.lineTo(W, hor); g.closePath(); g.fillStyle = G(hor - h * 1.3 * u, hor + h * 0.35 * u, [P.hill[k ? 1 : 0], P.sky[3]], [0.2, 1]); g.globalAlpha = a; g.fill(); }); g.globalAlpha = 1;
    g.fillStyle = G(hor - 34 * u, hor, [P.sky[4] + "00", P.sky[4] + "66"]); g.fillRect(0, hor - 34 * u, W, 34 * u);
    // the palace, its light on the air
    let cast = null, ch = 0;
    if (o.castle) {
      ch = (o.cw * o.castle.height) / o.castle.width; const [k, kg] = canvas(o.cw, ch); kg.imageSmoothingQuality = "high"; kg.drawImage(o.castle, 0, 0, o.cw, ch);
      kg.globalCompositeOperation = "source-atop"; const q = kg.createLinearGradient(0, ch * 0.2, 0, ch); q.addColorStop(0, P.sky[day ? 1 : 1] + (day ? "00" : "88")); q.addColorStop(0.75, P.sky[2] + "00"); kg.fillStyle = q; kg.fillRect(0, 0, o.cw, ch);
      cast = k; g.globalCompositeOperation = "screen"; glow(g, o.cx, hor - ch * 0.22, o.cw * 0.62, "#FF9A45", day ? 0.12 : 0.42); g.globalCompositeOperation = "source-over";
      g.drawImage(k, o.cx - o.cw / 2, hor - ch + 1);
      if (!day) { g.globalCompositeOperation = "screen"; g.filter = "blur(" + 9 * u * (o.cw / u / 460) + "px) brightness(0.85) contrast(1.5)"; g.globalAlpha = 0.42; g.drawImage(k, o.cx - o.cw / 2, hor - ch + 1); g.filter = "none"; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    }
    // the lake: what stands above it, upside down and broken by ripples
    const [m, mg] = canvas(W, H - hor); mg.filter = "blur(" + 0.7 * u + "px)"; mg.scale(1, -1); mg.drawImage(c, 0, Math.max(0, hor - (H - hor) * 1.5), W, Math.min(hor, (H - hor) * 1.5), 0, -(H - hor), W, H - hor); mg.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = P.water[2]; g.fillRect(0, hor, W, H - hor);
    for (let y = 0; y < H - hor; y++) { const f = y / u, amp = (0.3 + f * 0.034) * u, off = Math.sin(f * 1.15 / (1 + f * 0.012)) * amp + (fbm(f * 0.35, 3, 3) - 0.5) * amp * 5; const e = Math.ceil(Math.abs(off)) + 1; g.drawImage(m, 0, y, W, 1, off, hor + y, W, 1.6); if (off > 0) g.drawImage(m, 0, y, e, 1, 0, hor + y, e, 1.6); else g.drawImage(m, W - e, y, e, 1, W - e, hor + y, e, 1.6); }
    const w0 = P.water; g.fillStyle = G(hor, H, [w0[0] + (day ? "44" : "3a"), w0[1] + "9c", w0[2] + (day ? "a8" : "e6")], [0, 0.45, 1]); g.fillRect(0, hor, W, H - hor);
    // light on the ripples
    g.globalCompositeOperation = "screen"; for (let i = 0; i < 150 * (W / u / 390); i++) { const f = Math.pow(rnd(i, 21), 1.5), y = hor + 3 * u + f * (H - hor), mid = rnd(i, 24) < 0.6, x = mid && o.castle ? o.cx + (rnd(i, 22) - 0.5) * o.cw * (0.25 + f * 0.5) : rnd(i, 22) * W, w = (5 + rnd(i, 23) * 30) * (0.5 + f) * u; const q = g.createLinearGradient(x - w, 0, x + w, 0), k = mid && o.castle && !day ? "#FFB765" : P.sky[4]; q.addColorStop(0, k + "00"); q.addColorStop(0.5, k); q.addColorStop(1, k + "00"); g.fillStyle = q; g.globalAlpha = (mid ? 0.4 : 0.2) * (0.4 + 0.6 * rnd(i, 25)) * (1 - f * 0.5); g.beginPath(); g.ellipse(x, y, w, (0.5 + f * 0.9) * u, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.fillStyle = P.sky[4]; g.globalAlpha = 0.35; g.fillRect(0, hor - 0.4 * u, W, 0.9 * u); g.globalAlpha = 1;
    return [c, g];
  }
  const lampBoard = {};
  /** A floating lamp on a lotus leaf, lit once and reused. */
  const lamp = async (P, spp) => (lampBoard[P.id] ??= await (async () => { const b = new Board(80, 70, 3, 2); for (let i = 0; i < 9; i++) window.ART.leaf(b, 40, 52, -84 + i * 21, 30, 15, { z: i % 2, c: "#C4607A", plain: true, m: "petal" }); window.ART.diya(b, 40, 42, 0.95, 8); return light(b, { ...P.night, x: 0.9, sh: 0 }, spp); })());
  async function lamps(g, P, u, list, hor, H, spp) {
    const l = await lamp(P, spp); g.imageSmoothingQuality = "high";
    for (const [x, y, s] of list) { const w = 80 * s * u, h = 70 * s * u; g.save(); g.globalAlpha = 0.38; g.translate(x, y); g.scale(1, -0.7); g.filter = "blur(" + 1.2 * u + "px)"; g.drawImage(l, -w / 2, -h * 0.8, w, h); g.restore(); g.drawImage(l, x - w / 2, y - h * 0.8, w, h); g.globalCompositeOperation = "screen"; glow(g, x, y - 26 * s * u, 46 * s * u, "#FF9C3C", P.day ? 0.4 : 0.8); g.globalCompositeOperation = "source-over"; }
  }
  /** Film grain, so a night sky never bands. */
  const dither = (g, W, H, a = 5) => { const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const n = (rnd(i * 0.013, i % 97) - 0.5) * a; D[i] += n; D[i + 1] += n; D[i + 2] += n; } g.putImageData(im, 0, 0); };
  /* room: stone of the photo window. arch: stone of the opening, inside: the light on it. night: the light on the building. */
  const MOODS = {
    dusk: { room: { paper: '#F8F0E4', stone: '#ECDCC5', shade: '#DBC3A6', vein: '#B08A6A', f1: ['#4E0714', '#A32237'], f2: ['#E3A64A', '#FBE3B4'], map: '#7E9A74' }, id: 's', arch: { stone: '#D3A08C', trim: '#EFD0BA', vein: '#8E4A56', deep: '#6E2F48', gem: '#8E0F24', tablet: '#FBF1E2' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.25, 0.85, 0.62], top: [0.34, 0.24, 0.5], bot: [0.62, 0.3, 0.26], front: [0.24, 0.14, 0.27], glow: 3, rim: 0.5, x: 0.7 }, sky: ["#170F3A", "#41205F", "#93345F", "#E5774F", "#FBC177"], water: ["#A84B5B", "#3A1C4B", "#150D30"], hill: ["#6E2F58", "#4B2450"], stone: { stone: "#CFA592", dark: "#94646C", trim: "#E8CBB6", lamp: 1 }, night: { L: [-0.75, -0.3, 0.42], key: [1.25, 0.66, 0.46], top: [0.2, 0.13, 0.36], bot: [0.42, 0.2, 0.22], front: [0.12, 0.07, 0.17], glow: 3.4, rim: 0.5, x: 0.72 } },
    night: { room: { paper: '#F1F4F6', stone: '#E2E6E6', shade: '#C6D0D6', vein: '#7F95A6', f1: ['#0F2C57', '#3F6FA6'], f2: ['#C9A24E', '#F4E6BF'], map: '#7FA0A0' }, id: 'c', arch: { stone: '#B9C6D2', trim: '#DEE6EB', vein: '#6F879C', deep: '#24405C', gem: '#12407A', tablet: '#F5F7F7' }, inside: { L: [-0.5, -0.62, 0.62], key: [0.72, 0.86, 1.02], top: [0.2, 0.32, 0.52], bot: [0.42, 0.3, 0.24], front: [0.11, 0.16, 0.25], glow: 3, rim: 0.4, x: 0.74 }, sky: ["#050B1F", "#0C1E40", "#1B4063", "#47758C", "#9DBFBF"], water: ["#37647C", "#0F2944", "#050D20"], hill: ["#24506A", "#17384F"], stone: { stone: "#C9D3DA", dark: "#93A6B5", trim: "#E8EEF0", lamp: 1 }, night: { L: [-0.7, -0.5, 0.42], key: [0.62, 0.8, 1.02], top: [0.1, 0.17, 0.32], bot: [0.12, 0.14, 0.2], front: [0.05, 0.08, 0.15], glow: 3.4, rim: 0.4, x: 0.74 } },
    rose: { room: { paper: '#FCF0EA', stone: '#F0D6CA', shade: '#E2B9AC', vein: '#BC7A80', f1: ['#650428', '#BE2A62'], f2: ['#EBA25A', '#FFE3C0'], map: '#8FA780' }, id: 'g', arch: { stone: '#E79C8E', trim: '#F9D6C6', vein: '#B0506A', deep: '#7E2850', gem: '#A00F4A', tablet: '#FFF3EA' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.4, 0.98, 0.82], top: [0.46, 0.26, 0.42], bot: [0.66, 0.34, 0.32], front: [0.3, 0.17, 0.24], glow: 3, rim: 0.5, x: 0.68 }, sky: ["#4A0B36", "#93164F", "#D34270", "#F48E84", "#FFD3A8"], water: ["#D9647B", "#7C2050", "#360A2A"], hill: ["#A83C66", "#7C2453"], stone: { stone: "#E08F7E", dark: "#B4566A", trim: "#F6D2BE", lamp: 1 }, night: { L: [-0.75, -0.35, 0.45], key: [1.55, 0.86, 0.66], top: [0.36, 0.15, 0.3], bot: [0.5, 0.22, 0.24], front: [0.18, 0.08, 0.14], glow: 3.4, rim: 0.5, x: 0.72 } },
    dawn: { room: { paper: '#FBF5EA', stone: '#F0E1CB', shade: '#E0CAAC', vein: '#B98E6E', f1: ['#6E0F26', '#C44A56'], f2: ['#E8964E', '#FFE2BC'], map: '#8CA37C' }, id: 'm', day: 1, arch: { stone: '#F1DEC8', trim: '#FBF1E3', vein: '#C99E82', deep: '#A8745E', gem: '#A5213F', tablet: '#FFFBF3' }, inside: { L: [-0.5, -0.62, 0.62], key: [1.7, 1.42, 1.12], top: [0.55, 0.52, 0.56], bot: [0.62, 0.46, 0.38], front: [0.4, 0.35, 0.34], glow: 2.6, rim: 0.4, x: 0.6 }, sky: ["#FFF3E2", "#FEE6CF", "#FBD0B4", "#F6B296", "#FBDDB4"], water: ["#F3B79E", "#DE9A8C", "#B96F70"], hill: ["#E3A08D", "#CF8580"], stone: { stone: "#F2DCC4", dark: "#D9B496", trim: "#FBF0E0", lamp: 0.34 }, night: { L: [-0.75, -0.42, 0.5], key: [2.1, 1.6, 1.16], top: [0.5, 0.44, 0.52], bot: [0.6, 0.4, 0.34], front: [0.3, 0.24, 0.26], glow: 2.2, rim: 0.4, x: 0.6 } },
  };
  /** A painted function scene: fn(g, bg) paints 800 x 500 on g. The grade keeps every scene in the light of the carved ones. */
  const scene = (fn) => async (draft) => {
    const { mk, relief, shrink, grain } = P2, S = 2, g = mk(800 * S, 500 * S); g.S = S; g.setTransform(S, 0, 0, S, 0, 0); await fn(g, draft); relief(g, { r: [[1, 0]], lum: 5, lr: 1, amb: 0.74, dif: 0.35 });
    const w = 800 * S, h = 500 * S, [c, q] = canvas(w, h); q.filter = "saturate(0.86) contrast(1.03)"; q.drawImage(g.canvas, 0, 0); q.filter = "none";
    q.globalCompositeOperation = "soft-light"; const a = q.createRadialGradient(w * 0.42, h * 0.3, 0, w * 0.5, h * 0.5, w * 0.62); a.addColorStop(0, "rgba(255,226,176,0.42)"); a.addColorStop(0.6, "rgba(255,214,170,0.1)"); a.addColorStop(1, "rgba(40,10,40,0.34)"); q.fillStyle = a; q.fillRect(0, 0, w, h); q.globalCompositeOperation = "source-over";
    q.S = S; grain(q, 2.4, 3, 8); return shrink(q, 800).canvas;
  };
  window.PLACE = { canvas, glow, evening, lamp, lamps, dither, scene, MOODS };
}
