import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, VenueBlock } from "@/components/blocks";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Sagai Chandni, "the engagement by moonlight" (2026-12-24): an illustrated design for a Sagai, Roka or ring ceremony of any
   family, so nothing religious is drawn. One place: the marble terrace of an old haveli at night, above the lit rooftops of
   the city, with a full moon that climbs a little through the invite. It opens on a velvet ring box: the lid lifts, light
   pours out, and gathers into the moon over the terrace. Two hands meet in front of it and the ring goes on; the families set
   trays of gifts and sweets on the bench; the date sits inside a great ring; the guests arrive; at the end the couple sit on
   the bench that was empty all along, under fireworks (balloons in the daytime palette).
   The hands are built from centrelines with widths (`tube`), so a finger is a list of joints. */

type Paint = {
  sky: string[]; moon: [string, string, string]; halo: string; city: [string, string, string]; roof: string; win: string; lit: string; stone: string; shade: string; trim: string;
  floor: [string, string]; metal: [string, string, string, string]; rose: [string, string, string]; leaf: [string, string]; cloth: [string, string, string]; velvet: [string, string, string];
  suit: [string, string, string]; gown: [string, string, string]; dim: string; glass: string; ringInk: string; ringSoft: string; day?: boolean;
};
const PAINT: Record<string, Paint> = {
  chandni: {
    sky: ["#060A20", "#0F1A40", "#25346A", "#66578A", "#D49A92"], moon: ["#FFFDF3", "#FCEBD0", "#E9C3A6"], halo: "#FBD9BE", city: ["#4A4777", "#2B2F5C", "#171C40"], roof: "#6E659A", win: "#FFD08A",
    lit: "#ECE4F0", stone: "#ABA6CB", shade: "#494B7E", trim: "#FBF1EE", floor: ["#6D6B9C", "#22264F"], metal: ["#FFF0E2", "#F2BC9E", "#C9806A", "#7E4141"], rose: ["#FBD3CE", "#E99A99", "#B4586A"], leaf: ["#4F7A74", "#264A52"],
    cloth: ["#E7A79C", "#B9606B", "#722F4B"], velvet: ["#33478E", "#1B2760", "#0A0F2C"], suit: ["#4A5C9E", "#25326B", "#121A40"], gown: ["#FBD8CB", "#E7A596", "#A85B66"], dim: "#0A1030", glass: "#0B1233", ringInk: "#FFF6EE", ringSoft: "#F3CDB9",
  },
  panna: {
    sky: ["#02110D", "#06281F", "#0F4938", "#3F7D65", "#D6C48C"], moon: ["#FFFEF2", "#F8F0CC", "#DCCB90"], halo: "#EFE6B4", city: ["#2E6453", "#164336", "#0A2A22"], roof: "#4F8B74", win: "#FFDC8C",
    lit: "#E9F1E4", stone: "#A5C2B0", shade: "#3A6A5A", trim: "#FBF8E8", floor: ["#5E8D79", "#123A2F"], metal: ["#FFF9DC", "#EFCF82", "#B98A3C", "#664718"], rose: ["#FFF3EA", "#F2C9BC", "#C27F77"], leaf: ["#4C8A5C", "#1B4B35"],
    cloth: ["#EED9A2", "#BD9446", "#6E5020"], velvet: ["#1D7A5E", "#0B4534", "#031A13"], suit: ["#3E6E60", "#173F35", "#08211B"], gown: ["#FFF0CF", "#EBCB90", "#A47C3E"], dim: "#041C15", glass: "#04201A", ringInk: "#FFFBEA", ringSoft: "#F0DDA4",
  },
  gulabi: {
    sky: ["#3B1236", "#7A2B57", "#C25A74", "#F0998B", "#FFD8AE"], moon: ["#FFFEF6", "#FFF0D2", "#FBCFA4"], halo: "#FFE6BE", city: ["#C46F7F", "#8E4164", "#54204A"], roof: "#E08E8B", win: "#FFE7A8",
    lit: "#FFF1E8", stone: "#F0C1B6", shade: "#A85B73", trim: "#FFFAF2", floor: ["#D68C8F", "#6B2C52"], metal: ["#FFF6E0", "#F8CE94", "#CF8B55", "#7F4430"], rose: ["#FFF0EA", "#FFC2B8", "#DB6E7C"], leaf: ["#7C8A62", "#445540"],
    cloth: ["#FFD9B4", "#E08A78", "#98405A"], velvet: ["#B03A63", "#701B45", "#2E0822"], suit: ["#7E4B86", "#4B2459", "#280F33"], gown: ["#FFF3EA", "#FFCDC0", "#D27F82"], dim: "#4A1238", glass: "#54183F", ringInk: "#FFF9F0", ringSoft: "#FFDDBE",
  },
  champagne: {
    sky: ["#BFD6E0", "#DCE6E2", "#F5EEDD", "#FCE7C9", "#F8D3A6"], moon: ["#FFFFFF", "#FFF6D8", "#FFE1A0"], halo: "#FFF3CC", city: ["#E3C9AE", "#D0AB8C", "#B58A6C"], roof: "#F2DEC4", win: "#8C6552",
    lit: "#FFFFFF", stone: "#F3E6D3", shade: "#C9A98A", trim: "#FFFFFF", floor: ["#EFDDC6", "#CFAE8E"], metal: ["#FFF6D6", "#EBC477", "#B9853A", "#6F4A1C"], rose: ["#FFF6F0", "#FAD0C4", "#DE938A"], leaf: ["#93A877", "#5E7A54"],
    cloth: ["#F7DDC0", "#DDAE8A", "#A9745A"], velvet: ["#C99A6A", "#8F6238", "#4A2D16"], suit: ["#8FA0B4", "#5D7088", "#37475C"], gown: ["#FFFBF2", "#F6DCC2", "#D3A386"], dim: "#FFF3DF", glass: "#FFFAF0", ringInk: "#4A2E22", ringSoft: "#8A5E45", day: true,
  },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.chandni;

/** Where things stand: `cx` the middle of the picture, `floor` the far edge of the terrace, `rail` the top of the balustrade. */
const geo = (H: number, v: boolean) => (v ? { cx: 540, floor: H - 330, rail: H - 545, moon: H - 790, mr: 222, k: 1, foot: H - 84 } : { cx: 1400, floor: H - 178, rail: H - 338, moon: 590, mr: 205, k: 0.78, foot: H - 34 });

const Stops = ({ c, at }: { c: string[]; at?: number[] }) => <>{c.map((x, i) => <stop key={i} offset={at ? at[i] : i / (c.length - 1)} stopColor={x} />)}</>;
const full = (W: number, H: number) => ({ width: W, height: H, viewBox: "0 0 " + W + " " + H, style: { position: "absolute", inset: 0, overflow: "visible" } as React.CSSProperties });
/** Dots along a line: one element for a whole garland or a row of beads. */
const dots = (size: number, gap: number) => ({ fill: "none", strokeWidth: size, strokeLinecap: "round" as const, strokeDasharray: "0 " + gap });

/* ------------------------------------------------------------------ *
 * The place
 * ------------------------------------------------------------------ */

/** An old city's roofs: three rows of houses with parapets, small arched windows, a few pavilions and domes. */
const City = React.memo(function City({ W, base, v, p, lights }: { W: number; base: number; v: boolean; p: Paint; lights: boolean }) {
  const dome = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "C" + f1(x - r * 1.15) + " " + f1(y - r * 0.7) + " " + f1(x - r * 0.5) + " " + f1(y - r * 1.05) + " " + f1(x) + " " + f1(y - r * 1.42) + "C" + f1(x + r * 0.5) + " " + f1(y - r * 1.05) + " " + f1(x + r * 1.15) + " " + f1(y - r * 0.7) + " " + f1(x + r) + " " + f1(y) + "ZM" + f1(x - 1.5) + " " + f1(y - r * 1.3) + "h3V" + f1(y - r * 1.9) + "h-3Z";
  const low = (x: number) => (v ? 1 : mix(clamp((x - 760) / 420), 0.62, 1)); // 16:9: the roofs stay low under the words
  const rows = [0, 1, 2].map((r) => {
    let wall = "", side = "", cap = "", win = "", roof = "", x = -30 - r * 24, i = 0;
    while (x < W + 40) {
      const w = [92, 122, 156][r] * (0.7 + rnd(i, r, 31) * 0.75), h = ([322, 262, 186][r] + rnd(i, r + 4, 31) * [66, 58, 46][r]) * (v ? 1 : 0.78) * low(x), y = base - h;
      wall += "M" + f1(x) + " " + base + "V" + f1(y) + "h" + f1(w) + "V" + base + "Z";
      side += "M" + f1(x + w * 0.72) + " " + base + "V" + f1(y) + "h" + f1(w * 0.28) + "V" + base + "Z";
      cap += "M" + f1(x - 4) + " " + f1(y) + "h" + f1(w + 8);
      const k = rnd(i, r + 8, 31), m = x + w / 2;
      if (r === 0 && k > 0.66) roof += dome(m, y, w * 0.38);
      else if (r < 2 && k > 0.24 && k < 0.66) { // a roof pavilion on four posts
        const q = [24, 32][r], u = q * 0.9;
        roof += [-1, -0.36, 0.3, 0.84].map((a) => "M" + f1(m + q * a) + " " + f1(y) + "v" + f1(-u) + "h" + f1(q * 0.16) + "v" + f1(u) + "Z").join("") + "M" + f1(m - q * 1.25) + " " + f1(y - u) + "h" + f1(q * 2.5) + "l" + f1(-q * 0.3) + " " + f1(-q * 0.2) + "h" + f1(-q * 1.9) + "Z" + dome(m, y - u - q * 0.16, q * 0.72);
      }
      const ww = [10, 13, 17][r], gap = ww * 2.3, cols = Math.max(1, Math.floor((w - 12) / gap));
      for (let c = 0; c < cols; c++) for (let l = 0; l < 6; l++) {
        const wy = y + 28 + l * ww * 3.6 + ww;
        if (wy < base - 8 && rnd(i * 7 + c, l + r * 5, 32) < [0.34, 0.42, 0.5][r]) win += cusp(x + w / 2 + (c - (cols - 1) / 2) * gap, wy, ww, ww * 1.8);
      }
      x += w + [3, 5, 8][r]; i++;
    }
    return { wall, side, cap, win, roof };
  });
  return lights ? (
    <g fill={p.win}>{rows.map((r, i) => <path key={i} d={r.win} opacity={p.day ? 0.4 : [0.6, 0.85, 1][i]} />)}</g>
  ) : (
    <g>
      {rows.map((r, i) => (
        <g key={i}>
          <path d={r.roof} fill={p.city[i]} />
          <path d={r.wall} fill={p.city[i]} />
          <path d={r.side} fill="#000" opacity={p.day ? 0.07 : 0.16} />
          <path d={r.cap} stroke={p.roof} strokeOpacity={[0.5, 0.6, 0.7][i]} strokeWidth={[2.5, 4, 6][i]} />
          <path d={r.win} fill="#000" opacity={0.18} />
        </g>
      ))}
    </g>
  );
});

function Rose({ x, y, r, p, a = 0 }: { x: number; y: number; r: number; p: Paint; a?: number }) {
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(a) + ") scale(" + (r / 50).toFixed(3) + ")"}>
      <path d="M0 -50C26 -58 46 -36 46 -16C60 6 44 34 24 40C6 58 -24 52 -34 34C-56 24 -56 -8 -42 -22C-40 -44 -18 -56 0 -50Z" fill={p.rose[2]} />
      <path d="M-4 -44C24 -52 42 -30 40 -10C50 14 26 36 6 34C-20 44 -44 20 -40 -2C-44 -26 -26 -46 -4 -44Z" fill={p.rose[1]} />
      <path d="M-36 -2C-28 26 6 32 24 14C36 0 32 -18 20 -26C30 -6 14 14 -6 12C-22 10 -32 4 -36 -2Z M-24 -26C-6 -42 18 -34 22 -20C8 -30 -10 -26 -24 -26Z" fill={p.rose[0]} />
      <path d="M-14 -10C-10 -24 12 -22 12 -6C12 8 -8 10 -10 -2C-8 -12 4 -10 3 -3" fill="none" stroke={p.rose[2]} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}
const Leaf = ({ x, y, a, s, c }: { x: number; y: number; a: number; s: number; c: string }) => <path transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(a) + ") scale(" + s.toFixed(2) + ")"} d="M0 0C22 -26 60 -26 92 0C60 20 22 20 0 0Z" fill={c} />;

/** Roses, leaves and sprays of jasmine in a brass urn. */
function Urn({ x, y, k, p, flip = 1 }: { x: number; y: number; k: number; p: Paint; flip?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + (k * flip).toFixed(3) + " " + k.toFixed(3) + ")"}>
      <ellipse cy={2} rx={92} ry={13} fill="#000" opacity={0.22} />
      <path d="M-46 0H46L36 -16H-36Z M-84 -150C-92 -90 -52 -50 -22 -36V-14H22V-36C52 -50 92 -90 84 -150Z" fill="url(#sc-brass)" />
      <path d="M-90 -160H90V-144H-90Z" fill={p.metal[1]} />
      <path d="M-74 -118Q0 -92 74 -118" stroke={p.metal[0]} strokeOpacity={0.8} {...dots(7, 13)} />
      {Array.from({ length: 17 }, (_, i) => <Leaf key={i} x={Math.cos((i / 16) * 3.14) * 60} y={-196 - Math.sin((i / 16) * 3.14) * 76} a={-(i / 16) * 180 + (rnd(i, 1, 6) - 0.5) * 34} s={0.95 + rnd(i, 2, 6) * 0.65} c={p.leaf[i % 2]} />)}
      {[[-40, -330, -112, -372], [60, -330, 124, -376], [-90, -270, -166, -262], [100, -270, 168, -246]].map(([a, b, c, d], i) => (
        <g key={i} fill="none">
          <path d={"M0 -210Q" + a + " " + b + " " + c + " " + d} stroke={p.leaf[1]} strokeWidth={4} />
          <path d={"M" + a * 0.62 + " " + (b * 0.68 - 70) + "Q" + (a * 0.7 + c * 0.3) + " " + (b * 0.7 + d * 0.3) + " " + c + " " + d} stroke={p.day ? "#FFFFFF" : "#FFFBEF"} {...dots(15, 19)} />
        </g>
      ))}
      {[[-78, -190, 42], [80, -196, 44], [-40, -262, 46], [44, -270, 44], [0, -196, 54], [-104, -240, 32], [104, -258, 32], [2, -330, 36], [-38, -168, 34], [44, -164, 32]].map(([a, b, r], i) => <Rose key={i} x={a} y={b} r={r} p={p} a={i * 47} />)}
    </g>
  );
}

/** Everything near that does not move: the carved marble balustrade, the floor, the bench, the flowers. */
const Terrace = React.memo(function Terrace({ W, H, v, p }: { W: number; H: number; v: boolean; p: Paint }) {
  const g = geo(H, v), h = g.floor - g.rail, n = v ? 4 : 8, step = W / n, cell = v ? 45 : 36, pw = v ? 44 : 36;
  const top = g.rail + h * 0.2, bot = g.floor - h * 0.13;
  let holes = "";
  for (let i = 0; i < n; i++) { // the jali: four-petalled openings the city shows through
    const x0 = i * step + pw / 2 + 12, w = step - pw - 24, c = Math.floor(w / cell), cw = w / c, r = Math.floor((bot - top) / cell), ch = (bot - top) / r;
    for (let a = 0; a < c; a++) for (let b = 0; b < r; b++) {
      const x = x0 + (a + 0.5) * cw, y = top + (b + 0.5) * ch, q = cell * 0.5, s = q * 0.44;
      holes += "M" + f1(x) + " " + f1(y - q) + "Q" + f1(x + s) + " " + f1(y - s) + " " + f1(x + q) + " " + f1(y) + "Q" + f1(x + s) + " " + f1(y + s) + " " + f1(x) + " " + f1(y + q) + "Q" + f1(x - s) + " " + f1(y + s) + " " + f1(x - q) + " " + f1(y) + "Q" + f1(x - s) + " " + f1(y - s) + " " + f1(x) + " " + f1(y - q) + "Z";
      if (a && b) holes += "M" + f1(x - cw / 2) + " " + f1(y - ch / 2 - 6) + "l6 6l-6 6l-6 -6Z";
    }
  }
  const slab = "M-60 " + g.rail + "H" + (W + 60) + "V" + g.floor + "H-60Z" + holes, k = g.k;
  const tiles = Array.from({ length: 15 }, (_, i) => { const x = g.cx + (i - 7) * (v ? 120 : 170); return "M" + f1(x) + " " + g.floor + "L" + f1(g.cx + (x - g.cx) * 2.3) + " " + H; }).join("") + [0.16, 0.4, 0.74].map((q) => "M0 " + f1(g.floor + (H - g.floor) * q) + "H" + W).join("");
  return (
    <g>
      <path d={slab} fillRule="evenodd" fill={p.shade} transform="translate(-5 5)" />
      <path d={slab} fillRule="evenodd" fill="url(#sc-marble)" />
      <rect x={-60} y={g.rail - 6} width={W + 120} height={h * 0.13} rx={6} fill={p.lit} />
      <rect x={-60} y={g.rail - 6} width={W + 120} height={5} fill={p.trim} />
      <rect x={-60} y={g.rail + h * 0.13 - 6} width={W + 120} height={7} fill={p.shade} opacity={0.55} />
      <rect x={-60} y={g.floor - h * 0.09} width={W + 120} height={h * 0.09} fill={p.stone} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i} transform={"translate(" + f1(i * step) + " 0)"}>
          <rect x={-pw / 2} y={g.rail - 16} width={pw} height={h + 16} fill="url(#sc-post)" />
          <rect x={-pw / 2 - 7} y={g.rail - 24} width={pw + 14} height={14} rx={4} fill={p.trim} />
          <path transform={"translate(0 " + (g.rail - 24) + ") scale(" + (v ? 1 : 0.8) + ")"} d="M-18 0C-30 -22 -10 -34 0 -54C10 -34 30 -22 18 0Z" fill="url(#sc-post)" />
          <path transform={"translate(0 " + (g.rail - 24) + ") scale(" + (v ? 1 : 0.8) + ")"} d="M-7 0C-12 -16 -4 -28 0 -42C4 -28 12 -16 7 0Z" fill={p.trim} opacity={0.8} />
          <path d={"M0 " + f1(g.floor - h * 0.18) + "V" + f1(g.floor - h * 0.62)} stroke={p.shade} strokeOpacity={0.35} strokeWidth={9} strokeLinecap="round" />
        </g>
      ))}
      {/* jasmine swags with a rose at every post */}
      <path d={Array.from({ length: n }, (_, i) => "M" + f1(i * step) + " " + (g.rail + 6) + "Q" + f1((i + 0.5) * step) + " " + f1(g.rail + h * 0.78) + " " + f1((i + 1) * step) + " " + (g.rail + 6)).join("")} stroke={p.day ? p.rose[1] : p.leaf[0]} {...dots(9, 14.6)} />
      <path d={Array.from({ length: n }, (_, i) => "M" + f1(i * step) + " " + g.rail + "Q" + f1((i + 0.5) * step) + " " + f1(g.rail + h * 0.72) + " " + f1((i + 1) * step) + " " + g.rail).join("")} stroke="#FFFBF0" {...dots(12, 14.5)} />
      {Array.from({ length: n + 1 }, (_, i) => <Rose key={i} x={i * step} y={g.rail + 4} r={v ? 26 : 21} p={p} a={i * 50} />)}
      <rect x={-60} y={g.floor} width={W + 120} height={H - g.floor + 60} fill="url(#sc-floor)" />
      <rect x={-60} y={g.floor} width={W + 120} height={16} fill={p.shade} opacity={0.45} />
      <path d={tiles} stroke={p.trim} strokeOpacity={0.2} strokeWidth={2.5} fill="none" />
      {/* the rug and the bench */}
      <g transform={"translate(" + g.cx + " " + g.foot + ") scale(" + k + ")"}>
        <path d="M-370 -58H370L440 44H-440Z" fill={p.cloth[2]} />
        <path d="M-352 -48H352L412 32H-412Z" fill="none" stroke={p.metal[1]} strokeWidth={4} />
        <path d="M-386 6H386" stroke={p.metal[0]} strokeOpacity={0.7} {...dots(9, 22)} />
        <ellipse cy={-4} rx={330} ry={20} fill="#000" opacity={0.28} />
        <path d="M-318 -110H-282C-288 -80 -276 -60 -292 -34C-280 -22 -284 -8 -290 0H-314C-320 -8 -322 -22 -310 -34C-326 -60 -312 -80 -318 -110Z M318 -110H282C288 -80 276 -60 292 -34C280 -22 284 -8 290 0H314C320 -8 322 -22 310 -34C326 -60 312 -80 318 -110Z" fill="url(#sc-brass)" />
        <path d="M-318 -118H318V-84Q240 -84 220 -62Q160 -84 110 -84Q40 -84 0 -56Q-40 -84 -110 -84Q-160 -84 -220 -62Q-240 -84 -318 -84Z" fill="url(#sc-brass)" />
        <path d="M-300 -101H300" stroke={p.metal[0]} strokeOpacity={0.8} {...dots(7, 17.6)} />
        <rect x={-334} y={-164} width={668} height={50} rx={22} fill="url(#sc-cloth)" />
        <path d="M-316 -121H316" stroke={p.metal[1]} strokeWidth={5} strokeLinecap="round" />
        <path d={Array.from({ length: 9 }, (_, i) => "M" + (-264 + i * 66) + " -146q8 8 0 16q-8 -8 0 -16Z").join("")} fill={p.metal[1]} />
      </g>
      <Urn x={v ? 96 : 975} y={v ? H - 150 : H - 74} k={v ? 0.84 : 0.62} p={p} />
      <Urn x={v ? 984 : 1822} y={v ? H - 150 : H - 74} k={v ? 0.84 : 0.62} p={p} flip={-1} />
    </g>
  );
});

/** Bolsters and cushions: they sit on the bench at both ends, clear of the couple in the closing scene. */
const Cushions = React.memo(function Cushions({ p }: { p: Paint }) {
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={"scale(" + s + " 1)"}>
          <path d="M196 -160C186 -212 204 -262 214 -266C250 -256 286 -262 318 -270C328 -230 322 -190 326 -160C290 -166 230 -166 196 -160Z" fill={s < 0 ? "url(#sc-cloth)" : p.stone} />
          <path d="M214 -266C250 -256 286 -262 318 -270C328 -230 322 -190 326 -160" fill="none" stroke={p.metal[1]} strokeWidth={4} />
          <path d="M262 -240L284 -214L262 -188L240 -214Z" fill="none" stroke={p.metal[s < 0 ? 1 : 2]} strokeWidth={4} />
          <circle cx={262} cy={-214} r={6} fill={p.metal[s < 0 ? 0 : 2]} />
          <rect x={268} y={-206} width={84} height={50} rx={25} fill="url(#sc-brassv)" />
          <path d="M282 -204V-158M340 -204V-158" stroke={p.metal[0]} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
});

/** Strings of warm bulbs from side to side, above the words. */
const STRINGS = [[-0.04, 10, 0.27, 104, 0.5, -34, 0.62], [0.5, -34, 0.73, 104, 1.04, 10, 0.62], [-0.04, 92, 0.27, 222, 0.5, -34, 1], [0.5, -34, 0.73, 222, 1.04, 92, 1]] as const;
const Bulbs = React.memo(function Bulbs({ W, v, p }: { W: number; v: boolean; p: Paint }) {
  return (
    <g>
      {STRINGS.map(([a, y0, m, y1, b, y2, k], s) => {
        const [ay, my, by] = [y0, y1, y2].map((y) => y * (v ? 1 : 0.62)); // 16:9 has less sky
        const n = Math.round(((b - a) * W) / ((v ? 84 : 104) * k));
        return (
          <g key={s}>
            <path d={"M" + f1(a * W) + " " + ay + "Q" + f1(m * W) + " " + my + " " + f1(b * W) + " " + by} fill="none" stroke={p.day ? "#8A6A50" : p.shade} strokeWidth={4 * k} />
            {Array.from({ length: n - 1 }, (_, i) => {
              const u = (i + 1) / n, w = 1 - u;
              return (
                <g key={i} transform={"translate(" + f1((w * w * a + 2 * u * w * m + u * u * b) * W) + " " + f1(w * w * ay + 2 * u * w * my + u * u * by) + ") scale(" + k + ")"}>
                  <circle cy={26} r={56} fill="url(#sc-bulb)" opacity={(p.day ? 0.45 : 0.85) * (k < 1 ? 0.7 : 1)} />
                  <rect x={-6} y={-2} width={12} height={15} rx={2} fill={p.metal[3]} />
                  <path d="M-6 12C-16 22 -13 40 0 42C13 40 16 22 6 12Z" fill={p.day ? "#FFE3A0" : "#FFF0C4"} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
});

const Stars = React.memo(function Stars({ W, H }: { W: number; H: number }) {
  return <g fill="#fff">{Array.from({ length: 80 }, (_, i) => <circle key={i} cx={f1(rnd(i, 1, 9) * W)} cy={f1(Math.pow(rnd(i, 2, 9), 1.3) * H * 0.5)} r={f1(0.9 + rnd(i, 3, 9) * (Math.abs(rnd(i, 1, 9) - 0.5) > 0.38 ? 1.9 : 0.5))} opacity={f1(0.25 + rnd(i, 4, 9) * 0.4)} />)}</g>;
});

/** Shared colours of the painted parts; the ids are used by every svg of the design with the same colours. */
const Defs = React.memo(function Defs({ p }: { p: Paint }) {
  return (
    <defs>
      <linearGradient id="sc-marble" x1="0" y1="0" x2="0" y2="1"><Stops c={[p.lit, p.stone, p.stone]} /></linearGradient>
      <linearGradient id="sc-post"><Stops c={[p.stone, p.trim, p.stone, p.shade]} at={[0, 0.3, 0.62, 1]} /></linearGradient>
      <linearGradient id="sc-floor" x1="0" y1="0" x2="0" y2="1"><Stops c={p.floor} /></linearGradient>
      <linearGradient id="sc-brass"><Stops c={[p.metal[2], p.metal[0], p.metal[1], p.metal[3]]} at={[0, 0.28, 0.55, 1]} /></linearGradient>
      <linearGradient id="sc-brassv" x1="0" y1="0" x2="0" y2="1"><Stops c={[p.metal[0], p.metal[1], p.metal[2]]} /></linearGradient>
      <linearGradient id="sc-cloth" x1="0" y1="0" x2="0.3" y2="1"><Stops c={p.cloth} /></linearGradient>
      <linearGradient id="sc-gold" x1="0" y1="0" x2="1" y2="1"><Stops c={[p.metal[0], p.metal[1], p.metal[2], p.metal[1], p.metal[0], p.metal[2], p.metal[3]]} at={[0, 0.2, 0.4, 0.55, 0.68, 0.84, 1]} /></linearGradient>
      <linearGradient id="sc-form"><stop offset="0" stopColor="#fff" stopOpacity={0.22} /><stop offset="0.35" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
      <radialGradient id="sc-bulb"><stop offset="0" stopColor="#FFD78A" stopOpacity={0.85} /><stop offset="0.4" stopColor="#FFB85A" stopOpacity={0.28} /><stop offset="1" stopColor="#FFA040" stopOpacity={0} /></radialGradient>
      <radialGradient id="sc-halo"><stop offset="0" stopColor={p.halo} stopOpacity={0.75} /><stop offset="0.4" stopColor={p.halo} stopOpacity={0.3} /><stop offset="1" stopColor={p.halo} stopOpacity={0} /></radialGradient>
    </defs>
  );
});

function Place({ T, total, theme, W, H, v }: { T: number; total: number; theme: Theme; W: number; H: number; v: boolean }) {
  const p = paintOf(theme), g = geo(H, v), go = clamp(T / Math.max(1, total));
  const come = tw(T, 3700, 3400, E.outCubic); // up out of the light, onto the terrace
  const my = g.moon + 30 - go * 60;
  const cam = (z: number, lift: number): React.CSSProperties => ({ position: "absolute", inset: 0, transformOrigin: g.cx + "px " + g.rail + "px", transform: "translate3d(0," + f1((1 - come) * lift) + "px,0) scale(" + (z + (1 - come) * 0.16).toFixed(4) + ")", willChange: "transform" });
  const lights = clamp((T - 4300) / 2600);
  return (
    <>
      <svg {...full(W, H)}>
        <Defs p={p} />
        <defs>
          <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><Stops c={p.sky} at={[0, 0.28, 0.58, 0.82, 1]} /></linearGradient>
          <radialGradient id="sc-moon" cx="0.4" cy="0.36" r="0.72"><Stops c={p.moon} at={[0, 0.62, 1]} /></radialGradient>
          <linearGradient id="sc-wisp"><stop offset="0" stopColor={p.sky[p.day ? 4 : 3]} stopOpacity={0} /><stop offset="0.5" stopColor={p.sky[p.day ? 4 : 3]} stopOpacity={0.8} /><stop offset="1" stopColor={p.sky[p.day ? 4 : 3]} stopOpacity={0} /></linearGradient>
          <linearGradient id="sc-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[4]} stopOpacity={0} /><stop offset="1" stopColor={p.sky[4]} stopOpacity={0.75} /></linearGradient>
        </defs>
        <rect width={W} height={g.floor} fill="url(#sc-sky)" />
        {p.day ? null : <Stars W={W} H={H} />}
        {p.day ? null : Array.from({ length: 6 }, (_, i) => {
          const a = Math.max(0, Math.sin(T / 750 + i * 2.3)), s = 5 + a * 10;
          return <path key={i} transform={"translate(" + f1(W * (i % 2 ? 0.955 + rnd(i, 7, 9) * 0.03 : (v ? 0.02 : 0.5) + rnd(i, 7, 9) * 0.05)) + " " + f1(230 + (i / 6) * H * 0.3 + rnd(i, 8, 9) * 60) + ")"} d={"M0 " + f1(-s) + "Q0 0 " + f1(s) + " 0Q0 0 0 " + f1(s) + "Q0 0 " + f1(-s) + " 0Q0 0 0 " + f1(-s) + "Z"} fill="#fff" opacity={f1(0.15 + a * 0.75)} />;
        })}
        <g transform={"translate(" + g.cx + " " + f1(my) + ") scale(" + g.mr / 100 + ")"}>
          <circle r={330} fill="url(#sc-halo)" />
          <circle r={100} fill="url(#sc-moon)" />
          <g fill={p.moon[2]} opacity={p.day ? 0 : 0.36}>
            <path d="M-66 -30C-66 -50 -42 -64 -24 -56C-10 -58 0 -44 -6 -32C-6 -18 -22 -16 -30 -10C-46 -4 -66 -12 -66 -30Z M22 -44C24 -58 44 -60 52 -46C60 -36 50 -24 38 -28C28 -26 20 -34 22 -44Z M-34 34C-32 20 -10 16 2 28C16 34 10 54 -6 52C-22 58 -38 50 -34 34Z M42 22C40 10 58 4 66 14C76 22 68 36 58 34C48 38 42 32 42 22Z" />
            <circle cx={-68} cy={18} r={7} /><circle cx={24} cy={70} r={8} /><circle cx={76} cy={-10} r={5} />
          </g>
        </g>
        {/* thin cloud across the moon */}
        {[[-150, 66, 260, 9, 13], [-60, 82, 190, 7, 11], [230, 116, 270, 10, -12], [300, 100, 150, 7, -9]].map(([x, y, rx, ry, s], i) => <ellipse key={i} cx={f1(g.cx + x + Math.sin(T / 9000) * s * 6)} cy={f1(my + y)} rx={rx} ry={ry} fill="url(#sc-wisp)" />)}
      </svg>
      <div style={cam(1 + go * 0.03, 60)}>
        <svg {...full(W, H)}>
          <City W={W} base={g.floor} v={v} p={p} lights={false} />
          <g opacity={0.15 + lights * 0.85}><City W={W} base={g.floor} v={v} p={p} lights /></g>
          <rect x={-60} y={g.rail - 150} width={W + 120} height={g.floor - g.rail + 150} fill="url(#sc-mist)" opacity={0.6} />
        </svg>
      </div>
      <div style={cam(1 + go * 0.055, 190)}>
        <svg {...full(W, H)}>
          <Terrace W={W} H={H} v={v} p={p} />
          <g transform={"translate(" + g.cx + " " + g.foot + ") scale(" + g.k + ")"}><Cushions p={p} /></g>
          {/* candles in glass along the parapet */}
          {Array.from({ length: v ? 4 : 5 }, (_, i) => {
            const n = v ? 4 : 8, x = (i + (v ? 0.5 : 3.5)) * (W / n), fl = 1 + 0.13 * Math.sin(T * 0.012 + i * 2.1), s = v ? 1 : 0.8;
            return (
              <g key={i} transform={"translate(" + f1(x) + " " + (g.rail - 4) + ") scale(" + s + ")"}>
                <circle cy={-46} r={92} fill="url(#sc-bulb)" opacity={(p.day ? 0.5 : 0.95) * fl} />
                <path d="M-14 0V-34H14V0Z" fill="#FFF3DC" />
                <path d={"M0 " + f1(-40 - 30 * fl) + "C10 -54 9 -42 0 -38C-9 -42 -10 -54 0 " + f1(-40 - 30 * fl) + "Z"} fill="#FFB43C" />
                <path d="M-25 0C-31 -30 -29 -60 -23 -84H23C29 -60 31 -30 25 0Z" fill="#fff" fillOpacity={0.16} stroke={p.trim} strokeWidth={3} strokeOpacity={0.85} />
                <path d="M-19 -74C-23 -50 -23 -30 -19 -12" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" fill="none" />
                <rect x={-28} y={-7} width={56} height={9} rx={4} fill={p.metal[1]} />
              </g>
            );
          })}
        </svg>
      </div>
      <svg {...full(W, H)}>
        <Bulbs W={W} v={v} p={p} />
      </svg>
    </>
  );
}

/* ------------------------------------------------------------------ *
 * The ring, the ring box
 * ------------------------------------------------------------------ */

/** A solitaire from the front, 200 wide, its stone on top. */
const GoldRing = React.memo(function GoldRing({ p, band = 13 }: { p: Paint; band?: number }) {
  const R = 100 - band / 2, gem = (d: string, c: string) => <path d={d} fill={c} />;
  return (
    <g>
      <circle r={R} fill="none" stroke="url(#sc-gold)" strokeWidth={band} />
      <circle r={R - band * 0.42} fill="none" stroke={p.metal[3]} strokeOpacity={0.75} strokeWidth={band * 0.16} />
      <circle r={R + band * 0.44} fill="none" stroke={p.metal[0]} strokeOpacity={0.7} strokeWidth={band * 0.12} />
      <path d={"M" + f1(-R * 0.94) + " " + f1(-R * 0.34) + "A" + R + " " + R + " 0 0 1 " + f1(-R * 0.42) + " " + f1(-R * 0.907)} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={band * 0.24} strokeLinecap="round" />
      <path d={"M" + f1(R * 0.96) + " " + f1(R * 0.28) + "A" + R + " " + R + " 0 0 1 " + f1(R * 0.6) + " " + f1(R * 0.8)} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={band * 0.18} strokeLinecap="round" />
      {[-1, 1].map((s) => [26, 33, 40].map((a) => <circle key={s * a} cx={f1(Math.sin((s * a * 3.1416) / 180) * R)} cy={f1(-Math.cos((a * 3.1416) / 180) * R)} r={f1(band * (0.4 - (a - 26) * 0.007))} fill="#FFFFFF" stroke={p.metal[2]} strokeWidth={0.9} />))}
      <path d="M-14 -92L-23 -121H-18L-5 -98H5L18 -121H23L14 -92Q0 -84 -14 -92Z" fill="url(#sc-brass)" />
      {gem("M-27 -122L-16 -134H16L27 -122L0 -94Z", "#DCEBFA")}
      {gem("M-27 -122L-16 -134L-11 -122Z M11 -122L16 -134L27 -122Z", "#B9D3EE")}
      {gem("M-16 -134H16L11 -122H-11Z", "#FFFFFF")}
      {gem("M-27 -122H-11L0 -94Z", "#F4FAFF")}
      {gem("M-11 -122H11L0 -94Z", "#C9DFF5")}
      {gem("M11 -122H27L0 -94Z", "#93B4DA")}
      <path d="M-25 -123L-20 -116M25 -123L20 -116M0 -90V-97" stroke={p.metal[0]} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
});
const Glint = ({ x, y, s, o, c = "#fff" }: { x: number; y: number; s: number; o: number; c?: string }) => <path transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s.toFixed(3) + ")"} opacity={clamp(o)} fill={c} d="M0 -50Q3 -3 50 0Q3 3 0 50Q-3 3 -50 0Q-3 -3 0 -50Z" />;

/** The velvet box, close up. A small projection (camera 25 degrees above) turns the lid on its hinge at the back. */
function RingBox({ t, W, H, v, p }: { t: number; W: number; H: number; v: boolean; p: Paint }) {
  const out = tw(t, 3600, 1500, E.inOutQuad);
  if (t > 5500) return null;
  const a = tw(t, 450, 1800, E.inOutCubic) * 1.85, k = (v ? 1.42 : 1.06) * (1 + tw(t, 0, 3700, E.inOutQuad) * 0.16);
  const co = Math.cos(0.44), si = Math.sin(0.44), hb = 128, hl = 104, D = 330;
  const at = (x: number, y: number, z: number) => { const s = 1 + (z * co + y * si) * 0.00055; return f1(x * s) + " " + f1((-y * co + z * si) * s); };
  const lid = (x: number, dy: number, dz: number) => at(x, hb + dy * Math.cos(a) + dz * Math.sin(a), -D / 2 + dz * Math.cos(a) - dy * Math.sin(a));
  const quad = (q: string[]) => "M" + q.join("L") + "Z";
  const w = 218, light = tw(t, 1250, 1500, E.inOutQuad), flood = Math.pow(clamp((t - 2850) / 750), 2.6), open = clamp((a - 0.42) / 0.4);
  const face = (d: string, fill: string, s = 26) => <path d={d} fill={fill} stroke={fill} strokeWidth={s} strokeLinejoin="round" />;
  const by = v ? H * 0.56 : H * 0.66;
  // The room goes dark around the ring's glow, and the glow becomes the moon over the terrace. (The glow used to fill the
  // whole screen: dark blue to white and back within a second, which read as a flash.)
  const dusk = <rect width={W} height={H} fill={p.velvet[1]} opacity={(t > 3600 ? 1 - tw(t, 3600, 1000, E.inOutQuad) : flood).toFixed(3)} />;
  const g = geo(H, v), ball = <circle cx={f1(mix(out, W / 2, g.cx))} cy={f1(mix(out, by - 190 * k, g.moon + 30))} r={f1(mix(out, Math.min(W, H) * 0.42, g.mr * 1.3))} fill="url(#sc-ball)" opacity={1 - tw(t, 4800, 700, E.inOutQuad)} />;
  const defs = <defs><radialGradient id="sc-ball"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#FFF8E6" /><stop offset="0.72" stopColor="#FFF1D2" /><stop offset="1" stopColor={p.halo} stopOpacity={0} /></radialGradient></defs>;
  if (t > 3600) return <svg {...full(W, H)}>{defs}{dusk}{ball}</svg>;
  return (
    <svg {...full(W, H)}>
      {defs}
      <defs>
        <radialGradient id="sc-room" cx="0.5" cy="0.56" r="0.75"><Stops c={p.velvet} /></radialGradient>
        <linearGradient id="sc-vf" x1="0" y1="0" x2="0" y2="1"><Stops c={[p.velvet[0], p.velvet[1], p.velvet[2]]} at={[0, 0.5, 1]} /></linearGradient>
        <linearGradient id="sc-satin" x1="0" y1="0" x2="0.4" y2="1"><Stops c={["#FFFFFF", p.cloth[0], p.cloth[1]]} at={[0, 0.55, 1]} /></linearGradient>
        <radialGradient id="sc-pour"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.3" stopColor="#FFF4D6" stopOpacity={0.92} /><stop offset="1" stopColor={p.halo} stopOpacity={0} /></radialGradient>
        <linearGradient id="sc-ray" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFF6DC" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE9B8" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sc-room)" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={f1(((i * 0.618) % 1) * W)} cy={f1((0.04 + 0.3 * rnd(i, 2, 71)) * H - t * 0.012)} r={f1(26 + rnd(i, 3, 71) * 60)} fill={i % 3 ? "#FFC978" : p.cloth[0]} opacity={(0.07 + rnd(i, 4, 71) * 0.13).toFixed(2)} />)}
      <g transform={"translate(" + W / 2 + " " + f1(by) + ") scale(" + k.toFixed(4) + ")"}>
        <ellipse cy={96} rx={330} ry={48} fill="#000" opacity={0.4} />
        {[[-286, 40, 150, 0.9], [-322, 104, 200, 0.7], [300, 30, 20, 0.9], [330, 96, -24, 0.8], [-226, 142, 160, 0.6], [214, 150, 12, 0.7]].map(([x, y, q, z], i) => <Leaf key={i} x={x} y={y} a={q} s={z} c={p.leaf[i % 2]} />)}
        {[[-292, 78, 46], [-236, 124, 34], [298, 74, 40], [252, 126, 48]].map(([x, y, q], i) => <Rose key={i} x={x} y={y} r={q} p={p} a={i * 70} />)}
        {/* the lid stands behind the light, the box in front of it */}
        {open > 0 ? <g opacity={open}>{face(quad([lid(-w, 0, 0), lid(w, 0, 0), lid(w, 0, D), lid(-w, 0, D)]), p.velvet[0])}<path d={quad([lid(-w + 14, 0, 18), lid(w - 14, 0, 18), lid(w - 14, 0, D - 14), lid(-w + 14, 0, D - 14)])} fill="url(#sc-satin)" stroke={p.metal[1]} strokeWidth={5} strokeLinejoin="round" /></g> : null}
        {face(quad([at(-w, hb, -D / 2), at(w, hb, -D / 2), at(w, hb, D / 2), at(-w, hb, D / 2)]), p.velvet[1])}
        <path d={quad([at(-w + 14, hb, -D / 2 + 12), at(w - 14, hb, -D / 2 + 12), at(w - 14, hb, D / 2 - 12), at(-w + 14, hb, D / 2 - 12)])} fill="url(#sc-satin)" stroke={p.metal[1]} strokeWidth={5} strokeLinejoin="round" />
        <path d={"M" + at(-w + 24, hb, 4) + "L" + at(w - 24, hb, 4)} stroke={p.cloth[2]} strokeWidth={13} strokeLinecap="round" opacity={0.75} />
        {light > 0 ? (
          <g opacity={light}>
            {Array.from({ length: 9 }, (_, i) => <path key={i} transform={"translate(0 -118) rotate(" + f1((i - 4) * 19 + Math.sin(t / 900 + i) * 3) + ")"} d={"M-10 0L-" + (40 + (i % 3) * 22) + " -1000H" + (40 + (i % 3) * 22) + "L10 0Z"} fill="url(#sc-ray)" opacity={0.4 + (i % 2) * 0.35} />)}
          </g>
        ) : null}
        {open > 0 ? <g opacity={open} transform={"translate(0 " + f1(-200 - 14 * light) + ") scale(0.92)"}><GoldRing p={p} band={15} /><Glint x={14} y={-126} s={0.5 + 1.2 * light + 0.15 * Math.sin(t / 130)} o={light * 1.2} /></g> : null}
        {/* the front lip of the satin hides the ring's foot */}
        <path d={quad([at(-w + 16, hb, 10), at(w - 16, hb, 10), at(w - 14, hb, D / 2 - 12), at(-w + 14, hb, D / 2 - 12)])} fill="url(#sc-satin)" />
        {a < 1.5 ? (
          <g>
            {a < 0.44 ? face(quad([lid(-w, hl, 0), lid(w, hl, 0), lid(w, hl, D), lid(-w, hl, D)]), p.velvet[0]) : null}
            {face(quad([lid(-w, 0, D), lid(w, 0, D), lid(w, hl, D), lid(-w, hl, D)]), "url(#sc-vf)")}
          </g>
        ) : null}
        {face(quad([at(-w, 0, D / 2), at(w, 0, D / 2), at(w, hb, D / 2), at(-w, hb, D / 2)]), "url(#sc-vf)")}
        <path d={"M" + at(-w - 11, hb + 4, D / 2) + "L" + at(w + 11, hb + 4, D / 2)} stroke={p.metal[1]} strokeWidth={6} strokeLinecap="round" />
        <path d={"M" + at(-w + 4, hb - 16, D / 2) + "L" + at(w - 4, hb - 16, D / 2)} stroke={p.velvet[0]} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        <g transform={"translate(0 " + f1((-hb * co + (D / 2) * si) * 1.09 + 14) + ")"}><rect x={-26} y={-12} width={52} height={34} rx={9} fill="url(#sc-brass)" /><circle cy={5} r={6} fill={p.metal[3]} /></g>
      </g>
      <circle cx={W / 2} cy={by - 190 * k} r={f1(120 + light * 260 + flood * 900)} fill="url(#sc-pour)" opacity={(light * 0.55 + flood * 0.45).toFixed(3)} />
      {dusk}
      <g opacity={flood}>{ball}</g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The two hands. The origin is the ring at its final place.
 * ------------------------------------------------------------------ */
const HAND_BOX = { width: 1500, height: 1080, viewBox: "-860 -340 1500 1080", style: { position: "absolute", left: -860, top: -340 } as React.CSSProperties };
type J = [number, number, number]; // a joint: x, y, width there
/** A limb from its joints: the closed outline with a round tip, and its two edges for light and shadow. */
function tube(js: J[], tip = true) {
  const at = (i: number, k: 0 | 1 | 2) => js[Math.max(0, Math.min(js.length - 1, i))][k], a: string[] = [], b: string[] = [], up: string[] = [], lo: string[] = [], n = 7;
  let r = 0;
  for (let i = 0; i < js.length - 1; i++) for (let s = i ? 1 : 0; s <= n; s++) {
    const u = s / n, q = (k: 0 | 1 | 2) => 0.5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * u + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * u * u + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * u * u * u);
    const g = (k: 0 | 1) => at(i + 1, k) - at(i - 1, k) + 2 * (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * u + 3 * (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * u * u;
    const l = Math.hypot(g(0), g(1)) || 1, nx = -g(1) / l, ny = g(0) / l, w = q(2) / 2, x = q(0), y = q(1);
    a.push(f1(x + nx * w) + " " + f1(y + ny * w)); b.unshift(f1(x - nx * w) + " " + f1(y - ny * w));
    if (!tip || i > 1 || (i === 1 && s > 3)) { up.push(f1(x + nx * (w - 5)) + " " + f1(y + ny * (w - 5))); lo.push(f1(x - nx * (w - 4)) + " " + f1(y - ny * (w - 4))); }
    r = w;
  }
  const cap = tip ? "A" + f1(r) + " " + f1(r) + " 0 0 0 " : "L", open = a.join("L") + cap + b.join("L");
  return { d: "M" + open + "Z", line: "M" + open, a: "M" + up.join("L"), b: "M" + lo.join("L") };
}

// Hers, a left hand seen from the back, fingers to the left. Its ring finger lies along y = 0.
const HER = {
  thumb: tube([[264, 26, 30], [204, -50, 58], [150, -112, 49], [96, -150, 38], [52, -166, 33], [22, -168, 25]]),
  index: tube([[120, -78, 50], [70, -92, 45], [-26, -122, 37], [-78, -128, 32], [-122, -122, 24]]),
  middle: tube([[130, -40, 50], [70, -49, 45], [-42, -70, 38], [-100, -72, 33], [-150, -60, 24]]),
  ring: tube([[130, 0, 50], [70, -4, 46], [-40, -5, 37], [-98, 4, 32], [-144, 20, 24]]),
  pinky: tube([[130, 38, 46], [70, 39, 43], [-14, 58, 31], [-54, 72, 27], [-88, 90, 20]]),
  arm: tube([[205, 20, 96], [262, 46, 84], [340, 104, 92], [520, 246, 122], [1200, 790, 160]], false),
  palm: "M74 -112C94 -114 126 -108 160 -84C190 -62 214 -30 250 -10C272 3 296 18 312 32C312 60 290 92 246 84C206 96 160 82 118 76C98 73 84 68 72 62C66 30 66 -60 74 -112Z",
};
// His, a right hand seen from the back: the first finger over the ring, the thumb under it, the rest curled.
const HIS = {
  thumb: tube([[-210, 40, 50], [-150, 66, 50], [-88, 70, 45], [-44, 56, 41], [-10, 42, 32]]),
  index: tube([[-290, -34, 66], [-228, -70, 58], [-128, -106, 51], [-62, -84, 44], [-10, -40, 32]]),
  middle: tube([[-290, 0, 64], [-232, -18, 56], [-150, -26, 52], [-108, 0, 44]]),
  ring: tube([[-290, 40, 62], [-240, 30, 54], [-166, 30, 50], [-128, 52, 42]]),
  pinky: tube([[-290, 78, 56], [-250, 76, 47], [-190, 80, 43], [-160, 98, 36]]),
  arm: tube([[-385, 70, 112], [-440, 122, 106], [-530, 192, 100]], false),
  palm: "M-214 -98C-250 -106 -290 -86 -336 -46C-372 -14 -410 12 -452 60C-486 104 -452 160 -404 172C-360 168 -320 146 -284 122C-262 110 -238 104 -222 96C-206 40 -204 -50 -214 -98Z",
};
const SLEEVE = tube([[-462, 134, 138], [-600, 246, 158], [-716, 372, 188], [-762, 620, 214], [-770, 1300, 236]], false); // his arm bends at the elbow, so in 16:9 it leaves by the bottom
type Tube = ReturnType<typeof tube>;
const SKIN = { her: ["#F6D2AE", "#E3AE84", "#B97752", "#8E5236"], his: ["#DDAA7E", "#C08A5E", "#8C5A3A", "#643B26"] };

function Digit({ f, who, light = "a" }: { f: Tube; who: "her" | "his"; light?: "a" | "b" }) {
  const c = SKIN[who];
  return (
    <g strokeLinecap="round" fill="none">
      <path d={f.d} fill={"url(#sc-" + who + ")"} />
      <path d={light === "a" ? f.b : f.a} stroke={c[2]} strokeOpacity={0.34} strokeWidth={9} />
      <path d={light === "a" ? f.a : f.b} stroke={c[0]} strokeOpacity={0.75} strokeWidth={6} />
      <path d={f.line} stroke={c[3]} strokeOpacity={0.6} strokeWidth={2.2} />
    </g>
  );
}
const SkinDefs = () => (
  <defs>
    {(["her", "his"] as const).map((w) => <linearGradient key={w} id={"sc-" + w} gradientUnits="userSpaceOnUse" x1={0} y1={-170} x2={w === "her" ? 90 : -90} y2={260}><Stops c={SKIN[w].slice(0, 3)} at={[0, 0.45, 1]} /></linearGradient>)}
  </defs>
);

const HerHand = React.memo(function HerHand({ p }: { p: Paint }) {
  const c = SKIN.her, hen = "#8A3A20";
  const nail = (x: number, y: number, a: number, s = 1) => <g transform={"translate(" + x + " " + y + ") rotate(" + a + ") scale(" + s + ")"}><path d="M12 -8.5C2 -11 -10 -9 -15 0C-10 9 2 11 12 8.5C15 4 15 -4 12 -8.5Z" fill={p.rose[2]} /><path d="M8 -5C1 -7 -6 -6 -9 -2" stroke="#fff" strokeOpacity={0.8} strokeWidth={2.4} fill="none" strokeLinecap="round" /></g>;
  return (
    <svg {...HAND_BOX}>
      <SkinDefs />
      <Digit f={HER.thumb} who="her" />
      <Digit f={HER.index} who="her" />
      <Digit f={HER.middle} who="her" />
      <Digit f={HER.ring} who="her" />
      <Digit f={HER.pinky} who="her" />
      <Digit f={HER.arm} who="her" light="b" />
      <path d={HER.palm} fill="url(#sc-her)" />
      <path d="M78 -112C108 -112 134 -100 160 -84 M80 65C98 72 124 77 160 82C190 88 220 92 246 84" fill="none" stroke={c[3]} strokeOpacity={0.5} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M72 -70Q82 -66 82 -57M70 -27Q80 -24 80 -14M70 17Q80 21 78 30" fill="none" stroke={c[3]} strokeOpacity={0.55} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-30 -132Q-24 -122 -28 -112M-46 -80Q-40 -70 -44 -60M-44 -14Q-38 -5 -42 4M-16 50Q-10 58 -16 66" fill="none" stroke={c[2]} strokeOpacity={0.6} strokeWidth={2.2} strokeLinecap="round" />
      {nail(-112, -124, -6)}{nail(-140, -63, -12)}{nail(-133, 15, -20)}{nail(-79, 85, -28, 0.85)}{nail(32, -170, 0, 0.9)}
      {/* light henna: a flower on the back of the hand, a vine to the first finger, a few bands */}
      <g fill="none" stroke={hen} strokeOpacity={0.72} strokeWidth={2.6} strokeLinecap="round">
        <g transform="translate(152 -8)">
          <circle r={9} fill={hen} fillOpacity={0.6} /><circle r={16} />
          {Array.from({ length: 10 }, (_, i) => <path key={i} transform={"rotate(" + i * 36 + ")"} d="M0 -17C-9 -26 -6 -34 0 -40C6 -34 9 -26 0 -17Z" />)}
          <circle r={47} strokeDasharray="0 9.8" strokeWidth={4.6} />
        </g>
        <path d="M104 -38C84 -56 66 -66 44 -80C20 -94 0 -100 -14 -110M86 -50q-4 -14 8 -20M62 -68q14 -2 18 10M36 -84q-2 -13 10 -18M18 -93q12 0 14 12M206 14C224 22 238 30 252 42M216 20q2 -12 14 -12M232 30q-10 4 -8 16" />
        <path d="M-2 -132L4 -98M6 -134L12 -100M-12 -82L-10 -46M-4 -82L-2 -46M22 40L26 68M30 38L34 66" />
        <path d="M14 -76Q12 -64 14 -48M42 36Q46 50 44 64" strokeWidth={4.4} strokeDasharray="0 7.6" />
      </g>
      {/* bangles, then the edge of an embroidered sleeve */}
      <g transform="translate(286 62) rotate(37.6)">
        {Array.from({ length: 9 }, (_, i) => {
          const g = i % 4 === 0, h = 47 + i * 0.9;
          return <g key={i} transform={"translate(" + i * 15.5 + " 0)"} fill="none"><path d={"M0 " + -h + "C-13 " + -h * 0.5 + " -13 " + h * 0.5 + " 0 " + h} stroke={g ? p.metal[2] : p.rose[2]} strokeWidth={g ? 13 : 10} strokeLinecap="round" /><path d={"M-1 " + -h * 0.9 + "C-12 " + -h * 0.5 + " -12 " + h * 0.4 + " -2 " + h * 0.9} stroke={g ? p.metal[0] : p.rose[1]} strokeWidth={g ? 6 : 4} strokeLinecap="round" strokeDasharray={g ? "0 10" : undefined} /></g>;
        })}
        <path d="M206 -66C190 -30 190 30 206 68L1100 130V-130Z" fill="url(#sc-gownx)" />
        <path d="M208 -66C192 -30 192 30 208 68L238 71C222 32 222 -34 238 -69Z" fill="url(#sc-brassv)" />
        <path d="M252 -66C238 -32 238 32 252 70" stroke={p.metal[1]} {...dots(9, 14)} />
        <path d={Array.from({ length: 24 }, (_, i) => "M" + (290 + Math.floor(i / 3) * 46) + " " + ((i % 3) * 40 - 40 + (Math.floor(i / 3) % 2) * 18) + "q8 8 0 16q-8 -8 0 -16Z").join("")} fill={p.metal[0]} />
      </g>
    </svg>
  );
});

const HisHand = React.memo(function HisHand({ p, part }: { p: Paint; part: "thumb" | "hand" }) {
  const c = SKIN.his;
  return (
    <svg {...HAND_BOX}>
      <SkinDefs />
      {part === "thumb" ? <Digit f={HIS.thumb} who="his" /> : (
        <>
          <Digit f={HIS.arm} who="his" />
          <Digit f={HIS.pinky} who="his" light="b" />
          <Digit f={HIS.ring} who="his" light="b" />
          <Digit f={HIS.middle} who="his" light="b" />
          <Digit f={HIS.index} who="his" light="b" />
          <path d={HIS.palm} fill="url(#sc-his)" />
          <path d="M-222 -98C-250 -106 -290 -86 -336 -46C-372 -14 -410 12 -440 46 M-404 172C-360 168 -320 146 -284 122C-262 110 -244 104 -230 100" fill="none" stroke={c[3]} strokeOpacity={0.55} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M-216 -46Q-228 -40 -230 -30M-218 4Q-230 10 -232 20M-222 52Q-234 58 -236 66" fill="none" stroke={c[3]} strokeOpacity={0.55} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M-236 -74Q-250 -62 -246 -46M-242 -16Q-254 -6 -250 8M-246 34Q-258 42 -254 54" fill="none" stroke={c[0]} strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
          <path d="M-132 -120Q-122 -108 -126 -92M-72 -100Q-60 -92 -60 -78" fill="none" stroke={c[3]} strokeOpacity={0.4} strokeWidth={2.4} strokeLinecap="round" />
          <g transform="translate(-22 -57) rotate(42)"><path d="M-14 -11C-4 -14 10 -12 15 0C10 9 -4 10 -14 8C-17 2 -17 -6 -14 -11Z" fill="#F1CDB0" stroke={c[2]} strokeOpacity={0.5} strokeWidth={1.6} /></g>
          <path d={SLEEVE.d} fill="url(#sc-suitx)" />
          <path d={SLEEVE.a} fill="none" stroke={p.suit[0]} strokeWidth={9} strokeOpacity={0.8} />
          <path d="M-742 250C-724 300 -690 330 -640 350M-770 330C-748 372 -712 398 -672 408" fill="none" stroke={p.suit[2]} strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(-470 142) rotate(141.8)">
            <path d="M-34 -66C-18 -30 -18 30 -34 68L22 73C38 32 38 -32 22 -71Z" fill="#FFFFFF" />
            <path d="M-34 -66C-18 -30 -18 30 -34 68L-22 69C-6 30 -6 -30 -22 -67Z" fill="#D7DBEA" />
            <path d="M22 -71C38 -32 38 32 22 73" fill="none" stroke="#9AA2C0" strokeWidth={5} />
            <circle cx={12} cy={-12} r={8} fill={p.metal[1]} stroke={p.metal[3]} strokeWidth={2} />
            {[0, 1, 2].map((i) => <circle key={i} cx={78 + i * 30} cy={-34} r={9} fill={p.metal[1]} stroke={p.metal[3]} strokeWidth={2} />)}
          </g>
        </>
      )}
    </svg>
  );
});

/** Hands come in from the two sides, the ring goes on, a sparkle runs round it. */
function Hands({ t, x, y, k, p }: { t: number; x: number; y: number; k: number; p: Paint }) {
  const a = tw(t, 200, 1900, E.outCubic), on = tw(t, 2300, 1700, E.inOutCubic), rest = Math.sin(t / 1500) * 3;
  const s = -196 * (1 - on), sy = on < 1 ? 30 * Math.pow(1 - on, 1.6) : 0; // the ring's way along the finger
  const box = (dx: number, dy: number): React.CSSProperties => ({ position: "absolute", left: 0, top: 0, transform: "translate(" + f1(dx) + "px," + f1(dy) + "px)" }); // 2D on purpose: as layers of their own, parts of an arm came in late
  const rx = s - (1 - a) * 620, ry = sy + (1 - a) * 420, off = tw(t, 4150, 1500, E.inOutCubic), hx = rx - off * 104, hy = ry + off * 16;
  const run = clamp((t - 4000) / 1500), lit = clamp((t - 4000) / 500), tilt = -4 - 22 * (1 - on);
  const ring = (half: 0 | 1) => (
    <svg {...HAND_BOX}>
      <g transform={"rotate(" + f1(tilt) + ")"}>
        <path d={half ? "M0 -25C-19 -18 -19 18 0 25" : "M0 -25C13 -18 13 18 0 25"} fill="none" stroke={half ? "url(#sc-brassv)" : p.metal[3]} strokeWidth={half ? 13 : 9} strokeLinecap="round" />
        {half ? (
          <g>
            <path d="M-5 -23C-18 -14 -18 10 -11 19" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={2.6} strokeLinecap="round" />
            <g transform="translate(-15 -5) rotate(-8) scale(0.94)">
              <circle r={16.5} fill="url(#sc-brass)" />
              <path d="M-6 -14H6L14 -6V6L6 14H-6L-14 6V-6Z" fill="#DCEBFA" stroke="#fff" strokeWidth={1.5} />
              <path d="M-6 -14H6L0 -6ZM14 -6V6L6 0ZM-6 14H6L0 6Z" fill="#9FC0E4" />
              <path d="M-6 -7H6L8 0L5 7H-5L-8 0Z" fill="#fff" />
            </g>
          </g>
        ) : null}
      </g>
    </svg>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y + rest, width: 0, height: 0, transform: "scale(" + k + ")", opacity: clamp(a * 3) }}>
      <svg {...HAND_BOX}>
        <defs>
          <linearGradient id="sc-gownx" x1="0" y1="0" x2="0" y2="1"><Stops c={p.gown} /></linearGradient>
          <linearGradient id="sc-suitx" x1="0" y1="1" x2="0" y2="0"><Stops c={p.suit} /></linearGradient>
        </defs>
        <Defs p={p} />
      </svg>
      {lit > 0 ? <svg {...HAND_BOX}><circle r={270} fill="url(#sc-halo)" opacity={0.8 * lit * (0.85 + 0.15 * Math.sin(t / 300))} /></svg> : null}
      <div style={box(hx, hy)}><HisHand p={p} part="thumb" /></div>
      <div style={box(rx, ry)}>{ring(0)}</div>
      <div style={box((1 - a) * 620, (1 - a) * 420)}><HerHand p={p} /></div>
      <div style={box(rx, ry)}>{ring(1)}</div>
      <div style={box(hx, hy)}><HisHand p={p} part="hand" /></div>
      {lit > 0 ? (
        <svg {...HAND_BOX}>
          {run < 1 ? Array.from({ length: 6 }, (_, i) => {
            const q = (E.inOutQuad(run) * 1.25 - i * 0.045) * Math.PI * 2 - 1.6;
            return <Glint key={i} x={-6 + Math.cos(q) * 34} y={Math.sin(q) * 52} s={0.5 - i * 0.07} o={(1 - run) * 3 * (1 - i * 0.13)} />;
          }) : null}
          <Glint x={-2} y={-21} s={0.3 + 0.9 * lit * (1 - clamp((t - 4700) / 1300)) + 0.12 * Math.sin(t / 260)} o={0.95 * lit} />
          {Array.from({ length: 9 }, (_, i) => { const u = clamp((t - 4050 - i * 60) / 1500); return u > 0 && u < 1 ? <Glint key={i} x={-10 + Math.cos(i * 0.7 + 3.3) * (40 + E.outCubic(u) * 190)} y={Math.sin(i * 0.7 + 3.3) * (40 + E.outCubic(u) * 170)} s={0.32 * (1 - u)} o={2 * (1 - u)} c={p.metal[0]} /> : null; })}
        </svg>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * The ending: the couple on the bench, from behind, and the sky for them
 * ------------------------------------------------------------------ */
const Couple = React.memo(function Couple({ p }: { p: Paint }) {
  const hair = "#241519", hair2 = "#4A2C2C", skin = SKIN.her[1], skin2 = SKIN.his[1], rim = p.halo;
  return (
    <g strokeLinecap="round">
      <defs>
        <linearGradient id="sc-suit"><Stops c={[p.suit[0], p.suit[1], p.suit[1], p.suit[2]]} at={[0, 0.3, 0.7, 1]} /></linearGradient>
        <linearGradient id="sc-gown" x1="0" y1="0" x2="1" y2="0.6"><Stops c={[p.gown[1], p.gown[0], p.gown[1], p.gown[2]]} at={[0, 0.35, 0.7, 1]} /></linearGradient>
        <linearGradient id="sc-hair"><Stops c={[hair, hair2, hair]} at={[0, 0.45, 1]} /></linearGradient>
      </defs>
      {/* him: a plain dark jacket */}
      <path d="M-112 -478H-56V-424Q-84 -410 -112 -424Z" fill={skin2} />
      <path d="M-150 -430C-118 -440 -108 -444 -104 -452Q-84 -440 -64 -452C-60 -444 -50 -440 -18 -430C6 -424 14 -404 14 -380L2 -270C4 -224 12 -186 14 -152Q-84 -138 -182 -152C-180 -186 -172 -224 -170 -270L-182 -380C-182 -404 -174 -424 -150 -430Z" fill="url(#sc-suit)" />
      <path d="M-108 -458Q-84 -442 -60 -458L-56 -444Q-84 -424 -112 -444Z" fill={p.trim} />
      <path d="M-84 -428V-150M-116 -152L-112 -200M-52 -152L-56 -200" stroke={p.suit[2]} strokeWidth={3} strokeOpacity={0.8} fill="none" />
      <path d="M-150 -430C-178 -424 -194 -400 -200 -360C-210 -310 -222 -262 -226 -222C-228 -204 -214 -186 -198 -184L-176 -190C-180 -220 -168 -262 -160 -304Z" fill="url(#sc-suit)" />
      <path d="M-160 -304C-168 -262 -180 -220 -178 -192" stroke={p.suit[2]} strokeWidth={3} fill="none" />
      <path d="M-222 -200L-184 -190L-186 -180L-222 -188Z" fill={p.trim} />
      <path d="M-218 -188C-226 -174 -226 -162 -214 -160H-186C-180 -166 -182 -178 -188 -182Z" fill={skin2} />
      <circle cx={-130} cy={-502} r={10} fill={skin2} /><circle cx={-38} cy={-502} r={10} fill={skin2} />
      <path d="M-128 -500C-136 -560 -108 -580 -82 -580C-54 -580 -32 -558 -40 -500C-42 -486 -50 -476 -58 -474Q-84 -462 -110 -474C-118 -476 -126 -486 -128 -500Z" fill="url(#sc-hair)" />
      <path d="M-112 -558C-96 -570 -70 -570 -56 -558M-120 -536C-100 -556 -66 -556 -48 -538" stroke="#6B4A44" strokeOpacity={0.5} strokeWidth={3} fill="none" />
      {/* her: a rose gown, its train over the bench, her head on his shoulder */}
      <path d="M44 -280Q100 -266 150 -280C152 -240 170 -206 184 -166C206 -124 226 -70 262 -14C200 10 60 14 6 -4C16 -60 10 -120 20 -164C32 -205 44 -240 44 -280Z" fill="url(#sc-gown)" />
      <path d="M68 -266C58 -190 48 -80 40 0M98 -264C98 -180 108 -70 118 4M126 -266C140 -190 168 -80 196 -4" stroke={p.gown[2]} strokeOpacity={0.55} strokeWidth={4} fill="none" />
      <path d="M8 -12C62 6 200 2 256 -20" stroke={p.metal[1]} {...dots(8, 15)} />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={f1(30 + rnd(i, 1, 41) * 170 + i * 1.2)} cy={f1(-150 + rnd(i, 2, 41) * 126)} r={f1(1.8 + rnd(i, 3, 41) * 2)} fill={p.metal[0]} />)}
      <path d="M64 -440L104 -424L112 -392H56Z" fill={skin} />
      <path d="M44 -392C60 -404 122 -406 146 -388C160 -370 158 -330 150 -274Q100 -260 44 -274C34 -320 30 -372 44 -392Z" fill="url(#sc-gown)" />
      <path d="M146 -390C172 -378 182 -338 184 -300C186 -254 198 -214 206 -180C212 -168 202 -160 192 -162C182 -160 176 -166 176 -176C164 -210 156 -250 152 -290Z" fill={skin} />
      <path d="M142 -392C166 -384 174 -360 176 -336L142 -326C136 -350 134 -376 142 -392Z" fill="url(#sc-gown)" />
      <path d="M44 -276Q100 -262 150 -276" stroke={p.metal[1]} strokeWidth={7} fill="none" />
      <path d="M0 -474C-6 -524 30 -548 62 -538C94 -528 104 -498 96 -466C94 -440 128 -420 124 -384C122 -352 138 -334 122 -304C112 -286 84 -284 72 -300C54 -318 62 -344 52 -366C44 -392 10 -420 0 -474Z" fill="url(#sc-hair)" />
      <path d="M20 -492C30 -440 74 -424 82 -380C88 -350 84 -330 94 -304M44 -504C54 -450 98 -428 104 -384C106 -356 116 -340 112 -314M10 -478C20 -440 52 -416 62 -380" stroke="#7A5148" strokeOpacity={0.55} strokeWidth={3.4} fill="none" />
      <path d="M8 -470C30 -446 64 -446 94 -468" stroke="#FFFBF0" {...dots(12, 14)} />
      <g transform="translate(86 -474)"><Rose x={0} y={0} r={19} p={p} /></g>
      {/* his arm round her */}
      <path d="M-10 -428C18 -420 40 -392 64 -368C92 -346 126 -340 158 -346L166 -304C126 -290 74 -300 42 -324C14 -344 -10 -366 -24 -384Z" fill="url(#sc-suit)" />
      <path d="M-24 -384C-10 -366 14 -344 42 -324C74 -300 126 -290 166 -304" stroke={p.suit[2]} strokeWidth={3.4} fill="none" />
      <path d="M154 -347L166 -348L174 -304L162 -300Z" fill={p.trim} />
      <path d="M166 -347C178 -354 194 -350 200 -342C206 -336 204 -330 200 -329C205 -324 203 -318 198 -317C202 -312 198 -306 192 -306C192 -300 184 -298 172 -304Z" fill={skin2} />
      <path d="M200 -329L184 -329M198 -317L183 -317M192 -306L181 -308" stroke={SKIN.his[3]} strokeOpacity={0.6} strokeWidth={2} />
      {/* the moon on their shoulders and hair */}
      <path d="M-128 -520C-128 -560 -108 -580 -82 -580C-56 -580 -38 -562 -38 -530M8 -500C8 -530 36 -546 62 -538C84 -532 98 -512 98 -490M-196 -380C-192 -408 -176 -426 -150 -430L-118 -438M146 -390C160 -384 170 -364 175 -340" stroke={rim} strokeOpacity={0.75} strokeWidth={4} fill="none" />
    </g>
  );
});

/** What the two families bring to each other: a brass tray of gifts, a brass tray of sweets. */
const Tray = React.memo(function Tray({ p, sweets }: { p: Paint; sweets: boolean }) {
  const box = (x: number, y: number, w: number, h: number, c: string, d: string) => <g><path d={"M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "Z"} fill={c} /><path d={"M" + (x + w * 0.74) + " " + y + "h" + w * 0.26 + "v" + h + "h" + -w * 0.26 + "Z"} fill="#000" opacity={0.14} /><path d={"M" + (x - 4) + " " + y + "h" + (w + 8) + "v13h" + -(w + 8) + "Z"} fill={d} /><path d={"M" + (x + w * 0.42) + " " + y + "h" + w * 0.16 + "v" + h + "h" + -w * 0.16 + "Z"} fill={p.metal[0]} /><path transform={"translate(" + (x + w / 2) + " " + y + ")"} d="M0 0C-12 -20 -30 -18 -26 -6C-22 2 -8 2 0 0C12 -20 30 -18 26 -6C22 2 8 2 0 0Z" fill={p.metal[1]} stroke={p.metal[2]} strokeWidth={2} /></g>;
  return (
    <g>
      <ellipse cy={4} rx={104} ry={15} fill="#000" opacity={0.25} />
      <path d="M-104 -14C-96 6 -60 10 0 10C60 10 96 6 104 -14Z" fill="url(#sc-brass)" /><ellipse cy={-14} rx={104} ry={13} fill={p.metal[2]} /><ellipse cy={-15} rx={96} ry={9} fill={p.metal[3]} />
      {sweets ? [5, 4, 3, 2, 1].map((n, r) => Array.from({ length: n }, (_, i) => <g key={r + "-" + i} transform={"translate(" + f1((i - (n - 1) / 2) * 32) + " " + f1(-28 - r * 25) + ")"}><circle r={17} fill="#C9742A" /><circle cx={-1.5} cy={-2} r={14.5} fill="#EFA23F" /><circle cx={-5} cy={-6} r={5.5} fill="#FFD58A" /><circle cx={4} cy={3} r={2} fill="#A9581C" /></g>))
        : <>{box(-78, -70, 78, 54, p.rose[1], p.rose[2])}{box(6, -58, 66, 42, p.suit[0], p.suit[1])}{box(-40, -118, 64, 46, p.gown[0], p.gown[2])}<Rose x={52} y={-76} r={21} p={p} a={30} /></>}
      {[-84, 84].map((x) => <Rose key={x} x={x} y={-22} r={17} p={p} a={x} />)}
    </g>
  );
});

/** A guest from behind, 560 tall, feet at 0. `c`: main cloth, second cloth, trim. */
const Guest = React.memo(function Guest({ kind, c, skin }: { kind: "lehenga" | "saree" | "kurta" | "suit"; c: [string, string, string]; skin: string }) {
  const cloth = (d: string, f: string) => <><path d={d} fill={f} /><path d={d} fill="url(#sc-form)" /></>, line = (d: string, w = 3, f = "#000", o = 0.22) => <path d={d} fill="none" stroke={f} strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />;
  const both = (n: React.ReactNode) => <>{n}<g transform="scale(-1 1)">{n}</g></>, hair = "#22151A";
  if (kind === "kurta" || kind === "suit") {
    const k = kind === "kurta", hem = k ? -150 : -236;
    return (
      <g>
        <ellipse rx={74} ry={11} fill="#000" opacity={0.3} />
        {both(<><path d="M-40 -14C-46 -2 -40 6 -24 6C-10 6 -8 -4 -10 -14Z" fill="#2A1A1C" />{cloth("M-52 -260L" + (k ? "-40" : "-44") + " -10H-6L-1 -260Z", k ? "#F4E9D8" : c[1])}</>)}
        {both(<>{cloth("M-52 -446C-82 -438 -90 -402 -93 -360C-97 -318 -100 -282 -96 -250H-70C-66 -300 -58 -350 -50 -396Z", c[0])}<path d="M-95 -252C-98 -230 -92 -218 -82 -218C-72 -220 -70 -234 -71 -252Z" fill={skin} /><path d="M-97 -258H-69V-248H-97Z" fill={k ? c[2] : "#fff"} /></>)}
        {cloth("M-56 -446C-30 -458 30 -458 56 -446C70 -400 60 -330 " + (k ? "74 " : "62 ") + hem + "Q0 " + (hem + 16) + " " + (k ? "-74 " : "-62 ") + hem + "C-60 -330 -70 -400 -56 -446Z", c[0])}
        {k ? <>{cloth("M-50 -449C-26 -459 26 -459 50 -449C54 -410 60 -350 59 -286Q0 -272 -59 -286C-60 -350 -54 -410 -50 -449Z", c[1])}<path d={"M-72 " + (hem + 2) + "Q0 " + (hem + 17) + " 72 " + (hem + 2)} stroke={c[2]} fill="none" strokeWidth={6} /></> : line("M0 -440V" + (hem + 10), 3)}
        <path d="M-17 -486H17V-448Q0 -438 -17 -448Z" fill={skin} /><path d="M-24 -462Q0 -448 24 -462L27 -446Q0 -430 -27 -446Z" fill={k ? c[1] : "#fff"} />
        {both(<circle cx={-36} cy={-512} r={8} fill={skin} />)}
        <path d="M-35 -508C-40 -548 -20 -564 0 -564C20 -564 40 -548 35 -508C33 -484 20 -474 0 -474C-20 -474 -33 -484 -35 -508Z" fill={hair} />{line("M-24 -540C-10 -552 10 -552 24 -540M-28 -522C-10 -536 10 -536 28 -522", 3, "#7A5A54", 0.6)}
      </g>
    );
  }
  const saree = kind === "saree", skirt = saree ? "M-46 -340C-68 -250 -64 -90 -80 -4Q0 16 82 -4C68 -90 66 -250 46 -340Z" : "M-44 -340C-66 -250 -104 -110 -122 -10Q0 26 122 -10C104 -110 66 -250 44 -340Z";
  return (
    <g>
      <ellipse rx={saree ? 88 : 126} ry={12} fill="#000" opacity={0.3} />
      {both(<><path d="M-46 -438C-74 -424 -78 -384 -80 -340C-84 -300 -86 -270 -80 -238C-75 -224 -62 -226 -62 -242C-60 -290 -52 -340 -44 -390Z" fill={skin} />{cloth("M-48 -440C-74 -428 -78 -400 -80 -368L-52 -360C-50 -384 -46 -404 -42 -420Z", c[1])}{line("M-83 -276L-63 -272M-83 -266L-63 -262M-82 -256L-62 -252", 5, c[2], 1)}</>)}
      {cloth(skirt, c[0])}
      {line(saree ? "M-20 -330C-30 -200 -26 -100 -34 0M22 -330C30 -200 30 -100 36 0" : "M-26 -330C-40 -220 -62 -110 -72 4M0 -330V14M26 -330C40 -220 62 -110 72 4")}
      <path d={saree ? "M-77 -20Q0 0 79 -20" : "M-117 -30Q0 6 117 -30"} fill="none" stroke={c[2]} strokeWidth={12} /><path d={saree ? "M-74 -42Q0 -22 76 -42" : "M-112 -56Q0 -20 112 -56"} stroke={c[2]} {...dots(7, 15)} />
      <path d="M-46 -350C-54 -390 -56 -420 -48 -440C-30 -452 30 -452 48 -440C56 -420 54 -390 46 -350Z" fill={skin} />{cloth("M-46 -350C-54 -390 -56 -420 -48 -442L-30 -447Q0 -376 30 -447L48 -442C56 -420 54 -390 46 -350Q0 -338 -46 -350Z", c[1])}
      <path d="M-13 -486H13L18 -444Q0 -432 -18 -444Z" fill={skin} />
      <path d="M-35 -506C-40 -548 -20 -562 0 -562C20 -562 40 -548 35 -506C33 -482 16 -470 0 -470C-16 -470 -33 -482 -35 -506Z" fill={hair} />
      {saree ? <><circle cy={-488} r={25} fill="#30201F" />{line("M-14 -494C-6 -506 10 -504 14 -492", 3, "#7A5A54", 0.8)}<path d="M-25 -484A25 25 0 0 0 25 -484" stroke="#FFFBF0" {...dots(12, 13)} />
        {cloth("M-52 -444C-34 -453 -16 -453 -4 -448C14 -400 40 -356 52 -330L48 -286C14 -300 -8 -316 -22 -330C-24 -250 -22 -170 -24 -104L-82 -110C-78 -220 -66 -340 -52 -444Z", c[0])}<path d="M-80 -118L-24 -112" stroke={c[2]} strokeWidth={15} /><path d="M-4 -446C14 -400 40 -356 51 -330M50 -288C14 -300 -8 -316 -22 -330C-24 -250 -22 -170 -24 -112" stroke={c[2]} strokeWidth={6} fill="none" /></>
        : <><path d="M-13 -486C-20 -440 -14 -360 -7 -322Q0 -308 7 -322C14 -360 20 -440 13 -486Z" fill={hair} /><path d="M0 -476V-326" stroke="#FFFBF0" {...dots(9, 18)} />
        {cloth("M50 -442C36 -400 -10 -350 -52 -318C-72 -250 -84 -170 -90 -110L-54 -104C-48 -180 -36 -240 -20 -288C24 -330 62 -380 60 -426Z", c[1])}<path d="M50 -442C36 -400 -10 -350 -52 -318C-72 -250 -84 -170 -90 -110" stroke={c[2]} strokeWidth={5} fill="none" /></>}
    </g>
  );
});

/** One firework: a rising spark, then three paths, however many sparks. */
function Burst({ t, x, y, r, c, n = 46 }: { t: number; x: number; y: number; r: number; c: string; n?: number }) {
  if (t <= -700 || t >= 2800) return null;
  if (t < 0) { const u = (t + 700) / 700; return <path d={"M" + x + " " + f1(y + 380 * Math.pow(1 - u, 1.6)) + "v" + f1(60 * (1 - u) + 10)} stroke={c} strokeWidth={5} strokeLinecap="round" opacity={u} />; }
  const u = t / 2800, e = E.outQuart(Math.min(1, u * 1.15)), fall = u * u * 80;
  let a = "", b = "";
  for (let i = 0; i < n; i++) {
    const q = ((i + rnd(i, 2, 51) * 0.7) / n) * Math.PI * 2, k = (i % 2 ? 0.86 : 0.48) + rnd(i, 1, 51) * 0.18, cx = Math.cos(q) * r * k * e, cy = Math.sin(q) * r * k * e, l = 0.06 + 0.6 * u;
    a += "M" + f1(x + cx * l) + " " + f1(y + cy * l + fall * 0.4) + "L" + f1(x + cx) + " " + f1(y + cy + fall);
    b += "M" + f1(x + cx) + " " + f1(y + cy + fall) + "h0.1";
  }
  return <g strokeLinecap="round" fill="none" opacity={Math.min(1, (1 - u) * 2)}><circle cx={x} cy={y} r={r * 1.5} fill="url(#sc-halo)" opacity={(1 - u) * 0.45} /><path d={a} stroke={c} strokeWidth={3.4} strokeOpacity={0.75} /><path d={b} stroke={c} strokeWidth={9} /><path d={b} stroke="#FFFDF2" strokeWidth={4.4} /></g>;
}

/** The words' place: the sky between the bulbs and the moon in 9:16, the left half above the roofs in 16:9. */
const Words = ({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...(v ? { left: 60, right: 60, top: 200, height: H - 1090 - 190 } : { left: 70, width: 850, top: 172, height: 490 }) }}>{children}</div>
);

/** What sagaiChandni draws; its fields, colours and sample text are in ../sagai-chandni.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical }) => <Place T={T} total={total} theme={theme} W={W} H={H} v={vertical} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical", p = paintOf(theme);
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    /** The script's letters are narrow: about 0.42 of the size each. */
    const script = (names: string[], max: number, width: number) => Math.min(max, Math.floor(width / (Math.max(5, ...names.map((n) => String(n ?? "").length)) * 0.43)));
    const say = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: size, lineHeight: 1.35, ...extra });
    const Script = ({ t, start, size, color, children }: { t: number; start: number; size: number; color?: string; children: React.ReactNode }) => (
      <Headline t={t} theme={theme} v start={start} size={size} font={theme.fontScript} color={color} lineHeight={1.34} style={{ padding: "0 0.22em", whiteSpace: "nowrap" }}>{children}</Headline>
    );
    // a short name stays near the size of a long one
    const size = script([data.brideName, data.groomName], S(196, 152), S(900, 760)), sizeOf = (n: string) => Math.min(script([n], S(196, 152), S(900, 760)), size * 1.45);
    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: 7900,
        out: { kind: "fade", dur: 700 },
        render: ({ t, W, H }) => (
          <>
            <Words v={v} H={H} gap={S(22, 18)}>
              <Kicker t={t} theme={theme} v={v} start={4900} size={S(38, 34)} spacing="0.12em" color={theme.ink}>{data.hostLine}</Kicker>
              <Script t={t} start={5100} size={script([data.title], S(212, 196), S(900, 800))} color={theme.accent}>{data.title}</Script>
              <DiamondRule t={t} start={5800} width={S(360, 380)} color={theme.line} />
            </Words>
            <RingBox t={t} W={W} H={H} v={v} p={p} />
          </>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: 7400,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => (
          <>
            <div style={{ position: "absolute", inset: 0, opacity: tw(t, 0, 1500, E.outCubic), background: v ? "linear-gradient(180deg,transparent " + (H - 760) + "px," + p.dim + (p.day ? "66 " : "aa ") + (H - 520) + "px," + p.dim + (p.day ? "88)" : "dd)") : "linear-gradient(90deg,transparent 38%," + p.dim + "88 60%)" }} />
            <Hands t={t} x={S(566, 1478)} y={S(H - 800, 500)} k={S(0.98, 0.92)} p={p} />
            <Words v={v} H={H} gap={S(2, 4)}>
              <Script t={t} start={500} size={sizeOf(data.brideName)}>{data.brideName}</Script>
              <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.accent, fontFamily: theme.fontDisplay, fontStyle: "italic", fontSize: S(62, 60), lineHeight: 1, ...fade(t, { start: 1000, dur: 900 }) }}>
                <span style={{ width: 100, height: 2, background: "currentColor", opacity: 0.7 }} />
                &amp;
                <span style={{ width: 100, height: 2, background: "currentColor", opacity: 0.7 }} />
              </div>
              <Script t={t} start={1200} size={sizeOf(data.groomName)}>{data.groomName}</Script>
              <div style={say(S(46, 42), { marginTop: S(16, 6), ...rise(t, { start: 2000, dur: 900, dist: 18 }) })}>{data.inviteLine}</div>
            </Words>
          </>
        ),
      },
      ...(data.photo?.src
        ? [
            {
              id: "photo",
              label: "Your photo",
              duration: 5600,
              in: { kind: "fade" as const, dur: 900 },
              out: { kind: "fade" as const, dur: 800 },
              render: ({ t, d, W, H }) => {
                const w = S(700, 560), h = S(920, 736), top = S(Math.max(330, (H - h) / 2 - 90), 236), x = S(W / 2, 495), come = tw(t, 0, 1700, E.outCubic);
                const sway = Math.sin(t / 620) * 3.2 * Math.exp(-t / 1900) + Math.sin(t / 1500) * 0.5, m = w / 2;
                return (
                  <div style={{ position: "absolute", left: x - m, top, width: w, height: h, transformOrigin: "50% " + (90 - top) + "px", transform: "translate3d(0," + f1((1 - come) * -260) + "px,0) rotate(" + sway.toFixed(3) + "deg)" }}>
                    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <path d={"M" + (m - 14) + " " + (80 - top) + "L" + (m - 11) + " -60H" + (m + 11) + "L" + (m + 14) + " " + (80 - top) + "Z"} fill="url(#sc-cloth)" />
                      <ellipse cx={m} cy={h / 2 + 14} rx={m + 40} ry={h / 2 + 40} fill={p.dim} opacity={p.day ? 0 : 0.35} />
                      <ellipse cx={m} cy={h / 2} rx={m + 26} ry={h / 2 + 26} fill="url(#sc-gold)" />
                      <ellipse cx={m} cy={h / 2} rx={m + 17} ry={h / 2 + 17} stroke={p.metal[0]} {...dots(9, 17)} />
                      <ellipse cx={m} cy={h / 2} rx={m + 4} ry={h / 2 + 4} fill={p.metal[3]} />
                    </svg>
                    <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ position: "absolute", inset: 0, borderRadius: "50%" }} />
                    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <g transform={"translate(" + m + " -44) scale(1.15)"}>
                        <path d="M-6 6C-30 60 -56 84 -84 108L-62 116L-54 138C-24 106 0 60 8 10Z M6 6C30 60 56 84 84 108L62 116L54 138C24 106 0 60 -8 10Z" fill={p.cloth[1]} />
                        <path d="M0 0C-34 -52 -104 -62 -118 -24C-126 14 -56 36 0 6C56 36 126 14 118 -24C104 -62 34 -52 0 0Z" fill="url(#sc-cloth)" />
                        <path d="M-8 0C-40 -26 -84 -36 -100 -18M8 0C40 -26 84 -36 100 -18" stroke={p.cloth[2]} strokeOpacity={0.7} strokeWidth={4} fill="none" strokeLinecap="round" />
                        <rect x={-17} y={-17} width={34} height={38} rx={12} fill={p.cloth[0]} />
                      </g>
                      {[[0.5, 1, 40, 0], [0.39, 1.004, 30, 50], [0.61, 1.004, 30, 120]].map(([a, b, r, q], i) => <Rose key={i} x={w * a} y={h * b + 8} r={r} p={p} a={q} />)}
                    </svg>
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
              duration: 4900,
              in: { kind: "fade" as const, dur: 800 },
              out: { kind: "fade" as const, dur: 700 },
              // each family's name, and its tray is set down on the bench
              render: ({ t, W, H }) => (
                <>
                <svg {...full(W, H)}>
                  {[data.brideParents, data.groomParents].map((par, i) => { const g = geo(H, v), q = tw(t, 700 + i * 700, 1000, E.outCubic); return par ? <g key={i} opacity={clamp(q * 2)} transform={"translate(" + f1(g.cx + (i ? 98 : -98) * g.k) + " " + f1(g.foot - 162 * g.k - (1 - q) * 70) + ") scale(" + g.k * 0.86 + ")"}><Tray p={p} sweets={!!i} /></g> : null; })}
                </svg>
                <Words v={v} H={H} gap={S(16, 14)}>
                  {[
                    [data.brideName, data.brideParents],
                    [data.groomName, data.groomParents],
                  ].map(([n, par], i) => (
                    <React.Fragment key={i}>
                      {i ? <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} /> : null}
                      <div>
                        <Script t={t} start={200 + i * 700} size={script([n], S(132, 112), S(880, 800))} color={theme.accent}>{n}</Script>
                        {par ? <div style={say(S(46, 44), rise(t, { start: 600 + i * 700, dur: 900, dist: 16 }))}>{par}</div> : null}
                      </div>
                    </React.Fragment>
                  ))}
                </Words>
                </>
              ),
            } as Scene,
          ]
        : []),
      {
        id: "date",
        label: "Date",
        duration: 6200,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        // A ring the size of the moon comes up into the sky; the date is inside it.
        render: ({ t, W, H }) => {
          const R = S(336, 280), up = tw(t, 100, 2000, E.outCubic), x = S(W / 2, 495), y = S(Math.max(566, (H - 1080) / 2 + 130), 474), dt = dateParts(data.weddingDate), time = prettyTime(data.weddingTime);
          const my = dt.month + " " + dt.year, flash = 0.5 + 0.5 * Math.sin(t / 420), q = t / 1500;
          const ink = { ...theme, ink: p.ringInk, soft: p.ringSoft };
          return (
            <div style={{ position: "absolute", left: x - R, top: y - R, width: R * 2, height: R * 2, opacity: clamp(up * 2), transform: "translate3d(0," + f1((1 - up) * 520 + Math.sin(t / 1300) * 5) + "px,0) rotate(" + ((1 - up) * -26).toFixed(2) + "deg)" }}>
              <svg width={R * 2} height={R * 2} viewBox="-100 -100 200 200" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <defs>
                  <radialGradient id="sc-glass"><stop offset="0" stopColor={p.glass} stopOpacity={0.94} /><stop offset="0.75" stopColor={p.glass} stopOpacity={0.8} /><stop offset="1" stopColor={p.glass} stopOpacity={0.55} /></radialGradient>
                </defs>
                <circle r={175} fill="url(#sc-halo)" opacity={0.75} />
                <circle r={90} fill="url(#sc-glass)" />
                <GoldRing p={p} band={12} />
                {/* light running round the gold */}
                <path d={"M" + f1(Math.cos(q) * 94) + " " + f1(Math.sin(q) * 94) + "A94 94 0 0 1 " + f1(Math.cos(q + 0.42) * 94) + " " + f1(Math.sin(q + 0.42) * 94)} stroke="#fff" strokeOpacity={0.75} strokeWidth={5} strokeLinecap="round" fill="none" />
                <circle cy={-115} r={52} fill="url(#sc-halo)" opacity={0.5 + flash * 0.5} />
                <Glint x={13} y={-126} s={0.16 + flash * 0.3} o={up} />
                <Glint x={-15} y={-110} s={0.08 + (1 - flash) * 0.14} o={up} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                <Kicker t={t} theme={ink} v={v} start={1200} size={S(38, 34)} spacing="0.22em">{dt.weekday}</Kicker>
                <Headline t={t} theme={ink} v start={1350} size={S(214, 176)} color={p.ringInk} lineHeight={1.12}>{dt.day}</Headline>
                <Headline t={t} theme={ink} v start={1700} size={Math.min(S(54, 48), nameSize([my], 58, S(470, 390)))} spacing="0.08em" lineHeight={1.3} style={{ textTransform: "uppercase" }}>{my}</Headline>
                {time ? <div style={say(S(48, 45), { color: p.ringSoft, letterSpacing: "0.1em", marginTop: 14, ...rise(t, { start: 2200, dur: 900, dist: 16 }) })}>{time}</div> : null}
              </div>
            </div>
          );
        },
      },
      {
        id: "venue",
        label: "Venue",
        duration: 5200,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        // the guests have come up to the terrace
        render: ({ t, W, H }) => {
          const g = geo(H, v), who = [["lehenga", -432, 1.06, -1, 0, [p.cloth[1], p.gown[0], p.metal[0]]], ["kurta", -300, 1.02, -1, 350, [p.gown[1], p.velvet[1], p.metal[1]]], ["saree", 306, 1, 1, 700, [p.leaf[0], p.rose[2], p.metal[0]]], ["suit", 440, 1.05, 1, 200, p.suit]] as const;
          const name = String(data.venueName ?? ""), long = name.length > 26 || String(data.venueAddress ?? "").length > 60;
          const word = name.split(/\s+/).sort((a, b) => b.length - a.length)[0];
          return (
            <>
            <svg {...full(W, H)}>
              {who.map(([kind, x, s, d, at, c], i) => { const q = tw(t, 200 + at, 1900, E.outCubic); return <g key={kind} opacity={clamp(q * 2.5)} transform={"translate(" + f1(g.cx + (x + d * (1 - q) * 260) * g.k) + " " + f1(g.foot + 46 * g.k - Math.abs(Math.sin(q * 9.42)) * 7 * (1 - q)) + ") scale(" + (s * g.k).toFixed(3) + ")"}><Guest kind={kind} c={c as [string, string, string]} skin={i % 2 ? SKIN.his[1] : SKIN.her[1]} /></g>; })}
            </svg>
            <Words v={v} H={H}>
              <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="Join us at" name={name} address={data.venueAddress} nameSize={nameSize([word], long ? S(78, 60) : S(118, 104), S(900, 790))} maxWidth={S(940, 830)} />
            </Words>
            </>
          );
        },
      },
      {
        id: "close",
        label: "Closing",
        duration: 6400,
        in: { kind: "fade", dur: 900 },
        render: ({ t, W, H }) => {
          const g = geo(H, v), a = S(H - 850, 470);
          const fx = ["#FFD27A", "#FF9FB0", "#FFF3CF", "#A9CBFF"];
          const sky = [[190, 1110, 0, 190, 700, 0], [880, 1720, -60, 200, 1500, 1], [330, 1300, -150, 130, 2400, 2], [850, 1790, -20, 170, 3100, 3], [170, 1080, -90, 170, 3800, 1], [890, 1680, -80, 190, 4500, 0], [200, 1150, -20, 190, 5300, 0], [840, 1600, -130, 170, 5800, 1]];
          return (
            <>
              <svg {...full(W, H)}>
                {p.day
                  ? Array.from({ length: 13 }, (_, i) => { // by day: balloons let go over the roofs
                      const k = clamp((t - i * 160) / 9500), s = 0.7 + rnd(i, 3, 61) * 0.6, side = i % 2 ? 1 : 0;
                      return k ? <g key={i} transform={"translate(" + f1(S(side ? 740 + rnd(i, 1, 61) * 300 : 40 + rnd(i, 1, 61) * 300, 1000 + rnd(i, 1, 61) * 860) + Math.sin(t / 1200 + i) * 14) + " " + f1(g.rail + 60 - E.outQuad(k) * S(560, 420) * (0.35 + ((i * 5) % 13) / 13)) + ") scale(" + s.toFixed(2) + ")"} opacity={clamp(k * 12)}><path d="M0 44Q10 90 -4 150" stroke={p.metal[2]} strokeWidth={2.5} fill="none" /><path d="M0 46C-40 30 -46 -46 0 -50C46 -46 40 30 0 46L8 54H-8Z" fill={[p.rose[1], p.metal[1], p.rose[2]][i % 3]} /><path d="M-22 -12C-22 -28 -14 -36 -6 -38" stroke="#fff" strokeWidth={6} strokeOpacity={0.7} strokeLinecap="round" fill="none" /></g> : null;
                    })
                  : sky.map(([x, hx, y, r, s, c], i) => <Burst key={i} t={t - s} x={S(x, hx)} y={a + y} r={r * S(1, 0.9)} c={fx[c]} />)}
                <g transform={"translate(" + g.cx + " " + f1(g.foot + (1 - tw(t, 0, 1300, E.outCubic)) * 24) + ") scale(" + (g.k * 1.06).toFixed(3) + ")"}><Couple p={p} /></g>
              </svg>
              <Words v={v} H={H} gap={S(24, 20)}>
                <Headline t={t} theme={theme} v={v} start={400} size={data.closingLine?.length > 40 ? S(66, 60) : S(78, 70)} lineHeight={1.3} style={{ textWrap: "balance" }}>{data.closingLine}</Headline>
                <DiamondRule t={t} start={1100} width={S(340, 360)} color={theme.line} />
                <Script t={t} start={1300} size={script([data.brideName + " & " + data.groomName], S(116, 108), S(880, 800))} color={theme.accent}>{data.brideName} &amp; {data.groomName}</Script>
                {data.rsvp ? <div style={say(S(44, 40), fade(t, { start: 2100, dur: 1000 }))}>{data.rsvp}</div> : null}
              </Words>
            </>
          );
        },
      },
    ];
    return scenes;
  },
};
