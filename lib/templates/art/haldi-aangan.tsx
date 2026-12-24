import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, VenueBlock } from "@/components/blocks";
import { Chhatri, SkyWords, type Stone } from "@/components/illustrated";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Haldi Aangan, "the Haldi courtyard" (2026-12-24): an illustrated design like Sandhya Mahal, on a Haldi morning inside
   an old haveli. The yard starts in blue shade; a sunbeam slides across it and marigold strings drop into place one by
   one. Then the couple (or only one of them) sit on the swing, seen from behind, while hands with bangles come in from
   both sides with turmeric: it ends as handprints on the kurta and a burst of yellow. The date is written on the water of
   a brass urli that lifts off the floor and tilts to face you, the families are printed on dupattas hung out to dry, and
   at the end everybody throws petals until the whole frame is yellow.
   Yellow only sings next to something else, so doors, cloths and shade are turquoise, rani pink and indigo. */

type Paint = Stone & { sky: string[]; inside: string; door: string; door2: string; floor: [string, string]; joint: string; wood: [string, string, string]; cloth: string[]; shadow: string; tree: string; tree2: string; choli: string; veil: string; frame: string };
const PAINT: Record<string, Paint> = {
  aangan: { sky: ["#07424F", "#0F6F78", "#3FA39B", "#F3DDA4", "#FFC65C"], lit: "#FFDB7A", stone: "#F9B233", shade: "#C8651F", trim: "#FFF4D6", glow: "#FFE59A", inside: "#43205A", door: "#14A09A", door2: "#0A6470", floor: ["#F0A878", "#A8505A"], joint: "#7E3350", wood: ["#6B1141", "#C22468", "#7E1549"], cloth: ["#E8307E", "#3A3FA8", "#17A79E", "#F2643A", "#8E2C8C"], shadow: "#3B1F66", tree: "#1C6B5A", tree2: "#3E9468", choli: "#D41F6B", veil: "#F0478C", frame: "#3A3FA8" },
  gulabi: { sky: ["#FFC02E", "#FFD15C", "#FFE08E", "#FFE9C4", "#FFD9CB"], lit: "#FFB3A2", stone: "#EE7E7A", shade: "#A93E62", trim: "#FFF3E6", glow: "#FFE9A8", inside: "#4A1C52", door: "#3C52B4", door2: "#232C78", floor: ["#F6B79C", "#B4577A"], joint: "#8C3560", wood: ["#0B5963", "#159C98", "#0B6069"], cloth: ["#17A79E", "#FFC22E", "#3C46AE", "#C61F68", "#F2743A"], shadow: "#56205E", tree: "#5E8F55", tree2: "#8FB565", choli: "#C61F68", veil: "#E23F86", frame: "#3C46AE" },
  hara: { sky: ["#0C3A2C", "#175B41", "#5A9A5C", "#E3DF95", "#FFE58E"], lit: "#C9E08A", stone: "#86B85C", shade: "#2F6F4F", trim: "#FFFADB", glow: "#FFE98C", inside: "#2A2358", door: "#DB2F78", door2: "#8C1650", floor: ["#EBC08A", "#9A6248"], joint: "#6B3E40", wood: ["#28246A", "#4A49B4", "#2A2670"], cloth: ["#FFC42E", "#E8307E", "#3A3FA8", "#F2643A", "#17A79E"], shadow: "#1D2A5A", tree: "#12513A", tree2: "#2F7B4C", choli: "#D41F6B", veil: "#F0478C", frame: "#D41F6B" },
  nimbu: { sky: ["#F3F8C4", "#ECF4AE", "#E6EF9E", "#F6F6CF", "#FFFBE4"], lit: "#FFFFFF", stone: "#F1F1DC", shade: "#B9C49B", trim: "#D5E25C", glow: "#F6E27A", inside: "#5E7A4A", door: "#8DB92E", door2: "#55801E", floor: ["#F2EBCB", "#C6C795"], joint: "#A3A671", wood: ["#0C6B68", "#1FA79C", "#0D716C"], cloth: ["#F0478C", "#FFC42E", "#1FA79C", "#5A5FC0", "#F58A3C"], shadow: "#4A5E6E", tree: "#9DBE62", tree2: "#BCD580", choli: "#E03A80", veil: "#F56BA2", frame: "#17958E" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.aangan;
const HALDI = "#FFC21A", GOLD = "#F4C14E", BRIDE_SKIN = "#B87346", GROOM_SKIN = "#A8653C";

const stops = (...list: [number, string, number?][]) => list.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a} />);

/** When the couple sit down (the opening is the only scene before the names) and how long the names scene lasts. */
const SIT = 4900, NAMES_MS = 7200;

/** Where things stand: cx = the middle of the yard, gy = the foot of the back wall, g = the depth of the floor on
    screen, s = the swing's size. The eye is 200 above the floor, straight in front of the door. */
const place = (W: number, H: number, v: boolean) => ({ cx: v ? W / 2 : 1385, gy: v ? H - 530 : H - 235, g: v ? 530 : 235, s: v ? 1.12 : 0.93 });
const EYE = 200, HALF = 430, TOP = 560;

/* ------------------------------------------------------------------ *
 * Marigolds: many flowers in a few paths
 * ------------------------------------------------------------------ */
const ruffle = (x: number, y: number, r: number, n = 9, rot = 0) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = rot + (i / n) * Math.PI * 2, b = a - Math.PI / n;
    d += i ? "Q" + f1(x + Math.cos(b) * r * 1.24) + " " + f1(y + Math.sin(b) * r * 1.24) + " " + f1(x + Math.cos(a) * r * 0.88) + " " + f1(y + Math.sin(a) * r * 0.88) : "M" + f1(x + Math.cos(a) * r * 0.88) + " " + f1(y + Math.sin(a) * r * 0.88);
  }
  return d + "Z";
};
type Pt = [number, number, number]; // x, y, radius
const TONES = [["#D9560E", "#F7861F", "#FFB04A"], ["#E89A06", "#FFC628", "#FFE87E"]];
/** Every third flower yellow, the rest orange; lit from the upper left. */
function Flowers({ pts, seed = 0 }: { pts: Pt[]; seed?: number }) {
  return (
    <>
      {[0, 1].map((k) => {
        const own = pts.filter((_, i) => ((i + seed) % 3 === 0 ? 1 : 0) === k);
        return [1, 0.72, 0.38].map((q, j) => <path key={k + "" + j} d={own.map(([x, y, r], i) => ruffle(x - j * r * 0.08, y - j * r * 0.1, r * q, j ? 7 : 9, i + j)).join("")} fill={TONES[k][j]} />);
      })}
    </>
  );
}
/** A string of marigolds, `len` long, with a bell of flowers at the end. */
const Lari = React.memo(function Lari({ len, r, seed }: { len: number; r: number; seed: number }) {
  const n = Math.max(2, Math.round(len / (r * 1.5)));
  const pts: Pt[] = Array.from({ length: n }, (_, i) => [(rnd(i, 1, seed) - 0.5) * r * 0.25, (i + 0.5) * (len / n), r * (0.92 + rnd(i, 2, seed) * 0.16)]);
  return (
    <g>
      <path d={"M-" + f1(r * 0.5) + " " + f1(len) + "Q0 " + f1(len + r * 3) + " 0 " + f1(len + r * 3.4) + "Q0 " + f1(len + r * 3) + " " + f1(r * 0.5) + " " + f1(len) + "Z"} fill="#3E8E4C" />
      <Flowers pts={pts} seed={seed} />
      <Flowers pts={[[0, len + r * 0.5, r * 1.25]]} seed={seed + 1} />
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * The haveli. Local units: x = 0 is the middle, y = 0 the foot of the back wall, up is negative
 * ------------------------------------------------------------------ */

/** A point on a side wall (side -1 or 1): z = 1 at the back wall, smaller nearer to us; h = height. */
const wall = (side: number, z: number, h: number): string => f1((side * HALF) / z) + " " + f1(-EYE + (EYE - h) / z);
const quad = (side: number, z0: number, z1: number, h0: number, h1: number) => "M" + wall(side, z0, h0) + "L" + wall(side, z1, h0) + "L" + wall(side, z1, h1) + "L" + wall(side, z0, h1) + "Z";
const sideArch = (side: number, z: number, w: number, h0: number, h: number) => {
  let d = "M" + wall(side, z + w / 2, h0);
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    d += "L" + wall(side, z + (Math.cos(a) * w) / 2, h0 + h * (0.62 + 0.38 * Math.pow(Math.sin(a), 0.8)));
  }
  return d + "L" + wall(side, z - w / 2, h0) + "Z";
};

function SideWall({ side, p }: { side: number; p: Paint }) {
  const dark = side < 0; // the sun comes over the left wall, so that one is in shade
  const arches = [0.915, 0.79, 0.665];
  return (
    <g>
      <path d={quad(side, 1, 0.6, 0, TOP)} fill={"url(#ha-side" + (dark ? "l" : "r") + ")"} />
      <path d={quad(side, 1, 0.6, 0, 26)} fill={p.shade} fillOpacity={0.7} />
      <path d={arches.map((z) => sideArch(side, z, 0.105, 26, 236)).join("")} fill={p.trim} fillOpacity={dark ? 0.55 : 0.95} />
      <path d={arches.map((z) => sideArch(side, z, 0.088, 26, 222)).join("")} fill={p.inside} />
      <path d={arches.map((z) => sideArch(side, z, 0.1, 346, 156)).join("")} fill={p.trim} fillOpacity={dark ? 0.5 : 0.9} />
      <path d={arches.map((z) => sideArch(side, z, 0.084, 346, 146)).join("")} fill={dark ? p.door2 : p.door} />
      <path d={quad(side, 1, 0.6, 320, 346) + quad(side, 1, 0.6, 408, 418) + quad(side, 1, 0.6, 516, 530)} fill={p.trim} fillOpacity={dark ? 0.6 : 1} />
      <path d={quad(side, 1, 0.6, 346, 408)} fill={dark ? p.shade : p.stone} fillOpacity={0.62} />
      <path d={Array.from({ length: 13 }, (_, i) => quad(side, 1 - i * 0.03, 1 - i * 0.03 - 0.018, TOP, TOP + 22)).join("")} fill={dark ? p.shade : p.lit} />
    </g>
  );
}

const BAYS = [-318, -192, 192, 318];
const UPPER = [-344, -215, -86, 86, 215, 344];

const Haveli = React.memo(function Haveli({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id="ha-wall" x1="0" y1="0" x2="1" y2="0.5">{stops([0, p.stone], [0.45, p.lit], [1, p.stone])}</linearGradient>
        <linearGradient id="ha-sidel" x1="0" y1="0" x2="0" y2="1">{stops([0, p.stone], [1, p.shade])}</linearGradient>
        <linearGradient id="ha-sider" x1="0" y1="0" x2="0" y2="1">{stops([0, p.lit], [1, p.stone])}</linearGradient>
        <linearGradient id="ha-dome" x1="0" y1="0" x2="1" y2="0.35">{stops([0.05, p.trim], [0.5, p.lit], [1, p.shade])}</linearGradient>
        <linearGradient id="ha-leaf" x1="0" y1="0" x2="1" y2="1">{stops([0, p.door], [1, p.door2])}</linearGradient>
      </defs>
      {/* roof pavilions, then the wall in front of them */}
      <Chhatri x={-368} y={-TOP - 10} w={84} id="ha" p={p} />
      <Chhatri x={368} y={-TOP - 10} w={84} id="ha" p={p} />
      <path d={Array.from({ length: 22 }, (_, i) => { const x = -HALF + i * 39.1; return "M" + f1(x + 4) + " " + -TOP + "V" + f1(-TOP - 14) + "Q" + f1(x + 19.5) + " " + f1(-TOP - 36) + " " + f1(x + 35) + " " + f1(-TOP - 14) + "V" + -TOP + "Z"; }).join("")} fill={p.lit} />
      <rect x={-HALF} y={-TOP} width={HALF * 2} height={TOP} fill="url(#ha-wall)" />
      {/* frieze and eave */}
      <path d={Array.from({ length: 27 }, (_, i) => ruffle(-416 + i * 32, -545, 8, 6)).join("")} fill={p.cloth[0]} fillOpacity={0.75} />
      <path d={"M" + -HALF + " -530H" + HALF + "V-520H" + -HALF + "Z"} fill={p.trim} />
      <path d={"M" + -HALF + " -520H" + HALF + "V-508H" + -HALF + "Z"} fill={p.shade} fillOpacity={0.6} />
      {/* upper arches, some with shutters */}
      <path d={UPPER.map((x) => cusp(x, -346, 104, 152)).join("")} fill={p.trim} />
      <path d={UPPER.map((x) => cusp(x, -346, 86, 138)).join("")} fill={p.inside} />
      {[-344, 86, 344].map((x) => (
        <g key={x}>
          <path d={cusp(x, -346, 86, 138)} fill="url(#ha-leaf)" />
          <path d={"M" + x + " -346V-476M" + (x - 32) + " -350V-424H" + (x - 8) + "V-350M" + (x + 32) + " -350V-424H" + (x + 8) + "V-350"} fill="none" stroke={p.trim} strokeOpacity={0.55} strokeWidth={2.5} />
        </g>
      ))}
      {/* ground floor: painted borders, arches, the great door */}
      {BAYS.map((x) => (
        <g key={x}>
          <path d={cusp(x, -24, 112, 250)} fill={p.trim} />
          <path d={cusp(x, -24, 98, 238)} fill={p.cloth[0]} fillOpacity={0.85} />
          <path d={cusp(x, -24, 84, 226)} fill={p.inside} />
          <path d={cusp(x, -24, 46, 150)} fill={p.shadow} fillOpacity={0.55} />
          <circle cx={x} cy={-292} r={9} fill={p.door} />
        </g>
      ))}
      <path d="M-122 0V-306H122V0Z" fill={p.trim} />
      <path d="M-113 0V-297H113V0Z" fill={p.cloth[1]} fillOpacity={0.9} />
      {/* a vine painted round the door */}
      <path d={[-1, 1].map((s) => Array.from({ length: 8 }, (_, i) => ruffle(s * 103, -20 - i * 36, 7, 5)).join("")).join("") + Array.from({ length: 6 }, (_, i) => ruffle(-80 + i * 32, -287, 7, 5)).join("")} fill={HALDI} />
      <path d="M-92 0V-276H92V0Z" fill={p.stone} />
      <path d={cusp(0, 0, 176, 268)} fill={p.trim} />
      <path d={cusp(0, 0, 162, 258)} fill="url(#ha-leaf)" />
      <path d={[-1, 1].map((s) => [0, 1, 2].map((r) => "M" + s * 12 + " " + (-14 - r * 58) + "H" + s * 68 + "V" + (-62 - r * 58) + "H" + s * 12 + "Z").join("")).join("")} fill={p.door2} fillOpacity={0.55} stroke={GOLD} strokeOpacity={0.75} strokeWidth={2.5} />
      <path d={[-1, 1].map((s) => [0, 1, 2].map((r) => ruffle(s * 40, -38 - r * 58, 12, 8)).join("")).join("")} fill={GOLD} />
      <path d="M0 0V-250" stroke={p.door2} strokeWidth={4} />
      <circle cx={-9} cy={-128} r={6} fill="none" stroke={GOLD} strokeWidth={3} />
      <circle cx={9} cy={-128} r={6} fill="none" stroke={GOLD} strokeWidth={3} />
      {/* plinth */}
      <path d={"M" + -HALF + " -24H-122V0H" + -HALF + "Z M122 -24H" + HALF + "V0H122Z"} fill={p.shade} />
      <path d={"M" + -HALF + " -26H-122V-19H" + -HALF + "Z M122 -26H" + HALF + "V-19H122Z"} fill={p.trim} />
      {/* balcony: brackets, floor, pierced railing */}
      <path d={Array.from({ length: 12 }, (_, i) => { const x = -407 + i * 74; return "M" + (x - 9) + " -322H" + (x + 9) + "Q" + (x + 7) + " -296 " + (x - 2) + " -290Q" + (x - 9) + " -300 " + (x - 9) + " -322Z"; }).join("")} fill={p.shade} />
      <path d={"M" + -HALF + " -346H" + HALF + "V-320H" + -HALF + "Z"} fill={p.lit} />
      <path d={"M" + -HALF + " -324H" + HALF + "V-316H" + -HALF + "Z"} fill={p.shade} fillOpacity={0.7} />
      <path d={"M" + -HALF + " -408H" + HALF + "V-346H" + -HALF + "Z"} fill={p.stone} fillOpacity={0.88} />
      <path d={Array.from({ length: 28 }, (_, i) => { const x = -414 + i * 30.7; return "M" + f1(x) + " -400L" + f1(x + 11) + " -377L" + f1(x) + " -354L" + f1(x - 11) + " -377Z"; }).join("")} fill={p.inside} fillOpacity={0.75} />
      <path d={"M" + -HALF + " -418H" + HALF + "V-407H" + -HALF + "Z"} fill={p.trim} />
      <SideWall side={1} p={p} />
    </g>
  );
});

/** A dupatta over the balcony rail, its loose end in the breeze. */
function Dupatta({ x, w, len, c, trim, t, i }: { x: number; w: number; len: number; c: string; trim: string; t: number; i: number }) {
  const a = Math.sin(t / 900 + i * 1.7) * 9 + Math.sin(t / 370 + i) * 2.5, b = Math.sin(t / 700 + i * 2.3) * 7;
  const y0 = -422, y1 = y0 + len;
  const hem = (dy: number) => f1(x + w + a) + " " + f1(y1 + b + dy) + "Q" + f1(x + w * 0.75 + a) + " " + f1(y1 + 14 - b + dy) + " " + f1(x + w * 0.5 + a) + " " + f1(y1 + dy) + "T" + f1(x + a * 1.2) + " " + f1(y1 - b + dy);
  return (
    <g>
      <path d={"M" + x + " " + y0 + "Q" + (x + w / 2) + " " + (y0 - 8) + " " + (x + w) + " " + y0 + "C" + (x + w + 2) + " " + (y0 + len * 0.4) + " " + f1(x + w - 4 + a * 0.4) + " " + f1(y0 + len * 0.7) + " " + hem(0) + "C" + f1(x + 5 + a * 0.4) + " " + f1(y0 + len * 0.7) + " " + (x - 2) + " " + (y0 + len * 0.4) + " " + x + " " + y0 + "Z"} fill={c} />
      <path d={"M" + f1(x + w * 0.3) + " " + y0 + "Q" + f1(x + w * 0.24) + " " + f1(y0 + len * 0.6) + " " + f1(x + w * 0.32 + a) + " " + f1(y1) + "M" + f1(x + w * 0.7) + " " + y0 + "Q" + f1(x + w * 0.76) + " " + f1(y0 + len * 0.6) + " " + f1(x + w * 0.68 + a) + " " + f1(y1)} stroke="#2A0E33" strokeOpacity={0.2} strokeWidth={9} fill="none" />
      <path d={"M" + hem(-9)} fill="none" stroke={trim} strokeWidth={6} />
    </g>
  );
}

/** Brass, water, petals: the shallow bowl that stands in every courtyard. w = its width. */
function UrliSide({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }) {
  const petals: Pt[] = Array.from({ length: 9 }, (_, i) => [(rnd(i, 1, seed) - 0.5) * 130, -2 + (rnd(i, 2, seed) - 0.5) * 24, 11 + rnd(i, 3, seed) * 6]);
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + (w / 220).toFixed(3) + ")"}>
      <ellipse cy={78} rx={112} ry={16} fill="#2A0E33" opacity={0.3} />
      <path d="M-104 0C-98 54 -50 72 -30 74L-38 86H38L30 74C50 72 98 54 104 0Z" fill="url(#ha-brass)" />
      <path d="M-92 26Q0 62 92 26" fill="none" stroke="#8A5310" strokeOpacity={0.5} strokeWidth={4} />
      <ellipse rx={110} ry={30} fill="#FFE09A" />
      <ellipse rx={101} ry={25} fill="#9A5F14" />
      <ellipse cy={2} rx={97} ry={22} fill="#0E7F87" />
      <ellipse cx={-30} cy={-4} rx={44} ry={7} fill="#BFF0E6" opacity={0.4} />
      <Flowers pts={petals} seed={seed} />
    </g>
  );
}

/** A tulsi planter: a painted plinth with a lamp niche, the plant on top. Its foot is at y. */
function Tulsi({ x, y, s, p }: { x: number; y: number; s: number; p: Paint }) {
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")"}>
      <ellipse cx={10} cy={2} rx={84} ry={12} fill="#2A0E33" opacity={0.28} />
      <path d="M-66 0V-16H66V0Z M-52 -16V-104H52V-16Z M-64 -104V-120H64V-104Z" fill={p.trim} />
      <path d="M20 -16V-104H52V-16Z M30 -104V-120H64V-104Z M30 0V-16H66V0Z" fill={p.shade} fillOpacity={0.35} />
      <path d="M-52 -96H52V-90H-52Z M-66 -10H66V-5H-66Z" fill={p.cloth[0]} />
      <path d={cusp(0, -24, 46, 56)} fill={p.door} />
      <path d="M-12 -30Q0 -20 12 -30Z" fill="#B5532A" />
      <path d="M0 -52Q8 -38 0 -31Q-8 -38 0 -52Z" fill="#FFD25A" />
      <path d="M-2 -118Q-4 -170 2 -218M0 -150Q-24 -170 -34 -196M0 -146Q26 -164 36 -190" fill="none" stroke="#6B4A2A" strokeWidth={5} />
      {[0, 1].map((k) => (
        <path key={k} fill={k ? "#74B352" : "#2F7A44"} d={Array.from({ length: 76 }, (_, i) => { const a = rnd(i, 1, 41) * 6.28, r = Math.sqrt(rnd(i, 2, 41)) * 62, X = Math.cos(a) * r - k * 6, Y = -184 + Math.sin(a) * r * 0.92 - k * 6, q = rnd(i, 3, 41) * 14 - 7; return "M" + f1(X - 15) + " " + f1(Y + q) + "Q" + f1(X) + " " + f1(Y - 14) + " " + f1(X + 15) + " " + f1(Y - q) + "Q" + f1(X) + " " + f1(Y + 12) + " " + f1(X - 15) + " " + f1(Y + q) + "Z"; }).filter((_, i) => i % 2 === k).join("")} />
      ))}
    </g>
  );
}

/** Petals laid out in rings, drawn flat and then tipped over by the caller. */
const Rangoli = React.memo(function Rangoli({ paint: p }: { paint: Paint }) {
  const ring = (n: number, r: number, l: number, w: number, off = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((i + off) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), P = (q: number, k: number) => f1(c * q - s * k) + " " + f1(s * q + c * k);
    return "M" + P(r, 0) + "Q" + P(r + l * 0.45, w) + " " + P(r + l, 0) + "Q" + P(r + l * 0.45, -w) + " " + P(r, 0) + "Z";
  }).join("");
  return (
    <g>
      <circle r={300} fill={p.trim} fillOpacity={0.5} />
      <path d={ring(36, 262, 46, 17)} fill="#E8681A" />
      <path d={ring(36, 236, 44, 13, 0.5)} fill={HALDI} />
      <circle r={232} fill={p.frame} />
      <path d={ring(20, 148, 82, 34)} fill="#FFF6E0" />
      <path d={ring(20, 160, 60, 22)} fill="#E8307E" />
      <path d={ring(20, 166, 34, 9)} fill={HALDI} />
      <circle r={146} fill="#2F8A4E" />
      <path d={ring(14, 60, 86, 34)} fill={HALDI} />
      <path d={ring(14, 70, 58, 20)} fill="#F47A1C" />
      <circle r={62} fill="#E8307E" />
      <path d={ring(8, 8, 50, 17)} fill="#FFF6E0" />
      <circle r={16} fill={HALDI} />
    </g>
  );
});

const Floor = React.memo(function Floor({ W, H, v, paint: p }: { W: number; H: number; v: boolean; paint: Paint }) {
  const { cx, gy, g } = place(W, H, v);
  const rows = Array.from({ length: 11 }, (_, i) => -EYE + EYE / Math.pow(0.86, i + 1)).filter((y) => y < g + 30);
  return (
    <g transform={"translate(" + cx + " " + gy + ")"}>
      <defs>
        <linearGradient id="ha-floor" x1="0" y1="0" x2="0" y2="1">{stops([0, p.floor[0]], [1, p.floor[1]])}</linearGradient>
      </defs>
      <rect x={-cx - 60} y={0} width={W + 120} height={g + 60} fill="url(#ha-floor)" />
      <path d={rows.map((y) => "M" + (-cx - 60) + " " + f1(y) + "H" + (W - cx + 60)).join("") + Array.from({ length: 25 }, (_, i) => { const x = (i - 12) * 86, k = (EYE + g + 40) / EYE; return "M" + x + " 0L" + f1(x * k) + " " + (g + 40); }).join("")} stroke={p.joint} strokeOpacity={0.28} strokeWidth={2.5} fill="none" />
    </g>
  );
});

/** 16:9 only: to the left of the haveli the yard is open, with a low wall and the neighbourhood's trees behind it. */
const OpenSide = React.memo(function OpenSide({ paint: p }: { paint: Paint }) {
  const x0 = -1450, x1 = -HALF;
  let crown = "M" + x0 + " -40";
  for (let i = 0; i < 11; i++) crown += "q" + f1(20 + rnd(i, 1, 23) * 20) + " " + f1(-90 - rnd(i, 2, 23) * 60) + " 96 " + f1((rnd(i, 3, 23) - 0.5) * 34);
  return (
    <g>
      <path d={crown + "V0H" + x0 + "Z"} fill={p.tree} opacity={0.75} />
      <rect x={x0} y={-96} width={x1 - x0} height={96} fill="url(#ha-sidel)" />
      <path d={Array.from({ length: 25 }, (_, i) => cusp(x0 + 24 + i * 42, -22, 26, 48)).join("")} fill={p.inside} fillOpacity={0.6} />
      <path d={"M" + x0 + " -106H" + x1 + "V-92H" + x0 + "Z"} fill={p.trim} />
      <path d={"M" + x0 + " -14H" + x1 + "V0H" + x0 + "Z"} fill={p.shade} />
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * The swing and who sits on it: 700 x 850, its feet at y = 850, the seat at y = 548
 * ------------------------------------------------------------------ */
const POSTS = [30, 670], CHAINS = [146, 554], SEAT = 548;

const swag = (x0: number, x1: number, y: number, dip: number, r: number): Pt[] => {
  const n = Math.round((x1 - x0) / (r * 1.45));
  return Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [mix(k, x0, x1), y + 4 * dip * k * (1 - k), r] as Pt; });
};
const BEAM_FLOWERS: Pt[] = [...swag(30, 190, 92, 44, 13), ...swag(190, 350, 92, 44, 13), ...swag(350, 510, 92, 44, 13), ...swag(510, 670, 92, 44, 13)];
const POST_FLOWERS: Pt[] = POSTS.flatMap((x) => Array.from({ length: 28 }, (_, i) => [x - 21 + (i % 4) * 14, 146 + Math.floor(i / 4) * 96 + (i % 4) * 11, 12] as Pt));

const SwingFrame = React.memo(function SwingFrame({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id="ha-wood" x1="0" y1="0" x2="1" y2="0">{stops([0, p.wood[0]], [0.4, p.wood[1]], [1, p.wood[2]])}</linearGradient>
      </defs>
      {POSTS.map((x) => (
        <g key={x}>
          <path d={"M" + (x - 62) + " 850L" + (x - 46) + " 822H" + (x + 46) + "L" + (x + 62) + " 850Z"} fill={p.wood[2]} />
          <path d={"M" + (x - 60) + " 846H" + (x + 60) + "V851H" + (x - 60) + "Z"} fill={GOLD} />
          <path d={"M" + (x - 16) + " 60H" + (x + 16) + "V824H" + (x - 16) + "Z"} fill="url(#ha-wood)" />
          <path d={[112, 430, 640, 790].map((y) => "M" + (x - 24) + " " + y + "Q" + x + " " + (y - 13) + " " + (x + 24) + " " + y + "Q" + x + " " + (y + 26) + " " + (x - 24) + " " + y + "Z").join("")} fill={GOLD} />
          <path d={"M" + (x - 20) + " 50Q" + (x - 26) + " 18 " + x + " -6Q" + (x + 26) + " 18 " + (x + 20) + " 50Z"} fill="url(#ha-wood)" />
          <path d={"M" + (x - 22) + " 38Q" + x + " 48 " + (x + 22) + " 38M" + x + " -6V-24"} stroke={GOLD} strokeWidth={6} fill="none" />
        </g>
      ))}
      <path d="M-14 50H714L704 92H-4Z" fill="url(#ha-beam-w)" />
      <defs>
        <linearGradient id="ha-beam-w" x1="0" y1="0" x2="0" y2="1">{stops([0, p.wood[1]], [1, p.wood[0]])}</linearGradient>
      </defs>
      <path d="M-14 48H714V56H-14Z M-6 84H706V90H-6Z" fill={GOLD} />
      <path d={Array.from({ length: 17 }, (_, i) => ruffle(30 + i * 40, 70, 9, 6)).join("")} fill={GOLD} fillOpacity={0.8} />
      <Flowers pts={POST_FLOWERS} />
      <Flowers pts={BEAM_FLOWERS} seed={1} />
      {[190, 350, 510].map((x, i) => (
        <g key={x} transform={"translate(" + x + " 92)"}>
          <Lari len={i === 1 ? 44 : 58} r={11} seed={i + 3} />
        </g>
      ))}
    </g>
  );
});

const Seat = React.memo(function Seat({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <path d="M104 556H596V592H104Z" fill="url(#ha-beam-w)" />
      <path d="M104 554H596V561H104Z M104 586H596V592H104Z" fill={GOLD} />
      <path d={Array.from({ length: 17 }, (_, i) => ruffle(124 + i * 28.4, 574, 7, 6)).join("")} fill={p.trim} />
      <path d="M122 530Q104 544 122 558H578Q596 544 578 530Q350 520 122 530Z" fill={p.cloth[0]} />
      <path d="M118 534Q350 524 582 534" fill="none" stroke={HALDI} strokeWidth={4} />
      <Flowers pts={Array.from({ length: 13 }, (_, i) => [0, 1, 2].slice(0, i % 2 ? 2 : 3).map((k) => [122 + i * 38, 602 + k * 17, 10] as Pt)).flat()} seed={2} />
    </g>
  );
});

const ChainLines = React.memo(function ChainLines() {
  return (
    <g>
      <path d={CHAINS.map((x) => "M" + x + " 88V556").join("")} stroke="#8A5310" strokeWidth={9} />
      <path d={CHAINS.map((x) => "M" + x + " 88V556").join("")} stroke="#FFDf8A" strokeWidth={5} strokeDasharray="9 6" />
      <Flowers pts={CHAINS.flatMap((x) => Array.from({ length: 13 }, (_, i) => [x + (i % 2 ? 6 : -6), 140 + i * 15, 11] as Pt))} />
    </g>
  );
});

const PRINT = "M-13 14Q-17 -6 -11 -10Q0 -15 12 -9Q17 2 12 15Q0 24 -13 14Z M-15 -13L-21 -32Q-18 -40 -13 -34L-7 -13Z M-5 -15L-7 -39Q-3 -47 2 -39L3 -15Z M6 -14L9 -36Q14 -43 17 -34L13 -11Z M14 -8L22 -25Q28 -29 28 -21L18 0Z M-15 6L-29 -5Q-35 -4 -32 3L-16 16Z";

/** The bride from behind, sitting; y = 0 is the cushion. `hold`: her outer hand is on the chain. */
function Bride({ t, p, hold, marks }: { t: number; p: Paint; hold: boolean; marks: number }) {
  const sway = Math.sin(t / 1100) * 5;
  return (
    <g>
      <path d="M-46 -126C-74 -104 -110 -76 -122 -34C-130 -16 -136 -4 -142 10Q-106 26 -71 14Q-35 28 0 16Q35 28 71 14Q106 26 142 10C136 -4 130 -16 122 -34C110 -76 74 -104 46 -126Z" fill="url(#ha-skirt)" />
      <path d="M-28 -120C-46 -80 -66 -40 -72 12M-9 -118C-14 -76 -27 -36 -30 16M11 -118C16 -76 29 -36 32 16M30 -120C48 -80 68 -40 74 12" fill="none" stroke="#C8700A" strokeOpacity={0.5} strokeWidth={3.5} />
      <path d="M-141 7Q-106 23 -71 11Q-35 25 0 13Q35 25 71 11Q106 23 141 7" fill="none" stroke={p.choli} strokeWidth={15} />
      <path d="M-136 -7Q-102 9 -68 -3Q-34 11 0 -1Q34 11 68 -3Q102 9 136 -7" fill="none" stroke={GOLD} strokeWidth={4} />
      <path d={Array.from({ length: 13 }, (_, i) => { const r = Math.floor(i / 5), c = (i % 5) - 2; return ruffle(c * (26 + r * 13) + (r % 2 ? 13 : 0), -82 + r * 28, 5, 5); }).join("")} fill="#FFF6DE" />
      <path d="M-43 -146L-47 -120Q0 -108 47 -120L43 -146Z" fill={BRIDE_SKIN} />
      <path d="M-48 -128Q0 -114 48 -128L46 -116Q0 -103 -46 -116Z" fill={GOLD} />
      {/* arms: skin, short sleeve, flower bangles */}
      <g fill="none" stroke={BRIDE_SKIN} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round">
        <path d={hold ? "M-58 -218Q-92 -180 -112 -128L-118 -196" : "M-60 -218Q-88 -172 -94 -120L-104 -22"} />
        <path d="M60 -218Q86 -172 90 -120L98 -22" />
      </g>
      <g fill="none" stroke={p.choli} strokeWidth={33} strokeLinecap="round">
        <path d={hold ? "M-56 -220Q-74 -202 -86 -182" : "M-58 -218Q-74 -194 -82 -166"} />
        <path d="M58 -218Q74 -194 80 -166" />
      </g>
      <Flowers pts={hold ? [[-129, -178, 7], [-117, -176, 7], [-105, -178, 7], [84, -48, 7], [95, -46, 7], [106, -48, 7]] : [[-112, -46, 7], [-101, -44, 7], [-90, -46, 7], [84, -48, 7], [95, -46, 7], [106, -48, 7]]} />
      <path d="M-60 -238Q-66 -198 -46 -144Q0 -132 46 -144Q66 -198 60 -238Q30 -252 0 -252Q-30 -252 -60 -238Z" fill={p.choli} />
      <path d="M-34 -250Q-24 -196 0 -192Q24 -196 34 -250Z M-15 -284H15V-244H-15Z" fill={BRIDE_SKIN} />
      <path d="M-34 -250Q-24 -196 0 -192Q24 -196 34 -250M-46 -146Q0 -134 46 -146" fill="none" stroke={GOLD} strokeWidth={4} />
      {/* the dupatta over one shoulder */}
      <path d={"M22 -250Q50 -254 66 -236C92 -160 " + f1(112 + sway) + " -70 " + f1(126 + sway * 1.8) + " 78Q" + f1(98 + sway * 1.8) + " 90 " + f1(72 + sway * 1.8) + " 80C62 -40 44 -170 22 -250Z"} fill={p.veil} fillOpacity={0.94} />
      <path d={"M22 -250C44 -170 62 -40 " + f1(72 + sway * 1.8) + " 80M66 -236C92 -160 " + f1(112 + sway) + " -70 " + f1(126 + sway * 1.8) + " 78Q" + f1(98 + sway * 1.8) + " 90 " + f1(72 + sway * 1.8) + " 80"} fill="none" stroke={GOLD} strokeWidth={5} />
      <path d={"M44 -236C68 -150 " + f1(86 + sway) + " -50 " + f1(98 + sway * 1.8) + " 74"} fill="none" stroke="#FFF0D0" strokeOpacity={0.75} strokeWidth={4} strokeDasharray="1 14" strokeLinecap="round" />
      {/* head, flowers, plait */}
      <ellipse cx={-45} cy={-308} rx={7} ry={11} fill={BRIDE_SKIN} />
      <ellipse cx={45} cy={-308} rx={7} ry={11} fill={BRIDE_SKIN} />
      <path d="M-48 -318C-48 -360 -24 -376 0 -376C24 -376 48 -360 48 -318C48 -286 28 -262 0 -262C-28 -262 -48 -286 -48 -318Z" fill="#22100F" />
      <path d="M0 -374Q-3 -340 0 -300M-22 -368Q-34 -336 -22 -300M22 -368Q34 -336 22 -300" fill="none" stroke="#5A332A" strokeWidth={3} strokeOpacity={0.8} />
      {Array.from({ length: 8 }, (_, i) => {
        const k = i / 7, x = sway * k * k * 2.2 - k * 5, y = -272 + i * 23, r = 21 - k * 8;
        return (
          <g key={i} transform={"translate(" + f1(x) + " " + y + ")"}>
            <path d={"M0 -14C" + f1(-r * 0.7) + " -22 " + f1(-r * 1.25) + " -8 " + f1(-r) + " 5Q" + f1(-r * 0.6) + " 18 0 22Q" + f1(r * 0.6) + " 18 " + f1(r) + " 5C" + f1(r * 1.25) + " -8 " + f1(r * 0.7) + " -22 0 -14Z"} fill={i % 2 ? "#381D19" : "#22100F"} />
            <circle cy={8} r={6.5} fill={i % 2 ? HALDI : "#FFFDF2"} />
          </g>
        );
      })}
      <path d={"M" + f1(sway * 2 - 12) + " -98L" + f1(sway * 2.4 - 17) + " -62H" + f1(sway * 2.4 + 7) + "L" + f1(sway * 2 + 2) + " -98Z"} fill={HALDI} />
      <path d={Array.from({ length: 11 }, (_, i) => { const k = i / 10 - 0.5; return ruffle(k * 90, -300 - Math.cos(k * Math.PI) * -14 - 14, 7.5, 5); }).join("")} fill="#FFFDF2" />
      <Flowers pts={[[-46, -290, 8], [46, -290, 8]]} />
      {/* what the aunties left behind */}
      <g fill="none" stroke={HALDI} strokeLinecap="round" opacity={marks}>
        <path d={hold ? "M-104 -160Q-109 -146 -112 -134" : "M-93 -140Q-97 -112 -97 -96"} strokeWidth={15} />
        <path d="M88 -136L91 -92" strokeWidth={12} />
      </g>
    </g>
  );
}

function Groom({ p, hold, marks }: { p: Paint; hold: boolean; marks: number }) {
  return (
    <g>
      <path d="M-78 -248Q-92 -150 -86 -76Q-98 -30 -106 10Q-54 26 0 18Q54 26 106 10Q98 -30 86 -76Q92 -150 78 -248Q40 -264 0 -264Q-40 -264 -78 -248Z" fill="url(#ha-kurta)" />
      <path d="M-58 -200Q-66 -90 -64 12M56 -200Q66 -90 66 12M0 -120Q-6 -50 2 14M-30 -84Q-36 -40 -32 12M34 -70Q38 -30 34 14" fill="none" stroke="#B99A6C" strokeOpacity={0.5} strokeWidth={4} />
      <path d="M-105 8Q-54 24 0 16Q54 24 105 8" fill="none" stroke={p.cloth[1]} strokeWidth={6} />
      <g fill="none" stroke={GROOM_SKIN} strokeWidth={25} strokeLinecap="round">
        <path d="M-108 -90L-112 -20" />
        <path d={hold ? "M128 -140L118 -210" : "M108 -90L112 -20"} />
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-70 -224Q-100 -172 -104 -112L-107 -70" stroke="#E3CFA6" strokeWidth={41} />
        <path d="M-73 -224Q-103 -172 -107 -112L-110 -70" stroke="#FFF8E8" strokeWidth={33} />
        <path d={hold ? "M70 -224Q108 -186 126 -132L122 -158" : "M70 -224Q100 -172 104 -112L107 -70"} stroke="#DCC59A" strokeWidth={41} />
        <path d={hold ? "M68 -226Q104 -188 122 -134L119 -158" : "M68 -226Q98 -174 101 -114L104 -72"} stroke="#F3E6C9" strokeWidth={33} />
      </g>
      <path d="M-17 -300H17V-256H-17Z" fill={GROOM_SKIN} />
      {/* stole round the neck */}
      <path d="M-62 -254Q-30 -280 0 -262Q30 -280 62 -254L54 -230Q0 -196 -54 -230Z" fill={p.cloth[0]} />
      <path d="M-54 -230Q0 -196 54 -230" fill="none" stroke={GOLD} strokeWidth={5} />
      <ellipse cx={-49} cy={-326} rx={9} ry={14} fill={GROOM_SKIN} />
      <ellipse cx={49} cy={-326} rx={9} ry={14} fill={GROOM_SKIN} />
      <path d="M-50 -330C-56 -376 -28 -398 4 -398C36 -398 56 -374 50 -330C48 -302 30 -286 0 -286C-30 -286 -48 -302 -50 -330Z" fill="#1E100E" />
      <path d="M-8 -396Q8 -410 22 -398M-34 -372Q-10 -390 14 -380M6 -372Q26 -368 36 -350" fill="none" stroke="#4A2C24" strokeWidth={5} strokeLinecap="round" />
      <Flowers pts={[[52, -344, 12]]} seed={1} />
      <g fill={HALDI} opacity={marks}>
        <path d={PRINT} transform="translate(-34 -140) rotate(-14) scale(1.25)" />
        <path d={PRINT} transform="translate(38 -96) rotate(16) scale(-1.15 1.15)" />
      </g>
    </g>
  );
}

/** Legs under the seat, drawn before it. */
const LEGS_BRIDE = "M-72 20C-78 60 -86 100 -90 134Q-44 150 0 140Q44 150 90 134C86 100 78 60 72 20Z";

/** An arm reaching in along +x: the fingertips, wet with turmeric, are at 0,0. */
function Arm({ skin, sleeve, trim, bangle, thumb = 1 }: { skin: string; sleeve: string; trim: string; bangle: string; thumb?: number }) {
  return (
    <g transform={"scale(1 " + thumb + ")"}>
      <path d="M-128 -17C-200 -25 -280 -34 -360 -38L-360 40C-280 38 -200 26 -128 17Z" fill={skin} />
      <path d="M-60 -24Q-104 -34 -134 -18L-134 18Q-104 32 -66 28Q-50 4 -60 -24Z" fill={skin} />
      <path d="M-72 -16L-14 -25M-66 -3L-1 -5M-68 11L-6 15M-74 22L-24 32M-108 18Q-84 44 -56 47" fill="none" stroke={skin} strokeWidth={17} strokeLinecap="round" />
      <path d="M-68 -9L-28 -14M-66 4L-22 5M-70 17L-32 23" stroke="#5B2A1A" strokeOpacity={0.35} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M-40 -21L-14 -25M-34 -4L-1 -5M-38 13L-6 15M-46 27L-24 32" fill="none" stroke={HALDI} strokeWidth={18} strokeLinecap="round" />
      <path d="M-150 -21V21M-176 -24V24M-202 -26V27" stroke={bangle} strokeWidth={9} strokeLinecap="round" />
      <path d="M-163 -22V22M-189 -25V26M-215 -27V29" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
      <path d="M-290 -48L-1500 -130V140L-290 54Q-280 2 -290 -48Z" fill={sleeve} />
      <path d="M-290 -48L-318 -50Q-308 2 -318 56L-290 54Q-280 2 -290 -48Z" fill={trim} />
      <path d="M-350 -30Q-500 -50 -700 -40M-350 24Q-500 34 -700 50" fill="none" stroke="#2A0E33" strokeOpacity={0.18} strokeWidth={8} />
    </g>
  );
}

/** A puff of haldi powder and the petals in it: k = 0..1. */
function Burst({ k, x, y, r, petals }: { k: number; x: number; y: number; r: number; petals: number }) {
  if (k <= 0 || k >= 1) return null;
  const o = E.outCubic(k);
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 6.28 + rnd(i, 1, 31), q = r * (0.2 + rnd(i, 2, 31) * 0.55), hx = [-150, 170, 20][i % 3], hy = [40, 10, -70][i % 3];
        return <circle key={i} cx={f1(hx + Math.cos(a) * q * o)} cy={f1(hy + Math.sin(a) * q * o * 0.8 - o * 50)} r={f1(r * (0.05 + o * (0.34 + rnd(i, 3, 31) * 0.26)))} fill="url(#ha-puff)" opacity={(0.85 * Math.pow(1 - k, 1.4)).toFixed(3)} />;
      })}
      {Array.from({ length: petals }, (_, i) => {
        const a = rnd(i, 4, 31) * 6.28, q = r * (0.5 + rnd(i, 5, 31) * 1.1) * o;
        return <Petal key={i} i={i} x={Math.cos(a) * q} y={Math.sin(a) * q * 0.85 - o * 120 + k * k * r * 1.1} rot={k * 500 * (rnd(i, 6, 31) - 0.5) + i * 50} s={1.1 + rnd(i, 7, 31) * 1.1} o={clamp((1 - k) * 3)} />;
      })}
    </g>
  );
}

const PETAL_FILL = ["#F47A1C", "#FFC628", "#F0478C", "#FFA62B"];
const Petal = ({ i, x, y, rot, s, o = 1 }: { i: number; x: number; y: number; rot: number; s: number; o?: number }) => (
  <path transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(rot) + ") scale(" + s.toFixed(2) + ")"} d="M0 -11C9 -8 10 5 0 13C-10 5 -9 -8 0 -11Z" fill={PETAL_FILL[i % 4]} opacity={o} />
);

/** Which figures the invite asks for. */
const seated = (d: Record<string, any>): "both" | "bride" | "groom" => (!d.brideName && d.groomName ? "groom" : d.showCouple !== false && d.brideName && d.groomName ? "both" : "bride");

function Swing({ T, p, who, here, v }: { T: number; p: Paint; who: "both" | "bride" | "groom"; here: number; v: boolean }) {
  const n = T - SIT; // the names scene's own clock
  // It swings towards us and away: from straight behind that is a breath in size, with a little sideways drift.
  const s = 1 + 0.03 * Math.sin(T / 820), r = Math.sin(T / 1240) * 0.7;
  const marks = tw(n, 3250, 500, E.outCubic);
  const both = who === "both";
  const bx = both ? 262 : 350, gx = both ? 438 : 350;
  const y = SEAT - (1 - tw(n, -450, 1300, E.outBack)) * 34;
  const arms: [number, number, number, number, number][] = both
    ? [[bx - 78, 356, 1, 0, 0], [bx - 98, 470, 1, 1, 1], [gx + 86, 330, -1, 2, 0], [gx + 98, 452, -1, 3, 1]]
    : [[350 - 74, 344, 1, 0, 0], [350 - 100, 462, 1, 1, 1], [350 + 78, 332, -1, 2, 0], [350 + 102, 452, -1, 3, 1]];
  return (
    <>
      <SwingFrame paint={p} />
      <g transform={"translate(350 88) rotate(" + r.toFixed(3) + ") scale(" + s.toFixed(4) + ") translate(-350 -88)"}>
        <ChainLines />
        {here > 0 ? (
          <g opacity={here}>
            {who !== "groom" ? (
              <g transform={"translate(" + bx + " " + f1(y) + ")"}>
                <path d="M-44 130Q-46 172 -28 178Q-10 172 -12 130Z M12 130Q10 172 28 178Q46 172 44 130Z" fill={BRIDE_SKIN} />
                <path d="M-43 160Q-28 186 -13 160Q-28 170 -43 160Z M13 160Q28 186 43 160Q28 170 13 160Z" fill="#C2183F" />
                <path d="M-45 146H-11M11 146H45" stroke="#F3E9D8" strokeWidth={5} strokeDasharray="4 3" />
                <path d={LEGS_BRIDE} fill="#D07C08" />
                <path d="M-40 30Q-46 90 -44 132M0 30V134M40 30Q46 90 44 132" fill="none" stroke="#9E5404" strokeOpacity={0.5} strokeWidth={4} />
                <path d="M-88 130Q-44 146 0 136Q44 146 88 130" fill="none" stroke={p.choli} strokeWidth={13} />
              </g>
            ) : null}
            {who !== "bride" ? (
              <g transform={"translate(" + gx + " " + f1(y) + ")"}>
                <path d="M-54 124Q-58 176 -36 180Q-14 176 -17 124Z M54 124Q58 176 36 180Q14 176 17 124Z" fill={GROOM_SKIN} />
                <path d="M-53 160Q-36 186 -19 160Q-36 170 -53 160Z M53 160Q36 186 19 160Q36 170 53 160Z" fill="#7E4526" />
                <path d="M-66 20L-56 134H-14L-8 20Z M66 20L56 134H14L8 20Z" fill="#CDB98F" />
                <path d="M-57 124H-13M57 124H13" stroke="#A98F5F" strokeWidth={5} />
              </g>
            ) : null}
          </g>
        ) : null}
        <Seat paint={p} />
        {here > 0 ? (
          <g opacity={here}>
            {who !== "bride" ? <g transform={"translate(" + gx + " " + f1(y) + ")"}><Groom p={p} hold={both} marks={marks} /></g> : null}
            {who !== "groom" ? <g transform={"translate(" + bx + " " + f1(y) + ")"}><Bride t={T} p={p} hold={both} marks={marks} /></g> : null}
          </g>
        ) : null}
      </g>
      {/* the family's hands: in, a pause, pat pat, and away */}
      {n > 500 && n < 6400
        ? arms.map(([x, ay, dir, i, c]) => {
            const come = tw(n, 700 + i * 170, 1200, E.outCubic), press = tw(n, 2850 + i * 90, 420, E.inOutCubic), leave = tw(n, 4900 + i * 130, 1100, E.inOutCubic);
            const away = (1 - come) * 560 + leave * 620 + (1 - press) * 40 + (press && !leave ? Math.max(0, Math.sin((n - 3300) / 130 + i)) * 9 : 0);
            const deg = !v && dir > 0 ? (c ? -64 : -34) : c ? -13 : 9;
            return (
              <g key={i} transform={"translate(" + x + " " + ay + ") scale(" + dir + " 1) rotate(" + deg + ") translate(" + f1(-away) + " 0) scale(0.92)"}>
                <Arm skin={["#C07F52", "#9A5A35", "#B27046", "#C68A5C"][i]} sleeve={[p.cloth[1], p.cloth[3], p.cloth[2], p.cloth[4]][i]} trim={i % 2 ? GOLD : p.trim} bangle={["#E8307E", "#17A79E", "#3A3FA8", "#D8262E"][i]} thumb={c ? 1 : -1} />
              </g>
            );
          })
        : null}
      <Burst k={(n - 3250) / 2500} x={350} y={330} r={430} petals={26} />
    </>
  );
}

/** Three sunbeams over the left wall, sliding to the right. */
function Rays({ T, slide, o, g }: { T: number; slide: number; o: number; g: number }) {
  return (
    <g opacity={o}>
      {[0, 1, 2].map((i) => {
        const x = mix(slide, -900, -470) + i * 150 + Math.sin(T / 3400 + i) * 14, w = [120, 66, 96][i];
        return <path key={i} d={"M" + f1(x) + " -900H" + f1(x + w) + "L" + f1(x + w * 1.9 + 760) + " " + (g + 40) + "H" + f1(x + 640) + "Z"} fill="url(#ha-ray)" opacity={[0.9, 0.6, 0.75][i]} />;
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * The whole yard
 * ------------------------------------------------------------------ */
function Aangan({ T, total, theme, W, H, vertical: v, data }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean; data: Record<string, any> }) {
  const p = paintOf(theme);
  const { cx, gy, g, s } = place(W, H, v);
  const go = clamp(T / Math.max(1, total));
  const zoom = (1.05 + (1 - tw(T, 0, 5200, E.inOutCubic)) * -0.05 + go * 0.05).toFixed(4);
  const push = "translate(" + cx + " " + gy + ") scale(" + zoom + ") translate(" + -cx + " " + -gy + ")";
  const dawn = 1 - tw(T, 400, 3000, E.inOutQuad); // the blue shade before the sun is over the wall
  const slide = tw(T, 300, 3900, E.inOutCubic);
  const photoAt = SIT + NAMES_MS + 2500 - 800; // they make room for the photo
  const here = data.photo?.src && T > photoAt ? clamp(1 - tw(T, photoAt, 500) + tw(T, photoAt + 7700, 700)) : tw(T, SIT - 450, 800, E.outCubic);
  const settled = tw(T, 3500, 1500, E.inOutQuad); // the beams start in front of everything and end up behind the swing
  const feet = v ? 385 : 196;
  // the strings: long at the edges, short above the words
  const strings = v
    ? [[26, 700], [84, 350], [150, 150], [232, 90], [330, 60], [434, 40], [540, 52], [646, 40], [750, 60], [848, 90], [930, 150], [996, 350], [1054, 700]]
    : [[1000, 230], [1064, 120], [1140, 60], [1236, 36], [1385, 28], [1534, 36], [1630, 60], [1706, 130], [1776, 260], [1836, 420], [1892, 600], [24, 170], [82, 70], [140, 36], [900, 30], [950, 90]];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => (
            <stop key={i} offset={[0, 0.34, 0.62, 0.88, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id="ha-sun">{stops([0, "#FFF3C4", 0.9], [0.4, "#FFE08A", 0.36], [1, "#FFD36A", 0])}</radialGradient>
        <linearGradient id="ha-ray" x1="0" y1="0" x2="0" y2="1">{stops([0.2, "#FFF6CF", 0], [0.5, "#FFF1B8", 0.44], [1, "#FFE58A", 0.2])}</linearGradient>
        <linearGradient id="ha-brass" x1="0" y1="0" x2="1" y2="0">{stops([0, "#B87518"], [0.35, "#FFDf8E"], [1, "#96580F"])}</linearGradient>
        <linearGradient id="ha-skirt" x1="0" y1="0" x2="1" y2="0.3">{stops([0, "#FFDD55"], [0.5, "#FFC21A"], [1, "#E8920C"])}</linearGradient>
        <linearGradient id="ha-kurta" x1="0" y1="0" x2="1" y2="0.2">{stops([0, "#FFFDF4"], [0.6, "#F7ECD2"], [1, "#D9C294"])}</linearGradient>
        <radialGradient id="ha-puff">{stops([0, "#FFD640", 0.85], [0.5, "#FFC828", 0.5], [1, "#FFC21A", 0])}</radialGradient>
      </defs>
      <rect width={W} height={gy + 6} fill="url(#ha-sky)" />
      <circle cx={cx - (v ? 330 : 360)} cy={gy - 520} r={v ? 400 : 420} fill="url(#ha-sun)" opacity={0.35 + slide * 0.65} />
      <g transform={push}>
        <g transform={"translate(" + cx + " " + gy + ")"}>
          {v ? null : <OpenSide paint={p} />}
          <Haveli paint={p} />
          {v ? <SideWall side={-1} p={p} /> : null}
        </g>
        <Floor W={W} H={H} v={v} paint={p} />
        <g transform={"translate(" + cx + " " + gy + ")"}>
          {/* the left wall's shadow lies across the yard and draws back as the sun climbs */}
          <path d={"M" + -HALF + " " + -TOP + "L" + f1(mix(slide, 420, -250)) + " 0L" + f1(mix(slide, 900, -120)) + " " + (g + 60) + "H-1000V60L" + -HALF + " 0Z"} fill={p.shadow} opacity={0.3} />
          {[[-392, 78, 132], [-262, 92, 158], [152, 84, 122], [258, 74, 150], [-96, 66, 96]].map(([x, w, len], i) => (
            <Dupatta key={i} x={x} w={w} len={len} c={p.cloth[i]} trim={i === 1 ? HALDI : "#FFF0CC"} t={T} i={i} />
          ))}
          <g transform={"translate(0 " + f1(feet - 26) + ") scale(1 " + (v ? 0.34 : 0.22) + ")"}>
            <g transform={"scale(" + (v ? 1.16 : 1.05) * (0.4 + 0.6 * tw(T, 1500, 1900, E.outCubic)) + ") rotate(" + f1((1 - tw(T, 1500, 2200, E.outCubic)) * -50) + ")"} opacity={tw(T, 1500, 900)}>
              <Rangoli paint={p} />
            </g>
          </g>
          <Things p={p} v={v} />
          {settled > 0 ? <Rays T={T} slide={slide} o={0.62 * settled} g={g} /> : null}
        </g>
      </g>
      <g transform={"translate(" + f1(cx - 350 * s) + " " + f1(gy + feet - 850 * s) + ") scale(" + s + ")"}>
        <ellipse cx={380} cy={846} rx={330} ry={26} fill={p.shadow} opacity={0.28} />
        <Swing T={T} p={p} who={seated(data)} here={here} v={v} />
      </g>
      {dawn > 0.01 ? <rect width={W} height={H} fill="#1C1450" opacity={dawn * 0.6} /> : null}
      {settled < 1 ? <g transform={push + " translate(" + cx + " " + gy + ")"}><Rays T={T} slide={slide} o={slide * (1 - settled)} g={g} /></g> : null}
      {/* dust in the light */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = cx + (rnd(i, 1, 51) - 0.5) * 860 + Math.sin(T / 1900 + i) * 40, y = gy - 520 + ((rnd(i, 2, 51) * 900 + T * 0.014 * (0.5 + rnd(i, 3, 51))) % 900);
        return <circle key={i} cx={f1(x)} cy={f1(y)} r={f1(2 + rnd(i, 4, 51) * 3)} fill="#FFF7D0" opacity={(slide * (0.3 + 0.4 * Math.sin(T / 700 + i * 1.3) ** 2)).toFixed(2)} />;
      })}
      {strings.map(([x, len], i) => {
        const order = (i * 5) % strings.length; // not left to right: here, there, one after another
        const d = tw(T, 700 + order * 210, 950, E.outBack);
        const L = len * (v ? H / 1920 : 1);
        return d ? (
          <g key={i} transform={"translate(" + x + " " + f1((d - 1) * (L + 110) - 26) + ") rotate(" + f1(Math.sin(T / 1300 + i * 0.9) * 1.1 + (1 - tw(T, 900 + order * 210, 2200, E.outCubic)) * Math.sin(T / 160) * 2.4) + ")"}>
            <Lari len={L} r={v ? 19 : 17} seed={i} />
          </g>
        ) : null;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const y = ((T / 1000) * (46 + rnd(i, 1, 61) * 50) + rnd(i, 2, 61) * H * 1.4) % (H + 120) - 60;
        return T > 2600 ? <Petal key={i} i={i} x={rnd(i, 3, 61) * W + Math.sin(T / 900 + i * 1.7) * 50} y={y} rot={T * 0.05 * (rnd(i, 4, 61) - 0.3) + i * 70} s={1 + rnd(i, 5, 61) * 0.7} o={0.8 * tw(T, 2600, 900)} /> : null;
      })}
    </svg>
  );
}

/** What stands on the floor: the planter, brass, and bowls of turmeric. */
const Things = React.memo(function Things({ p, v }: { p: Paint; v: boolean }) {
  const at: { tulsi: Pt; urli: Pt; urli2: Pt; bowls: Pt[] } = v
    ? { tulsi: [438, 158, 1.02], urli: [-420, 300, 250], urli2: [-398, 92, 120], bowls: [[418, 330, 1.15], [500, 392, 1.35], [392, 424, 1.2]] }
    : { tulsi: [446, 96, 0.92], urli: [-425, 118, 200], urli2: [-330, 40, 90], bowls: [[404, 156, 0.8], [470, 182, 0.95]] };
  return (
    <g>
      <UrliSide x={at.urli2[0]} y={at.urli2[1]} w={at.urli2[2]} seed={3} />
      <Tulsi x={at.tulsi[0]} y={at.tulsi[1]} s={at.tulsi[2]} p={p} />
      <UrliSide x={at.urli[0]} y={at.urli[1]} w={at.urli[2]} seed={7} />
      {at.bowls.map(([x, y, s], i) => (
        <g key={i} transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
          <ellipse cy={34} rx={50} ry={8} fill="#2A0E33" opacity={0.3} />
          <path d="M-46 0Q-40 34 0 36Q40 34 46 0Z" fill="url(#ha-brass)" />
          <ellipse rx={47} ry={12} fill="#FFE3A0" />
          <path d={i === 1 ? "M-40 0Q-24 -30 0 -32Q24 -30 40 0Q0 12 -40 0Z" : "M-41 1Q0 -13 41 1Q0 13 -41 1Z"} fill={HALDI} />
          <path d={i === 1 ? "M-30 -6Q-18 -26 0 -28Q-10 -14 -30 -6Z" : "M-26 -1Q-6 -8 12 -5Q-4 -1 -26 -1Z"} fill="#FFE98A" />
        </g>
      ))}
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * Scene pieces
 * ------------------------------------------------------------------ */

const RIM: Pt[] = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return [Math.cos(a) * 318, Math.sin(a) * 318, 27]; });
const UrliRim = React.memo(function UrliRim() {
  return (
    <g>
      <defs>
        <radialGradient id="ha-uw" cx="0.42" cy="0.36" r="0.75">{stops([0, "#1A8A90"], [0.6, "#0B5B69"], [1, "#063C4C"])}</radialGradient>
        <linearGradient id="ha-ub" x1="0" y1="0" x2="1" y2="1">{stops([0, "#FFEDB0"], [0.35, "#E9AE42"], [0.7, "#A4660F"], [1, "#F0C060"])}</linearGradient>
      </defs>
      <circle cx={10} cy={26} r={402} fill="#1F0B33" opacity={0.24} />
      <path d="M-392 -46Q-436 0 -392 46L-376 30V-30Z M392 -46Q436 0 392 46L376 30V-30Z" fill="none" stroke="url(#ha-ub)" strokeWidth={20} strokeLinejoin="round" />
      <circle r={392} fill="url(#ha-ub)" />
      <circle r={380} fill="none" stroke="#8A5310" strokeOpacity={0.55} strokeWidth={3} />
      <path d={Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.2832; return ruffle(Math.cos(a) * 367, Math.sin(a) * 367, 7, 5); }).join("")} fill="#8A5310" fillOpacity={0.55} />
      <circle r={352} fill="#7A470C" />
      <circle r={344} fill="url(#ha-uw)" />
    </g>
  );
});
const UrliFlowers = React.memo(function UrliFlowers() {
  return <Flowers pts={RIM} />;
});

/** The date on the water of a brass urli. It lifts off the floor of the yard and tips up to face us. */
function DateUrli({ t, v, theme, date, time, size, from }: { t: number; v: boolean; theme: Theme; date?: string; time?: string; size: number; from: [number, number] }) {
  const up = tw(t, 0, 1900, E.inOutCubic), tip = tw(t, 500, 1500, E.outBack);
  const d = dateParts(date), S = (a: number, b: number) => (v ? a : b);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0, opacity: clamp(t / 350), transform: "translate(" + f1((1 - up) * from[0]) + "px," + f1((1 - up) * from[1]) + "px) scale(" + mix(up, 0.3, 1).toFixed(4) + "," + (mix(up, 0.3, 1) * mix(tip, 0.28, 1)).toFixed(4) + ")" }}>
      <svg width={size} height={size} viewBox="-415 -415 830 830" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <UrliRim />
        {/* ripples: one when the date touches the water, then slow ones */}
        {[0, 1, 2].map((i) => { const q = ((t - 1500 + i * 1300) % 3900) / 3900; return t > 1500 ? <circle key={i} r={f1(40 + q * 290)} fill="none" stroke="#BFF0E6" strokeWidth={4} opacity={(0.2 * (1 - q)).toFixed(2)} /> : null; })}
        <path d="M-250 -170Q-150 -290 10 -306Q-130 -250 -210 -140Z" fill="#D8FFF4" opacity={0.16} />
        <g transform={"rotate(" + f1(t / 420) + ")"}>
          <UrliFlowers />
        </g>
        {Array.from({ length: 26 }, (_, i) => {
          const a = rnd(i, 1, 71) * 6.28 - t / (5200 + rnd(i, 2, 71) * 4000), r = 258 + rnd(i, 3, 71) * 34 + Math.sin(t / 1300 + i) * 7;
          return <Petal key={i} i={i} x={Math.cos(a) * r} y={Math.sin(a) * r} rot={i * 47 + t / 60} s={1.25 + rnd(i, 4, 71) * 0.7} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <div style={{ textAlign: "center", color: "#FFF8E4", fontFamily: theme.fontBody }}>
          <div style={{ fontSize: 44, lineHeight: 1.2, ...rise(t, { start: 1500, dur: 800, dist: 16 }) }}>{d.weekday}</div>
          <Headline t={t} theme={theme} v start={1600} size={S(196, 214)} color="#FFD23E" lineHeight={1.12}>
            {d.day}
          </Headline>
          <Headline t={t} theme={theme} v start={2000} size={S(54, 60)} color="#FFF8E4" lineHeight={1.3}>
            {d.month} {d.year}
          </Headline>
          {prettyTime(time) ? <div style={{ fontSize: S(48, 52), lineHeight: 1.4, ...rise(t, { start: 2400, dur: 800, dist: 16 }) }}>{prettyTime(time)}</div> : null}
        </div>
      </div>
    </div>
  );
}

const WindowDots = React.memo(function WindowDots({ w, h, c }: { w: number; h: number; c: string }) {
  const dots = (r: number, n: number) => [-1, 1].map((s) => Array.from({ length: 13 }, (_, i) => ruffle(w / 2 + s * (w / 2 + 36), h * 0.13 + i * h * 0.068, r, n)).join("")).join("");
  return (
    <g>
      <path d={dots(13, 6)} fill="#FFF3D8" />
      <path d={dots(5, 5)} fill={c} />
    </g>
  );
});
const SillFlowers = React.memo(function SillFlowers({ w, h, m }: { w: number; h: number; m: number }) {
  return <Flowers pts={Array.from({ length: 27 }, (_, i) => [-m + 6 + (i * (w + 2 * m - 12)) / 26, h - 6 + (i % 2) * 6, 21] as Pt)} />;
});

/** A painted window of the haveli; its shutters open on the photo. */
function PhotoWindow({ t, w, h, p, children }: { t: number; w: number; h: number; p: Paint; children: React.ReactNode }) {
  const a = tw(t, 500, 1700, E.inOutCubic) * 1.5; // radians: the leaves turn away from us
  const c = Math.max(0, Math.cos(a)), dip = Math.sin(a) * 0.07;
  const leaf = (s: number) => {
    // u: 0 at the hinge, 1 where the leaves meet; q: 0 top, 1 bottom
    const P = (u: number, q: number) => f1(w / 2 + s * (w / 2) * (1 - u * c)) + " " + f1(h / 2 + (q - 0.5) * h * (1 - u * dip * 2));
    const R = (u0: number, u1: number, q0: number, q1: number) => "M" + P(u0, q0) + "L" + P(u1, q0) + "L" + P(u1, q1) + "L" + P(u0, q1) + "Z";
    return (
      <g key={s}>
        <path d={R(0, 1, 0, 1)} fill={s < 0 ? p.door : p.door2} />
        <path d={R(0.12, 0.88, 0.3, 0.6) + R(0.12, 0.88, 0.64, 0.95)} fill={s < 0 ? p.door2 : p.door} fillOpacity={0.6} stroke={GOLD} strokeWidth={5} />
        <path d={[[0.45, 0.11], [0.795, 0.11]].map(([q, k]) => "M" + P(0.5, q - k) + "Q" + P(0.56, q - k * 0.4) + " " + P(0.8, q) + "Q" + P(0.56, q + k * 0.4) + " " + P(0.5, q + k) + "Q" + P(0.44, q + k * 0.4) + " " + P(0.2, q) + "Q" + P(0.44, q - k * 0.4) + " " + P(0.5, q - k) + "Z").join("")} fill={p.cloth[0]} stroke={GOLD} strokeWidth={5} />
        <path d={[0.45, 0.795].map((q) => R(0.45, 0.55, q - 0.022, q + 0.022)).join("")} fill={HALDI} />
        <path d={R(0.965, 1, 0, 1)} fill={GOLD} />
      </g>
    );
  };
  const arch = cusp(w / 2, h, w, h), m = 74;
  const sway = Math.sin(t / 900) * 10;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={"M" + -m + " " + h + "V" + f1(h * 0.1) + "Q" + -m + " " + -m * 1.1 + " " + m + " " + -m * 1.1 + "H" + (w - m) + "Q" + (w + m) + " " + -m * 1.1 + " " + (w + m) + " " + f1(h * 0.1) + "V" + h + "Z"} fill={p.frame} stroke={p.trim} strokeWidth={12} />
        <path d={"M" + (-m + 20) + " " + h + "V" + f1(h * 0.1) + "Q" + (-m + 20) + " " + (-m * 1.1 + 20) + " " + (m + 8) + " " + (-m * 1.1 + 20) + "H" + (w - m - 8) + "Q" + (w + m - 20) + " " + (-m * 1.1 + 20) + " " + (w + m - 20) + " " + f1(h * 0.1) + "V" + h + "Z"} fill="none" stroke={GOLD} strokeWidth={4} />
        <WindowDots w={w} h={h} c={p.cloth[0]} />
        <path d={arch} fill="none" stroke={p.trim} strokeWidth={26} />
      </svg>
      <div style={{ position: "absolute", inset: 0, clipPath: "path('" + arch + "')" }}>
        {children}
        {c > 0.01 ? (
          <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0 }}>
            {leaf(-1)}
            {leaf(1)}
          </svg>
        ) : null}
      </div>
      <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={arch} fill="none" stroke={GOLD} strokeWidth={8} />
        {/* the sill, a dupatta over it, marigolds along it */}
        <path d={"M40 " + (h + 40) + "H" + (w - 40) + "C" + f1(w - 34 + sway) + " " + (h + 110) + " " + f1(w - 60 + sway) + " " + (h + 150) + " " + f1(w - 48 + sway) + " " + (h + 196) + "Q" + f1(w * 0.72 + sway) + " " + (h + 226) + " " + f1(w * 0.5 + sway) + " " + (h + 200) + "T" + f1(48 + sway) + " " + (h + 196) + "C" + f1(60 + sway) + " " + (h + 150) + " 34 " + (h + 110) + " 40 " + (h + 40) + "Z"} fill={p.cloth[0]} />
        <path d={"M" + f1(w - 50 + sway) + " " + (h + 178) + "Q" + f1(w * 0.72 + sway) + " " + (h + 208) + " " + f1(w * 0.5 + sway) + " " + (h + 182) + "T" + f1(50 + sway) + " " + (h + 178)} fill="none" stroke={GOLD} strokeWidth={9} />
        <path d={"M" + (-m - 26) + " " + (h - 4) + "H" + (w + m + 26) + "L" + (w + m) + " " + (h + 44) + "H" + -m + "Z"} fill={p.lit} />
        <path d={"M" + (-m - 26) + " " + (h - 6) + "H" + (w + m + 26) + "V" + (h + 8) + "H" + (-m - 26) + "Z"} fill={p.trim} />
        <SillFlowers w={w} h={h} m={m} />
      </svg>
    </div>
  );
}

/** A printed cloth let down from the line, with a name on it. */
function Cloth({ t, start, w, h, c, i, reach, children }: { t: number; start: number; w: number; h: number; c: string; i: number; reach: number; children: React.ReactNode }) {
  const o = tw(t, start, 1300, E.outCubic);
  if (!o) return <div style={{ width: w, height: h }} />;
  const b = (k: number) => Math.sin(t / 760 + i * 2 + k) * 9, x = Math.sin(t / 1300 + i) * 7;
  const y = h * o;
  const hem = (dy: number) => "Q" + f1(w * 0.78 + x) + " " + f1(y + dy + 16 + b(1)) + " " + f1(w * 0.52 + x) + " " + f1(y + dy + b(2) * 0.4) + "T" + f1(10 + x) + " " + f1(y + dy + b(3));
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={"M" + -reach + " -" + (reach > 400 ? 26 : 8) + "Q" + w / 2 + " 14 " + (w + reach) + " -" + (reach > 400 ? 26 : 8)} fill="none" stroke="#7A4A22" strokeWidth={5} />
        <path d={"M0 0Q" + w / 2 + " 12 " + w + " 0L" + f1(w - 10 + x) + " " + f1(y + b(0)) + hem(0) + "Z"} fill={c} />
        <path d={[0.14, 0.86].map((k) => "M" + f1(w * k) + " 6Q" + f1(w * k + 14) + " " + f1(y * 0.5) + " " + f1(w * k + x) + " " + f1(y)).join("")} fill="none" stroke="#1F0B33" strokeOpacity={0.14} strokeWidth={22} />
        <path d={"M" + f1(w - 12 + x) + " " + f1(y - 16 + b(0)) + hem(-16)} fill="none" stroke={HALDI} strokeWidth={12} />
        <path d={"M" + f1(w - 14 + x) + " " + f1(y - 32 + b(0)) + hem(-32)} fill="none" stroke="#FFF3D8" strokeWidth={5} strokeDasharray="1 15" strokeLinecap="round" />
        <path d={"M8 22Q" + w / 2 + " 34 " + (w - 8) + " 22"} fill="none" stroke="#FFF3D8" strokeWidth={5} strokeDasharray="1 15" strokeLinecap="round" />
        <path d={[0.04, 0.35, 0.65, 0.96].map((k) => "M" + f1(w * k - 7) + " -14H" + f1(w * k + 7) + "V24H" + f1(w * k - 7) + "Z").join("")} fill="#E9C48A" stroke="#7A4A22" strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", inset: "18px 24px 34px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...fade(t, { start: start + 700, dur: 800 }) }}>{children}</div>
    </div>
  );
}

/** A clean white kurta on the line. It does not stay clean. */
function KurtaOnLine({ t, size, start, reach }: { t: number; size: number; start: number; reach: number }) {
  const hit = [0, 1, 2, 3].map((i) => clamp(tw(t, start + 700 + i * 260, 320, E.outBack), 0, 1.2));
  const sw = Math.sin(t / 700) * 2.2 + hit.reduce((a, _, i) => a + Math.exp(-Math.max(0, t - start - 700 - i * 260) / 240) * (t > start + 700 + i * 260 ? (i % 2 ? -5 : 5) : 0), 0);
  return (
    <svg width={size} height={size * 1.12} viewBox="-100 0 200 224" style={{ overflow: "visible", flex: "0 0 auto", ...fade(t, { start: start - 500, dur: 700 }) }}>
      <path d={"M-900 -30Q0 20 " + reach + " -30"} fill="none" stroke="#7A4A22" strokeWidth={4} />
      <g transform={"rotate(" + f1(sw) + ")"}>
        <path d="M-26 10L-56 24L-106 128L-80 144L-49 88L-62 212Q0 224 62 212L49 88L80 144L106 128L56 24L26 10Q0 26 -26 10Z" fill="#FFFDF6" stroke="#D6C093" strokeWidth={3} strokeLinejoin="round" />
        <path d="M-7 22V104H7V22M-26 10Q0 36 26 10M-49 88L-46 58M49 88L46 58M-52 170L-46 214M52 170L46 214" fill="none" stroke="#D6C093" strokeWidth={3} />
        <path d="M-40 -2H-28V20H-40Z M28 -2H40V20H28Z" fill="#E9C48A" stroke="#7A4A22" strokeWidth={2} />
        <g fill={HALDI}>
          <path d={ruffle(-22, 70, 24 * hit[0], 7) + ruffle(-52, 104, 7 * hit[0], 5) + ruffle(4, 48, 6 * hit[0], 5)} />
          <path d={PRINT} transform={"translate(26 128) rotate(12) scale(" + (1.05 * hit[1]).toFixed(2) + ")"} />
          <path d={ruffle(-24, 168, 19 * hit[2], 6) + ruffle(2, 190, 7 * hit[2], 5)} />
          <path d={ruffle(80, 98, 13 * hit[3], 6) + ruffle(-84, 104, 9 * hit[3], 5) + ruffle(36, 62, 6 * hit[3], 5)} />
        </g>
      </g>
    </svg>
  );
}

/** Everybody throws at once: hands up from the edge, powder over the whole frame, and it settles on the words. */
function ThrowAll({ t, W, H, v, p }: { t: number; W: number; H: number; v: boolean; p: Paint }) {
  const cx = v ? W / 2 : W / 2;
  const arms = v ? [70, 280, 500, 730, 950] : [180, 520, 860, 1200, 1500, 1800];
  const full = Math.min(tw(t, 1150, 900, E.inOutQuad), 1 - tw(t, 2700, 1800, E.inOutQuad)), rest = tw(t, 1500, 600);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ha-rest" x1="0" y1="0" x2={v ? "0" : "1"} y2={v ? "1" : "0"}>{stops([0, "#FFCB33"], [v ? 0.36 : 0.42, "#FFDC66"], [v ? 0.47 : 0.52, "#FFDC66", 0.86], [v ? 0.66 : 0.74, "#FFD450", 0.12], [1, "#FFC933", 0.05])}</linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ha-rest)" opacity={rest} />
      <rect width={W} height={H} fill="#FFCF3E" opacity={full} />
      {t < 3400
        ? Array.from({ length: 18 }, (_, i) => {
            const k = tw(t, 420 + (i % 5) * 70, 1500, E.outCubic), x = (rnd(i, 1, 81) * 1.1 - 0.05) * W;
            return k ? <circle key={i} cx={f1(mix(k, arms[i % arms.length], x))} cy={f1(mix(k, H - 420, H * (0.02 + rnd(i, 2, 81) * 0.9)))} r={f1(k * (v ? 480 : 520) * (0.7 + rnd(i, 3, 81) * 0.6))} fill="url(#ha-puff)" opacity={(1 - tw(t, 2100, 1300, E.inOutQuad)).toFixed(3)} /> : null;
          })
        : null}
      {t < 3300
        ? arms.map((x, i) => {
            const up = tw(t, i * 70, 620, E.outBack), down = tw(t, 1300 + i * 60, 900, E.inOutCubic);
            const y = H - (v ? 330 : 250) - (i % 2) * 70 + (1 - up) * 620 + down * 700;
            return (
              <g key={i} transform={"translate(" + x + " " + f1(y) + ") rotate(" + f1(-90 + ((x - cx) / W) * 34 + (1 - up) * 16) + ") scale(" + (v ? 0.95 : 0.85) + ")"}>
                <Arm skin={["#C07F52", "#9A5A35", "#B27046", "#C68A5C"][i % 4]} sleeve={[p.cloth[0], p.cloth[2], p.cloth[1], p.cloth[3], p.cloth[4]][i % 5]} trim={GOLD} bangle={["#17A79E", "#E8307E", "#FFF0CC"][i % 3]} thumb={i % 2 ? 1 : -1} />
              </g>
            );
          })
        : null}
      {Array.from({ length: 52 }, (_, i) => {
        const s = (t - 420 - (i % 6) * 60) / 1000;
        if (s <= 0) return null;
        // thrown up, then falling like paper: quick up, slow down
        const x0 = arms[i % arms.length], x = x0 + (rnd(i, 1, 91) - 0.5) * W * 0.95 * (1 - Math.exp(-s * 1.5)) + Math.sin(t / 700 + i) * 22;
        const y = H - 420 - (H * (0.35 + rnd(i, 2, 91) * 0.75)) * (1 - Math.exp(-s * 2.6)) + s * s * 6 + s * (46 + rnd(i, 3, 91) * 60);
        const o = i % 6 ? 1 - tw(t, 2300 + (i % 7) * 160, 900) : 0.85;
        return o && y < H + 40 ? <Petal key={i} i={i} o={o} x={x} y={y} rot={i * 40 + t * 0.12 * (rnd(i, 4, 91) - 0.4)} s={1.5 + rnd(i, 5, 91) * 1.3} /> : null;
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The template
 * ------------------------------------------------------------------ */
/** The words' area: the shared one in 9:16, a little shorter; in 16:9 the sky above the low wall. */
function Words({ v, H, gap, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) {
  if (v) return <SkyWords v={v} H={H - 70} gap={gap}>{children}</SkyWords>;
  return <div style={{ position: "absolute", left: 70, width: 850, top: 40, height: 690, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap }}>{children}</div>;
}

const longest = (s: unknown) => String(s ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** What haldiAangan draws; its fields, colours and sample text are in ../haldi-aangan.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => <Aangan T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} data={data} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme);
    const names = [data.brideName, data.groomName].filter(Boolean) as string[];
    const size = nameSize(names, S(names.length > 1 ? 168 : 210, 168), S(944, 860));
    const long = names.join(" & ").length > 24; // then the two names take a line each in the closing
    const body = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: s, lineHeight: 1.35, ...extra });
    const families = [
      [data.brideName, data.brideParents],
      [data.groomName, data.groomParents],
    ].filter((x) => x[1]) as [string, string][];

    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: 5600,
        out: { kind: "fade", dur: 700 },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(8, 8)}>
            <div style={body(S(50, 48), { maxWidth: S(860, 800), ...rise(t, { start: 1500, dur: 900, dist: 20 }) })}>{data.hostLine}</div>
            {data.localTitle ? (
              <Headline t={t} theme={theme} v={v} start={2000} size={nameSize([data.localTitle], S(270, 236), S(880, 800))} color={theme.accent} lineHeight={1.4}>
                {data.localTitle}
              </Headline>
            ) : null}
            <Headline t={t} theme={theme} v={v} start={2500} size={nameSize([longest(data.title)], data.localTitle ? S(96, 88) : S(220, 200), S(880, 800))} color={data.localTitle ? theme.ink : theme.accent} lineHeight={1.3}>
              {data.title}
            </Headline>
          </Words>
        ),
      },
      {
        id: "names",
        label: names.length > 1 ? "The couple" : "Names",
        duration: NAMES_MS,
        in: { kind: "fade", dur: 600 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(2, 4)}>
            {names.map((n, i) => (
              <React.Fragment key={i}>
                {i ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 24, color: theme.accent, fontFamily: "var(--f-playfair)", fontStyle: "italic", fontSize: Math.max(48, size * 0.4), lineHeight: 1, margin: size > 110 ? "-10px 0 -14px" : "12px 0 8px", ...fade(t, { start: 900, dur: 800 }) }}>
                    <span style={{ width: 96, height: 3, borderRadius: 2, background: "currentColor", opacity: 0.75 }} />
                    &amp;
                    <span style={{ width: 96, height: 3, borderRadius: 2, background: "currentColor", opacity: 0.75 }} />
                  </div>
                ) : null}
                <Headline t={t} theme={theme} v={v} start={350 + i * 650} dur={1100} size={size} lineHeight={1.32}>
                  {n}
                </Headline>
              </React.Fragment>
            ))}
            {data.inviteLine ? <div style={body(S(50, 48), { marginTop: 10, maxWidth: S(880, 800), ...rise(t, { start: 1650, dur: 800, dist: 18 }) })}>{data.inviteLine}</div> : null}
          </Words>
        ),
      },
    ];

    if (data.photo?.src)
      scenes.push({
        id: "photo",
        label: "Your photo",
        duration: 5600,
        in: { kind: "slide-up", dur: 1000 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, d, W, H }) => {
          const w = S(700, 560), h = S(960, 760);
          return (
            <div style={{ position: "absolute", left: S((W - w) / 2, 215), top: S(Math.max(250, (H - 1920) / 2 + 270), 130) }}>
              <PhotoWindow t={t} w={w} h={h} p={p}>
                <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} />
              </PhotoWindow>
            </div>
          );
        },
      });

    if (families.length)
      scenes.push({
        id: "families",
        label: "Families",
        duration: 5200,
        in: { kind: "fade", dur: 600 },
        out: { kind: "fade", dur: 700 },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(62, 70)}>
            {families.map(([n, par], i) => (
              <Cloth key={i} t={t} start={150 + i * 550} w={S(880, 790)} h={S(268, 290)} c={["#CE1D66", "#3A3FA8"][i % 2]} i={i} reach={S(900, 72)}>
                {n ? <div style={{ fontFamily: theme.fontDisplay, color: "#FFE07A", fontSize: nameSize([n], par.length > 40 ? 84 : S(112, 108), S(760, 680)), lineHeight: 1.3 }}>{n}</div> : null}
                <div style={body(clamp(Math.floor(S(820, 730) / (par.length * 0.5)), 40, 46), { color: "#FFF9EA", lineHeight: 1.25 })}>{par}</div>
              </Cloth>
            ))}
          </Words>
        ),
      });

    scenes.push(
      {
        id: "date",
        label: "Date",
        duration: 6200,
        in: { kind: "fade", dur: 300 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <SkyWords v={v} H={H + S(70, 0)}>
            <DateUrli t={t} v={v} theme={theme} date={data.weddingDate} time={data.weddingTime} size={S(760, 850)} from={v ? [-420, H - 760] : [470, 440]} />
          </SkyWords>
        ),
      },
      {
        id: "venue",
        label: "Venue & dress code",
        duration: 6000,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 700 },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(40, 76)}>
            <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={150} label="" name={data.venueName} address={data.venueAddress} nameSize={Math.max(S(84, 84), nameSize([data.venueName], S(108, 112), S(820, 780)))} maxWidth={S(920, 830)} />
            {data.dressCode ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: S(34, 40), width: S(900, 820) }}>
                <KurtaOnLine t={t} size={S(200, 210)} start={1900} reach={S(1300, 660)} />
                <div style={body(S(50, 50), { textAlign: "left", maxWidth: S(560, 520), lineHeight: 1.25, paddingTop: 34, textWrap: "balance", ...rise(t, { start: 1500, dur: 900, dist: 18 }) })}>{data.dressCode}</div>
              </div>
            ) : null}
          </Words>
        ),
      },
      {
        id: "close",
        label: "Closing",
        duration: 7400,
        in: { kind: "fade", dur: 300 },
        render: ({ t, W, H }) => (
          <>
            <ThrowAll t={t} W={W} H={H} v={v} p={p} />
            <Words v={v} H={H} gap={S(20, 24)}>
              <Headline t={t} theme={theme} v={v} start={2400} size={S(116, 108)} color="#6B0F3A" lineHeight={1.3}>
                {data.closingLine}
              </Headline>
              <DiamondRule t={t} start={3000} width={S(320, 340)} color="#B4124F" />
              <div style={{ fontFamily: theme.fontDisplay, color: "#B4124F", fontSize: nameSize(long ? names : [names.join(" & ")], S(76, 72), S(900, 800)), lineHeight: 1.35, ...rise(t, { start: 3200, dur: 900, dist: 20 }) }}>{long ? names.map((n, k) => <div key={k}>{n + (k < names.length - 1 ? " &" : "")}</div>) : names.join(" & ")}</div>
              {data.rsvp ? <div style={body(S(44, 42), { color: "#6B0F3A", ...fade(t, { start: 3700, dur: 900 }) })}>{data.rsvp}</div> : null}
            </Words>
          </>
        ),
      }
    );
    return scenes;
  },
};
