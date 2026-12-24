import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, VenueBlock, lines } from "@/components/blocks";
import { Stars } from "@/components/illustrated";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Chapel Bells (2026-12-24): the illustrated successor of Holy Matrimony (same fields, same verse, same toggle). One place:
   an old whitewashed church of the Goan coast on a green hill by the sea. The invite opens close to the belfry, the bells
   start to swing and doves fly up; the camera walks back until the whole church is there and its doors open. The couple go
   up the path to the doors, seen from behind; the camera then goes into the church's own rose window for the date, whose
   panes light up one by one. The day ends with the reception: string lights by the sea, then rice and petals in the air.
   A small plain cross stands on the gable; no crucifix and no holy figures are drawn.
   Layers, back to front: sky, sea and palms (moving), the land and church (drawn once), the evening's
   shadow, then what is lit after dark (windows, wall lamps, path), doors and bells (moving), the string lights. `plan()` is the one timetable: build() and the backdrop both read it. */

type Paint = {
  sky: string[]; eve: string[]; tint: string; dim: number; stars: [number, number]; sun: string; halo: string; night?: boolean;
  wall: [string, string, string, string]; trim: string; wood: [string, string, string]; step: [string, string]; hollow: string;
  sea: [string, string]; far: string; grass: [string, string, string]; path: [string, string]; palm: [string, string, string]; bark: [string, string];
  glass: string[]; off: string; inner: [string, string]; suit: [string, string, string]; metal: [string, string, string];
};
const PAINT: Record<string, Paint> = {
  sagar: {
    sky: ["#06303A", "#0B4B53", "#1B736F", "#7DBD9D", "#FFE6A6"], eve: ["#07162F", "#12294F", "#33406F", "#B0637A", "#F6AE7E"], tint: "#081A36", dim: 0.56, stars: [0, 0.9], sun: "#FFF7D8", halo: "#FFE7A0",
    wall: ["#FFFDF4", "#F6EFDD", "#DCD9C6", "#8FAAA0"], trim: "#FFFFFF", wood: ["#8A4B2A", "#6B3620", "#3E1D14"], step: ["#D98E68", "#9C5440"], hollow: "#2F5F61",
    sea: ["#8FCDB4", "#1F7F7E"], far: "#5BA08F", grass: ["#A5C46B", "#5E9A58", "#1E5A47"], path: ["#F2E3C0", "#C2A67C"], palm: ["#8DBB5C", "#3F8557", "#1B5647"], bark: ["#C49A6C", "#7B5640"],
    glass: ["#D8405A", "#F2B13C", "#2C8FC0", "#3FA673", "#7B5BB8", "#EE7F4B"], off: "#2B4A54", inner: ["#17646A", "#0A3B44"], suit: ["#41587A", "#26364F", "#141E30"], metal: ["#FFE7A6", "#D9A23E", "#8A5A1C"],
  },
  gulab: {
    sky: ["#3B1636", "#6A2849", "#A54860", "#EE9A80", "#FFDBA4"], eve: ["#1C0E30", "#3B1B47", "#6C2F58", "#C45C68", "#F8AE7C"], tint: "#241033", dim: 0.52, stars: [0.25, 0.9], sun: "#FFF1D0", halo: "#FFD49A",
    wall: ["#FFF6EC", "#FBE3D3", "#E8BDB0", "#A9697A"], trim: "#FFFBF4", wood: ["#7E3A35", "#5E2730", "#371424"], step: ["#D27F6C", "#8E4450"], hollow: "#6E3450",
    sea: ["#F3AE93", "#8A4566"], far: "#A85A6D", grass: ["#B7A867", "#6F7B52", "#36403F"], path: ["#F7D9BD", "#BE8A7C"], palm: ["#8E8A55", "#54614C", "#2C3440"], bark: ["#C08468", "#6E3F45"],
    glass: ["#D53A62", "#F4B24A", "#4C7FC0", "#4F9F7C", "#9A5BB0", "#F0805A"], off: "#4A2742", inner: ["#7C3452", "#45193A"], suit: ["#5B4A6B", "#372B49", "#1E162C"], metal: ["#FFE3AE", "#DB9A46", "#8B4F2A"],
  },
  raat: {
    sky: ["#050A1E", "#0B1838", "#16305C", "#38608E", "#A9BFCB"], eve: ["#040717", "#0A1330", "#172A55", "#3C4F82", "#B98C84"], tint: "#050C24", dim: 0.3, stars: [0.9, 1], sun: "#FFFBEA", halo: "#CFE0EE", night: true,
    wall: ["#EEF3F6", "#C9D6E2", "#97ADC4", "#4A6388"], trim: "#FFFFFF", wood: ["#6B4334", "#4A2D2A", "#261821"], step: ["#93808C", "#54506C"], hollow: "#1A2E54",
    sea: ["#6F93B2", "#17325C"], far: "#2E4E78", grass: ["#5F8A7C", "#2F5D60", "#102D42"], path: ["#C3C9D2", "#6C7C98"], palm: ["#4C7A78", "#27505C", "#0F2A42"], bark: ["#7C8398", "#3A4664"],
    glass: ["#D94A6A", "#F5B84C", "#3F8FD0", "#46AC84", "#8567C8", "#F08A56"], off: "#1A2A4C", inner: ["#1C3A6B", "#0A1736"], suit: ["#54698F", "#26375A", "#101B36"], metal: ["#FFE6B0", "#D6A04A", "#7C5528"],
  },
  sage: {
    sky: ["#F6F9F1", "#EBF3E8", "#DBEAE0", "#CFE4E0", "#FFF6DC"], eve: ["#F1EEF0", "#F4E6E2", "#F8D9CB", "#F9C9AC", "#FFE0B0"], tint: "#5B4A62", dim: 0.3, stars: [0, 0], sun: "#FFFFFF", halo: "#FFF3C4",
    wall: ["#FFFFFF", "#F8F5EB", "#DFE2D5", "#9DB0A4"], trim: "#FFFFFF", wood: ["#9A6B45", "#7A5033", "#4B2F20"], step: ["#D9A98A", "#A87660"], hollow: "#7F9A92",
    sea: ["#B9DCD4", "#6FAFA8"], far: "#A9C8B8", grass: ["#C6D79E", "#92B47C", "#54805E"], path: ["#F7EFDC", "#CDBB9A"], palm: ["#A5C27A", "#6A9868", "#3F6E54"], bark: ["#CDB08A", "#8F7258"],
    glass: ["#CF5068", "#EDB244", "#4A93BE", "#57A47C", "#8A6BBC", "#EB8A5C"], off: "#8CA39C", inner: ["#F5F6EC", "#D3DFCE"], suit: ["#5C6B78", "#3B4855", "#232C37"], metal: ["#FFE9B4", "#C99A3E", "#8A6420"],
  },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.sagar;

/* ------------------------------------------------------------------ *
 * The timetable. Scenes overlap by OUT; a photo of their own adds 2.5 s to "names" and "photo" (lib/project.ts).
 * ------------------------------------------------------------------ */
const OUT = 800;
const DUR: Record<string, number> = { title: 6400, names: 6300, verse: 5000, photo: 4700, date: 6000, venue: 4800, reception: 5200, close: 6200 };
type Data = Record<string, any>;
const has = {
  verse: (d: Data) => d.showVerse !== false && lines(d.verse).length > 0,
  photo: (d: Data) => !!d.photo?.src,
  reception: (d: Data) => d.showReception !== false && !!d.receptionDate,
};
function plan(d: Data) {
  const at: Record<string, number> = {};
  let c = 0;
  for (const id of ["title", "names", has.verse(d) && "verse", has.photo(d) && "photo", "date", "venue", has.reception(d) && "reception", "close"]) {
    if (!id) continue;
    at[id] = c;
    c += DUR[id] - OUT + (has.photo(d) && (id === "names" || id === "photo") ? 2500 : 0);
  }
  return at;
}

/* ------------------------------------------------------------------ *
 * Shapes
 * ------------------------------------------------------------------ */
/** A round-headed opening: x its centre, y its foot. */
const round = (x: number, y: number, w: number, h: number) => "M" + f1(x - w / 2) + " " + y + "V" + f1(y - h + w / 2) + "A" + w / 2 + " " + w / 2 + " 0 0 1 " + f1(x + w / 2) + " " + f1(y - h + w / 2) + "V" + y + "Z";
/** A pointed church-window arch, w x h, from its bottom-left corner (as in holy-matrimony). */
const lancet = (w: number, h: number, a = Math.min(w * 0.62, h * 0.55)) =>
  `M0 ${h}L0 ${a}C0 ${a * 0.45} ${w * 0.28} ${a * 0.12} ${w / 2} 0C${w * 0.72} ${a * 0.12} ${w} ${a * 0.45} ${w} ${a}L${w} ${h}Z`;
const rect = (x: number, y: number, w: number, h: number) => "M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "Z";
/** A fold of cloth: nothing at the top, `w` wide at the foot, bent by `b`. */
const fold = (x0: number, y0: number, x1: number, y1: number, w: number, b = 0) => {
  const mx = (x0 + x1) / 2 + b, my = (y0 + y1) / 2;
  return "M" + x0 + " " + y0 + "Q" + f1(mx - w * 0.1) + " " + f1(my) + " " + f1(x1 - w / 2) + " " + f1(y1) + "L" + f1(x1 + w / 2) + " " + f1(y1) + "Q" + f1(mx + w * 0.42) + " " + f1(my) + " " + x0 + " " + y0 + "Z";
};
/** A palm frond: a drooping rib with leaflets on both sides. */
const frond = (a: number, len: number) => {
  let d = "";
  const c = Math.cos(a), s = Math.sin(a);
  const P = (u: number) => [c * len * u, s * len * u + len * 0.62 * u * u * (0.35 + Math.abs(c))];
  for (let i = 1; i <= 17; i++) {
    const u = i / 17, [x, y] = P(u), [x2, y2] = P(u + 0.03);
    const dir = Math.atan2(y2 - y, x2 - x), l = len * 0.36 * Math.sin(Math.PI * (0.16 + u * 0.76));
    for (const side of [-1, 1]) {
      const g = dir + side * mix(u, 1.15, 0.4);
      d += "M" + f1(x) + " " + f1(y) + "L" + f1(x + Math.cos(g) * l) + " " + f1(y + Math.sin(g) * l + l * 0.3) + "L" + f1(x2) + " " + f1(y2) + "Z";
    }
  }
  const [ex, ey] = P(1), [mx, my] = P(0.5);
  return d + "M0 -2Q" + f1(mx * 1.02) + " " + f1(my - len * 0.09) + " " + f1(ex) + " " + f1(ey) + "Q" + f1(mx) + " " + f1(my - len * 0.05) + " 0 4Z";
};
const CROWN = [[-2.5, -0.62, -1.25], [-3.02, -0.12, -1.9], [-2.75, -0.38, -1.55]].map((as, i) => as.map((a) => frond(a, [150, 142, 158][i])).join(""));

/** A gradient from its stops: offset, colour, opacity. */
const Grad = ({ s, radial, down, ...a }: { id: string; s: (string | number)[][]; radial?: boolean; down?: boolean } & Record<string, unknown>) =>
  React.createElement(radial ? "radialGradient" : "linearGradient", down ? { x1: 0, x2: 0, y1: 0, y2: 1, ...a } : a, s.map(([o, c, q], i) => <stop key={i} offset={o} stopColor={c + ""} stopOpacity={q} />));

/** White roses and silver eucalyptus, the same in every palette, a few shapes each: they are used by the hundred. */
const dots = (pts: number[][]) => pts.map(([x, y, rx, ry = rx]) => "M" + f1(x - rx) + " " + f1(y) + "a" + f1(rx) + " " + f1(ry) + " 0 1 0 " + f1(rx * 2) + " 0a" + f1(rx) + " " + f1(ry) + " 0 1 0 " + f1(-rx * 2) + " 0Z").join("");
const ringOf = (n: number, r: number, size: number, a0: number) => dots(Array.from({ length: n }, (_, i) => [Math.sin(a0 + (i * 2 * Math.PI) / n) * r, -Math.cos(a0 + (i * 2 * Math.PI) / n) * r, size]));
const ROSE: [string, string][] = [[ringOf(6, 16, 14.5, 0) + dots([[0, 0, 20]]), "#CBC7B4"], [ringOf(6, 16, 12.8, 0), "#F8F5EC"], [dots([[0, 0, 19]]), "#E3DDCB"], [dots([[1, -1, 17]]), "#FFFFFF"], [dots([[1, 0, 9]]), "#F6EBD0"]];
const LEAVES = [0, 1].map((k) => Array.from({ length: 7 }, (_, i) => i).map((i) => {
  const x = 14 + i * 15, y = -6 - Math.sin(i / 2) * 5, z = 1.12 - i * 0.1, m = (i + k) % 2 ? 1 : -1;
  return dots([[x + 5, y + m * 12 * z, 9.5 * z, 12.5 * z]]);
}).join(""));
const FlowerDefs = React.memo(function FlowerDefs() {
  return (
    <defs>
      <g id="cb-rose">{ROSE.map(([d, c], i) => <path key={i} d={d} fill={c} />)}<path d="M-14 5A14 14 0 0 1 7 -13M12 -7A13 13 0 0 1 -4 13M-8 -6A9 9 0 0 1 9 -3M8 4A8 8 0 0 1 -7 4M-3 0A3.4 3.4 0 1 1 1 3" fill="none" stroke="#CDBF9C" strokeWidth={1.9} strokeLinecap="round" /></g>
      <g id="cb-euc"><path d="M0 0Q30 -14 118 -2" fill="none" stroke="#6D8A78" strokeWidth={3} strokeLinecap="round" /><path d={LEAVES[0]} fill="#7FA392" /><path d={LEAVES[1] + dots([[120, -2, 9, 6]])} fill="#A9C6B6" /></g>
      <g id="cb-tuft">
        <path transform="scale(1.28 1.2)" d="M-46 4Q-50 -30 -30 -44Q-26 -22 -20 4ZM-26 4Q-24 -44 -4 -58Q4 -30 2 4ZM0 4Q8 -40 28 -50Q34 -24 26 4ZM18 4Q36 -28 52 -30Q52 -10 42 4Z" fill="#3E7355" />
        <path transform="scale(1.3 1.45)" d="M-38 6Q-36 -18 -18 -26Q-10 -8 -14 6ZM-6 6Q6 -26 20 -30Q24 -8 16 6Z" fill="#6E9F66" />
        {[[-32, -28, 0.62], [-4, -44, 0.72], [28, -34, 0.64], [-16, -10, 0.68], [18, -8, 0.62], [-44, -4, 0.44], [44, -10, 0.46]].map(([x, y, s], i) => <use key={i} href="#cb-rose" transform={"translate(" + x + " " + y + ") scale(" + s + ") rotate(" + i * 50 + ")"} />)}
      </g>
    </defs>
  );
});

/** The rose window's glass, drawn at radius 452; the church wears it small, the date's scene large. */
const PETAL = "M-52 -300L-75 -366A76 76 0 1 1 75 -366L52 -300Q0 -290 -52 -300Z", HEART = "M0 -308C-14 -330 -44 -346 -44 -380A44 44 0 1 1 44 -380C44 -346 14 -330 0 -308Z", DOT = dots([[0, -382, 17]]), DAGGER = "M0 -300C-20 -322 -17 -352 0 -386C17 -352 20 -322 0 -300Z";
const RoseGlass = React.memo(function RoseGlass({ p }: { p: Paint }) {
  return <>{Array.from({ length: 12 }, (_, i) => <g key={i} transform={"rotate(" + i * 30 + ")"}><path d={PETAL} fill={p.glass[i % 6]} /><path d={HEART} fill={p.glass[(i + 1) % 6]} /><path d={DOT} fill="#FFF6D2" /><circle cx={109} cy={-408} r={20} fill={p.glass[(i + 4) % 6]} /></g>)}</>;
});

/* ------------------------------------------------------------------ *
 * The church: (0, 0) is the middle of the doorstep, y goes up as negative. 710 wide, 690 high.
 * ------------------------------------------------------------------ */
const GABLE = "M-236 -340C-232 -392 -176 -386 -166 -446L-166 -486C-160 -530 -112 -516 -92 -552C-74 -588 -36 -598 0 -598C36 -598 74 -588 92 -552C112 -516 160 -530 166 -486L166 -446C176 -386 232 -392 236 -340Z";
const BELLS = [297, 401];
const belfry = (x: number) => round(x, -372, 84, 172);
const ROSE_Y = -446;

/** A stone pinnacle with a ball, the Goan kind. */
const Pin = ({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: Paint }) => (
  <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
    <path d="M-17 0H17V-12H-17ZM-11 -12H11L5 -58H-5Z" fill={p.wall[1]} />
    <path d="M2 -12H11L5 -58H1ZM5 0H17V-12H5Z" fill={p.wall[3]} opacity={0.45} />
    <circle cy={-65} r={9} fill={p.wall[0]} />
    <path d="M2 -73.5A9 9 0 0 1 2 -56.5Q7 -65 2 -73.5Z" fill={p.wall[3]} opacity={0.5} />
  </g>
);

const Church = React.memo(function Church({ p }: { p: Paint }) {
  const [hi, lit, mid, shade] = p.wall;
  const cornice = (x: number, y: number, w: number, key?: number) => <g key={key}><path d={rect(x + 6, y + 17, w - 12, 13)} fill={shade} opacity={0.45} /><path d={rect(x, y, w, 7) + rect(x + 5, y + 7, w - 10, 10)} fill={hi} /><path d={rect(x + 5, y + 12, w - 10, 5)} fill={shade} opacity={0.35} /></g>;
  const shutter = (x: number, y: number, w: number, h: number) => (
    <g key={x + "" + y}>
      <path d={round(x, y + 6, w + 22, h + 17)} fill={p.trim} />
      <path d={round(x, y, w, h)} fill={p.hollow} />
      <path d={"M" + x + " " + y + "V" + (y - h) + Array.from({ length: Math.floor(h / 16) }, (_, i) => "M" + (x - w / 2) + " " + (y - i * 16) + "H" + (x + w / 2)).join("")} stroke={mid} strokeWidth={2} opacity={0.6} />
      <path d={rect(x - w / 2 - 16, y, w + 32, 9)} fill={hi} />
      <path d={rect(x - w / 2 - 12, y + 9, w + 24, 5)} fill={shade} opacity={0.5} />
    </g>
  );
  return (
    <g>
      <defs>
        <Grad id="cb-wall" gradientUnits="userSpaceOnUse" x1="-236" x2="236" y1="0" y2="60" s={[[0, hi], [0.55, lit], [1, mid]]} />
        <Grad id="cb-tow" gradientUnits="userSpaceOnUse" x1="236" x2="462" y1="0" y2="0" s={[[0, lit], [0.12, hi], [0.6, lit], [1, mid]]} />
        <Grad id="cb-low" down s={[[0, shade, 0], [1, shade, 0.45]]} />
      </defs>
      {/* the tower, its belfry open to the sky */}
      <path fillRule="evenodd" d={rect(236, -566, 226, 566) + BELLS.map(belfry).join("")} fill="url(#cb-tow)" />
      {BELLS.map((x) => (
        <g key={x}>
          <path fillRule="evenodd" d={round(x, -372, 100, 180) + belfry(x)} fill={p.trim} />
          {/* the thickness of the wall on the far side of each arch, in shade */}
          <path d={"M" + (x + 42) + " -372V-502A42 42 0 0 0 " + x + " -544A60 60 0 0 1 " + (x + 30) + " -500V-372Z"} fill={shade} opacity={0.75} />
          <path d={rect(x - 54, -372, 108, 9)} fill={hi} />
          <path d={rect(x - 48, -363, 96, 6)} fill={shade} opacity={0.5} />
          <path d={"M" + (x - 8) + " -560H" + (x + 8) + "L" + (x + 5) + " -540H" + (x - 5) + "Z"} fill={mid} />
        </g>
      ))}
      <path d={rect(240, -566, 13, 226) + rect(343, -566, 12, 194) + rect(445, -566, 13, 226) + rect(240, -322, 15, 322) + rect(443, -322, 15, 322)} fill={hi} />
      <path d={rect(253, -540, 4, 200) + rect(355, -540, 4, 170) + rect(255, -322, 4, 322)} fill={shade} opacity={0.3} />
      {shutter(349, -190, 54, 104)}
      {shutter(349, -36, 46, 74)}
      <path d={rect(446, -566, 16, 566)} fill={shade} opacity={0.45} />
      {/* the tower's cap */}
      <path d="M262 -580C264 -632 306 -662 349 -664C392 -662 434 -632 436 -580Z" fill="url(#cb-tow)" />
      <path d="M349 -664C392 -662 434 -632 436 -580H398C398 -622 380 -650 349 -664Z" fill={shade} opacity={0.4} />
      <path d="M306 -580C308 -622 324 -650 349 -664M349 -580V-664" fill="none" stroke={shade} strokeWidth={2.5} opacity={0.4} />
      <path d={rect(343, -682, 12, 20)} fill={lit} />
      <circle cx={349} cy={-690} r={10} fill={hi} />
      {cornice(228, -582, 242)}
      <Pin x={246} y={-580} s={0.8} p={p} />
      <Pin x={452} y={-580} s={0.8} p={p} />
      {cornice(230, -342, 238)}
      {/* the front and its curved gable */}
      <path d={GABLE} fill="url(#cb-wall)" />
      <path d={GABLE} fill="none" stroke={hi} strokeWidth={13} strokeLinejoin="round" />
      <path d="M0 -591C36 -591 70 -582 86 -549C104 -512 154 -524 159 -484L159 -446C170 -384 222 -388 229 -342" fill="none" stroke={shade} strokeWidth={5} opacity={0.4} />
      <path d={rect(-236, -340, 472, 340)} fill="url(#cb-wall)" />
      <path d={rect(-236, -130, 472, 130) + rect(236, -130, 226, 130)} fill="url(#cb-low)" />
      <path d="M-200 -388C-186 -404 -176 -420 -172 -440M200 -388C186 -404 176 -420 172 -440" stroke={shade} strokeWidth={3} fill="none" opacity={0.4} />
      <path d="M-150 -340V-474M150 -340V-474" stroke={hi} strokeWidth={16} />
      <path d="M-141 -340V-474M159 -340V-474" stroke={shade} strokeWidth={3} opacity={0.35} />
      {[-236, -128, 104, 212].map((x) => <g key={x}><path d={rect(x, -322, 24, 322) + rect(x - 5, -20, 34, 20) + rect(x - 4, -322, 32, 12)} fill={hi} /><path d={rect(x + 24, -310, 5, 290)} fill={shade} opacity={0.35} /></g>)}
      {cornice(-250, -342, 500)}
      <Pin x={-226} y={-340} p={p} />
      {shutter(-170, -104, 52, 118)}
      {shutter(170, -104, 52, 118)}
      {/* the rose window */}
      <g transform={"translate(0 " + ROSE_Y + ")"}><circle r={78} fill={shade} opacity={0.35} cx={4} cy={5} /><circle r={76} fill={p.trim} /><circle r={65} fill={shade} /><circle r={62} fill={p.off} /><g transform="scale(0.134)" opacity={0.8}><RoseGlass p={p} /></g><circle r={37} fill={p.trim} /><circle r={33} fill={p.metal[0]} /></g>
      {/* the doorway */}
      <path d={round(0, 0, 196, 266)} fill={shade} opacity={0.35} transform="translate(5 3)" />
      <path d={round(0, 0, 192, 262)} fill={p.trim} />
      <path d={round(0, 0, 166, 249)} fill="none" stroke={shade} strokeWidth={3} opacity={0.5} />
      <path d={round(0, 0, 150, 240)} fill={p.wood[2]} />
      <path d="M-13 -272H13L8 -238H-8Z" fill={hi} />
      <path d="M8 -272H13L8 -238H4Z" fill={shade} opacity={0.5} />
      {/* the cross */}
      <path d={rect(-14, -616, 28, 18)} fill={hi} />
      <path d={rect(-4, -668, 8, 54) + rect(-18, -652, 36, 8)} fill={hi} />
      <path d={rect(1.5, -668, 2.5, 54)} fill={shade} opacity={0.6} />
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * The place. cx, by = the doorstep; k = the church's scale; hz = the horizon.
 * ------------------------------------------------------------------ */
const place = (W: number, H: number, v: boolean) => (v ? { cx: 476, by: H - 500, k: 0.92, hz: H - 640 } : { cx: 1392, by: 872, k: 0.98, hz: 752 });
/** The path at y: its middle and half its width, wider towards the viewer. */
const pathAt = (W: number, H: number, v: boolean, y: number) => {
  const { cx, by } = place(W, H, v);
  const u = (y - by - 30) / (H - by - 30);
  return { x: cx + (v ? 64 : -20) * u - Math.sin(clamp(u) * Math.PI) * (v ? 26 : 14), w: mix(u, 74, v ? 330 : 250), u };
};

/** Everything on the ground: drawn once. */
const Land = React.memo(function Land({ W, H, v, p }: { W: number; H: number; v: boolean; p: Paint }) {
  const { cx, by, k } = place(W, H, v);
  const G = H - by;
  const X = (y: number, s: number) => {
    const q = pathAt(W, H, v, y);
    return f1(q.x + q.w * s) + " " + f1(y);
  };
  const ys = Array.from({ length: 15 }, (_, i) => by + 30 + (G - 20) * Math.pow(i / 14, 1.55));
  // flagstones, in three tones
  const stones = ["", "", ""];
  for (let i = 0; i < 14; i++) {
    const n = 4, a = ys[i], b = ys[i + 1], off = i % 2 ? 0.14 : -0.1;
    for (let j = 0; j <= n; j++) {
      const l = clamp((j / n) * 2 - 1 + off - 0.25 + rnd(i, j, 4) * 0.1, -1, 1), r = clamp(((j + 1) / n) * 2 - 1 + off - 0.25 + rnd(i, j + 1, 4) * 0.1, -1, 1);
      if (r - l < 0.05) continue;
      const g = 0.012, q = (b - a) * 0.07;
      stones[Math.floor(rnd(i, j, 9) * 3)] += "M" + X(a + q, l + g) + "L" + X(a + q, r - g) + "L" + X(b - q, r - g) + "L" + X(b - q, l + g) + "Z";
    }
  }
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <FlowerDefs />
      <defs><Grad id="cb-hill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={by - 20} y2={H} s={[[0, p.grass[0]], [0.35, p.grass[1]], [1, p.grass[2]]]} /><Grad id="cb-path" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={by} y2={H} s={[[0, p.path[0]], [1, p.path[1]]]} /></defs>
      <path d={"M-80 " + (H + 60) + "V" + (by + 74) + "C" + f1(cx - 420) + " " + (by + 40) + " " + f1(cx - 300) + " " + (by - 4) + " " + f1(cx - 200) + " " + (by - 6) + "H" + f1(cx + 440) + "C" + f1(cx + 520) + " " + (by - 2) + " " + f1(cx + 620) + " " + (by + 50) + " " + (W + 80) + " " + (by + 74) + "V" + (H + 60) + "Z"} fill="url(#cb-hill)" />
      {/* the church's shadow on the grass */}
      <path d={"M" + f1(cx + 150) + " " + (by + 2) + "H" + f1(cx + 470 * k) + "L" + f1(cx + 560) + " " + (by + 46) + "Q" + f1(cx + 380) + " " + (by + 60) + " " + f1(cx + 200) + " " + (by + 30) + "Z"} fill={p.grass[2]} opacity={0.4} />
      {[0, 1].map((n) => (
        <path key={n} fill={n ? p.grass[0] : p.grass[2]} opacity={n ? 0.45 : 0.32} d={Array.from({ length: v ? 90 : 130 }, (_, i) => {
          const y = by + 40 + Math.pow(rnd(i, 3 + n, 6), 1.2) * (G - 40), s = 0.4 + ((y - by) / G) * 0.8, x = rnd(i, 1 + n, 6) * W;
          return "M" + f1(x - 4 * s) + " " + f1(y) + "q" + f1(-2 * s) + " " + f1(-10 * s) + " " + f1(-9 * s) + " " + f1(-15 * s) + "q" + f1(9 * s) + " " + f1(3 * s) + " " + f1(11 * s) + " " + f1(10 * s) + "q0 " + f1(-9 * s) + " " + f1(4 * s) + " " + f1(-17 * s) + "q" + f1(2 * s) + " " + f1(10 * s) + " 0 " + f1(22 * s) + "Z";
        }).join("")} />
      ))}
      <g transform={"translate(" + cx + " " + by + ") scale(" + k + ")"}><Church p={p} />{[0, 1, 2, 3].map((i) => <g key={i}><path d={rect(-104 - i * 13, i * 11, 208 + i * 26, 5)} fill={p.step[0]} /><path d={rect(-104 - i * 13, i * 11 + 5, 208 + i * 26, 6)} fill={p.step[1]} /></g>)}<Shrubs /></g>
      <path d={"M" + ys.map((y) => X(y, -1.05)).join("L") + "L" + [...ys].reverse().map((y) => X(y, 1.05)).join("L") + "Z"} fill={p.path[1]} />
      {stones.map((d, i) => <path key={i} d={d} fill="url(#cb-path)" opacity={[1, 0.82, 0.62][i]} />)}
      <Beds W={W} H={H} v={v} p={p} />
    </svg>
  );
});

/** White flowers and lanterns along both sides of the path. `lit`: the lanterns' light, and the flowers again on top of it. */
const Beds = React.memo(function Beds({ W, H, v, p, lit = false }: { W: number; H: number; v: boolean; p: Paint; lit?: boolean }) {
  const { by } = place(W, H, v), n = v ? 12 : 9;
  return (
    <>
      {Array.from({ length: n * 2 }, (_, j) => {
        const i = j >> 1, s = j % 2 ? 1 : -1, y = by + 44 + (H - by - 70) * Math.pow(i / (n - 1), 1.7);
        const q = pathAt(W, H, v, y), g = 0.34 + q.u * (v ? 1.15 : 0.95), x = q.x + s * (q.w + 74 * g);
        return (
          <g key={j}>
            {i % 3 !== 1 ? null : lit ? <circle cx={f1(x)} cy={f1(y - 46 * g)} r={f1(160 * g)} fill="url(#cb-bulb)" /> : <PathLamp x={x} y={y - 4} s={g} p={p} />}
            <use href="#cb-tuft" opacity={lit ? 0.62 : 1} transform={"translate(" + f1(q.x + s * (q.w + 14 * g)) + " " + f1(y + 6) + ") scale(" + (g * s).toFixed(2) + " " + (g * (0.9 + rnd(i, s, 8) * 0.25)).toFixed(2) + ")"} />
          </g>
        );
      })}
    </>
  );
});

/** A lantern on an iron stand by the path; its light is drawn by Lights. */
const PathLamp = ({ x, y, s, p }: { x: number; y: number; s: number; p: Paint }) => (
  <g transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s.toFixed(2) + ")"}>
    <ellipse cy={2} rx={30} ry={6} fill={p.grass[2]} opacity={0.5} />
    <path d="M-20 0H20V-8H-20ZM-24 -78H24L10 -98H-10ZM-17 -78H-12V-8H-17ZM12 -78H17V-8H12Z" fill={p.metal[2]} />
    <path d="M-12 -78H12V-8H-12Z" fill="#FFF3CE" opacity={0.85} />
    <path d="M-6 -8V-34Q0 -38 6 -34V-8Z" fill="#FFFDF2" />
    <path d="M0 -56Q8 -44 0 -36Q-8 -44 0 -56Z" fill="#F7A83A" />
    <circle cy={-104} r={8} fill="none" stroke={p.metal[2]} strokeWidth={4} />
  </g>
);

const skyCss = (c: string[], v: boolean) => "linear-gradient(180deg," + c.map((x, i) => x + " " + (v ? [0, 26, 54, 79, 100] : [0, 34, 70, 89, 100])[i] + "%").join(",") + ")";

function Place({ T, total, theme, W, H, v, data }: { T: number; total: number; theme: Theme; W: number; H: number; v: boolean; data: Data }) {
  const p = paintOf(theme);
  const g = place(W, H, v);
  const at = plan(data);
  const eve = tw(T, (at.reception ?? at.close) - 500, 2400, E.inOutCubic);
  // the camera: from the belfry back to the whole church, a slow push, and into the rose window for the date
  const back = tw(T, 1300, 2700, E.inOutCubic);
  const dive = T >= at.date && T < at.date + 1500 ? tw(T, at.date, 1300, E.inOutCubic) : 0;
  const push = 1 + clamp(T / Math.max(1, total)) * 0.05;
  const from = back < 1 ? { x: 349, y: -462, z: v ? 3.3 : 2.5, sx: v ? 540 : 1330, sy: v ? H * 0.47 : 560, q: 1 - back } : dive ? { x: 0, y: ROSE_Y, z: 6, sx: W / 2, sy: roseAt(H, v), q: dive } : { x: 0, y: 0, z: 1, sx: g.cx, sy: g.by, q: 0 };
  const fx = g.cx + from.x * g.k, fy = g.by + from.y * g.k;
  const z = Math.exp(Math.log(from.z) * from.q) * push;
  const rx = g.cx + (fx - g.cx) * push, ry = g.by + (fy - g.by) * push; // where the point stands with the slow push alone
  // will-change only when the camera is (nearly) still: a layer keeps the scale it was made at, and 3.3x would fill a phone's memory
  const move: React.CSSProperties = { position: "absolute", inset: 0, overflow: "visible", transformOrigin: "0 0", willChange: z < 1.2 ? "transform" : "auto", transform: "translate(" + f1(mix(from.q, rx, from.sx) - z * fx) + "px," + f1(mix(from.q, ry, from.sy) - z * fy) + "px) scale(" + z.toFixed(4) + ")" };
  if (T > at.date + 1500 && T < at.venue) return null; // behind the date's wall
  const box = { width: W, height: H, viewBox: "0 0 " + W + " " + H };
  const sunX = v ? 150 : 1010, sunY = g.hz - (p.night ? 210 : 74);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: g.hz + 40, background: skyCss(p.sky, v) }} />
      {eve ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: g.hz + 40, background: skyCss(p.eve, v), opacity: eve }} /> : null}
      <svg {...box} style={move}>
        <defs><Grad radial id="cb-sun" s={[[0, p.sun], [0.12, p.halo, 0.75], [0.45, p.halo, 0.28], [1, p.halo, 0]]} /><Grad id="cb-sea" down s={[[0, p.sea[0]], [1, p.sea[1]]]} /></defs>
        {p.stars[0] + eve * p.stars[1] ? (
          <g opacity={mix(eve, p.stars[0], p.stars[1])}><Stars W={W} H={H} n={v ? 80 : 100} /></g>
        ) : null}
        <g opacity={1 - eve * 0.75}><circle cx={sunX} cy={sunY} r={v ? 520 : 440} fill="url(#cb-sun)" /><circle cx={sunX} cy={sunY} r={p.night ? 44 : 52} fill={p.sun} /></g>
        <SeaAndPalms T={T} eve={eve} W={W} H={H} v={v} p={p} sunX={sunX} />
      </svg>
      <div style={move}><Land W={W} H={H} v={v} p={p} /></div>
      {eve ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg," + p.tint + "00 26%," + p.tint + " 46%," + p.tint + "A8 100%)", opacity: eve * p.dim }} /> : null}
      <svg {...box} style={move}>
        {p.night || eve ? (
          <g opacity={p.night ? 0.75 + eve * 0.25 : eve}><Beds W={W} H={H} v={v} p={p} lit /></g>
        ) : null}
        <g transform={"translate(" + g.cx + " " + g.by + ") scale(" + g.k + ")"}><LitFront p={p} o={p.night ? 1 : eve} up={eve} /><Doors T={T} p={p} /><Bells T={T} p={p} still={eve} /><Doves T={T} p={p} /></g>
      </svg>
      <svg {...box} style={move}><Lights T={T} eve={eve} W={W} H={H} v={v} p={p} /></svg>
    </>
  );
}

function SeaAndPalms({ T, eve, W, H, v, p, sunX }: { T: number; eve: number; W: number; H: number; v: boolean; p: Paint; sunX: number }) {
  const { by, hz } = place(W, H, v);
  const boats: [number, number, number][] = v ? [[236, 26, 0.34], [92, 60, 0.6], [1016, 40, 0.5]] : [[250, 26, 0.5], [610, 54, 0.74], [860, 22, 0.36]];
  const palms: [number, number, number, number, number][] = v ? [[8, by + 80, 430, 0.98, 40], [262, by + 40, 316, 0.74, -34], [1046, by + 60, 330, 0.92, -26]] : [[1066, by + 30, 330, 0.9, -34], [964, by + 50, 236, 0.72, 26], [1890, by + 60, 380, 0.95, -30]];
  return (
    <>
      <path d={"M-60 " + (hz + 1) + "Q" + W * 0.1 + " " + (hz - 62) + " " + W * 0.3 + " " + (hz - 30) + "T" + W * 0.55 + " " + (hz + 1) + "ZM" + W * 0.72 + " " + (hz + 1) + "Q" + W * 0.88 + " " + (hz - 70) + " " + (W + 60) + " " + (hz - 46) + "V" + (hz + 1) + "Z"} fill={p.far} />
      <rect x={-60} y={hz} width={W + 120} height={H - hz} fill="url(#cb-sea)" />
      <rect x={-60} y={hz} width={W + 120} height={3} fill={p.sun} opacity={0.6} />
      {/* the sun's road on the water */}
      {Array.from({ length: 13 }, (_, i) => {
        const w = 40 + rnd(i, 2, 3) * 70 + i * 6;
        return <rect key={i} x={f1(sunX - w / 2 + (rnd(i, 1, 3) - 0.5) * (30 + i * 9) + Math.sin(T / 900 + i * 1.4) * 9)} y={f1(hz + 6 + i * (v ? 13 : 11))} width={f1(w)} height={4} rx={2} fill={p.sun} opacity={f1((0.5 + 0.3 * Math.sin(T / 700 + i * 2)) * (1 - eve * 0.5))} />;
      })}
      {boats.map(([x, y, s], i) => (
        <g key={i} transform={"translate(" + f1(x + Math.sin(T / 5000 + i) * 16) + " " + f1(hz + y + Math.sin(T / 1100 + i * 2) * 2.5) + ") rotate(" + f1(Math.sin(T / 1300 + i * 2) * 1.6) + ") scale(" + s + ")"}>
          <path d="M-8 -14V-132L74 -30Q34 -20 -8 -14Z" fill={p.wall[0]} />
          <path d="M-14 -14V-112Q-50 -60 -58 -22Q-36 -14 -14 -14Z" fill={p.wall[2]} />
          <path d="M-11 0V-138" stroke={p.wood[1]} strokeWidth={5} />
          <path d="M-84 -16Q-40 2 0 2Q50 2 92 -22Q74 26 40 28H-40Q-68 24 -84 -16Z" fill={p.wood[0]} />
          <path d="M-76 -2Q0 18 84 -6Q74 26 40 28H-40Q-64 24 -76 -2Z" fill={p.wood[2]} />
        </g>
      ))}
      {palms.map(([x, y, h, s, lean], i) => (
        <g key={i}>
          <path d={"M" + (x - 13 * s) + " " + y + "Q" + f1(x - 8 * s + lean * 0.1) + " " + f1(y - h * 0.55) + " " + f1(x + lean - 5 * s) + " " + f1(y - h) + "H" + f1(x + lean + 6 * s) + "Q" + f1(x + 10 * s + lean * 0.1) + " " + f1(y - h * 0.5) + " " + (x + 15 * s) + " " + y + "Z"} fill={p.bark[1]} />
          <path d={"M" + (x - 13 * s) + " " + y + "Q" + f1(x - 8 * s + lean * 0.1) + " " + f1(y - h * 0.55) + " " + f1(x + lean - 5 * s) + " " + f1(y - h) + "H" + f1(x + lean) + "Q" + f1(x + lean * 0.1) + " " + f1(y - h * 0.5) + " " + x + " " + y + "Z"} fill={p.bark[0]} />
          <g transform={"translate(" + f1(x + lean) + " " + f1(y - h) + ") rotate(" + f1(Math.sin(T / 1700 + i * 2) * 2.2) + ") scale(" + s + ")"}><Crown p={p} /></g>
        </g>
      ))}
    </>
  );
}
const Crown = React.memo(function Crown({ p }: { p: Paint }) {
  return <>{CROWN.map((d, i) => <path key={i} d={d} fill={p.palm[2 - i]} />)}<circle cx={-9} cy={9} r={9} fill={p.bark[1]} /><circle cx={8} cy={11} r={9} fill={p.bark[0]} /></>;
});

const Shrubs = () => <>{[-222, -186, -150, 146, 186, 262, 300, 372, 420, 452].map((x, i) => <use key={x} href="#cb-tuft" transform={"translate(" + x + " " + (i % 2 ? 7 : 3) + ") scale(" + (0.42 + rnd(i, 2, 7) * 0.18).toFixed(2) + ")"} />)}</>;
/** The church after dark: lamps at the foot of the walls, light in the windows. */
const WASH = [[-224, -4, 62, 330], [-116, -4, 66, 330], [116, -4, 66, 330], [224, -4, 62, 330], [349, -4, 150, 200], [262, -4, 58, 330], [440, -4, 58, 330], [0, -342, 230, 190], [-158, -342, 42, 170], [158, -342, 42, 170], [349, -342, 150, 260]];
const LitFront = React.memo(function LitFront({ p, o, up }: { p: Paint; o: number; up: number }) {
  if (!o) return null;
  return (
    <g opacity={o}>
      <defs>
        <Grad radial id="cb-up" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} s={[[0, "#FFE6AC", 0.95], [0.4, "#FFCB80", 0.5], [1, "#FFC070", 0]]} />
        <clipPath id="cb-front"><path clipRule="evenodd" d={GABLE + rect(-236, -340, 472, 340) + rect(236, -566, 226, 566) + BELLS.map(belfry).join("")} /></clipPath>
        <Grad id="cb-lit" down s={[[0, "#F7B95A"], [1, "#FFE9AE"]]} />
      </defs>
      <g opacity={up}><g clipPath="url(#cb-front)">{WASH.map(([x, y, a, b], i) => <path key={i} transform={"translate(" + x + " " + y + ") scale(" + a + " " + b + ")"} d="M-1 0A1 1 0 0 1 1 0Z" fill="url(#cb-up)" />)}</g><Shrubs />{BELLS.map((x) => <circle key={x} cx={x} cy={-440} r={96} fill="url(#cb-bulb)" opacity={0.7} />)}</g>
      {[[-170, -104, 52, 118], [170, -104, 52, 118], [349, -190, 54, 104], [349, -36, 46, 74]].map(([x, y, w, h]) => (
        <g key={x + y}>
          <circle cx={x} cy={y - h / 2} r={h} fill="url(#cb-bulb)" opacity={0.4} />
          <path d={round(x, y, w, h)} fill="url(#cb-lit)" />
          <path d={"M" + x + " " + y + "V" + (y - h) + Array.from({ length: Math.floor(h / 26) }, (_, i) => "M" + (x - w / 2) + " " + (y - 26 - i * 26) + "h" + w).join("")} stroke="#9A5A2A" strokeWidth={2.5} opacity={0.75} />
        </g>
      ))}
      <g transform={"translate(0 " + ROSE_Y + ")"}><circle r={150} fill="url(#cb-bulb)" opacity={0.6} /><circle r={62} fill={p.off} /><g transform="scale(0.134)"><RoseGlass p={p} /></g><circle r={37} fill="#FFFDF2" /><circle r={33} fill="#FFE9AE" /></g>
    </g>
  );
});

/** The doors open and the light of the church comes out. */
function Doors({ T, p }: { T: number; p: Paint }) {
  const open = tw(T, 3500, 1800, E.inOutCubic);
  const s = mix(open, 1, 0.2);
  return (
    <g>
      <defs><Grad id="cb-in" down s={[[0, "#E9A04A"], [0.55, "#FFD98A"], [1, "#FFF4CF"]]} /></defs>
      {open ? (
        <g opacity={clamp(open * 3)}>
          <path d={round(0, 0, 150, 240)} fill="url(#cb-in)" />
          <path d={round(0, -34, 82, 150)} fill="#FFF3CC" />
          <path d="M-26 0L-11 -34H11L26 0Z" fill="#FFFFFF" opacity={0.8} />
          <path d={[-58, -46, 46, 58].map((x) => rect(x - 2.5, -62, 5, 62)).join("")} fill="#B9702E" opacity={0.55} />
          <path d={[-58, -46, 46, 58].map((x) => "M" + x + " -80Q" + (x + 6) + " -69 " + x + " -62Q" + (x - 6) + " -69 " + x + " -80Z").join("")} fill="#FFFDF0" />
        </g>
      ) : null}
      {[1, -1].map((m) => (
        <g key={m} transform={"scale(" + m + " 1) translate(-75 0) scale(" + s.toFixed(3) + " 1)"}>
          <path d="M0 0V-165A75 75 0 0 1 75 -240V0Z" fill={p.wood[1]} />
          <path d="M9 -10V-70H66V-10ZM9 -82V-148H66V-82ZM10 -160H66V-226Q18 -216 10 -160Z" fill={p.wood[0]} />
          <path d="M9 -10V-70H14V-10ZM9 -82V-148H14V-82ZM10 -160H66V-155H10Z" fill={p.wood[2]} opacity={0.6} />
          <circle cx={65} cy={-106} r={4} fill={p.metal[1]} />
          <path d="M0 0V-165A75 75 0 0 1 75 -240V0Z" fill={p.wood[2]} opacity={open * 0.5} />
          <g transform="translate(38 -118) scale(0.5)">{Array.from({ length: 9 }, (_, i) => <use key={i} href="#cb-rose" transform={"rotate(" + i * 40 + ") translate(0 -36) scale(0.5)"} />)}</g>
        </g>
      ))}
    </g>
  );
}

/** Two bells, real pendulums: each at its own pace, the clapper always a little behind its bell. They stop for the evening. */
function Bells({ T, p, still }: { T: number; p: Paint; still: number }) {
  const [c0, c1, c2] = p.metal;
  return (
    <g>
      <defs><Grad id="cb-bell" x1="0" x2="1" s={[[0, c1], [0.28, c0], [0.6, c1], [1, c2]]} /><clipPath id="cb-arches"><path d={BELLS.map(belfry).join("")} /></clipPath></defs>
      <g clipPath="url(#cb-arches)">
        <path d={rect(250, -520, 200, 11)} fill={p.wood[1]} />
        {BELLS.map((x, i) => {
          const w = 0.0043 - i * 0.00042, from = 350 + i * 420;
          const amp = mix(tw(T, from, 2600, E.outQuad), 0, 27) * mix(tw(T, 5200, 4000, E.inOutQuad), 1, 0.5) * (1 - still);
          const s = i ? -1 : 1, a = s * Math.sin((T - from) * w) * amp, b = s * Math.sin((T - from) * w - 0.75) * amp * 1.35;
          return (
            <g key={x} transform={"translate(" + x + " -512)"}>
              <g transform={"rotate(" + f1(b) + ")"}><path d="M-2 20H2L3 86H-3Z" fill={c2} /><circle cy={90} r={8.5} fill={c2} /></g>
              <g transform={"rotate(" + f1(a) + ")"}>
                <path d="M-15 -8H15V8H-15ZM-5 6H5V20H-5Z" fill={p.wood[2]} />
                <path d="M0 14C-16 14 -20 28 -21 46C-22 64 -26 74 -34 84H34C26 74 22 64 21 46C20 28 16 14 0 14Z" fill="url(#cb-bell)" />
                <path d="M-22 58Q0 66 22 58L23 63Q0 71 -23 63ZM-19 32Q0 39 19 32V35Q0 42 -19 35Z" fill={c2} opacity={0.55} />
                <path d="M-12 24Q-17 44 -20 72L-14 74Q-12 44 -7 22Z" fill="#FFFFFF" opacity={0.45} />
                <rect x={-36} y={80} width={72} height={8} rx={4} fill={c1} />
                <rect x={-36} y={85} width={72} height={3} rx={1.5} fill={c2} />
              </g>
            </g>
          );
        })}
      </g>
    </g>
  );
}

/** Doves leave the tower one after another. */
function Doves({ T, p }: { T: number; p: Paint }) {
  if (T > 4500) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const u = (T - 700 - i * 130) / (1900 + rnd(i, 1, 2) * 700);
        if (u <= 0 || u >= 1) return null;
        const side = i % 3 === 2 ? 1 : -1;
        const e = Math.pow(u, 1.25);
        const x = 262 + rnd(i, 2, 2) * 180 + side * e * (260 + rnd(i, 3, 2) * 420), y = -590 + 12 * Math.sin(u * 9 + i) - e * (40 + rnd(i, 4, 2) * 170);
        const beat = Math.sin(T * 0.019 + i * 1.7), s = 0.44 + rnd(i, 5, 2) * 0.24;
        const wing = (m: number, fill: string) => <path d="M-6 0C2 -20 6 -46 -14 -70C4 -62 28 -40 22 -4Z" transform={"scale(1 " + (m * (beat * 0.8 + 0.3)).toFixed(2) + ")"} fill={fill} />;
        return (
          <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + (s * side).toFixed(2) + " " + s.toFixed(2) + ") rotate(-24)"} opacity={clamp(u * 12) * clamp((1 - u) * 5)}>
            {wing(0.8, p.wall[2])}
            <path d="M-34 6L-58 -4L-54 6L-60 14ZM-38 8C-20 -8 14 -12 30 -6C36 -14 50 -12 51 -4L58 0L50 3C44 12 10 20 -14 14Z" fill={p.wall[0]} />
            <path d="M-38 8C-14 14 20 12 48 4C40 14 10 20 -14 14Z" fill={p.wall[2]} />
            {wing(1, "#FFFFFF")}
          </g>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ *
 * The evening's lamps
 * ------------------------------------------------------------------ */
type Strand = [number, number, number, number, number, number]; // from, to, sag, bulbs
const Strings = React.memo(function Strings({ W, H, v, phase }: { W: number; H: number; v: boolean; phase: number }) {
  const { cx, by, k } = place(W, H, v);
  const list: Strand[] = [
    [-30, 24, W / 2, 34, v ? 52 : 40, v ? 6 : 10],
    [W / 2, 34, W + 30, 24, v ? 52 : 40, v ? 6 : 10],
    [v ? -40 : 1034, by - 300, cx - 236 * k, by - 352 * k, 24, v ? 5 : 4],
    [cx - 236 * k, by - 352 * k, cx + 236 * k, by - 352 * k, 15, 13],
    [cx + 238 * k, by - 566 * k, cx + 460 * k, by - 566 * k, 13, 7],
    [cx + 460 * k, by - 566 * k, W + 40, by - 470, 26, 4],
    ...(v ? [] : [[860, by - 250, 1034, by - 300, 26, 4] as Strand]),
  ];
  return (
    <g>
      {list.map(([x0, y0, x1, y1, sag, n], j) => (
        <React.Fragment key={j}>
          {phase === 0 ? <path d={"M" + f1(x0) + " " + f1(y0) + "Q" + f1((x0 + x1) / 2) + " " + f1((y0 + y1) / 2 + sag * 2) + " " + f1(x1) + " " + f1(y1)} fill="none" stroke="#2B2230" strokeWidth={3} opacity={0.7} /> : null}
          {Array.from({ length: n }, (_, i) => {
            if (i % 3 !== phase) return null;
            const u = (i + 0.5) / n, x = mix(u, x0, x1), y = mix(u, y0, y1) + sag * 4 * u * (1 - u);
            return <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + (j < 2 ? 1.25 : 0.8) + ")"}><circle cy={16} r={42} fill="url(#cb-bulb)" /><path d="M-4 0H4V8H-4Z" fill="#2B2230" /><path d="M0 6C10 6 11 18 0 28C-11 18 -10 6 0 6Z" fill="#FFF4CC" /></g>;
          })}
        </React.Fragment>
      ))}
    </g>
  );
});
function Lights({ T, eve, W, H, v, p }: { T: number; eve: number; W: number; H: number; v: boolean; p: Paint }) {
  const { cx, by, k } = place(W, H, v);
  const open = tw(T, 3500, 2200, E.inOutCubic);
  const q = pathAt(W, H, v, by + (H - by) * 0.75);
  return (
    <g>
      <defs><Grad radial id="cb-bulb" s={[[0, "#FFE3A0", 0.95], [0.35, "#FFC766", 0.38], [1, "#FFB347", 0]]} /><Grad id="cb-spill" down s={[[0, "#FFF0BE", 0.9], [1, "#FFE0A0", 0]]} /></defs>
      {/* the light of the doors on the steps and the path */}
      {open ? (
        <g opacity={open * mix(Math.max(eve, p.night ? 0.7 : 0), 0.55, 0.85)}>
          <circle cx={cx} cy={by - 100 * k} r={300 * k} fill="url(#cb-bulb)" opacity={0.36} />
          <path d={"M" + f1(cx - 72 * k) + " " + by + "H" + f1(cx + 72 * k) + "L" + f1(q.x + q.w * 0.7) + " " + f1(by + (H - by) * 0.75) + "H" + f1(q.x - q.w * 0.7) + "Z"} fill="url(#cb-spill)" opacity={0.7} />
        </g>
      ) : null}
      {eve ? [0, 1, 2].map((n) => <g key={n} opacity={f1(clamp(eve * 3 - n) * (0.88 + 0.12 * Math.sin(T / 640 + n * 2.1)))}><Strings W={W} H={H} v={v} phase={n} /></g>) : null}
    </g>
  );
}
/** Where the great rose window stands on the canvas (its middle). */
const roseAt = (H: number, v: boolean) => (v ? H * 0.38 : 540);

/* ------------------------------------------------------------------ *
 * The couple, from behind, arm in arm: 760 x 960, his feet at y = 830. What moves (veil, train, hem) is drawn per frame.
 * ------------------------------------------------------------------ */
const GOWN = ["#FFFFFF", "#F7F1EA", "#E6DEDF", "#C9C0CB", "#A79DB0"];
const SKIN = ["#B97A50", "#9A5E3C"];

const Groom = React.memo(function Groom({ p, rim }: { p: Paint; rim: string }) {
  const [c0, c1, c2] = p.suit;
  return (
    <g>
      <defs><Grad id="cb-suit" x1="0" x2="1" s={[[0, c1], [0.34, c0], [0.62, c1], [1, c2]]} /></defs>
      <path d="M440 470L446 806H496L504 560L516 806H566L574 470Z" fill={c1} />
      <path d="M440 470L446 806H458L462 480ZM504 560L516 806H530L522 540ZM566 806L574 470L558 480L548 806Z" fill={c2} opacity={0.8} />
      <path d="M472 520L476 800" stroke={c0} strokeWidth={5} opacity={0.6} />
      <path d="M442 802Q470 792 498 802L500 826Q470 838 438 826ZM514 802Q540 792 568 802L572 826Q542 838 512 826Z" fill="#17130F" />
      <path d="M446 808Q470 798 494 808M518 808Q541 798 564 808" stroke="#6B5A4A" strokeWidth={3} fill="none" />
      {/* arms */}
      <path d="M426 196C402 216 394 270 386 330C384 352 392 366 410 368L446 350L456 240Z" fill={c1} />
      <path d="M426 196C402 216 394 270 386 330C392 300 404 250 434 220Z" fill={c0} />
      <path d="M584 196C610 214 616 280 620 350C623 400 622 440 618 478L584 480C582 440 578 400 572 350L560 240Z" fill={c1} />
      <path d="M602 220C612 262 614 310 616 360C618 410 616 450 614 478L600 479C606 400 604 300 588 230Z" fill={c2} />
      <path d="M584 478L618 476L618 488L585 490Z" fill="#F7F2EA" />
      <path d="M587 490Q584 520 596 532Q612 534 617 516L617 488Z" fill={SKIN[0]} />
      <path d="M605 489Q612 512 604 533Q615 530 617 516L617 488Z" fill={SKIN[1]} />
      {/* jacket */}
      <path d="M458 172Q505 154 552 172Q588 180 590 214C586 280 572 320 574 360C576 420 584 480 588 520Q546 534 508 530L505 500L502 530Q462 534 424 520C430 470 438 420 440 360C440 320 424 280 420 214Q424 180 458 172Z" fill="url(#cb-suit)" />
      <path d="M505 178V500" stroke={c2} strokeWidth={3} opacity={0.8} />
      <path d="M505 430L494 531M505 430L517 531" stroke={c2} strokeWidth={4} />
      <path d="M444 356Q505 372 572 356" stroke={c2} strokeWidth={3} fill="none" opacity={0.6} />
      <path d={fold(446, 230, 470, 356, 14, 6) + fold(566, 230, 540, 356, 16, -6) + fold(452, 372, 446, 520, 16, 4) + fold(560, 372, 566, 520, 18, -4)} fill={c2} opacity={0.55} />
      <path d="M430 206Q440 184 470 180Q440 200 438 236Z" fill={c0} />
      {/* neck and head */}
      <path d="M480 128H530V172Q505 186 480 172Z" fill={SKIN[0]} />
      <path d="M512 128H530V172Q520 178 510 180Z" fill={SKIN[1]} />
      <path d="M470 178Q505 158 540 178L536 162Q505 146 474 162Z" fill="#FBF8F2" />
      <path d="M462 182Q505 164 548 182L544 172Q505 154 466 172Z" fill={c2} />
      <ellipse cx={463} cy={100} rx={8} ry={13} fill={SKIN[0]} />
      <ellipse cx={547} cy={100} rx={8} ry={13} fill={SKIN[1]} />
      <path d="M464 86C462 40 486 24 508 24C534 24 550 44 546 88C544 116 536 138 530 142Q505 150 480 142C472 134 465 112 464 86Z" fill="#231713" />
      <path d="M470 78C474 48 492 36 512 36M482 128Q490 100 486 62M504 134Q508 96 502 52M526 130Q528 96 522 60" fill="none" stroke="#5A4034" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
      <path d="M464 86C462 40 486 24 508 24M426 196C402 216 394 270 386 326M546 60C552 80 547 100 545 110M590 200C612 220 616 290 620 360" fill="none" stroke={rim} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
    </g>
  );
});

const Bride = React.memo(function Bride() {
  return (
    <g>
      {/* her arm in his */}
      <path d="M334 236C356 252 374 290 392 330L416 338Q424 352 410 362L378 366C356 340 336 310 322 280Z" fill={GOWN[1]} />
      <path d="M330 262C344 300 362 336 384 364L378 366C356 340 336 310 322 280Z" fill={GOWN[3]} opacity={0.8} />
      <path d="M402 334Q424 330 434 340Q438 350 426 354Q412 358 402 354Z" fill={SKIN[0]} />
      {/* bodice: an open back, lace over it, covered buttons */}
      <path d="M236 230Q286 208 336 230Q348 244 342 276C336 316 326 344 326 378Q286 392 246 378C246 344 236 316 228 276Q222 244 236 230Z" fill={GOWN[1]} />
      <path d="M250 226Q286 214 322 226Q318 280 286 316Q254 280 250 226Z" fill={SKIN[0]} />
      <path d="M250 226Q286 214 322 226Q318 280 286 316Q254 280 250 226Z" fill={GOWN[0]} opacity={0.3} />
      <path d="M250 226Q254 280 286 316Q318 280 322 226" fill="none" stroke={GOWN[0]} strokeWidth={7} strokeDasharray="1 7" strokeLinecap="round" />
      <path d="M326 250C326 300 316 340 318 379L326 378C326 344 336 316 342 276Q346 252 338 234Z" fill={GOWN[3]} opacity={0.75} />
      <path d={fold(258, 300, 262, 380, 12, -3) + fold(312, 300, 306, 382, 14, 3)} fill={GOWN[3]} opacity={0.5} />
      <path d="M286 322V384" stroke={GOWN[4]} strokeWidth={6} strokeDasharray="0.5 11" strokeLinecap="round" />
    </g>
  );
});

const BrideHead = React.memo(function BrideHead({ rim }: { rim: string }) {
  return (
    <g>
      <path d="M266 170H306V222Q286 234 266 222Z" fill={SKIN[0]} />
      <path d="M294 170H306V222Q300 228 290 229Z" fill={SKIN[1]} />
      <ellipse cx={247} cy={142} rx={6} ry={10} fill={SKIN[0]} />
      <path d="M244 134C242 96 264 80 286 80C310 80 330 98 327 136C325 164 306 184 286 184C264 184 246 164 244 134Z" fill="#2A1712" />
      <path d="M256 128C260 102 274 92 290 92M264 150C270 120 284 106 300 104M312 160C318 136 314 118 304 108" fill="none" stroke="#6A4130" strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />
      <ellipse cx={286} cy={176} rx={27} ry={23} fill="#1F100D" />
      <path d="M266 172Q286 158 306 172M264 182Q286 168 308 182M270 192Q286 180 302 192" fill="none" stroke="#5E392A" strokeWidth={3} opacity={0.8} />
      {[[252, 152, 0.4], [262, 162, 0.3], [320, 152, 0.4], [310, 163, 0.3]].map(([x, y, s], i) => <use key={i} href="#cb-rose" transform={"translate(" + x + " " + y + ") scale(" + s + ") rotate(" + i * 40 + ")"} />)}
      <path d="M244 134C242 96 264 80 286 80" fill="none" stroke={rim} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    </g>
  );
});

const Bouquet = React.memo(function Bouquet() {
  return (
    <g>
      <path d="M232 232C206 248 194 300 186 350C180 392 176 420 172 446L200 454C210 420 220 388 226 352L246 280Z" fill={GOWN[1]} />
      <path d="M246 280L226 352C220 388 210 420 200 454L190 451C200 400 212 340 232 262Z" fill={GOWN[3]} opacity={0.8} />
      <path d="M172 444L201 452" stroke={GOWN[0]} strokeWidth={8} strokeDasharray="1 7" strokeLinecap="round" />
      <path d="M174 450Q164 474 176 486Q194 490 200 472L200 454Z" fill={SKIN[0]} />
      {[160, 118, 60, 205, 250].map((a, i) => <use key={a} href="#cb-euc" transform={"translate(166 512) rotate(" + a + ") scale(" + [0.72, 0.86, 0.6, 0.62, 0.5][i] + ")"} />)}
      <path d="M176 500Q168 560 150 606M180 500Q186 566 176 622" fill="none" stroke="#FBF6EC" strokeWidth={6} strokeLinecap="round" />
      {[[166, 548, 0.86], [134, 520, 0.86], [196, 522, 0.8], [150, 488, 0.8], [184, 492, 0.76], [166, 516, 0.95], [130, 550, 0.6], [196, 550, 0.6]].map(([x, y, s], i) => <use key={i} href="#cb-rose" transform={"translate(" + x + " " + y + ") scale(" + s + ") rotate(" + i * 47 + ")"} />)}
    </g>
  );
});

function Couple({ t, w, p, rim, step = 0 }: { t: number; w: number; p: Paint; rim: string; step?: number }) {
  const a = Math.sin(t / 1150) * 7, b = Math.sin(t / 1150 - 1) * 9, c = Math.sin(t / 1500 + 1) * 6; // the breeze: veil, train, hem
  const walk = Math.sin(t / 330) * step;
  const L = (x: number, k = 1) => f1(x + b * k);
  const gown = "M246 374C238 470 176 636 128 780C" + L(104) + " 850 " + L(66, 1.4) + " 884 " + L(30, 2) + " 906C" + L(110, 2) + " 948 " + L(330, 1.4) + " 954 " + L(452) + " 906C" + L(462) + " 860 450 812 438 770C400 636 336 470 326 374Q286 388 246 374Z";
  const veil = "M254 168C214 214 206 400 " + f1(150 + a * 0.6) + " 640C" + f1(122 + a) + " 742 " + L(92) + " 820 " + L(66, 1.6) + " 872Q" + L(230, 1.6) + " 934 " + L(414, 1.3) + " 872C" + f1(424 + a) + " 760 " + f1(376 + a * 0.6) + " 420 362 214Q344 180 318 168Q286 152 254 168Z";
  return (
    <svg width={w} height={(w * 960) / 760} viewBox="0 0 760 960" style={{ overflow: "visible", display: "block" }}>
      <FlowerDefs />
      <defs><Grad id="cb-gown" x1="0" x2="1" s={[[0, GOWN[0]], [0.42, GOWN[1]], [1, GOWN[2]]]} /><Grad id="cb-veil" x1="0" x2="0.2" y1="0" y2="1" s={[[0, "#FFFFFF", 0.8], [0.3, "#FFFFFF", 0.46], [1, "#FFFFFF", 0.5]]} /></defs>
      <ellipse cx={510} cy={832} rx={120} ry={16} fill="#000" opacity={0.28} />
      <ellipse cx={250} cy={912} rx={250} ry={34} fill="#000" opacity={0.2} />
      <g transform={"translate(" + f1(walk * 0.5) + " " + f1(-Math.abs(walk) * 0.7) + ")"}><Groom p={p} rim={rim} /></g>
      <g transform={"translate(" + f1(-walk * 0.4) + " 0)"}>
        <path d={gown} fill="url(#cb-gown)" />
        <path d={fold(258, 390, +L(92, 1.4), 900, 62, -8) + fold(276, 392, +L(208, 1.6), 928, 66, -6) + fold(300, 392, +L(330, 1.4), 932, 70, 4) + fold(318, 388, +L(424), 898, 58, 14)} fill={GOWN[3]} opacity={0.6} />
        <path d={fold(270, 420, +L(150, 1.5), 918, 26, -10) + fold(290, 420, +L(272, 1.6), 934, 28, 0) + fold(310, 420, +L(384, 1.2), 914, 26, 12)} fill={GOWN[4]} opacity={0.45} />
        <path d={fold(262, 400, +L(118, 1.4), 908, 22, -10) + fold(284, 400, +L(238, 1.6), 930, 24, -4) + fold(304, 400, +L(354, 1.4), 924, 24, 8)} fill={GOWN[0]} />
        <path d="M246 370Q286 384 326 370L327 384Q286 398 245 384Z" fill={GOWN[0]} />
        <Bride />
        {/* the veil: sheer, so the gown shows through; lace all round its edge */}
        <path d={veil} fill="url(#cb-veil)" />
        <path d={fold(262, 190, +L(120, 1.5), 884, 30, -22) + fold(284, 180, +L(236, 1.5), 902, 34, 0) + fold(306, 190, +L(356, 1.4), 886, 30, 20)} fill="#FFFFFF" opacity={0.34} />
        <path d={veil} fill="none" stroke="#FFFFFF" strokeWidth={3} />
        <path d={veil} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeDasharray="0.1 8.4" strokeLinecap="round" />
        <path d={"M" + L(88, 1.6) + " 846Q" + L(232, 1.6) + " 904 " + L(404, 1.3) + " 846"} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="0.1 22" strokeLinecap="round" opacity={0.9} />
        <path d={"M" + L(30, 2) + " 906C" + L(110, 2) + " 948 " + L(330, 1.4) + " 954 " + L(452) + " 906"} fill="none" stroke={GOWN[0]} strokeWidth={10} strokeDasharray="0.1 11" strokeLinecap="round" />
        <BrideHead rim={rim} />
        <g transform={"rotate(" + f1(c * 0.25) + " 220 250)"}><Bouquet /></g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The rose window, seen large: panes light up one by one, the date stands in its middle
 * ------------------------------------------------------------------ */
const RoseStone = React.memo(function RoseStone({ W, H, cy, p }: { W: number; H: number; cy: number; p: Paint }) {
  const [hi, lit, mid, shade] = p.wall;
  const cx = W / 2, foot = cy + 620, pil = W > H ? 330 : 14;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <FlowerDefs />
      <defs><Grad id="cb-pane" down s={[[0, "#F6B452", 0.25], [1, "#FFDB92", 0.75]]} /><Grad id="cb-face" x1="0" x2="1" y1="0" y2="1" s={[[0, hi], [0.5, lit], [1, mid]]} /></defs>
      <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="url(#cb-face)" />
      {/* the gable's curve above, a ledge and the door's arch below */}
      {[pil, W - pil - 62].map((x, i) => <g key={i}><rect x={x} y={-H} width={62} height={H * 3} fill={hi} /><rect x={x + 62} y={-H} width={12} height={H * 3} fill={shade} opacity={0.35} /><rect x={x + 14} y={-H} width={34} height={H * 3} fill="none" stroke={shade} strokeWidth={3} opacity={0.3} /></g>)}
      <path d={rect(-W, foot, W * 3, 22) + rect(-W, foot + 30, W * 3, 34)} fill={hi} />
      <path d={rect(-W, foot + 22, W * 3, 8) + rect(-W, foot + 64, W * 3, 26)} fill={shade} opacity={0.5} />
      <path d={Array.from({ length: 24 }, (_, i) => rect(cx - 1104 + i * 92, foot + 90, 46, 26)).join("")} fill={hi} />
      <path d={round(cx, H + 620, 860, 620 + H - foot - 170)} fill={hi} />
      <path d={round(cx, H + 620, 760, 620 + H - foot - 220)} fill="none" stroke={shade} strokeWidth={8} opacity={0.45} />
      <path d={round(cx, H + 620, 690, 620 + H - foot - 255)} fill={p.wood[2]} />
      <path d={round(cx, H + 620, 660, 620 + H - foot - 270)} fill="#F6B452" />
      <path d={round(cx, H + 620, 500, 620 + H - foot - 350)} fill="#FFDB92" />
      <path d={round(cx, H + 620, 300, 620 + H - foot - 450)} fill="#FFF3CC" />
      <path d={Array.from({ length: 11 }, (_, i) => (i * Math.PI) / 10).map((a) => "M" + f1(cx + Math.cos(a) * 150) + " " + f1(foot + 600 - Math.sin(a) * 150) + "L" + f1(cx + Math.cos(a) * 334) + " " + f1(foot + 600 - Math.sin(a) * 334)).join("") + [150, 252].map((q) => "M" + (cx - q) + " " + (foot + 600) + "a" + q + " " + q + " 0 0 1 " + 2 * q + " 0").join("")} fill="none" stroke={p.wood[1]} strokeWidth={13} />
      <rect x={cx - 345} y={foot + 594} width={690} height={H} fill={p.wood[1]} />
      <path d={rect(cx - 345, foot + 594, 690, 16) + rect(cx - 5, foot + 610, 10, H) + rect(cx - 300, foot + 660, 250, H) + rect(cx + 50, foot + 660, 250, H)} fill={p.wood[2]} />
      {W > H ? [160, W - 160].map((x) => (
        <g key={x}>
          <path d={round(x + 8, 850, 236, 640)} fill={shade} opacity={0.4} />
          <path d={round(x, 846, 232, 636)} fill={hi} />
          <path d={round(x, 846, 176, 604)} fill={p.off} stroke={shade} strokeWidth={6} />
          <path d={round(x, 846, 176, 604)} fill="url(#cb-pane)" />
          <path d={"M" + x + " 846V242" + Array.from({ length: 6 }, (_, i) => "M" + (x - 88) + " " + (766 - i * 80) + "h176").join("")} stroke={mid} strokeWidth={7} />
          <path d={rect(x - 146, 846, 292, 22)} fill={hi} />
          <path d={rect(x - 136, 868, 272, 12)} fill={shade} opacity={0.5} />
          {[-120, -72, -24, 24, 72, 120].map((k, i) => <use key={k} href="#cb-euc" transform={"translate(" + (x + k * 0.8) + " 838) rotate(" + (i < 3 ? 190 - i * 24 : 30 - i * 14) + ") scale(0.95)"} />)}
          {[-108, -62, -16, 34, 80, 114, -84, -36, 12, 58].map((k, i) => <use key={k} href="#cb-rose" transform={"translate(" + (x + k) + " " + (i < 6 ? 836 : 806) + ") rotate(" + i * 47 + ") scale(" + (i % 3 ? 1.2 : 1.4) + ")"} />)}
        </g>
      )) : null}
      {/* white roses round the door */}
      {Array.from({ length: 19 }, (_, i) => {
        const a = Math.PI * (1 - (i + 0.5) / 19), x = cx + Math.cos(a) * 405, y = foot + 170 + 430 - Math.sin(a) * 405, z = 1 + rnd(i, 1, 14) * 0.4;
        return (
          <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + z.toFixed(2) + ")"}>
            <use href="#cb-euc" transform={"rotate(" + f1(-(a * 180) / Math.PI + 90 + (i % 2 ? 30 : -150)) + ")"} />
            <use href="#cb-rose" transform={"scale(1.1) rotate(" + i * 40 + ")"} />
            <use href="#cb-rose" transform={"translate(" + (i % 2 ? 26 : -24) + " " + (i % 3 ? 24 : -22) + ") scale(0.7)"} />
          </g>
        );
      })}
      {/* the window's stone: rim, tracery */}
      <g transform={"translate(" + cx + " " + cy + ")"}>
        <circle r={506} cx={10} cy={14} fill={shade} opacity={0.4} />
        <circle r={500} fill={hi} />
        <circle r={484} fill="none" stroke={shade} strokeWidth={5} opacity={0.5} />
        <circle r={462} fill={mid} />
        <circle r={452} fill={lit} />
        <path d="M-452 0A452 452 0 0 1 452 0A462 462 0 0 0 -452 0Z" fill={shade} opacity={0.6} />
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={"rotate(" + i * 30 + ")"} fill={p.off} stroke={shade} strokeWidth={7}><path d={PETAL} /><path d={DAGGER} transform="rotate(15)" /><circle cx={109} cy={-408} r={20} /></g>)}
        <circle r={284} fill={shade} />
        <circle r={278} fill={hi} />
        <circle r={262} fill={shade} opacity={0.5} />
        <circle r={258} fill="#FFF9E8" />
      </g>
    </svg>
  );
});

function RoseWindow({ t, W, H, cy, p }: { t: number; W: number; H: number; cy: number; p: Paint }) {
  const all = tw(t, 3300, 900, E.outCubic);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs><Grad radial id="cb-lens" s={[[0, "#FFF3C6", 0.9], [1, "#FFF3C6", 0]]} /><Grad radial id="cb-mid" s={[[0.4, "#FFFDF4"], [1, "#FFE9B2"]]} /></defs>
      <g transform={"translate(" + W / 2 + " " + cy + ")"}>
        {Array.from({ length: 12 }, (_, i) => {
          const on = tw(t, 1150 + i * 165, 520, E.outCubic);
          if (!on) return null;
          const pulse = 1 - tw(t, 1400 + i * 165, 900, E.outQuad); // a flash as each pane takes the light
          return (
            <g key={i} transform={"rotate(" + i * 30 + ")"} opacity={on}>
              <path d={PETAL} fill={p.glass[i % 6]} />
              <path d={HEART} fill={p.glass[(i + 1) % 6]} stroke={p.off} strokeWidth={5} strokeOpacity={0.55} />
              <path d={DOT} fill="#FFF6D2" />
              <ellipse cy={-374} rx={96} ry={92} fill="url(#cb-lens)" opacity={0.34 + pulse * 0.66} />
              <circle cx={109} cy={-408} r={20} fill={p.glass[(i + 4) % 6]} />
              <path d={DAGGER} transform="rotate(15)" fill={p.glass[(i + 2) % 6]} />
            </g>
          );
        })}
        <circle r={256} fill="url(#cb-mid)" opacity={all * (0.9 + 0.1 * Math.sin(t / 700))} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The verse: inside the church, sun through stained glass on a quiet wall
 * ------------------------------------------------------------------ */
function GlassLight({ t, W, H, v, p }: { t: number; W: number; H: number; v: boolean; p: Paint }) {
  const come = tw(t, 200, 2600, E.outCubic), drift = mix(clamp(t / 6000), -26, 22);
  const x0 = v ? 330 : 1190, y0 = v ? H - 960 : 150, s = v ? 1.04 : 1.1;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <GlassWall W={W} H={H} v={v} p={p} />
      <g opacity={come * (0.93 + 0.07 * Math.sin(t / 1300))} transform={"translate(" + f1(x0 + drift) + " " + y0 + ") skewX(-16) scale(" + s + ")"}><GlassPattern p={p} /></g>
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={f1((v ? 60 : 950) + rnd(i, 1, 12) * (v ? 960 : 900) + Math.sin(t / 1900 + i) * 26)} cy={f1(H - ((rnd(i, 2, 12) * 900 + t * (0.012 + rnd(i, 3, 12) * 0.02)) % 1000))} r={f1(2 + rnd(i, 4, 12) * 3)} fill="#FFF6D8" opacity={f1(come * (0.25 + 0.55 * Math.abs(Math.sin(t / 1200 + i * 2))))} />
      ))}
    </svg>
  );
}
const GlassWall = React.memo(function GlassWall({ W, H, v, p }: { W: number; H: number; v: boolean; p: Paint }) {
  const floor = v ? H - 190 : H - 110, x = v ? W : 1700;
  return (
    <>
      <defs><Grad id="cb-inner" x1="0" x2="1" y1="0" y2="1" s={[[0, p.inner[0]], [1, p.inner[1]]]} /><Grad id="cb-shaft" x1="1" x2="0" y1="0" y2="1" s={[[0, "#FFF0C0", 0.2], [0.75, "#FFF0C0", 0.04]]} /></defs>
      <rect width={W} height={H} fill="url(#cb-inner)" />
      {/* a blind arcade in the plaster, a ledge, the floor */}
      <path d={(v ? [540] : [495, 1455]).map((c) => round(c, floor - 40, 980 - (v ? 0 : 110), floor - 90)).join("")} fill="none" stroke={p.wall[1]} strokeWidth={10} opacity={0.07} />
      <rect y={floor} width={W} height={H - floor} fill={p.inner[1]} />
      <rect y={floor} width={W} height={H - floor} fill="#000" opacity={0.12} />
      <rect y={floor - 34} width={W} height={34} fill={p.wall[3]} opacity={0.35} />
      <rect y={floor - 38} width={W} height={5} fill={p.wall[1]} opacity={0.5} />
      {[0, 1, 2].map((i) => {
        const a = v ? H * 0.2 + i * 150 : -160 + i * 130, l = v ? 150 + i * 246 : 1010 + i * 262;
        return <path key={i} d={"M" + (x + 60) + " " + a + "V" + (a + 118) + "L" + (l + 215) + " " + floor + "H" + l + "L" + (l + 90) + " " + (v ? H - 720 : 420) + "Z"} fill="url(#cb-shaft)" />;
      })}
    </>
  );
});
const Bloom = ({ a, b }: { a: string; b: string }) => <>{[0, 90, 180, 270].map((q) => <g key={q} transform={"rotate(" + q + ")"}><path d="M0 -6C-22 -12 -26 -40 0 -52C26 -40 22 -12 0 -6Z" transform="rotate(45)" fill={a} /><path d="M0 -20Q-10 -38 0 -54Q10 -38 0 -20Z" fill={b} /></g>)}<circle r={11} fill="#FFF8DE" /></>;
/** The light a window of three lancets throws on a wall: medallions on blue, a border of small panes. The lead is the wall. */
const GlassPattern = React.memo(function GlassPattern({ p }: { p: Paint }) {
  const g = p.glass, X = [0, 236, 472];
  const corner = "M-70 -64H-5V-58A58 58 0 0 0 -58 -5H-70ZM70 -64H5V-58A58 58 0 0 1 58 -5H70ZM-70 64H-5V58A58 58 0 0 1 -58 5H-70ZM70 64H5V58A58 58 0 0 0 58 5H70Z";
  return (
    <>
      <defs><Grad radial id="cb-soft" s={[[0, "#FFE9B0", 0.6], [1, "#FFE9B0", 0]]} /></defs>
      <ellipse cx={341} cy={380} rx={640} ry={600} fill="url(#cb-soft)" />
      {X.map((x, i) => (
        <g key={x}>
          {Array.from({ length: i === 1 ? 4 : 3 }, (_, r) => (
            <g key={r} transform={"translate(" + (x + 105) + " " + (652 - r * 136) + ")"}>
              <rect x={-105} y={-68} width={210} height={136} fill="#FFF3CF" opacity={0.42} />
              <path d={corner} fill={(r + i) % 2 ? g[2] : g[4]} opacity={0.88} />
              <Bloom a={(r + i) % 2 ? g[0] : g[1]} b={g[3]} />
              {[0, 1].map((k) => <path key={k} d={[-1, 1].map((m) => [0, 1, 2].filter((n) => (n + r) % 2 === k).map((n) => rect(m * 90 - 13, -64 + n * 45, 26, 39)).join("")).join("")} fill={g[k ? 1 : 5]} opacity={0.85} />)}
            </g>
          ))}
          <g transform={"translate(" + x + " " + (i === 1 ? 0 : 136) + ")"}>
            <path d={lancet(210, 176, 172)} fill="#FFF3CF" opacity={0.42} />
            <path d={lancet(194, 163, 160)} transform="translate(8 9)" fill={g[2]} opacity={0.88} />
            <circle cx={105} cy={112} r={57} fill="#F6EFC9" />
            <g transform="translate(105 112)"><Bloom a={g[i === 1 ? 1 : 0]} b={g[3]} /></g>
          </g>
        </g>
      ))}
    </>
  );
});

/* ------------------------------------------------------------------ *
 * The photo's frame, the reception's tables, what is thrown at the end
 * ------------------------------------------------------------------ */
/** A point on a lancet's outline: u = 0 at the left foot, 0.5 the tip, 1 the right foot. */
const onArch = (w: number, h: number, u: number) => {
  const a = Math.min(w * 0.62, h * 0.55), r = u > 0.5, k = r ? 1 - u : u, side = h - a, cut = 0.5 * (side / (side + a * 1.2));
  let x = 0, y = 0;
  if (k < cut) y = h - (k / cut) * side;
  else {
    const q = (k - cut) / (0.5 - cut), m = 1 - q;
    x = 3 * m * q * q * w * 0.28 + q * q * q * (w / 2);
    y = m * m * m * a + 3 * m * m * q * a * 0.45 + 3 * m * q * q * a * 0.12;
  }
  return [r ? w - x : x, y];
};
/** Roses and eucalyptus round the arch in clumps, thick at the tip and at the right foot. */
const Clump = React.memo(function Clump({ w, h, n, of }: { w: number; h: number; n: number; of: number }) {
  const per = 5;
  return (
    <>
      {[0, 1].map((pass) =>
        Array.from({ length: per }, (_, j) => {
          const i = n * per + j, u = (i + 0.5) / (of * per);
          const [x, y] = onArch(w, h, u), [x2, y2] = onArch(w, h, Math.min(1, u + 0.01));
          const dir = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, thick = 0.72 + 0.5 * Math.exp(-Math.pow((u - 0.5) * 7, 2)) + 0.45 * Math.exp(-Math.pow((u - 0.97) * 7, 2)) + 0.3 * Math.exp(-Math.pow((u - 0.06) * 8, 2));
          const ox = (rnd(i, 1, 21) - 0.5) * 34, oy = (rnd(i, 2, 21) - 0.5) * 26;
          return pass ? (
            <React.Fragment key={"r" + j}>
              <use href="#cb-rose" transform={"translate(" + f1(x + ox) + " " + f1(y + oy) + ") rotate(" + f1(rnd(i, 3, 21) * 360) + ") scale(" + f1(thick * (0.85 + rnd(i, 4, 21) * 0.5)) + ")"} />
              {j % 2 ? <use href="#cb-rose" transform={"translate(" + f1(x - ox * 1.6) + " " + f1(y - oy * 1.4 + 20) + ") scale(" + f1(thick * 0.55) + ")"} /> : null}
            </React.Fragment>
          ) : (
            <React.Fragment key={"e" + j}>
              <use href="#cb-euc" transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(dir + (j % 2 ? 34 : -38) + (rnd(i, 5, 21) - 0.5) * 30) + ") scale(" + (thick * 1.02).toFixed(2) + ")"} />
              {j % 2 ? <use href="#cb-euc" transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(dir + 180 + (rnd(i, 6, 21) - 0.5) * 60) + ") scale(" + (thick * 0.86).toFixed(2) + ")"} /> : null}
            </React.Fragment>
          );
        }),
      )}
    </>
  );
});

/** A round table laid for the evening: white cloth, roses, candles. */
const Table = React.memo(function Table({ p }: { p: Paint }) {
  return (
    <g>
      <ellipse cy={250} rx={236} ry={36} fill="#000" opacity={0.3} />
      <path d="M-206 0C-206 90 -222 180 -230 246Q0 292 230 246C222 180 206 90 206 0Z" fill="#E9DDD2" />
      <path d={[-170, -96, -10, 74, 150].map((x) => fold(x, 20, x * 1.16, 268, 42, x * 0.04)).join("")} fill="#B7A3A8" opacity={0.6} />
      <path d={[-134, -52, 34, 116].map((x) => fold(x, 20, x * 1.16, 270, 22, x * 0.04)).join("")} fill="#FFFFFF" opacity={0.8} />
      <ellipse rx={206} ry={46} fill="#FFFAF0" />
      <ellipse cy={3} rx={176} ry={36} fill="#FFE9BE" opacity={0.7} />
      {[-120, 118].map((x) => <path key={x} d={"M" + (x - 34) + " 8a34 10 0 1 0 68 0a34 10 0 1 0 -68 0"} fill="#FFFFFF" stroke="#CDBFB4" strokeWidth={2} />)}
      {[-64, 66, 0].map((x, i) => (
        <g key={x} transform={"translate(" + x + " " + (i === 2 ? -10 : 6) + ")"}>
          <path d={"M-8 0V" + (i === 2 ? -112 : -78) + "H8V0Z"} fill="#FFFDF6" />
          <path d={"M0 " + (i === 2 ? -146 : -112) + "Q12 " + (i === 2 ? -124 : -90) + " 0 " + (i === 2 ? -112 : -78) + "Q-12 " + (i === 2 ? -124 : -90) + " 0 " + (i === 2 ? -146 : -112) + "Z"} fill="#FFB23E" />
          <circle cy={i === 2 ? -126 : -92} r={110} fill="url(#cb-bulb)" />
        </g>
      ))}
      {[150, 200, 340, 30].map((a, i) => <use key={a} href="#cb-euc" transform={"translate(" + (i % 2 ? -10 : 10) + " -8) rotate(" + a + ") scale(1.05)"} />)}
      {[[-40, 2, 1], [38, 0, 1], [0, 12, 1.15], [-20, -20, 0.8], [22, -20, 0.8]].map(([x, y, s], i) => <use key={i} href="#cb-rose" transform={"translate(" + x + " " + y + ") scale(" + s + ") rotate(" + i * 50 + ")"} />)}
    </g>
  );
});

/** Rice and rose petals thrown from both sides: up fast, over, and slowly down. */
function Thrown({ t, W, H, v, day }: { t: number; W: number; H: number; v: boolean; day: boolean }) {
  const x0 = v ? 0 : 860, span = W - x0;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 84 }, (_, i) => {
        const u = (t - 500 - (i % 3) * 1500 - rnd(i, 1, 31) * 500) / 1000;
        if (u <= 0) return null;
        const side = i % 2 ? 1 : -1, petal = i % 3 === 0;
        const up = (petal ? 600 : 800) + rnd(i, 2, 31) * 300, g = petal ? 260 : 420, out = 60 + rnd(i, 3, 31) * span * 0.3, top = up / (2 * g), past = Math.max(0, u - top);
        const x = (side > 0 ? x0 - 20 : W + 20) + side * out * Math.min(u, 3.2) * (petal ? 0.8 : 1) + (petal ? Math.sin(u * 3 + i) * 24 : 0);
        const y = H - 330 - (petal && past ? (up * top) / 2 - (130 * past * past) / (past + 0.7) : up * u - g * u * u); // petals float down, rice drops
        if (y > H + 40) return null;
        const r = rnd(i, 4, 31) * 360 + u * (petal ? 120 : 300);
        return petal ? (
          <path key={i} d="M0 -20C16 -16 20 4 0 18C-20 4 -16 -16 0 -20Z" transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(r) + ") scale(" + f1(0.7 + 0.3 * Math.sin(u * 5 + i)) + " 1)"} fill={i % 2 ? "#FFFDF6" : day ? "#EFA2AC" : "#FFD3D0"} opacity={0.95} />
        ) : <ellipse key={i} rx={9} ry={3.2} transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(r) + ")"} fill={day ? "#FFFFFF" : "#FFF7DC"} stroke={day ? "#C9A85E" : "none"} strokeWidth={1.4} />;
      })}
    </svg>
  );
}

/** Where the words stand: the sky over the church in 9:16, the sky over the sea in 16:9. */
const Words = ({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...(v ? { left: 60, right: 60, top: 140, height: H - 1330 } : { left: 70, width: 850, top: 96, height: 580 }), textWrap: "balance" } as React.CSSProperties}>{children}</div>
);

/** What chapelBells draws; its fields, colours and sample text are in ../chapel-bells.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => <Place T={T} total={total} theme={theme} W={W} H={H} v={vertical} data={data} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme), day = theme.id === "sage";
    const serif = { fontWeight: 500 } as const;
    const body = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: s, lineHeight: 1.35, ...extra });
    const display = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontDisplay, color: theme.ink, fontSize: s, lineHeight: 1.3, ...serif, ...extra });
    /** A size for one line of Cormorant (about 0.46 em a letter), or for the longest word when it may wrap. */
    const fit = (text: unknown, max: number, width: number, word = false) => nameSize(word ? String(text ?? "").split(/\s+/) : [String(text ?? "")], max, width * 1.2);
    const size = Math.min(fit(data.brideName, S(176, 150), S(930, 830)), fit(data.groomName, S(176, 150), S(930, 830)));
    const wd = dateParts(data.weddingDate), rd = dateParts(data.receptionDate);
    const names = (s: string) => fit(data.brideName + " & " + data.groomName, +s, S(930, 830));
    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: DUR.title,
        out: { kind: "fade", dur: OUT },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(26, 22)}>
            <Kicker t={t} theme={theme} v={v} start={2500} size={S(36, 32)} spacing="0.14em" color={theme.accent}>{data.kicker}</Kicker>
            <DiamondRule t={t} start={2700} width={S(320, 340)} color={theme.line} />
            <div>
              {lines(data.invitation).flatMap((l) => l.split(/(holy matrimony)/i).map((x) => x.trim()).filter((x) => x && x !== "of")).map((l, i) => (
                <Headline key={i} t={t} theme={theme} v={v} start={2800 + i * 170} size={/^holy matrimony$/i.test(l) ? S(136, 116) : S(60, 54)} italic={!/^holy matrimony$/i.test(l)} color={/^holy matrimony$/i.test(l) ? theme.accent : theme.ink} lineHeight={1.25} style={serif}>{l}</Headline>
              ))}
            </div>
          </Words>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: DUR.names,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, d, W, H }) => {
          const come = tw(t, 0, 1300, E.outCubic), go = clamp(t / d), w = S(560, 470);
          const x = S(540, 1384), y = H - S(66, 10) - go * S(36, 14);
          return (
            <>
              <div style={{ position: "absolute", left: x - w * 0.52, top: y - (w * 930) / 760, width: w, transformOrigin: "50% 100%", willChange: "transform", opacity: come, transform: "translateY(" + f1((1 - come) * 70) + "px) scale(" + mix(go, 1.06, 0.97).toFixed(4) + ")" }}><Couple t={t} w={w} p={p} rim="#FFE3A2" step={7} /></div>
              <Words v={v} H={H} gap={0}>
                {[[data.brideName, data.brideParents], [data.groomName, data.groomParents]].map(([n, par], i) => (
                  <React.Fragment key={i}>
                    {i ? <div style={display(S(76, 72), { fontStyle: "italic", color: theme.accent, lineHeight: 1.1, margin: S("4px 0", "2px 0"), ...fade(t, { start: 900, dur: 900 }) })}>&amp;</div> : null}
                    <div style={{ margin: f1(size * -0.12) + "px 0 " + f1(size * 0.01) + "px" }}><Headline t={t} theme={theme} v={v} start={350 + i * 650} size={size} lineHeight={1.34} style={serif}>{n}</Headline></div>
                    {par ? <div style={body(S(40, 38), { color: theme.soft, lineHeight: 1.25, ...fade(t, { start: 900 + i * 650, dur: 900 }) })}>{par}</div> : null}
                  </React.Fragment>
                ))}
              </Words>
            </>
          );
        },
      },
    ];

    if (has.verse(data))
      scenes.push({
        id: "verse",
        label: "Verse",
        duration: DUR.verse,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, W, H }) => (
          <>
            <GlassLight t={t} W={W} H={H} v={v} p={p} />
            <Words v={v} H={H} gap={S(30, 26)}>
              <div>{lines(data.verse).map((l, i) => <Headline key={i} t={t} theme={theme} v={v} start={500 + i * 340} size={fit(l, S(74, 66), S(980, 860))} italic lineHeight={1.34} style={serif}>{l}</Headline>)}</div>
              {data.verseRef ? <div style={body(S(40, 38), { color: theme.accent, letterSpacing: "0.08em", ...rise(t, { start: 800 + lines(data.verse).length * 340, dur: 900, dist: 16 }) })}>{data.verseRef}</div> : null}
            </Words>
          </>
        ),
      });

    if (has.photo(data))
      scenes.push({
        id: "photo",
        label: "Photo",
        duration: DUR.photo,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, d, W, H }) => {
          const w = S(720, 600), h = S(1130, 850), clumps = 9;
          return (
            <div style={{ position: "absolute", left: S((W - w) / 2, 200), top: S((H - h) / 2 - 30, 120), width: w, height: h, transform: "scale(" + mix(tw(t, 0, 1600, E.outCubic), 0.95, 1).toFixed(4) + ")" }}>
              <div style={{ position: "absolute", inset: 0, clipPath: "path('" + lancet(w, h) + "')" }}><Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} /></div>
              <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <FlowerDefs />
                <path d={lancet(w, h)} fill="none" stroke={p.wall[3]} strokeWidth={34} strokeLinejoin="round" />
                <path d={lancet(w, h)} fill="none" stroke={p.wall[1]} strokeWidth={28} strokeLinejoin="round" />
                <path d={lancet(w, h)} fill="none" stroke={p.metal[1]} strokeWidth={5} strokeLinejoin="round" />
                {Array.from({ length: clumps }, (_, n) => {
                  const o = tw(t, 350 + n * 130, 800, E.outCubic);
                  return o ? (
                    <g key={n} opacity={o} transform={o < 1 ? "translate(0 " + f1((1 - o) * 26) + ")" : undefined}><Clump w={w} h={h} n={n} of={clumps} /></g>
                  ) : null;
                })}
              </svg>
            </div>
          );
        },
      });

    scenes.push(
      {
        id: "date",
        label: "Date",
        duration: DUR.date,
        out: { kind: "fade", dur: OUT },
        // The camera goes into the church's rose window: this wall grows with the backdrop's own dive (Place) and takes over.
        render: ({ t, W, H }) => {
          const cy = roseAt(H, v), q = tw(t, 0, 1300, E.inOutCubic);
          const row = (start: number, extra: React.CSSProperties, x: React.ReactNode) => <div style={{ fontFamily: theme.fontDisplay, color: "#4A2A22", ...extra, ...rise(t, { start, dur: 900, dist: 18 }) }}>{x}</div>;
          return (
            <div style={{ position: "absolute", inset: 0, transformOrigin: "50% " + f1(cy) + "px", transform: "scale(" + Math.exp(Math.log(7.4) * (q - 1)).toFixed(4) + ")", opacity: tw(t, 620, 480, E.linear), willChange: "transform, opacity" }}>
              <RoseStone W={W} H={H} cy={cy} p={p} />
              <RoseWindow t={t} W={W} H={H} cy={cy} p={p} />
              <div style={{ position: "absolute", left: W / 2 - 250, width: 500, top: cy - 250, height: 500, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.15 }}>
                {row(1500, { fontFamily: theme.fontBody, fontSize: 40, letterSpacing: "0.1em", color: "#7A4A34" }, wd.weekday)}
                {row(1650, { fontSize: 250, lineHeight: 0.92, fontWeight: 600, color: "#9A2F3F" }, Number(wd.day))}
                {row(1850, { fontSize: 66, fontWeight: 600 }, wd.month + " " + wd.year)}
                {prettyTime(data.weddingTime) ? row(2050, { fontFamily: theme.fontBody, fontSize: 44, marginTop: 10, color: "#7A4A34" }, prettyTime(data.weddingTime)) : null}
              </div>
            </div>
          );
        },
      },
      {
        id: "venue",
        label: "The ceremony",
        duration: DUR.venue,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, H }) => (
          <Words v={v} H={H}><VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="The Ceremony" name={data.venueName} address={data.venueAddress} nameSize={fit(data.venueName, String(data.venueName ?? "").length > 30 ? S(90, 78) : S(116, 100), S(900, 800), true)} maxWidth={S(940, 830)} /></Words>
        ),
      },
    );

    if (has.reception(data))
      scenes.push({
        id: "reception",
        label: "Reception",
        duration: DUR.reception,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, H, W }) => {
          const up = tw(t, 100, 1300, E.outCubic);
          return (
            <>
              <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, transform: "translateY(" + f1((1 - up) * 70) + "px)" }}>
                <FlowerDefs />
                {(v ? [[150, H - 218, 1], [930, H - 186, 1.08]] : [[1010, H - 146, 0.76], [1790, H - 136, 0.8]]).map(([x, y, s], i) => <g key={i} transform={"translate(" + x + " " + y + ") scale(" + s + ")"}><Table p={p} /></g>)}
              </svg>
              <Words v={v} H={H} gap={S(8, 10)}>
                <Headline t={t} theme={theme} v={v} start={500} size={S(140, 128)} color={theme.accent} lineHeight={1.2} style={serif}>Reception</Headline>
                <div style={display(S(64, 60), rise(t, { start: 900, dur: 900, dist: 18 }))}>{rd.weekday}, {Number(rd.day)} {rd.month} {rd.year}</div>
                {prettyTime(data.receptionTime) ? <div style={body(S(46, 44), rise(t, { start: 1100, dur: 900, dist: 16 }))}>{prettyTime(data.receptionTime)} onwards</div> : null}
                <div style={{ margin: "14px 0" }}><DiamondRule t={t} start={1200} width={S(300, 320)} color={theme.line} /></div>
                {data.receptionVenue ? <div style={display(S(70, 66), { lineHeight: 1.15, ...rise(t, { start: 1400, dur: 900, dist: 16 }) })}>{data.receptionVenue}</div> : null}
              </Words>
            </>
          );
        },
      });

    scenes.push({
      id: "close",
      label: "Closing",
      duration: DUR.close,
      in: { kind: "fade", dur: 900 },
      render: ({ t, W, H }) => {
        const w = S(440, 400), come = tw(t, 0, 1200, E.outCubic);
        return (
          <>
            <div style={{ position: "absolute", left: S(526, 1384) - w * 0.52, top: H - S(130, 24) - (w * 930) / 760, width: w, opacity: come }}><Couple t={t} w={w} p={p} rim="#FFDD94" /></div>
            <Thrown t={t} W={W} H={H} v={v} day={day} />
            <Words v={v} H={H} gap={S(26, 22)}>
              <Headline t={t} theme={theme} v={v} start={400} size={S(88, 78)} italic lineHeight={1.24} style={serif}>{data.closingLine}</Headline>
              <DiamondRule t={t} start={1000} width={S(320, 340)} color={theme.line} />
              <div style={display(names(S("92", "84")), { color: theme.accent, ...rise(t, { start: 1300, dur: 1000, dist: 20 }) })}>{data.brideName} &amp; {data.groomName}</div>
              {data.rsvp ? <div style={body(S(42, 40), fade(t, { start: 1900, dur: 900 }))}>{data.rsvp}</div> : null}
            </Words>
          </>
        );
      },
    });

    return scenes;
  },
};
