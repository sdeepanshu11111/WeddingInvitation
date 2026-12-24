import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Petals, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, VenueBlock } from "@/components/blocks";
import { SkyWords as Sky, Stars } from "@/components/illustrated";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Mehendi Bagh, "the henna garden" (2026-12-24): an illustrated design for the Mehendi. One garden, one evening: an old
   tree with a takht and cushions under it, a striped shamiana behind, a peacock crossing the lawn. The light goes from
   gold to dusk while the lanterns in the tree come on one after another, then the fireflies.
   Its heart is the names scene: two open hands rise into the frame and the henna draws itself on them, from the middle of
   the palm to the fingertips, with the couple's initials in the palms and their names at the wrists, while a henna cone
   writes the names above. The paste then darkens to its red, as it does overnight. At the end the finished hands fold.
   The hands, the garden and the flowers are plain SVG and functions of time. With one name only, the "&" goes and the
   second palm gets a flower. */

type Paint = {
  gold: string[]; dusk: string[]; sun: string; stars: number; leaf: string[]; trunk: string[]; far: string[]; lawn: string[];
  stripe: string[]; bloom: string[]; night: string; dark: number; glow: string; glass: string[]; metal: string[]; wood: string[]; cloth: string[]; near: string[];
  nail: string; bangle: string[];
};
/** gold = the sky it opens under, dusk = the one it ends under. */
const PAINT: Record<string, Paint> = {
  bagh: { gold: ["#0D3527", "#235A3B", "#7C9145", "#EDAA3E", "#FFD982"], dusk: ["#031A15", "#07352A", "#1C5C42", "#A8893F", "#F2A23E"], sun: "#FFE3A0", stars: 0.9, leaf: ["#0A2F23", "#124530", "#1D603F", "#3F8850", "#A3BE5E"], trunk: ["#2E1B14", "#5B3A25", "#A5713F"], far: ["#4E7B45", "#28583C"], lawn: ["#5E8F45", "#0E3626"], stripe: ["#F7E7C4", "#C8324F"], bloom: ["#E23D7E", "#B01F63", "#FF86AE"], night: "#04231C", dark: 0.36, glow: "#FFD37A", glass: ["#F2A32C", "#D93A5C", "#2FA57C", "#3F7FD0"], metal: ["#E9BE5A", "#8A5D1E"], wood: ["#7A3F22", "#4A2214", "#C98A4B"], cloth: ["#FFF3DC", "#D4365A", "#F0A42E", "#1E7A5A"], near: ["#03140F", "#0A2A1E"], nail: "#C2263E", bangle: ["#2E9E6B", "#D23B55", "#0E4A35"] },
  shaam: { gold: ["#33113F", "#6A2454", "#C0506A", "#F4925C", "#FFD18C"], dusk: ["#12082A", "#301144", "#5E2157", "#AF4660", "#F28E58"], sun: "#FFDFA6", stars: 1, leaf: ["#1C1633", "#2D2544", "#41414F", "#687556", "#C9AE66"], trunk: ["#25131F", "#553038", "#AE6E52"], far: ["#8A3F62", "#532451"], lawn: ["#6E5A58", "#241433"], stripe: ["#FBE6CC", "#7C2B79"], bloom: ["#F0568E", "#B82A72", "#FFA0BC"], night: "#170A30", dark: 0.36, glow: "#FFD080", glass: ["#F5A93A", "#E2446E", "#8E5BD0", "#3BA79A"], metal: ["#EDC067", "#8A5630"], wood: ["#7B3A35", "#451A25", "#CE8A5A"], cloth: ["#FFF0DE", "#C93070", "#F0A23A", "#6B3A93"], near: ["#0B0419", "#1F0F33"], nail: "#C2263E", bangle: ["#8E5BD0", "#E2446E", "#3E1A5E"] },
  jheel: { gold: ["#063B45", "#0F6873", "#5BA39A", "#F6A583", "#FFD6A6"], dusk: ["#021F28", "#053B46", "#0E5F69", "#7C8D86", "#F58F6E"], sun: "#FFE2BC", stars: 0.9, leaf: ["#032A30", "#074246", "#0D5F5D", "#378A78", "#A6C48A"], trunk: ["#27201F", "#5C4038", "#B57F5E"], far: ["#3E8580", "#175A62"], lawn: ["#4F9079", "#06343C"], stripe: ["#FFEBD8", "#EF6F5C"], bloom: ["#FF7A66", "#D44A55", "#FFB49E"], night: "#02262F", dark: 0.35, glow: "#FFDA8E", glass: ["#FFB04A", "#FF6F61", "#3CC0B0", "#F6D36B"], metal: ["#EBC777", "#8C6530"], wood: ["#8A4A34", "#4F2520", "#D69A68"], cloth: ["#FFF4E6", "#EF6F5C", "#F4B04A", "#12787C"], near: ["#02161C", "#072F36"], nail: "#D8424A", bangle: ["#1FA39A", "#EF6F5C", "#0A4F55"] },
  subah: { gold: ["#F6FCF4", "#E6F6EA", "#D5EFDF", "#FCE5DA", "#FFF2D6"], dusk: ["#EFF9F0", "#DDF3E6", "#E9EDE0", "#FBD6CD", "#FFE6C6"], sun: "#FFF8DC", stars: 0, leaf: ["#4B8A6C", "#639F7D", "#83B891", "#A8D0A4", "#DDEBB9"], trunk: ["#7A5444", "#A77B5F", "#DDB48C"], far: ["#B9DCC0", "#94C6A6"], lawn: ["#C2E0AE", "#86BB8D"], stripe: ["#FFFAF0", "#EE8FA6"], bloom: ["#EE5F92", "#CF3F78", "#FFB1C9"], night: "#F2A98E", dark: 0.14, glow: "#FFC861", glass: ["#F5A83C", "#E85B82", "#3FB08C", "#5F9FDB"], metal: ["#D9A441", "#94641F"], wood: ["#B06C48", "#7E4730", "#E4B283"], cloth: ["#FFFFFF", "#E85B82", "#F5B044", "#3B9C7B"], near: ["#3F7D60", "#5C9B78"], nail: "#D43A62", bangle: ["#3FB08C", "#E85B82", "#1F7055"] },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.bagh;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a: string, b: string, k: number) => { const x = hex(a), y = hex(b); return "rgb(" + x.map((n, i) => Math.round(mix(k, n, y[i]))).join(",") + ")"; };
/** The garden's colours as evening falls, in 30 steps too small to see: the painted parts are drawn anew once a step
    instead of once a frame. */
const STEPS = 30, evenings = new Map<string, Paint>();
const evening = (theme: Theme, step: number): Paint => {
  const key = theme.id + step, p = paintOf(theme), k = (p.dark * step) / STEPS, d = (c: string[]) => c.map((x) => blend(x, p.night, k));
  if (!evenings.has(key)) evenings.set(key, { ...p, leaf: d(p.leaf), trunk: d(p.trunk), far: d(p.far), lawn: d(p.lawn), stripe: d(p.stripe), bloom: d(p.bloom), wood: d(p.wood), cloth: d(p.cloth), metal: d(p.metal), near: d(p.near) });
  return evenings.get(key)!;
};
/** Gradients: colours with their places and opacities. */
type Stops = [number, string, number?][];
const stopsOf = (s: Stops) => s.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a} />);
const Lin = ({ id, s, ...at }: { id: string; s: Stops } & React.SVGProps<SVGLinearGradientElement>) => <linearGradient id={id} x1="0" y1="0" x2="0" y2="1" {...(at as object)}>{stopsOf(s)}</linearGradient>;
const Rad = ({ id, s }: { id: string; s: Stops }) => <radialGradient id={id}>{stopsOf(s)}</radialGradient>;

/* ---------------- The hands. One left hand, palm towards us, wrist at 0,0 and fingers up (about 480 x 900); the right hand is its mirror.
   Each finger is its own piece on a joint, so the hand can fan open and close. ---------------- */
type Pt = [number, number];
/** A smooth line through points. */
const curve = (p: Pt[], closed = false) => {
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = "M" + f1(p[0][0]) + " " + f1(p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += "C" + f1(b[0] + (c[0] - a[0]) / 6) + " " + f1(b[1] + (c[1] - a[1]) / 6) + " " + f1(c[0] - (e[0] - b[0]) / 6) + " " + f1(c[1] - (e[1] - b[1]) / 6) + " " + f1(c[0]) + " " + f1(c[1]);
  }
  return d + (closed ? "Z" : "");
};
const dot = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "a" + r + " " + r + " 0 1 0 " + f1(2 * r) + " 0a" + r + " " + r + " 0 1 0 " + f1(-2 * r) + " 0Z";
const polar = (cx: number, cy: number, r: number, a: number): Pt => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
const spots = (n: number) => Array.from({ length: n }, (_, i) => i);

const SKIN = { lit: "#F6CDA4", base: "#E6AE80", mid: "#D3936A", shade: "#B06F4B", line: "#7F4630" };

/** x, y = the joint at the palm, a = its lean, L = length, w = width, b = how far its tip curves sideways. */
type Digit = { x: number; y: number; a: number; L: number; w: number; b: number; k: number };
const DIGITS: Digit[] = [
  { x: -121, y: -456, a: -8, L: 370, w: 77, b: 12, k: 0 },
  { x: -41, y: -482, a: -2, L: 418, w: 79, b: 4, k: 1 },
  { x: 40, y: -472, a: 4, L: 386, w: 75, b: -6, k: 2 },
  { x: 114, y: -428, a: 12, L: 304, w: 63, b: -14, k: 3 },
];
const THUMB: Digit = { x: -164, y: -214, a: -29, L: 284, w: 88, b: -26, k: 4 };

/** Half widths along a finger: the soft pads between the joints, then the round tip. */
const WIDE: Pt[] = [[-0.16, 0.5], [0, 0.5], [0.16, 0.5], [0.33, 0.465], [0.5, 0.48], [0.65, 0.44], [0.78, 0.45], [0.87, 0.42], [0.935, 0.34], [0.975, 0.22], [0.994, 0.1], [1, 0]];
const half = (u: number) => { const i = Math.max(1, WIDE.findIndex(([q]) => q >= u)); const [a, p] = WIDE[i - 1], [b, q] = WIDE[i]; return p + ((q - p) * (u - a)) / (b - a); };
/** A place on a finger: u = 0 at the joint, 1 at the tip; s = -1 to 1 across it. */
const on = (g: Digit) => (u: number, s: number): Pt => [g.b * u * u + s * half(u) * g.w, -u * g.L];
const digitShape = (g: Digit) => {
  const p = on(g);
  const s = (u: number) => (u < 0 ? 0.55 : 1); // the root is hidden in the palm
  return curve([...WIDE.map(([u]) => p(u, s(u))), ...WIDE.slice(0, -1).reverse().map(([u]) => p(u, -s(u)))], true);
};
const PALM = curve([[-60, 50], [-100, 46], [-100, 40], [-103, -10], [-117, -66], [-144, -108], [-174, -148], [-201, -192], [-194, -244], [-166, -310], [-157, -360], [-155, -410], [-157, -440], [-121, -486], [-84, -492], [-41, -508], [2, -500], [43, -496], [82, -474], [114, -448], [140, -404], [150, -345], [150, -262], [136, -156], [112, -60], [103, -10], [100, 40], [100, 46], [60, 50]], true);
const ARM = "M-100 20C-102 130 -112 260 -122 700H122C112 260 102 130 100 20Z";

const across = (g: Digit, u: number, bow = 0.014) => {
  const p = on(g), a = p(u, -0.98), b = p(u, 0.98), c = p(u - bow * 2, 0);
  return "M" + f1(a[0]) + " " + f1(a[1]) + "Q" + f1(c[0]) + " " + f1(c[1]) + " " + f1(b[0]) + " " + f1(b[1]);
};
/** A leaf from one point to another, `f` = how fat. */
const leaf = ([x, y]: Pt, [X, Y]: Pt, f = 0.32) => {
  const nx = -(Y - y) * f, ny = (X - x) * f, mx = x + (X - x) * 0.42, my = y + (Y - y) * 0.42;
  return "M" + f1(x) + " " + f1(y) + "Q" + f1(mx + nx) + " " + f1(my + ny) + " " + f1(X) + " " + f1(Y) + "Q" + f1(mx - nx) + " " + f1(my - ny) + " " + f1(x) + " " + f1(y) + "Z";
};
const petals = (cx: number, cy: number, r1: number, r2: number, n: number, w: number, rot = 0) =>
  spots(n).map((i) => {
    const a = ((i + rot) / n) * Math.PI * 2, h = (w * Math.PI) / n;
    const [q0, q1, q2, q3, q4] = [polar(cx, cy, r1, a - h * 0.7), polar(cx, cy, r1 + (r2 - r1) * 0.62, a - h * 1.25), polar(cx, cy, r2, a), polar(cx, cy, r1 + (r2 - r1) * 0.62, a + h * 1.25), polar(cx, cy, r1, a + h * 0.7)];
    return "M" + q0.map(f1).join(" ") + "Q" + q1.map(f1).join(" ") + " " + q2.map(f1).join(" ") + "Q" + q3.map(f1).join(" ") + " " + q4.map(f1).join(" ");
  }).join("");
const scallops = (cx: number, cy: number, r: number, n: number, out: number, rot = 0) =>
  spots(n).map((i) => {
    const a = ((i + rot) / n) * Math.PI * 2, h = Math.PI / n;
    return "M" + polar(cx, cy, r, a - h).map(f1).join(" ") + "Q" + polar(cx, cy, r + out * 2, a).map(f1).join(" ") + " " + polar(cx, cy, r, a + h).map(f1).join(" ");
  }).join("");
const ring = (cx: number, cy: number, r: number) => curve(spots(14).map((i) => polar(cx, cy, r, (i / 14) * Math.PI * 2)), true);
const dots = (cx: number, cy: number, r: number, n: number, size: number, rot = 0) => spots(n).map((i) => dot(...polar(cx, cy, r, ((i + rot) / n) * Math.PI * 2), size)).join("");
/** A paisley (ambi): `s` = its height, turned by `rot` degrees, `m` = -1 for its mirror. */
const ambi = (x: number, y: number, s: number, rot: number, m = 1, k = 1) => {
  const c = Math.cos((rot * Math.PI) / 180), n = Math.sin((rot * Math.PI) / 180);
  const pts: Pt[] = [[0.1, -0.62], [-0.16, -0.42], [-0.34, -0.1], [-0.33, 0.2], [-0.08, 0.38], [0.2, 0.3], [0.32, 0.06], [0.2, -0.16], [0.08, -0.32], [0.16, -0.52], [0.34, -0.6]];
  return curve(pts.map(([a, b]) => { const u = a * m * s * k, w = (b * k + (1 - k) * 0.08) * s; return [x + u * c - w * n, y + u * n + w * c]; }));
};

type Step = { d: string; at: number; to: number; w?: number; fill?: boolean; len: number };
/** The longest piece of a path (its control points give an upper bound): how much dash it takes to draw it. */
const reach = (d: string) =>
  Math.max(...d.split("M").slice(1).map((s) => {
    const n = (s.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    let l = 0;
    for (let i = 2; i + 1 < n.length; i += 2) l += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]);
    return l;
  })) + 2;
const draw = (at: number, to: number, d: string, w = 3): Step => ({ d, at, to, w, len: Math.ceil(reach(d)) });
const fill = (at: number, to: number, d: string): Step => ({ d, at, to, fill: true, len: 0 });

/** The henna of one finger: a band, a pattern of its own, a band at the middle joint, a vine, and a dipped fingertip. */
const fingerHenna = (g: Digit): Step[] => {
  const p = on(g), th = g.k === 4;
  const A = th ? 0.24 : 0.13, B = th ? 0.5 : 0.41, C = th ? 0.55 : 0.47, D = 0.635;
  const z = 0.36 + g.k * 0.012; // the fingers follow the palm, one a little after another
  const row = (u: number, n: number, r: number) => spots(n).map((i) => dot(...p(u - 0.006 * (1 - Math.pow((i / (n - 1)) * 2 - 1, 2)), ((i / (n - 1)) * 2 - 1) * 0.82), r)).join("");
  const arches = (u: number, h: number, n: number) => spots(n).map((i) => { const a = p(u, (i / n) * 1.9 - 0.95), b = p(u, ((i + 1) / n) * 1.9 - 0.95), c = p(u + h, ((i + 0.5) / n) * 1.9 - 0.95); return "M" + a.map(f1).join(" ") + "Q" + c.map(f1).join(" ") + " " + b.map(f1).join(" "); }).join("");
  const vine = (u0: number, u1: number, turns: number, m: number) => {
    const N = 22, stem = curve(spots(N + 1).map((i) => p(u0 + ((u1 - u0) * i) / N, m * 0.34 * Math.sin((i / N) * Math.PI * turns))));
    const lv: string[] = [], solid: string[] = [], sp: string[] = [];
    for (let j = 0; j < turns; j++) {
      const q = (j + 0.5) / turns, s = (j % 2 ? -1 : 1) * m, u = u0 + (u1 - u0) * q, du = (u1 - u0) / turns;
      const root = p(u - du * 0.1, s * 0.34);
      lv.push(leaf(root, p(u + du * 0.55, s * 0.92), 0.34));
      solid.push(leaf(root, p(u + du * 0.3, s * 0.74), 0.2), leaf(p(u - du * 0.3, s * 0.28), p(u + du * 0.1, -s * 0.62), 0.34));
      sp.push(dot(...p(u - du * 0.32, -s * 0.72), 2.6), dot(...p(u - du * 0.5, s * 0.8), 2.4));
    }
    return { stem, leaves: lv.join(""), spots: solid.join("") + sp.join("") };
  };
  const mid = (A + B) / 2;
  const body: Step[] = [];
  if (g.k === 1) {
    const n = 4, h = (B - A) / n;
    body.push(draw(z + 0.05, z + 0.2, spots(n).map((i) => [[-1, 0, 0], [0, 1, 0], [-1, 0, 1], [0, 1, 1]].map(([a, b, f]) => "M" + p(A + h * (i + (f ? 1 : 0)), a * 0.94).map(f1).join(" ") + "L" + p(A + h * (i + (f ? 0 : 1)), b * 0.94).map(f1).join(" ")).join("")).join(""), 2.4));
    body.push(fill(z + 0.14, z + 0.26, spots(n).map((i) => [-0.5, 0.5].map((s) => dot(...p(A + h * (i + 0.5), s), 4)).join("") + dot(...p(A + h * i + 0.001, 0), 3.4)).join("")));
  } else if (g.k === 2) {
    body.push(draw(z + 0.05, z + 0.2, [0.27, 0.74].map((q) => { const c = p(A + (B - A) * q, 0); return petals(c[0], c[1], 7, 25, 8, 0.8) + ring(c[0], c[1], 6); }).join(""), 2.4));
    body.push(fill(z + 0.14, z + 0.26, [0.27, 0.74].map((q) => { const c = p(A + (B - A) * q, 0); return dot(c[0], c[1], 3) + dots(c[0], c[1], 30, 8, 2.2, 0.5); }).join("") + [-1, 1].map((s) => leaf(p(mid, s * 0.2), p(mid, s * 0.92), 0.4)).join("")));
  } else { const vn = vine(A, B, th ? 2 : 3, g.k === 3 ? -1 : 1); body.push(draw(z + 0.04, z + 0.2, vn.stem, 2.8), draw(z + 0.08, z + 0.24, vn.leaves, 2.2), fill(z + 0.16, z + 0.28, vn.spots)); }
  const top = vine(C + 0.012, D, th ? 1 : 2, g.k % 2 ? 1 : -1);
  const cap = curve([...WIDE.filter(([u]) => u > 0.74).map(([u]) => p(u, 0.96)), ...WIDE.filter(([u]) => u > 0.74 && u < 1).reverse().map(([u]) => p(u, -0.96)), p(0.712, -0.94), p(0.735, -0.62), p(0.712, -0.31), p(0.735, 0), p(0.712, 0.31), p(0.735, 0.62), p(0.712, 0.94)], true);
  return [
    draw(z, z + 0.08, across(g, th ? 0.15 : 0.03), 8),
    draw(z + 0.02, z + 0.08, across(g, th ? 0.176 : 0.056), 2.4),
    draw(z + 0.03, z + 0.1, arches(th ? 0.185 : 0.066, 0.052, 5), 2.6),
    ...body,
    draw(z + 0.22, z + 0.29, across(g, B + 0.012) + across(g, C - 0.006), 3.4),
    fill(z + 0.25, z + 0.31, row((B + C) / 2 + 0.003, 6, 3)),
    draw(z + 0.27, z + 0.36, top.stem, 2.6),
    draw(z + 0.29, z + 0.39, top.leaves, 2.2),
    fill(z + 0.32, z + 0.41, top.spots),
    draw(z + 0.36, z + 0.42, across(g, 0.652) + across(g, 0.672), 3),
    fill(z + 0.39, z + 0.44, row(0.695, 6, 2.6)),
    fill(z + 0.42, z + 0.52, cap),
  ];
};

const M: Pt = [-2, -262]; // the middle of the palm's mandala
/** Two sprays of leaves that climb the edges of the palm: one to the thumb, one under the little finger. */
const sprig = (p: Pt[], m: number): Step[] => {
  const lv = p.slice(1).map(([x, y], i) => { const [a, b] = p[i], dx = x - a, dy = y - b; return leaf([a, b], [a + dx * 0.6 - dy * 0.4 * m, b + dy * 0.6 + dx * 0.4 * m], 0.34) + leaf([a, b], [a + dx * 0.65 + dy * 0.4 * m, b + dy * 0.75 - dx * 0.4 * m], 0.34); });
  return [draw(0.36, 0.48, curve(p), 2.6), fill(0.4, 0.52, lv.join(""))];
};
const SPRIGS = [sprig([[-84, -40], [-98, -84], [-122, -124], [-148, -160]], 1), sprig([[84, -40], [96, -84], [110, -126], [121, -164]], -1)];
const PALM_HENNA: Step[] = [
  draw(0, 0.07, ring(...M, 36), 3.4),
  draw(0.03, 0.09, ring(...M, 42), 2),
  draw(0.06, 0.17, petals(...M, 44, 78, 12, 0.92), 3),
  fill(0.13, 0.2, petals(...M, 48, 66, 12, 0.36)),
  draw(0.15, 0.24, ring(...M, 86), 8),
  fill(0.2, 0.27, dots(...M, 97, 36, 2.7)),
  draw(0.22, 0.34, petals(...M, 104, 146, 16, 0.94), 3),
  fill(0.27, 0.36, petals(...M, 104, 131, 16, 0.44)),
  fill(0.32, 0.38, dots(...M, 146, 16, 3.4, 0.5)),
  // towards the fingers
  draw(0.3, 0.4, DIGITS.map((g) => [-22, 0, 22].map((dx) => leaf([g.x + g.a * -0.6, g.y + 58], [g.x + dx, g.y + 14 + Math.abs(dx) * 0.5], 0.3)).join("")).join(""), 2.4),
  // the pendant and the paisleys, down to the wrist
  draw(0.34, 0.46, ambi(-56, -78, 74, 14, 1) + ambi(52, -78, 74, -14, -1), 3),
  fill(0.4, 0.5, ambi(-56, -78, 74, 14, 1, 0.52) + ambi(52, -78, 74, -14, -1, 0.52)),
  ...SPRIGS[0], ...SPRIGS[1],
  draw(0.36, 0.44, leaf([-2, -34], [-2, -106], 0.34) + leaf([-2, -40], [-2, -88], 0.26), 2.6),
  fill(0.42, 0.5, dot(-2, -22, 4.5) + [-1, 1].map((s) => dot(-2 + s * 25, -40, 3) + dot(-2 + s * 24, -110, 3)).join("")),
  // the wrist: a cuff
  draw(0.44, 0.52, "M-102 -8Q0 14 102 -8M-102 0Q0 22 102 0", 3.4),
  draw(0.48, 0.58, spots(12).map((i) => { const x = -98 + i * 16.4, y = (q: number) => 12 - Math.pow(q / 102, 2) * 20; return "M" + f1(x) + " " + f1(y(x)) + "Q" + f1(x + 8) + " " + f1(y(x + 8) + 26) + " " + f1(x + 16.4) + " " + f1(y(x + 16.4)); }).join(""), 2.4),
  draw(0.54, 0.62, "M-103 58Q0 80 103 58M-103 66Q0 88 103 66", 3.2),
  fill(0.56, 0.64, spots(12).map((i) => { const x = -90 + i * 16.4; return dot(x, 8 - Math.pow(x / 102, 2) * 20 + 2, 2.8); }).join("")),
];
const SHAPES = DIGITS.map(digitShape), THUMB_SHAPE = digitShape(THUMB);
const HENNA = DIGITS.map(fingerHenna), THUMB_HENNA = fingerHenna(THUMB);

/** Henna strokes at progress q; once done they are plain paths, so a finished hand costs nothing more. */
const Henna = React.memo(function Henna({ steps, q, ink }: { steps: Step[]; q: number; ink: string }) {
  return (
    <>
      {steps.map((s, i) => {
        const k = clamp((q - s.at) / (s.to - s.at));
        if (!k) return null;
        return s.fill ? <path key={i} d={s.d} fill={ink} opacity={k < 1 ? k.toFixed(2) : undefined} /> : <path key={i} d={s.d} fill="none" stroke={ink} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={k < 1 ? s.len : undefined} strokeDashoffset={k < 1 ? f1(s.len * (1 - k)) : undefined} />;
      })}
    </>
  );
});

/** Skin of a finger: its shape, the soft shade down the side away from the light, the creases at the joints, the nail. */
const FingerSkin = React.memo(function FingerSkin({ i, nail }: { i: number; nail: string }) {
  const g = i < 0 ? THUMB : DIGITS[i], p = on(g), us = [0.02, 0.14, 0.3, 0.46, 0.62, 0.76, 0.88, 0.95];
  return (
    <g>
      <path d={curve([p(0.88, 0.74), [p(1, 0)[0] + g.w * 0.27, -g.L * 0.985], [p(1, 0)[0] + g.w * 0.13, -g.L - 13], [p(1, 0)[0] - g.w * 0.13, -g.L - 13], [p(1, 0)[0] - g.w * 0.27, -g.L * 0.985], p(0.88, -0.74)], true)} fill={nail} />
      <path d={digitShape(g)} fill="url(#mb-finger)" />
      <path d={curve([...us.map((u) => p(u, -0.99)), p(0.99, -0.2), p(0.9, -0.5), p(0.76, -0.52), p(0.62, -0.62), p(0.46, -0.5), p(0.3, -0.62), p(0.14, -0.66)], true)} fill={SKIN.shade} opacity={0.34} />
      <path d={curve([p(0.18, 0.72), p(0.3, 0.8), p(0.46, 0.74), p(0.62, 0.8), p(0.76, 0.7), p(0.88, 0.6), p(0.76, 0.42), p(0.6, 0.5), p(0.46, 0.4), p(0.3, 0.5)], true)} fill="#FFE6C8" opacity={0.4} />
      <path d={[0.33, 0.35, 0.65].map((u) => across({ ...g, w: g.w * 0.8 }, u, 0.006)).join("")} fill="none" stroke={SKIN.shade} strokeWidth={2} strokeOpacity={0.55} strokeLinecap="round" />
    </g>
  );
});

const PalmSkin = React.memo(function PalmSkin() {
  return (
    <g>
      <path d={ARM} fill={SKIN.mid} />
      <path d={PALM} fill="url(#mb-skin)" />
      {/* the soft mounds under the thumb and the little finger, and the lines of the palm */}
      <ellipse cx={-104} cy={-190} rx={78} ry={128} transform="rotate(-24 -104 -190)" fill="url(#mb-mound)" />
      <ellipse cx={96} cy={-190} rx={40} ry={120} transform="rotate(6 104 -190)" fill="url(#mb-mound)" />
      <path d="M-160 -330C-110 -350 -40 -300 -34 -200C-30 -130 -46 -70 -56 -30M-158 -350C-90 -380 30 -350 116 -262M156 -372C96 -410 0 -414 -66 -462" fill="none" stroke={SKIN.shade} strokeWidth={3} strokeOpacity={0.34} strokeLinecap="round" />
      <path d="M-122 700C-112 260 -102 130 -100 20L-84 30C-84 130 -92 260 -84 700Z" fill={SKIN.shade} opacity={0.34} />
      <path d="M100 20C102 130 112 260 122 700H92C88 260 84 130 90 20Z" fill="#FFE6C8" opacity={0.35} />
      <path d="M-100 20C-102 0 -108 -38 -122 -72C-142 -108 -172 -140 -201 -192C-168 -160 -126 -124 -102 -74C-88 -40 -84 10 -84 30L-100 20Z" fill={SKIN.shade} opacity={0.34} />
      <path d={DIGITS.map((g) => "M" + (g.x - 34) + " " + (g.y + 10) + "Q" + g.x + " " + (g.y + 20) + " " + (g.x + 34) + " " + (g.y + 8)).join("")} fill="none" stroke={SKIN.shade} strokeWidth={2.4} strokeOpacity={0.6} strokeLinecap="round" />
    </g>
  );
});

/** Glass bangles between gold kadas. */
const Bangles = React.memo(function Bangles({ glass }: { glass: string[] }) {
  const w = (y: number) => 112 + y * 0.075;
  const arc = (y: number, e = 0) => "M" + f1(-w(y) - e) + " " + y + "Q0 " + (y + 34) + " " + f1(w(y) + e) + " " + y;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={arc(228, -22)} stroke={SKIN.shade} strokeWidth={26} strokeOpacity={0.45} />
      {spots(9).map((i) => {
        const y = 112 + i * 13.5, gold = i === 0 || i === 8 || i === 4;
        return (
          <g key={i}>
            <path d={arc(y, gold ? 5 : 2)} stroke={gold ? "#8A5A18" : glass[2]} strokeWidth={gold ? 15 : 11.5} />
            <path d={arc(y - 1.5, gold ? 4 : 1)} stroke={gold ? "#F0BE4E" : glass[i % 2]} strokeWidth={gold ? 11 : 8} />
            <path d={arc(y - 3.5, -6)} stroke="#FFF6DC" strokeWidth={2.4} strokeOpacity={gold ? 0.9 : 0.55} strokeDasharray={gold ? "3 11" : "70 30 26 200"} strokeDashoffset={i * -17} />
          </g>
        );
      })}
    </g>
  );
});

/** One hand. `q` = how much of its henna is drawn, `fan` = how open the fingers are, `curl` = how far they fold in. */
function Hand({ q, fan, curl, ink, nail, glass, mark, word, flip }: { q: number; fan: number; curl: number; ink: string; nail: string; glass: string[]; mark: string; word: string; flip?: boolean }) {
  const pose = (g: Digit) => "translate(" + g.x + " " + g.y + ") rotate(" + f1(g.a * fan) + ") scale(1 " + (1 - curl * 0.34).toFixed(4) + ")";
  const tpose = "translate(" + THUMB.x + " " + THUMB.y + ") rotate(" + f1(THUMB.a + (Math.min(1, fan + curl * 0.5) - 1) * -14) + ")";
  return (
    <g>
      <g stroke={SKIN.line} strokeWidth={6} strokeLinejoin="round" fill={SKIN.line}>
        <path d={ARM} />
        <path d={PALM} />
        <path d={THUMB_SHAPE} transform={tpose} />{DIGITS.map((g, i) => <path key={i} d={SHAPES[i]} transform={pose(g)} />)}</g>
      <g transform={tpose}><FingerSkin i={-1} nail={nail} /></g>
      <PalmSkin />
      {DIGITS.map((g, i) => (<g key={i} transform={pose(g)}><FingerSkin i={i} nail={nail} /><Henna steps={HENNA[i]} q={clamp(q, 0.35, 0.96)} ink={ink} /></g>))}
      <g transform={tpose}><Henna steps={THUMB_HENNA} q={q} ink={ink} /></g>
      <Henna steps={PALM_HENNA} q={clamp(q, 0, 0.66)} ink={ink} />
      <g transform={flip ? "scale(-1 1)" : undefined} fill={ink} textAnchor="middle" opacity={clamp((q - 0.05) * 9).toFixed(2)}>
        {mark ? <text x={flip ? 2 : -2} y={-262 + 17} fontSize={50} fontFamily="var(--f-rozha)">{mark}</text> : <path d={petals(flip ? 2 : -2, -262, 8, 30, 8, 0.8) + dot(flip ? 2 : -2, -262, 5)} />}
        <text y={51} opacity={clamp((q - 0.5) * 8).toFixed(2)} fontSize={Math.min(30, 230 / Math.max(4, word.length))} fontFamily="var(--f-rozha)" letterSpacing="0.08em">{word}</text>
      </g>
      <Bangles glass={glass} />
    </g>
  );
}

const HandDefs = () => (
  <defs>
    <Lin id="mb-skin" gradientUnits="userSpaceOnUse" y1="40" y2="-420" s={[[0, SKIN.mid], [0.35, SKIN.base], [0.6, "#ECB98D"], [1, SKIN.base]]} />
    <Lin id="mb-finger" gradientUnits="userSpaceOnUse" y2="-300" s={[[0.1, SKIN.base], [1, SKIN.lit]]} />
    <Rad id="mb-mound" s={[[0, "#FFDDB8", 0.6], [1, "#FFDDB8", 0]]} />
  </defs>
);

/* ---------------- The garden: drawn round the foot of the tree (0,0), about 1200 wide; what is nearer has a larger y ---------------- */
const place = (W: number, H: number, v: boolean) => (v ? { cx: W / 2, gy: H - 440, k: 0.93 } : { cx: 1400, gy: 806, k: 0.82 });

/** A clump of leaves with a scalloped edge. */
const puff = (x: number, y: number, r: number, n = 9, seed = 1) => {
  const at = (i: number, k: number): string => { const a = (i / n) * Math.PI * 2; return f1(x + Math.sin(a) * r * k) + " " + f1(y - Math.cos(a) * r * k * 0.8); };
  return "M" + at(0, 1) + spots(n).map((i) => "Q" + at(i + 0.5, 1.3 + rnd(i, seed, 2) * 0.16) + " " + at(i + 1, 1)).join("") + "Z";
};
const CLUMPS: number[][][] = [
  [[-450, -455, 125], [-270, -540, 165], [0, -590, 180], [270, -540, 165], [450, -455, 125], [-160, -500, 110], [160, -500, 110], [-560, -410, 80], [560, -410, 80]],
  [[-480, -478, 98], [-335, -565, 118], [-150, -640, 122], [60, -650, 122], [255, -595, 116], [430, -492, 98], [-225, -488, 88], [10, -540, 104], [230, -488, 88], [-575, -425, 56], [565, -425, 52]],
  [[-498, -505, 66], [-362, -602, 80], [-182, -682, 84], [22, -700, 80], [218, -640, 72], [402, -528, 60], [-72, -560, 72], [-255, -510, 60], [150, -532, 58]],
  [[-516, -528, 36], [-384, -632, 46], [-206, -714, 50], [-6, -730, 44], [192, -668, 38], [-92, -586, 36], [380, -550, 28]],
];
const TRUNK = curve([[-210, 6], [-120, -20], [-78, -90], [-62, -180], [-72, -260], [-130, -340], [-240, -420], [-330, -470], [-310, -500], [-210, -462], [-110, -396], [-42, -330], [-56, -420], [-34, -520], [20, -520], [22, -420], [40, -336], [120, -404], [230, -470], [330, -500], [345, -475], [250, -430], [140, -340], [80, -250], [64, -170], [82, -90], [120, -22], [205, 6], [120, 16], [56, -4], [30, 18], [-30, 20], [-62, 0], [-110, 18]], true);
const Tree = React.memo(function Tree({ p }: { p: Paint }) {
  const sprinkle = (l: number) =>
    CLUMPS[l].map(([x, y, r], i) => spots(Math.round(r / 7)).map((j) => {
      const a = rnd(i, j, 3 + l) * 6.28, d = r * (0.35 + rnd(i, j, 8 + l) * 0.85), X = x + Math.sin(a) * d, Y = y - Math.cos(a) * d * 0.8, q = a + (rnd(j, i, 5) - 0.5) * 1.6;
      return leaf([X, Y], [X + Math.sin(q) * 25, Y - Math.cos(q) * 25], 0.36);
    }).join("")).join("");
  return (
    <g>
      <ellipse cx={0} cy={32} rx={430} ry={30} fill={p.near[0]} opacity={0.28} />
      <path d={TRUNK} fill={p.trunk[1]} />
      <path d={curve([[205, 6], [120, -22], [82, -90], [64, -170], [80, -250], [140, -340], [250, -430], [345, -475], [330, -500], [230, -456], [120, -372], [44, -270], [22, -170], [30, -90], [56, -20], [90, 14]], true)} fill={p.trunk[0]} opacity={0.7} />
      <path d={curve([[-210, 6], [-120, -20], [-78, -90], [-62, -180], [-72, -260], [-130, -340], [-240, -420], [-226, -430], [-112, -354], [-50, -270], [-40, -180], [-56, -90], [-96, -20], [-150, 6]], true)} fill={p.trunk[2]} opacity={0.85} />
      <path d="M-20 -330C-26 -250 -8 -200 -16 -120C-22 -70 -44 -30 -66 4M10 -330C2 -270 16 -210 6 -140C0 -90 6 -40 -8 0M60 -300C34 -240 40 -190 38 -150M-60 -300C-30 -250 -34 -200 -34 -170M30 -110C36 -60 50 -30 70 0" fill="none" stroke={p.trunk[0]} strokeWidth={5} strokeOpacity={0.55} strokeLinecap="round" />
      <path d="M-6 -226C-22 -214 -22 -186 -6 -174C8 -186 8 -214 -6 -226Z" fill={p.trunk[0]} opacity={0.7} />
      {CLUMPS.map((c, l) => (<g key={l}><path d={c.map(([x, y, r], i) => puff(x, y, r, l > 2 ? 7 : 10, i + l)).join("")} fill={p.leaf[l]} /><path d={sprinkle(l)} fill={p.leaf[l + 1]} opacity={l > 2 ? 0.8 : 0.72} /></g>))}
    </g>
  );
});

/** Bougainvillea spilling over a low garden wall. */
const FLOWERS = spots(64).map((i) => { const a = rnd(i, 1, 21), b = rnd(i, 2, 21); return [400 + a * 270, -250 + b * 220 * (0.35 + a * 0.65) + (1 - a) * 70, 11 + rnd(i, 3, 21) * 8, i % 3]; });
const Behind = React.memo(function Behind({ p }: { p: Paint }) {
  const hedge = (y: number, h: number, n: number, seed: number) => "M-1860 6V" + -y + spots(n).map((i) => { const w = 3400 / n, x = -1860 + i * w; return "Q" + f1(x + w / 2) + " " + f1(-y - h * (0.7 + rnd(i, 1, seed))) + " " + f1(x + w) + " " + -y; }).join("") + "V6Z";
  const N = 9, x0 = -610, x1 = -160, peak = -420, top = -474;
  return (
    <g>
      <path d={hedge(165, 40, 30, 4)} fill={p.far[0]} />
      <path d={spots(31).map((i) => puff(-1800 + i * 88, -150 - rnd(i, 1, 24) * 70, 70 + rnd(i, 2, 24) * 46, 9, i)).join("")} fill={p.far[0]} />
      <path d={hedge(70, 70, 26, 9)} fill={p.far[1]} />
      {/* the shamiana */}
      <path d={"M" + (x0 + 26) + " -262H" + (x1 - 26) + "V0H" + (x0 + 26) + "Z"} fill="url(#mb-tent)" />
      <path d={spots(8).map((i) => { const x = x0 + 44 + i * 50; return "M" + x + " -250C" + (x + 12) + " -160 " + (x - 6) + " -80 " + (x + 4) + " 0H" + (x + 24) + "C" + (x + 18) + " -90 " + (x + 26) + " -170 " + (x + 20) + " -250Z"; }).join("")} fill={p.stripe[1]} opacity={0.35} />
      <path d={"M" + (x1 - 26) + " -262C" + (x1 - 40) + " -150 " + (x1 - 84) + " -90 " + (x1 - 70) + " 0H" + (x1 - 18) + "V-262Z M" + (x0 + 26) + " -262C" + (x0 + 40) + " -150 " + (x0 + 84) + " -90 " + (x0 + 70) + " 0H" + (x0 + 18) + "V-262Z"} fill={p.stripe[0]} />
      <path d={"M" + (x1 - 78) + " -96Q" + (x1 - 50) + " -84 " + (x1 - 18) + " -96V-80Q" + (x1 - 50) + " -68 " + (x1 - 80) + " -80Z M" + (x0 + 78) + " -96Q" + (x0 + 50) + " -84 " + (x0 + 18) + " -96V-80Q" + (x0 + 50) + " -68 " + (x0 + 80) + " -80Z"} fill={p.metal[0]} />
      {spots(N).map((i) => {
        const a = x0 + ((x1 - x0) * i) / N, b = x0 + ((x1 - x0) * (i + 1)) / N, m = (x0 + x1) / 2, q = (x: number) => m + (x - m) * 0.22;
        return <path key={i} d={"M" + f1(a) + " -290Q" + f1(q(a) + (a - m) * 0.2) + " -330 " + f1(q(a)) + " " + peak + "H" + f1(q(b)) + "Q" + f1(q(b) + (b - m) * 0.2) + " -330 " + f1(b) + " -290V-262Q" + f1((a + b) / 2) + " -222 " + f1(a) + " -262Z"} fill={p.stripe[i % 2]} />;
      })}
      <path d={"M" + x0 + " -290H" + x1 + "V-279H" + x0 + "Z M-440 " + peak + "H-330L-381 " + top + "H-389Z"} fill={p.metal[0]} />
      <path d="M-385 -474V-500" stroke={p.metal[0]} strokeWidth={5} />
      <circle cx={-385} cy={-504} r={8} fill={p.metal[0]} />
      {/* wall and bougainvillea */}
      <path d="M330 -96H1500V4H330Z" fill={p.stripe[0]} />
      <path d="M330 -96H1500V-60H330Z" fill={p.night} opacity={0.14} />
      <path d="M322 -106H1500V-92H322Z" fill={p.stripe[0]} />
      <path d={spots(20).map((i) => "M" + (352 + i * 44) + " -8V-44Q" + (366 + i * 44) + " -72 " + (380 + i * 44) + " -44V-8Z").join("")} fill={p.night} opacity={0.3} />
      <path d={puff(640, -190, 110, 9, 2) + puff(530, -160, 80, 9, 4) + puff(450, -110, 50, 8, 5) + puff(760, -150, 90, 9, 7)} fill={p.leaf[1]} />
      <path d={puff(620, -215, 70, 9, 2) + puff(520, -180, 50, 9, 4)} fill={p.leaf[2]} />
      {[0, 1, 2].map((c) => (
        <path key={c} fill={p.bloom[c]} d={FLOWERS.filter((q) => q[3] === c).map(([x, y, s], i) => [0, 2.1, 4.2].map((a) => leaf([x, y], [x + Math.sin(a + i) * s, y - Math.cos(a + i) * s], 0.62)).join("")).join("")} />
      ))}
    </g>
  );
});

/** A brass tray with henna cones, a bowl of paste and marigolds, seen from the front. */
const Thali = ({ x, y, s, p }: { x: number; y: number; s: number; p: Paint }) => (
  <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
    <ellipse cy={10} rx={108} ry={24} fill={p.near[0]} opacity={0.35} />
    <ellipse rx={104} ry={28} fill={p.metal[1]} />
    <ellipse cy={-4} rx={104} ry={27} fill={p.metal[0]} />
    <ellipse cy={-3} rx={88} ry={20} fill={p.metal[1]} opacity={0.65} />
    <path d="M22 -34H76Q74 -4 49 -4Q24 -4 22 -34Z" fill={p.metal[0]} />
    <path d="M49 -4Q74 -4 76 -34H58Q58 -10 40 -5Z" fill={p.metal[1]} opacity={0.55} />
    <ellipse cx={49} cy={-34} rx={27} ry={7} fill="#3A2B12" />
    {[[-74, -12, 62], [-52, -6, 74], [-28, -2, 92]].map(([a, b, r], i) => (
      <g key={i} transform={"translate(" + a + " " + b + ") rotate(" + r + ")"}><path d="M0 14L-11 -34Q0 -42 11 -34Z" fill={p.cloth[1 + (i % 3)]} /><path d="M-11 -34Q0 -42 11 -34L9 -25Q0 -32 -9 -25Z" fill={p.metal[0]} /></g>
    ))}
    {[[-2, -14], [14, -10], [4, -4]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={10} fill="#E8741C" /><circle cx={a} cy={b - 1} r={5.5} fill="#FFB53C" /></g>)}
  </g>
);

const buta = (x: number, y: number, s: number) => leaf([x, y + s], [x + s * 0.2, y - s], 0.5) + dot(x, y + s * 1.4, 2);
/** What is laid out under the tree: the carpet, the takht with its bolsters and cushions, the trays. */
const Seating = React.memo(function Seating({ p }: { p: Paint }) {
  const cushion = (x: number, y: number, s: number, rot: number, c: number) => (
    <g key={x} transform={"translate(" + x + " " + y + ") rotate(" + rot + ")"}>
      <path d={"M" + -s + " " + -s + "Q0 " + f1(-s * 0.84) + " " + s + " " + -s + "Q" + f1(s * 0.86) + " 0 " + s + " " + s + "Q0 " + f1(s * 0.88) + " " + -s + " " + s + "Q" + f1(-s * 0.86) + " 0 " + -s + " " + -s + "Z"} fill={p.cloth[c]} />
      <path d={buta(-s * 0.45, -s * 0.4, s * 0.17) + buta(s * 0.42, -s * 0.4, s * 0.17) + buta(0, -s * 0.02, s * 0.17) + buta(-s * 0.45, s * 0.4, s * 0.17) + buta(s * 0.42, s * 0.4, s * 0.17)} fill={c === 0 ? p.cloth[1] : p.cloth[0]} opacity={0.9} />
      <path d={"M" + s + " " + -s + "Q" + f1(s * 0.86) + " 0 " + s + " " + s + "Q0 " + f1(s * 0.88) + " " + -s + " " + s + "Q" + f1(s * 0.5) + " " + f1(s * 0.6) + " " + s + " " + -s + "Z"} fill={p.night} opacity={0.2} />
    </g>
  );
  const bolster = (x: number, y: number, w: number, c: number) => (
    <g key={x} transform={"translate(" + x + " " + y + ")"}>
      <rect x={-w / 2} y={-34} width={w} height={62} rx={30} fill={p.cloth[c]} />
      <path d={"M" + (-w / 2 + 34) + " -34V28M" + (w / 2 - 34) + " -34V28"} stroke={p.metal[0]} strokeWidth={7} />
      <path d={spots(Math.floor((w - 96) / 28)).map((i) => buta(-w / 2 + 62 + i * 28, -5, 10)).join("")} fill={p.cloth[0]} opacity={0.9} />
      <path d={"M" + (-w / 2 + 14) + " 8H" + (w / 2 - 14) + "Q" + (w / 2 - 8) + " 28 " + (w / 2 - 30) + " 28H" + (-w / 2 + 30) + "Q" + (-w / 2 + 8) + " 28 " + (-w / 2 + 14) + " 8Z"} fill={p.night} opacity={0.24} />
    </g>
  );
  return (
    <g>
      {/* the carpet */}
      <path d="M-420 176H360L520 356H-600Z" fill={p.cloth[1]} />
      <path d="M-420 176H360L520 356H-600Z" fill={p.night} opacity={0.18} />
      <path d="M-396 188H338L470 340H-546Z" fill="none" stroke={p.metal[0]} strokeWidth={7} />
      <path d={spots(13).map((i) => { const a = -380 + i * 58, b = -520 + i * 81, y = (k: number) => 190 + k * 148, x = (k: number) => mix(k, a + 14, b + 20); return "M" + f1(x(0.5) - 24) + " " + y(0.5) + "L" + f1(x(0.28)) + " " + f1(y(0.28)) + "L" + f1(x(0.5) + 24) + " " + y(0.5) + "L" + f1(x(0.78)) + " " + f1(y(0.78)) + "Z"; }).join("")} fill={p.cloth[2]} opacity={0.85} />
      <path d={spots(38).map((i) => "M" + f1(-598 + i * 30.1) + " 356v13").join("")} stroke={p.cloth[0]} strokeWidth={5} />
      {/* the takht */}
      <ellipse cx={-30} cy={178} rx={340} ry={20} fill={p.near[0]} opacity={0.4} />
      <path d={[-318, 236].map((x) => "M" + x + " 120H" + (x + 26) + "L" + (x + 20) + " 150L" + (x + 24) + " 176H" + (x + 2) + "L" + (x + 6) + " 150Z").join("")} fill={p.wood[0]} />
      <path d="M-300 40H236L272 100H-334Z" fill={p.cloth[0]} />
      <path d="M-300 40H236L242 50H-306Z" fill={p.night} opacity={0.16} />
      <path d="M-334 100H272V136H-334Z" fill={p.wood[0]} />
      <path d="M-334 136H272V142H-334Z" fill={p.wood[1]} />
      <path d={spots(20).map((i) => "M" + f1(-334 + i * 30.3) + " 100q15.1 44 30.3 0Z").join("")} fill={p.cloth[3]} />
      <path d={spots(20).map((i) => dot(-318.8 + i * 30.3, 110, 3.6)).join("") + "M-334 97H272V102H-334Z"} fill={p.metal[0]} />
      {bolster(-190, 26, 190, 1)}
      {bolster(140, 26, 180, 3)}
      {cushion(-250, 26, 38, -10, 2)}
      {cushion(-34, 14, 44, 6, 2)}
      {cushion(30, 24, 36, -12, 0)}
      {cushion(196, 30, 36, 12, 1)}
      <Thali x={-70} y={82} s={0.66} p={p} />
      {cushion(-430, 236, 44, 78, 3)}
      <Thali x={262} y={262} s={1.15} p={p} />{cushion(400, 210, 42, 100, 2)}</g>
  );
});

/** Grass, flowers and dark bushes at the front edge. */
const Lawn = React.memo(function Lawn({ p, deep }: { p: Paint; deep: number }) {
  return (
    <g>
      <rect x={-1700} y={-2} width={2700} height={deep + 60} fill="url(#mb-lawn)" />
      <path d={spots(7).map((i) => { const a = 14 + i * i * 9; return "M-1700 " + a + "Q-600 " + (a + 16) + " 0 " + a + "T1000 " + a + "V" + (a + 5 + i * 2) + "Q300 " + (a + 18 + i * 2) + " 0 " + (a + 4 + i * 2) + "T-1700 " + (a + 5 + i * 2) + "Z"; }).join("")} fill={p.leaf[4]} opacity={0.16} />
      <path d={spots(90).map((i) => { const x = -1500 + rnd(i, 1, 6) * 2300, y = 16 + Math.pow(rnd(i, 2, 6), 1.4) * deep, h = 9 + (y / deep) * 26; return "M" + f1(x - h * 0.4) + " " + f1(y) + "q" + f1(h * 0.1) + " " + f1(-h * 0.7) + " " + f1(-h * 0.2) + " " + f1(-h) + "q" + f1(h * 0.5) + " " + f1(h * 0.4) + " " + f1(h * 0.5) + " " + f1(h) + "q0 " + f1(-h * 0.9) + " " + f1(h * 0.5) + " " + f1(-h * 1.1) + "q" + f1(-h * 0.1) + " " + f1(h * 0.6) + " 0 " + f1(h * 1.1) + "Z"; }).join("")} fill={p.leaf[2]} opacity={0.75} />
    </g>
  );
});
const MARIGOLDS = spots(22).map((i) => { const s = i % 2 ? 1 : -1; return [s * (640 - rnd(i, 1, 14) * 240), rnd(i, 2, 14) * 100, 15 + rnd(i, 3, 14) * 11, i % 3] as const; });
const Front = React.memo(function Front({ p, y }: { p: Paint; y: number }) {
  return (
    <g transform={"translate(0 " + y + ")"}>
      <path d={[-1, 1].map((s) => puff(s * 640, 40, 170, 11, 3) + puff(s * 500, 90, 110, 10, 5) + puff(s * 390, 130, 70, 9, 6)).join("")} fill={p.near[1]} />
      <path d={spots(60).map((i) => { const s = i % 2 ? 1 : -1, x = s * (660 - rnd(i, 1, 15) * 300), Y = -90 + rnd(i, 2, 15) * 170 + (640 - Math.abs(x)) * 0.35, a = (rnd(i, 3, 15) - 0.5) * 2.4 - s * 0.4; return leaf([x, Y], [x + Math.sin(a) * 46, Y - Math.cos(a) * 46], 0.3); }).join("")} fill={p.leaf[1]} />
      {MARIGOLDS.map(([x, q, r, c], i) => {
        const Y = -70 + q + (640 - Math.abs(x)) * 0.42, cc = c ? ["#D9601A", "#F28C28", "#FFC04A"] : ["#DE9A14", "#F7C12E", "#FFE27A"];
        return <g key={i}><path d={puff(x, Y, r, 10, i)} fill={cc[0]} /><path d={puff(x, Y - 1, r * 0.68, 8, i)} fill={cc[1]} /><circle cx={x} cy={Y - 2} r={r * 0.34} fill={cc[2]} /></g>;
      })}
    </g>
  );
});

/** What hangs in the tree: x, where its string starts, its length, its kind (0 lantern, 1 glass bulb, 2 flowers), its glass, its size. */
const HANGING = [
  [-520, -400, 60, 1, 1, 1], [-452, -390, 120, 0, 0, 0.8], [-378, -400, 70, 2, 0, 1], [-318, -400, 150, 1, 2, 1.1], [-240, -400, 60, 0, 1, 0.9], [-166, -390, 130, 2, 1, 1],
  [148, -390, 90, 2, 0, 1], [204, -400, 160, 0, 0, 1], [282, -400, 60, 1, 3, 1.1], [344, -395, 110, 2, 1, 1], [406, -400, 60, 0, 2, 0.8], [470, -395, 120, 1, 0, 1], [536, -390, 50, 1, 1, 0.9],
];
const Lantern = React.memo(function Lantern({ kind, glass, p }: { kind: number; glass: string; p: Paint }) {
  const [m, d] = p.metal;
  if (kind === 1)
    return (<g><circle cy={26} r={27} fill={glass} /><path d="M-18 8A27 27 0 0 0 -6 50A34 34 0 0 1 -18 8Z" fill="#fff" opacity={0.5} /><path d="M-11 -8H11V4Q0 9 -11 4Z" fill={m} /></g>);
  return (
    <g>
      <path d="M-26 22H26L34 58L22 98H-22L-34 58Z" fill={glass} />
      <path d="M8 22H26L34 58L22 98H6Z" fill={p.night} opacity={0.18} />
      <path d="M-26 22H26L34 58L22 98H-22L-34 58Z M-9 22L-12 58L-8 98M9 22L12 58L8 98M-34 58H34" fill="none" stroke={d} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-5 -6H5L9 4C24 8 30 15 32 24H-32C-30 15 -24 8 -9 4Z M-24 97H24L13 110H-13Z M-2 110H2V124H-2Z" fill={m} />
      <path d="M9 4C24 8 30 15 32 24H8Z" fill={d} opacity={0.55} />
      <circle cy={128} r={5} fill={m} />
    </g>
  );
});
/** A string of marigolds and jasmine. */
const FlowerString = React.memo(function FlowerString({ n }: { n: number }) {
  return (
    <g>
      {spots(n).map((i) => (i % 4 === 3 ? <circle key={i} cy={i * 17} r={7.5} fill="#FFF8E6" /> : <g key={i}><circle cy={i * 17} r={11} fill={i % 4 === 1 ? "#F2A21E" : "#DF6418"} /><circle cy={i * 17 - 1} r={5.5} fill={i % 4 === 1 ? "#FFD65C" : "#FB9636"} /></g>))}
      <path d={"M-9 " + n * 17 + "Q0 " + (n * 17 - 12) + " 9 " + n * 17 + "L5 " + (n * 17 + 22) + "H-5Z"} fill="#FFF8E6" />
    </g>
  );
});

/** A peacock on the far lawn, walking to the left: its feet at 0,0. */
function Peacock({ T }: { T: number }) {
  const step = Math.sin(T / 420);
  return (
    <g>
      <path d={"M4 -34L" + f1(4 - step * 13) + " -16L" + f1(2 - step * 15) + " 0M16 -34L" + f1(16 + step * 13) + " -17L" + f1(13 + step * 15) + " 0"} stroke="#6B4A2C" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <PeacockBody />
      <g transform={"translate(" + f1(Math.cos(T / 420) * 2) + " 0)"}>
        <path d="M-24 -52C-44 -66 -24 -96 -38 -122C-44 -132 -30 -140 -22 -130C-12 -112 -14 -92 4 -74Z" fill="#1C63B8" />
        <path d="M-36 -124L-52 -119L-35 -115Z" fill="#C79A4B" />
        <path d="M-28 -134L-36 -154M-26 -134L-27 -157M-23 -133L-18 -154" stroke="#1C63B8" strokeWidth={2} />
        <path d={dot(-36, -155, 3.4) + dot(-27, -158, 3.4) + dot(-18, -155, 3.4)} fill="#23A58E" />
        <path d="M-33 -127Q-28 -131 -23 -127" stroke="#fff" strokeWidth={2.6} fill="none" />
      </g>
    </g>
  );
}
const PeacockBody = React.memo(function PeacockBody() {
  return (
    <g>
      <path d="M0 -70C70 -78 170 -44 262 -6C190 4 70 -8 6 -32Z" fill="#17705A" />
      <path d="M10 -62C80 -64 170 -36 250 -7C180 -14 80 -24 14 -40Z" fill="#2E9B6C" />
      {spots(13).map((i) => { const x = 60 + (i % 7) * 27, y = -46 + (i % 7) * 5.6 + (i > 6 ? 16 : -4); return <g key={i}><ellipse cx={x} cy={y} rx={8} ry={5.5} fill="#E2B24A" /><ellipse cx={x} cy={y} rx={4.4} ry={3.2} fill="#173F9A" /></g>; })}
      <path d="M-30 -64C-20 -92 34 -88 48 -58C44 -34 2 -24 -18 -38C-28 -46 -34 -54 -30 -64Z" fill="#1F74C4" />
      <path d="M0 -78C24 -80 42 -70 48 -56C36 -44 14 -46 2 -58Z" fill="#B9935A" />
    </g>
  );
});

/** Fairy lights: a sagging string from a to b. */
const wire = (a: Pt, b: Pt, sag: number, n: number) => spots(n + 1).map((i) => { const k = i / n; return [mix(k, a[0], b[0]), mix(k, a[1], b[1]) + Math.sin(k * Math.PI) * sag] as Pt; });
const WIRES = [wire([-385, -474], [-90, -420], 60, 13), wire([90, -420], [700, -330], 80, 20), wire([-385, -474], [-612, -290], 26, 7)];

/** The dark leaves at the top corners, close to us, with a coloured glass or two. */
const Bough = React.memo(function Bough({ p }: { p: Paint }) {
  return (
    <g>
      <path d="M-30 20C80 10 180 40 300 6" fill="none" stroke={p.near[0]} strokeWidth={11} strokeLinecap="round" />
      {[0, 1].map((c) => <path key={c} fill={p.near[c]} d={spots(34).filter((i) => i % 2 === c).map((i) => { const x = -30 + i * 9.6, y = 14 + Math.sin(i / 5) * 14, a = 3.14 + (rnd(i, 1, 17) - 0.5) * 2.4 - 0.3, l = (64 + rnd(i, 2, 17) * 44) * (1 - i / 60); return leaf([x, y], [x + Math.sin(a) * l, y - Math.cos(a) * l], 0.24); }).join("")} />)}
    </g>
  );
});

function Place({ T, total, theme, W, H, vertical: v }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const p = paintOf(theme);
  const { cx, gy, k } = place(W, H, v);
  const go = clamp(T / Math.max(1, total));
  const dusk = E.inOutQuad(clamp((T - 1500) / 15000)); // gold to dusk, over the first half
  const e = evening(theme, Math.round(dusk * STEPS));
  const push = (z: number) => "translate(" + cx + " " + gy + ") scale(" + (k * z).toFixed(4) + ")";
  const near = 1 + go * 0.07;
  const settle = 1 - tw(T, 0, 3600, E.inOutCubic); // it opens a step further back
  const deep = (H - gy) / k;
  const flies = clamp((T - 11000) / 5000);
  const hang = (i: number, x: number, y: number, len: number, kind: number, glass: string, s: number, on: number) => {
    const fl = on * (0.86 + 0.1 * Math.sin(T * 0.005 + i * 2.1));
    return (
      <g key={i} transform={"translate(" + x + " " + y + ") rotate(" + f1(Math.sin(T / 1500 + i * 1.7) * 2.4) + ")"}>
        <path d={"M0 0V" + (kind === 2 ? 8 : len)} stroke={p.metal[1]} strokeWidth={3} />
        {kind === 2 ? <FlowerString n={Math.round(len / 13)} /> : (
          <g transform={"translate(0 " + len + ") scale(" + s + ")"}>
            {on ? <circle cy={kind ? 26 : 60} r={kind ? 96 : 150} fill="url(#mb-lamp)" opacity={fl.toFixed(2)} /> : null}
            <Lantern kind={kind} glass={glass} p={p} />
            {on ? (kind ? <circle cy={28} r={16} fill={p.glow} opacity={(fl * 0.85).toFixed(2)} /> : <path d="M-22 26H22L29 58L19 94H-19L-29 58Z" fill={p.glow} opacity={(fl * 0.6).toFixed(2)} />) : null}
          </g>
        )}
      </g>
    );
  };
  const stops = v ? [0, 0.3, 0.56, 0.82, 1] : [0, 0.42, 0.72, 0.9, 1];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <Lin id="mb-gold" s={p.gold.map((c, i) => [stops[i], c])} />
        <Lin id="mb-dusk" s={p.dusk.map((c, i) => [stops[i], c])} />
        <Lin id="mb-lawn" s={[[0, e.lawn[0]], [0.75, e.lawn[1]]]} />
        <Lin id="mb-tent" s={[[0, e.wood[1]], [0.6, e.wood[0]], [1, e.wood[2]]]} />
        <Rad id="mb-sun" s={[[0, p.sun, 0.95], [0.3, p.sun, 0.45], [1, p.sun, 0]]} />
        <Rad id="mb-lamp" s={[[0, "#FFD487", 0.7], [1, "#FFB04A", 0]]} />
      </defs>
      <rect width={W} height={gy + 4} fill="url(#mb-dusk)" />
      {dusk < 1 ? <rect width={W} height={gy + 4} fill="url(#mb-gold)" opacity={(1 - dusk).toFixed(3)} /> : null}
      {p.stars && dusk > 0.2 ? <g opacity={(p.stars * (dusk - 0.2) * 1.1).toFixed(2)}><Stars W={W} H={H} n={v ? 80 : 100} /></g> : null}
      <circle cx={cx - (v ? 330 : 420)} cy={gy - 170 + dusk * 130} r={v ? 620 : 600} fill="url(#mb-sun)" opacity={(1 - dusk * 0.55).toFixed(2)} />
      <circle cx={cx - (v ? 330 : 420)} cy={gy - 210 + dusk * 240} r={64} fill={p.sun} opacity={(0.9 - dusk * 0.4).toFixed(2)} />
      <g transform={push(1 + go * 0.03 - settle * 0.02)}><Behind p={e} /></g>
      <g transform={push(1 + go * 0.04 - settle * 0.03)}><Lawn p={e} deep={deep} /><g transform={"translate(" + f1(540 - T * 0.007) + " 44)"}><Peacock T={T} /></g></g>
      <g transform={push(near - settle * 0.05)}>
        <Tree p={e} />
        <Seating p={e} />
        <Front p={e} y={deep - 70} />
        {WIRES.map((w, j) => (
          <g key={j}>
            <path d={curve(w)} fill="none" stroke={e.trunk[0]} strokeWidth={2.4} />
            {[0, 1].map((c) => <path key={c} d={w.filter((_, i) => i % 2 === c).map(([x, y]) => dot(x, y + 7, 5.5)).join("")} fill={p.glow} opacity={(0.35 + 0.6 * clamp((T - 1600 - j * 700) / 900) * (0.75 + 0.25 * Math.sin(T / 520 + c * 3 + j))).toFixed(2)} />)}
          </g>
        ))}
        <ellipse cx={-30} cy={120} rx={520} ry={150} fill="url(#mb-lamp)" opacity={(0.55 * dusk).toFixed(2)} />
        {HANGING.map(([x, y, len, kind, c, s], i) => hang(i, x, y, len, kind, p.glass[c], s, clamp((T - 1400 - ((i * 5) % 13) * 620) / 700)))}
        {flies ? spots(v ? 26 : 30).map((i) => {
          const a = Math.pow(Math.max(0, Math.sin(T / (900 + rnd(i, 4, 9) * 700) + i * 2.4)), 1.6) * flies;
          return a > 0.03 ? <circle key={i} cx={f1((rnd(i, 1, 9) - 0.5) * 1150 + Math.sin(T / 1900 + i) * 40)} cy={f1(deep * 0.75 - rnd(i, 2, 9) * 620 + Math.cos(T / 1500 + i * 1.3) * 34)} r={f1(3.4 + rnd(i, 3, 9) * 3)} fill={theme.id === "subah" ? "#FFFDF0" : "#F4FF9E"} opacity={a.toFixed(2)} /> : null;
        }) : null}
      </g>
      {/* near leaves, top corners */}
      {(v ? [1, -1] : [-1]).map((s) => (
        <g key={s} transform={"translate(" + (s > 0 ? 0 : W) + " 0) scale(" + s + " 1) rotate(" + f1(Math.sin(T / 2300 + s) * 0.8) + ")"}>
          {hang(20 + s, 44, 10, 92, 1, p.glass[s > 0 ? 1 : 2], 0.95, clamp((T - 900) / 700))}
          {hang(24 + s, 128, 10, 36, 0, p.glass[0], 0.62, clamp((T - 1700) / 700))}
          <Bough p={p} />
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Scene pieces ---------------- */

/** The leaves the invite opens through: two dark boughs that part. */
const GateSide = React.memo(function GateSide({ h, p }: { h: number; p: Paint }) {
  return (
    <g>
      <path d={"M-900 -60H60" + spots(16).map((i) => "Q" + f1(150 + rnd(i, 1, 31) * 70) + " " + f1(-60 + ((i + 0.5) * (h + 120)) / 16) + " " + f1(30 + rnd(i, 2, 31) * 70) + " " + f1(-60 + ((i + 1) * (h + 120)) / 16)).join("") + "H-900Z"} fill={p.near[0]} />
      {[0, 1, 2].map((c) => (
        <path key={c} fill={[p.near[0], p.near[1], p.leaf[1]][c]} d={spots(54).map((i) => { const y = -40 + (i / 54) * (h + 80), x = -40 - c * 60 + rnd(i, c, 32) * 130, a = 1.57 + (rnd(i, c + 4, 32) - 0.5) * 1.9, l = 120 + rnd(i, c + 8, 32) * 90; return leaf([x, y], [x + Math.sin(a) * l, y - Math.cos(a) * l], 0.2); }).join("")} />
      ))}
      {spots(4).map((j) => <g key={j} transform={"translate(" + (-20 - j * 90) + " " + (-40 + j * 30) + ") scale(1.5)"}><FlowerString n={Math.round(((h * (0.34 + rnd(j, 1, 33) * 0.32)) / 17) / 1.5)} /></g>)}
    </g>
  );
});
function LeafGate({ t, W, H, p }: { t: number; W: number; H: number; p: Paint }) {
  const q = tw(t, 350, 3000, E.inOutCubic);
  if (q >= 1) return null;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      {[1, -1].map((s) => (<g key={s} transform={"translate(" + f1(W / 2 + s * (-W * 0.2 - q * (W * 0.5 + 420))) + " 0) scale(" + s + " 1) rotate(" + f1(q * -7) + ")"}><GateSide h={H} p={p} /></g>))}
    </svg>
  );
}

/** Text that appears as if written, with the henna cone at the pen's place. */
function Written({ t, start, dur, size, color, font, foil, children }: { t: number; start: number; dur: number; size: number; color: string; font: string; foil: string[]; children: string }) {
  const q = tw(t, start, dur, E.inOutQuad);
  const gone = tw(t, start + dur, 350, E.inQuad);
  return (
    <div style={{ position: "relative", fontFamily: font, fontSize: size, lineHeight: 1.32, color, whiteSpace: "nowrap" }}>
      <div style={{ padding: "0 0.18em", clipPath: "inset(-25% " + f1(mix(q, 104, -6)) + "% -25% -6%)" }}>{children}</div>
      {q > 0 && gone < 1 ? (
        <svg width={10} height={10} style={{ position: "absolute", left: f1(mix(q, 4, 96)) + "%", top: f1(56 + Math.sin(t / 95) * 13) + "%", overflow: "visible", opacity: clamp(q * 14) * (1 - gone) }}>
          <g transform={"rotate(" + f1(38 + Math.sin(t / 95) * 4) + ")"}>
            <path d="M0 0L-24 -128Q0 -146 24 -128Z" fill={foil[0]} />
            <path d="M0 0L6 -138Q18 -136 24 -128Z" fill={foil[1]} opacity={0.55} />
            <path d="M-24 -128Q0 -146 24 -128L20 -108Q0 -124 -20 -108Z" fill="#B3213F" />
            <path d="M-8 -140L-14 -166H14L8 -140Z" fill={foil[0]} />
          </g>
        </svg>
      ) : null}
    </div>
  );
}

/** The first letter with its vowel signs, for the middle of a palm. */
const initial = (s: string) => (String(s ?? "").trim().match(/^.\p{M}*/u)?.[0] ?? "").toUpperCase();

/** Both hands, rising from the bottom edge. `up` 0..1, `q` = how much henna, `stain` = paste to red, `curl` = folding. */
function Hands({ W, H, v, p, up, q, stain, curl, a, b, breathe }: { W: number; H: number; v: boolean; p: Paint; up: number; q: number; stain: number; curl: number; a: string; b: string; breathe: number }) {
  const s = v ? 0.88 : 0.86, cx = v ? W / 2 : 1400, foot = H - (v ? 255 : 170);
  const ink = stain <= 0 ? "#3B2417" : stain >= 1 ? "#7A1F12" : blend("#3B2417", "#7A1F12", stain);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <HandDefs />
      <defs><Lin id="mb-shadow" s={[[0, p.near[0], 0], [0.5, p.near[0], 0.42], [1, p.near[0], 0.7]]} /><Rad id="mb-behind" s={[[0, p.glow, 0.75], [1, p.glow, 0]]} /></defs>
      <rect x={v ? 0 : cx - 720} y={foot - 1000 * s} width={v ? W : 1300} height={H - foot + 1000 * s} fill={v ? "url(#mb-shadow)" : "none"} opacity={up * (p.stars ? 1 : 0.4)} />
      <ellipse cx={cx} cy={foot - 430 * s} rx={560 * s} ry={560 * s} fill="url(#mb-behind)" opacity={(up * 0.5).toFixed(2)} />
      {[1, -1].map((m) => {
        const tilt = -m * (3 - curl * 7 + (1 - up) * 14 + breathe);
        return (
          <g key={m} transform={"translate(" + f1(cx - m * (196 - curl * 28) * (s / 0.91)) + " " + f1(foot + (1 - up) * 1150) + ") rotate(" + tilt.toFixed(2) + ") scale(" + m * s + " " + s + ")"}>
            <Hand q={q} fan={mix(up, 0.2, 1) - curl * 0.5} curl={curl} ink={ink} nail={p.nail} glass={p.bangle} mark={initial(m > 0 ? a : b)} word={m > 0 ? a : b} flip={m < 0} />
          </g>
        );
      })}
    </svg>
  );
}

/** The mandala the date sits in: petals open ring by ring and turn slowly round a cream centre. 200 units across. */
const M_RINGS = {
  outer: petals(0, 0, 80, 122, 24, 0.98), lines: petals(0, 0, 84, 114, 24, 0.5), dots: dots(0, 0, 126, 24, 1.8, 0.5),
  rose: petals(0, 0, 76, 100, 24, 1, 0.5), vein: petals(0, 0, 76, 94, 24, 0.4, 0.5),
  arches: scallops(0, 0, 73, 36, 3.6), beads: dots(0, 0, 69.5, 60, 0.85),
};
const ARCH_LEN = Math.ceil(reach(M_RINGS.arches)), LINE_LEN = Math.ceil(reach(M_RINGS.lines));
function DateMandala({ t, size, p, ink }: { t: number; size: number; p: Paint; ink: string }) {
  const open = (s: number) => tw(t, s, 1500, E.outCubic);
  const [a, b, c] = [open(100), open(350), open(600)];
  const line = (d: string, len: number, s: number, w: number, col: string) => { const k = tw(t, s, 1700, E.inOutCubic); return k ? <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={k < 1 ? len : undefined} strokeDashoffset={k < 1 ? f1(len * (1 - k)) : undefined} /> : null; };
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <circle r={178} fill="url(#mb-lamp)" opacity={(0.8 * a).toFixed(2)} />
      <g transform={"rotate(" + (t / 260 + (1 - a) * -60).toFixed(2) + ") scale(" + a.toFixed(3) + ")"}>
        <path d={M_RINGS.outer} fill={p.cloth[2]} />
        {line(M_RINGS.lines, LINE_LEN, 1100, 1.1, p.cloth[0])}
        <path d={M_RINGS.dots} fill={p.metal[0]} />
      </g>
      <g transform={"rotate(" + (-t / 340 + (1 - b) * 60).toFixed(2) + ") scale(" + b.toFixed(3) + ")"}><path d={M_RINGS.rose} fill={p.cloth[1]} /><path d={M_RINGS.vein} fill={p.bloom[2]} opacity={0.75} /></g>
      <g transform={"scale(" + c.toFixed(3) + ")"}>
        <circle r={79} fill={p.metal[1]} />
        <circle r={77.5} fill={p.metal[0]} />
        <circle r={75} fill="#FFF7E6" />
        {line(M_RINGS.arches, ARCH_LEN, 1300, 0.9, ink)}
        <path d={M_RINGS.beads} fill={ink} opacity={tw(t, 1900, 900).toFixed(2)} />
      </g>
    </svg>
  );
}

/** The photo's frame: w x h with soft corners, leaves and flowers all round it. */
const frameAt = (w: number, h: number, a: number, grow = 0): Pt => {
  const c = Math.cos(a), n = Math.sin(a), e = 2 / 2.7;
  return [w / 2 + Math.sign(n) * Math.pow(Math.abs(n), e) * (w / 2 + grow), h / 2 - Math.sign(c) * Math.pow(Math.abs(c), e) * (h / 2 + grow)];
};
const framePath = (w: number, h: number, grow = 0) => curve(spots(28).map((i) => frameAt(w, h, (i / 28) * Math.PI * 2, grow)), true);
const Sprout = React.memo(function Sprout({ i, p }: { i: number; p: Paint }) {
  const big = i % 4 === 0, c = i % 8 ? ["#D9601A", "#F28C28", "#FFC04A"] : [p.bloom[1], p.bloom[0], p.bloom[2]];
  return (
    <g>
      <path d={leaf([0, 0], [-34, -70], 0.26) + leaf([0, 0], [52, -48], 0.26) + leaf([0, 0], [-62, 18], 0.26)} fill={p.leaf[1]} />
      <path d={leaf([0, 0], [16, -76], 0.24) + leaf([0, 0], [60, 14], 0.24) + leaf([0, 0], [-52, -34], 0.24)} fill={p.leaf[i % 2 ? 3 : 2]} />
      {big ? <><path d={puff(0, 0, 30, 11, i)} fill={c[0]} /><path d={puff(0, -1, 20, 9, i)} fill={c[1]} /><circle cy={-1} r={9} fill={c[2]} /></> : i % 2 ? <path d={petals(0, 0, 3, 19, 5, 1.1)} fill="#FFF9EA" /> : null}
      {!big && i % 2 ? <circle r={4.5} fill="#F2B63A" /> : null}
    </g>
  );
});
function LeafFrame({ t, w, h, p }: { t: number; w: number; h: number; p: Paint }) {
  const N = 40;
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={framePath(w, h, 6)} fill="none" stroke={p.metal[1]} strokeWidth={20} />
      <path d={framePath(w, h, 5)} fill="none" stroke={p.metal[0]} strokeWidth={9} />
      {spots(N).map((i) => {
        const k = ((i * 2) % N) + (i >= N / 2 ? 1 : 0), o = tw(t, 250 + Math.min(k, N - k) * 80, 800, E.outBack);
        if (!o) return null;
        const [x, y] = frameAt(w, h, (k / N) * Math.PI * 2, 16);
        return <g key={k} transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1((k / N) * 360 + (rnd(k, 1, 41) - 0.5) * 40) + ") scale(" + (o * (0.82 + rnd(k, 2, 41) * 0.3)).toFixed(3) + ")"}><Sprout i={k} p={p} /></g>;
      })}
    </svg>
  );
}

/* ---------------- The template ---------------- */

/** What mehendiBagh draws; its fields, colours and sample text are in ../mehendi-bagh.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical }) => (<><Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} /><Petals t={T} color={paintOf(theme).bloom[0]} count={9} W={W} H={H} seed={17} /></>),

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T { return v ? a : b; };
    const p = paintOf(theme);
    const people = [data.brideName, data.groomName].map((n) => String(n ?? "").trim()).filter(Boolean);
    const [one = "", two = ""] = people, stack = !!two && (one + two).length > 18;
    const hands = (W: number, H: number, o: { up: number; q: number; stain: number; curl: number; t: number }) => <Hands W={W} H={H} v={v} p={p} a={one} b={two} up={o.up} q={o.q} stain={o.stain} curl={o.curl} breathe={Math.sin(o.t / 1300) * 0.5} />;
    // Great Vibes is narrower than the display fonts nameSize is measured for
    const size = nameSize(people, two ? S(204, 200) : S(270, 250), S(1290, 1140));
    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: 5800,
        out: { kind: "fade", dur: 700 },
        render: ({ t, W, H }) => (
          <>
            <Sky v={v} H={H} gap={S(20, 14)}>
              <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(46, 44), lineHeight: 1.35, textWrap: "balance", ...rise(t, { start: 2200, dur: 900, dist: 18 }) }}>{data.hostLine}</div>
              <Headline t={t} theme={theme} v={v} start={2500} size={data.localTitle ? S(250, 220) : nameSize([data.title], S(190, 170), S(940, 830))} color={theme.accent} lineHeight={1.4}>{data.localTitle || data.title}</Headline>
              {data.localTitle && data.title ? (
                <div style={{ display: "flex", alignItems: "center", gap: 28, color: theme.ink, fontFamily: theme.fontDisplay, fontSize: S(76, 70), letterSpacing: "0.12em", lineHeight: 1.3, marginTop: S(-64, -58), ...rise(t, { start: 3000, dur: 900, dist: 20 }) }}>{data.title}</div>
              ) : null}
              <DiamondRule t={t} start={3400} width={S(360, 380)} color={theme.line} />
            </Sky>
            <LeafGate t={t} W={W} H={H} p={p} />
          </>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: 7800,
        in: { kind: "fade", dur: 700 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => (
          <>
            {hands(W, H, { up: tw(t, 0, 1900, E.outCubic), q: tw(t, 1000, 4900, E.linear), stain: tw(t, 5900, 1100, E.inOutQuad), curl: 0, t })}
            <Sky v={v} H={H} gap={S(two ? -26 : 14, two ? -22 : 14)}>
              {people.map((n, i) => (
                <React.Fragment key={i}>
                  {i ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 24, color: theme.accent, fontFamily: "var(--f-playfair)", fontStyle: "italic", fontSize: size * 0.34, lineHeight: 1.1, position: "relative", top: -size * 0.09, ...fade(t, { start: 2000, dur: 700 }) }}>
                      <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
                      &amp;
                      <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
                    </div>
                  ) : null}
                  <Written t={t} start={700 + i * 1700} dur={1500} size={size} color={theme.ink} font={theme.fontScript} foil={p.metal}>{n}</Written>
                </React.Fragment>
              ))}
              <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(46, 44), letterSpacing: "0.03em", lineHeight: 1.35, marginTop: S(two ? 32 : 0, two ? 30 : 0), textShadow: `0 0 10px ${theme.bg}, 0 0 22px ${theme.bg}, 0 0 40px ${theme.bg}`, ...rise(t, { start: 3700, dur: 900, dist: 18 }) }}>{data.inviteLine}</div>
            </Sky>
          </>
        ),
      },
      ...(data.photo?.src
        ? [
            {
              id: "photo",
              label: "Your photo",
              duration: 5600,
              in: { kind: "slide-down" as const, dur: 1300 },
              out: { kind: "fade" as const, dur: 800 },
              render: ({ t, d, W, H }) => {
                const w = S(720, 590), h = S(1000, 780), x = S((W - w) / 2, 190), y = S((H - h) / 2 - 10, 165);
                return (
                  <div style={{ position: "absolute", inset: 0, transformOrigin: f1(x + w / 2) + "px 0px", transform: "rotate(" + (Math.sin(t / 1100) * 2.2 * Math.exp(-t / 5200)).toFixed(3) + "deg)" }}>
                    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
                      {[-1, 1].map((s) => (
                        <g key={s}>
                          <path d={"M" + (x + w / 2 + s * w * 0.3) + " -400V" + (y + 24)} stroke={p.metal[1]} strokeWidth={9} />
                          <path d={"M" + (x + w / 2 + s * w * 0.3 - 1.5) + " -400V" + (y + 24)} stroke={p.metal[0]} strokeWidth={3.5} strokeDasharray="12 7" />
                        </g>
                      ))}
                    </svg>
                    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
                      <div style={{ position: "absolute", inset: 0, clipPath: "path('" + framePath(w, h) + "')" }}><Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} /></div>
                      <LeafFrame t={t} w={w} h={h} p={p} />
                    </div>
                  </div>
                );
              },
            } as Scene,
          ]
        : []),
      ...(data.brideParents || data.groomParents
        ? [
            {
              id: "families",
              label: "Families",
              duration: 5000,
              in: { kind: "fade" as const, dur: 800 },
              out: { kind: "fade" as const, dur: 700 },
              render: ({ t, H }) => (
                <Sky v={v} H={H} gap={S(20, 18)}>
                  {[[data.brideName, data.brideParents], [data.groomName, data.groomParents]].filter((r) => r[1]).map(([n, par], i) => (
                    <React.Fragment key={i}>
                      {i ? <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} /> : null}
                      <div>
                        {n ? <div style={{ fontFamily: theme.fontScript, color: theme.accent, fontSize: nameSize([n], S(140, 132), S(1130, 1000)), lineHeight: 1.35, ...rise(t, { start: 200 + i * 700, dur: 900, dist: 20 }) }}>{n}</div> : null}
                        <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(46, 44), lineHeight: 1.35, textWrap: "balance", ...rise(t, { start: 600 + i * 700, dur: 900, dist: 16 }) }}>{par}</div>
                      </div>
                    </React.Fragment>
                  ))}
                </Sky>
              ),
            } as Scene,
          ]
        : []),
      {
        id: "date",
        label: "Date",
        duration: 6000,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => {
          const m = S(1000, 960), when = dateParts(data.weddingDate);
          return (
            <Sky v={v} H={H}>
              <div style={{ position: "relative", flex: "0 0 auto", width: m, height: m, top: S(70, 0) }}>
                <DateMandala t={t} size={m} p={p} ink="#7A1F12" />
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                  <div style={{ textAlign: "center" }}>
                    <Kicker t={t} theme={theme} v={v} start={1000} size={S(38, 34)} spacing="0.2em" color="#8A4A33">{when.weekday}</Kicker>
                    <Headline t={t} theme={theme} v={v} start={1150} size={S(200, 184)} color="#A3203F" lineHeight={1.12}>{when.day}</Headline>
                    <Headline t={t} theme={theme} v={v} start={1500} size={S(56, 52)} color="#4A1A12" lineHeight={1.35}>{when.month} {when.year}</Headline>
                    {data.weddingTime ? <div style={{ fontFamily: theme.fontBody, color: "#4A1A12", fontSize: 46, letterSpacing: "0.1em", marginTop: 10, ...rise(t, { start: 1900, dur: 900, dist: 16 }) }}>{prettyTime(data.weddingTime)}</div> : null}
                  </div>
                </div>
              </div>
            </Sky>
          );
        },
      },
      {
        id: "venue",
        label: "Venue",
        duration: 5600,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <Sky v={v} H={H} gap={S(22, 24)}>
            <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="At" name={data.venueName} address={data.venueAddress} nameSize={nameSize([data.venueName].map((x) => String(x ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0]), S(String(data.venueName ?? "").length > 26 ? 90 : 108, 100), S(900, 800))} maxWidth={S(940, 830)} />
            {data.dressCode ? (
              <>
                <DiamondRule t={t} start={1500} width={S(300, 320)} color={theme.line} />
                <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(44, 42), lineHeight: 1.35, textWrap: "balance", ...rise(t, { start: 1700, dur: 900, dist: 16 }) }}>
                  Dress code · {data.dressCode}</div>
              </>
            ) : null}
          </Sky>
        ),
      },
      {
        id: "close",
        label: "Closing",
        duration: 6600,
        in: { kind: "fade", dur: 900 },
        // The finished hands come back, fold, and flowers rise from them.
        render: ({ t, W, H }) => {
          const fold = tw(t, 1500, 2200, E.inOutCubic);
          return (
            <>
              {hands(W, H, { up: tw(t, 0, 1700, E.outCubic), q: 1, stain: 1, curl: fold, t })}
              <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
                {spots(22).map((i) => {
                  const k = clamp((t - 2300 - i * 130) / 5200);
                  if (!k) return null;
                  const x = S(W / 2, 1400) + (rnd(i, 1, 51) - 0.5) * (300 + k * 820) + Math.sin(t / 900 + i) * 22, y = H - S(880, 760) - E.outQuad(k) * S(300, 330) * (0.45 + rnd(i, 2, 51) * 0.6), s = (0.4 + rnd(i, 3, 51) * 0.5) * clamp(k * 8), c = i % 3;
                  return (
                    <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(t / 22 + i * 40) + ") scale(" + s.toFixed(3) + ")"} opacity={(clamp(k * 10) * clamp((1 - k) * 2.4) * 0.95).toFixed(2)}>
                      {c ? <path d={petals(0, 0, 4, 30, 5, 1.1)} fill={c === 1 ? p.bloom[2] : "#FFF6DF"} /> : <path d={puff(0, 0, 24, 10, i)} fill="#F28C28" />}
                      <circle r={7} fill="#FFC94F" />
                    </g>
                  );
                })}
              </svg>
              <Sky v={v} H={H} gap={S(30, 24)}>
                <Headline t={t} theme={theme} v={v} start={400} size={S(88, 82)} lineHeight={1.25} style={{ textWrap: "balance" }}>{data.closingLine}</Headline>
                <DiamondRule t={t} start={1100} width={S(340, 360)} color={theme.line} />
                <div style={{ fontFamily: theme.fontScript, color: theme.accent, fontSize: nameSize(stack ? people : [people.join(" & ")], S(124, 116), S(1130, 1000)), lineHeight: stack ? 1.2 : 1.35, whiteSpace: "nowrap", ...rise(t, { start: 1400, dur: 1000, dist: 20 }) }}>{stack ? <>{one} &amp;<br />{two}</> : people.join(" & ")}</div>
                {data.rsvp ? <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(44, 40), ...fade(t, { start: 2100, dur: 1000 }) }}>{data.rsvp}</div> : null}
              </Sky>
            </>
          );
        },
      },
    ];
    return scenes;
  },
};
