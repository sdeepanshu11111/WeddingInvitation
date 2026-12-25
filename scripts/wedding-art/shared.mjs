/* What every wedding page shares, whatever its theme: paper, the clothes on their rail, the plan of streets, the letter, the
   gold rule under a heading. node scripts/wedding-art.mjs --theme=shared. How it works: kit.mjs. */
export const pictures = [
  ["paper", 420, 0, 86], ["map", 720, 940, 66], ["letter", 460, 640, 76], ["rule", 560, 0, 80], ["rail", 760, 0, 78],
  ...["lehenga", "sherwani", "drape", "saree"].flatMap((n) => [["wear-" + n, { lehenga: 300, sherwani: 230, drape: 160, saree: 212 }[n], 0, 74], ["wear-" + n + "-zari", { lehenga: 300, sherwani: 230, drape: 160, saree: 212 }[n], 0, 70]]),
];

export const draw = [function shared() {
  const { Board, light } = window.S, A = window.ART, P = window.PAINT, J = {};
  const o = { paper: A.marble("#F1E6CF", "#C9AE82", 0.02, 0.2), paper2: A.marble("#E2D2B0", "#B5966A", 0.02, 0.26), f1: ["#4E0714", "#8E1F2E"], f2: ["#E3A64A", "#FBE3B4"], map: "#9BAA82" };
  const warm = { key: [2.0, 1.78, 1.46], top: [0.7, 0.7, 0.72], x: 0.57 };
  J.map = async (d) => { const b = new Board(340, 200, 3, 2); A.plan(b, o); b.grain(0.08); return light(b, warm, d ? 8 : 40); };
  J.rule = async (d) => { const b = new Board(300, 48, 2, 3); A.rule(b, { f1: ["#8E1F2E", "#D98A7E"], f2: ["#E3A64A", "#FBE9CF"] }); b.grain(0.08); return light(b, warm, d ? 8 : 48); };
  J.letter = async (d) => { const b = new Board(256, 210, 3, 2); b.at(126, 106, { s: 1.12 }, () => b.at(-100, -112, () => A.ICON.letter(b))); A.leaf(b, 190, 174, 78, 34, 13); A.leaf(b, 182, 178, 112, 30, 12); A.marigold(b, 190, 164, 14, { z: 10, c: A.MG.yellow }); A.marigold(b, 210, 174, 10, { z: 8, c: A.MG.orange }); b.grain(0.1); return light(b, { ...warm, x: 0.6, sh: 0.5 }, d ? 8 : 40); };
  J.rail = async (d) => { const b = new Board(380, 30, 2, 2); A.rail(b); return light(b, { sh: 0.5 }, d ? 8 : 40); };
  /** Cloth in white, tinted by the page with the couple's own colours; -zari is only its gold, laid over. */
  for (const [n, w, h] of [["drape", 90, 196], ["sherwani", 130, 212], ["lehenga", 170, 222], ["saree", 120, 202]]) for (const x of ["", "-zari"]) J["wear-" + n + x] = async (d) => {
    const b = new Board(w, h, 2, 2); A[n](b); b.grain(0.14, 2.4); const c = await light(b, { L: [-0.62, -0.5, 0.6], front: [0.42, 0.42, 0.42], sh: 0.5, x: 0.56, shc: "#4A2E1E" }, d ? 8 : 40), g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { let au = 0; for (let j = 0; j < 4; j++) au += b.mat[((y * 2 + (j >> 1)) * b.W + k * 2 + (j & 1)) * 4] > 0.5 ? 0.25 : 0; const i = (y * c.width + k) * 4; if (x) D[i + 3] *= au; else { const l = au < 0.5 ? Math.min(255, (D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) * 1.04) : 170; D[i] = D[i + 1] = D[i + 2] = l; } }
    g.putImageData(im, 0, 0); return c; };
  /** Handmade paper, near white: the page gives it its colour. It repeats. */
  J.paper = () => { const { mk, noise, seed, rr, rnd, pick, brush, cos, sin, TAU } = P; const N = 420, g = mk(N, N), im = g.createImageData(N, N), a = noise(N, N, 140, 4, 21), b = noise(N, N, 7, 3, 22), c = noise(N, N, 2, 1, 23); for (let i = 0; i < N * N; i++) { const v = 249 + (a[i] - 0.5) * 26 + (b[i] - 0.5) * 9 + (c[i] - 0.5) * 7; im.data.set([v, v - 0.5, v - 2, 255], i * 4); } g.putImageData(im, 0, 0); seed(24);
    for (let i = 0; i < 230; i++) { const x = rr(0, N), y = rr(0, N), l = rr(6, 34), t = rr(0, TAU), q = [[0, 0]]; let an = t; for (let k = 0; k < 6; k++) { an += rr(-0.5, 0.5); q.push([q[k][0] + cos(an) * l / 6, q[k][1] + sin(an) * l / 6]); } const col = rnd() > 0.45 ? "#FFFFFF" : pick(["#A98F6E", "#C2A98A", "#8E7A66"]), al = col === "#FFFFFF" ? rr(0.2, 0.45) : rr(0.05, 0.14), wd = rr(0.5, 1.2); for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) brush(g, q.map((z) => [x + dx + z[0], y + dy + z[1]]), 0.3, 0.2, col, al, wd); } return g; };
  return J;
}];
