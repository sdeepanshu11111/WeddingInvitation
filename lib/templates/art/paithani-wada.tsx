import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Paithani Wada (2026-12-24): a Marathi wedding in the courtyard of an old Peshwa-style wada, the illustrated successor of
   Shubh Mangal (its words and field keys are the same). We stand under the saffron canopy, between two teak columns, and look
   into the chowk: wooden galleries, whitewash over ochre and brick, a tulsi vrindavan, hills with a fort wall behind the roof.
   Morning light slides down the walls, the samai lamps are lit and the rangoli is drawn the way it really is: dots first, then
   the lines. The names scene is the antarpat: a Paithani cloth held between bride and groom, akshata begins to rain, the
   cloth comes down and they see each other (drawn without faces). The date is woven row by row on a loom, the photo is behind
   a teak window's shutters, the great door opens for the venue, and at dusk sanai and choughada play while the galleries
   throw akshata.
   The peacocks and lotuses are drawn on a grid because Paithani motifs are: the weave makes every curve a small staircase. */

const DEVA = "var(--f-devanagari)";
const TITLE = "var(--f-yatra), var(--f-devanagari)";
const GOLD = "#F1C04C", GOLD_LIT = "#FFE9A6", GOLD_DARK = "#A8701C", SKIN = "#B06F45", SKIN2 = "#C08050", HAIR = "#21110F", CREAM = "#FFF6E2";

type Three = [string, string, string]; // lit, middle, dark
type Paint = {
  sky: string[]; eve: string[]; hill: string; hill2: string; wall: string; wallS: string; ochre: string; brick: string; teak: Three; tile: Three; floor: [string, string]; joint: string;
  shade: string; night: number; silk: Three; edge: string; saree: Three; blouse: string; canopy: Three; curtain: Three; inside: string; sun: string;
};
const BASE = {
  wall: "#FFF5E2", wallS: "#E2CDAA", ochre: "#CC7A1E", brick: "#9E3C22", teak: ["#A8653A", "#6F381B", "#38190D"] as Three, tile: ["#E08A50", "#BC5930", "#7C3020"] as Three,
  floor: ["#DDB48A", "#8A5F50"] as [string, string], joint: "#6A3F38", canopy: ["#FFB53C", "#F0820F", "#B4480A"] as Three, inside: "#4A2A20", sun: "#FFE2A0", night: 0.44,
};
const PAINT: Record<string, Paint> = {
  morpankh: { ...BASE, sky: ["#06302A", "#0C473B", "#1F6B56", "#D9B680", "#FFE0A6"], eve: ["#06191F", "#0A2D33", "#2C3355", "#8A4568", "#F09A60"], hill: "#7E5A7C", hill2: "#553A66", shade: "#1C1546", silk: ["#8B3296", "#5F1C70", "#350E42"], edge: "#0F7F60", saree: ["#FFDB5E", "#F3B21E", "#B87410"], blouse: "#7C1C6C", curtain: ["#0D5544", "#083D31", "#04241D"] },
  vangi: { ...BASE, sky: ["#1F0730", "#360F4A", "#5C2166", "#C06A78", "#FFCB94"], eve: ["#12051F", "#250B3A", "#4A1B58", "#A2476A", "#F2945C"], hill: "#84467C", hill2: "#5A2A64", shade: "#240C40", silk: ["#1B9A78", "#0C6A54", "#053D31"], edge: "#C81E63", saree: ["#4DB26A", "#1D8246", "#0B4F2A"], blouse: "#B5174F", canopy: ["#FF7FA0", "#E03A6C", "#98174A"], curtain: ["#4B1660", "#340D46", "#1E062B"] },
  rani: { ...BASE, sky: ["#6E0A41", "#950F55", "#C22A69", "#F58A63", "#FFE08A"], eve: ["#43083A", "#6B0F4C", "#9C2059", "#E0604F", "#FFC062"], hill: "#B8437A", hill2: "#8A2A66", shade: "#4C0D48", silk: ["#2E6FC0", "#1A4A94", "#0C2A5C"], edge: "#E8A417", saree: ["#5CBE5E", "#248C44", "#0E5A2E"], blouse: "#8A1C74", canopy: ["#FFE070", "#FFC020", "#D2860C"], curtain: ["#A01158", "#7E0B47", "#560630"] },
  halad: { ...BASE, sky: ["#FFF4CF", "#FFF0C4", "#FFEBB6", "#FFDF9C", "#FFCF7E"], eve: ["#FFE9BE", "#FFE0AE", "#FFD29C", "#FFBB86", "#FF9F6C"], hill: "#D9A878", hill2: "#BC8468", shade: "#8A5A78", night: 0.26, silk: ["#8B3296", "#5F1C70", "#350E42"], edge: "#0F7F60", saree: ["#4DB26A", "#1D8246", "#0B4F2A"], blouse: "#B5174F", curtain: ["#FFF6DC", "#FBEBC4", "#EED59C"], sun: "#FFF6CC" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.morpankh;

/** Scene lengths and the cross-fade between them: the backdrop counts back from the end with these. */
const LEN = { title: 5600, names: 7000, photo: 5000, families: 4600, date: 6200, venue: 4700, reception: 4300, close: 6600 }, OUT = 700;

const stops = (...list: [number, string, number?][]) => list.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a} />);
const box = (x: number, y: number, w: number, h: number) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z";
const dot = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(-2 * r) + " 0Z";
const times = <T,>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const all = (n: number, f: (i: number) => string) => times(n, f).join("");

/* ------------------------------------------------------------------ *
 * The weave: motifs on a grid. b body, g gold, r red, t tail, w white
 * ------------------------------------------------------------------ */
const MOR = ".............r.r.r|..............g.g..r|...............g.g|................b|..............bbbbb|..............bbwbggg|..............bbbbgg|.............bbbb|.............bbb|.............bbb|............bbbbb|............bbbbb|.............bbbb|.............ggggg|.............bbbbb|..........bbbbbbbb|........bbbbbbbbbb|.......bbrrrbbbbbb|......brrgggrbbbb|......rgggggrrbbb|......rgggggrbbbb|.....grrggrrbbbb|....gttrrrbbbbb|....gtttbbbbb..g|...gttttg...g..g|...grrttg...g..g|..gtrgrg....g..g|..gtrgrg....g..g|..gtrrtg....g..g|..ttttg.....g..g|.gttttg.....g..g|.gttttg.....gg.ggg|.gttrrg|.gtrggr|.gttrrt|.gtttttg|.gtttttg|.gtttttg|.gtttrrr|..gttrgrg|..gttrgrg|..gttrrrg|..gttttttg|...gtttttg|...gttttttg|...gttttttg".split("|");
const KAMAL = ".........g|........grg|....g...grg...g|....grggrrrggrg|....grrgrrrgrrg|...ggrrgrrrgrrgg|..grrgrgrrrgrgrrg|...grgrrgrgrrgrg|...ggrgggrgggrgg|....ttttttttttt".split("|");
/** One colour of a motif as a single path. */
const weave = (m: string[], ch: string, c: number) => {
  let d = "";
  m.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      if (r[x] !== ch) continue;
      let n = 1;
      while (r[x + n] === ch) n++;
      d += box(x * c, y * c, n * c, c + 0.4);
      x += n;
    }
  });
  return d;
};
const YARN: Record<string, string> = { b: "#1F9BB0", g: GOLD_LIT, r: "#E2324F", t: "#2FA35A", w: "#FFFFFF" };
const Motif = React.memo(function Motif({ kind, x, y, c, flip = false }: { kind: "mor" | "kamal"; x: number; y: number; c: number; flip?: boolean }) {
  const m = kind === "mor" ? MOR : KAMAL, w = kind === "mor" ? 21 : 19;
  return (
    <g transform={"translate(" + (flip ? x + w * c : x) + " " + y + ")" + (flip ? " scale(-1 1)" : "")}>
      {Object.keys(YARN).map((k) => <path key={k} d={weave(m, k, c)} fill={kind === "kamal" && k === "r" ? "#F0587E" : YARN[k]} />)}
    </g>
  );
});
/** The narali border: gold with a row of stepped coconut points. Runs along x; `up` turns the points up. */
const narali = (x: number, y: number, w: number, h: number, up = false) => {
  const n = Math.max(1, Math.round(w / h)), s = w / n, q = h / 4;
  return all(n, (i) => all(4, (j) => { const e = (s * (4 - j)) / 8; return box(x + (i + 0.5) * s - e, up ? y + h - (j + 1) * q : y + j * q, e * 2, q + 0.4); }));
};

/* ------------------------------------------------------------------ *
 * The wada. One range of it is drawn on a "plane": u counts the bays, h is the height; the plane says where that is
 * ------------------------------------------------------------------ */
const EYE = 195, HALF = 340, BAY = 136, TOP = 520;
type Plane = (u: number, h: number) => string;
const BACK: Plane = (u, h) => f1(u * BAY) + " " + f1(-h);
/** The side ranges come towards us: z = 1 at the back wall, smaller nearer. */
const side = (s: number): Plane => (u, h) => { const z = 1 - u * 0.122; return f1((s * HALF) / z) + " " + f1(-EYE + (EYE - h) / z); };
const poly = (pl: Plane, pts: [number, number][]) => "M" + pts.map(([u, h]) => pl(u, h)).join("L") + "Z";
const quad = (pl: Plane, u0: number, u1: number, h0: number, h1: number) => poly(pl, [[u0, h0], [u1, h0], [u1, h1], [u0, h1]]);

/** A teak column: square foot, cypress shaft, flared capital. */
const shaft = (pl: Plane, u: number, y: number, h: number, k = 1) => {
  const half: [number, number][] = [[0.085, 0], [0.085, 0.09], [0.05, 0.1], [0.066, 0.3], [0.05, 0.62], [0.042, 0.8], [0.07, 0.84], [0.05, 0.88], [0.12, 1]];
  return poly(pl, [...half.map(([w, q]): [number, number] => [u - w * k, y + q * h]), ...half.slice().reverse().map(([w, q]): [number, number] => [u + w * k, y + q * h])]);
};
/** The wood over an opening, cut in a cusped arch. */
const spandrel = (pl: Plane, u: number, foot: number, top: number) => poly(pl, [[u, top], [u + 1, top], [u + 1, foot], ...times(25, (i): [number, number] => { const q = 1 - i / 24; return [u + 0.07 + q * 0.86, foot + (top - foot - 9) * Math.pow(Math.sin(Math.PI * q), 0.55) - 7 * Math.abs(Math.sin(q * Math.PI * 7))]; }), [u, foot]]);
/** The banana flower that hangs from a bracket. */
const bud = (pl: Plane, u: number, h: number, s: number) => poly(pl, [[u, h - s * 1.5], [u + 0.034, h - s * 0.7], [u + 0.03, h - s * 0.2], [u, h], [u - 0.03, h - s * 0.2], [u - 0.034, h - s * 0.7]]);

function Range({ pl, from, to, p, id, door = false, dim = 0 }: { pl: Plane; from: number; to: number; p: Paint; id: string; door?: boolean; dim?: number }) {
  const n = to - from, bay = (f: (u: number) => string) => all(n, (i) => f(from + i)), col = (f: (u: number) => string) => all(n + 1, (i) => f(from + i));
  const q = (h0: number, h1: number) => quad(pl, from, to, h0, h1);
  return (
    <g>
      {/* whitewash over ochre and brick, in the shade of the verandah */}
      <path d={q(0, TOP - 90)} fill={p.wallS} />
      <path d={q(96, 150)} fill={p.wall} />
      <path d={q(28, 96)} fill={p.ochre} />
      <path d={q(92, 97) + q(55, 57)} fill={p.wall} fillOpacity={0.7} />
      <path d={q(28, 54)} fill={p.brick} />
      <path d={bay((u) => (door && u === -0.5 ? "" : quad(pl, u + 0.3, u + 0.7, 100, 188)))} fill={p.teak[2]} />
      <path d={bay((u) => (door && u === -0.5 ? "" : quad(pl, u + 0.33, u + 0.49, 104, 184) + quad(pl, u + 0.51, u + 0.67, 104, 184)))} fill={p.teak[1]} />
      <path d={bay((u) => all(5, (i) => (door && u === -0.5 ? "" : quad(pl, u + 0.35, u + 0.65, 112 + i * 15, 115 + i * 15))))} fill={p.teak[0]} fillOpacity={0.75} />
      <path d={q(200, 232)} fill={p.teak[2]} fillOpacity={0.55} />
      {/* the stone plinth */}
      <path d={q(0, 28)} fill={p.floor[0]} />
      <path d={q(22, 29)} fill={p.wall} fillOpacity={0.75} />
      <path d={q(0, 6)} fill={p.joint} fillOpacity={0.5} />
      {/* ground-floor columns and arches */}
      <path d={bay((u) => spandrel(pl, u, 158, 234))} fill={p.teak[1]} />
      <path d={bay((u) => all(2, (i) => dotOn(pl, u + (i ? 0.84 : 0.16), 214, 7)))} fill={GOLD} fillOpacity={0.8} />
      <path d={col((u) => shaft(pl, u, 28, 176))} fill={"url(#" + id + ")"} />
      <path d={col((u) => bud(pl, u - 0.13, 196, 24) + bud(pl, u + 0.13, 196, 24))} fill={p.teak[0]} />
      <path d={col((u) => quad(pl, u - 0.09, u + 0.09, 28, 34) + quad(pl, u - 0.065, u + 0.065, 174, 179))} fill={GOLD} fillOpacity={0.85} />
      {/* the carved beam */}
      <path d={q(232, 264)} fill={p.teak[1]} />
      <path d={q(258, 266)} fill={p.teak[0]} />
      <path d={q(232, 237)} fill={GOLD} fillOpacity={0.75} />
      <path d={bay((u) => all(7, (i) => dotOn(pl, u + (i + 0.5) / 7, 247, 5)))} fill={p.teak[0]} />
      {/* the gallery */}
      <path d={q(266, 416)} fill={p.inside} />
      <path d={q(330, 416)} fill={p.wallS} fillOpacity={0.55} />
      <path d={bay((u) => quad(pl, u + 0.27, u + 0.73, 290, 396))} fill={p.teak[2]} />
      <path d={bay((u) => quad(pl, u + 0.3, u + 0.485, 290, 391) + quad(pl, u + 0.515, u + 0.7, 290, 391))} fill={p.edge} fillOpacity={0.85} />
      <path d={bay((u) => all(5, (i) => quad(pl, u + 0.32, u + 0.68, 338 + i * 10, 341 + i * 10)))} fill={p.wall} fillOpacity={0.35} />
      <path d={bay((u) => spandrel(pl, u, 374, 420))} fill={p.teak[1]} />
      <path d={col((u) => shaft(pl, u, 266, 146, 0.8))} fill={"url(#" + id + ")"} />
      <path d={bay((u) => all(10, (i) => quad(pl, u + 0.07 + i * 0.09, u + 0.11 + i * 0.09, 268, 318)))} fill={p.teak[0]} />
      <path d={q(316, 326) + q(266, 272)} fill={p.teak[1]} />
      <path d={q(323, 327)} fill={p.teak[0]} />
      {/* eave and tiles */}
      <path d={q(416, 432)} fill={p.teak[2]} />
      <path d={bay((u) => all(9, (i) => poly(pl, [[u + i / 9, 420], [u + (i + 1) / 9, 420], [u + (i + 0.5) / 9, 402]])))} fill={p.teak[0]} />
      <path d={q(428, TOP)} fill={"url(#pw-tile)"} />
      <path d={bay((u) => all(4, (r) => all(11, (i) => { const a = u + (i + (r % 2) * 0.5) / 11, h = 430 + r * 23; return poly(pl, [[a + 0.004, h + 20], [a + 0.007, h + 4], [a + 0.045, h - 4], [a + 0.084, h + 4], [a + 0.087, h + 20]]); })))} fill={p.tile[2]} fillOpacity={0.34} />
      <path d={q(TOP - 4, TOP + 7)} fill={p.tile[0]} />
      {dim ? <path d={q(0, TOP + 7)} fill={p.shade} fillOpacity={dim} /> : null}
    </g>
  );
}
const dotOn = (pl: Plane, u: number, h: number, r: number) => poly(pl, times(8, (i): [number, number] => [u + (Math.cos((i * Math.PI) / 4) * r) / BAY, h + Math.sin((i * Math.PI) / 4) * r]));

const Wada = React.memo(function Wada({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id="pw-tile" x1="0" y1="0" x2="0" y2="1">{stops([0, p.tile[0]], [0.5, p.tile[1]], [1, p.tile[2]])}</linearGradient>
        <linearGradient id="pw-tk" x1="0" y1="0" x2="0" y2="1">{stops([0, p.teak[0]], [0.5, p.teak[1]], [1, p.teak[2]])}</linearGradient>
        <linearGradient id="pw-colb" gradientUnits="userSpaceOnUse" x1="-68" y1="0" x2="68" y2="0" spreadMethod="repeat">{stops([0, p.teak[1]], [0.07, p.teak[2]], [0.92, p.teak[0]], [1, p.teak[1]])}</linearGradient>
      </defs>
      <Range pl={BACK} from={-2.5} to={2.5} p={p} id="pw-colb" door />
      <Range pl={side(-1)} from={0} to={3.5} p={p} id="pw-tk" dim={0.3} />
      <Range pl={side(1)} from={0} to={3.5} p={p} id="pw-tk" dim={0.06} />
    </g>
  );
});


/* ------------------------------------------------------------------ *
 * What stands in the courtyard
 * ------------------------------------------------------------------ */

/** Where things stand: cx = the middle, gy = the foot of the back range, k = its scale, floor = y of the couple's feet. */
const place = (H: number, v: boolean) => (v ? { cx: 540, gy: H - 498, k: 1, feet: H - 232, rx: 345, ry: 96, ry0: H - 128 } : { cx: 1395, gy: H - 262, k: 0.92, feet: H - 112, rx: 330, ry: 62, ry0: H - 74 });

/** The sky gap: far hills, and a fort on the ridge with its bastions and a saffron flag. */
const Hills = React.memo(function Hills({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <path d="M-1500 0V-560Q-1100 -640 -820 -590T-420 -600Q-330 -628 -250 -596L-196 -636H-20L30 -592Q150 -560 260 -586T560 -612T1000 -580V0Z" fill={p.hill} />
      <path d={"M-196 -634V-662H-20V-634Z" + all(9, (i) => box(-196 + i * 20.5, -670, 11, 10)) + [-196, -108, -20].map((x) => "M" + (x - 17) + " -622L" + (x - 14) + " -676H" + (x + 14) + "L" + (x + 17) + " -622Z" + all(3, (i) => box(x - 14 + i * 10.5, -683, 7, 8))).join("")} fill={p.hill} />
      <path d="M-108 -682V-712" stroke={p.hill} strokeWidth={3} />
      <path d="M-107 -712Q-90 -718 -74 -708L-84 -702L-72 -694Q-90 -700 -107 -694Z" fill={p.canopy[1]} />
      <path d="M-1500 0V-530Q-1000 -570 -620 -548T-60 -552T420 -566T1000 -540V0Z" fill={p.hill2} />
    </g>
  );
});

const Floor = React.memo(function Floor({ paint: p, W, H, cx, gy, k }: { paint: Paint; W: number; H: number; cx: number; gy: number; k: number }) {
  const eye = gy - EYE * k;
  return (
    <g>
      <defs><linearGradient id="pw-floor" x1="0" y1="0" x2="0" y2="1">{stops([0, p.floor[1]], [0.16, p.floor[0]], [1, p.floor[1]])}</linearGradient></defs>
      <rect y={gy - 1} width={W} height={H - gy + 1} fill="url(#pw-floor)" />
      <path d={all(23, (i) => { const x = (i - 11) * 92 * k, q = (H - eye) / (gy - eye); return "M" + f1(cx + x) + " " + f1(gy) + "L" + f1(cx + x * q) + " " + H; }) + all(8, (i) => { const y = eye + ((gy - eye) * 1) / (1 - i * 0.094); return y < H ? "M0 " + f1(y) + "H" + W : ""; })} stroke={p.joint} strokeOpacity={0.3} strokeWidth={2.5} fill="none" />
    </g>
  );
});

/** Tulsi vrindavan, the basil's little house: painted masonry with a niche for a lamp. Foot at 0,0; 250 tall. */
const Vrindavan = React.memo(function Vrindavan({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <ellipse cy={3} rx={92} ry={11} fill="#000" opacity={0.25} />
      <path d={box(-78, -26, 156, 26) + box(-62, -48, 124, 24)} fill={p.brick} />
      <path d={box(-78, -26, 156, 6) + box(-62, -48, 124, 5)} fill={p.wall} />
      <path d="M-46 -48L-40 -138H40L46 -48Z" fill={p.ochre} />
      <path d="M12 -48V-138H40L46 -48Z" fill={p.brick} fillOpacity={0.5} />
      <path d="M-22 -58V-92Q-22 -106 0 -118Q22 -106 22 -92V-58Z" fill={p.wall} />
      <path d="M-15 -58V-90Q-15 -100 0 -109Q15 -100 15 -90V-58Z" fill="#3A1A12" />
      <path d={all(4, (i) => dot(i < 2 ? -33 : 33, -74 - (i % 2) * 34, 4))} fill={p.wall} />
      <path d={box(-52, -152, 104, 15) + all(7, (i) => "M" + (-50 + i * 15) + " -152q7 -20 14 0Z")} fill={p.wall} />
      <path d={box(-52, -141, 104, 4)} fill={p.brick} />
      <path d="M0 -150V-214M0 -168L-26 -204M0 -164L28 -200" stroke="#6B4A26" strokeWidth={5} fill="none" />
      {["#1F6B35", "#35954A", "#6CC065"].map((c, j) => (
        <path key={j} d={all(44, (i) => { const a = rnd(i, 1, 21 + j) * 6.28, r = Math.sqrt(rnd(i, 2, 21 + j)), x = Math.cos(a) * r * 52 - j * 5, y = -205 + Math.sin(a) * r * 40 - j * 6; return "M" + f1(x - 9) + " " + f1(y) + "Q" + f1(x) + " " + f1(y - 9) + " " + f1(x + 9) + " " + f1(y - 2) + "Q" + f1(x) + " " + f1(y + 7) + " " + f1(x - 9) + " " + f1(y) + "Z"; })} fill={c} />
      ))}
      <path d={all(7, (i) => "M" + (-38 + i * 13) + " " + (-238 - (i % 3) * 7) + "l4 -20l4 20Z")} fill="#8E5A9A" />
    </g>
  );
});

/** A samai: the tall brass lamp of Marathi homes, with wicks around its dish. Foot at 0,0; 400 tall. */
const Samai = React.memo(function Samai() {
  return (
    <g>
      <defs><linearGradient id="pw-brass" x1="0" y1="0" x2="1" y2="0">{stops([0, GOLD_DARK], [0.32, GOLD_LIT], [0.58, GOLD], [1, "#7E4C12"])}</linearGradient></defs>
      <ellipse cy={4} rx={76} ry={12} fill="#000" opacity={0.28} />
      <g fill="url(#pw-brass)">
        <path d="M-70 0Q-70 -13 -52 -17Q-22 -26 -14 -52H14Q22 -26 52 -17Q70 -13 70 0Q0 14 -70 0Z" />
        <path d="M-9 -50L-7 -330H7L9 -50Z" />
        {[-62, -118, -176, -236, -292].map((y, i) => <path key={y} d={"M" + -(20 - i * 1.6) + " " + y + "Q0 " + (y - 13) + " " + (20 - i * 1.6) + " " + y + "Q0 " + (y + 13) + " " + -(20 - i * 1.6) + " " + y + "Z"} />)}
        <path d="M-66 -336Q-60 -306 0 -304Q60 -306 66 -336Q0 -322 -66 -336Z" />
        <ellipse cy={-336} rx={66} ry={11} />
        <path d="M-6 -338L-4 -372Q-16 -384 0 -408Q16 -384 4 -372L6 -338Z" />
      </g>
      <ellipse cy={-336} rx={54} ry={7} fill="#7E4C12" />
    </g>
  );
});
const flame = (x: number, y: number, s: number) => "M" + f1(x) + " " + f1(y - 40 * s) + "C" + f1(x + 13 * s) + " " + f1(y - 18 * s) + " " + f1(x + 11 * s) + " " + f1(y) + " " + f1(x) + " " + f1(y) + "C" + f1(x - 11 * s) + " " + f1(y) + " " + f1(x - 13 * s) + " " + f1(y - 18 * s) + " " + f1(x) + " " + f1(y - 40 * s) + "Z";
function Flames({ T, on }: { T: number; on: number }) {
  if (on <= 0) return null;
  const at = [[-58, -336], [-30, -330], [0, -328], [30, -330], [58, -336]];
  const s = (i: number) => clamp(on * 5 - i) * (0.86 + 0.12 * Math.sin(T * 0.011 + i * 2.2));
  return (
    <g>
      <circle cy={-352} r={170} fill="url(#pw-glow)" opacity={on * (0.75 + 0.06 * Math.sin(T * 0.006))} />
      <path d={at.map(([x, y], i) => flame(x, y, s(i))).join("")} fill="#FF9E2C" />
      <path d={at.map(([x, y], i) => flame(x, y - 1, s(i) * 0.58)).join("")} fill="#FFF7D2" />
    </g>
  );
}

/* The dotted rangoli (thipkyanchi rangoli): 1. the dots, 2. lines from dot to dot, 3. a pinch of colour. Unit circle. */
const DOTS: [number, number][] = [[0, 0], ...[1, 2, 3, 4].flatMap((r) => times(r * 8, (i): [number, number] => { const a = (i / (r * 8)) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24]; }))];
const pt = (r: number, a: number) => f1(Math.cos(a - Math.PI / 2) * r * 100) + " " + f1(Math.sin(a - Math.PI / 2) * r * 100);
const E8 = Math.PI / 4;
const petal = (i: number, r0: number, r1: number, w: number, o = 0) => { const a = (i + o) * E8; return "M" + pt(r0, a) + "Q" + pt((r0 + r1) / 2, a - w) + " " + pt(r1, a) + "Q" + pt((r0 + r1) / 2, a + w) + " " + pt(r0, a) + "Z"; };
const RANGOLI = [
  { d: all(8, (i) => petal(i, 0, 0.48, 0.5)), c: "#E8307E" },
  { d: all(8, (i) => petal(i, 0.24, 0.74, 0.36, 0.5)), c: "#FFB524" },
  { d: all(8, (i) => petal(i, 0.48, 0.98, 0.3)), c: "#12958A" },
  { d: all(8, (i) => "M" + pt(0.98, i * E8) + "Q" + pt(0.84, (i + 0.25) * E8) + " " + pt(0.96, (i + 0.5) * E8) + "Q" + pt(0.84, (i + 0.75) * E8) + " " + pt(0.98, (i + 1) * E8)), c: "" },
];
const Rangoli = React.memo(function Rangoli({ step }: { step: number }) { // step 0..100: 0-38 dots, 38-80 lines, 80-100 colour
  const n = Math.round(clamp(step / 38) * DOTS.length), line = (i: number) => clamp((step - 38 - i * 9) / 15), tint = clamp((step - 80) / 20);
  return (
    <g>
      {tint ? RANGOLI.map((q, i) => (q.c ? <path key={i} d={q.d} fill={q.c} opacity={tint * 0.92} /> : null)) : null}
      {RANGOLI.map((q, i) => (line(i) ? <path key={i} d={q.d} fill="none" stroke="#FFFDF6" strokeWidth={1.7} strokeLinecap="round" pathLength={8} strokeDasharray={line(i) >= 1 ? undefined : "1 1"} strokeDashoffset={1 - line(i)} /> : null))}
      <path d={DOTS.slice(0, n).map(([x, y]) => dot(x * 100, y * 100, 1.9)).join("")} fill="#FFFDF6" />
      {tint ? <path d={all(24, (i) => { const a = (i / 24) * Math.PI * 2; return dot(Math.cos(a) * 108, Math.sin(a) * 108, 2.6); })} fill="#FFB524" opacity={tint} /> : null}
    </g>
  );
});

/** The frame we look through: the canopy of pheta cloth above, and carved columns at the edges. */
const Pillar = ({ x, H, p }: { x: number; H: number; p: Paint }) => (
  <g transform={"translate(" + x + " 0)"}>
    <path d={box(-46, 0, 92, H)} fill="url(#pw-near)" />
    <path d={"M-46 " + (H - 190) + "H-58V" + H + "H58V" + (H - 190) + "H46Z M-58 0H58V96L46 118H-46L-58 96Z M-54 250H54V268H-54Z M-54 " + (H - 330) + "H54V" + (H - 314) + "H-54Z"} fill="url(#pw-near)" />
    <path d={box(-54, 250, 108, 4) + box(-54, H - 330, 108, 4) + box(-58, H - 190, 116, 5) + box(-58, H - 40, 116, 5) + box(-58, 92, 116, 4)} fill={GOLD} fillOpacity={0.75} />
    <path d={all(6, (i) => "M" + (-46 + i * 18.4) + " 246q-2 -44 9.2 -96q11.2 52 9.2 96Z")} fill={p.teak[0]} fillOpacity={0.9} />
    <path d={all(6, (i) => "M" + (-42 + i * 18.4) + " 246q0 -34 5.2 -70q5.2 36 5.2 70Z")} fill={p.teak[1]} />
    <path d={"M-22 290V" + (H - 350) + "M0 290V" + (H - 350) + "M22 290V" + (H - 350)} stroke={p.teak[2]} strokeOpacity={0.75} strokeWidth={5} fill="none" />
  </g>
);
const Frame = React.memo(function Frame({ paint: p, W, H, v }: { paint: Paint; W: number; H: number; v: boolean }) {
  const x0 = v ? 0 : 868, n = v ? 3 : 3, s = (W - x0) / n;
  const swag = (i: number, a: number, b: number) => { const x = x0 + i * s; return "M" + f1(x) + " " + a + "Q" + f1(x + s / 2) + " " + (a + b) + " " + f1(x + s) + " " + a; };
  return (
    <g>
      <defs>
        <linearGradient id="pw-near" x1="0" y1="0" x2="1" y2="0">{stops([0, p.teak[2]], [0.3, p.teak[1]], [0.45, p.teak[0]], [0.62, p.teak[1]], [1, p.teak[2]])}</linearGradient>
        <linearGradient id="pw-cloth" x1="0" y1="0" x2="0" y2="1">{stops([0, p.canopy[2]], [0.45, p.canopy[1]], [1, p.canopy[0]])}</linearGradient>
      </defs>
      <path d={"M" + x0 + " -400H" + W + "V34" + all(n, (i) => { const x = W - i * s; return "Q" + f1(x - s / 2) + " 178 " + f1(x - s) + " 34"; }) + "Z"} fill="url(#pw-cloth)" />
      <path d={all(n, (i) => all(4, (j) => swag(i, 4 - j * 12, 100 - j * 22)))} fill="none" stroke={p.canopy[2]} strokeOpacity={0.5} strokeWidth={5} />
      <path d={all(n, (i) => swag(i, 31, 140))} fill="none" stroke={GOLD} strokeWidth={9} />
      <path d={all(n, (i) => swag(i, 14, 134))} fill="none" stroke={GOLD_LIT} strokeOpacity={0.75} strokeWidth={2.5} strokeDasharray="3 10" />
      {v ? null : <Silk p={p} H={H} />}
      {v ? <Pillar x={14} H={H} p={p} /> : null}
      <Pillar x={W - 14} H={H} p={p} />
    </g>
  );
});
/** 16:9 only: a Paithani hung on the left, the quiet ground for the words. */
const Silk = ({ p, H }: { p: Paint; H: number }) => (
  <g>
    <defs>
      <linearGradient id="pw-curtain" x1="0" y1="0" x2="1" y2="1">{stops([0, p.curtain[2]], [0.45, p.curtain[0]], [0.75, p.curtain[1]], [1, p.curtain[2]])}</linearGradient>
      <linearGradient id="pw-drape" x1="0" y1="0" x2="1" y2="0">{stops(...times(13, (i): [number, string, number] => [i / 12, i % 2 ? "#000" : "#fff", i % 2 ? 0.13 : 0.05]))}</linearGradient>
    </defs>
    <path d={box(918, 0, 26, H)} fill="#000" opacity={0.22} />
    <path d={box(0, 0, 924, H)} fill="url(#pw-curtain)" />
    <path d={box(0, 0, 924, H)} fill="url(#pw-drape)" />
    <path d={all(70, (i) => { const x = 60 + (i % 7) * 118 + (Math.floor(i / 7) % 2) * 59, y = 56 + Math.floor(i / 7) * 108; return x < 850 ? "M" + x + " " + (y - 20) + "q14 20 0 40q-14 -20 0 -40ZM" + (x - 20) + " " + y + "q20 14 40 0q-20 -14 -40 0Z" : ""; })} fill={GOLD} opacity={0.17} />
    <path d={box(866, 0, 58, H)} fill={p.edge} />
    <path d={box(858, 0, 8, H) + box(916, 0, 8, H)} fill={GOLD} />
    <g transform="translate(916 0) rotate(90)"><path d={narali(0, 0, H, 34)} fill={GOLD} /></g>
    <path d={all(30, (i) => dot(873, 18 + i * 36, 4))} fill={GOLD_LIT} />
  </g>
);

/* ------------------------------------------------------------------ *
 * The people of the closing: the galleries, and the sanai-choughada
 * ------------------------------------------------------------------ */
const WEAR = ["#E8307E", "#F3B21E", "#1F9BB0", "#7C1C6C", "#FFF1D2", "#1D8246", "#E2561F", "#C42B47"];
/** A guest leaning over the railing, one arm out: 0,0 is the rail under the chest. */
const guest = (i: number) => {
  const c = WEAR[i % 8], c2 = WEAR[(i + 3) % 8], man = i % 2 === 0, s = i % 4 < 2 ? 1 : -1;
  return (
    <g key={i}>
      <path d={"M" + s * 14 + " -26L" + s * 34 + " -30L" + s * 42 + " -50"} stroke={SKIN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-21 2Q-23 -30 -8 -36H8Q23 -30 21 2Z" fill={c} />
      <path d={"M" + s * -8 + " -36Q" + s * 4 + " -14 " + s * 20 + " 2H" + s * 8 + "Q" + s * -10 + " -12 " + s * -17 + " -30Z"} fill={c2} />
      <path d={"M" + s * 12 + " -31L" + s * 27 + " -30"} stroke={c} strokeWidth={11} strokeLinecap="round" />
      {man ? null : <path d="M-14 -46Q-15 -66 0 -66Q15 -66 14 -46Q12 -34 0 -34Q-12 -34 -14 -46Z" fill={HAIR} />}
      <ellipse cy={-46} rx={9.5} ry={12} fill={i % 3 ? SKIN2 : SKIN} />
      {man ? <path d="M-13 -50Q-16 -70 2 -70Q17 -68 13 -50Q0 -58 -13 -50Z M4 -68L14 -80L12 -64Z" fill={c2} /> : <path d="M-10 -50Q-8 -60 0 -60Q8 -60 10 -50Q0 -57 -10 -50Z" fill={HAIR} />}
    </g>
  );
};
const Galleries = React.memo(function Galleries() {
  return <g>{times(10, (i) => <g key={i} transform={"translate(" + f1((Math.floor(i / 2) - 2) * BAY + (i % 2 ? 31 : -31)) + " -324)"}>{guest(i)}</g>)}</g>;
});
/** Seated on a dais: the sanai player, then a drummer with the two kettledrums of a choughada. 0,0 = the dais' front edge. */
function Players({ T, p }: { T: number; p: Paint }) {
  const beat = (o: number) => Math.max(0, Math.sin(T / 130 + o)) * -20, sit = (c: string, x: number, lean: number) => (
    <g transform={"translate(" + x + " -26) rotate(" + f1(lean) + ")"}>
      <path d="M-44 0Q-48 -22 -20 -28H22Q48 -22 44 0Z" fill="#F2E4C8" />
      <path d="M-40 -4Q-10 -22 12 -4" stroke="#CDB48E" strokeWidth={4} fill="none" />
      <path d="M-24 -22Q-28 -78 -12 -86H12Q28 -78 24 -22Z" fill={CREAM} />
      <path d="M8 -86Q24 -80 24 -22H10Q16 -56 2 -84Z" fill="#D9C39C" />
      <path d="M-14 -86Q4 -60 20 -24H8Q-14 -56 -22 -78Z" fill={c} />
      <path d="M-6 -84V-96H8V-84Z" fill={SKIN} />
      <ellipse cx={0} cy={-106} rx={14} ry={16} fill="#CC8C5C" />
      <path d="M-18 -110Q-20 -136 4 -136Q24 -132 18 -108Q0 -120 -18 -110Z M8 -134L22 -150L20 -126Z" fill={c} />
      <path d="M-18 -112Q0 -122 18 -110" stroke={GOLD} strokeWidth={3.5} fill="none" />
    </g>
  );
  return (
    <g>
      <ellipse cy={8} rx={190} ry={13} fill="#000" opacity={0.25} />
      <path d={box(-180, -24, 360, 30)} fill={p.teak[1]} />
      <path d={box(-180, -30, 360, 12)} fill={p.canopy[1]} />
      <path d={box(-180, -20, 360, 5)} fill={GOLD} />
      {sit("#C42B47", -104, Math.sin(T / 480) * 2.5)}
      <g transform={"translate(-104 -26) rotate(" + f1(Math.sin(T / 480) * 2.5) + ")"}>
        <path d="M-10 -98L-62 -54" stroke="#5A2A14" strokeWidth={7} strokeLinecap="round" />
        <path d="M-56 -66L-86 -46Q-80 -34 -68 -28L-50 -56Z" fill={GOLD} />
        <path d="M-20 -72L-46 -56L-34 -76M16 -74L-4 -58L-26 -84" stroke={CREAM} strokeWidth={13} strokeLinejoin="round" fill="none" />
        <circle cx={-36} cy={-77} r={6} fill={SKIN} /><circle cx={-25} cy={-87} r={6} fill={SKIN} />
      </g>
      {sit("#E07A12", 84, 0)}
      {[34, 128].map((x, i) => (
        <g key={x}>
          <path d={"M" + (x - (i ? 30 : 38)) + " -72Q" + (x - 30) + " -26 " + x + " -26Q" + (x + 30) + " -26 " + (x + (i ? 30 : 38)) + " -72Z"} fill={i ? GOLD_DARK : "#8E3A1E"} />
          <path d={"M" + (x - 30) + " -66L" + (x - 14) + " -32L" + x + " -66L" + (x + 14) + " -32L" + (x + 30) + " -66"} stroke={GOLD_LIT} strokeWidth={2.5} fill="none" />
          <ellipse cx={x} cy={-72} rx={i ? 30 : 38} ry={9} fill="#F6E6C6" stroke={p.canopy[1]} strokeWidth={4} />
          <path d={"M" + (i ? 104 : 64) + " -96L" + (i ? 118 : 48) + " " + f1(-104 + beat(i * 3))} stroke={CREAM} strokeWidth={12} strokeLinecap="round" />
          <path d={"M" + (i ? 118 : 48) + " " + f1(-104 + beat(i * 3)) + "L" + (x + (i ? 4 : -8)) + " " + f1(-78 + beat(i * 3) * 1.5)} stroke="#5A2A14" strokeWidth={4.5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** Akshata: rice coloured with kumkum and turmeric. Three paths, however many grains. `from` = where it is thrown from. */
function Akshata({ t, W, y0, y1, n, x0 = 0, seed = 1 }: { t: number; W: number; y0: number; y1: number; n: number; x0?: number; seed?: number }) {
  if (t <= 0) return null;
  const d = ["", "", ""];
  for (let i = 0; i < n; i++) {
    const life = 2300 + rnd(i, 1, seed) * 1500, u = t - rnd(i, 2, seed) * life;
    if (u < 0) continue;
    const q = (u % life) / life, a = i * 2 + u / 260;
    const x = x0 + rnd(i, 3, seed) * W + Math.sin(u / 700 + i) * 16, y = y0 + (y1 - y0) * (q * 0.35 + q * q * 0.65), l = 5 + rnd(i, 4, seed) * 4;
    d[i % 3] += "M" + f1(x) + " " + f1(y) + "l" + f1(Math.cos(a) * l) + " " + f1(Math.sin(a) * l);
  }
  return <g strokeWidth={6.5} strokeLinecap="round" fill="none">{d.map((q, i) => <path key={i} d={q} stroke={["#FFC629", "#E2324F", "#FFF6DF"][i]} />)}</g>;
}

/* ------------------------------------------------------------------ *
 * The place
 * ------------------------------------------------------------------ */
function Place({ T, total, data, theme, W, H, v }: { T: number; total: number; data: Record<string, any>; theme: Theme; W: number; H: number; v: boolean }) {
  const p = paintOf(theme), at = place(H, v), go = clamp(T / Math.max(1, total));
  const closing = total - LEN.close, venue = closing - (data.showReception !== false && data.receptionDate ? LEN.reception - OUT : 0) - LEN.venue + OUT;
  // An evening reception brings the dusk with it; otherwise it comes with the closing.
  const evening = data.showReception !== false && data.receptionDate && String(data.receptionTime ?? "") >= "17" ? closing - LEN.reception + 300 : closing - 500;
  const eve = tw(T, evening, 2200, E.inOutQuad), light = tw(T, 500, 4300, E.inOutQuad), open = tw(T, venue + 200, 1800, E.inOutCubic);
  const horizon = at.gy - 500 * at.k, zoom = (z: number) => "translate(" + at.cx + " " + at.gy + ") scale(" + (at.k * z).toFixed(4) + ")";
  const z = 1 + go * 0.05, near = 1.2 * z;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {[p.sky, p.eve].map((s, j) => <linearGradient key={j} id={"pw-sky" + j} x1="0" y1="0" x2="0" y2="1">{stops([0, s[0]], [0.36, s[1]], [0.68, s[2]], [0.88, s[3]], [1, s[4]])}</linearGradient>)}
        <radialGradient id="pw-sun">{stops([0, p.sun, 0.85], [0.4, p.sun, 0.3], [1, p.sun, 0])}</radialGradient>
        <radialGradient id="pw-glow">{stops([0, "#FFD27A", 0.75], [1, "#FFB347", 0])}</radialGradient>
        <linearGradient id="pw-shade" x1="0" y1="0" x2="0" y2="1">{stops([0, p.shade, 0], [0.14, p.shade, 0.58], [1, p.shade, 0.5])}</linearGradient>
        <linearGradient id="pw-dusk" x1="0" y1="0" x2="0" y2="1">{stops([0, p.shade, 0], [0.24, p.shade, 1], [1, p.shade, 1])}</linearGradient>
        <linearGradient id="pw-path" x1="0" y1="0" x2="0" y2="1">{stops([0, "#FFE29A", 0.75], [1, "#FFE29A", 0])}</linearGradient>
      </defs>
      <rect width={W} height={horizon} fill="url(#pw-sky0)" />
      {eve ? <rect width={W} height={horizon} fill="url(#pw-sky1)" opacity={eve} /> : null}
      <circle cx={at.cx + 190} cy={at.gy - 620 * at.k + (1 - light) * 90} r={v ? 330 : 360} fill="url(#pw-sun)" opacity={0.35 + light * 0.5 - eve * 0.55} />
      <g transform={zoom(1 + go * 0.02)}><Hills paint={p} /></g>
      <Floor paint={p} W={W} H={H} cx={at.cx} gy={at.gy} k={at.k} />
      <g transform={zoom(z)}>
        <Wada paint={p} />
        <Door open={open} p={p} />
      </g>
      {open ? <path d={"M" + f1(at.cx - 46 * at.k) + " " + at.gy + "h" + f1(92 * at.k) + "L" + f1(at.cx + 200) + " " + (at.gy + 290 * at.k) + "h-400Z"} fill="url(#pw-path)" opacity={open * (1 - eve * 0.4)} /> : null}
      <g transform={"translate(" + f1(at.cx - 182 * at.k * near) + " " + f1(at.gy + 44 * at.k) + ") scale(" + (at.k * near).toFixed(4) + ")"}><Vrindavan paint={p} /></g>
      {/* the morning's shade: its edge slides down the walls and away over the floor */}
      {light < 1 ? <g transform={"translate(0 " + f1(horizon - 190 + light * (H - horizon + 420)) + ") rotate(" + (v ? -9 : -5) + " " + W / 2 + " 0)"}><rect x={-300} width={W + 600} height={H * 1.2} fill="url(#pw-shade)" /></g> : null}
      {eve ? <rect y={horizon - 230 * at.k} width={W} height={H - horizon + 230 * at.k} fill="url(#pw-dusk)" opacity={eve * p.night} /> : null}
      {eve ? (
        <g transform={zoom(z)}>
          <path d={LIT} fill="#FFD27E" opacity={eve * 0.85} />
          {times(5, (i) => <circle key={i} cx={(i - 2) * BAY} cy={i % 2 ? -190 : -372} r={118} fill="url(#pw-glow)" opacity={eve * 0.8} />)}
          <g transform={"translate(0 " + f1((1 - tw(T, closing, 1500, E.outCubic)) * 60) + ")"} opacity={tw(T, closing, 900, E.outCubic)}><Galleries /></g>
        </g>
      ) : null}
      {eve ? <g transform={"translate(" + f1(at.cx + 212 * at.k) + " " + f1(at.gy + 84 * at.k) + ") scale(" + at.k + ")"} opacity={tw(T, closing - 200, 1100, E.outCubic)}><Players T={T} p={p} /></g> : null}
      <g transform={"translate(" + at.cx + " " + at.ry0 + ") scale(" + at.rx / 100 + " " + at.ry / 100 + ")"}><Rangoli step={Math.round(clamp((T - 700) / 5200) * 100)} /></g>
      {[-1, 1].map((s) => (
        <g key={s} transform={"translate(" + (at.cx + s * (v ? 398 : 415)) + " " + (v ? H - 250 : H - 96) + ") scale(" + (v ? 0.92 : 0.86) + ")"}>
          <Samai />
          <Flames T={T + s * 300} on={tw(T, s < 0 ? 1500 : 2300, 1300, E.linear)} />
        </g>
      ))}
      {T > closing ? (
        <g transform={"translate(" + (at.cx - 156 * at.k) + " " + (at.feet - 10) + ") scale(" + at.k * 0.66 + ")"} opacity={tw(T, closing + 100, 1000, E.outCubic)}>
          <g transform="translate(-140 0)"><Groom paint={p} wed /></g>
          <g transform="translate(140 0) scale(-1 1)"><Bride paint={p} wed /></g>
        </g>
      ) : null}
      {eve ? <Akshata t={T - closing - 500} W={v ? W : 1040} x0={v ? 0 : 880} y0={at.gy - 390 * at.k} y1={H + 20} n={150} seed={4} /> : null}
      <Frame paint={p} W={W} H={H} v={v} />
    </svg>
  );
}

/** Lamplight in the back range's windows and its open door. */
const LIT = box(-37, -196, 74, 168) + all(5, (i) => { const u = i - 2.5; return quad(BACK, u + 0.3, u + 0.485, 330, 391) + quad(BACK, u + 0.515, u + 0.7, 330, 391) + (i === 2 ? "" : quad(BACK, u + 0.33, u + 0.49, 104, 184) + quad(BACK, u + 0.51, u + 0.67, 104, 184)); });

/** The great door in the middle bay, under a toran of marigolds and mango leaves. */
function Door({ open, p }: { open: number; p: Paint }) {
  const w = 1 - open * 0.8;
  return (
    <g>
      <DoorWall paint={p} />
      {open ? <path d={box(-46, -196, 92, 168)} fill="#FFE7A6" opacity={open} /> : null}
      {[-1, 1].map((s) => (
        <g key={s} transform={"translate(" + s * 46 + " 0) scale(" + (-s * w).toFixed(4) + " 1)"}>
          <path d={box(0, -196, 46, 168)} fill={p.teak[1]} />
          <path d={box(5, -190, 36, 46) + box(5, -138, 36, 46) + box(5, -86, 36, 52)} fill={p.teak[0]} />
          <path d={all(9, (i) => dot(11 + (i % 3) * 12, -177 + Math.floor(i / 3) * 52, 3.4) + dot(11 + (i % 3) * 12, -155 + Math.floor(i / 3) * 52, 3.4))} fill={GOLD} />
        </g>
      ))}
      <Toran />
    </g>
  );
}
const DoorWall = React.memo(function DoorWall({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <path d={box(-58, -206, 116, 178)} fill={p.teak[2]} />
      <path d={box(-46, -196, 92, 168)} fill="#2A120C" />
      <path d={box(-56, -30, 112, 12) + box(-70, -18, 140, 18)} fill={p.floor[0]} />
      <path d={box(-56, -30, 112, 4) + box(-70, -18, 140, 4)} fill={p.wall} />
    </g>
  );
});
const Toran = React.memo(function Toran() {
  const x = (i: number) => -204 + i * 12, y = (i: number) => -226 + 13 * Math.abs(Math.sin((i / 34) * Math.PI * 3));
  return (
    <g>
      {["#1F7A3C", "#4FAE4C"].map((c, j) => <path key={j} d={all(17, (i) => { const a = x(i * 2 + 1), b = y(i * 2 + 1); return "M" + (a - 7 + j * 7) + " " + f1(b + 4) + "Q" + (a - 9 + j * 9) + " " + f1(b + 24) + " " + a + " " + f1(b + 46) + "Q" + (a + 9) + " " + f1(b + 24) + " " + (a + 7) + " " + f1(b + 4) + "Z"; })} fill={c} />)}
      <path d={all(35, (i) => (i % 3 ? dot(x(i), y(i), 8) : ""))} fill="#F0820F" />
      <path d={all(35, (i) => (i % 3 ? "" : dot(x(i), y(i), 8.5)))} fill="#FFC629" />
      <path d={all(35, (i) => dot(x(i) - 1.5, y(i) - 2, 3.4))} fill="#FFE07A" />
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * The antarpat: bride and groom, and the cloth between them. Both are drawn facing right, feet at 0,0; she is mirrored
 * ------------------------------------------------------------------ */
/** The strings of pearls (mundavalya) tied round both foreheads, and a garland in the hands. */
const pearls = (d: string, w = 7) => <path d={d} stroke="#FFFDF4" strokeWidth={w} strokeLinecap="round" strokeDasharray={"0 " + (w + 2)} fill="none" />;
const HAAR = times(26, (i): [number, number] => { const a = (i / 26) * Math.PI * 2; return [Math.sin(a) * 27 * (1 - 0.35 * Math.cos(a)), 92 - Math.cos(a) * 92]; });
const Haar = ({ c }: { c: string }) => (
  <g>
    <path d={HAAR.map(([x, y], i) => (i % 3 ? dot(x, y, 12) : "")).join("")} fill={c} />
    <path d={HAAR.map(([x, y], i) => (i % 3 ? dot(x - 2, y - 3, 6) : "")).join("")} fill="#FFFFFF" fillOpacity={0.4} />
    <path d={HAAR.map(([x, y], i) => (i % 3 ? "" : dot(x, y, 10))).join("")} fill="#FFFDF4" />
    <path d={dot(0, 194, 15) + "M-9 200L-13 236H13L9 200Z"} fill="#E2324F" />
    <path d="M-13 236H13L11 226H-11Z" fill={GOLD} />
  </g>
);

const Groom = React.memo(function Groom({ paint: p, wed = false }: { paint: Paint; wed?: boolean }) {
  const red = "#C5203C", redD = "#86102A";
  return (
    <g>
      <defs>
        <linearGradient id="pw-coat" x1="0" y1="0" x2="1" y2="0">{stops([0, "#C9AC80"], [0.3, "#EAD7B2"], [0.72, "#FFF8E6"], [1, "#F1DFBC"])}</linearGradient>
        <linearGradient id="pw-pheta" x1="0" y1="0" x2="1" y2="0.3">{stops([0, redD], [0.5, red], [1, "#EC4A56"])}</linearGradient>
      </defs>
      <ellipse cx={8} cy={2} rx={112} ry={13} fill="#000" opacity={0.26} />
      {/* juti, dhotar */}
      <path d="M-46 -30H0L6 -15Q30 -13 38 -3L30 3H-46Z M12 -30H56L62 -15Q90 -13 98 -4L88 3H12Z" fill="#7A2A1C" />
      <path d="M-46 -4H34V3H-46Z M12 -4H94L88 3H12Z" fill={GOLD} />
      <path d="M-66 -260C-78 -160 -68 -80 -54 -24Q-24 -14 4 -24L12 -130L10 -24Q38 -12 66 -24C78 -90 78 -170 70 -260Z" fill="#F0DFBE" />
      <path d="M-66 -260C-78 -160 -68 -80 -54 -24Q-40 -18 -28 -18C-46 -90 -44 -180 -34 -260Z M12 -130L4 -24L10 -24Q18 -20 24 -20C18 -60 22 -100 12 -130Z" fill="#C8AB80" />
      <path d="M-20 -210Q-14 -110 -8 -24M40 -210Q50 -110 46 -22M56 -210Q66 -120 60 -22" stroke="#CDB388" strokeWidth={4} fill="none" />
      <path d="M-55 -30Q-24 -20 4 -30L4 -22Q-24 -12 -54 -22Z M10 -30Q38 -18 67 -30L66 -22Q38 -10 10 -22Z" fill={red} />
      {/* the achkan */}
      <path d="M-44 -574Q-4 -594 34 -576Q70 -540 74 -470Q70 -410 72 -372L92 -196Q8 -168 -90 -196L-70 -372Q-84 -440 -78 -508Q-70 -558 -44 -574Z" fill="url(#pw-coat)" />
      <path d="M-70 -372Q0 -350 72 -372M-30 -200Q-20 -290 -26 -358M66 -200Q50 -290 50 -360" stroke="#C4A473" strokeWidth={3.5} fill="none" opacity={0.75} />
      <path d={all(15, (i) => { const x = -56 + (i % 5) * 27 + (Math.floor(i / 5) % 2) * 12, y = -330 + Math.floor(i / 5) * 42; return "M" + x + " " + (y - 9) + "q7 9 0 18q-7 -9 0 -18Z"; })} fill={GOLD} opacity={0.85} />
      <path d="M92 -196Q8 -168 -90 -196L-87 -222Q8 -194 89 -222Z" fill={red} />
      <path d="M92 -196Q8 -168 -90 -196L-89 -203Q8 -175 91 -203Z M89 -220Q8 -192 -87 -220L-86 -228Q8 -200 88 -228Z" fill={GOLD} />
      {/* neck and head: turned a little away, nothing drawn on it */}
      <path d="M-20 -620L-22 -574Q2 -556 28 -576L24 -610Z" fill={SKIN} />
      <path d="M-20 -606Q4 -584 26 -592L27 -580Q2 -570 -21 -590Z" fill="#8F5430" opacity={0.7} />
      <path d="M-28 -584Q4 -562 36 -580L38 -566Q4 -548 -34 -570Z" fill="url(#pw-coat)" stroke={GOLD} strokeWidth={3} />
      <path d="M-34 -662Q-38 -612 -10 -600Q14 -588 32 -596Q46 -602 45 -622Q55 -628 50 -638Q46 -650 46 -668Q10 -700 -34 -662Z" fill={SKIN2} />
      <path d="M-36 -672Q-44 -628 -24 -606Q-12 -612 -12 -640L-8 -672Z" fill={HAIR} />
      <path d="M-14 -640Q-18 -656 -6 -657Q6 -655 2 -640Q-2 -626 -8 -628Q-14 -630 -14 -640Z" fill={SKIN} />
      {/* pheta: the tail behind, the wound cloth, the fan */}
      <path d="M-34 -690Q-74 -650 -70 -560Q-66 -500 -92 -432L-46 -424Q-30 -500 -34 -560Q-36 -620 -12 -668Z" fill={red} />
      <path d="M-60 -640Q-52 -560 -72 -440M-46 -640Q-38 -560 -58 -436" stroke={redD} strokeWidth={4} fill="none" opacity={0.7} />
      <path d="M-92 -432L-46 -424L-49 -404L-97 -412Z" fill={GOLD} />
      <path d="M-24 -742Q-50 -794 -8 -826Q18 -814 26 -786Q16 -764 18 -740Z" fill={red} />
      <path d="M-10 -742Q-30 -790 -8 -826M4 -742Q-4 -790 8 -820M16 -742Q14 -780 24 -794" stroke={GOLD} strokeWidth={4} fill="none" />
      <path d="M-46 -664Q-62 -720 -26 -748Q22 -774 54 -732Q70 -700 58 -664Q8 -698 -46 -664Z" fill="url(#pw-pheta)" />
      <path d="M-46 -686Q-14 -748 44 -742M-36 -668Q4 -730 60 -712M-14 -684Q20 -712 63 -692" stroke={redD} strokeWidth={5} fill="none" opacity={0.6} />
      <path d="M-50 -696Q-22 -752 36 -750M-42 -676Q-4 -738 56 -728" stroke={GOLD} strokeWidth={3.5} fill="none" />
      <path d="M-46 -664Q8 -698 58 -664L58 -676Q8 -710 -50 -676Z" fill={GOLD} />
      <path d="M44 -700Q52 -730 40 -760Q62 -744 60 -700Z" fill={GOLD_LIT} />
      <circle cx={50} cy={-698} r={8} fill="#0F7F60" stroke={GOLD_LIT} strokeWidth={3} />
      {pearls("M56 -658Q10 -686 -26 -656")}
      {pearls("M12 -664Q18 -600 14 -520")}
      <path d="M8 -520L14 -496L20 -520Z" fill={GOLD} />
      {/* shela over the shoulder */}
      <path d="M-42 -578Q-10 -590 14 -582Q42 -540 40 -470L36 -300L-8 -304L-6 -460Q-14 -540 -42 -578Z" fill={red} />
      <path d="M14 -582Q42 -540 40 -470L36 -300M-42 -578Q-14 -540 -6 -460L-8 -304" stroke={GOLD} strokeWidth={6} fill="none" />
      <path d={"M-8 -304L36 -300L35 -276L-9 -280Z" + all(6, (i) => box(-7 + i * 7.6, -280, 3.5, 18))} fill={GOLD} />
      {/* arm, hand, garland */}
      <g transform={wed ? "translate(16 -588) scale(1.25 1)" : "translate(132 -446)"}><Haar c="#F0820F" /></g>
      <path d="M-42 -556Q-60 -470 -40 -404Q-28 -380 0 -386L106 -424L98 -462L18 -436Q28 -500 14 -556Q-14 -574 -42 -556Z" fill="url(#pw-coat)" />
      <path d="M-40 -404Q-28 -380 0 -386L106 -424L103 -436L4 -404Q-24 -396 -40 -420Z" fill="#C9AC80" opacity={0.75} />
      <path d="M86 -458L98 -462L107 -424L95 -420Z" fill={GOLD} />
      <path d="M98 -460Q122 -472 142 -460Q152 -448 142 -434Q126 -420 106 -426Z" fill={SKIN2} />
      <path d="M142 -458Q150 -446 140 -434M132 -462Q142 -448 130 -430" stroke={SKIN} strokeWidth={3} fill="none" />
    </g>
  );
});

const Bride = React.memo(function Bride({ paint: p, wed = false }: { paint: Paint; wed?: boolean }) {
  const [a, b, c] = p.saree;
  return (
    <g>
      <defs>
        <linearGradient id="pw-saree" x1="0" y1="0" x2="1" y2="0">{stops([0, c], [0.34, b], [0.74, a], [1, b])}</linearGradient>
        <linearGradient id="pw-pallu" x1="0" y1="0" x2="1" y2="0">{stops([0, p.silk[2]], [0.45, p.silk[1]], [1, p.silk[0]])}</linearGradient>
      </defs>
      <ellipse cx={0} cy={2} rx={116} ry={13} fill="#000" opacity={0.26} />
      <path d="M-46 -26H-4L6 -12Q26 -10 32 -1L26 3H-46Z M18 -26H56L64 -12Q84 -10 90 -1L84 3H18Z" fill={SKIN} />
      {pearls("M-44 -17H-2M20 -17H56", 6)}
      {/* the nauvari: nine yards, tucked between the legs, pleats behind and in front */}
      <path d="M-46 -396C-84 -340 -92 -250 -86 -170C-82 -100 -72 -60 -60 -22Q-28 -12 0 -24L10 -112L14 -24Q44 -10 72 -24C86 -90 84 -170 74 -250C68 -320 58 -360 46 -396Z" fill="url(#pw-saree)" />
      <path d="M-46 -396C-84 -340 -92 -250 -86 -170C-82 -100 -72 -60 -60 -22Q-46 -16 -34 -17C-56 -100 -58 -200 -28 -300Q-20 -350 -24 -396Z" fill={c} opacity={0.6} />
      <path d="M10 -112L0 -24L14 -24Q22 -18 30 -18C24 -60 26 -90 10 -112Z" fill={c} opacity={0.8} />
      <path d="M-34 -380Q-50 -250 -8 -140M-14 -380Q-20 -260 8 -130M10 -390Q10 -250 26 -150M28 -390Q44 -250 50 -30M42 -380Q64 -250 64 -30" stroke={c} strokeWidth={4} fill="none" opacity={0.6} />
      <path d="M36 -394Q62 -280 62 -150L60 -22Q70 -20 72 -24C86 -90 84 -170 74 -250C68 -320 58 -360 46 -396Z" fill={p.edge} />
      <path d="M36 -394Q62 -280 62 -150L60 -22" stroke={GOLD} strokeWidth={6} fill="none" />
      <path d={all(9, (i) => dot(66 + Math.sin(i * 0.36) * 9 - (i < 2 ? 10 - i * 5 : 0), -352 + i * 38, 4))} fill={GOLD_LIT} />
      <path d="M-66 -56Q-30 -40 3 -56L0 -24Q-28 -12 -60 -22Z M12 -56Q44 -40 78 -56L72 -24Q44 -10 14 -24Z" fill={p.edge} />
      <path d="M-68 -62Q-30 -46 4 -62L3 -52Q-30 -36 -66 -52Z M12 -62Q44 -46 80 -62L78 -52Q44 -36 13 -52Z M-62 -30Q-28 -18 1 -31L0 -24Q-28 -12 -60 -22Z M14 -31Q44 -18 74 -31L72 -24Q44 -10 14 -24Z" fill={GOLD} />
      <path d={all(10, (i) => { const y = -340 + Math.floor(i / 2) * 54, x = -36 + (i % 2) * 44 + Math.floor(i / 2) * -2; return "M" + x + " " + (y - 8) + "l6 8l-6 8l-6 -8Z"; })} fill={GOLD_LIT} opacity={0.9} />
      {/* blouse, and the saree across it */}
      <path d="M-40 -536Q-2 -554 32 -536Q54 -512 60 -476Q58 -430 46 -392H-46Q-58 -450 -52 -504Q-50 -526 -40 -536Z" fill={p.blouse} />
      <path d="M58 -480Q58 -430 46 -390H-48Q-50 -410 -52 -430Q14 -440 34 -540Q54 -514 58 -480Z" fill="url(#pw-saree)" />
      <path d="M-52 -434Q12 -444 30 -540" stroke={GOLD} strokeWidth={9} fill="none" />
      <path d="M-48 -402Q0 -390 47 -402L45 -384Q0 -372 -47 -384Z" fill={GOLD} />
      {/* neck and head */}
      <path d="M-14 -590L-18 -540Q4 -520 26 -540L22 -580Z" fill={SKIN} />
      <path d="M-15 -572Q4 -554 23 -562L25 -550Q4 -540 -16 -558Z" fill="#8F5430" opacity={0.7} />
      <path d="M-22 -548Q4 -526 30 -546M-26 -540Q6 -506 36 -536" stroke={GOLD} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M-22 -536Q14 -470 46 -520" stroke={GOLD} strokeWidth={7} strokeDasharray="0 9.5" strokeLinecap="round" fill="none" />
      <path d="M-30 -628Q-32 -580 -6 -570Q12 -560 28 -566Q40 -572 39 -590Q48 -596 43 -605Q40 -616 40 -634Q8 -668 -30 -628Z" fill={SKIN2} />
      <path d="M-34 -606Q-48 -660 -8 -674Q34 -680 43 -634Q24 -652 4 -640Q-6 -616 -18 -590Q-30 -590 -34 -606Z" fill={HAIR} />
      <path d="M-28 -640Q-8 -664 26 -660" stroke="#5A3630" strokeWidth={4} fill="none" opacity={0.8} />
      <ellipse cx={-6} cy={-604} rx={8} ry={12} fill={SKIN} />
      <path d={dot(-6, -590, 7) + "M-14 -586H2L-2 -566H-10Z"} fill={GOLD} />
      {/* khopa with jasmine, and the half-moon ornament in it */}
      <circle cx={-50} cy={-616} r={33} fill={HAIR} />
      <path d={all(16, (i) => { const q = (i / 16) * Math.PI * 2; return dot(-50 + Math.cos(q) * 34, -616 + Math.sin(q) * 34, 8); })} fill="#FFFDF4" />
      <path d={all(5, (i) => { const q = i * 1.26 + 0.6; return dot(-50 + Math.cos(q) * 34, -616 + Math.sin(q) * 34, 6); })} fill="#F0820F" />
      <path d="M-72 -622A23 23 0 1 0 -28 -622A26 22 0 0 1 -72 -622Z" fill={GOLD} />
      <path d={dot(-50, -616, 6) + dot(-50, -634, 3.5)} fill="#E2324F" />
      {pearls("M43 -632Q12 -654 -22 -626", 6)}
      {pearls("M14 -636Q20 -580 16 -500", 6)}
      <path d="M11 -500L16 -480L21 -500Z" fill={GOLD} />
      {/* pallu, falling behind the shoulder to its peacock end */}
      <path d="M34 -540Q8 -560 -30 -540Q-72 -510 -84 -430L-132 -214L-44 -194L-28 -392Q-20 -470 34 -540Z" fill="url(#pw-saree)" />
      <path d="M-105 -334L-34 -318L-44 -194L-132 -214Z" fill="url(#pw-pallu)" />
      <path d="M-106 -334L-33 -318L-34 -306L-109 -322Z M-128 -230L-43 -210L-44 -194L-132 -214Z" fill={GOLD} />
      <g transform="translate(-116 -316) rotate(8)"><Motif kind="mor" x={14} y={-1} c={2} /></g>
      <path d="M34 -540Q-20 -470 -28 -392L-44 -194M-30 -540Q-72 -510 -84 -430L-132 -214" stroke={GOLD} strokeWidth={6} fill="none" />
      {/* arm with green glass bangles, hand, garland */}
      <g transform={wed ? "translate(16 -556) scale(1.15 0.95)" : "translate(124 -430)"}><Haar c="#E8307E" /></g>
      <path d="M-30 -410Q-20 -372 8 -380L108 -414L100 -444L16 -420L14 -450H-32Z" fill={SKIN2} />
      <path d="M-30 -410Q-20 -372 8 -380L108 -414L106 -423L8 -394Q-20 -390 -30 -422Z" fill={SKIN} opacity={0.8} />
      <path d="M-36 -526Q-52 -480 -38 -430L18 -434Q26 -486 14 -528Q-10 -544 -36 -526Z" fill={p.blouse} />
      <path d="M-40 -446L18 -450L18 -432L-37 -428Z" fill={GOLD} />
      <path d={all(6, (i) => { const x = 52 + i * 8; return "M" + x + " " + f1(-430 - (x - 52) * 0.3) + "q7 14 9 30"; })} stroke="#12A054" strokeWidth={5.5} fill="none" />
      <path d="M46 -429q7 14 9 32M99 -445q7 14 9 32" stroke={GOLD_LIT} strokeWidth={6} fill="none" />
      <path d="M102 -443Q124 -454 142 -443Q151 -432 142 -420Q126 -408 109 -413Z" fill={SKIN2} />
      <path d="M142 -441Q149 -430 140 -420M132 -445Q142 -432 130 -415" stroke={SKIN} strokeWidth={3} fill="none" />
    </g>
  );
});

/** The cloth itself, 290 x 620 with its top edge at 0: the pallu's peacocks first, lotuses and coins under them. */
const Antarpat = React.memo(function Antarpat({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id="pw-silk" x1="0" y1="0" x2="1" y2="0.4">{stops([0, p.silk[1]], [0.45, p.silk[0]], [1, p.silk[1]])}</linearGradient>
        <linearGradient id="pw-fold" x1="0" y1="0" x2="1" y2="0">{stops(...times(9, (i): [number, string, number] => [i / 8, i % 2 ? "#000" : "#fff", i % 2 ? 0.12 : 0.1]))}</linearGradient>
      </defs>
      <path d="M-145 0Q0 26 145 0V620H-145Z" fill="url(#pw-silk)" />
      <path d={box(-145, 0, 34, 620) + box(111, 0, 34, 620)} fill={p.edge} />
      <path d={box(-111, 0, 5, 620) + box(106, 0, 5, 620) + box(-145, 0, 5, 620) + box(140, 0, 5, 620)} fill={GOLD} />
      {[-128, 128].map((x) => <path key={x} d={all(20, (i) => "M" + x + " " + (16 + i * 31) + "l9 12l-9 12l-9 -12Z")} fill={GOLD_LIT} />)}
      <path d="M-145 0Q0 26 145 0V34Q0 60 -145 34Z" fill={GOLD} />
      <path d={all(11, (i) => { const x = -132 + i * 26.4, y = 20 + 12 * (1 - (x / 145) ** 2); return "M" + f1(x - 8) + " " + f1(y - 6) + "h16l-8 16Z"; })} fill={p.edge} />
      <path d={narali(-106, 46, 212, 18)} fill={GOLD} />
      <Motif kind="mor" x={-104} y={74} c={4.6} />
      <Motif kind="mor" x={7} y={74} c={4.6} flip />
      <path d={box(-106, 300, 212, 6) + narali(-106, 306, 212, 18)} fill={GOLD} />
      {[-98, 14].map((x) => <Motif key={x} kind="kamal" x={x} y={344} c={4.4} />)}
      <path d={all(20, (i) => "M" + (-84 + (i % 4) * 56) + " " + (420 + Math.floor(i / 4) * 40) + "l9 9l-9 9l-9 -9Z")} fill={GOLD} />
      <path d="M-145 0Q0 26 145 0V620H-145Z" fill="url(#pw-fold)" />
    </g>
  );
});

/** Someone's hand on the cloth's corner; the rest of them is behind the bride or the groom. */
const Holder = ({ x, y, far, c }: { x: number; y: number; far: number; c: string }) => (
  <g>
    <path d={"M" + far + " " + f1(y + 150) + "L" + f1(x - 34) + " " + f1(y + 34)} stroke={c} strokeWidth={42} strokeLinecap="round" />
    <path d={"M" + f1(x - 42) + " " + f1(y + 42) + "L" + (x - 6) + " " + f1(y + 8)} stroke={SKIN} strokeWidth={22} strokeLinecap="round" />
    <path d={"M" + f1(x - 47) + " " + f1(y + 22) + "l26 26"} stroke={GOLD} strokeWidth={8} />
    <path d={all(4, (i) => "M" + (x + 2 + i * 9) + " " + f1(y - 3 + i * 2) + "v19")} stroke={SKIN2} strokeWidth={10} strokeLinecap="round" />
  </g>
);

/** The heart of the invite. `down` lowers the cloth, `near` brings them a step closer. */
function Lagna({ t, W, H, v, theme }: { t: number; W: number; H: number; v: boolean; theme: Theme }) {
  const p = paintOf(theme), at = place(H, v), k = v ? 1.02 : 0.9;
  const down = tw(t, 2700, 1900, E.inOutCubic), near = tw(t, 4300, 1300, E.inOutQuad), fold = clamp(down * 1.35 - 0.2), hush = Math.sin(t / 900) * 1.5;
  const top = -690 + down * 372 + hush * (1 - down), x = 266 - near * 30;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="pw-above"><path d={box(-200, -900, 400, 884 + 2)} /></clipPath></defs>
      <g transform={"translate(" + at.cx + " " + at.feet + ") scale(" + k + ")"}>
        <Holder x={-142} y={top} far={-x} c="#1A6FA8" />
        <g transform="scale(-1 1)"><Holder x={-142} y={top} far={-x} c="#E2561F" /></g>
        <ellipse cy={-8} rx={165} ry={12} fill="#000" opacity={0.22} />
        <g clipPath="url(#pw-above)"><g transform={"translate(0 " + f1(top) + ")"}><Antarpat paint={p} /></g></g>
        {/* what has come down lies in folds */}
        <g transform={"translate(0 -8) scale(" + (0.9 + fold * 0.16).toFixed(3) + " " + fold.toFixed(3) + ")"}>
          <path d="M-150 4Q-172 -22 -140 -36Q-90 -58 -40 -44Q10 -62 60 -44Q110 -58 146 -34Q170 -18 150 4Q0 22 -150 4Z" fill={p.silk[1]} />
          <path d="M-150 4Q-172 -22 -140 -36Q-60 -20 0 -26Q80 -18 146 -34Q170 -18 150 4Q0 22 -150 4Z" fill={p.silk[2]} />
          <path d="M-146 -14Q-60 6 0 -4Q80 8 152 -14M-140 -36Q-60 -20 0 -26Q80 -18 146 -34" stroke={GOLD} strokeWidth={6} fill="none" />
        </g>
        <g transform={"translate(" + f1(-x) + " 0)"}><Groom paint={p} /></g>
        <g transform={"translate(" + f1(x) + " 0) scale(-1 1)"}><Bride paint={p} /></g>
      </g>
      <Akshata t={t - 1500} W={v ? 900 : 900} x0={at.cx - 450} y0={at.feet - 900 * k} y1={at.feet + 60} n={56} seed={9} />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The date on the loom
 * ------------------------------------------------------------------ */
const CELL = 7;
/** Rings of the medallion as stepped rows, like the weave. */
const disc = (cx: number, cy: number, r: number) => { let d = ""; for (let y = -r; y < r; y += CELL) { const q = Math.floor(Math.sqrt(Math.max(0, r * r - (y + CELL / 2) ** 2)) / CELL) * CELL; d += box(cx - q, cy + y, q * 2, CELL + 0.5); } return d; };
const Woven = React.memo(function Woven({ paint: p, w, h, r }: { paint: Paint; w: number; h: number; r: number }) {
  const cx = w / 2, cy = 74 + r, foot = h - 52;
  return (
    <g>
      <path d={box(0, 0, w, h)} fill={p.silk[1]} />
      <path d={all(Math.floor(h / 14), (i) => box(0, i * 14, w, 3))} fill="#fff" opacity={0.045} />
      <path d={all(60, (i) => { const x = 74 + (i % 6) * ((w - 148) / 5), y = 74 + Math.floor(i / 6) * ((h - 148) / 9); return box(x - 3, y - 9, 6, 18) + box(x - 9, y - 3, 18, 6); })} fill={GOLD} opacity={0.55} />
      <path d={box(0, 0, 40, h) + box(w - 40, 0, 40, h)} fill={p.edge} />
      <path d={box(40, 0, 6, h) + box(w - 46, 0, 6, h) + box(0, 0, 6, h) + box(w - 6, 0, 6, h) + box(0, 0, w, 30) + box(0, h - 30, w, 30) + narali(46, 30, w - 92, 22) + narali(46, h - 52, w - 92, 22, true)} fill={GOLD} />
      <path d={all(Math.floor(h / 42), (i) => all(2, (s) => { const x = s ? w - 20 : 20, y = 50 + i * 41; return box(x - 4, y - 11, 8, 22) + box(x - 11, y - 4, 22, 8); }))} fill={GOLD_LIT} />
      <path d={all(28, (i) => { const a = (i / 28) * Math.PI * 2; return disc(Math.round((cx + Math.cos(a) * (r + 4)) / 7) * 7, Math.round((cy + Math.sin(a) * (r + 4)) / 7) * 7, 17.5); })} fill={GOLD} />
      <path d={disc(cx, cy, r)} fill={GOLD} />
      <path d={disc(cx, cy, r - 14)} fill={p.edge} />
      <path d={all(36, (i) => { const a = (i / 36) * Math.PI * 2; return box(cx + Math.cos(a) * (r - 28) - 5, cy + Math.sin(a) * (r - 28) - 5, 10, 10); })} fill={GOLD_LIT} />
      <path d={disc(cx, cy, r - 42)} fill={GOLD} />
      <path d={disc(cx, cy, r - 49)} fill={p.silk[2]} />
      <Motif kind="mor" x={62} y={foot - 46 * CELL - 14} c={CELL} />
      <Motif kind="mor" x={w - 62 - 21 * CELL} y={foot - 46 * CELL - 14} c={CELL} flip />
      <Motif kind="kamal" x={cx - 9.5 * 9} y={foot - 110} c={9} />
    </g>
  );
});
const Warp = React.memo(function Warp({ w, h }: { w: number; h: number }) {
  return <path d={all(54, (i) => "M" + f1(4 + (i * (w - 8)) / 53) + " 0V" + h)} stroke={GOLD_LIT} strokeOpacity={0.55} strokeWidth={1.6} fill="none" />;
});
function Loom({ t, w, h, r, theme, children }: { t: number; w: number; h: number; r: number; theme: Theme; children: React.ReactNode }) {
  const p = paintOf(theme), q = tw(t, 350, 2500, E.inOutQuad), row = Math.round((q * h) / CELL) * CELL, busy = q > 0 && q < 1;
  const pass = Math.abs(((t / 210) % 2) - 1), beam = (y: number) => (
    <g transform={"translate(0 " + y + ")"}>
      <path d={box(-34, -16, w + 68, 32)} fill={p.teak[1]} /><path d={box(-34, -16, w + 68, 9)} fill={p.teak[0]} /><path d={box(-34, -16, 14, 32) + box(w + 20, -16, 14, 32)} fill={GOLD} />
    </g>
  );
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><clipPath id="pw-row"><path d={box(-2, 0, w + 4, row)} /></clipPath></defs>
        <path d={"M40 -8V-900M" + (w - 40) + " -8V-900"} stroke={GOLD_DARK} strokeWidth={8} />
        <path d={box(10, 14, w, row)} fill="#000" opacity={0.2} />
        <Warp w={w} h={h} />
        <g clipPath="url(#pw-row)"><Woven paint={p} w={w} h={h} r={r} /></g>
        {beam(-12)}
        {beam(h + 12)}
        {busy ? (
          <g>
            <path d={box(-14, row - 2, w + 28, 14)} fill={p.teak[0]} />
            <path d={"M" + (pass > 0.5 ? 0 : w) + " " + (row + 24) + "H" + f1(pass * w)} stroke={GOLD_LIT} strokeWidth={3} />
            <path transform={"translate(" + f1(pass * w) + " " + (row + 24) + ")"} d="M-46 0Q0 -20 46 0Q0 20 -46 0Z" fill={GOLD} />
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 0, width: w, top: 74, height: r * 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * The photo behind a teak window
 * ------------------------------------------------------------------ */
const jali = (w: number, h: number) => "M0 " + h + "V" + h * 0.26 + "Q" + w * 0.02 + " " + h * 0.13 + " " + w * 0.17 + " " + h * 0.13 + "Q" + w * 0.2 + " " + h * 0.045 + " " + w * 0.37 + " " + h * 0.05 + "Q" + w * 0.44 + " " + h * 0.045 + " " + w * 0.5 + " 0Q" + w * 0.56 + " " + h * 0.045 + " " + w * 0.63 + " " + h * 0.05 + "Q" + w * 0.8 + " " + h * 0.045 + " " + w * 0.83 + " " + h * 0.13 + "Q" + w * 0.98 + " " + h * 0.13 + " " + w + " " + h * 0.26 + "V" + h + "Z";
const Window = React.memo(function Window({ paint: p, w, h }: { paint: Paint; w: number; h: number }) {
  const m = 62, rose = (x: number, y: number, r: number) => all(8, (i) => { const a = (i * Math.PI) / 4; return dot(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.3); });
  return (
    <g>
      <path d={box(w + m, -m, 22, h + m + 90) + box(-m + 10, h + 80, w + m * 2, 22)} fill="#000" opacity={0.22} />
      <path fillRule="evenodd" d={box(-m, -m - 30, w + m * 2, h + m + 70) + jali(w, h)} fill="url(#pw-near)" />
      <path fillRule="evenodd" d={box(-m, -m - 30, w + m * 2, h + m + 70) + jali(w, h)} fill={p.teak[1]} fillOpacity={0.55} />
      <path d={jali(w, h)} fill="none" stroke={GOLD} strokeWidth={8} />
      <path d={box(-m + 14, -m + 16, w + m * 2 - 28, 5) + box(-m + 14, -m + 16, 5, h + m - 6) + box(w + m - 19, -m + 16, 5, h + m - 6)} fill={GOLD} opacity={0.75} />
      <path d={all(2, (s) => all(Math.floor(h / 74), (i) => { const x = s ? w + m / 2 - 6 : -m / 2 + 6, y = 40 + i * 74; return "M" + x + " " + (y - 24) + "q15 24 0 48q-15 -24 0 -48Z" + dot(x, y + 37, 4); }))} fill={p.teak[0]} />
      <path d={rose(w * 0.1, h * 0.06, 34) + rose(w * 0.9, h * 0.06, 34)} fill={p.teak[0]} />
      <path d={dot(w * 0.1, h * 0.06, 10) + dot(w * 0.9, h * 0.06, 10)} fill={GOLD} />
      {/* cornice with hanging buds, and the sill */}
      <path d={box(-m - 34, -m - 66, w + m * 2 + 68, 40)} fill={p.teak[0]} />
      <path d={box(-m - 34, -m - 66, w + m * 2 + 68, 10) + box(-m - 14, -m - 26, w + m * 2 + 28, 8)} fill={GOLD} opacity={0.85} />
      <path d={all(15, (i) => { const x = -m + ((i + 0.5) * (w + m * 2)) / 15; return "M" + f1(x - 13) + " " + (-m - 18) + "h26l-13 26Z"; })} fill={p.teak[2]} />
      <path d={box(-m - 34, h + 34, w + m * 2 + 68, 46)} fill={p.teak[1]} />
      <path d={box(-m - 34, h + 34, w + m * 2 + 68, 14)} fill={p.teak[0]} />
      <path d={box(-m - 34, h + 72, w + m * 2 + 68, 8)} fill={GOLD} />
      {["#F0820F", "#FFC629"].map((c, j) => <path key={c} d={all(26, (i) => (i % 2 === j ? dot(-m - 8 + (i * (w + m * 2 + 16)) / 25, h + 26, 21) : ""))} fill={c} />)}
      <path d={all(26, (i) => dot(-m - 11 + (i * (w + m * 2 + 16)) / 25, h + 20, 8))} fill="#FFF0B0" opacity={0.6} />
    </g>
  );
});
/** A brass chain with bells, hung from the cornice. */
const Bells = React.memo(function Bells({ h }: { h: number }) {
  const n = Math.floor(h / 26);
  return (
    <g>
      <path d={all(n, (i) => box(-4, i * 26, 8, 20))} fill="none" stroke={GOLD} strokeWidth={5} />
      {[0.42, 0.72, 1].map((q) => (
        <g key={q} transform={"translate(0 " + f1(h * q) + ")"}>
          <path d="M-26 34Q-20 26 -18 6Q-16 -16 0 -18Q16 -16 18 6Q20 26 26 34Z" fill="url(#pw-brass)" />
          <path d={box(-27, 31, 54, 7) + dot(0, 44, 7)} fill={GOLD_DARK} />
        </g>
      ))}
    </g>
  );
});
const Leaf = React.memo(function Leaf({ paint: p, w, h }: { paint: Paint; w: number; h: number }) { // one shutter, hinge at x = 0
  return (
    <g>
      <path d={box(0, 0, w, h)} fill={p.teak[1]} />
      <path d={all(3, (i) => box(22, 24 + i * (h / 3), w - 44, h / 3 - 40))} fill={p.teak[2]} />
      <path d={all(3, (i) => all(9, (j) => box(34, 40 + i * (h / 3) + j * ((h / 3 - 70) / 9), w - 68, (h / 3 - 70) / 16)))} fill={p.teak[0]} />
      <path d={box(0, 0, 6, h) + box(w - 8, 0, 8, h) + dot(w - 26, h * 0.5, 11)} fill={GOLD} opacity={0.85} />
    </g>
  );
});

/* ------------------------------------------------------------------ *
 * The template
 * ------------------------------------------------------------------ */
/** The calm part: the sky over the fort in 9:16, the silk on the left in 16:9. */
const Words = ({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...(v ? { left: 90, right: 90, top: 122, height: H - 1252 - 122 } : { left: 40, width: 790, top: 50, bottom: 50 }) }}>{children}</div>
);

/** What paithaniWada draws; its fields, colours and sample text are in ../paithani-wada.tsx. */
export const art: Art = {
  backdrop: ({ T, total, data, theme, W, H, vertical }) => <Place T={T} total={total} data={data} theme={theme} W={W} H={H} v={vertical} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical", p = paintOf(theme);
    const S = function <T>(a: T, b: T): T { return v ? a : b; };
    const wide = S(890, 780), chi = data.honorifics !== false;
    const small = (t: number, start: number, text: React.ReactNode, size = S(44, 42), color = theme.ink) =>
      text ? <div style={{ fontFamily: theme.fontBody, color, fontSize: size, lineHeight: 1.36, maxWidth: wide, textWrap: "balance", ...rise(t, { start, dur: 900, dist: 16 }) }}>{text}</div> : null;
    const deva = (t: number, start: number, text: string, size: number, color = theme.accent) =>
      text ? <div style={{ fontFamily: DEVA, color, fontSize: size, lineHeight: 1.5, ...fade(t, { start, dur: 900 }) }}>{text}</div> : null;
    /** A size at which a long line still wraps into three lines at most. */
    const fit = (text: string, max: number) => { const n = String(text ?? "").length; return Math.min(max * (n > 38 ? 0.62 : n > 26 ? 0.76 : 1), nameSize(String(text ?? "").split(/\s+/), max, wide)); };
    const big = Math.min(nameSize([data.groomName + (chi ? "  " : ""), data.brideName + (chi ? "    " : "")], S(150, 142), wide));
    const name = (t: number, start: number, hon: string, n: string) => (
      <Headline t={t} theme={theme} v={v} start={start} size={big} lineHeight={1.34} style={{ whiteSpace: "nowrap" }}>
        {chi ? <span style={{ fontFamily: DEVA, fontSize: Math.max(38, big * 0.34), color: theme.accent, marginRight: 18, verticalAlign: "0.3em" }}>{hon}</span> : null}
        {n}
      </Headline>
    );
    const rule = (t: number, start: number) => <div style={{ padding: "14px 0" }}><DiamondRule t={t} start={start} width={S(320, 340)} color={theme.line} /></div>;
    const go = { kind: "fade" as const, dur: OUT };
    const d = dateParts(data.weddingDate), r = dateParts(data.receptionDate), hosts = lines(data.hosts);

    const scenes: Scene[] = [
      {
        id: "title", label: "Opening", duration: LEN.title, out: go,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(8, 14)}>
            {deva(t, 900, data.invocation, S(48, 48), theme.ink)}
            <Headline t={t} theme={theme} v={v} start={1400} size={nameSize([data.title], S(196, 176), wide * 1.15)} font={TITLE} color={theme.accent} lineHeight={1.4}>{data.title}</Headline>
            {rule(t, 2300)}
            {deva(t, 2600, data.subTitle, S(56, 56), theme.ink)}
          </Words>
        ),
      },
      {
        id: "names", label: "The couple", duration: LEN.names, in: go, out: go,
        render: ({ t, W, H }) => (
          <>
            <Lagna t={t} W={W} H={H} v={v} theme={theme} />
            <Words v={v} H={H}>
              {name(t, 500, "चि.", data.groomName)}
              <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.accent, fontFamily: "var(--f-playfair)", fontStyle: "italic", fontSize: S(64, 66), lineHeight: 1.05, ...fade(t, { start: 1100, dur: 900 }) }}>
                <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />&amp;<span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
              </div>
              {name(t, 1300, "चि. सौ. कां.", data.brideName)}
            </Words>
          </>
        ),
      },
    ];
    if (data.photo?.src) {
      scenes.push({
        id: "photo", label: "Your photo", duration: LEN.photo, in: go, out: go,
        render: ({ t, d: len, W, H }) => {
          const w = S(620, 500), h = S(900, 740), x = S((W - w) / 2, 186), y = S(Math.round((H - h) / 2) - 90, 180), open = tw(t, 500, 1700, E.inOutCubic), k = mix(open, 1, 0.1);
          return (
            <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
              <div style={{ position: "absolute", inset: 0, clipPath: "path('" + jali(w, h) + "')" }}>
                <Photo src={data.photo.src} t={t} d={len} theme={theme} style={{ width: "100%", height: "100%" }} />
                <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
                  <g transform={"scale(" + k.toFixed(4) + " 1)"}><Leaf paint={p} w={w / 2} h={h} /></g>
                  <g transform={"translate(" + w + " 0) scale(" + (-k).toFixed(4) + " 1)"}><Leaf paint={p} w={w / 2} h={h} /></g>
                </svg>
              </div>
              <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <Window paint={p} w={w} h={h} />
                {[-1, 1].map((s) => (
                  <g key={s} transform={"translate(" + (s < 0 ? -118 : w + 118) + " " + -96 + ") rotate(" + f1(Math.sin(t / 700 + s) * 2.2 * (1 + 1.5 * (1 - open))) + ")"}><Bells h={h * 0.62} /></g>
                ))}
              </svg>
            </div>
          );
        },
      });
    }
    if (data.brideParents || data.groomParents || hosts.length) {
      const k = hosts.length ? 0.68 : 1;
      scenes.push({
        id: "families", label: "Families", duration: LEN.families, in: go, out: go,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(hosts.length ? 4 : 18, 20)}>
            {hosts.length ? (
              <div>
                <Kicker t={t} theme={theme} v={v} start={150} size={S(34, 32)} spacing="0.1em" upper={false}>With the blessings of</Kicker>
                {hosts.map((l, i) => <React.Fragment key={i}>{small(t, 350 + i * 150, l, 40)}</React.Fragment>)}
              </div>
            ) : null}
            {[[data.groomName, data.groomParents], [data.brideName, data.brideParents]].map(([n, par], i) => (
              <div key={i}>
                <Headline t={t} theme={theme} v={v} start={300 + i * 600} size={nameSize([n], S(96, 98) * k, wide)} color={theme.accent} lineHeight={1.3}>{n}</Headline>
                {small(t, 700 + i * 600, par, S(42, 42))}
              </div>
            ))}
            {hosts.length ? null : rule(t, 1500)}
            {small(t, 1800, data.inviteLine, S(42, 42))}
          </Words>
        ),
      });
    }
    scenes.push(
      {
        id: "date", label: "Muhurt & date", duration: LEN.date, in: go, out: go,
        render: ({ t, H }) => {
          const w = S(826, 742), h = S(1092, 924), rad = S(322, 290), at = (i: number) => 1500 + i * 230, cream = { ...theme, ink: "#FFF6E0", soft: "#FFE9A6", accent: "#FFD166" };
          return (
            <div style={{ position: "absolute", left: S(127, 56), top: S(Math.round((H - h) / 2) - 170, 78) }}>
              <Loom t={t} w={w} h={h} r={rad} theme={theme}>
                <Headline t={t} theme={cream} v={v} start={at(0)} size={S(58, 46)} font={TITLE} color={cream.accent} lineHeight={1.45}>{data.muhurtLabel || "शुभ मुहूर्त"}</Headline>
                <Kicker t={t} theme={cream} v={v} start={at(1)} size={S(40, 34)} spacing="0.16em">{d.weekday}</Kicker>
                <Headline t={t} theme={cream} v={v} start={at(2)} size={S(180, 138)} color={cream.ink} lineHeight={1.1}>{d.day}</Headline>
                <Headline t={t} theme={cream} v={v} start={at(3)} size={S(53, 43)} color={cream.ink} lineHeight={1.35}>{d.month} {d.year}</Headline>
                {small(t, at(4), prettyTime(data.weddingTime), S(48, 44), cream.accent)}
              </Loom>
            </div>
          );
        },
      },
      {
        id: "venue", label: "Venue", duration: LEN.venue, in: go, out: go,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(16, 24)}>
            <Kicker t={t} theme={theme} v={v} start={250} size={S(38, 34)} spacing="0.24em" color={theme.accent}>Venue</Kicker>
            <Headline t={t} theme={theme} v={v} start={450} size={fit(data.venueName, S(100, 108))} lineHeight={1.26}>{data.venueName}</Headline>
            {rule(t, 1100)}
            <div>{lines(data.venueAddress).map((l, i) => <React.Fragment key={i}>{small(t, 1200 + i * 150, l, S(46, 46))}</React.Fragment>)}</div>
          </Words>
        ),
      },
    );
    if (data.showReception !== false && data.receptionDate) {
      scenes.push({
        id: "reception", label: "Reception", duration: LEN.reception, in: go, out: go,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(10, 18)}>
            <Headline t={t} theme={theme} v={v} start={200} size={S(112, 104)} font={TITLE} color={theme.accent} lineHeight={1.4}>स्वागत समारंभ</Headline>
            <Kicker t={t} theme={theme} v={v} start={600} size={S(38, 34)} spacing="0.24em">Reception</Kicker>
            {small(t, 800, r.weekday + ", " + Number(r.day) + " " + r.month, S(58, 56))}
            {small(t, 1000, data.receptionTime ? prettyTime(data.receptionTime) + " onwards" : "", S(48, 46), theme.accent)}
            {small(t, 1200, data.receptionVenue, S(48, 46))}
          </Words>
        ),
      });
    }
    scenes.push({
      id: "close", label: "Closing", duration: LEN.close, in: go,
      render: ({ t, H }) => (
        <Words v={v} H={H} gap={S(10, 20)}>
          <Headline t={t} theme={theme} v={v} start={400} size={S(82, 72)} font={TITLE} color={theme.accent} lineHeight={1.45}>आपली उपस्थिती प्रार्थनीय</Headline>
          {small(t, 900, data.closingLine, S(46, 44))}
          {rule(t, 1300)}
          {lines(data.inviters).length ? (
            <div>
              {deva(t, 1600, "आग्रहाचे निमंत्रण", S(48, 46))}
              {lines(data.inviters).map((l, i) => <React.Fragment key={i}>{small(t, 1800 + i * 160, l, S(50, 48))}</React.Fragment>)}
            </div>
          ) : null}
          {small(t, 2300, data.rsvp, S(42, 40))}
        </Words>
      ),
    });
    return scenes;
  },
};
