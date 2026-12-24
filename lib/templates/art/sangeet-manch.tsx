import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { Dome, Stars, type Stone } from "@/components/illustrated";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Sangeet Manch, "the sangeet stage" (2026-12-24): an illustrated design like Sandhya Mahal, for the night the family
   dances. One place: a stage on a palace lawn, with a mirror-work arch, velvet curtains, a mirror ball and a crowd in
   front. The invite opens on the closed curtain; the footlights come on, a spotlight finds the middle and the curtain
   parts. Everything is said on the lit marquee sign above the stage (beside it in 16:9), and the family dances under it.
   The whole invite keeps one beat, 120 a minute (BEAT): bulbs, equaliser, crowd and dancers. Scene lengths less their
   fade are whole beats, so a scene's own clock and the invite's clock agree on where the beat is.
   The dancers are drawn from joints (two-bone arms and legs), front on and without faces. */

const BEAT = 500;

type Paint = Stone & {
  sky: string[]; stars: number; tree: string; lawn: string[]; curtain: string[]; metal: string[]; wall: string[]; frame: string[]; floor: string[]; board: string[];
  off: string; bulb: string; halo: string; crowd: string; rim: string; beams: string[]; bloom: string[]; paper: string; print: string; stamp: string; day: boolean;
};
const GOLD = ["#8A5A17", "#E0A63A", "#FFE9A8"], MARIGOLD = ["#E8730C", "#FFB020", "#FFD766"];
const PAINT: Record<string, Paint> = {
  aadhi: { sky: ["#050A2B", "#0E1850", "#2B2C82", "#6B3C9C"], stars: 1, lit: "#5B58B8", stone: "#3F3E98", shade: "#23246A", trim: "#8F86DC", glow: "#FFD984", tree: "#0B1038", lawn: ["#12235A", "#070C2C"], curtain: ["#5E0739", "#C4146C", "#F7559E"], metal: GOLD, wall: ["#7A5CE6", "#3B2FA0", "#17124F"], frame: ["#3D49BE", "#272E92", "#14185A"], floor: ["#4A3AAE", "#140F44"], board: ["#1D1554", "#0D0A32"], off: "#5A4A7C", bulb: "#FFF6D2", halo: "#FFC24A", crowd: "#060720", rim: "#F0559B", beams: ["#FF6FB5", "#8FB4FF", "#FFE08A"], bloom: MARIGOLD, paper: "#FFF3DC", print: "#241553", stamp: "#C4146C", day: false },
  panna: { sky: ["#021A1C", "#05302E", "#0C5046", "#3F7F5C"], stars: 1, lit: "#3B8E77", stone: "#25705D", shade: "#0E4239", trim: "#8FD0AE", glow: "#FFE08F", tree: "#032120", lawn: ["#0B4038", "#021716"], curtain: ["#02382F", "#0B8467", "#3CC79C"], metal: GOLD, wall: ["#C8476A", "#8A1F47", "#3A0B24"], frame: ["#14765F", "#0B5647", "#04322B"], floor: ["#8E2A4C", "#260816"], board: ["#073B33", "#021E1B"], off: "#3F6A5E", bulb: "#FFF6D2", halo: "#FFC24A", crowd: "#011211", rim: "#4FD6A8", beams: ["#FFE08A", "#7FF0C6", "#FF9FB8"], bloom: MARIGOLD, paper: "#FFF3DC", print: "#063A32", stamp: "#B0214E", day: false },
  natak: { sky: ["#17060F", "#330B1D", "#5E1529", "#A34A38"], stars: 0.8, lit: "#A85046", stone: "#813139", shade: "#4B1526", trim: "#E8A77E", glow: "#FFDD8C", tree: "#1C0610", lawn: ["#3D0F1E", "#150409"], curtain: ["#4A0312", "#A60F27", "#E0404B"], metal: GOLD, wall: ["#F0A64A", "#B9562A", "#4E1518"], frame: ["#7E1B2B", "#5B0F1F", "#310711"], floor: ["#A34B25", "#2C0A0D"], board: ["#3E0A18", "#1D040B"], off: "#7B4A3E", bulb: "#FFF6D2", halo: "#FFB93F", crowd: "#120307", rim: "#FF9A4E", beams: ["#FFE08A", "#FFB37A", "#FF7F7F"], bloom: MARIGOLD, paper: "#FFF1D6", print: "#4A0A1B", stamp: "#A60F27", day: false },
  mela: { sky: ["#8FD0DA", "#CDE6D6", "#FFE3B5", "#FFBE8E"], stars: 0, lit: "#FFD9B0", stone: "#F3B487", shade: "#D98A6C", trim: "#FFF1D8", glow: "#FFF6DC", tree: "#5E9A74", lawn: ["#9CC27B", "#5E9A5C"], curtain: ["#A3214B", "#E8476B", "#FF8D95"], metal: ["#A8671A", "#E9A93A", "#FFE7A0"], wall: ["#FFF0C9", "#FFC98A", "#EF8E62"], frame: ["#2BA6A0", "#1B8886", "#0F6468"], floor: ["#F7B07A", "#B9573F"], board: ["#FFF9EA", "#FFEBCB"], off: "#E3C6A2", bulb: "#FFFDF0", halo: "#FFAE2E", crowd: "#5A1F3E", rim: "#FFB48A", beams: ["#FFFFFF", "#FFF3C2", "#FFE0D0"], bloom: MARIGOLD, paper: "#FFFDF5", print: "#5A1838", stamp: "#D22F5D", day: true },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.aadhi;

/** The stage is drawn 1080 wide with y = 0 at the foot of the picture; 16:9 shows it smaller, on the right. */
const stageAt = (v: boolean, H: number) => (v ? "translate(0 " + H + ")" : "translate(990 " + H + ") scale(0.83)");
/** The marquee sign: above the stage in 9:16, beside it in 16:9. */
const signBox = (v: boolean, H: number) => (v ? { x: 46, y: H - 1196 - 612, w: 988, h: 612 } : { x: 60, y: 104, w: 870, h: 660 });
/** The camera: close on the curtain, then back until the whole stage is in view. */
const camera = (T: number) => mix(tw(T, 1500, 3200, E.inOutCubic), 1.16, 1);
const beatPulse = (t: number, sharp = 3) => Math.pow(1 - (((t / BEAT) % 1) + 1) % 1, sharp); // 1 on the beat, gone before the next

/* ---------- the dancers ---------- */

type P2 = [number, number];
/** One decimal, cheaper than toFixed: the dancers' outlines are written out again on every frame. */
const r1 = (n: number) => Math.round(n * 10) / 10;
const sine = (k: number) => (1 - Math.cos(Math.PI * k)) / 2;
/** A smooth closed shape through its points (Catmull-Rom as Beziers): limbs and cloth never show a corner. */
const blob = (p: P2[], closed = true) => {
  const n = p.length, at = (i: number) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = "M" + r1(p[0][0]) + " " + r1(p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += "C" + r1(b[0] + (c[0] - a[0]) / 6) + " " + r1(b[1] + (c[1] - a[1]) / 6) + " " + r1(c[0] - (e[0] - b[0]) / 6) + " " + r1(c[1] - (e[1] - b[1]) / 6) + " " + r1(c[0]) + " " + r1(c[1]);
  }
  return closed ? d + "Z" : d;
};
/** A band of cloth between two curves, with real corners. */
const strip = (a: P2[], b: P2[]) => blob(a, false) + "L" + blob([...b].reverse(), false).slice(1) + "Z";
/** A tapered limb through its joints; `w` is the half width at each. */
const limb = (j: P2[], w: number[]) => {
  const side = (s: number) =>
    j.map((q, i): P2 => {
      const a = j[Math.max(0, i - 1)], b = j[Math.min(j.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [q[0] - ((b[1] - a[1]) / l) * w[i] * s, q[1] + ((b[0] - a[0]) / l) * w[i] * s];
    });
  return blob([...side(1), ...side(-1).reverse()]);
};
const lerp2 = (a: P2, b: P2, k: number): P2 => [mix(k, a[0], b[0]), mix(k, a[1], b[1])];
/** Elbow and hand for an arm of two equal bones. The elbow hangs outwards and down; where the arm turns past that direction
    the bend points towards us (it flattens to nothing), as a real arm does, so nothing flips. */
const reach = (s: P2, h: P2, l: number, side: number): [P2, P2] => {
  const dx = h[0] - s[0], dy = h[1] - s[1], full = Math.hypot(dx, dy) || 1, d = Math.min(full, l * 2 - 2);
  const ux = dx / full, uy = dy / full, a = d / 2;
  const bend = Math.sqrt(l * l - a * a) * clamp((uy * 0.8 * side - ux * 0.6) * 2.2, -1, 1);
  return [[s[0] + ux * a + uy * bend, s[1] + uy * a - ux * bend], [s[0] + ux * d, s[1] + uy * d]];
};

/* A pose per beat, eased into the next one: hips, lean, left hand, right hand, left foot, right foot, head.
   Hands and feet are measured from the ground between the feet; y is up when negative. */
type Pose = [number, number, number, number, number, number, number, number, number, number, number];
const GARBA: Pose[] = [
  [16, -5, -74, -384, 104, -640, -30, 0, 30, 0, 7],
  [-16, 4, -78, -388, 58, -668, -30, 0, 34, -20, -5],
  [-16, 5, -104, -640, 74, -384, -30, 0, 30, 0, -7],
  [16, -4, -58, -668, 78, -388, -34, -20, 30, 0, 5],
  [0, 0, -26, -672, 26, -672, -26, 0, 26, 0, 0],
  [12, -3, -176, -548, 176, -548, -30, 0, 36, -14, 5],
  [-20, -9, -70, -428, -48, -438, -34, 0, 30, 0, -9],
  [20, 9, 48, -438, 70, -428, -30, 0, 34, 0, 9],
];
const BHANGRA: Pose[] = [
  [12, 3, -112, -640, 112, -640, -76, -84, 40, 0, 6],
  [0, 0, -100, -606, 100, -606, -48, 0, 48, 0, 0],
  [-12, -3, -112, -640, 112, -640, -40, 0, 76, -84, -6],
  [0, 0, -100, -606, 100, -606, -48, 0, 48, 0, 0],
  [16, 5, -84, -392, 118, -650, -132, -22, 38, 0, 8],
  [4, 1, -150, -560, 150, -560, -48, 0, 48, 0, 0],
  [-16, -5, -118, -650, 84, -392, -38, 0, 132, -22, -8],
  [-4, -1, -150, -560, 150, -560, -48, 0, 48, 0, 0],
];
/** The song: one hand at the microphone, the other telling the story. */
const SING: Pose[] = [
  [8, -2, -12, -536, 92, -470, -24, 0, 26, 0, 4],
  [2, 0, -12, -534, 128, -520, -24, 0, 26, 0, 2],
  [-8, 2, -14, -536, 140, -560, -24, 0, 26, 0, -4],
  [-2, 1, -12, -534, 110, -500, -24, 0, 26, 0, -2],
];
const pose = (set: Pose[], b: number) => {
  const i = Math.floor(b), k = sine(clamp((b - i) / 0.88)), n = set.length;
  const a = set[((i % n) + n) % n], c = set[(((i + 1) % n) + n) % n];
  const q = a.map((x, j) => mix(k, x, c[j])) as Pose;
  // Hands travel in an arc round the head, not straight across the face.
  const arc = Math.sin(Math.PI * k) * 0.34;
  if (set !== SING) (q[2] -= arc * Math.abs(c[3] - a[3])), (q[4] += arc * Math.abs(c[5] - a[5]));
  return q;
};

/** What a dancer wears: three tones of the main cloth, the second cloth, the trim. */
type Wear = { a: string; a2: string; a3: string; b: string; b2: string; gold: string; skin: string; skin2: string; hair: string };
const WEAR: Record<string, Wear> = {
  bride: { a: "#E3246B", a2: "#B31252", a3: "#FF5D92", b: "#FFC23D", b2: "#E8961E", gold: "#FFD873", skin: "#C98358", skin2: "#A8643F", hair: "#231016" },
  amber: { a: "#F59A1C", a2: "#CC6C0C", a3: "#FFC04E", b: "#C2185B", b2: "#8E0F45", gold: "#FFE08A", skin: "#B8744A", skin2: "#965735", hair: "#1F1012" },
  leaf: { a: "#12936F", a2: "#0A6A52", a3: "#35BD93", b: "#FF7A45", b2: "#D9532A", gold: "#FFD873", skin: "#D29668", skin2: "#B0744A", hair: "#2A1512" },
  plum: { a: "#7E3BB8", a2: "#5A2391", a3: "#A565DB", b: "#FFB53D", b2: "#DB8717", gold: "#FFE08A", skin: "#C58255", skin2: "#A2613C", hair: "#6D6470" },
  rani: { a: "#8E1B3A", a2: "#66102A", a3: "#B83A58", b: "#2FA39A", b2: "#1C7F78", gold: "#FFD873", skin: "#B8744A", skin2: "#965735", hair: "#5B5258" },
  groom: { a: "#FFF1D6", a2: "#DDBB8C", a3: "#FFFBF0", b: "#D81F5E", b2: "#A00F43", gold: "#F0B646", skin: "#B8744A", skin2: "#965735", hair: "#1F1012" },
  teal: { a: "#1497A8", a2: "#0C6C80", a3: "#3FC1CE", b: "#FF8B2C", b2: "#D9621A", gold: "#FFD873", skin: "#A9673F", skin2: "#874C2B", hair: "#1B0E10" },
  uncle: { a: "#6A2FA8", a2: "#491C7C", a3: "#8F57CC", b: "#FFC23D", b2: "#E0931B", gold: "#FFE08A", skin: "#B8744A", skin2: "#965735", hair: "#1F1012" },
};

const HAND = "M-8 -3C-13 8 -13 16 -9 25C-8 34 -8 41 -4 43C-1 45 1 44 2 41C5 44 8 42 8 38L9 25C15 24 20 18 19 14C15 13 12 14 10 9L8 -3Z";
const POINT = "M-8 -3C-13 8 -13 17 -9 25L-7 27L-6 47C-5 51 0 51 1 47L2 28C8 28 11 24 10 18L8 -3Z";
/** A hand at the end of a forearm, turned with it. */
const Hand = ({ e, h, fill, line, side, point }: { e: P2; h: P2; fill: string; line?: string; side: number; point?: boolean }) => (
  <g transform={"translate(" + f1(h[0]) + " " + f1(h[1]) + ") rotate(" + f1((Math.atan2(h[1] - e[1], h[0] - e[0]) * 180) / Math.PI - 90) + ") scale(" + -side + " 1)"}>
    <path d={point ? POINT : HAND} fill={fill} />
    {line ? <path d="M-9 -20H9M-8 -7H8" stroke={line} strokeWidth={5} strokeLinecap="round" /> : null}
    {line ? <path d="M-9 -13.5H9" stroke="#E8305F" strokeWidth={4.5} strokeLinecap="round" /> : null}
  </g>
);

const HerTop = React.memo(function HerTop({ w }: { w: Wear }) {
  return (
    <g>
      <path d="M-31 6C-27 -18 -30 -36 -37 -52L37 -52C30 -36 27 -18 31 6Z" fill={w.skin} />
      <path d="M12 6C10 -20 18 -36 24 -52H37C30 -36 27 -18 31 6Z" fill={w.skin2} opacity={0.55} />
      <path d="M-12 -112L-10 -152H10L12 -112Q0 -98 -12 -112Z" fill={w.skin2} />
      <path d="M-34 -44C-44 -64 -45 -84 -47 -106Q-34 -119 -19 -121C-15 -96 15 -96 19 -121Q34 -119 47 -106C45 -84 44 -64 34 -44Q0 -32 -34 -44Z" fill={w.b} />
      <path d="M8 -38C16 -60 18 -84 14 -101Q18 -108 19 -121Q34 -119 47 -106C45 -84 44 -64 34 -44Q20 -38 8 -38Z" fill={w.b2} opacity={0.6} />
      <path d="M-35 -46Q0 -34 35 -46" fill="none" stroke={w.gold} strokeWidth={5} />
      <path d="M-18 -120C-14 -95 14 -95 18 -120" fill="none" stroke={w.gold} strokeWidth={6} />
      <path d="M-13 -106C-8 -88 8 -88 13 -106" fill="none" stroke={w.gold} strokeWidth={3} strokeDasharray="1 5" strokeLinecap="round" />
      {/* the dupatta, pleated over one shoulder and pinned at the waist */}
      <path d="M-50 -104Q-38 -122 -22 -119C-8 -76 14 -34 40 4L24 16C-10 -14 -38 -54 -50 -104Z" fill={w.a3} />
      <path d="M-41 -112C-28 -66 -2 -22 28 10M-31 -118C-18 -72 8 -28 35 6" fill="none" stroke={w.a2} strokeWidth={2.5} opacity={0.6} />
      <path d="M-22 -119C-8 -76 14 -34 40 4" fill="none" stroke={w.gold} strokeWidth={3.5} />
    </g>
  );
});
/** Her head from the front: hair, jewellery and the turn of the head carry it; the face stays blank. */
const HerHead = React.memo(function HerHead({ w, bun }: { w: Wear; bun: boolean }) {
  return (
    <g>
      {bun ? <circle cx={0} cy={-50} r={22} fill={w.hair} /> : null}
      {bun ? <path d="M-24 -40Q0 -62 24 -40" fill="none" stroke="#FFF8EA" strokeWidth={9} strokeDasharray="0.1 8.5" strokeLinecap="round" /> : null}
      <path d="M-36 14C-44 -34 -26 -52 0 -52C26 -52 44 -34 36 14Q0 34 -36 14Z" fill={w.hair} />
      <path d="M-28 -10C-29 14 -17 34 0 39C17 34 29 14 28 -10C26 -34 -26 -34 -28 -10Z" fill={w.skin} />
      <path d="M6 38C20 32 29 14 28 -10C27 -22 20 -28 11 -29C20 -6 18 20 6 38Z" fill={w.skin2} opacity={0.4} />
      <path d="M-30 4C-34 -28 -18 -38 0 -38C-10 -30 -24 -20 -30 4ZM30 4C34 -28 18 -38 0 -38C10 -30 24 -20 30 4Z" fill={w.hair} />
      <path d="M0 -51V-30" stroke={w.gold} strokeWidth={3} />
      <circle cx={0} cy={-25} r={5.5} fill={w.gold} />
      <circle cx={0} cy={-25} r={2.2} fill={w.a} />
      <path d="M-31 8V16M31 8V16" stroke={w.gold} strokeWidth={3} />
      <path d="M-38 25Q-31 10 -24 25ZM38 25Q31 10 24 25Z" fill={w.gold} />
    </g>
  );
});

type DancerProps = { b: number; wear: string; set?: Pose[]; bun?: boolean; mic?: boolean; jump?: number };
function Her({ b, wear, set = GARBA, bun = false, mic = false, jump = 0 }: DancerProps) {
  const w = WEAR[wear];
  const [hip, lean, lx, ly, rx, ry, flx, fly, frx, fry, head] = pose(set, b);
  const dip = 7 * (1 + Math.cos(2 * Math.PI * b)) - jump; // down on every beat
  const wy = -376 + dip;
  const late = pose(set, b - 0.45)[0], lag = pose(set, b - 0.8)[0]; // cloth follows the hips a moment later
  const sw = (late - hip) * 1.5 + late * 0.7;
  const flare = 1 + 0.07 * Math.sin(2 * Math.PI * b - 0.9) + jump * 0.0016;
  const a = (lean * Math.PI) / 180;
  const T = (x: number, y: number): P2 => [hip + x * Math.cos(a) - y * Math.sin(a), wy + x * Math.sin(a) + y * Math.cos(a)];
  const sl = T(-37, -105), sr = T(37, -105);
  const lift = jump * 0.7;
  const [el, hl] = mic ? ([[sl[0] - 24, sl[1] + 78], [hip + lx, ly + dip]] as [P2, P2]) : reach(sl, [lx, ly + dip - lift * 0.3], 91, -1), [er, hr] = reach(sr, [rx, ry + dip - lift * 0.3], 91, 1);
  // The skirt: a bell of kalis. k = 0 waist, 1 hem.
  const hw = 172 * flare, hemY = -34 + dip * 0.35 - jump * 0.82;
  const cx = (k: number) => hip * (1 - k * 0.55) + sw * k * k;
  const half = (k: number) => 33 + (hw - 33) * (1 - Math.pow(1 - k, 1.32)) * (0.8 + 0.2 * k);
  const yy = (k: number) => mix(k, wy, hemY);
  const N = 9;
  const ring = (k: number, u: number): P2 => {
    const fold = Math.sin(u * Math.PI * 4.5 + sw * 0.05 + 0.6) * 7 * k * k;
    return [cx(k) + half(k) * u, yy(k) + (1 - u * u) * (4 + 26 * k) + fold - sw * u * 0.16 * k];
  };
  const row = (k: number, to = 1) => Array.from({ length: N + 1 }, (_, i) => ring(k, ((i / N) * 2 - 1) * to));
  const edge = (u: number) => [0.25, 0.5, 0.75].map((k) => ring(k, u));
  const skirt = strip([ring(0, -1), ...edge(-1), ring(1, -1)], [ring(0, 1), ...edge(1), ring(1, 1)]).replace("L", "L" + blob(row(1), false).slice(1) + "L");
  const band = strip(row(1), row(0.875));
  const kali = [-0.72, -0.3, 0.12, 0.56].map((u) => blob([ring(0.02, u * 0.8), ring(0.45, u), ring(0.95, u), ring(0.95, u + 0.2), ring(0.45, u + 0.13)])).join("");
  const tail = (o: number): P2[] => [[sl[0] + 8, sl[1] - 6], [sl[0] - 34 - o * 0.4, sl[1] + 70], [sl[0] - 52 - lag * 1.6 - o, sl[1] + 170], [sl[0] - 66 - lag * 3 - o * 1.3, sl[1] + 268]];
  const [q0, q1] = [tail(0), tail(-44)];
  const hx = T(0, -180);
  const braid: P2[] = [[hx[0] + 16, hx[1] + 6], [hx[0] + 44 - late * 0.6, hx[1] + 84], [hx[0] + 46 - lag * 1.7, hx[1] + 170], [hx[0] + 42 - lag * 2.9, hx[1] + 244]];
  return (
    <g>
      <path d={strip(q0, q1)} fill={w.a3} />
      <path d={blob(q0, false)} fill="none" stroke={w.gold} strokeWidth={4} />
      {bun ? null : <path d={limb(braid, [15, 13, 10, 6])} fill={w.hair} />}
      {bun ? null : <path d={"M" + f1(braid[3][0]) + " " + f1(braid[3][1] - 8) + "l-9 34h18z"} fill={w.b} />}
      <path d={limb([[hip * 0.5 - 24, -90 - jump], [flx, fly - 22 - jump]], [15, 10]) + limb([[hip * 0.5 + 24, -90 - jump], [frx, fry - 22 - jump]], [15, 10])} fill={w.skin2} />
      {[[flx, fly, -1], [frx, fry, 1]].map(([x, y, s], i) => (
        <path key={i} transform={"translate(" + f1(x) + " " + f1(y - jump) + ") scale(" + s + " 1)"} d="M-11 -20Q0 -26 10 -19Q30 -8 34 -1Q14 4 -8 1Q-14 -8 -11 -20Z" fill={w.skin} stroke={w.gold} strokeWidth={0} />
      ))}
      <path d={strip(row(1), row(0.9))} fill="#000" opacity={0.25} transform="translate(0 6)" />
      <path d={skirt} fill={w.a} />
      <path d={kali} fill={w.a2} opacity={0.55} />
      <path d={blob([ring(0.02, -0.62), ring(0.5, -0.6), ring(0.95, -0.56), ring(0.95, -0.44), ring(0.5, -0.5)])} fill={w.a3} opacity={0.7} />
      <path d={band} fill={w.b} />
      <path d={blob(row(0.875), false) + blob(row(0.985), false)} fill="none" stroke={w.gold} strokeWidth={5} />
      <path d={blob(row(0.93, 0.95), false)} fill="none" stroke={w.gold} strokeWidth={9} strokeDasharray="0.1 17" strokeLinecap="round" />
      <path d={blob(row(0.78, 0.9), false) + blob(row(0.6, 0.86), false) + blob(row(0.42, 0.8), false)} fill="none" stroke={w.gold} strokeWidth={6.5} strokeDasharray="0.1 27" strokeLinecap="round" opacity={0.9} />
      <g transform={"translate(" + f1(hip) + " " + f1(wy) + ") rotate(" + f1(lean) + ")"}>
        <HerTop w={w} />
        <path d="M-35 -1Q0 12 35 -1L36 13Q0 27 -36 13Z" fill={w.gold} />
      </g>
      <g transform={"translate(" + f1(hx[0]) + " " + f1(hx[1]) + ") rotate(" + f1(lean * 0.5 + head) + ")"}>
        <HerHead w={w} bun={bun} />
      </g>
      <path d={limb([sl, lerp2(sl, el, 0.5), el, lerp2(el, hl, 0.5), hl], [15, 14, 11.5, 10, 7.5])} fill={w.skin} />
      <path d={limb([sr, lerp2(sr, er, 0.5), er, lerp2(er, hr, 0.5), hr], [15, 14, 11.5, 10, 7.5])} fill={w.skin} />
      <path d={limb([sl, lerp2(sl, el, 0.3), lerp2(sl, el, 0.58)], [14, 17.5, 15]) + limb([sr, lerp2(sr, er, 0.3), lerp2(sr, er, 0.58)], [14, 17.5, 15])} fill={w.b} />
      <Hand e={el} h={hl} fill={w.skin} line={w.gold} side={-1} />
      <Hand e={er} h={hr} fill={w.skin} line={w.gold} side={1} />
      {mic ? <path transform={"translate(" + f1(hl[0] + 8) + " " + f1(hl[1] - 14) + ") rotate(16)"} d="M-5 6L-4 44H4L5 6ZM-10 -4A10 10 0 1 1 10 -4L8 6H-8Z" fill="#F4F1F6" stroke="#5B5066" strokeWidth={2} /> : null}
    </g>
  );
}

const HimTop = React.memo(function HimTop({ w, belly }: { w: Wear; belly: boolean }) {
  return (
    <g>
      <path d="M-13 -116L-12 -152H12L13 -116Q0 -100 -13 -116Z" fill={w.skin2} />
      <path d={belly ? "M-54 16C-68 -20 -64 -66 -62 -96Q-44 -120 -18 -125L0 -108L18 -125Q44 -120 62 -96C64 -66 68 -20 54 16Q0 36 -54 16Z" : "M-41 12C-45 -34 -54 -68 -61 -98Q-42 -120 -17 -125L0 -108L17 -125Q42 -120 61 -98C54 -68 45 -34 41 12Q0 26 -41 12Z"} fill={w.a} />
      <path d={belly ? "M10 24C22 -20 20 -80 8 -114L18 -125Q44 -120 62 -96C64 -66 68 -20 54 16Q34 26 10 24Z" : "M8 18C16 -30 16 -80 8 -114L17 -125Q42 -120 61 -98C54 -68 45 -34 41 12Q26 20 8 18Z"} fill={w.a2} opacity={0.45} />
      {/* a sleeveless bandi over the kurta */}
      <path d={belly ? "M-54 8C-68 -20 -58 -66 -52 -104Q-38 -120 -18 -125C-22 -80 -34 -30 -30 20ZM54 8C68 -20 58 -66 52 -104Q38 -120 18 -125C22 -80 34 -30 30 20Z" : "M-41 6C-45 -34 -46 -68 -50 -106Q-38 -119 -17 -125C-14 -80 -16 -30 -12 14ZM41 6C45 -34 46 -68 50 -106Q38 -119 17 -125C14 -80 16 -30 12 14Z"} fill={w.b} />
      <path d={belly ? "M-18 -125C-22 -80 -34 -30 -30 20M18 -125C22 -80 34 -30 30 20" : "M-17 -125C-14 -80 -16 -30 -12 14M17 -125C14 -80 16 -30 12 14"} fill="none" stroke={w.gold} strokeWidth={4.5} />
      <path d="M0 -92V8" stroke={w.gold} strokeWidth={7} strokeDasharray="0.1 19" strokeLinecap="round" />
      <path d={belly ? "M-57 0Q0 24 57 0L58 20Q0 46 -58 20Z" : "M-43 -4Q0 12 43 -4L45 15Q0 32 -45 15Z"} fill={w.b2} />
      <path d={belly ? "M-57 0Q0 24 57 0" : "M-43 -4Q0 12 43 -4"} fill="none" stroke={w.gold} strokeWidth={4} />
      <path d="M-19 -126L0 -106L19 -126" fill="none" stroke={w.gold} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
});
const HimHead = React.memo(function HimHead({ w, beard, cool }: { w: Wear; beard: boolean; cool: boolean }) {
  return (
    <g>
      <path d="M-34 6Q-40 0 -36 -8L-30 -8V12ZM34 6Q40 0 36 -8L30 -8V12Z" fill={w.skin2} />
      <path d="M-31 -26C-32 16 -20 38 0 42C20 38 32 16 31 -26Z" fill={w.skin} />
      <path d="M8 41C24 34 32 14 31 -26H14C22 6 20 26 8 41Z" fill={w.skin2} opacity={0.4} />
      {beard ? <path d="M-32 -4C-34 28 -20 50 0 52C20 50 34 28 32 -4C28 10 22 14 12 15Q0 12 -12 15C-22 14 -28 10 -32 -4Z" fill={w.hair} /> : null}
      {cool ? <path d="M-24 18C-14 10 -4 12 0 17C4 12 14 10 24 18C30 22 34 16 32 11C36 24 20 30 0 22C-20 30 -36 24 -32 11C-34 16 -30 22 -24 18Z" fill={w.hair} /> : null}
      {cool ? <path d="M-31 -9H31V-3L28 -2C28 9 8 9 5 -3H-5C-8 9 -28 9 -28 -2L-31 -3Z" fill="#15101C" /> : null}
      {/* safa: folds crossing over the brow, a pleated fan standing up */}
      <path d="M12 -54C6 -84 18 -108 44 -112C54 -92 48 -66 32 -48Z" fill={w.b} />
      <path d="M18 -58C18 -80 26 -98 42 -108M25 -54C30 -72 38 -88 48 -98" fill="none" stroke={w.gold} strokeWidth={3} />
      <path d="M-40 -12C-46 -48 -26 -70 2 -70C32 -70 46 -46 40 -12C22 -24 -20 -26 -40 -12Z" fill={w.b} />
      <path d="M-40 -14C-26 -46 4 -58 34 -54M-38 -28C-26 -52 0 -64 24 -64M-12 -20C10 -38 28 -42 42 -36" fill="none" stroke={w.b2} strokeWidth={5} opacity={0.75} />
      <path d="M-41 -11C-20 -26 22 -24 41 -11L40 -20C22 -34 -20 -36 -41 -21Z" fill={w.gold} />
      <circle cx={4} cy={-31} r={7} fill={w.gold} />
      <circle cx={4} cy={-31} r={3.4} fill={w.a} />
    </g>
  );
});

function Him({ b, wear, set = BHANGRA, beard = false, cool = false, jump = 0 }: DancerProps & { beard?: boolean; cool?: boolean }) {
  const w = WEAR[wear];
  const [hip, lean, lx, ly, rx, ry, flx, fly, frx, fry, head] = pose(set, b);
  const dip = 9 * (1 + Math.cos(2 * Math.PI * b)) - jump;
  const shrug = 7 * Math.cos(4 * Math.PI * b); // bhangra shoulders: twice a beat
  const wy = -372 + dip, a = (lean * Math.PI) / 180;
  const T = (x: number, y: number): P2 => [hip + x * Math.cos(a) - y * Math.sin(a), wy + x * Math.sin(a) + y * Math.cos(a)];
  const sl = T(-46, -102 - shrug * 0.5), sr = T(46, -102 - shrug * 0.5);
  const [el, hl] = reach(sl, [lx, ly + dip + shrug], 94, -1), [er, hr] = reach(sr, [rx, ry + dip + shrug], 94, 1);
  const leg = (s: number, fx: number, fy: number): [P2, P2, P2] => {
    const h: P2 = [hip + s * 24, wy + 58], f: P2 = [fx, fy - 26 - jump];
    const dx = f[0] - h[0], dy = f[1] - h[1], d = Math.min(Math.hypot(dx, dy), 300), u = Math.sqrt(Math.max(0, 151 * 151 - (d * d) / 4));
    return [h, [h[0] + dx / 2 + (dy / d) * u * s * 0.9, h[1] + dy / 2 - (dx / d) * u * s * 0.9], f];
  };
  const L = leg(-1, flx, fly), R = leg(1, frx, fry);
  const late = pose(set, b - 0.45)[0], lag = pose(set, b - 0.8)[0], sw = (late - hip) * 1.3 + late * 0.4;
  const hw = (cool ? 92 : 80) + jump * 0.2 + 5 * Math.sin(2 * Math.PI * b - 0.8), hy = wy + 172 - jump * 0.25, ww = cool ? 54 : 41;
  const hem = (u: number, y = hy): P2 => [hip + sw + hw * u, y + (1 - u * u) * 14 + Math.sin(u * 7 + sw * 0.1) * 5 - sw * u * 0.2];
  const us = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  const kurta = [[hip - ww, wy + 4] as P2, [hip - ww - 12 + sw * 0.3, wy + 80] as P2, ...us.map((u) => hem(u)), [hip + ww + 12 + sw * 0.3, wy + 80] as P2, [hip + ww, wy + 4] as P2];
  const hx = T(0, -183);
  const tail: P2[] = [[hx[0] - 24, hx[1] - 26], [hx[0] - 52 - late, hx[1] + 40], [hx[0] - 56 - lag * 2, hx[1] + 118]];
  return (
    <g>
      <path d={limb(tail, [9, 13, 17])} fill={w.b2} />
      {[L, R].map((g, i) => (
        <React.Fragment key={i}>
          <path d={limb([g[0], lerp2(g[0], g[1], 0.5), g[1], lerp2(g[1], g[2], 0.45), g[2]], [30, 33, 28, 21, 12])} fill={i ? w.a2 : w.a} />
          <path d={limb([lerp2(g[1], g[2], 0.86), g[2]], [14, 13])} fill={w.gold} />
          <path transform={"translate(" + f1(g[2][0]) + " " + f1(g[2][1] + 26) + ") scale(" + (i ? 1 : -1) + " 1)"} d="M-13 -26Q0 -32 11 -25Q26 -14 40 -13Q46 -18 43 -24Q54 -16 46 -5Q34 3 -10 1Q-16 -10 -13 -26Z" fill={w.b2} stroke={w.gold} strokeWidth={3} />
        </React.Fragment>
      ))}
      <path d={blob(kurta)} fill={w.a} />
      <path d={blob([[hip + 6, wy + 4], [hip + 10 + sw * 0.4, wy + 90], hem(0.1), hem(0.6), hem(1), [hip + ww + 12 + sw * 0.3, wy + 80], [hip + ww, wy + 4]])} fill={w.a2} opacity={0.4} />
      <path d={blob(us.map((u) => hem(u, hy - 7)), false)} fill="none" stroke={w.gold} strokeWidth={9} />
      <g transform={"translate(" + f1(hip) + " " + f1(wy) + ") rotate(" + f1(lean) + ")"}>
        <HimTop w={w} belly={cool} />
      </g>
      <path d={limb([sl, lerp2(sl, el, 0.5), el, lerp2(el, hl, 0.5), hl], [17, 19, 16, 14, 11])} fill={w.a} />
      <path d={limb([sr, lerp2(sr, er, 0.5), er, lerp2(er, hr, 0.5), hr], [17, 19, 16, 14, 11])} fill={w.a} />
      <path d={limb([lerp2(el, hl, 0.86), hl], [13, 12.5]) + limb([lerp2(er, hr, 0.86), hr], [13, 12.5])} fill={w.gold} />
      <Hand e={el} h={hl} fill={w.skin} side={-1} point />
      <Hand e={er} h={hr} fill={w.skin} side={1} point />
      <g transform={"translate(" + f1(hx[0]) + " " + f1(hx[1]) + ") rotate(" + f1(lean * 0.5 + head) + ")"}>
        <HimHead w={w} beard={beard} cool={cool} />
      </g>
    </g>
  );
}

/* ---------- the place ---------- */

/** Many round lights in one path. */
const dots = (p: P2[], r: number) => p.map(([x, y]) => "M" + r1(x - r) + " " + r1(y) + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0").join("");
/** Points at an even distance along a path made of M, L and Q pieces. */
const along = (d: string, step: number): P2[] => {
  const fine: P2[] = [];
  let at: P2 = [0, 0];
  for (const m of d.match(/[MLQVH][^MLQVHZ]*/g) ?? []) {
    const n = m.slice(1).trim().split(/[\s,]+/).map(Number);
    const to: P2 = m[0] === "V" ? [at[0], n[0]] : m[0] === "H" ? [n[0], at[1]] : [n[n.length - 2], n[n.length - 1]];
    const c: P2 = m[0] === "Q" ? [n[0], n[1]] : lerp2(at, to, 0.5);
    if (m[0] !== "M") for (let i = 1; i <= 60; i++) fine.push(lerp2(lerp2(at, c, i / 60), lerp2(c, to, i / 60), i / 60));
    at = to;
  }
  const out: P2[] = [fine[0]];
  let run = 0;
  for (let i = 1; i < fine.length; i++) {
    run += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]);
    if (run >= step) out.push(fine[i]), (run = 0);
  }
  return out;
};

/** Bulbs that chase: every third one is bright, the bright ones move on with each beat. `n` of them have come on. */
const THIRDS = new WeakMap<P2[], string[]>();
const third = (pts: P2[], r: number, n: number) => [0, 1, 2].flatMap((k) => { const lit = pts.filter((_, i) => i % 3 === k && i < n); return [dots(lit, r * 2.3), dots(lit, r)]; });
const Chase = ({ pts, t, p, r, n = 1e9 }: { pts: P2[]; t: number; p: Paint; r: number; n?: number }) => {
  if (n >= pts.length && !THIRDS.has(pts)) THIRDS.set(pts, third(pts, r, 1e9));
  const d = n >= pts.length ? THIRDS.get(pts)! : third(pts, r, n), step = Math.floor(t / BEAT);
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const o = (k - step) % 3 === 0 ? 1 : (k - step + 1) % 3 === 0 ? 0.4 + 0.6 * beatPulse(t, 2) : 0.4;
        return (
          <g key={k}>
            <path d={d[k * 2]} fill={p.halo} opacity={(p.day ? 0.4 : 0.34) * o} />
            <path d={d[k * 2 + 1]} fill={p.bulb} opacity={0.45 + 0.55 * o} />
          </g>
        );
      })}
    </g>
  );
};

const OPENING = cusp(540, -372, 812, 786);
const ARCH_BULBS = along(OPENING.replace("Z", ""), 34).filter(([, y]) => y < -572);
const boardPath = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }, i = 0) => {
  const l = x + i, r = x + w - i, b = y + h - i, t = y + 46 + i, c = 58, m = x + w / 2;
  return "M" + (l + 34) + " " + b + "Q" + l + " " + b + " " + l + " " + (b - 34) + "L" + l + " " + (t + c) + "Q" + (l + c) + " " + (t + c) + " " + (l + c) + " " + t + "L" + (m - 170) + " " + t + "Q" + (m - 90) + " " + t + " " + m + " " + (t - 46) + "Q" + (m + 90) + " " + t + " " + (m + 170) + " " + t + "L" + (r - c) + " " + t + "Q" + (r - c) + " " + (t + c) + " " + r + " " + (t + c) + "L" + r + " " + (b - 34) + "Q" + r + " " + b + " " + (r - 34) + " " + b + "Z";
};

/** A mirror sewn on with petals: the ornament of this stage. */
const Shisha = ({ x, y, r, p, k = 0 }: { x: number; y: number; r: number; p: Paint; k?: number }) => (
  <g transform={"translate(" + x + " " + y + ") scale(" + (r / 20).toFixed(2) + ")"}>
    <path d={Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); return "M" + f1(c * 9 - s * 6) + " " + f1(s * 9 + c * 6) + "Q" + f1(c * 27) + " " + f1(s * 27) + " " + f1(c * 9 + s * 6) + " " + f1(s * 9 - c * 6); }).join("")} fill={k % 2 ? p.curtain[1] : p.bloom[0]} stroke={p.metal[1]} strokeWidth={1.6} />
    <circle r={9.5} fill={p.metal[2]} />
    <circle r={7} fill="#DCEBFA" />
    <path d="M-5 2L3 -5L5 -1L-3 5Z" fill="#fff" />
  </g>
);

/** Marigolds on a string between two hooks. */
const swag = (a: P2, b: P2, drop: number, step = 21): P2[] => along("M" + a[0] + " " + a[1] + "Q" + (a[0] + b[0]) / 2 + " " + ((a[1] + b[1]) / 2 + drop * 2) + " " + b[0] + " " + b[1], step);
const Marigolds = ({ pts, r, p }: { pts: P2[]; r: number; p: Paint }) => (
  <g>
    <path d={dots(pts, r)} fill={p.bloom[0]} />
    <path d={dots(pts.map(([x, y]) => [x - r * 0.12, y - r * 0.16]), r * 0.74)} fill={p.bloom[1]} />
    <path d={dots(pts.map(([x, y]) => [x - r * 0.2, y - r * 0.26]), r * 0.34)} fill={p.bloom[2]} />
  </g>
);

const Defs = ({ p }: { p: Paint }) => (
  <defs>
    <linearGradient id="sg-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={p.lit} /><stop offset="1" stopColor={p.shade} /></linearGradient>
    <radialGradient id="sg-wall" gradientUnits="userSpaceOnUse" cx="540" cy="-640" r="560"><stop offset="0" stopColor={p.wall[0]} /><stop offset="0.5" stopColor={p.wall[1]} /><stop offset="1" stopColor={p.wall[2]} /></radialGradient>
    <linearGradient id="sg-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.floor[0]} /><stop offset="1" stopColor={p.floor[1]} /></linearGradient>
    <linearGradient id="sg-frame" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor={p.frame[0]} /><stop offset="0.5" stopColor={p.frame[1]} /><stop offset="1" stopColor={p.frame[2]} /></linearGradient>
    <linearGradient id="sg-metal" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stopColor={p.metal[2]} /><stop offset="0.45" stopColor={p.metal[1]} /><stop offset="1" stopColor={p.metal[0]} /></linearGradient>
    <linearGradient id="sg-velvet" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="46" y2="0" spreadMethod="repeat"><stop offset="0" stopColor={p.curtain[0]} /><stop offset="0.38" stopColor={p.curtain[1]} /><stop offset="0.56" stopColor={p.curtain[2]} /><stop offset="0.74" stopColor={p.curtain[1]} /><stop offset="1" stopColor={p.curtain[0]} /></linearGradient>
    <linearGradient id="sg-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.frame[1]} /><stop offset="1" stopColor={p.frame[2]} /></linearGradient>
  </defs>
);

/** Sky, the palace and its trees, the lawn. */
const Far = React.memo(function Far({ id, W, H, v }: { id: string; W: number; H: number; v: boolean }) {
  const p = PAINT[id];
  const tower = (x: number, w: number, top: number, r: number) => (
    <g key={x}>
      <rect x={x - w / 2} y={-top} width={w} height={top} fill="url(#sg-dome)" />
      <rect x={x - w * 0.62} y={-top - 10} width={w * 1.24} height={20} fill={p.trim} opacity={0.7} />
      <Dome x={x} y={-top - 14} r={r} id="sg" p={p} />
      {Array.from({ length: Math.floor(top / 150) }, (_, i) => (
        <path key={i} d={cusp(x, -top + 130 + i * 150, w * 0.4, 84)} fill={p.glow} opacity={p.day ? 0.8 : 0.35 + rnd(i, x, 4) * 0.6} />
      ))}
    </g>
  );
  const palace = v
    ? [tower(76, 180, 1300, 88), tower(1004, 180, 1300, 88), tower(300, 160, 1330, 76), tower(780, 160, 1330, 76), tower(540, 220, 1350, 92)]
    : [tower(70, 180, 640, 84), tower(930, 190, 640, 88), tower(280, 170, 740, 82), tower(700, 170, 740, 82), tower(490, 230, 800, 108)];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sg-sky" x1="0" y1="0" x2="0" y2="1">{p.sky.map((c, i) => <stop key={i} offset={[0, 0.28, 0.56, 0.86][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id="sg-lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.lawn[0]} /><stop offset="1" stopColor={p.lawn[1]} /></linearGradient>
        <radialGradient id="sg-moon"><stop offset="0.28" stopColor={p.glow} stopOpacity={0.5} /><stop offset="1" stopColor={p.glow} stopOpacity={0} /></radialGradient>
      </defs>
      <Defs p={p} />
      <rect width={W} height={H} fill="url(#sg-sky)" />
      <g opacity={p.stars}><Stars W={W} H={H * 1.2} n={v ? 80 : 100} /></g>
      <g transform={v ? "translate(905 " + (H - 1872) + ") scale(0.86)" : "translate(955 92)"}>
        <circle r={190} fill="url(#sg-moon)" />
        <circle r={50} fill={p.day ? "#FFF8DF" : "#FFF3D0"} />
        {p.day ? null : <path d="M-24 -18a11 11 0 1 0 .1 0M14 6a15 15 0 1 0 .1 0M-10 26a7 7 0 1 0 .1 0" fill="#E9CF9A" opacity={0.5} />}
      </g>
      {/* bunting high in the sky: only a tall phone sees it in 9:16 */}
      {(v ? [[0, H - 2330, W, H - 2250, 105], [0, H - 2140, W, H - 2190, 78]] : []).map(([x1, y1, x2, y2, drop], k) => (
        <g key={k}>
          <path d={"M" + x1 + " " + y1 + "Q" + W / 2 + " " + ((y1 + y2) / 2 + drop * 2) + " " + x2 + " " + y2} fill="none" stroke={p.metal[1]} strokeWidth={4} />
          {swag([x1, y1], [x2, y2], drop, 62).map(([x, y], i) => <path key={i} d={"M" + f1(x - 22) + " " + f1(y) + "H" + f1(x + 22) + "L" + f1(x) + " " + f1(y + 50) + "Z"} fill={[p.curtain[1], p.bloom[1], p.frame[0], p.curtain[2]][(i + k) % 4]} />)}
          <path d={dots(swag([x1 + 31, y1 + 4], [x2, y2 + 4], drop, 62), 6)} fill={p.bulb} />
        </g>
      ))}
      <g transform={v ? "translate(0 " + (H - 330) + ")" : "translate(0 " + (H - 190) + ")"}>
        {palace}
        <rect x={v ? -20 : -40} y={v ? -1240 : -560} width={v ? 1120 : 1090} height={v ? 1240 : 560} fill={p.stone} />
        <path d={Array.from({ length: v ? 12 : 11 }, (_, i) => cusp(v ? 50 + i * 90 : 20 + i * 100, v ? -1050 : -330, 50, 120)).join("")} fill={p.glow} opacity={0.75} />
        <path d={Array.from({ length: 28 }, (_, i) => cusp(-20 + i * 42, v ? -1238 : -558, 34, 34)).join("")} fill={p.stone} />
        <rect x={-40} y={v ? -1216 : -536} width={1140} height={8} fill={p.trim} opacity={0.7} />
        {Array.from({ length: v ? 0 : 26 }, (_, i) => (
          <ellipse key={i} cx={i * 80 - 40} cy={-20 - rnd(i, 1) * 70} rx={70 + rnd(i, 2) * 40} ry={66 + rnd(i, 3) * 70} fill={p.tree} opacity={0.94} />
        ))}
      </g>
      <rect y={v ? H - 420 : H - 214} width={W} height={430} fill="url(#sg-lawn)" />
    </svg>
  );
});

/** Lights hanging in the air over the lawn, and searchlights behind the sign. */
function Air({ T, p, W, H, v }: { T: number; p: Paint; W: number; H: number; v: boolean }) {
  const on = tw(T, 1600, 1400, E.outCubic);
  const from: P2[] = v ? [[120, H - 1150], [960, H - 1150], [380, H - 1200], [700, H - 1200]] : [[1080, H - 850], [1800, H - 850], [1300, H - 900], [120, H - 260]];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {p.beams.map((c, i) => <linearGradient key={i} id={"sg-up" + i} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={c} stopOpacity={0.5} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>)}
      </defs>
      {from.map(([x, y], i) => (
        <path key={i} transform={"translate(" + x + " " + y + ") rotate(" + f1(Math.sin((T / BEAT) * (Math.PI / 8) + i * 1.9) * 24 + (i % 2 ? 9 : -9)) + ")"} d="M-9 0L-120 -1300H120L9 0Z" fill={"url(#sg-up" + (i % 3) + ")"} opacity={on * (p.day ? 0.5 : 0.62)} />
      ))}
    </svg>
  );
}

const Tassel = ({ x, y, s, p }: { x: number; y: number; s: number; p: Paint }) => (
  <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
    <path d="M0 -30V0" stroke={p.metal[1]} strokeWidth={5} />
    <circle r={11} fill="url(#sg-metal)" />
    <path d="M-10 8H10L17 62Q0 70 -17 62Z" fill={p.metal[1]} />
    <path d="M-5 12L-9 62M0 12V65M5 12L9 62" stroke={p.metal[0]} strokeWidth={2.5} />
    <path d="M-11 9H11V17H-11Z" fill={p.metal[2]} />
  </g>
);

/** The stage: back wall, floor, tied curtains, the mirror-work arch, garlands, the front with its instruments. */
const Stage = React.memo(function Stage({ id, W, H, v }: { id: string; W: number; H: number; v: boolean }) {
  const p = PAINT[id];
  const side = (
    <g>
      <path d="M128 -1010C190 -1000 330 -1010 372 -1052C366 -940 300 -800 206 -742L128 -742Z" fill="url(#sg-velvet)" />
      <path d="M128 -742L206 -742C250 -690 262 -560 254 -470Q190 -448 128 -466Z" fill="url(#sg-velvet)" />
      <path d="M254 -470Q190 -448 128 -466V-448Q190 -430 255 -452Z" fill={p.metal[1]} />
      <path d="M128 -1010C190 -1000 330 -1010 372 -1052C366 -940 300 -800 206 -742" fill="none" stroke={p.curtain[2]} strokeWidth={5} opacity={0.7} />
      <path d="M122 -762Q170 -724 214 -756L218 -734Q170 -700 122 -736Z" fill="url(#sg-metal)" />
      <Tassel x={206} y={-716} s={1.15} p={p} />
    </g>
  );
  const pillar = (
    <g>
      <rect x={24} y={-1160} width={110} height={790} fill="none" />
      <rect x={42} y={-1080} width={76} height={640} rx={10} fill={p.frame[2]} opacity={0.55} />
      <rect x={42} y={-1080} width={76} height={640} rx={10} fill="none" stroke="url(#sg-metal)" strokeWidth={5} />
      {Array.from({ length: 7 }, (_, i) => <Shisha key={i} x={80} y={-1034 + i * 91} r={26} p={p} k={i} />)}
      <path d={Array.from({ length: 6 }, (_, i) => "M66 " + (-988 + i * 91) + "l14 -15l14 15l-14 15z").join("")} fill={p.metal[1]} />
      <path d="M18 -372H146V-404H134V-424H30V-404H18Z" fill="url(#sg-metal)" />
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <Defs p={p} />
      <g transform={stageAt(v, H)}>
        {/* the back wall: a sunburst, a half mandala of mirrors */}
        <path d={OPENING} fill="url(#sg-wall)" />
        <g clipPath="url(#sg-in)">
          <path d={Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 13) * Math.PI, b = a + Math.PI / 26; return "M540 -556L" + f1(540 + 900 * Math.cos(a)) + " " + f1(-556 + 900 * Math.sin(a)) + "L" + f1(540 + 900 * Math.cos(b)) + " " + f1(-556 + 900 * Math.sin(b)) + "Z"; }).join("")} fill={p.beams[2]} opacity={0.13} />
          {[352, 262].map((r) => <path key={r} d={"M" + (540 - r) + " -556A" + r + " " + r + " 0 0 1 " + (540 + r) + " -556"} fill="none" stroke={p.metal[1]} strokeWidth={r > 300 ? 7 : 4} opacity={0.75} />)}
          {Array.from({ length: 11 }, (_, i) => { const a = Math.PI + ((i + 0.5) / 11) * Math.PI; return <Shisha key={i} x={Math.round(540 + 307 * Math.cos(a))} y={Math.round(-556 + 307 * Math.sin(a))} r={27} p={p} k={1} />; })}
          <path d={Array.from({ length: 15 }, (_, i) => { const a = Math.PI + ((i + 0.5) / 15) * Math.PI, w = Math.PI / 32; const q = (r: number, d: number) => f1(540 + r * Math.cos(a + d)) + " " + f1(-556 + r * Math.sin(a + d)); return "M" + q(362, -w) + "Q" + q(400, -w) + " " + q(425, 0) + "Q" + q(400, w) + " " + q(362, w); }).join("")} fill={p.metal[1]} opacity={0.5} />
          <path d="M100 -556H980V-372H100Z" fill="url(#sg-floor)" />
          {side}
          <g transform="translate(1080 0) scale(-1 1)">{side}</g>
        </g>
        <clipPath id="sg-in"><path d={OPENING} /></clipPath>
        {/* the arch */}
        <path fillRule="evenodd" d={"M22 -372V-1196H1058V-372Z" + OPENING} fill="url(#sg-frame)" />
        <path d={OPENING} fill="none" stroke="url(#sg-metal)" strokeWidth={30} />
        <path d={cusp(540, -372, 856, 818)} fill="none" stroke={p.metal[1]} strokeWidth={3} opacity={0.8} />
        {[[218, -1120, 40], [330, -1146, 26], [168, -1040, 0], [862, -1120, 40], [750, -1146, 26]].map(([x, y, r], i) => (r ? <Shisha key={i} x={x} y={y} r={r} p={p} k={i} /> : null))}
        {pillar}
        <g transform="translate(1080 0) scale(-1 1)">{pillar}</g>
        <path d="M6 -1214H1074V-1180H1058V-1168H22V-1180H6Z" fill="url(#sg-metal)" />
        {/* the floor comes out in front of the arch */}
        <path d="M22 -440H1058L1130 -372H-50Z" fill="url(#sg-floor)" />
        <path d="M100 -556H980L1130 -372H-50Z" fill="url(#sg-floor)" />
        <path d={[-3, -2, -1, 0, 1, 2, 3].map((i) => "M" + (540 + i * 122) + " -556L" + (540 + i * 170) + " -372").join("") + "M58 -506H1022M10 -446H1070"} stroke={p.beams[2]} strokeWidth={2.5} opacity={0.17} />
        <ellipse cx={540} cy={-470} rx={430} ry={62} fill={p.wall[0]} opacity={0.35} />
        {/* the front of the stage */}
        <path d="M-60 -372H1140V-120H-60Z" fill="url(#sg-face)" />
        <path d="M-60 -376H1140V-352H-60Z" fill="url(#sg-metal)" />
        <path d={Array.from({ length: 13 }, (_, i) => cusp(i * 90, -190, 74, 140)).join("")} fill={p.frame[2]} stroke={p.metal[1]} strokeWidth={3.5} />
        {Array.from({ length: 13 }, (_, i) => <Shisha key={i} x={i * 90} y={-252} r={17} p={p} k={i} />)}
        <Marigolds pts={Array.from({ length: 6 }, (_, i) => swag([i * 180, -352], [(i + 1) * 180, -352], 26)).flat()} r={11} p={p} />
        <Marigolds pts={[0, 1, 2, 3].flatMap((i) => swag([22 + i * 259, -1172], [281 + i * 259, -1172], i % 3 ? 26 : 44))} r={13} p={p} />
        <Marigolds pts={[22, 281, 799, 1058].flatMap((x, i) => Array.from({ length: i % 3 ? 5 : 15 }, (_, k): P2 => [x, -1168 + k * 21]))} r={12} p={p} />
        <Instruments p={p} />
      </g>
    </svg>
  );
});

/** Dholak and tabla on the left, harmonium on the right, on two low platforms in front of the stage. */
function Instruments({ p }: { p: Paint }) {
  const drum = "#B4541E", drum2 = "#7E3410", skin = "#FFF0D6";
  const box = (x: number, w: number) => (
    <g>
      <path d={"M" + x + " -226H" + (x + w) + "L" + (x + w + 16) + " -200H" + (x - 16) + "Z"} fill={p.curtain[2]} />
      <path d={"M" + (x - 16) + " -200H" + (x + w + 16) + "V-80H" + (x - 16) + "Z"} fill={p.curtain[0]} />
      <path d={"M" + (x - 16) + " -200H" + (x + w + 16) + "V-188H" + (x - 16) + "Z"} fill="url(#sg-metal)" />
    </g>
  );
  return (
    <g>
      {box(-10, 350)}
      <g transform="translate(92 -292) rotate(-9)">
        <path d="M-72 -36Q0 -74 72 -36L72 36Q0 74 -72 36Z" fill={drum} />
        <path d="M-72 8Q0 26 72 8L72 36Q0 74 -72 36Z" fill={drum2} />
        <path d="M-66 -38L-34 54L0 -56L34 54L66 -38M-66 38L-34 -54L0 56L34 -54L66 38" fill="none" stroke={p.metal[2]} strokeWidth={3.5} />
        <path d="M-11 -56H11V56H-11Z" fill={p.curtain[1]} />
        <ellipse cx={-72} rx={13} ry={38} fill={skin} stroke={p.metal[1]} strokeWidth={6} />
        <ellipse cx={-73} rx={5} ry={14} fill="#3A2018" />
        <ellipse cx={72} rx={13} ry={38} fill={drum2} stroke={p.metal[1]} strokeWidth={6} />
      </g>
      {[[214, 40, "#D9DCE8", "#8A90AE"], [296, 32, drum, drum2]].map(([x, r, a, b], i) => (
        <g key={i} transform={"translate(" + x + " -226)"}>
          <path d={"M" + -(r as number) + " -62C" + -(r as number) * 1.35 + " -20 -20 0 0 0C20 0 " + (r as number) * 1.35 + " -20 " + r + " -62Z"} fill={a as string} />
          <path d={"M4 0C22 0 " + (r as number) * 1.35 + " -20 " + r + " -62H14Z"} fill={b as string} opacity={0.8} />
          <path d={"M" + -(r as number) * 0.95 + " -44L-12 -4L0 -50L12 -4L" + (r as number) * 0.95 + " -44"} fill="none" stroke={p.metal[2]} strokeWidth={3} />
          <ellipse cy={-62} rx={r as number} ry={14} fill={skin} stroke={p.metal[1]} strokeWidth={5} />
          <ellipse cy={-62} rx={(r as number) * 0.4} ry={5.5} fill="#2A1512" />
        </g>
      ))}
      {box(742, 340)}
      <g transform="translate(800 -226)">
        <path d="M14 -128L214 -146V-70H14Z" fill={drum2} />
        <path d="M22 -120L206 -136M22 -106L206 -120M22 -92L206 -104" stroke="#F0B27A" strokeWidth={5} />
        <path d="M0 -76H232V0H0Z" fill={drum} />
        <path d="M0 -76H232V-62H0Z" fill="#D9742F" />
        <path d="M12 -58H220V-28H12Z" fill="#FFF7E6" />
        <path d={Array.from({ length: 15 }, (_, i) => "M" + f1(12 + (i + 1) * 13) + " -58V-28").join("")} stroke="#8A6A50" strokeWidth={2} />
        <path d={[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => "M" + (20 + i * 13) + " -58h9v18h-9z").join("")} fill="#241018" />
        <path d="M12 -16H220" stroke={p.metal[1]} strokeWidth={4} />
        <path d={[40, 80, 120, 160, 200].map((x) => "M" + (x - 7) + " -10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0").join("")} fill={p.metal[2]} />
      </g>
    </g>
  );
}

const SIGNS: Record<string, P2[]> = {};
/** The marquee sign's board. The words on it belong to the scenes. */
const Board = React.memo(function Board({ id, W, H, v }: { id: string; W: number; H: number; v: boolean }) {
  const p = PAINT[id], b = signBox(v, H), m = b.x + b.w / 2, foot = H - 130;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs><linearGradient id="sg-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.board[0]} /><stop offset="1" stopColor={p.board[1]} /></linearGradient></defs>
      <Defs p={p} />
      {(v ? [] : [b.x + 150, b.x + b.w - 150]).map((x) => (
        <g key={x}>
          <path d={"M" + (x - 15) + " " + (b.y + b.h - 20) + "H" + (x + 15) + "V" + foot + "H" + (x - 15) + "Z"} fill="url(#sg-metal)" />
          <path d={"M" + (x - 60) + " " + foot + "Q" + x + " " + (foot - 46) + " " + (x + 60) + " " + foot + "Z"} fill="url(#sg-metal)" />
        </g>
      ))}
      <path d={boardPath({ ...b, x: b.x + 6, y: b.y + 16 })} fill="#000" opacity={0.22} />
      <path d={boardPath(b)} fill="url(#sg-metal)" />
      <path d={boardPath(b, 6)} fill={p.curtain[0]} />
      <path d={boardPath(b, 42)} fill="url(#sg-metal)" />
      <path d={boardPath(b, 47)} fill="url(#sg-board)" />
      <path d={boardPath(b, 60)} fill="none" stroke={p.metal[1]} strokeWidth={2} opacity={0.5} />
      <g transform={"translate(" + m + " " + (b.y + 12) + ")"}>
        <path d={[-60, -36, -12, 12, 36, 60].map((a) => "M0 0L" + f1(66 * Math.sin(((a - 9) * Math.PI) / 180)) + " " + f1(-66 * Math.cos(((a - 9) * Math.PI) / 180)) + "Q" + f1(96 * Math.sin((a * Math.PI) / 180)) + " " + f1(-96 * Math.cos((a * Math.PI) / 180)) + " " + f1(66 * Math.sin(((a + 9) * Math.PI) / 180)) + " " + f1(-66 * Math.cos(((a + 9) * Math.PI) / 180)) + "Z").join("")} fill="url(#sg-metal)" />
        <Shisha x={0} y={0} r={46} p={p} k={1} />
      </g>
    </svg>
  );
});

/** Everything on the stage that is made of light: the bulbs, the equaliser, the mirror ball and its spots. */
function Lights({ T, p, W, H, v }: { T: number; p: Paint; W: number; H: number; v: boolean }) {
  const b = signBox(v, H);
  const ring = (SIGNS[v + "" + H] ??= along(boardPath(b, 24).replace("Z", "L" + (b.x + 58) + " " + (b.y + b.h - 24)), 40));
  const on = tw(T, 1500, 1800, E.inOutCubic), beat = beatPulse(T, 2);
  const R = 58, spin = T / 2600;
  const tiles = ["", "", ""];
  for (let j = 0; j < 7; j++) {
    const y0 = -R + (j * 2 * R) / 7, y1 = y0 + (2 * R) / 7 - 2, c0 = Math.sqrt(Math.max(0, R * R - y0 * y0)), c1 = Math.sqrt(Math.max(0, R * R - y1 * y1));
    for (let i = 0; i < 11; i++) {
      const a0 = -Math.PI / 2 + (((i / 11) * Math.PI + spin) % Math.PI), a1 = Math.min(Math.PI / 2, a0 + Math.PI / 11 - 0.04);
      const k = Math.floor(rnd(i, j, 8) * 3 + T / BEAT / 2 + i) % 3;
      tiles[k] += "M" + r1(c0 * Math.sin(a0)) + " " + r1(y0) + "L" + r1(c0 * Math.sin(a1)) + " " + r1(y0) + "L" + r1(c1 * Math.sin(a1)) + " " + r1(y1) + "L" + r1(c1 * Math.sin(a0)) + " " + r1(y1) + "Z";
    }
  }
  const spots = [0, 1].map((k) =>
    Array.from({ length: 11 }, (_, i) => {
      const u = (rnd(i, 1, 30 + k) + T / 26000 + (k ? 0.04 : 0)) % 1, q = rnd(i, 2, 30 + k), r = 9 + rnd(i, 3, 30 + k) * 15;
      const x = -80 + u * (W + 160), y = H * (0.03 + q * 0.94), sx = r * (1 + 0.8 * Math.abs(u - 0.5));
      return "M" + r1(x - sx) + " " + r1(y) + "a" + r1(sx) + " " + r1(r) + " 0 1 0 " + r1(2 * sx) + " 0a" + r1(sx) + " " + r1(r) + " 0 1 0 " + r1(-2 * sx) + " 0";
    }).join(""),
  );
  const bars = Array.from({ length: 23 }, (_, i) => {
    const h = 14 + 120 * Math.pow(beatPulse(T - (i % 4) * 60, 1.4), 1) * (0.35 + 0.65 * rnd(i, Math.floor(T / BEAT - (i % 4) * 0.12), 3)) * on;
    return "M" + (195 + i * 30.2).toFixed(0) + " -556h20v" + r1(-h) + "h-20z";
  }).join("");
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {p.beams.map((c, i) => <linearGradient key={i} id={"sg-dn" + i} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0.6} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>)}
      </defs>
      <g transform={stageAt(v, H)}>
        <path d={bars} fill={p.beams[2]} opacity={p.day ? 0.75 : 0.5} />
        <path d={bars} fill={p.beams[2]} opacity={0.16} transform="translate(0 -1112) scale(1 -1)" />
        {[[230, -1090, -1], [850, -1090, 1], [400, -1120, 0], [680, -1120, 0]].map(([x, y, s], i) => (
          <path key={i} transform={"translate(" + x + " " + y + ") rotate(" + r1(s * 14 + Math.sin((T / BEAT) * (Math.PI / 4) + i * 1.5) * 15) + ")"} d="M-7 0L-92 640Q0 676 92 640L7 0Z" fill={"url(#sg-dn" + ((i + 1) % 3) + ")"} opacity={on * (0.45 + 0.2 * beat)} />
        ))}
        <path d="M540 -1156V-1108" stroke={p.metal[1]} strokeWidth={5} />
        <g transform="translate(540 -1052)">
          <circle r={R * 1.75} fill={p.halo} opacity={0.1 + 0.08 * beat} />
          <circle r={R + 2} fill="#6E7FB0" />
          <path d={tiles[0]} fill="#8FA3D6" />
          <path d={tiles[1]} fill="#D5E1FA" />
          <path d={tiles[2]} fill="#FFFFFF" />
          <path d={"M-46 36A" + R + " " + R + " 0 0 0 52 26A70 70 0 0 1 -46 36Z"} fill="#26305E" opacity={0.35} />
          <path transform={"translate(-22 -24) scale(" + (0.6 + 0.6 * beat).toFixed(2) + ")"} d="M0 -34Q3 -3 34 0Q3 3 0 34Q-3 3 -34 0Q-3 -3 0 -34Z" fill="#fff" />
        </g>
        <Chase pts={ARCH_BULBS} t={T} p={p} r={8} n={Math.round(on * ARCH_BULBS.length)} />
      </g>
      <path d={dots(ring, 10)} fill={p.off} />
      <Chase pts={ring} t={T} p={p} r={9.5} n={Math.round(tw(T, 2700, 1500, E.inOutQuad) * ring.length)} />
      <path d={spots[0]} fill={p.beams[1]} opacity={on * 0.15} />
      <path d={spots[1]} fill={p.beams[2]} opacity={on * 0.17} />
    </svg>
  );
}

/** The people in front of us, dark against the stage: raised hands, phones held up. */
const Person = React.memo(function Person({ k, id }: { k: number; id: string }) {
  const p = PAINT[id], kind = k % 5, s = k % 2 ? 1 : -1;
  const palm = (d: number, h: number) => "M" + (d * 70 - 17) + " " + (-246 - h) + "C" + (d * 70 - 24) + " " + (-276 - h) + " " + (d * 70 - 19) + " " + (-300 - h) + " " + (d * 70 - 11) + " " + (-306 - h) + "C" + (d * 70 - 4) + " " + (-318 - h) + " " + (d * 70 + 6) + " " + (-316 - h) + " " + (d * 70 + 10) + " " + (-304 - h) + "C" + (d * 70 + 20) + " " + (-296 - h) + " " + (d * 70 + 22) + " " + (-272 - h) + " " + (d * 70 + 16) + " " + (-246 - h) + "Z";
  return (
    <g transform={"scale(" + s + " 1)"}>
      {kind === 1 || kind === 3 ? (
        <g transform="translate(70 -318) rotate(5)">
          <rect x={-39} y={-66} width={78} height={132} rx={13} fill={p.crowd} />
          <rect x={-32} y={-57} width={64} height={114} rx={5} fill={p.wall[1]} />
          <path d="M-32 57V20H32V57Z" fill={p.floor[0]} />
          <path d={cusp(0, 24, 46, 62)} fill={p.beams[2]} />
          <path d="M-14 24q4 -20 8 0ZM4 24q5 -26 10 0Z" fill={p.stamp} />
          <circle cx={0} cy={47} r={5} fill="#fff" />
        </g>
      ) : null}
      <path d={limb([[52, -58], [92, -142], [70, kind === 4 ? -196 : -254]], [24, 18, 14])} fill={p.crowd} />
      {kind === 0 || kind === 4 ? <path d={limb([[-52, -58], [-92, -142], [-70, kind === 4 ? -266 : -222]], [24, 18, 14])} fill={p.crowd} /> : null}
      <path d={palm(1, kind === 1 || kind === 3 ? -8 : kind === 4 ? -60 : 10)} fill={p.crowd} />
      {kind === 0 || kind === 4 ? <path d={palm(-1, kind === 4 ? 14 : -34)} fill={p.crowd} /> : null}
      <path d={"M-96 90C-98 -46 -72 -78 -24 -90L-22 -122H22L24 -90C72 -78 98 -46 96 90Z"} fill={p.crowd} />
      <ellipse cy={-152} rx={40} ry={46} fill={p.crowd} />
      {kind === 0 || kind === 3 ? <circle cx={0} cy={-186} r={26} fill={p.crowd} /> : null}
      {kind === 0 || kind === 3 ? <path d="M-25 -186A25 25 0 0 1 25 -186" fill="none" stroke={p.rim} strokeWidth={8} strokeDasharray="0.1 10" strokeLinecap="round" opacity={0.75} /> : null}
      {kind === 1 || kind === 4 ? <path d="M-48 -150C-52 -196 -26 -214 2 -214C34 -214 54 -192 48 -150ZM10 -206C8 -236 24 -258 46 -262C52 -240 44 -216 30 -200Z" fill={p.crowd} /> : null}
      <path d={kind === 1 || kind === 4 ? "M-49 -160C-48 -198 -24 -213 2 -213C20 -213 34 -207 42 -194" : "M-90 0C-88 -52 -66 -76 -32 -86"} fill="none" stroke={p.rim} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
      <path d={"M" + 88 + " -110C92 -150 80 -190 72 -214"} fill="none" stroke={p.rim} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      {kind === 2 ? <path d="M52 -232L88 -236M53 -220L88 -224" stroke={p.metal[1]} strokeWidth={5} strokeLinecap="round" /> : null}
    </g>
  );
});
function Crowd({ T, id, W, H, v, wild }: { T: number; id: string; W: number; H: number; v: boolean; wild: number }) {
  const n = v ? 8 : 14, gap = W / (n - 1);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const back = i % 2, late = rnd(i, 3, 6) * 0.16;
        const b = T / BEAT - late, up = Math.abs(Math.sin(Math.PI * b)) * (back ? 14 : 18) * (0.6 + rnd(i, 5, 6) * 0.8) * (1 + wild * 2.6);
        const s = (v ? 0.94 : 0.72) * (back ? 0.86 : 1);
        const x = i * gap + (rnd(i, 1, 6) - 0.5) * gap * 0.3;
        return (
          <g key={i} transform={"translate(" + f1(x) + " " + f1(H + (v ? 62 : 40) - (back ? (v ? 40 : 26) : 0) - up) + ") rotate(" + f1(Math.sin((Math.PI * b) / 2 + i) * 3) + ") scale(" + s.toFixed(2) + ")"}>
            <Person k={(i * 3 + 1) % 10} id={id} />
          </g>
        );
      })}
    </svg>
  );
}

function Place({ T, total, theme, W, H, vertical }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const p = paintOf(theme), id = PAINT[theme.id] ? theme.id : "aadhi";
  const k = camera(T), wild = tw(T, total - 5600, 700, E.outCubic);
  const org = vertical ? "50% " + (H - 800) + "px" : "1438px 60%";
  const layer = { position: "absolute" as const, inset: 0, transformOrigin: org, transform: "scale(" + k.toFixed(4) + ")" };
  return (
    <>
      <div style={{ ...layer, transform: "scale(" + (1 + (k - 1) * 0.4 + 0.05 * clamp(T / total)).toFixed(4) + ")" }}>
        <Far id={id} W={W} H={H} v={vertical} />
      </div>
      <Air T={T} p={p} W={W} H={H} v={vertical} />
      <div style={layer}>
        <Stage id={id} W={W} H={H} v={vertical} />
        <Board id={id} W={W} H={H} v={vertical} />
        <Lights T={T} p={p} W={W} H={H} v={vertical} />
      </div>
      <Crowd T={T} id={id} W={W} H={H} v={vertical} wild={wild} />
    </>
  );
}

/* ---------- what happens on it ---------- */

const BALANCE = { textWrap: "balance" } as React.CSSProperties; // no single word left on the last line
/** The words' area: inside the marquee sign. */
function Sign({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) {
  const b = signBox(v, H);
  return (
    <div style={{ position: "absolute", left: b.x + 72, width: b.w - 144, top: b.y + 84, height: b.h - 158, display: "grid", gridTemplateColumns: "100%", alignContent: "center", justifyItems: "center", textAlign: "center", gap, ...BALANCE }}>
      {children}
    </div>
  );
}
/** The biggest size at which a text fits a box, wrapped word by word. */
const fit = (text: unknown, w: number, h: number, max: number, lh = 1.24) => {
  for (let size = max; size > 40; size -= 2) {
    let rows = 1, x = 0, ok = true;
    for (const word of String(text ?? "").split(/\s+/)) {
      const l = word.length * size * 0.62;
      if (l > w) ok = false;
      if (x && x + l > w) rows++, (x = 0);
      x += l + size * 0.3;
    }
    if (ok && rows * size * lh <= h) return size;
  }
  return 40;
};

/** The title in bulbs: the letters are there, unlit, and light up from left to right, a column of bulbs at a time. */
function BulbTitle({ t, start, text, w, max, theme }: { t: number; start: number; text: string; w: number; max: number; theme: Theme }) {
  const p = paintOf(theme), words = text.split(/\s+/).filter(Boolean);
  // One or two lines, whichever split gives the bigger letters.
  let rows = [text];
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(...two.map((x) => x.length)) < Math.max(...rows.map((x) => x.length))) rows = two;
  }
  const size = nameSize(rows, max, w), lh = size * 1.14, h = rows.length * lh, pitch = 13;
  const flash = t > start + 1700 ? 1 : 0.94; // the tubes warm up
  const row = (cls: React.SVGProps<SVGTextElement>, i: number) => (
    <text key={i} x={w / 2} y={(i + 0.8) * lh} textAnchor="middle" fontFamily={theme.fontDisplay} fontSize={size} {...cls}>{rows[i]}</text>
  );
  const lit = (cls: React.SVGProps<SVGTextElement>, k: string) => rows.map((_, i) => <g key={k + i} clipPath={"url(#sg-lit" + i + ")"}>{row(cls, i)}</g>);
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <pattern id="sg-dots" width={pitch} height={pitch} patternUnits="userSpaceOnUse"><circle cx={pitch / 2} cy={pitch / 2} r={4.1} fill={p.bulb} /></pattern>
        <pattern id="sg-dim" width={pitch} height={pitch} patternUnits="userSpaceOnUse"><circle cx={pitch / 2} cy={pitch / 2} r={3.6} fill={p.metal[1]} fillOpacity={0.35} /></pattern>
        {rows.map((_, i) => {
          const k = Math.round((tw(t, start + i * 750, 800, E.inOutQuad) * (w + 80)) / pitch) * pitch;
          return <clipPath key={i} id={"sg-lit" + i}><rect x={-40} y={i * lh - lh} width={k} height={lh * 3} /></clipPath>;
        })}
      </defs>
      {rows.map((_, i) => row({ fill: p.off, fillOpacity: 0.55, stroke: p.metal[1], strokeWidth: 3, strokeOpacity: 0.55 }, i))}
      {rows.map((_, i) => row({ fill: "url(#sg-dim)" }, i))}
      <g opacity={flash}>
        {[56, 40, 26, 14].map((width, i) => lit({ fill: "none", stroke: p.halo, strokeWidth: width, strokeLinejoin: "round", opacity: 0.06 + i * 0.022 + 0.05 * beatPulse(t) }, "g" + i))}
        {lit({ fill: theme.accent, stroke: p.metal[0], strokeWidth: 2 }, "c")}
        {lit({ fill: "url(#sg-dots)", opacity: (0.72 + 0.28 * beatPulse(t)) * (p.day ? 0.6 : 1) }, "d")}
      </g>
    </svg>
  );
}

/** The house curtain, right in front of us: footlights, a wandering spotlight, then it parts. */
const HalfCurtain = React.memo(function HalfCurtain({ id, w, H, flip }: { id: string; w: number; H: number; flip: boolean }) {
  const p = PAINT[id];
  return (
    <svg width={w} height={H} viewBox={"0 0 " + w + " " + H} style={{ position: "absolute", inset: 0, transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <linearGradient id="sg-house" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="118" y2="0" spreadMethod="repeat">
          <stop offset="0" stopColor={p.curtain[0]} /><stop offset="0.3" stopColor={p.curtain[1]} /><stop offset="0.48" stopColor={p.curtain[2]} /><stop offset="0.62" stopColor={p.curtain[1]} /><stop offset="0.86" stopColor={p.curtain[0]} /><stop offset="1" stopColor={p.curtain[0]} />
        </linearGradient>
        <linearGradient id="sg-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.5} /><stop offset="0.35" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></linearGradient>
      </defs>
      <Defs p={p} />
      <rect width={w} height={H} fill="url(#sg-house)" />
      <rect width={w} height={H} fill="url(#sg-fall)" />
      <rect y={H - 250} width={w} height={64} fill="url(#sg-metal)" />
      <path d={Array.from({ length: Math.ceil(w / 60) }, (_, i) => "M" + (i * 60 + 30) + " " + (H - 242) + "l22 24l-22 24l-22 -24z").join("")} fill={p.curtain[0]} opacity={0.75} />
      <path d={"M0 " + (H - 176) + "H" + w + "V" + (H - 90) + "H0Z"} fill={p.metal[1]} />
      <path d={Array.from({ length: Math.ceil(w / 14) }, (_, i) => "M" + (i * 14 + 7) + " " + (H - 170) + "V" + (H - 88 + (i % 2) * 7)).join("")} stroke={p.metal[0]} strokeWidth={4} />
      <rect x={w - 34} width={16} height={H - 250} fill="url(#sg-metal)" />
    </svg>
  );
});
const Pelmet = React.memo(function Pelmet({ id, W }: { id: string; W: number }) {
  const p = PAINT[id], n = W > 1500 ? 5 : 3, w = W / n;
  return (
    <svg width={W} height={430} viewBox={"0 0 " + W + " 430"} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <Defs p={p} />
      {Array.from({ length: n }, (_, i) => {
        const x = i * w;
        const rib = (k: number) => "M" + x + " " + 60 * k + "Q" + (x + w / 2) + " " + 460 * k + " " + (x + w) + " " + 60 * k;
        return (
          <g key={i}>
            <path d={"M" + x + " -40H" + (x + w) + "V70Q" + (x + w / 2) + " 480 " + x + " 70Z"} fill={p.curtain[1]} />
            {[0.3, 0.52, 0.76].map((k) => <path key={k} d={rib(k) + "Q" + (x + w / 2) + " " + (460 * k + 66) + " " + x + " " + 60 * k + "Z"} fill={p.curtain[0]} opacity={0.75} />)}
            {[0.24, 0.46, 0.7].map((k) => <path key={k} d={rib(k)} fill="none" stroke={p.curtain[2]} strokeWidth={9} opacity={0.6} />)}
            <path d={"M" + x + " 70Q" + (x + w / 2) + " 480 " + (x + w) + " 70"} fill="none" stroke={p.metal[1]} strokeWidth={40} strokeDasharray="5 3" />
            <path d={"M" + x + " 54Q" + (x + w / 2) + " 460 " + (x + w) + " 54"} fill="none" stroke={p.metal[2]} strokeWidth={9} />
          </g>
        );
      })}
      {Array.from({ length: n + 1 }, (_, i) => <Tassel key={i} x={i * w} y={150} s={2.7} p={p} />)}
      <rect x={-10} y={-40} width={W + 20} height={76} fill="url(#sg-metal)" />
    </svg>
  );
});
function House({ t, W, H, v, theme }: { t: number; W: number; H: number; v: boolean; theme: Theme }) {
  const p = paintOf(theme), id = theme.id;
  const open = tw(t, 1750, 2100, E.inOutCubic);
  if (open >= 1) return null;
  const extra = 240, w = W / 2 + 26 + extra, sx = mix(open, 1, 0.12), lag = Math.sin(Math.PI * clamp((t - 1750) / 2100)) * 7, out = open * open * 60;
  const n = v ? 9 : 15, meet = tw(t, 250, 1250, E.inOutCubic);
  const spot = (s: number): P2 => [W / 2 + s * (1 - meet) * W * 0.4 * Math.cos(t / 420), H * 0.5 + (1 - meet) * H * 0.24 * Math.sin(t / 340 + s * 1.2)];
  const r = mix(tw(t, 1200, 700, E.outBack), W * (v ? 0.27 : 0.15), W * (v ? 0.4 : 0.23));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: 0, width: w, height: H, [i ? "right" : "left"]: -extra, transformOrigin: i ? "100% 0" : "0 0", transform: "translateX(" + f1((i ? 1 : -1) * out) + "px) skewX(" + f1((i ? -1 : 1) * lag) + "deg) scaleX(" + sx.toFixed(4) + ")" }}>
          <HalfCurtain id={id} w={w} H={H} flip={!!i} />
        </div>
      ))}
      <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sg-spot"><stop offset="0" stopColor="#FFE9C4" stopOpacity={0.6} /><stop offset="0.86" stopColor="#FFC99A" stopOpacity={0.36} /><stop offset="1" stopColor="#FFC99A" stopOpacity={0} /></radialGradient>
          <radialGradient id="sg-foot"><stop offset="0" stopColor={p.halo} stopOpacity={0.8} /><stop offset="1" stopColor={p.halo} stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="#05030F" opacity={0.42 * (1 - tw(t, 150, 1300, E.outCubic)) + 0.12 * (1 - open)} />
        <g opacity={1 - tw(t, 1700, 700, E.inOutQuad)}>
          {[-1, 1].map((s) => { const [x, y] = spot(s); return <ellipse key={s} cx={f1(x)} cy={f1(y)} rx={f1(r)} ry={f1(r * 1.12)} fill="url(#sg-spot)" opacity={tw(t, 60, 500, E.outCubic) * 0.8} />; })}
        </g>
        <g transform={"translate(0 " + f1(open * 260) + ")"}>
          <rect y={H - 74} width={W} height={80} fill={p.frame[2]} />
          <rect y={H - 78} width={W} height={12} fill={p.metal[1]} />
          {Array.from({ length: n }, (_, i) => {
            const on = tw(t, 100 + i * (1100 / n), 260, E.outQuad), x = ((i + 0.5) * W) / n;
            return (
              <g key={i} transform={"translate(" + f1(x) + " " + (H - 74) + ")"}>
                <ellipse rx={210} ry={560} fill="url(#sg-foot)" opacity={on * (1 - open)} />
                <path d="M-40 6Q-40 -44 0 -48Q40 -44 40 6Z" fill={p.metal[1]} />
                <path d="M-28 6Q-28 -32 0 -35Q28 -32 28 6Z" fill={on > 0.5 ? p.bulb : p.off} />
              </g>
            );
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: "translateY(" + f1(-tw(t, 2050, 1700, E.inOutCubic) * 640) + "px)" }}>
        <Pelmet id={id} W={W} />
      </div>
    </div>
  );
}

/* Who is on stage: [figure, clothes, place, facing, size]. */
type Cast = { k: "her" | "him"; w: string; x: number; s?: number; m?: 1 | -1; set?: Pose[]; bun?: boolean; mic?: boolean; beard?: boolean; cool?: boolean; off?: number };
const FAMILY: Cast[] = [
  { k: "him", w: "teal", x: 152, beard: true },
  { k: "her", w: "bride", x: 408 },
  { k: "him", w: "groom", x: 672, m: -1 },
  { k: "her", w: "leaf", x: 922, m: -1 },
];
const FRIENDS: Cast[] = [
  { k: "her", w: "amber", x: 158, off: 4 },
  { k: "him", w: "groom", x: 412, off: 4 },
  { k: "her", w: "bride", x: 668, m: -1, off: 4 },
  { k: "him", w: "uncle", x: 926, m: -1, cool: true, off: 4 },
];
/** The line-up's acts, in turn. */
const ACTS: Cast[][] = [
  [{ k: "her", w: "amber", x: 218 }, { k: "her", w: "bride", x: 540, s: 1.04 }, { k: "her", w: "leaf", x: 862, m: -1 }],
  [{ k: "him", w: "uncle", x: 540, s: 1.1, cool: true }],
  [{ k: "her", w: "plum", x: 352, set: SING, mic: true, bun: true }, { k: "her", w: "rani", x: 728, m: -1, set: SING, mic: true, bun: true }],
  [{ k: "him", w: "teal", x: 218, beard: true }, { k: "him", w: "groom", x: 540, s: 1.04 }, { k: "him", w: "uncle", x: 862, m: -1, cool: true }],
  FAMILY,
];
const FEET = -446;
/** `come`: 0 in the wings, 1 in place; `go`: 1 gone again. */
function Troupe({ n = 0, cast, t, v, H, W, start = 0, jump = 0, go = 0 }: { n?: number; cast: Cast[]; t: number; v: boolean; H: number; W: number; start?: number; jump?: number; go?: number }) {
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="sg-gloss"><path d="M-50 -372H1130V-444H-50Z" /></clipPath></defs>
      <g transform={stageAt(v, H)}>
        <g id={"sg-line" + n}>
          {cast.map((c, i) => {
            const side = c.x < 540 || (c.x === 540 && i % 2 === 0) ? -1 : 1;
            const order = side < 0 ? c.x : 1080 - c.x; // the ones nearest the middle come on first
            const come = tw(t, start + Math.max(0, 460 - order) * 1.1, 1300, E.outCubic);
            const x = c.x + side * ((1 - come) * 760 + go * 820);
            const s = 0.94 * (c.s ?? 1), b = t / BEAT + (c.off ?? 0);
            const hop = (1 - come) * 30 * Math.abs(Math.sin(Math.PI * b)) + jump * Math.pow(Math.abs(Math.sin(Math.PI * (b + (i % 2) * 0.06))), 0.8);
            if (Math.abs(x - 540) > 900) return null;
            return (
              <g key={c.w} transform={"translate(" + f1(x) + " " + FEET + ") scale(" + f1(s * (c.m ?? 1) * 100) + "e-2 " + s.toFixed(3) + ")"}>
                <ellipse cy={2} rx={f1(118 - hop * 0.5)} ry={11} fill="#000" opacity={0.28} />
                {c.k === "her" ? <Her b={b} wear={c.w} set={c.set} bun={c.bun} mic={c.mic} jump={hop} /> : <Him b={b} wear={c.w} beard={c.beard} cool={c.cool} jump={hop} />}
              </g>
            );
          })}
        </g>
        <g clipPath="url(#sg-gloss)"><use href={"#sg-line" + n} transform={"translate(0 " + 2 * FEET + ") scale(1 -1)"} opacity={0.26} /></g>
      </g>
    </svg>
  );
}

/** Two confetti cannons at the sides of the stage, then paper drifting down. */
function Paper({ t, W, H, v, colors }: { t: number; W: number; H: number; v: boolean; colors: string[] }) {
  const parts = colors.map(() => "");
  for (let i = 0; i < 90; i++) {
    const wave = i % 3 === 2 ? 2000 : 0, s = (t - 250 - wave - rnd(i, 1, 9) * 260) / 1000;
    if (s <= 0) continue;
    const left = i % 2 === 0, x0 = v ? (left ? -10 : W + 10) : left ? 960 : W + 10, y0 = H - (v ? 560 : 420);
    const vx = (left ? 1 : -1) * (120 + rnd(i, 2, 9) * (v ? 760 : 620)), vy = (0.62 + rnd(i, 3, 9) * 0.75) * (v ? 1.35 : 0.9) * H;
    const drag = 1 - Math.exp(-1.7 * s); // the paper is slowed by the air, then only sinks
    const x = x0 + (vx * drag) / 1.25 + Math.sin(s * 2.4 + i) * 26 * drag, y = y0 - (vy * drag) / 1.7 + 95 * s * (0.7 + rnd(i, 4, 9) * 0.9);
    if (y > H + 20) continue;
    const a = s * (1 + rnd(i, 5, 9) * 3) + i, f = Math.cos(s * (4 + rnd(i, 6, 9) * 5) + i), w = 10 + rnd(i, 7, 9) * 7, h = 6 + rnd(i, 8, 9) * 4;
    const c = Math.cos(a), q = Math.sin(a), P = (px: number, py: number) => r1(x + px * f * c - py * q) + " " + r1(y + px * f * q + py * c);
    parts[i % colors.length] += "M" + P(-w, -h) + "L" + P(w, -h) + "L" + P(w, h) + "L" + P(-w, h) + "Z";
  }
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      {parts.map((d, i) => <path key={i} d={d} fill={colors[i]} />)}
    </svg>
  );
}

const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; return (i ? "L" : "M") + f1(x + q * Math.cos(a)) + " " + f1(y + q * Math.sin(a)); }).join("") + "Z";

/** The date is a ticket for everybody. It slides in, the punch comes for it, and it has a star in its corner. */
function Ticket({ t, theme, v, title, date, time }: { t: number; theme: Theme; v: boolean; title: string; date?: string; time?: string }) {
  const p = paintOf(theme), w = v ? 830 : 700, h = v ? 1090 : 930, tear = h - (v ? 232 : 200), hole: P2 = [w - 96, tear + (v ? 116 : 100)];
  const bar = v ? 11.4 : 8.6, bite = 3000, done = t >= bite + 130;
  const near = tw(t, bite - 800, 700, E.outCubic) * (1 - tw(t, bite + 420, 700, E.inOutCubic));
  const jaw = 15 * (1 - Math.min(tw(t, bite, 130, E.inQuad), 1 - tw(t, bite + 210, 240, E.outCubic)));
  const nudge = done ? Math.sin((t - bite - 130) / 55) * 9 * Math.exp(-(t - bite - 130) / 190) : 0;
  const come = tw(t, 150, 1200, E.outBack), sway = Math.sin(t / 1100) * 0.7;
  const d = dateParts(date), tm = prettyTime(time), chad = (t - bite - 130) / 1000;
  const nick = (y: number) => "V" + (y - 30) + "A30 30 0 0 0 " + w + " " + (y + 30);
  const edge = "M28 0H" + (w - 28) + "A28 28 0 0 0 " + w + " 28" + nick(tear) + "V" + (h - 28) + "A28 28 0 0 0 " + (w - 28) + " " + h + "H28A28 28 0 0 0 0 " + (h - 28) + "V" + (tear + 30) + "A30 30 0 0 0 0 " + (tear - 30) + "V28A28 28 0 0 0 28 0Z";
  const line = (size: number, st: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, fontSize: size, color: p.print, lineHeight: 1.25, ...rise(t, { start: st, dur: 800, dist: 18 }), ...extra });
  return (
    <div style={{ position: "relative", width: w, height: h, transform: "translateX(" + f1((1 - come) * 1300) + "px) rotate(" + f1((1 - come) * 24 - 2.2 + sway + nudge * 0.16) + "deg) translateY(" + f1(nudge) + "px)" }}>
      <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={edge} fill="#000" opacity={0.3} transform="translate(12 20)" />
        <path d={edge + (done ? star(hole[0], hole[1], 40) : "")} fillRule="evenodd" fill={p.paper} />
        <path d={"M44 44H" + (w - 44) + "V" + (v ? 268 : 236) + "H44Z"} fill={p.stamp} />
        <path d={"M56 56H" + (w - 56) + "V" + (v ? 256 : 224) + "H56Z"} fill="none" stroke="#FFE9B8" strokeWidth={3} />
        <path d={"M44 " + (v ? 284 : 252) + "H" + (w - 44) + "V" + (tear - 34) + "H44Z"} fill="none" stroke={p.stamp} strokeWidth={4} />
        <path d={dots(Array.from({ length: Math.floor((w - 90) / 24) }, (_, i): P2 => [58 + i * 24, tear]), 4)} fill={p.print} opacity={0.5} />
        {[90, w - 90].map((x) => <g key={x}><Defs p={p} /><Shisha x={x} y={v ? 330 : 298} r={28} p={p} k={1} /><Shisha x={x} y={tear - 80} r={28} p={p} k={0} /></g>)}
        <path d={Array.from({ length: 26 }, (_, i) => "M" + f1(62 + i * bar) + " " + (tear + 44) + "h" + (2 + Math.floor(rnd(i, 1, 2) * 3) * 2.4) + "V" + (h - 48) + "h-" + (2 + Math.floor(rnd(i, 1, 2) * 3) * 2.4) + "z").join("")} fill={p.print} />
        {done && chad < 1.6 ? <path d={star(0, 0, 38)} fill={p.paper} transform={"translate(" + f1(hole[0] - chad * 60) + " " + f1(hole[1] + 30 * chad + 900 * chad * chad) + ") rotate(" + f1(chad * 320) + ") scale(" + f1(Math.cos(chad * 9)) + " 1)"} /> : null}
      </svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 56, height: v ? 200 : 168, display: "grid", placeItems: "center", alignContent: "center", textAlign: "center", color: "#FFF6DF" }}>
        <div style={{ fontFamily: theme.fontBody, fontSize: nameSize([title], 42, w - 200), letterSpacing: "0.12em", textTransform: "uppercase", lineHeight: 1.2, whiteSpace: "nowrap" }}>{title}</div>
        <div style={{ fontFamily: theme.fontDisplay, fontSize: v ? 118 : 100, lineHeight: 1.12, whiteSpace: "nowrap" }}>ADMIT ALL</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: v ? 284 : 252, bottom: h - tear + 34, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={line(46, 900, { letterSpacing: "0.14em", textTransform: "uppercase" })}>{d.weekday}</div>
        <div style={line(v ? 250 : 210, 1050, { fontFamily: theme.fontDisplay, color: p.stamp, lineHeight: 1.08 })}>{d.day}</div>
        <div style={line(v ? 66 : 60, 1250, { fontFamily: theme.fontDisplay, lineHeight: 1.3 })}>{d.month} {d.year}</div>
        {tm ? <div style={line(52, 1450, { letterSpacing: "0.08em", marginTop: 4 })}>{tm}</div> : null}
      </div>
      <div style={{ position: "absolute", left: v ? 384 : 308, top: tear + 42, bottom: 46, display: "flex", flexDirection: "column", justifyContent: "center", color: p.print, fontFamily: theme.fontBody, fontSize: v ? 38 : 36, lineHeight: 1.3, whiteSpace: "nowrap" }}>
        <span>Row: front</span>
        <span>Seat: you won't</span>
        <span>need one</span>
      </div>
      <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={"translate(" + f1(hole[0] + (1 - near) * 620) + " " + f1(hole[1] + (1 - near) * 260 + nudge) + ") rotate(16)"} opacity={near > 0.01 ? 1 : 0}>
          {[1, -1].map((s) => (
            <g key={s} transform={"translate(150 0) rotate(" + f1(s * -jaw) + ") translate(-150 0)"}>
              <path d={s > 0 ? "M-52 16H96L150 -14L420 40Q452 52 438 78Q424 96 396 86L156 34L60 50H-52Z" : "M-52 -16H96L150 14L420 -40Q452 -52 438 -78Q424 -96 396 -86L156 -34L60 -50H-52Z"} fill={s > 0 ? "#8C95B4" : "#C6CDE2"} stroke="#4C5478" strokeWidth={4} strokeLinejoin="round" />
              {s < 0 ? <path d="M-40 -42H54L152 -26L400 -78" fill="none" stroke="#F3F6FF" strokeWidth={6} strokeLinecap="round" /> : null}
            </g>
          ))}
          <circle cx={150} r={17} fill="#E8ECF8" stroke="#4C5478" strokeWidth={4} />
        </g>
      </svg>
    </div>
  );
}

/** What sangeetManch draws; its fields, colours and sample text are in ../sangeet-manch.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical }) => <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme), room = S(820, 710); // the width of a line on the sign
    const couple = [data.brideName, data.groomName].map((n) => String(n ?? "").trim()).filter(Boolean);
    const acts = lines(data.lineup).slice(0, 5), beat = acts.length > 3 ? 2000 : 2500;
    const w = S(790, 700), h = S(1060, 900); // the photo's frame, and the bulbs round it
    const ring = along("M22 22L" + (w - 22) + " 22L" + (w - 22) + " " + (h - 22) + "L22 " + (h - 22) + "L22 40", 44);
    const small = (t: number, start: number, text: React.ReactNode, size = 46, style?: React.CSSProperties) => (
      <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: size, lineHeight: 1.3, ...rise(t, { start, dur: 800, dist: 18 }), ...style }}>{text}</div>
    );

    const scenes: Scene[] = [
      {
        id: "title",
        label: "Curtain up",
        duration: 6500,
        out: { kind: "fade", dur: 500 },
        render: ({ t, W, H }) => (
          <>
            <div style={{ position: "absolute", inset: 0, transformOrigin: v ? "50% " + (H - 800) + "px" : "1438px 60%", transform: "scale(" + camera(t).toFixed(4) + ")" }}>
              <Sign v={v} H={H} gap={S(20, 24)}>
                {data.hostLine ? <Kicker t={t} theme={theme} v={v} start={4300} size={S(36, 32)} upper={false} spacing="0.02em" color={theme.ink}>{data.hostLine}</Kicker> : null}
                <BulbTitle t={t} start={2900} text={String(data.title || "Sangeet")} w={room} max={S(156, 196)} theme={theme} />
              </Sign>
            </div>
            <House t={t} W={W} H={H} v={v} theme={theme} />
          </>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: 6500,
        in: { kind: "fade", dur: 300 },
        out: { kind: "fade", dur: 500 },
        render: ({ t, W, H }) => {
          const top = couple.length > 1 ? S(130, 168) : S(230, 220), least = nameSize(couple, top, room);
          return (
            <>
              <Troupe cast={FAMILY} t={t} v={v} W={W} H={H} />
              <Sign v={v} H={H} gap={S(0, 10)}>
                {couple.map((n, i) => (
                  <React.Fragment key={i}>
                    {i ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 24, color: theme.line, fontFamily: theme.fontDisplay, fontSize: 56, lineHeight: 0.86, ...fade(t, { start: 900, dur: 600 }) }}>
                        <span style={{ width: 96, height: 3, background: "currentColor" }} />
                        &amp;
                        <span style={{ width: 96, height: 3, background: "currentColor" }} />
                      </div>
                    ) : null}
                    <Headline t={t} theme={theme} v start={400 + i * 500} size={Math.min(nameSize([n], top, room), least * 1.6)} color={theme.accent} lineHeight={1.22} dur={900}>
                      {n}
                    </Headline>
                  </React.Fragment>
                ))}
                {data.inviteLine ? small(t, 1700, data.inviteLine, 46, { marginTop: 6 }) : null}
              </Sign>
            </>
          );
        },
      },
      ...(data.photo?.src
        ? [
            {
              id: "photo",
              label: "Your photo",
              duration: 5000,
              in: { kind: "fade" as const, dur: 400 },
              out: { kind: "fade" as const, dur: 500 },
              // A frame of lights comes down on two ropes and settles.
              render: ({ t, d, H }) => {
                const down = tw(t, 100, 1500, E.outBack), x = S(145, 145), y = S(H - 1540, 90);
                return (
                  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transformOrigin: "50% -900px", transform: "translateY(" + f1((1 - down) * -(h + y + 60)) + "px) rotate(" + (Math.sin(t / 700) * 1.6 * Math.exp(-t / 2600)).toFixed(3) + "deg)" }}>
                    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <Defs p={p} />
                      <path d={"M90 0V-1400M" + (w - 90) + " 0V-1400"} stroke={p.metal[1]} strokeWidth={9} />
                      <rect x={10} y={18} width={w} height={h} rx={30} fill="#000" opacity={0.28} />
                      <rect width={w} height={h} rx={30} fill="url(#sg-metal)" />
                      <rect x={7} y={7} width={w - 14} height={h - 14} rx={25} fill={p.curtain[0]} />
                    </svg>
                    <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ position: "absolute", inset: 44, borderRadius: 12, border: "5px solid " + p.metal[1] }} />
                    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <Chase pts={ring} t={t} p={p} r={9} />
                      {[[0, 0], [w, 0], [0, h], [w, h]].map(([a, b], i) => <Shisha key={i} x={a ? a - 24 : 24} y={b ? b - 24 : 24} r={50} p={p} k={i === 1 || i === 2 ? 0 : 1} />)}
                    </svg>
                  </div>
                );
              },
            } as Scene,
          ]
        : []),
      ...(acts.length
        ? [
            {
              id: "lineup",
              label: "The line-up",
              duration: acts.length * beat + 1000,
              in: { kind: "fade" as const, dur: 400 },
              out: { kind: "fade" as const, dur: 500 },
              render: ({ t, W, H }) => {
                const now = Math.min(acts.length - 1, Math.max(0, Math.floor((t - 250) / beat)));
                return (
                  <>
                    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
                      <defs><linearGradient id="sg-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6D0" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF6D0" stopOpacity={0.1} /></linearGradient></defs>
                      <g transform={stageAt(v, H)}>
                        <path d="M520 -1150H560L900 -446Q540 -386 180 -446Z" fill="url(#sg-cone)" />
                        <ellipse cx={540} cy={-444} rx={380} ry={42} fill="#FFF6D0" opacity={0.3 + 0.12 * beatPulse(t)} />
                      </g>
                    </svg>
                    {acts.map((line, i) => {
                      const at = 250 + i * beat, last = i === acts.length - 1;
                      if (t < at - 300 || (!last && t > at + beat + 300)) return null;
                      const go = last ? 0 : tw(t, at + beat - 350, 600, E.inQuad);
                      return <Troupe key={i} cast={ACTS[i % ACTS.length]} t={t} v={v} W={W} H={H} n={i} start={i ? at - (ACTS[i % ACTS.length].length === 1 ? 300 : 500) : 300} go={go} />;
                    })}
                    <Sign v={v} H={H} gap={S(14, 22)}>
                      {acts.map((line, i) => {
                        if (i !== now) return null;
                        const u = t - 250 - i * beat, [, head, rest] = /^([^:]{1,40}):\s*(.+)$/.exec(line) ?? [null, "", line];
                        return (
                          <React.Fragment key={i}>
                            <div style={{ fontFamily: theme.fontBody, color: theme.soft, fontSize: 38, letterSpacing: "0.12em", ...fade(u, { dur: 250 }) }}>ACT {i + 1}</div>
                            {head ? <Headline t={u} theme={theme} v start={40} size={fit(head, room, S(150, 300), 118, 1.2)} color={theme.accent} lineHeight={1.2} dur={600}>{head}</Headline> : null}
                            {small(u, 260, rest, fit(rest, room, head ? 175 : 330, head ? 62 : 80, 1.25), { fontFamily: head ? theme.fontBody : theme.fontDisplay, lineHeight: 1.25 })}
                          </React.Fragment>
                        );
                      })}
                    </Sign>
                  </>
                );
              },
            } as Scene,
          ]
        : []),
      {
        id: "date",
        label: "Date",
        duration: 6000,
        in: { kind: "fade", dur: 400 },
        out: { kind: "fade", dur: 500 },
        render: ({ t, W, H }) => (
          <>
            <div style={{ position: "absolute", inset: 0, background: theme.bg2, opacity: (p.day ? 0.35 : 0.5) * tw(t, 0, 700, E.outCubic) }} />
            <div style={{ position: "absolute", left: S((W - 830) / 2, 145), top: S(Math.max(150, H - 1560), 76) }}>
              <Ticket t={t} theme={theme} v={v} title={String(data.title || "Sangeet")} date={data.weddingDate} time={data.weddingTime} />
            </div>
          </>
        ),
      },
      {
        id: "venue",
        label: "Venue",
        duration: 5500,
        in: { kind: "fade", dur: 400 },
        out: { kind: "fade", dur: 500 },
        render: ({ t, W, H }) => {
          // The sign has a fixed height: the address and the dress code take theirs first, the venue's name gets the rest.
          const address = lines(data.venueAddress);
          const rowsAt = (px: number) => address.reduce((n, l) => n + Math.max(1, Math.ceil((l.length * px * 0.52) / room)), 0);
          const addressSize = rowsAt(48) <= 2 ? 48 : 42;
          const left = signBox(v, H).h - 158 - rowsAt(addressSize) * addressSize * 1.3 - (data.dressCode ? 92 : 0) - S(14, 20) * (address.length + 1);
          return (
          <>
            <Troupe cast={FRIENDS} t={t} v={v} W={W} H={H} />
            <Sign v={v} H={H} gap={S(14, 20)}>
              <Headline t={t} theme={theme} v start={300} size={fit(data.venueName, room, Math.min(left, S(262, 320)), S(108, 120), 1.2)} color={theme.accent} lineHeight={1.2}>
                {data.venueName}
              </Headline>
              {lines(data.venueAddress).map((l, i) => <React.Fragment key={i}>{small(t, 900 + i * 150, l, addressSize)}</React.Fragment>)}
              {data.dressCode ? (
                <div style={{ marginTop: 12, padding: "12px 34px", borderRadius: 60, border: "3px solid " + theme.line, color: theme.ink, fontFamily: theme.fontBody, fontSize: 40, lineHeight: 1.25, ...rise(t, { start: 1500, dur: 800, dist: 18 }) }}>
                  <span style={{ color: theme.soft }}>Wear: </span>
                  {data.dressCode}
                </div>
              ) : null}
            </Sign>
          </>
          );
        },
      },
      {
        id: "close",
        label: "Closing",
        duration: 6500,
        in: { kind: "fade", dur: 400 },
        render: ({ t, W, H }) => (
          <>
            <Troupe cast={FAMILY} t={t} v={v} W={W} H={H} start={-400} jump={46 * tw(t, 900, 900, E.outCubic)} />
            <Paper t={t} W={W} H={H} v={v} colors={[p.metal[1], p.curtain[2], "#3FC1CE", "#A565DB", p.bloom[0]]} />
            <Sign v={v} H={H} gap={S(20, 26)}>
              <Headline t={t} theme={theme} v start={500} size={fit(data.closingLine, room, S(236, 300), S(88, 98))} color={theme.accent} lineHeight={1.24}>
                {data.closingLine}
              </Headline>
              {couple.length ? small(t, 1400, couple.join(" & "), nameSize([couple.join(" & ")], 62, room)) : null}
              {data.rsvp ? small(t, 2000, data.rsvp, 42) : null}
            </Sign>
          </>
        ),
      },
    ];
    return scenes;
  },
};
