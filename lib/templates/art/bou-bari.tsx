import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { Stars } from "@/components/illustrated";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Bou Bari, "the wedding house" (2026-12-24): the illustrated Bengali wedding, successor of Shubho Bibaho, whose Bengali
   words it reuses unchanged. One painted place at dusk: the courtyard of an old Kolkata rajbari, its thakurdalan (the
   raised hall behind multi-foil arches) with an iron balcony and green louvred shutters above. We look out through a
   shuttered window; it opens, then the shutters across the courtyard open one after another, lamplight falls down the
   steps and a white alpana paints itself on the red floor. A prajapati, the butterfly of Bengali wedding cards, flies
   from scene to scene.
   Names: shubho drishti, the first look: the bride lowers two betel leaves from before her face (both are seen from
   three-quarters behind, no features drawn; topor, mukut and hands say it). The date sits inside her bangles, white
   shankha and red pola. Bou Bhaat is a feast on a banana leaf. The hall is lit and full of flowers, with no idol. */

const BN = "var(--f-bengali)";
const GOLD = "#E8B44C", GOLD_LIT = "#FFE7A3", GOLD_DARK = "#9A6420", SHOLA = "#FFFDF6", POLA = "#C4182A", SKIN = "#A9673F";

type Three = [string, string, string];
type Paint = {
  sky: string[]; glow: string; stars: number; night: string; dim: number;
  trim: string; lit: string; stone: string; shade: string; green: Three; iron: string;
  hall: Three; lamp: string; floor: Three; leaf: Three; far: string; wing: string;
};
const PAINT: Record<string, Paint> = {
  sindur: { sky: ["#2A0510", "#6A0E1A", "#AE261F", "#E86A30", "#FFBE6C"], glow: "#FFC871", stars: 0.7, night: "#3A0713", dim: 0.6, trim: "#FFF3DA", lit: "#FFDFB2", stone: "#E8AE80", shade: "#99483E", green: ["#6BA878", "#2F6E50", "#143C2C"], iron: "#2A1018", hall: ["#B4492C", "#F0A24E", "#5E1420"], lamp: "#FFDE94", floor: ["#C43A2A", "#8E1B1C", "#3E0810"], leaf: ["#8CB45A", "#4C8A44", "#1D4A2E"], far: "#7A1A1E", wing: "#FFD777" },
  sabuj: { sky: ["#03140F", "#0A3125", "#1B5A41", "#7F9750", "#F4CF7C"], glow: "#FFE19A", stars: 0.7, night: "#04211A", dim: 0.6, trim: "#FFFAE6", lit: "#FBEAC2", stone: "#DCBE8C", shade: "#77684A", green: ["#4FA07A", "#12614A", "#053428"], iron: "#0A2620", hall: ["#A2542C", "#EDB058", "#4A2418"], lamp: "#FFE49C", floor: ["#A83A28", "#722018", "#28100E"], leaf: ["#A5C765", "#4F9149", "#16472F"], far: "#134434", wing: "#FFDE8A" },
  nishi: { sky: ["#030818", "#081838", "#153365", "#465F98", "#D8A48E"], glow: "#F2C79A", stars: 1, night: "#060E28", dim: 0.5, trim: "#FBF3E4", lit: "#D9D3DE", stone: "#979ABB", shade: "#3B4474", green: ["#5E9C98", "#1F5C68", "#0B2F40"], iron: "#0A1230", hall: ["#A85334", "#F5B35A", "#4A1C30"], lamp: "#FFDF92", floor: ["#8E2A3C", "#55152E", "#1A0820"], leaf: ["#6FA477", "#2F6E5E", "#103A44"], far: "#12295A", wing: "#FFD98A" },
  sakal: { sky: ["#FFF6E6", "#FEEBD5", "#FBD9BE", "#F5C0A2", "#FFE2B0"], glow: "#FFFBE6", stars: 0, night: "#C99A86", dim: 0.18, trim: "#FFFFFF", lit: "#FFFCF4", stone: "#F3DEC6", shade: "#C48E7A", green: ["#86BE98", "#3F8A66", "#256048"], iron: "#4A2A2A", hall: ["#E39A74", "#FBD29A", "#B2604E"], lamp: "#FFE9AE", floor: ["#D9503C", "#B92E2C", "#8A1A20"], leaf: ["#A9CF74", "#62A255", "#337449"], far: "#E8B8A0", wing: "#D3202F" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.sindur;

/* ---------- Time: the backdrop follows the scenes, so their lengths are written once ---------- */
const LEN = { title: 5800, names: 7200, photo: 4600, families: 4500, date: 5800, venue: 4600, reception: 4800, close: 6200 };
const OUT = 700;
/** When each scene starts. A photo adds 2.5 s to the names and photo scenes (lib/project.ts). */
function clock(d: Record<string, any>) {
  const extra = d.photo?.src ? 2500 : 0;
  const at: Record<string, number> = { title: 0 };
  let c = LEN.title - OUT;
  const add = (id: keyof typeof LEN, more = 0) => { at[id] = c; c += LEN[id] + more - OUT; };
  add("names", extra);
  if (extra) add("photo", extra);
  if (d.brideParents || d.groomParents) add("families");
  add("date");
  add("venue");
  if (d.showReception !== false && d.receptionDate) add("reception");
  return at;
}

/* ---------- Small tools: shapes as path strings, so a hundred of them are one element ---------- */
type Stop = [number, string, number?];
function Grad({ stops, down, round, ...a }: { stops: Stop[]; down?: boolean; round?: boolean } & React.SVGProps<any>) {
  const c = stops.map(([o, col, op = 1], i) => <stop key={i} offset={o} stopColor={col} stopOpacity={op} />);
  return round ? <radialGradient {...a}>{c}</radialGradient> : <linearGradient x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"} {...a}>{c}</linearGradient>;
}
/** Shapes painted one over the other: [colour, path, opacity, line width]; with a line width it is a line, else filled. */
type Shape = [string, string, number?, number?];
const Ink = ({ of }: { of: Shape[] }) => <>{of.map(([c, d, o, w], i) => (w ? <path key={i} d={d} fill="none" stroke={c} strokeWidth={w} strokeOpacity={o} strokeLinecap="round" strokeLinejoin="round" /> : <path key={i} d={d} fill={c} fillOpacity={o} />))}</>;
const box = (x: number, y: number, w: number, h: number) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z";
const disc = (x: number, y: number, r: number, ry = r) => "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(ry) + " 0 1 1 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(ry) + " 0 1 1 " + f1(-2 * r) + " 0Z";
const all = (xs: number[], f: (x: number, i: number) => string) => xs.map(f).join("");
const upto = (n: number) => Array.from({ length: n }, (_, i) => i);
/** A multi-foil arch: x its centre, y its foot, s up to the spring, r the rise above it. */
const foil = (x: number, y: number, w: number, s: number, r: number, n = 7) => {
  const P = (i: number) => { const a = Math.PI * (1 - i / n); return [x + (Math.cos(a) * w) / 2, y - s - Math.sin(a) * r]; };
  let d = "M" + f1(x - w / 2) + " " + f1(y) + "V" + f1(y - s);
  for (let i = 1; i <= n; i++) {
    const [a, b] = P(i - 1), [c, e] = P(i), R = Math.hypot(c - a, e - b) * 0.54;
    d += "A" + f1(R) + " " + f1(R) + " 0 0 1 " + f1(c) + " " + f1(e);
  }
  return d + "V" + f1(y) + "Z";
};
/** A pointed petal from a foot, `a` degrees from upright. */
const petal = (x: number, y: number, a: number, len: number, w: number) => {
  const r = (a * Math.PI) / 180, s = Math.sin(r), c = Math.cos(r);
  const p = (u: number, v: number) => f1(x + u * c + v * s) + " " + f1(y + u * s - v * c);
  return "M" + p(0, 0) + "C" + p(-w, len * 0.35) + " " + p(-w * 0.8, len * 0.7) + " " + p(0, len) + "C" + p(w * 0.8, len * 0.7) + " " + p(w, len * 0.35) + " " + p(0, 0) + "Z";
};
/** Flowers on a string between two points, hanging by `sag`: tuberose buds with marigolds between them. */
function swag(x1: number, y1: number, x2: number, y2: number, sag: number, r: number) {
  const n = Math.max(2, Math.round((Math.hypot(x2 - x1, y2 - y1) + sag * 1.1) / (r * 1.7)));
  const out = ["", "", ""];
  for (let i = 0; i <= n; i++) {
    const k = i / n, kind = i % 6 === 3 ? 1 : i % 6 === 0 ? 2 : 0;
    out[kind] += disc(mix(k, x1, x2), mix(k, y1, y2) + Math.sin(k * Math.PI) * sag, kind ? r * 1.25 : r * 0.82);
  }
  return out;
}
const Flowers = ({ of, edge }: { of: string[][]; edge?: string }) => <Ink of={[...(edge ? [[edge, of.map((s) => s[0]).join(""), 1, 5] as Shape] : []), [SHOLA, of.map((s) => s[0]).join("")], ["#F08A24", of.map((s) => s[1]).join("")], ["#D4202E", of.map((s) => s[2]).join("")]]} />;

/* ---------- The house: x = 0 at its middle, y = 0 on the courtyard floor, 850 tall ---------- */
const PAIRS = [-610, -390, -150, 150, 390, 610];
const COLS = PAIRS.flatMap((c) => [c - 16, c + 16]);
const BAYS: [number, number][] = [[0, 232], [-270, 172], [270, 172], [-500, 152], [500, 152]];
const ARCHES = BAYS.map(([x, w]) => foil(x, -84, w, 262, w > 200 ? 112 : 96, w > 200 ? 9 : 7)).join("");
const WINDOWS = [-542, -458, -314, -226, -76, 0, 76, 226, 314, 458, 542];
const WW = 52, WY = -520, WH = 128; // a window: its width, its foot, the height of its shutters
/** The stained-glass fan over a window: `n` panes round a half circle; returns one path per colour. */
function fan(x: number, y: number, r: number, ry: number, n: number) {
  const out = ["", "", ""];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n);
    out[i % 3] += "M" + f1(x) + " " + f1(y) + "L" + f1(x + Math.cos(a) * r) + " " + f1(y - Math.sin(a) * ry) + "A" + f1(r) + " " + f1(ry) + " 0 0 1 " + f1(x + Math.cos(b) * r) + " " + f1(y - Math.sin(b) * ry) + "Z";
  }
  return out;
}
const FANS = WINDOWS.map((x) => fan(x, WY - WH, WW / 2, WW / 2, 5));
const GLASS = ["#D8322E", "#F2B33A", "#2E8C6A"];
const CREST = "M-168 -752C-150 -798 -112 -770 -92 -796C-78 -836 -34 -850 0 -850C34 -850 78 -836 92 -796C112 -770 150 -798 168 -752Z";
const RAIL = Array.from({ length: 58 }, (_, i) => { const x = -638 + i * 22; return "M" + x + " -558V-508M" + (x + 11) + " -555a8 8 0 1 1 -0.1 0M" + (x + 3) + " -510Q" + (x + 11) + " -536 " + (x + 19) + " -510"; }).join("");

const House = React.memo(function House({ p }: { p: Paint }) {
  const bal = upto(60).map((i) => -649 + i * 22).filter((x) => Math.abs(x) > 172 && PAIRS.every((c) => Math.abs(x - c) > 24));
  return (<g>
      <defs><Grad id="bb-wall" x1="0" y1="0" x2="1" y2="0.3" stops={[[0, p.lit], [0.55, p.stone], [1, p.shade]]} />
        <Grad id="bb-low" down stops={[[0, p.stone], [0.3, p.lit], [1, p.stone]]} />
        <Grad id="bb-hall" gradientUnits="userSpaceOnUse" cx={0} cy={-230} r={560} round stops={[[0, p.hall[1]], [0.34, p.hall[0]], [1, p.hall[2]]]} />
        <Grad id="bb-shadow" down stops={[[0, p.hall[2], 0.85], [1, p.hall[2], 0]]} /></defs>
      {/* inside the hall: a second row of arches, red pillars, flowers */}
      <rect x={-660} y={-480} width={1320} height={396} fill="url(#bb-hall)" />
      <Ink of={[[p.hall[1], BAYS.map(([x, w]) => foil(x, -100, w * 0.62, 190, 70)).join(""), 0.75], [p.hall[2], BAYS.map(([x, w]) => foil(x, -100, w * 0.52, 186, 62)).join(""), 0.5], [p.lamp, foil(0, -100, 118, 188, 64), 0.75],
          [p.hall[2], box(-660, -100, 1320, 16), 0.75]]} />
      <Flowers of={[...[-44, -22, 0, 22, 44].map((x) => swag(x, -346 + Math.abs(x) * 0.5, x, -190 - Math.abs(x) * 1.4, 0, 4.6)), ...[-270, 270, -500, 500].flatMap((x) => [-34, 34].map((d) => swag(x + d, -330, x + d, -210, 0, 4.4)))]} />
      <rect x={-660} y={-480} width={1320} height={120} fill="url(#bb-shadow)" />
      {/* the front wall with its five arches */}
      <path fillRule="evenodd" fill="url(#bb-low)" d={box(-660, -505, 1320, 421) + ARCHES} />
      <path d={ARCHES} fill="none" stroke={p.shade} strokeWidth={13} strokeOpacity={0.4} />
      <path d={ARCHES} fill="none" stroke={p.trim} strokeWidth={6} />
      <Ink of={[
          // stucco in the spandrels
          [p.trim, all(PAIRS, (x) => disc(x, -418, 19) + upto(8).map((i) => petal(x, -418, i * 45, 31, 6)).join(""))], [p.shade, all(PAIRS, (x) => disc(x, -418, 9)), 0.55],
          // columns: shaft, light, shadow; base and capital
          [p.stone, all(COLS, (x) => box(x - 11, -322, 22, 224))], [p.trim, all(COLS, (x) => box(x - 9, -322, 6, 224))], [p.shade, all(COLS, (x) => box(x + 5, -322, 6, 224) + box(x - 1, -318, 1.5, 214)), 0.7],
          [p.lit, all(COLS, (x) => "M" + (x - 11) + " -318C" + (x - 12) + " -330 " + (x - 19) + " -334 " + (x - 17) + " -346H" + (x + 17) + "C" + (x + 19) + " -334 " + (x + 12) + " -330 " + (x + 11) + " -318Z")],
          [p.shade, all(COLS, (x) => petal(x - 7, -320, -14, 21, 4) + petal(x + 7, -320, 14, 21, 4)), 0.55], [p.trim, all(COLS, (x) => box(x - 13, -324, 26, 5) + disc(x - 13, -340, 5) + disc(x + 13, -340, 5))],
          [p.trim, all(PAIRS, (x) => box(x - 38, -356, 76, 11) + box(x - 36, -102, 72, 10))], [p.stone, all(PAIRS, (x) => box(x - 38, -92, 76, 10) + box(x - 34, -110, 68, 8))], [p.shade, all(PAIRS, (x) => box(x - 34, -345, 68, 4)), 0.4],
          // the entablature
          [p.shade, box(-660, -470, 1320, 6), 0.35], [p.trim, all(upto(66), (i) => box(-656 + i * 20, -486, 11, 9))]]} />
      {/* upstairs */}
      <rect x={-660} y={-718} width={1320} height={214} fill="url(#bb-wall)" />
      <Ink of={[[p.shade, box(-660, -716, 1320, 20), 0.4], [p.trim, all(PAIRS, (x) => box(x - 19, -716, 38, 200)), 0.75], [p.shade, all(PAIRS, (x) => box(x + 12, -716, 7, 200) + box(x - 8, -690, 3, 130) + box(x + 2, -690, 3, 130)), 0.45],
          [p.trim, all(WINDOWS, (x) => "M" + (x - 33) + " " + WY + "V" + (WY - WH) + "a33 33 0 0 1 66 0V" + WY + "Z")], [p.shade, all(WINDOWS, (x) => box(x - 33, WY - WH - 2, 66, 4)), 0.5],
          [p.hall[2], all(WINDOWS, (x) => box(x - WW / 2, WY - WH, WW, WH))], ...GLASS.map((c, k): Shape => [c, FANS.map((f) => f[k]).join(""), 0.9]),
          // the cornice, the balustrade on the roof, the crest and its urns
          [p.trim, box(-660, -736, 1320, 14) + box(-660, -782, 1320, 9) + all(PAIRS, (x) => box(x - 21, -784, 42, 52))], [p.stone, box(-660, -722, 1320, 6) + box(-660, -742, 1320, 6)],
          [p.lit, all(bal, (x) => "M" + (x - 3) + " -774C" + (x - 10) + " -756 " + (x - 7) + " -748 " + (x - 5) + " -742H" + (x + 5) + "C" + (x + 7) + " -748 " + (x + 10) + " -756 " + (x + 3) + " -774Z")],
          [p.shade, all(PAIRS, (x) => box(x + 12, -782, 9, 46)), 0.4],
          [p.lit, all(PAIRS, (x) => "M" + (x - 7) + " -784L" + (x - 5) + " -792C" + (x - 19) + " -800 " + (x - 17) + " -816 " + (x - 12) + " -820H" + (x + 12) + "C" + (x + 17) + " -816 " + (x + 19) + " -800 " + (x + 5) + " -792L" + (x + 7) + " -784Z" + petal(x, -820, 0, 20, 7))]]} />
      <path d={CREST} fill="url(#bb-wall)" stroke={p.trim} strokeWidth={8} />
      <Ink of={[[p.trim, disc(0, -797, 34) + petal(-60, -768, -76, 58, 9) + petal(60, -768, 76, 58, 9) + petal(-46, -776, -40, 34, 7) + petal(46, -776, 40, 34, 7) + petal(0, -852, 0, 30, 10)], [p.shade, disc(0, -797, 27), 0.6],
          [p.trim, upto(8).map((i) => petal(0, -797, i * 45, 24, 7)).join("")], [GOLD, disc(0, -797, 7)],
          // the balcony slab on its brackets
          [p.shade, all(upto(33), (i) => "M" + (-650 + i * 40) + " -494h16l-4 13h-6Z"), 0.75], [p.trim, box(-660, -508, 1320, 9)], [p.stone, box(-660, -499, 1320, 6)]]} />
      {/* the plinth and the steps */}
      <rect x={-660} y={-84} width={1320} height={84} fill="url(#bb-low)" />
      <Ink of={[[p.trim, box(-660, -86, 1320, 9)], [p.shade, box(-660, -77, 1320, 7) + box(-660, -8, 1320, 8), 0.4], [p.shade, all([-600, -520, -440, 440, 520, 600], (x) => box(x - 30, -60, 60, 42)), 0.22]]} />
      {upto(6).map((i) => {
        const a = 340 + i * 17, y = -84 + i * 14;
        return <Ink key={i} of={[[i % 2 ? p.lit : p.trim, box(-a, y, a * 2, 5)], [i < 3 ? p.stone : p.lit, box(-a, y + 5, a * 2, 9)], [p.shade, box(-a, y + 5, a * 2, 9), 0.28]]} />;
      })}
      <Flowers of={[...[-500, -270, 270, 500].map((x) => swag(x - 110, -482, x + 110, -482, 26, 5)), swag(-150, -482, 0, -482, 24, 5), swag(0, -482, 150, -482, 24, 5), ...[-116, 116].map((x) => swag(x, -346, x, -232, 0, 5)), ...[-184, 184, -356, 356].map((x) => swag(x, -346, x, -260, 0, 5))]} />
    </g>); });

/** One leaf of a small shutter, hinged at x = 0 and reaching to the right. */
const LEAF = (() => { const w = WW / 2; return { frame: box(0, 0, w, WH), slats: upto(13).map((i) => box(4, 7 + i * 9, w - 8, 4)).join(""), dark: upto(13).map((i) => box(4, 11 + i * 9, w - 8, 3.5)).join("") }; })();
const Leaf = React.memo(function Leaf({ p }: { p: Paint }) { return <Ink of={[[p.green[1], LEAF.frame], [p.green[0], LEAF.slats], [p.green[2], LEAF.dark]]} />; });

/** What changes on the house: the shutters swing open one after another and the lamps come on behind them. */
function HouseLife({ T, p }: { T: number; p: Paint }) {
  const hall = tw(T, 1500, 2600, E.inOutQuad);
  return (<g>
      <defs><Grad id="bb-lamp" round stops={[[0, "#FFF6D2", 0.95], [0.25, p.lamp, 0.6], [1, p.lamp, 0]]} /></defs>
      <path d={"M-660 0V-782H-168" + CREST.slice(1).replace("Z", "") + "H660V0Z"} fill={p.night} opacity={f1((1 - hall) * 10 * p.dim) === "0.0" ? 0 : (1 - hall) * p.dim} />
      <circle cx={0} cy={-250} r={330} fill="url(#bb-lamp)" opacity={hall * (0.5 + 0.04 * Math.sin(T / 420))} />
      {[-270, 270, -500, 500].map((x, i) => {
        const on = tw(T, 2100 + i * 350, 900, E.outCubic);
        return (<g key={x} transform={"translate(" + x + " -400)"}>
            <path d="M0 -40V0M-14 4H14" stroke={GOLD_DARK} strokeWidth={3} /><circle cy={24} r={74} fill="url(#bb-lamp)" opacity={on * 0.85} />
            <path d="M-12 4C-22 22 -12 44 0 50C12 44 22 22 12 4Z" fill={p.lamp} fillOpacity={0.35 + on * 0.6} stroke={GOLD} strokeWidth={2} />
          </g>); })}
      <Chandelier on={hall} p={p} />
      {WINDOWS.map((x, i) => {
        const start = 1700 + ((i * 5) % 11) * 400, o = tw(T, start, 1100, E.inOutCubic), sx = Math.cos(o * 2.05);
        return (<g key={x}>
            <rect x={x - WW / 2} y={WY - WH} width={WW} height={WH} fill={p.lamp} opacity={o} />
            <path d={"M" + (x - WW / 2) + " " + (WY - WH) + "a26 26 0 0 1 52 0Z"} fill={p.lamp} opacity={o * 0.35} />
            {[-1, 1].map((s) => (<g key={s} transform={"translate(" + (x + (s * WW) / 2) + " " + (WY - WH) + ") scale(" + (-s * sx).toFixed(3) + " 1)"}><Leaf p={p} /></g>))}
          </g>); })}
      <path d={RAIL} fill="none" stroke={p.iron} strokeWidth={2.6} />
      <path d="M-660 -561H660M-660 -509H660" stroke={p.iron} strokeWidth={5} /><path d="M-660 -563H660" stroke={GOLD} strokeWidth={2} />
    </g>); }

/** The glass chandelier in the middle arch. */
const Chandelier = React.memo(function Chandelier({ on, p }: { on: number; p: Paint }) {
  const cups: [number, number][] = [[-48, -372], [-27, -384], [0, -360], [27, -384], [48, -372]];
  return (<g>
      <path d={"M0 -434V-352" + cups.map(([x, y]) => "M0 -352Q" + x * 0.9 + " -336 " + x + " " + (y + 8)).join("")} fill="none" stroke={GOLD} strokeWidth={3} />
      <circle cx={0} cy={-372} r={120} fill="url(#bb-lamp)" opacity={on * 0.8} />
      <path d={cups.map(([x, y]) => "M" + (x - 8) + " " + (y - 8) + "C" + (x - 12) + " " + (y + 4) + " " + (x - 6) + " " + (y + 9) + " " + x + " " + (y + 9) + "C" + (x + 6) + " " + (y + 9) + " " + (x + 12) + " " + (y + 4) + " " + (x + 8) + " " + (y - 8) + "Z").join("")} fill={on > 0.5 ? "#FFF8DC" : p.lamp} stroke={GOLD} strokeWidth={1.5} />
      <path d={[-40, -28, -14, 0, 14, 28, 40].map((x) => petal(x, -344 + Math.abs(x) * -0.4, 180, 20 - Math.abs(x) * 0.18, 3.4)).join("")} fill="#F4FBFF" fillOpacity={0.9} />
    </g>); });

/* ---------- The alpana: rice paste on the red floor, drawn flat in a circle of radius 100 ---------- */
const turn = (n: number, f: (a: number) => string) => upto(n).map((i) => f((i * 360) / n)).join("");
const at = (a: number, r: number): [number, number] => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
const creeper = (r: number, n: number) => { let d = ""; for (let i = 0; i <= n * 8; i++) { const [x, y] = at((i * 360) / (n * 8), r + Math.sin((i / 8) * Math.PI * 2) * 3); d += (i ? "L" : "M") + f1(x) + " " + f1(y); } return d; };
const ALPANA: { line?: string; fill?: string; w?: number }[] = [
  { fill: disc(0, 0, 5) + turn(12, (a) => petal(...at(a, 7), a, 15, 3.4)) },
  { line: disc(0, 0, 25) + disc(0, 0, 28), w: 1 },
  { line: turn(16, (a) => petal(...at(a, 29), a, 22, 6)), w: 1.1, fill: turn(16, (a) => petal(...at(a, 32), a, 13, 2.2) + disc(...at(a + 11.25, 49), 1.5)) },
  { line: disc(0, 0, 55) + disc(0, 0, 71), w: 1.1 },
  { line: creeper(63, 14), w: 1, fill: turn(28, (a) => petal(...at(a, a % 24 > 10 ? 62 : 64), a + 60, 7, 2)) },
  { line: turn(20, (a) => petal(...at(a, 72), a, 23, 8.5)), w: 1.2, fill: turn(20, (a) => petal(...at(a, 75), a, 13, 3) + disc(...at(a + 9, 91), 1.9)) },
];
const Alpana = React.memo(function Alpana({ k }: { k: number }) { return (<g fill="#FFFDF5" stroke="#FFFDF5" strokeLinecap="round">
      {ALPANA.map((r, i) => {
        const q = clamp(k * 7.5 - i * 1.3), e = E.outCubic(q);
        if (!q) return null;
        return (<g key={i}>
            {r.line ? <path d={r.line} fill="none" strokeWidth={r.w} pathLength={1} strokeDasharray={q < 1 ? "1 1" : undefined} strokeDashoffset={q < 1 ? 1 - q : undefined} /> : null}
            {r.fill ? <path d={r.fill} stroke="none" opacity={e} transform={q < 1 ? "scale(" + mix(e, 0.92, 1).toFixed(3) + ")" : undefined} /> : null}
          </g>); })}
    </g>); });

/* ---------- In front of the steps ---------- */
/** One banana leaf, from its foot at 0,0 to its tip: a bent blade, the light half, the midrib. */
const BLADES: [number, number, number][] = [[-62, 300, 0], [58, 310, 0], [-30, 350, 1], [30, 340, 1], [-86, 230, 1], [84, 220, 1], [-4, 380, 0]];
const Banana = React.memo(function Banana({ p }: { p: Paint }) { return (<g>
      <path d="M-24 0C-20 -90 -17 -150 -12 -210H13C17 -150 21 -90 26 0Z" fill={p.leaf[0]} />
      <path d="M8 0C10 -90 8 -150 5 -210H13C17 -150 21 -90 26 0Z M-12 0C-9 -80 -8 -140 -6 -200L-3 -200C-4 -140 -5 -80 -6 0Z" fill={p.leaf[2]} fillOpacity={0.45} />
      {BLADES.map(([a, len, dark], i) => {
        const s = a < 0 ? -1 : 1, m = Math.abs(a) / 90, x = s * len * (0.25 + 0.65 * m), y = -len * (1 - m * 0.75), cx = s * len * 0.18 * m, cy = -len * 1.02;
        const w = 40, spine = "M0 0Q" + f1(cx) + " " + f1(cy) + " " + f1(x) + " " + f1(y);
        const side = (k: number) => "Q" + f1(cx + k * w * 1.25) + " " + f1(cy + (k * s > 0 ? -1 : 1) * w * 0.6 * m) + " " + f1(x) + " " + f1(y);
        const nicks = [0.4, 0.55, 0.7, 0.83].map((k) => {
          const q = 1 - k, px = 2 * q * k * cx + k * k * x, py = 2 * q * k * cy + k * k * y;
          return "M" + f1(px) + " " + f1(py) + "l" + f1(-s * 7 + s * 20 * m) + " " + f1(26 - m * 6); }).join("");
        return (<g key={i} transform="translate(0 -196)">
            <path d={"M0 0" + side(-1) + "Q" + f1(cx + w * 1.25) + " " + f1(cy + (s > 0 ? -1 : 1) * w * 0.6 * m) + " 0 0Z"} fill={dark ? p.leaf[2] : p.leaf[1]} />
            <path d={spine + "Q" + f1(cx - s * w * 0.9) + " " + f1(cy + w * 0.4 * m) + " 0 0Z"} fill={dark ? p.leaf[1] : p.leaf[0]} fillOpacity={0.75} />
            <path d={nicks} stroke={p.leaf[2]} strokeOpacity={0.5} strokeWidth={2.5} />
            <path d={spine} fill="none" stroke={p.leaf[0]} strokeWidth={4} />
          </g>); })}
    </g>); });
/** The mangal ghat: a brass pot with mango leaves, a green coconut and a red cloth. */
const Ghat = React.memo(function Ghat() { return (<g>
      <ellipse cx={4} cy={0} rx={64} ry={11} fill="#000" opacity={0.28} />
      <Ink of={[["#2E6B34", [-74, -48, -24, 24, 48, 74].map((a) => petal(0, -92, a, 66, 12)).join("")], ["#5C9C46", [-61, -36, 0, 36, 61].map((a) => petal(0, -92, a, 58, 9)).join("")], ["#7FB04C", disc(0, -132, 30, 34)],
          ["#B4D478", disc(-9, -142, 13, 17), 0.8], ["#8A5A2A", "M-6 -166L0 -190L7 -166Z"], [GOLD_DARK, "M-26 -2H26L20 -14H-20Z"], [GOLD, "M-34 -88H34L26 -76C66 -66 68 -20 26 -8H-26C-68 -20 -66 -66 -26 -76Z"],
          [GOLD_LIT, "M-34 -88H34L32 -83H-32Z M-44 -58C-40 -66 -34 -70 -26 -72C-34 -56 -36 -34 -28 -18C-46 -26 -50 -44 -44 -58Z"], [GOLD_DARK, "M26 -76C66 -66 68 -20 26 -8C44 -26 44 -58 20 -76Z", 0.6],
          [POLA, "M-14 -58C-6 -66 6 -66 14 -58L3 -42L18 -24H-18L-3 -42Z"]]} />
    </g>); });

/* ---------- The butterfly ---------- */
const WING = "M0 -4C-8 -34 -44 -56 -58 -38C-66 -22 -44 0 0 2Z", WING2 = "M0 2C-22 4 -44 16 -36 36C-26 50 -6 30 0 6Z";
function Prajapati({ x, y, s, a, flap, c }: { x: number; y: number; s: number; a: number; flap: number; c: string }) {
  const half = (<Ink of={[["#5A0E18", WING + WING2], [c, "M-4 -7C-14 -30 -42 -48 -53 -36C-57 -24 -40 -6 -4 -2Z M-3 5C-20 8 -38 18 -31 33C-23 42 -8 27 -3 9Z"], [c === POLA || c === "#D3202F" ? "#FFD777" : POLA, "M-14 -13C-22 -28 -38 -36 -44 -31C-46 -22 -34 -13 -14 -13Z M-12 13C-20 15 -28 21 -26 28C-20 32 -13 23 -12 13Z"], ["#FFFFFF", disc(-49, -30, 2.4) + disc(-46, -21, 2) + disc(-31, 30, 2) + disc(-36, -25, 4)]]} />);
  return (<g transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(a) + ") scale(" + s.toFixed(2) + ")"}>
      <g transform={"scale(" + flap.toFixed(3) + " 1)"}>{half}</g>
      <g transform={"scale(" + (-flap).toFixed(3) + " 1)"}>{half}</g>
      <path d="M0 -14C4 -8 4 14 0 24C-4 14 -4 -8 0 -14Z" fill="#3A0A12" />
      <path d="M-1 -12C-4 -24 -10 -30 -16 -31M1 -12C4 -24 10 -30 16 -31" fill="none" stroke="#3A0A12" strokeWidth={1.8} strokeLinecap="round" />
    </g>); }
/** Where it rests in each scene: x, y, size, lean. */
function flight(T: number, W: number, H: number, v: boolean, c: Record<string, number>, close: number) {
  const roof = H - (v ? 380 + 735 : 170 + 660), cx = v ? 540 : 1420;
  const stops: [number, number, number, number, number][] = [[-9e3, W / 2 - (v ? 150 : 190), H * 0.44, 1.7, -16], [1500, cx + 250, roof + 10, 1.25, 14]];
  const go = (id: string, x: number, y: number, s: number, a: number) => { if (c[id] != null) stops.push([c[id] + 500, x, y, s, a]); };
  go("names", cx + 4, H - (v ? 940 : 830), 1.2, 10);
  go("photo", v ? 158 : 210, v ? 176 : 130, v ? 1.2 : 1.5, -20);
  go("families", cx - 262, roof + 34, 1.2, -10);
  go("date", v ? 856 : 800, v ? H / 2 - 725 + (H - 1920) * -0.12 : 130, 1.5, 26);
  go("venue", cx + 268, roof + 34, 1.2, 12);
  go("reception", cx - 262, roof + 34, 1.2, -10);
  stops.push([close + 600, cx - (v ? 238 : 214), roof + 52, 1.35, 16]);
  let i = stops.length - 1;
  while (i > 0 && T < stops[i][0]) i--;
  const a = stops[Math.max(0, i - 1)], b = stops[i], k = i ? tw(T, b[0], 1900, E.inOutCubic) : 1, air = Math.sin(k * Math.PI);
  return {
    x: mix(k, a[1], b[1]) + Math.sin(T / 230) * 16 * air, y: mix(k, a[2], b[2]) - air * 90 + Math.sin(T / 310) * (3 + 14 * air), s: mix(k, a[3], b[3]), a: mix(k, a[4], b[4]) + air * 22 * Math.sign(b[1] - a[1]),
    flap: air > 0.02 ? 0.35 + 0.65 * Math.abs(Math.cos(T / 95)) : 0.72 + 0.28 * Math.cos(T / 520),
  };
}

/* ---------- Big louvred shutters: the window we look out of, and the photo's window ---------- */
const Shutter = React.memo(function Shutter({ w, h, p }: { w: number; h: number; p: Paint }) {
  const m = w * 0.11, half = h / 2, n = Math.max(5, Math.round((half - m * 1.5) / 58)), step = (half - m * 1.5) / n;
  const rows = [0, 1].flatMap((b) => upto(n).map((i) => m + b * (half - m * 0.5) + i * step));
  return (<Ink of={[[p.green[1], box(0, 0, w, h)], [p.green[0], box(0, 0, w, 6) + box(0, 0, 7, h) + box(m, half - m * 0.12, w - 2 * m, 5)],
        [p.green[2], box(m - 5, m - 5, w - 2 * m + 10, half - m * 1.5 + 10) + box(m - 5, half + m * 0.5 - 5, w - 2 * m + 10, half - m * 1.5 + 10) + box(w - 5, 0, 5, h)], [p.green[1], all(rows, (y) => box(m, y + 1, w - 2 * m, step * 0.7))],
        [p.green[0], all(rows, (y) => box(m, y + 1, w - 2 * m, step * 0.2))], [p.green[1], box(w / 2 - 6, m, 12, half - m * 1.5) + box(w / 2 - 6, half + m * 0.5, 12, half - m * 1.5)], [GOLD_DARK, disc(w - m * 0.5, half, 15)],
        [GOLD, disc(w - m * 0.5, half, 12)], [GOLD_LIT, disc(w - m * 0.5 - 3, half - 4, 5)]]} />); });
/** Both leaves of a window w x h; `o` 0 = closed, 1 = folded back against the wall. */
function Leaves({ w, h, o, p }: { w: number; h: number; o: number; p: Paint }) {
  const a = o * 2.05, sx = Math.cos(a), sk = Math.sin(a) * 7;
  return (<>
      {[1, -1].map((s) => (<g key={s} transform={(s > 0 ? "" : "translate(" + w + " 0) scale(-1 1) ") + "scale(" + sx.toFixed(4) + " 1) skewY(" + (sx > 0 ? -sk * 0.35 : sk * 0.35).toFixed(2) + ")"}>
          <Shutter w={w / 2} h={h} p={p} />
          {o > 0.02 ? <path d={box(0, 0, w / 2, h)} fill="#000" opacity={0.3 * Math.sin(a)} /> : null}
        </g>))}
    </>); }

/** The window the photo is seen through: a cream moulding, a stained-glass fan above, a sill with flowers. */
const WindowFrame = React.memo(function WindowFrame({ x, y, w, h, m, p }: { x: number; y: number; w: number; h: number; m: number; p: Paint }) {
  const c = x + w / 2, r = w / 2, ry = w * 0.27, g = fan(c, y - 16, r - 6, ry - 6, 9), arc = (d: number) => "M" + f1(x - d) + " " + f1(y - 16) + "a" + f1(r + d) + " " + f1(ry + d) + " 0 0 1 " + f1(w + 2 * d) + " 0";
  return (<g>
      <path fillRule="evenodd" fill="url(#bb-low)" stroke={p.shade} strokeOpacity={0.5} strokeWidth={3} d={arc(m) + "V" + (y + h + 10) + "H" + (x - m) + "Z" + box(x, y, w, h)} />
      <path d={arc(0) + "Z"} fill={p.hall[2]} />
      <Ink of={GLASS.map((col, i): Shape => [col, g[i]])} />
      <path d={arc(0) + "Z" + upto(8).map((i) => { const a = Math.PI * ((i + 1) / 9); return "M" + f1(c) + " " + f1(y - 16) + "L" + f1(c + Math.cos(a) * r) + " " + f1(y - 16 - Math.sin(a) * ry); }).join("") + "M" + f1(c - r * 0.42) + " " + f1(y - 16) + "a" + f1(r * 0.42) + " " + f1(ry * 0.42) + " 0 0 1 " + f1(r * 0.84) + " 0"} fill="none" stroke={p.trim} strokeWidth={6} />
      <Ink of={[[p.trim, box(x - 6, y - 20, w + 12, 20) + box(x - m - 26, y + h, w + 2 * m + 52, 22)], [p.shade, box(x - m - 14, y + h + 22, w + 2 * m + 28, 12), 0.8], [p.trim, turn(9, (a) => petal(c, y - ry - 48, a, 34, 9))], [GOLD, disc(c, y - ry - 48, 11)]]} />
      <path d={arc(m - 9) + "V" + (y + h) + "M" + (x - m + 9) + " " + (y - 16) + "V" + (y + h)} fill="none" stroke={p.trim} strokeWidth={5} />
    </g>); });
/** A white cloth with a red border (lal paar), unrolled from its middle: the couple's names are written on it. */
function LalPaar({ x, y, w, k }: { x: number; y: number; w: number; k: number }) {
  const h = 128, a = x - (w / 2) * k, d = w * k;
  return k > 0.02 ? <Ink of={[["#000", box(a + 6, y + 10, d, h), 0.22], ["#FFFAEF", box(a, y, d, h)], [POLA, box(a, y, d, 17) + box(a, y + h - 17, d, 17)], [GOLD, box(a, y + 20, d, 3) + box(a, y + h - 23, d, 3)], ["#D9C39B", disc(a, y + h / 2, 9, h / 2 + 5) + disc(a + d, y + h / 2, 9, h / 2 + 5)]]} /> : null;
}

/* ---------- The place ---------- */
const Strings = React.memo(function Strings({ W, edge }: { W: number; edge?: string }) {
  return <Flowers edge={edge} of={[[26, 330], [66, 210], [W - 26, 350], [W - 66, 230]].map(([x, h]) => swag(x, 50, x, h, 0, 11))} />;
});

function Place({ T, total, theme, W, H, v, data }: { T: number; total: number; theme: Theme; W: number; H: number; v: boolean; data: Record<string, any> }) {
  const p = paintOf(theme), c = clock(data), close = total - LEN.close;
  const k = v ? 0.86 : 0.76, cx = v ? 540 : 1420, y = H - (v ? 380 : 170);
  const go = clamp(T / Math.max(1, total));
  const push = "translate(" + cx + " " + y + ") scale(" + (k * (1 + go * 0.06)).toFixed(4) + ")";
  const on = tw(T, 1800, 3200, E.inOutQuad), open = tw(T, 500, 2100, E.inOutCubic), fl = flight(T, W, H, v, c, close);
  const ends = tw(T, close, 2600, E.inOutQuad);
  const ay = v ? H - 186 : H - 78, ar = v ? 4.7 : 4.4;
  return (<svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs><Grad id="bb-sky" down stops={p.sky.map((s, i): Stop => [[0, 0.3, 0.56, 0.84, 1][i], s])} />
        <Grad id="bb-floor" down stops={[[0, p.floor[0]], [0.45, p.floor[1]], [1, p.floor[2]]]} />
        <Grad id="bb-glow" round stops={[[0, p.glow, 0.85], [0.5, p.glow, 0.3], [1, p.glow, 0]]} />
        <Grad id="bb-pool" down stops={[[0, p.lamp, 0.55], [1, p.lamp, 0]]} />
        <Grad id="bb-cloud" down stops={[[0.1, p.sky[3]], [1, p.sky[3], 0]]} /></defs>
      <rect width={W} height={y + 4} fill="url(#bb-sky)" />
      {p.stars ? <g opacity={p.stars * (0.3 + 0.7 * on)}><Stars W={W} H={H} n={70} /></g> : null}
      <ellipse cx={cx} cy={y - 560} rx={v ? 820 : 900} ry={v ? 520 : 480} fill="url(#bb-glow)" opacity={0.75 + 0.2 * ends} />
      {[[-160, 640, 1.2, 0.008], [W * 0.6, 720, 1.35, -0.006]].map(([x, up, s, sp], i) => (<path key={i} transform={"translate(" + f1(x + T * sp) + " " + f1(y - up) + ") scale(" + s + ")"} fill="url(#bb-cloud)" opacity={0.5} d="M0 0C40 -26 92 -22 120 -10C150 -46 226 -48 262 -18C300 -34 356 -26 380 0C420 2 440 12 452 20H-60C-44 10 -24 2 0 0Z" />))}
      {v ? null : <Garden y={y} p={p} />}
      <g transform={push}><House p={p} /><HouseLife T={T} p={p} /></g>
      {/* the red floor, the lamplight on it */}
      <rect y={y} width={W} height={H - y} fill="url(#bb-floor)" />
      <path d={upto(v ? 9 : 17).map((i) => { const x = (i - (v ? 4 : 11)) * 116; return "M" + f1(cx + x) + " " + y + "L" + f1(cx + x * 2.7) + " " + H; }).join("") + [0.12, 0.32, 0.62].map((q) => "M0 " + f1(y + (H - y) * q) + "H" + W).join("")} stroke={p.floor[2]} strokeOpacity={0.35} strokeWidth={3} fill="none" />
      <path d={BAYS.map(([x, w]) => { const a = cx + (x - w / 2) * k, b = cx + (x + w / 2) * k, e = cx + (x - w / 2) * k * 1.7, f = cx + (x + w / 2) * k * 1.7; return "M" + f1(a) + " " + y + "H" + f1(b) + "L" + f1(f) + " " + f1(H - 40) + "H" + f1(e) + "Z"; }).join("")} fill="url(#bb-pool)" opacity={on * (0.75 + 0.25 * ends)} />
      <g transform={"translate(" + cx + " " + ay + ") scale(" + ar + " " + ar * (v ? 0.36 : 0.19) + ")"} opacity={0.95}><Alpana k={Math.round(tw(T, 1500, 4300, E.inOutQuad) * 400) / 400} /></g>
      {[-1, 1].map((s) => (<g key={s} transform={"translate(" + (cx + s * (v ? 446 : 430)) + " " + (y + (v ? 56 : 26)) + ") scale(" + (v ? s : s * 0.8) + " " + (v ? 1 : 0.8) + ")"}>
          <g transform={"rotate(" + (Math.sin(T / 1500 + s) * 0.9).toFixed(2) + ")"}><Banana p={p} /></g>
          <g transform="translate(-34 26)"><Ghat /></g>
        </g>))}
      {c.venue != null && T > c.venue ? GUESTS.map(([from, to, down, s, col, trim, man], i) => {
        const q = tw(T, c.venue + 200 + i * 260, 2900, E.outQuad), walk = q < 1 ? Math.abs(Math.sin(q * 15)) * 7 : 0;
        return <g key={i} transform={"translate(" + f1(cx + mix(q, from, to) * (v ? 1 : 0.9)) + " " + f1(y + down * (v ? 1 : 0.7) - walk) + ") scale(" + s * (v ? 1 : 0.86) + ")"} opacity={clamp(q * 8)}><Guest man={man} c={col} trim={trim} /></g>;
      }) : null}
      {/* the eave we stand under */}
      <Ink of={[[p.green[1], box(0, 0, W, 40)], [p.green[0], all(upto(3), (i) => box(0, 4 + i * 12, W, 3))], [p.green[2], all(upto(3), (i) => box(0, 10 + i * 12, W, 4))], [p.green[1], all(upto(Math.ceil(W / 36)), (i) => petal(i * 36 + 18, 38, 180, 30, 14))], [GOLD, box(0, 38, W, 4)]]} />
      <Strings W={W} edge={p.stars ? undefined : "#CBA170"} />
      {open < 1 ? <g transform={"translate(0 -20) scale(1 " + ((H + 40) / H).toFixed(4) + ")"}><Leaves w={W} h={H} o={open * 0.766} p={p} /></g> : null}
      <Prajapati {...fl} c={p.wing} />
      {ends ? <Prajapati {...fl} x={mix(ends, W + 120, cx + (v ? 238 : 214))} y={fl.y - Math.sin(ends * Math.PI) * 150} a={-16 + (1 - ends) * -30} c={p.wing === POLA ? GOLD : "#FF7A5C"} /> : null}
    </svg>); }
/** 16:9 only: the garden wall beside the house, trees behind it. */
const Garden = React.memo(function Garden({ y, p }: { y: number; p: Paint }) {
  const palm = (x: number, h: number, s: number) => "M" + (x - 5 * s) + " " + y + "Q" + (x + 10) + " " + (y - h / 2) + " " + x + " " + (y - h) + "h" + 7 * s + "Q" + (x + 24) + " " + (y - h / 2) + " " + (x + 10 * s) + " " + y + "Z" + [-100, -70, -35, 0, 35, 70, 100].map((a) => petal(x + 2, y - h, a, 74 * s, 10 * s)).join("");
  return (<Ink of={[[p.far, palm(66, 215, 0.62) + palm(150, 185, 0.5) + upto(15).map((i) => disc(i * 64, y - 112 - rnd(i, 1, 4) * 24, 62, 44)).join(""), 0.7], [p.stone, box(0, y - 120, 940, 120)], [p.trim, box(0, y - 128, 940, 12)],
        [p.shade, box(0, y - 116, 940, 7) + all(upto(9), (i) => foil(60 + i * 104, y - 14, 62, 44, 26, 5)), 0.35], [p.shade, box(0, y - 116, 940, 116), 0.25]]} />); });

/* ---------- People, all from behind ---------- */
/** A guest walking in: a woman in a sari with flowers in her bun, or a man in a panjabi. 300 tall, feet at 0,0. */
const Guest = React.memo(function Guest({ man, c, trim }: { man?: boolean; c: string; trim: string }) {
  return man ? (<Ink of={[["#000", disc(0, 0, 46, 7), 0.25], ["#F6E9D2", "M-24 -110L-22 -6H-3L0 -100L3 -6H22L24 -110Z"], ["#4A1A14", box(-24, -7, 20, 7) + box(4, -7, 20, 7)], [c, "M-32 -236Q0 -250 32 -236C44 -214 46 -170 44 -128L33 -126L32 -90Q0 -80 -32 -90L-33 -126L-44 -128C-46 -170 -44 -214 -32 -236Z"], ["#000", "M-32 -236C-44 -214 -46 -170 -44 -128L-33 -126L-32 -90L-20 -86C-24 -150 -22 -200 -16 -240Z", 0.16], [trim, "M-32 -98Q0 -88 32 -98V-90Q0 -80 -32 -90Z M20 -240L34 -234L6 -130L-6 -96L-16 -98Z"], [SKIN, disc(-38, -120, 7, 9) + disc(38, -120, 7, 9) + box(-9, -258, 18, 20)], ["#24120F", disc(0, -272, 21, 24)]]} />) : (<Ink of={[["#000", disc(0, 0, 58, 8), 0.25], [SKIN, "M-34 -196C-44 -176 -46 -150 -36 -132L-26 -138L-24 -190Z M34 -196C46 -176 48 -150 38 -130L27 -136L24 -190Z" + box(-8, -238, 16, 22)], [c, "M-26 -222Q0 -232 26 -222C38 -206 36 -170 28 -150C40 -100 52 -40 56 -4Q0 8 -54 -4C-50 -50 -40 -100 -28 -150C-36 -170 -38 -206 -26 -222Z"], ["#000", "M-26 -222C-38 -206 -36 -170 -28 -150C-40 -100 -50 -50 -54 -4L-30 0C-26 -60 -20 -110 -14 -150C-20 -180 -20 -206 -14 -226Z", 0.16], [trim, "M-52 -16Q0 -4 54 -16L56 -4Q0 8 -54 -4Z M-28 -220L-14 -226C10 -190 26 -120 30 -58L12 -54C6 -120 -8 -180 -28 -220Z"], ["#24120F", disc(0, -250, 20, 22) + disc(0, -236, 14, 12)], [SHOLA, upto(9).map((i) => disc(Math.cos(i * 0.7) * 15, -236 + Math.sin(i * 0.7) * 13, 3.6)).join("")]]} />); });
/** Where the guests come from and stop, across the courtyard: from, to, down the floor, size. */
const GUESTS: [number, number, number, number, string, string, boolean?][] = [
  [-760, -214, 34, 0.8, "#1F6B5A", GOLD], [-850, -300, 52, 0.86, "#F3E4C6", "#B3202E", true], [780, 206, 36, 0.8, "#E9A23A", "#A01828"], [870, 292, 54, 0.86, "#7C2450", GOLD], [960, 372, 74, 0.92, "#D9C8A0", "#22604C", true],
];

/** The groom's topor: tiers of cut shola pith, white on white with gold. Foot at 0,0, 200 tall. */
const Topor = React.memo(function Topor() {
  const rows = upto(6).map((i) => ({ y: -10 - i * 27, w: 58 - i * 8.4, n: 7 - Math.floor(i * 0.8) }));
  const tassel = (x: number, y: number) => "M" + x + " " + y + "v44" + upto(4).map((i) => disc(x, y + 10 + i * 10, 4)).join("") + turn(12, (a) => petal(x, y + 58, a, 15, 3));
  return (<g stroke="#CDB489" strokeWidth={1.3}>
      <path d="M-60 0C-60 -56 -38 -126 0 -186C38 -126 60 -56 60 0Q0 20 -60 0Z" fill="url(#bb-shola)" />
      {rows.map((r, i) => (<g key={i}>
          <path d={upto(r.n).map((k) => { const u = (k / (r.n - 1)) * 2 - 1; return petal(u * r.w * 0.92, r.y + (1 - u * u) * 9, u * 24, 37 - i * 2.4, 11 - i * 0.9); }).join("")} fill={i % 2 ? "#FFFEFA" : "#F5EBD6"} />
          <path d={upto(r.n).map((k) => { const u = (k / (r.n - 1)) * 2 - 1; return disc(u * r.w * 0.92, r.y - 10 + (1 - u * u) * 9, 3.1 - i * 0.2); }).join("")} fill={i % 2 ? POLA : GOLD} stroke="none" />
        </g>))}
      <path d="M-65 6Q0 28 65 6L62 -18Q0 3 -62 -18Z" fill="#FFFEFA" /><path d="M-64 2Q0 24 64 2M-62 -13Q0 8 62 -13" fill="none" stroke={GOLD} strokeWidth={3.4} />
      <path d={upto(9).map((i) => { const u = i / 4 - 1; return disc(u * 56, -5 + (1 - u * u) * 10.5, 3.6); }).join("")} fill={POLA} stroke="none" />
      <path d={turn(10, (a) => petal(0, -190, a, 13, 3))} fill="#FFFEFA" />
      <circle cx={0} cy={-190} r={5} fill={GOLD} stroke="none" />
      <path d={tassel(-62, 4) + tassel(62, 4)} fill="#FFFEFA" />
    </g>); });
/** The bride's mukut: a tall crown of cut shola, two rows of peaks with gold wire and red dots. Foot at 0,0, 150 tall. */
const PEAKS: [number, number, number][] = [[-80, 66, 21], [80, 66, 21], [-54, 88, 25], [54, 88, 25], [-19, 118, 25], [19, 118, 25], [-66, 62, 21], [66, 62, 21], [-36, 84, 25], [36, 84, 25], [0, 116, 30]];
const Mukut = React.memo(function Mukut() { return (<g stroke="#C7AC7E" strokeWidth={1.3}>
      {PEAKS.map(([a, len, w], i) => (<g key={i} transform={"rotate(" + a + ") translate(0 -22)"}>
          <path d={petal(0, 0, 0, len, w)} fill={i < 6 ? "#EFE2C8" : "#FFFEFA"} />
          <path d={petal(0, 4, 0, len * 0.8, w * 0.62) + petal(0, 8, 0, len * 0.46, w * 0.34)} fill="none" stroke={GOLD} strokeWidth={2.2} />
          <path d={disc(0, -len * 0.62, 4) + disc(-w * 0.4, -len * 0.3, 2.6) + disc(w * 0.4, -len * 0.3, 2.6)} fill={POLA} stroke="none" />
          <path d={turn(8, (b) => petal(0, -len - 3, b, 9.5, 2.6))} fill="#FFFEFA" />
        </g>))}
      <path d="M-56 12C-48 -36 48 -36 56 12C36 -10 -36 -10 -56 12Z" fill="#FFFEFA" /><path d="M-49 0C-38 -29 38 -29 49 0" fill="none" stroke={GOLD} strokeWidth={3.4} />
      <path d={upto(9).map((i) => { const u = i / 4 - 1; return disc(u * 42, -21 + u * u * 15, 3.2); }).join("")} fill={POLA} stroke="none" />
    </g>); });
const GARLAND = [swag(368, 478, 420, 480, 150, 7.5), swag(372, 478, 412, 480, 118, 6)];
/** The groom, turned towards her. Feet at y = 866. */
const Groom = React.memo(function Groom() { return (<g>
      <ellipse cx={250} cy={866} rx={132} ry={13} fill="#000" opacity={0.32} />
      <Ink of={[["#7E1626", "M168 858C170 842 214 842 220 862Z M262 862C268 842 318 842 326 856C322 866 276 868 262 862Z"], [GOLD, "M168 858h52v5h-52Z M262 860l64 -4v6l-64 4Z"]]} />
      {/* dhoti, its pleats and red-and-gold border */}
      <Ink of={[["url(#bb-silk)", "M170 640C160 720 150 790 152 846Q194 862 236 850L250 730L262 850Q310 862 346 842C342 770 330 700 322 640Z"],
        ["#BFA175", "M186 700C180 760 174 810 176 850M206 700C204 760 200 806 202 852M282 700C290 760 292 806 290 852M302 700C314 760 318 806 318 848M250 690V740", 0.7, 3],
        [POLA, "M152 834Q194 850 238 838L236 851Q194 863 152 847Z M261 838Q310 850 345 830L346 843Q310 863 262 851Z"], [GOLD, "M152 830Q194 846 238 834M261 834Q310 846 345 826", 1, 3]]} />
      {/* far arm, panjabi */}
      <Ink of={[["url(#bb-silk)", "M194 382C168 396 158 440 154 500C152 540 156 570 164 596L190 590C186 560 188 530 192 500L208 410Z"], [SKIN, "M164 598C162 616 170 630 180 628C190 624 192 608 189 594Z"],
        [GOLD, "M160 580L188 575L190 592L164 598Z"], ["url(#bb-silk)", "M200 374Q246 354 292 376C316 392 322 424 320 464L316 540C322 600 330 648 336 692Q250 714 158 692C166 640 174 590 176 540L172 452C172 410 180 384 200 374Z"],
        ["#8E6A48", "M200 374C180 384 172 410 172 452L176 540C174 590 166 640 158 692L190 698C198 600 204 480 200 374Z", 0.28],
        ["#C99A45", upto(26).map((i) => petal(196 + (i % 5) * 26 + (Math.floor(i / 5) % 2) * 12, 440 + Math.floor(i / 5) * 42, 0, 13, 4)).join(""), 0.8], [GOLD, "M158 692Q250 714 336 692L333 670Q250 690 162 670Z"]]} />
      <path d="M160 682Q250 702 335 682" fill="none" stroke={POLA} strokeWidth={5} strokeDasharray="2 10" strokeLinecap="round" /><path d="M246 362V470" stroke="#C6A877" strokeWidth={2.5} />
      {/* the red silk chador over one shoulder */}
      <Ink of={[["#B01A2C", "M200 372Q214 362 232 360C260 430 292 540 306 652L266 664C250 550 226 450 200 372Z"], [GOLD, "M200 372C226 450 250 550 266 664M232 360C260 430 292 540 306 652", 1, 5], [GOLD, "M264 648L305 637L309 662L267 674Z"]]} />
      {/* neck, head from behind, turned a little to her */}
      <Ink of={[[SKIN, "M226 326H270V368Q248 384 226 368Z"], ["#5E3220", "M226 326H270V346Q248 356 226 344Z", 0.4]]} />
      <path d="M208 376Q246 352 288 376L282 360Q246 342 214 360Z" fill="#FFF8E8" stroke={GOLD} strokeWidth={3} />
      <Ink of={[[SKIN, "M232 268H290C300 290 300 322 284 340C270 350 250 348 240 340Z"], ["#22110F", "M200 262H280C284 286 280 296 276 312C274 338 262 344 246 344C218 344 200 316 200 262Z"]]} />
      <ellipse cx={281} cy={306} rx={8.5} ry={13} fill="#BC7A4E" />
      <g transform="translate(244 276) rotate(5)"><Topor /></g>
      {/* near arm, holding her garland of tuberoses */}
      <Flowers of={GARLAND} />
      <Ink of={[["url(#bb-silk)", "M288 384C314 392 324 430 328 470C340 482 356 478 378 468L390 494C366 514 330 522 310 508C294 480 284 440 278 410Z"],
        ["#8E6A48", "M278 410C284 440 294 480 310 508C330 522 366 514 390 494L385 482C360 498 332 502 320 492C304 460 298 430 294 400Z", 0.25], [GOLD, "M372 471L386 465L398 490L384 497Z"],
        [SKIN, "M386 466C402 456 420 460 424 470C426 482 412 494 396 491Z"]]} />
    </g>); });
const LEAFPAN = "M0 0C-10 -8 -50 -10 -50 -58C-50 -98 -18 -116 0 -148C18 -116 50 -98 50 -58C50 -10 10 -8 0 0Z"; // a betel leaf, stalk at 0,0
/** The bride but for her arm: Banarasi, mukut, veil. */
const Bride = React.memo(function Bride() { return (<g>
      <ellipse cx={612} cy={866} rx={176} ry={15} fill="#000" opacity={0.32} />
      <Ink of={[["url(#bb-sari)", "M552 532C530 620 482 750 452 858Q606 890 786 860C750 750 696 624 664 532Z"],
        ["#5E0A18", "M572 560C552 660 520 770 500 868M596 560C586 660 572 770 562 874M620 560C626 660 640 770 646 874M642 560C664 660 700 770 722 866", 0.55, 4],
        [GOLD, upto(30).map((i) => { const r = Math.floor(i / 6), c = (i % 6) - 2.5; return petal(610 + c * (22 + r * 9) + (r % 2) * 9, 622 + r * 40, 0, 17, 5.5); }).join("")], [GOLD, "M462 822Q606 852 774 824L786 860Q606 890 452 858Z"],
        ["#8E1020", "M459 834Q606 864 778 836M455 850Q606 880 783 852", 1, 4]]} />
      <path d="M457 842Q606 872 781 844" fill="none" stroke="#8E1020" strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" />
      <Ink of={[["#B51428", "M556 420Q606 398 652 420C672 450 670 500 664 540Q606 552 550 540C544 500 540 450 556 420Z"], [SKIN, "M582 372H626V420Q604 434 582 420Z"], [GOLD, "M582 404Q604 420 626 404M578 416Q604 436 630 416", 1, 5],
        [SKIN, "M554 330C548 360 554 386 576 396L620 380L610 312Z"]]} />
      <circle cx={612} cy={346} r={48} fill="#22110F" />
      <circle cx={630} cy={368} r={31} fill="#331A16" />
      <path d={upto(14).map((i) => disc(630 + Math.cos((i / 14) * 6.283) * 33, 368 + Math.sin((i / 14) * 6.283) * 32, 7)).join("")} fill={SHOLA} />
      <g transform="translate(600 318) rotate(-7)"><Mukut /></g>
      {/* the veil, over head and back */}
      <Ink of={[["url(#bb-veil)", "M566 356C560 310 584 288 616 290C656 294 674 326 672 366C692 450 744 600 764 736Q690 766 606 744C598 640 598 520 590 446C584 410 570 390 566 356Z"],
        [GOLD_LIT, upto(16).map((i) => petal(626 + (i % 4) * 26 + Math.floor(i / 4) * 5 - 14, 480 + Math.floor(i / 4) * 66 + (i % 2) * 20, 0, 12, 4)).join(""), 0.85],
        [GOLD, "M764 736Q690 766 606 744C598 640 598 520 590 446C584 410 570 390 566 356C560 310 584 288 616 290C656 294 674 326 672 366C692 450 744 600 764 736Z", 1, 8]]} />
      <path d="M752 722Q690 746 617 728" fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" /><path d={upto(5).map((i) => disc(560 - i * 1.5, 372 + i * 9, 4.6)).join("")} fill={SHOLA} />
    </g>); });
/** Her forearm with shankha, pola and gold; the hand holds the leaves. Elbow at 0,0, hand at 0,-122. */
const Forearm = React.memo(function Forearm() { return (<g>
      <Ink of={[[SKIN, "M-15 6C-18 -40 -12 -84 -9 -108H12C16 -84 18 -40 16 4Q0 18 -15 6Z"], ["#5E3220", "M8 -108H12C16 -84 18 -40 16 4L8 8Z", 0.35]]} />
      <path d="M-13 -58H16M-11 -88H14" stroke={GOLD} strokeWidth={6} /><path d="M-13 -67H15.5" stroke={POLA} strokeWidth={9} /><path d="M-12 -78H15" stroke="#FFFFFF" strokeWidth={10} /><path d="M-12 -99H13" stroke={POLA} strokeWidth={5} /><path d="M-13 -106C-18 -122 -14 -138 0 -140C15 -140 18 -122 12 -106Z" fill={SKIN} />
    </g>); });
/** Shubho drishti, the first look: `k` 0 = her face behind the leaves, 1 = lowered. */
function FirstLook({ t, k, rim }: { t: number; k: number; rim: string }) {
  const a = 12 - k * 62, breath = Math.sin(t / 1100);
  return (<>
      <defs><Grad id="bb-shola" stops={[[0, "#D9C39B"], [0.45, "#FFFDF6"], [1, "#EADCC0"]]} />
        <Grad id="bb-silk" stops={[[0, "#D2B98F"], [0.45, "#FFF9EB"], [0.8, "#F3E4C6"], [1, "#D9C096"]]} />
        <Grad id="bb-sari" stops={[[0, "#8E1020"], [0.35, "#DB2236"], [0.65, "#B51428"], [1, "#6A0A1A"]]} />
        <Grad id="bb-veil" down stops={[[0, "#E22C3E", 0.94], [0.4, "#D22236", 0.84], [1, "#C01A30", 0.62]]} />
        <Grad id="bb-pan" stops={[[0, "#3E8A3E"], [0.5, "#5FAE4E"], [1, "#2A6A34"]]} /></defs>
      <g transform={"translate(-30 " + f1(breath * 1.2) + ")"}><Groom /></g>
      <g transform="translate(44 0)">
      <Bride />
      <g transform={"translate(520 522) rotate(" + f1(a) + ")"}>
        {/* the leaves turn in her hand, so they stay upright as the arm goes down */}
        <g transform={"translate(0 -128) rotate(" + f1(-a * 0.62 + breath * 1.5) + ")"}>
          {[26, -16].map((r, i) => (<g key={r} transform={"rotate(" + r + ")"}>
              <path d={LEAFPAN} fill="url(#bb-pan)" stroke="#1F5229" strokeWidth={2.5} />
              <path d="M0 14V-140M0 -20Q-28 -34 -38 -62M0 -20Q28 -34 38 -62M0 -44Q-20 -62 -24 -90M0 -44Q20 -62 24 -90" fill="none" stroke={i ? "#BFE08A" : "#A5CE78"} strokeWidth={2.6} strokeLinecap="round" />
            </g>))}
        </g>
        <Forearm />
      </g>
      <Ink of={[["#B51428", "M562 420C540 432 520 470 506 512C502 530 520 542 536 532C556 512 576 484 586 456Z"], [GOLD, "M514 492L546 512L536 532C520 542 502 530 506 512Z"], [rim, "M672 366C692 450 740 590 760 716", 0.6, 4]]} />
      </g>
    </>); }

/* ---------- Shankha and pola: the date sits inside her bangles ---------- */
const CARVE = turn(48, (a) => petal(...at(a, 372), a, 30, 8)), CARVE2 = turn(48, (a) => disc(...at(a + 3.75, 398), 3));
function Bangles({ t, fill, edge }: { t: number; fill: string; edge: string }) {
  const a = tw(t, 100, 1700, E.outCubic), b = tw(t, 350, 1700, E.outCubic), c = tw(t, 1300, 900, E.outCubic);
  return (<svg width={860} height={860} viewBox="-430 -430 860 860" style={{ overflow: "visible", display: "block" }}>
      <defs><Grad id="bb-shankha" x1="0" y1="0" x2="1" y2="1" stops={[[0, "#FFFFFF"], [0.5, "#F4ECDD"], [1, "#CDBB9C"]]} />
        <Grad id="bb-pola" x1="0" y1="0" x2="1" y2="1" stops={[[0, "#F0453F"], [0.45, "#C4182A"], [1, "#7C0A18"]]} /></defs>
      <circle r={350} fill={fill} opacity={0.93 * c} />
      <g opacity={0.16 * c} transform={"scale(3.4) rotate(" + f1(t / 500) + ")"}><path d={ALPANA[5].line! + ALPANA[3].line!} fill="none" stroke={edge} strokeWidth={0.9} /></g>
      <g transform={"translate(" + f1((1 - a) * -1100) + " 0) rotate(" + f1((1 - a) * -160) + ")"}>
        <circle r={390} fill="none" stroke="#8E6A48" strokeOpacity={0.75} strokeWidth={60} />
        <circle r={390} fill="none" stroke="url(#bb-shankha)" strokeWidth={54} />
        <path d={CARVE} fill="none" stroke="#B89C72" strokeWidth={2.4} />
        <path d={CARVE2} fill="#B89C72" />
        <circle r={415} fill="none" stroke="#FFFFFF" strokeWidth={5} />
        {[45, 135, 225, 315].map((r) => <path key={r} transform={"rotate(" + r + ")"} d="M-22 -420H22L15 -390L22 -360H-22L-15 -390Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />)}
      </g>
      <g transform={"translate(" + f1((1 - b) * 1100) + " 0) rotate(" + f1((1 - b) * 160) + ")"}>
        <circle r={346} fill="none" stroke="url(#bb-pola)" strokeWidth={26} />
        <circle r={351} fill="none" stroke="#FFB9A4" strokeOpacity={0.75} strokeWidth={4} strokeDasharray="300 1905" strokeDashoffset={-1160} strokeLinecap="round" />
        {[0, 90, 180, 270].map((r) => <path key={r} transform={"rotate(" + r + ")"} d="M-13 -362H13V-330H-13Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />)}
        <circle r={329} fill="none" stroke={GOLD} strokeWidth={5} />
      </g>
    </svg>); }

/* ---------- Bou Bhaat: the feast on a banana leaf, 1000 x 640 ---------- */
const LEAFPATH = "M14 330C90 170 330 130 560 150C780 168 930 230 990 320C920 420 760 498 540 506C310 512 100 470 14 330Z";
const bowl = (x: number, y: number, r: number, c: string, bits: Shape[] = []): Shape[] => [
  ["#000", disc(x + 6, y + 12, r + 4), 0.2], [GOLD_DARK, disc(x, y, r)], [GOLD, disc(x - 1, y - 2, r - 2)], [GOLD_LIT, disc(x - 3, y - 4, r - 6)], [GOLD_DARK, disc(x, y, r - 11)], [c, disc(x, y + 2, r - 14)], ...bits, ["#FFFFFF", disc(x - r * 0.3, y - r * 0.34, r * 0.16, r * 0.08), 0.5],
];
const scatter = (x: number, y: number, rx: number, ry: number, n: number, r: number, seed: number) => upto(n).map((i) => { const a = rnd(i, 1, seed) * 6.283, q = Math.sqrt(rnd(i, 2, seed)); return disc(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, r, r * 0.62); }).join("");
const luchi = (x: number, y: number): Shape[] => [["#8A5A1E", disc(x, y + 5, 58, 50), 0.45], ["#E9B45A", disc(x, y, 58, 50)], ["#F8D88E", disc(x - 6, y - 7, 46, 38)], ["#D8963A", scatter(x, y, 46, 38, 9, 4.5, x), 0.65]];
const begun = (x: number, y: number): Shape[] => [["#3A1430", disc(x, y, 42, 36)], ["#B06A2E", disc(x - 2, y - 3, 35, 29)], ["#D99A4C", disc(x - 5, y - 6, 24, 19)], ["#6E3A18", scatter(x, y - 3, 27, 21, 11, 2.8, y)]];
const sweet = (x: number, y: number): Shape[] => [["#D9C39B", disc(x + 1, y + 3, 20)], ["#FFFFFF", disc(x, y, 19)], ["#EFE3CB", disc(x + 1, y + 2, 13), 0.9], ["#FFFFFF", disc(x - 3, y - 3, 12)]];
/** Each dish: its middle, then its shapes. They are served one after another. */
const DISHES: [number, number, Shape[]][] = [
  [500, 330, [["#3F6B2E", disc(500, 352, 148, 78), 0.5], ["#EFE6D2", disc(500, 334, 142, 78)], ["#FFFDF6", disc(496, 322, 122, 62)], ["#D8CBB0", scatter(500, 330, 128, 66, 46, 4.6, 7)], ["#FFFFFF", scatter(494, 318, 112, 54, 60, 4.8, 9)], ["#F2C14A", disc(500, 306, 26, 14), 0.9], ["#3E8A3E", petal(520, 300, 40, 26, 7) + petal(486, 304, -60, 24, 6)]]],
  [250, 306, [...luchi(276, 338), ...luchi(218, 312), ...luchi(272, 272)]],
  [742, 304, [...begun(776, 330), ...begun(716, 296)]],
  [690, 412, [["#3E2410", "M606 424C626 384 690 378 726 402L772 382C764 404 766 426 778 446L728 426C694 452 632 450 606 424Z", 0.45], ["#B9771F", "M606 414C626 374 690 368 726 392L772 372C764 394 766 416 778 436L728 416C694 442 632 440 606 414Z"], ["#E8B45A", "M618 408C638 380 688 378 718 398C688 392 646 394 618 408Z"], ["#7A4512", "M656 388q12 18 4 38M680 386q12 18 4 40M704 392q9 14 4 30M734 398l26 -10M734 408l30 8", 1, 3], ["#2A1408", disc(630, 408, 4)], ["#3E8A3E", petal(668, 420, 70, 40, 6) + petal(690, 414, 105, 34, 5)]]],
  [380, 446, [["#C9D96A", "M330 452A40 40 0 0 1 386 424L372 470Z"], ["#F4F6C2", "M338 450A32 32 0 0 1 380 431L369 461Z"], ["#FFFFFF", disc(428, 458, 20, 11)], ["#2E7A38", petal(438, 470, 115, 62, 9)]]],
  [866, 326, [["#000", disc(870, 338, 56, 48), 0.25], ["#8E3F1E", disc(866, 326, 56, 50)], ["#C96A3A", disc(864, 322, 52, 45)], ["#F3E3C0", disc(866, 324, 43, 37)], ...sweet(846, 314), ...sweet(886, 316), ...sweet(866, 340)]],
  [180, 92, bowl(180, 92, 74, "#E9A92C", [["#C2401E", scatter(180, 94, 44, 40, 9, 5, 3)], ["#3E8A3E", petal(170, 100, 60, 30, 6)]])],
  [356, 66, bowl(356, 66, 66, "#7A2A14", [["#4E160C", scatter(356, 70, 36, 32, 7, 13, 5)], ["#C2561E", scatter(352, 64, 34, 30, 8, 4, 6)]])],
  [672, 64, bowl(672, 64, 66, "#FBF1DC", [["#C98A2A", scatter(672, 66, 38, 34, 9, 5, 8)], ["#7FA04A", scatter(670, 66, 36, 34, 7, 4, 2)]])],
  [508, 78, [["#000", disc(514, 92, 40), 0.2], ...bowl(508, 78, 40, "#DDEBEA", [["#FFFFFF", "M492 72q16 -10 32 0l-4 5q-12 -7 -24 0Z", 0.8]]).slice(1)]],
  [842, 96, bowl(842, 96, 74, "#A81E22", [["#E8584A", scatter(842, 98, 44, 40, 10, 6, 4)], ["#4A1610", scatter(842, 96, 42, 38, 7, 5, 1)]])],
];
const Dish = React.memo(function Dish({ i }: { i: number }) { return <Ink of={DISHES[i][2]} />; });
const LeafPlate = React.memo(function LeafPlate({ p }: { p: Paint }) {
  const veins = upto(30).map((i) => { const x = 70 + i * 30, d = 16; return "M" + x + " 322Q" + (x + d) + " 230 " + (x + d * 3) + " 130M" + x + " 326Q" + (x + d) + " 420 " + (x + d * 3) + " 520"; }).join("");
  return (<g>
      {/* the white cloth with its red border */}
      <Ink of={[["#000", box(-500, -52, 2000, 10), 0.25], ["#FFFAEF", box(-500, -44, 2000, 900)], [POLA, box(-500, -44, 2000, 34) + box(-500, 2, 2000, 5)], [GOLD, box(-500, -34, 2000, 4) + box(-500, -20, 2000, 4)], [GOLD_LIT, all(upto(50), (i) => petal(-480 + i * 40, -14, 0, 26, 6))], ["#8E6A48", box(-500, 7, 2000, 14), 0.12], [POLA, upto(3).map((row) => all(upto(24), (i) => turn(4, (a) => petal(-430 + i * 80 + (row % 2) * 40, [66, 516, 590][row], a + 45, 10, 3)))).join(""), 0.3]]} />
      <g transform="translate(0 50)">
        <clipPath id="bb-leafcut"><path d={LEAFPATH} /></clipPath>
        <path d={LEAFPATH} fill="#5E3A20" fillOpacity={0.3} transform="translate(4 14)" />
        <path d={LEAFPATH} fill={p.leaf[1]} />
        <g clipPath="url(#bb-leafcut)"><path d="M0 324H1000V100H0Z" fill={p.leaf[0]} fillOpacity={0.5} /><path d={veins} fill="none" stroke={p.leaf[2]} strokeOpacity={0.35} strokeWidth={3} /></g>
        <path d="M4 330Q500 312 992 320" fill="none" stroke="#D6E59A" strokeWidth={9} strokeLinecap="round" />
      </g>
    </g>); });
function Feast({ t, p }: { t: number; p: Paint }) { return (<>
      <LeafPlate p={p} />
      <Flowers edge="#CBA170" of={[0, 1, 2, 3].map((i) => swag(-20 + i * 260, 632, 240 + i * 260, 632, 20, 10))} />
      <g transform="translate(0 62)">
      {DISHES.map(([x, y], i) => {
        const k = tw(t, 700 + i * 170, 620, E.outBack);
        return k ? <g key={i} opacity={clamp(k * 2)} transform={"translate(" + x + " " + f1(y - (1 - k) * 46) + ") scale(" + (0.8 + 0.2 * k).toFixed(3) + ") translate(" + -x + " " + -y + ")"}><Dish i={i} /></g> : null;
      })}
      {[470, 505, 540].map((x, i) => { const q = ((t / 2600 + i * 0.33) % 1), s = Math.sin(t / 500 + i) * 8; return <path key={x} d={"M" + x + " " + f1(300 - q * 90) + "q" + f1(14 + s) + " -24 0 -48q" + f1(-14 - s) + " -24 0 -48"} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.5 * Math.sin(q * Math.PI) * tw(t, 1200, 800)} />; })}
      </g>
    </>); }

/* ---------- The ending: conch shells, khoi and petals ---------- */
const Conch = React.memo(function Conch() { return (<Ink of={[["#000", "M-96 14C-60 60 20 70 70 30L128 4L124 18C80 50 40 80 -10 72C-50 66 -80 40 -96 14Z", 0.18],
        ["#F6EBDA", "M-104 2C-96 -14 -82 -16 -72 -30C-60 -54 -28 -68 6 -64C52 -58 82 -26 130 -24C140 -22 140 -8 130 -6C92 6 62 42 14 48C-26 52 -58 32 -70 16C-80 12 -94 10 -104 2Z"],
        ["#FFFFFF", "M-66 -30C-54 -50 -28 -62 4 -59C40 -54 66 -34 96 -26C60 -30 20 -36 -14 -30C-36 -26 -54 -20 -66 -30Z"], ["#D9B99A", "M-70 16C-58 32 -26 52 14 48C62 42 92 6 130 -6C84 0 60 22 16 26C-22 28 -50 22 -70 16Z", 0.8],
        ["#E98F7C", "M-8 26C24 34 74 4 126 -13C92 -10 58 -8 30 -12C4 -14 -22 10 -8 26Z"], ["#F7C3AE", "M6 20C34 22 70 2 110 -10C80 -8 54 -4 32 -8C14 -8 -4 8 6 20Z"],
        ["#C9A67E", "M-72 -30C-60 -10 -60 6 -70 16L-65 18C-54 6 -54 -12 -66 -34Z M-90 -16C-84 -6 -84 2 -89 8L-85 10C-79 2 -79 -8 -86 -19Z M-46 -50C-32 -26 -32 8 -46 34L-40 37C-24 8 -24 -28 -40 -54Z"],
        [GOLD, "M112 -26L122 -25V-4L112 0Z"], [POLA, "M100 -27L108 -26V1L100 5Z"]]} />); });
/** Khoi (puffed rice) and petals thrown up from the courtyard; they rise, turn and drift down. */
function Khoi({ t, W, H, cx, lift }: { t: number; W: number; H: number; cx: number; lift: number }) { return (<g>
      {upto(52).map((i) => {
        const s = (t - 500 - rnd(i, 1, 3) * 900) / 1000;
        if (s < 0) return null;
        const vx = (rnd(i, 2, 3) - 0.5) * W * 0.62, up = lift * (0.45 + rnd(i, 3, 3) * 0.55), x = cx + vx * 1.9 * (1 - Math.exp(-s * 1.1)) + Math.sin(s * 1.6 + i) * 14;
        const y = H - 300 - up * (1 - Math.exp(-s * 2.2)) + Math.max(0, s - 0.9) * (46 + rnd(i, 4, 3) * 50), z = 0.9 + rnd(i, 5, 3) * 0.9, o = clamp(s * 5) * clamp((H - 60 - y) / 160);
        const turnBy = f1(rnd(i, 6, 3) * 360 + s * 70 * (i % 2 ? 1 : -1));
        return <path key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + turnBy + ") scale(" + z.toFixed(2) + ")"} opacity={f1(o)} fill={i % 3 ? "#FFFDF4" : i % 2 ? "#F08A24" : "#D4202E"} d={i % 3 ? "M0 -8C5 -12 12 -6 9 0C13 5 7 12 1 9C-5 13 -12 7 -8 1C-12 -5 -6 -11 0 -8Z" : "M0 -13C9 -6 9 7 0 13C-9 7 -9 -6 0 -13Z"} />;
      })}
    </g>); }

/* ---------- Words ---------- */
/** The words' area: the sky over the roof in 9:16, the left half in 16:9. */
function Sky({ v, H, children }: { v: boolean; H: number; children: React.ReactNode }) {
  return <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", ...(v ? { left: 70, right: 70, top: 130, height: H - 1290 } : { left: 72, width: 772, top: 84, height: H - 400 }) }}>{children}</div>;
}
const Svg = ({ W, H, children }: { W: number; H: number; children: React.ReactNode }) => <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

/** What bouBari draws; its fields, colours and sample text are in ../bou-bari.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => <Place T={T} total={total} theme={theme} W={W} H={H} v={vertical} data={data} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <X>(a: X, b: X): X { return v ? a : b; };
    const p = paintOf(theme), cx = S(540, 1420), hon = data.honorifics !== false;
    const ns = nameSize([data.brideName, data.groomName], S(156, 140), S(940, 760));
    const shade = p.stars ? "0 2px 18px " + theme.bg2 + "AA" : undefined;
    const bn = (t: number, start: number, text: string, size: number, color = theme.accent) => <div style={{ fontFamily: BN, fontSize: size, color, lineHeight: 1.36, textShadow: shade, ...fade(t, { start, dur: 900 }) }}>{text}</div>;
    const say = (t: number, start: number, text: React.ReactNode, size: number, o: { color?: string; mt?: number; display?: boolean } = {}) =>
      text ? <div style={{ fontFamily: o.display ? theme.fontDisplay : theme.fontBody, color: o.color ?? theme.soft, fontSize: size, lineHeight: 1.32, marginTop: o.mt ?? 0, textShadow: shade, textWrap: "balance" as any, ...rise(t, { start, dur: 1000, dist: 18 }) }}>{text}</div> : null;
    const name = (t: number, start: number, text: string, size = ns, color = theme.ink) => <Headline t={t} theme={theme} v start={start} size={size} color={color} lineHeight={1.32}>{text}</Headline>;
    const rule = (t: number, start: number, m = 16) => <div style={{ margin: m + "px 0" }}><DiamondRule t={t} start={start} width={320} color={theme.line} /></div>;
    const scene = (id: keyof typeof LEN, label: string, render: Scene["render"]): Scene => ({ id, label, duration: LEN[id], in: { kind: "fade", dur: 700 }, out: { kind: "fade", dur: OUT }, render });
    const hosts = lines(data.hosts), couple = data.brideName + " & " + data.groomName;
    const crowded = lines(data.inviters).length + (data.rsvp ? 1 : 0) > 2; // the closing words need the room

    const scenes: Scene[] = [
      scene("title", "Opening", ({ t, H }) => (<Sky v={v} H={H}>
          {data.invocation ? bn(t, 2000, data.invocation, S(52, 50)) : null}
          <Headline t={t} theme={theme} v start={2300} size={S(206, 176)} font={BN} color={theme.ink} lineHeight={1.45}>{data.title}</Headline>
          {rule(t, 2900, 8)}
          <Kicker t={t} theme={theme} v={v} start={3100} size={36} spacing="0.22em" style={{ marginTop: 14 }}>{hosts.length ? "With the blessings of" : "Wedding Invitation"}</Kicker>
          {hosts.map((l, i) => <React.Fragment key={i}>{say(t, 3300 + i * 150, l, S(44, 42), { color: theme.ink, mt: i ? 2 : 12 })}</React.Fragment>)}
        </Sky>)),
      scene("names", "The couple", ({ t, H, W }) => {
        const k = S(1.14, 1.04), by = S(H - 84, H - 26), k2 = tw(t, 1900, 2300, E.inOutCubic);
        return (<>
            <Svg W={W} H={H}>
              <defs>{v ? <Grad id="bb-hush" down stops={[[0, p.night, 0], [0.4, p.night, p.stars ? 0.46 : 0.3], [1, p.night, 0.2]]} /> : <Grad id="bb-hush" round stops={[[0, p.night, p.stars ? 0.5 : 0.32], [0.55, p.night, p.stars ? 0.42 : 0.26], [1, p.night, 0]]} />}
                <Grad id="bb-halo" round stops={[[0, p.lamp, 0.75], [0.45, p.lamp, 0.28], [1, p.lamp, 0]]} /></defs>
              {v ? <rect y={H - 1180} width={W} height={1180} fill="url(#bb-hush)" /> : <ellipse cx={cx} cy={600} rx={760} ry={620} fill="url(#bb-hush)" />}
              <ellipse cx={cx} cy={by - 500} rx={470} ry={430} fill="url(#bb-halo)" opacity={0.55 + 0.4 * k2} />
              <g transform={"translate(" + (cx - 474 * k) + " " + f1(by - 866 * k) + ") scale(" + k + ")"}><FirstLook t={t} k={k2} rim={p.lamp} /></g>
            </Svg>
            <Sky v={v} H={S(H - 90, H)}>
              {name(t, 300, data.brideName)}
              <div style={{ fontFamily: theme.fontDisplay, fontStyle: "italic", color: theme.accent, fontSize: S(64, 60), lineHeight: 1, ...fade(t, { start: 700, dur: 800 }) }}>&amp;</div>
              {name(t, 800, data.groomName)}
              {say(t, 1500, data.inviteLine, S(46, 46), { mt: 14 })}
            </Sky>
          </>); }),
    ];
    if (data.photo?.src)
      scenes.push(scene("photo", "Your photo", ({ t, d, H }) => {
        const w = S(620, 540), h = S(800, 670), x = cx - w / 2, y = S(330 + (H - 1920) * 0.3, 256), o = tw(t, 500, 1700, E.inOutCubic), m = 34, ap = tw(t, 0, 900, E.outCubic);
        return (<div style={{ position: "absolute", inset: 0, transform: "translateY(" + f1((1 - ap) * 50) + "px)" }}>
            <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: p.hall[2] }}><Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} /></div>
            <Svg W={S(1080, 1920)} H={H}>
              <WindowFrame x={x} y={y} w={w} h={h} m={m} p={p} />
              <g transform={"translate(" + x + " " + y + ")"}><Leaves w={w} h={h} o={o} p={p} /></g>
              {v ? <LalPaar x={cx} y={y + h + 62} w={S(860, 800)} k={tw(t, 1300, 1200, E.outCubic)} /> : null}
            </Svg>
            {v ? <div style={{ position: "absolute", left: 150, width: 780, top: y + h + 62, height: 128, display: "grid", placeItems: "center", fontFamily: theme.fontDisplay, color: "#7A0E1C", fontSize: Math.min(62, Math.floor(1380 / couple.length)), whiteSpace: "nowrap", ...fade(t, { start: 2000, dur: 800 }) }}>{couple}</div> : <Sky v={v} H={H}>{name(t, 900, data.brideName)}{rule(t, 1200, 10)}{name(t, 1300, data.groomName)}</Sky>}
          </div>); }));
    if (data.brideParents || data.groomParents) {
      const fs = Math.min(S(104, 100), ns);
      scenes.push(scene("families", "Families", ({ t, H }) => (<Sky v={v} H={H}>
          {hon ? bn(t, 200, "কল্যাণীয়া", S(46, 44)) : null}
          {name(t, 300, data.brideName, fs)}
          {say(t, 700, data.brideParents, S(42, 40))}
          {rule(t, 1100, S(22, 20))}
          {hon ? bn(t, 1200, "শ্রীমান", S(46, 44)) : null}
          {name(t, 1300, data.groomName, fs)}
          {say(t, 1700, data.groomParents, S(42, 40))}
        </Sky>))); }
    scenes.push(scene("date", "Date", ({ t, H }) => {
      const q = dateParts(data.weddingDate), tm = prettyTime(data.weddingTime), s = S(1, 0.98), bx = S(540, 480), by = S(560 + (H - 1920) * 0.38, 560);
      return (<div style={{ position: "absolute", left: bx - 430, top: by - 430, width: 860, height: 860, transform: "scale(" + s + ")" }}>
          <Bangles t={t} fill={theme.bg2} edge={theme.line} />
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <Kicker t={t} theme={theme} v start={1500} size={40} spacing="0.26em">{q.weekday}</Kicker>
            <Headline t={t} theme={theme} v start={1600} size={210} color={theme.accent} lineHeight={1.2}>{q.day}</Headline>
            <Headline t={t} theme={theme} v start={1900} size={54} spacing="0.1em" style={{ textTransform: "uppercase" }}>{q.month} {q.year}</Headline>
            {data.bengaliDate ? bn(t, 2200, data.bengaliDate, 44, theme.soft) : null}
            {tm ? say(t, 2300, <><span style={{ color: theme.soft }}>Lagna </span>{tm}</>, 48, { color: theme.ink, mt: 16 }) : null}
          </div>
        </div>); }));
    const vn = String(data.venueName ?? "");
    scenes.push(scene("venue", "Venue", ({ t, H }) => (<Sky v={v} H={H}>
        <Kicker t={t} theme={theme} v={v} start={200} size={36} spacing="0.26em">Venue</Kicker>
        <div style={{ textWrap: "balance" as any, marginTop: 10 }}>{name(t, 350, vn, vn.length > 28 ? S(72, 70) : vn.length > 16 ? S(94, 88) : S(116, 108))}</div>
        {rule(t, 900, 18)}
        {lines(data.venueAddress).map((l, i) => <React.Fragment key={i}>{say(t, 1000 + i * 180, l, S(46, 44))}</React.Fragment>)}
      </Sky>)));
    if (data.showReception !== false && data.receptionDate) {
      const r = dateParts(data.receptionDate), label = data.receptionLabel || "Bou Bhaat", isBou = /^bou ?bhaa?t$/i.test(label);
      scenes.push(scene("reception", label, ({ t, H, W }) => {
        const k = S(1.02, 0.94), up = tw(t, 100, 1300, E.outCubic);
        return (<>
            <Svg W={W} H={H}>
              <defs><clipPath id="bb-half"><rect x={S(0, 930)} y={0} width={S(1080, 990)} height={H} /></clipPath></defs>
              <g clipPath="url(#bb-half)"><g transform={"translate(" + f1(cx - 500 * k + S(0, 5)) + " " + f1(H - S(710, 612) + (1 - up) * 700) + ") scale(" + k + ")"}><Feast t={t} p={p} /></g></g>
            </Svg>
            <Sky v={v} H={H}>
              {isBou ? <Headline t={t} theme={theme} v start={200} size={S(150, 140)} font={BN} color={theme.accent} lineHeight={1.4}>বৌভাত</Headline> : null}
              {name(t, 450, label, isBou ? S(76, 74) : S(112, 104))}
              {rule(t, 800, 14)}
              {say(t, 950, r.weekday + ", " + Number(r.day) + " " + r.month, S(56, 54), { color: theme.ink, display: true })}
              {data.receptionTime ? say(t, 1100, prettyTime(data.receptionTime) + " onwards", S(46, 44)) : null}
              {say(t, 1300, data.receptionVenue, S(50, 48), { color: theme.ink, display: true, mt: 14 })}
            </Sky>
          </>); })); }
    scenes.push({
      ...scene("close", "Closing", ({ t, H, W }) => (<>
          <Svg W={W} H={H}>
            <Khoi t={t} W={S(1080, 800)} H={H} cx={cx} lift={S(860, 740)} />
            {[-1, 1].map((s) => {
              const a = tw(t, 300 + (s + 1) * 150, 1300, E.outBack), x = cx + s * S(330, 330), y = H - S(170, 110);
              return (<g key={s} transform={"translate(" + x + " " + f1(y + (1 - a) * 420) + ") scale(" + S(1.28, 1.05) * -s + " " + S(1.28, 1.05) + ") rotate(" + f1(-34 + Math.sin(t / 700 + s) * 2) + ")"}>
                  <Conch />
                  {[0, 1, 2].map((i) => { const q = (t / 1500 + i / 3) % 1; return <path key={i} d={"M" + f1(150 + q * 70) + " " + f1(-46 - q * 40) + "q" + f1(26 + q * 26) + " " + f1(32 + q * 40) + " 0 " + f1(64 + q * 80)} fill="none" stroke={GOLD_LIT} strokeWidth={4.5} strokeLinecap="round" opacity={f1(Math.sin(q * Math.PI) * 0.7 * tw(t, 1300, 700))} />; })}
                </g>); })}
          </Svg>
          <Sky v={v} H={H}>
            <Headline t={t} theme={theme} v start={500} size={crowded ? 70 : S(80, 78)} font={BN} color={theme.accent} lineHeight={1.5}>আপনাদের উপস্থিতি<br />একান্ত কাম্য</Headline>
            {say(t, 1000, data.closingLine, S(44, 44), { mt: 4 })}
            {crowded ? null : rule(t, 1300, 14)}
            {say(t, 1500, couple, Math.min(70, Math.floor(S(1560, 1320) / couple.length)), { color: theme.ink, display: true })}
            {lines(data.inviters).length ? <div style={{ height: 8 }} /> : null}
            {lines(data.inviters).length ? bn(t, 1800, "বিনীত", 40) : null}
            {lines(data.inviters).map((l, i) => <React.Fragment key={i}>{say(t, 1900 + i * 150, l, S(44, 42), { color: theme.ink })}</React.Fragment>)}
            {say(t, 2300, data.rsvp, S(40, 40), { mt: 10 })}
          </Sky>
        </>)),
      out: undefined,
    });
    return scenes;
  },
};
