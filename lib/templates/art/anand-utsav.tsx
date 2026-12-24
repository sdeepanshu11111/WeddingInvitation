import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { Stars } from "@/components/illustrated";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Anand Utsav, "the joyful celebration" (2026-12-24): the illustrated Anand Karaj invitation. One place, at amrit vela, the
   hour before dawn: a white marble gurdwara across its sarovar, seen from the marble walkway on the near side. Lamps glow
   in the arches through blue mist; the sun comes up beside the dome and the marble turns from blue to pink to gold. The
   couple stand on the walkway, seen from behind: she holds the end of his palla, which is what the picture is about. The
   date is embroidered stitch by stitch into a phulkari, the photo hangs in a phulkari between two marble pillars, and the
   invite ends in the mustard fields. The building is a made-up one, not any real shrine, and there is no Khanda, no Nishan
   Sahib, no Guru and no Guru Granth Sahib in it. The Gurmukhi is the text of anand-karaj.tsx, copied and not added to.
   In 9:16 everything stands on the bottom of the canvas (1920 to 2400 tall on phones), in 16:9 on the right. */

const FATEH = ["ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ ॥", "ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਹਿ ॥"];

type Marble = { lit: string; stone: string; shade: string; deep: string; trim: string; inner: string; gold: string };
type Paint = Marble & {
  /** The sky before the sun, at sunrise and after it; water the same way (before, after). */
  sky: [string[], string[], string[]]; water: [string[], string[]]; veil: [string, number, string, number];
  sun: [string, string]; glow: string; lamp: string; lampDay: number; mist: string; halo: string; cloud: [string, string]; gild: number; tree: string; tree2: string; field: string[]; floor: [string, string]; stars: number;
  /** Clothes: turban, sash and palla; the bride's skirt; her dupatta. */
  turban: [string, string, string]; palla: [string, string, string]; skirt: [string, string]; veilCloth: [string, string, string];
};
const PAINT: Record<string, Paint> = {
  amritvela: {
    lit: "#FFF6E4", stone: "#F2DFCD", shade: "#B9A3B4", deep: "#8C7C9E", trim: "#FFFFFF", inner: "#6D6288", gold: "#E9B440",
    sky: [["#050D26", "#0B1F49", "#1C4076", "#4C6D9B", "#93A8C2"], ["#0C1C48", "#253F7C", "#6C6799", "#E29A97", "#FFD3AE"], ["#143673", "#2A5798", "#7583B4", "#FFB98C", "#FFE3A2"]],
    water: [["#5F7DA6", "#1B3A6A", "#0A1A3E"], ["#E9BD9B", "#5D7FAA", "#1C3E70"]], veil: ["#17305F", 0.84, "#D9798C", 0.34],
    sun: ["#FFF4C4", "#FFAE3D"], glow: "#FFD894", lamp: "#FFC860", lampDay: 0.78, mist: "#DCE6F2", halo: "#FFB184", cloud: ["#A58DB8", "#FFCBA0"], gild: 0.32, tree: "#3E5B66", tree2: "#28434F", field: ["#F6CE3E", "#D9A32A", "#7F8B3A"], floor: ["#E3D3CF", "#8FA0BE"], stars: 1,
    turban: ["#D9476B", "#B92B52", "#7F1838"], palla: ["#FFB03A", "#F08A1D", "#B95A0C"], skirt: ["#C2264A", "#7C1030"], veilCloth: ["#E0364F", "#C01F40", "#8C1230"],
  },
  kesari: {
    lit: "#FFF4DC", stone: "#FBDDB8", shade: "#CC8E76", deep: "#9C5B50", trim: "#FFFDF4", inner: "#84404A", gold: "#E7A92F",
    sky: [["#240B1C", "#521726", "#8A2F24", "#CB6433", "#EDA863"], ["#4C1420", "#84261F", "#BF4A20", "#F08A3E", "#FFC880"], ["#651B0E", "#94320F", "#B94F18", "#F6A245", "#FFE3A0"]],
    water: [["#C46A44", "#6E2A2C", "#2C0F1E"], ["#FBC079", "#CC7038", "#74301F"]], veil: ["#5B1D30", 0.72, "#E2604A", 0.34],
    sun: ["#FFFBE0", "#FFD36A"], glow: "#FFE09A", lamp: "#FFD777", lampDay: 0.72, mist: "#FFE2C2", halo: "#FFB45C", cloud: ["#D96C3C", "#FFC883"], gild: 0.34, tree: "#8A4A2C", tree2: "#5E2D22", field: ["#FFD043", "#E89E24", "#8E7A2C"], floor: ["#F3D2B0", "#B06E52"], stars: 0.6,
    turban: ["#E05A80", "#C03762", "#821C40"], palla: ["#F26C93", "#D13E6E", "#8E1E47"], skirt: ["#8E1B4A", "#560B2C"], veilCloth: ["#B5215A", "#951549", "#650A30"],
  },
  deeva: {
    lit: "#FBF3D6", stone: "#D9DDBE", shade: "#7FA08A", deep: "#4B7464", trim: "#FFFDEB", inner: "#2C5548", gold: "#EDBE4C",
    sky: [["#0B3B36", "#1D5E51", "#4F876A", "#CDB067", "#F3D290"], ["#052A26", "#0E463D", "#2B6A56", "#8FA068", "#DBC47E"], ["#021613", "#06302A", "#10513F", "#2F7156", "#8FA566"]],
    water: [["#B9AC6C", "#2A6453", "#0A302A"], ["#4C8362", "#0D4236", "#031A17"]], veil: ["#0E443B", 0.62, "#0E443B", 0.2],
    sun: ["#FFFCE8", "#F4E3A8"], glow: "#F3E2A0", lamp: "#FFD26C", lampDay: 1, mist: "#BFDCC4", halo: "#CFE0A4", cloud: ["#17513F", "#5D9673"], gild: 0.16, tree: "#1B4B3D", tree2: "#0B2F28", field: ["#E3C544", "#A9A038", "#4C6B34"], floor: ["#C9D2B6", "#3F6C5B"], stars: 1,
    turban: ["#D8486A", "#B52C50", "#7A1735"], palla: ["#FFB640", "#EE8F22", "#B05E10"], skirt: ["#B41E48", "#6E0D2B"], veilCloth: ["#D22C50", "#AE1B40", "#7C0F2D"],
  },
  basant: {
    lit: "#FFFFFF", stone: "#F1F1F4", shade: "#BFC9DC", deep: "#8D9CBB", trim: "#FFFFFF", inner: "#7F8FB4", gold: "#DDA127",
    sky: [["#D3E1EE", "#DFE8EF", "#ECECEC", "#F7E6D3", "#FBDDC0"], ["#D4E6F2", "#E9EBEC", "#F9E9DC", "#FCDCC0", "#FFDDA8"], ["#C7E3F6", "#DCEEF6", "#F3F6EC", "#FFF0BF", "#FFE48E"]],
    water: [["#D9DDE0", "#A3BDD2", "#6D90B2"], ["#F6E7B0", "#A9CFE2", "#5F9CC2"]], veil: ["#A9BCD8", 0.6, "#F2B8A8", 0.34],
    sun: ["#FFFDF0", "#FFD75E"], glow: "#FFF1B8", lamp: "#FFC95A", lampDay: 0.6, mist: "#FFFFFF", halo: "#FFE9A0", cloud: ["#FFFFFF", "#FFF0CC"], gild: 0.24, tree: "#7FA05C", tree2: "#55803F", field: ["#FFD62E", "#EDB41C", "#8FA83C"], floor: ["#FBF7EE", "#C3CDDD"], stars: 0,
    turban: ["#E05577", "#C2365E", "#8A2042"], palla: ["#FFA62E", "#F07E14", "#B9560A"], skirt: ["#C4204C", "#7F0F30"], veilCloth: ["#E23C5E", "#C4244A", "#921736"],
  },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.amritvela;
/** The silks of a phulkari on its madder cloth. */
const CLOTH = "#8C1D30", CLOTH2 = "#6A1022", SILK = ["#E8237F", "#FF7A1A", "#FFC928", "#4FA83D", "#FFF3D6"];

type Stop = [number, string, number?];
/** A gradient on one line: left to right, `down`, or `round`. */
function Grad({ stops, down, round, ...a }: { stops: Stop[]; down?: boolean; round?: boolean } & React.SVGProps<any>) {
  const c = stops.map(([o, col, op = 1], i) => <stop key={i} offset={o} stopColor={col} stopOpacity={op} />);
  return round ? <radialGradient {...a}>{c}</radialGradient> : <linearGradient x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"} {...a}>{c}</linearGradient>;
}
const even = (c: string[]): Stop[] => c.map((x, i) => [i / (c.length - 1), x]);
const SKY_AT = [0, 0.3, 0.58, 0.84, 1];
const box = (x: number, y: number, w: number, h: number) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z";
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
const hex = (a: string, b: string, k: number) => "#" + [1, 3, 5].map((i) => Math.round(mix(clamp(k), parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16))).toString(16).padStart(2, "0")).join("");

/* ---------- Time: the place needs to know when each scene comes, so the lengths are written once ---------- */
const LEN = { title: 5000, families: 4300, names: 6400, photo: 4400, date: 5800, schedule: 4800, venue: 4400, reception: 4200, close: 5800 };
const OUT = 700;
function clock(d: Record<string, any>) {
  const extra = d.photo?.src ? 2500 : 0; // lib/project.ts keeps a couple's own photo on screen longer
  const names = LEN.title - OUT + (lines(d.hosts).length || d.inviteLine ? LEN.families - OUT : 0);
  const date = names + LEN.names + extra - OUT + (extra ? LEN.photo + extra - OUT : 0);
  return { names, date, venue: date + LEN.date - OUT + (lines(d.schedule).length ? LEN.schedule - OUT : 0) };
}

/** Where the gurdwara stands: its centre, the waterline at its foot, its scale, and the near edge of the water. */
const place = (H: number, v: boolean) => (v ? { cx: 540, foot: H - 548, k: 0.93, near: H - 214 } : { cx: 1400, foot: 836, k: 0.94, near: 986 });

/* ------------------------------------------------------------------ *
 * The gurdwara, about 0,0 at the middle of its foot; y goes up to -590
 * ------------------------------------------------------------------ */

const domeCurve = (x: number, y: number, r: number, k: number) => "C" + f1(x + r * k * 1.24) + " " + f1(y - r * 0.7) + " " + f1(x + r * k * 0.66) + " " + f1(y - r * 1.14) + " " + f1(x) + " " + f1(y - r * 1.58);
const domeBack = (x: number, y: number, r: number, k: number) => "C" + f1(x + r * k * 0.66) + " " + f1(y - r * 1.14) + " " + f1(x + r * k * 1.24) + " " + f1(y - r * 0.7) + " " + f1(x + r * k) + " " + f1(y);

/** A fluted marble dome, lit from the right: every rib is a light and a dark strip. Gold only on the finial. */
function RibDome({ x, y, r, n, p }: { x: number; y: number; r: number; n: number; p: Marble }) {
  const m = n * 2;
  return (
    <g>
      <path d={box(x - r * 0.98, y, r * 1.96, r * 0.13)} fill={p.stone} />
      {Array.from({ length: m }, (_, i) => {
        const a = -Math.cos((Math.PI * i) / m), b = -Math.cos((Math.PI * (i + 1)) / m);
        const l = Math.cos(Math.asin((a + b) / 2) - 0.75) * 0.95 + (i % 2 ? 0.1 : -0.2);
        return <path key={i} d={"M" + f1(x + r * a) + " " + f1(y) + domeCurve(x, y, r, a) + domeBack(x, y, r, b) + "Z"} fill={l > 0.62 ? hex(p.stone, p.lit, (l - 0.62) / 0.3) : hex(p.deep, p.stone, l / 0.62)} />;
      })}
      {/* lotus petals round its foot and folded over its top */}
      <path d={many(n + 1, (i) => { const w = (r * 2) / (n + 1), l = x - r + i * w; return "M" + f1(l) + " " + f1(y + r * 0.02) + "Q" + f1(l + w * 0.1) + " " + f1(y - r * 0.12) + " " + f1(l + w / 2) + " " + f1(y - r * 0.2) + "Q" + f1(l + w * 0.9) + " " + f1(y - r * 0.12) + " " + f1(l + w) + " " + f1(y + r * 0.02) + "Z"; })} fill={p.trim} stroke={p.shade} strokeWidth={r * 0.014} />
      <path d={many(5, (i) => { const q = (i - 2) * 0.15, c = (e: number) => f1(x + r * (q * 0.55 + e)) + " " + f1(y - r * 1.42); return "M" + f1(x) + " " + f1(y - r * 1.6) + "Q" + c(-0.09) + " " + f1(x + r * q) + " " + f1(y - r * (1.2 + Math.abs(q) * 0.2)) + "Q" + c(0.09) + " " + f1(x) + " " + f1(y - r * 1.6) + "Z"; })} fill={p.lit} stroke={p.shade} strokeWidth={r * 0.016} />
      <path d={"M" + f1(x - r * 0.03) + " " + f1(y - r * 1.58) + "L" + f1(x) + " " + f1(y - r * 2.12) + "L" + f1(x + r * 0.03) + " " + f1(y - r * 1.58) + "Z"} fill={p.gold} />
      <path d={[[1.64, 0.1], [1.8, 0.07], [1.92, 0.045]].map(([h, q]) => { const s = Math.max(1.6, r * q); return "M" + f1(x - s) + " " + f1(y - r * h) + "a" + f1(s) + " " + f1(s * 0.8) + " 0 1 0 " + f1(s * 2) + " 0a" + f1(s) + " " + f1(s * 0.8) + " 0 1 0 " + f1(-s * 2) + " 0Z"; }).join("")} fill={p.gold} />
    </g>
  );
}

/** A slender marble chhatri. */
function Kiosk({ x, y, w, p }: { x: number; y: number; w: number; p: Marble }) {
  const h = w * 0.82, t = y - h;
  return (
    <g>
      <path fillRule="evenodd" d={box(x - w * 0.42, t, w * 0.84, h) + [-0.27, 0, 0.27].map((q) => cusp(x + w * q, y - w * 0.12, w * 0.2, h * 0.78)).join("")} fill="url(#au-wall)" />
      <path d={box(x - w * 0.5, y - w * 0.12, w, w * 0.12)} fill={p.lit} />
      <path d={"M" + f1(x - w * 0.62) + " " + f1(t + w * 0.05) + "L" + f1(x - w * 0.44) + " " + f1(t - w * 0.08) + "H" + f1(x + w * 0.44) + "L" + f1(x + w * 0.62) + " " + f1(t + w * 0.05) + "Z"} fill={p.shade} />
      <path d={box(x - w * 0.62, t + w * 0.04, w * 1.24, w * 0.035)} fill={p.trim} />
      <RibDome x={x} y={t - w * 0.13} r={w * 0.38} n={5} p={p} />
    </g>
  );
}

type Arch = [number, number, number, number];
/** Every arch of the building: x, foot, width, height. The lamps light them from the middle outwards. */
const ARCHES: Arch[] = [
  [0, -26, 104, 164], [-140, -26, 60, 116], [140, -26, 60, 116],
  ...[-168, -112, 112, 168].map((x): Arch => [x, -222, 36, 68]), ...[-37, 0, 37].map((x): Arch => [x, -224, 30, 58]),
  ...[-68, -34, 0, 34, 68].map((x): Arch => [x, -330, 23, 46]),
  ...[242, 301, 360, 419].flatMap((x): Arch[] => [[-x, -26, 43, 100], [x, -26, 43, 100]]),
  [-482, -26, 36, 96], [482, -26, 36, 96], [-482, -164, 26, 48], [482, -164, 26, 48],
];
const archD = (g: number) => ARCHES.map(([x, y, w, h]) => cusp(x, y, w + g * 2, h + g * 1.6)).join("");
/** A row of small marble knobs along a parapet. */
const knobs = (x: number, y: number, w: number, n: number) => many(n, (i) => { const c = x + ((i + 0.5) * w) / n, r = (w / n) * 0.3; return "M" + f1(c - r) + " " + f1(y) + "C" + f1(c - r * 1.3) + " " + f1(y - r * 1.3) + " " + f1(c - r * 0.3) + " " + f1(y - r * 1.5) + " " + f1(c) + " " + f1(y - r * 2.6) + "C" + f1(c + r * 0.3) + " " + f1(y - r * 1.5) + " " + f1(c + r * 1.3) + " " + f1(y - r * 1.3) + " " + f1(c + r) + " " + f1(y) + "Z"; });
/** x, foot and width of its chhatris. */
const KIOSKS = [[-482, -238, 66], [482, -238, 66], [-180, -326, 62], [180, -326, 62], [-126, -326, 48], [126, -326, 48]];
const EAVES = [[-214, -318, 428], [-214, -198, 428], [-450, -148, 234], [216, -148, 234], [-520, -226, 76], [444, -226, 76], [-520, -146, 76], [444, -146, 76]];
const eave = ([x, y, w]: number[]) => "M" + (x - 9) + " " + (y + 8) + "L" + x + " " + (y - 5) + "H" + (x + w) + "L" + (x + w + 9) + " " + (y + 8) + "Z";
const PARAPET = knobs(-446, -178, 236, 9) + knobs(210, -178, 236, 9) + knobs(-150, -326, 300, 10);
/** Its outline, for the blue and the pink light that lie over it before the sun is up. */
const OUTLINE = PARAPET + EAVES.map(eave).join("") + eave([-100, -388, 200]) + box(-458, -180, 916, 180) + box(-520, -238, 76, 238) + box(444, -238, 76, 238) + box(-212, -326, 424, 326) + box(-98, -392, 196, 66) + box(-540, -26, 1080, 28)
  + [[0, -404, 90], ...KIOSKS.map(([x, y, w]) => [x, y - w * 0.95, w * 0.38])].map(([x, y, r]) => box(x - r, y - 1, r * 2, r * 0.18) + "M" + f1(x - r) + " " + f1(y) + domeCurve(x, y, r, -1) + domeBack(x, y, r, 1) + "Z").join("")
  + KIOSKS.map(([x, y, w]) => box(x - w * 0.42, y - w * 0.82, w * 0.84, w * 0.82) + box(x - w * 0.5, y - w * 0.12, w, w * 0.12) + eave([x - w * 0.5, y - w * 0.8, w])).join("");

const Gurdwara = React.memo(function Gurdwara({ p }: { p: Marble }) {
  return (
    <g id="au-still">
      {/* wings and end towers */}
      <path d={box(-458, -178, 250, 178) + box(208, -178, 250, 178)} fill="url(#au-wall)" />
      <path d={PARAPET} fill={p.stone} />
      <path d={box(-458, -180, 250, 6) + box(208, -180, 250, 6)} fill={p.trim} />
      <path d={box(-520, -238, 76, 238) + box(444, -238, 76, 238)} fill="url(#au-wall)" />
      {KIOSKS.map(([x, y, w]) => <Kiosk key={x} x={x} y={y} w={w} p={p} />)}
      {/* the main block, the pavilion on its roof and the dome */}
      <path d={box(-212, -326, 424, 326)} fill="url(#au-wall)" />
      <path d={box(-98, -392, 196, 66)} fill="url(#au-wall)" />
      <RibDome x={0} y={-404} r={90} n={9} p={p} />
      <path d={eave([-100, -388, 200])} fill={p.stone} />
      {/* eaves and the shade under them */}
      <path d={EAVES.map(([x, y, w]) => box(x + 1, y + 8, w - 2, 11)).join("")} fill={p.deep} fillOpacity={0.55} />
      <path d={EAVES.map(eave).join("")} fill={p.lit} />
      {/* pilasters, a light and a dark line each */}
      <path d={[-212, -92, 80, 200].map((x) => box(x, -307, 5, 109) + box(x, -187, 5, 161)).join("")} fill={p.trim} fillOpacity={0.8} />
      <path d={[-212, -92, 80, 200].map((x) => box(x + 7, -307, 3, 109) + box(x + 7, -187, 3, 161)).join("")} fill={p.deep} fillOpacity={0.5} />
      {/* inlay: thin lines of coloured stone round the arches */}
      <path d={archD(9)} fill="none" stroke={p.shade} strokeWidth={1.6} />
      <path d={archD(5)} fill={p.trim} />
      <path d={archD(0)} fill="url(#au-inner)" />
      <path d={many(20, (i) => { const x = -202 + i * 21.3; return "M" + f1(x) + " -178l5 -5l5 5l-5 5Z"; }) + many(11, (i) => [-450, 216].map((s) => "M" + f1(s + 6 + i * 21.5) + " -134l4 -4l4 4l-4 4Z").join(""))} fill={p.gold} fillOpacity={0.75} />
      {/* the balcony with its curved roof over the door */}
      <path d="M-66 -286Q0 -346 66 -286L74 -274Q0 -330 -74 -274Z" fill={p.trim} />
      <path d="M-74 -274Q0 -330 74 -274L70 -268Q0 -318 -70 -268Z" fill={p.deep} fillOpacity={0.6} />
      <path fillRule="evenodd" d={box(-66, -230, 132, 22) + many(9, (i) => cusp(-56 + i * 14, -211, 9, 14))} fill={p.lit} />
      <path d={"M-60 -208L-52 -196H-44L-48 -208Z M60 -208L52 -196H44L48 -208Z"} fill={p.shade} />
      {/* the carved frame of the door */}
      <path d={box(-66, -198, 6, 172) + box(60, -198, 6, 172)} fill={p.trim} />
      <path d={cusp(0, -26, 104, 164)} fill="none" stroke={p.gold} strokeWidth={2.4} />
      {/* the plinth and its steps down to the water */}
      <path d={box(-540, -26, 1080, 9)} fill={p.trim} />
      <path d={box(-540, -17, 1080, 17)} fill={p.stone} />
      <path d={box(-96, -20, 192, 6) + box(-110, -13, 220, 6) + box(-124, -6, 248, 7)} fill={p.lit} />
      <path d={box(-96, -14, 192, 1.5) + box(-110, -7, 220, 1.5)} fill={p.shade} />
    </g>
  );
});

/** The lamps in the arches. `T` is the invite's own time; when the sun is up (`day`) they pale. */
function ArchLamps({ T, day, p }: { T: number; day: number; p: Paint }) {
  const dim = mix(day, 1, p.lampDay);
  return (
    <g fill={p.lamp}>
      {ARCHES.map(([x, y, w, h], i) => {
        const on = clamp((T - 500 - Math.abs(x) * 5.5 - rnd(i, 2) * 500) / 700);
        return on ? <path key={i} d={cusp(x, y, w, h)} opacity={(on * dim * (0.84 + 0.08 * Math.sin(T * 0.003 + i * 1.7))).toFixed(3)} /> : null;
      })}
      <path d={cusp(0, -26, 50, 112) + cusp(-140, -26, 28, 76) + cusp(140, -26, 28, 76)} fill={p.trim} opacity={(clamp((T - 900) / 900) * dim * 0.7).toFixed(3)} />
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * What stands round it: trees, the far bank, the walkway
 * ------------------------------------------------------------------ */

/** Everything on the far side of the water that never moves, across the width `W`, foot at y. */
const FarBank = React.memo(function FarBank({ W, y, cx, s, p }: { W: number; y: number; cx: number; s: number; p: Paint }) {
  const n = Math.round(W / 74);
  const crown = (x: number, h: number, r: number) => many(6, (j) => { const a = rnd(j, 3, x) * 6.3, q = j ? r * 0.62 : 0; return disc(x + Math.cos(a) * q, y - h + Math.sin(a) * q * 0.7, r * (j ? 0.66 : 1)); });
  const poplar = (x: number, h: number, w: number) => "M" + f1(x - w * 0.3) + " " + y + "C" + f1(x - w) + " " + f1(y - h * 0.3) + " " + f1(x - w * 0.7) + " " + f1(y - h * 0.8) + " " + f1(x) + " " + f1(y - h) + "C" + f1(x + w * 0.7) + " " + f1(y - h * 0.8) + " " + f1(x + w) + " " + f1(y - h * 0.3) + " " + f1(x + w * 0.3) + " " + y + "Z";
  const clear = (x: number) => Math.abs(x - cx) > 200; // the middle is hidden by the building
  return (
    <g>
      <path d={many(n * 2, (i) => { const x = (i + 0.5) * (W / n / 2); return clear(x) ? poplar(x, (230 + rnd(i, 1, 4) * 80) * s, 15 + rnd(i, 2, 4) * 7) : ""; })} fill={p.tree} opacity={0.55} />
      <path d={many(n, (i) => { const x = (i + rnd(i, 4, 4)) * (W / n); const h = (120 + rnd(i, 5, 4) * 66) * s; return clear(x) ? crown(x, h, 40 + rnd(i, 6, 4) * 18) + box(x - 5, y - h, 10, h) : ""; }) + box(0, y - 74, W, 74)} fill={p.tree2} opacity={0.85} />
      <rect x={0} y={y - 62} width={W} height={40} fill="url(#au-field)" />
      <path d={box(0, y - 26, W, 9)} fill={p.trim} />
      <path d={box(0, y - 17, W, 19)} fill={p.shade} />
    </g>
  );
});
const disc = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(r * 2) + " 0a" + f1(r) + " " + f1(r) + " 0 1 0 " + f1(-r * 2) + " 0Z";

/** The marble walkway on our side, inlaid, with the pool's kerb. */
const Walkway = React.memo(function Walkway({ W, H, y, cx, p }: { W: number; H: number; y: number; cx: number; p: Paint }) {
  const h = H - y, z = (q: number) => y + 26 + (h - 26) * q; // q = 0 at the kerb, 1 at our feet
  const at = (u: number, q: number) => f1(cx + u * mix(q, 0.72, 1.5)) + " " + f1(z(q));
  const gem = (u: number, q: number, a: number, b: number) => "M" + at(u - a, q) + "L" + at(u, q - b) + "L" + at(u + a, q) + "L" + at(u, q + b) + "Z";
  const us = Array.from({ length: Math.ceil(W / 100) + 9 }, (_, i) => (i - Math.floor((Math.ceil(W / 100) + 9) * (cx / W))) * 130);
  return (
    <g>
      <rect y={y} width={W} height={h} fill="url(#au-floor)" />
      <path d={us.map((u) => "M" + at(u - 65, 0.46) + "L" + at(u - 65, 1.1)).join("") + "M0 " + f1(z(0.46)) + "H" + W + "M0 " + f1(z(0.08)) + "H" + W + "M0 " + f1(z(0.4)) + "H" + W + "M0 " + f1(z(0.74)) + "H" + W} stroke={p.deep} strokeOpacity={0.42} strokeWidth={2.4} fill="none" />
      <path d={us.map((u) => gem(u, 0.24, 58, 0.13)).join("")} fill={p.deep} fillOpacity={0.75} />
      <path d={us.map((u) => gem(u, 0.24, 40, 0.09)).join("")} fill={p.gold} />
      <path d={us.map((u) => gem(u, 0.24, 20, 0.045)).join("") + us.map((u) => gem(u + 65, 0.24, 7, 0.02)).join("")} fill={p.trim} />
      <rect y={y} width={W} height={11} fill={p.trim} />
      <rect y={y + 11} width={W} height={15} fill={p.shade} />
      <rect y={y + 26} width={W} height={5} fill={p.deep} opacity={0.4} />
    </g>
  );
});

const POST = "M-40 0L-34 -18H34L40 0Z M-26 -18L-20 -34H20L26 -18Z M-13 -34L-10 -146H10L13 -34Z M-34 -146L-26 -162H26L34 -146Z";
/** A marble lamp post on the walkway, 100 wide and 270 tall, foot at 0,0. */
function LampPost({ x, y, s, on, fl, night, p }: { x: number; y: number; s: number; on: number; fl: number; night: number; p: Paint }) {
  return (
    <g transform={"translate(" + x + " " + f1(y) + ") scale(" + s + ")"}>
      <circle cy={-196} r={150} fill="url(#au-lampglow)" opacity={(on * fl).toFixed(3)} />
      <path d={POST} fill="url(#au-wall)" />
      {night > 0.01 ? <path d={POST} fill={p.veil[0]} opacity={night.toFixed(3)} /> : null}
      <path d={box(-22, -222, 44, 62)} fill={p.inner} />
      <path d={box(-22, -222, 44, 62)} fill={p.lamp} opacity={on} />
      <path fillRule="evenodd" d={box(-28, -224, 56, 66) + cusp(0, -162, 40, 58)} fill={p.lit} />
      <path d="M-40 -222L-28 -234H28L40 -222Z" fill={p.stone} />
      <RibDome x={0} y={-236} r={25} n={4} p={p} />
    </g>
  );
}

/** Long morning clouds, lit from below, in the band of sky between the words and the roofs. */
const Clouds = React.memo(function Clouds({ v }: { v: boolean }) {
  const all = v ? [[-430, -520, 250, 34], [-250, -400, 190, 24], [440, -560, 210, 26], [470, -330, 220, 26], [-470, -290, 200, 24]] : [[-330, -560, 190, 24], [-400, -330, 170, 20], [330, -640, 230, 28], [450, -390, 170, 22]];
  return <path fill="url(#au-cloud)" d={all.map(([x, y, w, h]) => { const q = (a: number, b: number) => f1(x + a * w) + " " + f1(y + b * h); return "M" + q(-1, 0) + "C" + q(-0.7, -0.2) + " " + q(-0.6, -0.9) + " " + q(-0.36, -0.75) + "C" + q(-0.24, -1.7) + " " + q(0.12, -1.7) + " " + q(0.2, -0.95) + "C" + q(0.42, -1.3) + " " + q(0.6, -0.4) + " " + q(1, 0) + "C" + q(0.5, 0.35) + " " + q(-0.5, 0.35) + " " + q(-1, 0) + "Z"; }).join("")} />;
});
const RAYS = many(12, (i) => { const a = (i / 12) * Math.PI * 2, w = i % 2 ? 0.07 : 0.11, R = 300; return "M0 0L" + f1(Math.cos(a - w) * R) + " " + f1(Math.sin(a - w) * R) + "L" + f1(Math.cos(a + w) * R) + " " + f1(Math.sin(a + w) * R) + "Z"; });

/** A long band of mist that thins out at both ends. */
const Mist = ({ x, y, w, h, o }: { x: number; y: number; w: number; h: number; o: number }) => (o > 0.01 ? <ellipse cx={f1(x)} cy={f1(y)} rx={w} ry={h} fill="url(#au-mist)" opacity={o.toFixed(3)} /> : null);

function Place({ T, total, theme, W, H, v, at }: { T: number; total: number; theme: Theme; W: number; H: number; v: boolean; at: ReturnType<typeof clock> }) {
  const p = paintOf(theme);
  const { cx, foot, k, near } = place(H, v);
  const go = clamp(T / Math.max(1, total)), zoom = 1 + go * 0.07;
  const push = (z: number) => "translate(" + cx + " " + foot + ") scale(" + z.toFixed(4) + ") translate(" + -cx + " " + -foot + ")";
  // blue until the couple come, pink while the sun rises behind them, then gold
  const pink = tw(T, at.names - 1500, 3600, E.inOutQuad), day = tw(T, at.names + 1700, 5200, E.inOutQuad);
  const rise2 = tw(T, at.names - 900, 8200, E.outQuad), end = tw(T, total - LEN.close, 2600, E.inOutQuad);
  const sx = cx + 262 * k, sy = foot - mix(rise2, 90, 470) * k;
  const mist = 1 - day * 0.72, night = theme.id === "deeva";
  const water = "M" + f1(cx - (v ? 480 : 1160)) + " " + foot + "H" + f1(cx + (v ? 480 : 440)) + "L" + f1(cx + (v ? 660 : 640)) + " " + near + "H" + f1(cx - (v ? 660 : 1420)) + "Z";
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {p.sky.map((c, i) => <Grad key={i} down id={"au-sky" + i} stops={c.map((x, j): Stop => [SKY_AT[j], x])} />)}
        {p.water.map((c, i) => <Grad key={i} down id={"au-water" + i} stops={even(c)} />)}
        <Grad id="au-wall" stops={[[0, p.shade], [0.35, p.stone], [1, p.lit]]} />
        <Grad down id="au-inner" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="0" stops={[[0, hex(p.inner, "#000000", 0.2)], [1, hex(p.inner, p.stone, 0.3)]]} />
        <Grad down id="au-field" stops={even(p.field)} />
        <Grad down id="au-floor" stops={even(p.floor)} />
        <Grad round id="au-halo" stops={[[0, p.halo, 0.95], [0.35, p.halo, 0.45], [1, p.halo, 0]]} />
        <Grad round id="au-ray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="262" stops={[[0, p.sun[0], 0.9], [0.3, p.sun[0], 0.7], [1, p.sun[0], 0]]} />
        <Grad down id="au-cloud" stops={[[0, p.cloud[0]], [1, p.cloud[1]]]} />
        <Grad id="au-gild" stops={[[0, p.sun[1], p.gild * 0.35], [1, p.sun[1], p.gild]]} />
        <Grad round id="au-sun" stops={night ? [[0, p.sun[0]], [0.8, p.sun[0]], [1, p.sun[1]]] : [[0, "#FFFFFF"], [0.4, p.sun[0]], [1, p.sun[1]]]} />
        <Grad round id="au-lampglow" stops={[[0, p.lamp, 0.6], [1, p.lamp, 0]]} />
        <Grad down id="au-fall" stops={[[0, p.lamp, 0.75], [1, p.lamp, 0]]} />
        <Grad round id="au-mist" stops={[[0, p.mist, 0.9], [0.5, p.mist, 0.4], [1, p.mist, 0]]} />
        <clipPath id="au-pool"><path d={water} /></clipPath>
      </defs>
      {pink < 1 ? <rect width={W} height={foot} fill="url(#au-sky0)" /> : null}
      {day < 1 ? <rect width={W} height={foot} fill="url(#au-sky1)" opacity={pink} /> : null}
      <rect width={W} height={foot} fill="url(#au-sky2)" opacity={day} />
      {p.stars && (night || day < 1) ? <g opacity={(p.stars * (night ? 0.3 + day * 0.7 : 1 - pink * 0.6 - day * 0.4)).toFixed(3)}><Stars W={W} H={H} n={v ? 80 : 100} /></g> : null}
      <circle cx={f1(sx)} cy={f1(sy)} r={(v ? 480 : 520) + end * 120} fill="url(#au-halo)" opacity={(0.12 + pink * 0.5 + end * 0.3).toFixed(3)} />
      {pink > 0 && !night ? <path d={RAYS} transform={"translate(" + f1(sx) + " " + f1(sy) + ") rotate(" + f1(T / 420) + ")"} fill="url(#au-ray)" opacity={(pink * (0.3 + end * 0.2)).toFixed(3)} /> : null}
      {rise2 > 0 ? <circle cx={f1(sx)} cy={f1(sy)} r={f1(mix(rise2, 84, 70) * (v ? 1 : 0.94))} fill="url(#au-sun)" opacity={clamp(rise2 * 5)} /> : null}
      <g transform={"translate(" + f1(cx + T / 900 - 20) + " " + foot + ")"} opacity={(0.16 + pink * 0.5).toFixed(3)}><Clouds v={v} /></g>
      {T > at.venue - 300 && T < at.venue + 9000 ? <Birds t={T - at.venue} x={cx - 120} y={foot - 380 * k} both={v} color={p.tree2} /> : null}
      <g transform={push(1 + go * 0.03)}><FarBank W={W} y={foot} cx={cx} s={v ? 1 : 0.55} p={p} /></g>
      {pink < 1 ? <rect y={foot - 64} width={W} height={66} fill={p.veil[0]} opacity={(p.veil[1] * 0.85 * (1 - pink)).toFixed(3)} /> : null}
      {[0, 1, 2].map((i) => <Mist key={i} x={cx + (i - 1) * 420 + Math.sin(T / 5200 + i * 2) * 120} y={foot - 96 - i * 26} w={430} h={58} o={mist * 0.6} />)}
      <g transform={push(zoom)}>
        <g transform={"translate(" + cx + " " + foot + ") scale(" + k + ")"}>
          <Gurdwara p={p} />
          {day < 1 ? <path d={OUTLINE} fill={p.veil[0]} opacity={(p.veil[1] * (1 - pink)).toFixed(3)} /> : null}
          {day < 1 && pink > 0 ? <path d={OUTLINE} fill={p.veil[2]} opacity={(p.veil[3] * pink * (1 - day)).toFixed(3)} /> : null}
          {day > 0 ? <path d={OUTLINE} fill="url(#au-gild)" opacity={day.toFixed(3)} /> : null}
          <ArchLamps T={T} day={day} p={p} />
        </g>
      </g>
      <Mist x={cx + Math.sin(T / 5700) * 160} y={foot - 6} w={v ? 760 : 900} h={62} o={mist * 0.8 * (1 - day)} />
      {/* the sarovar: the gurdwara upside down in it, and light on the ripples */}
      <rect y={foot} width={W} height={H - foot} fill="url(#au-floor)" />
      <g clipPath="url(#au-pool)">
        {day < 1 ? <rect y={foot} width={W} height={near - foot} fill="url(#au-water0)" /> : null}
        <rect y={foot} width={W} height={near - foot} fill="url(#au-water1)" opacity={mix(pink, 0, 0.45) + day * 0.55} />
        <g transform={"translate(" + f1(cx + Math.sin(T / 1500) * 3) + " " + foot + ") scale(" + (k * zoom).toFixed(4) + " " + (-k * zoom * 0.58).toFixed(4) + ")"} opacity={mix(pink, 0.22, 0.46)}>
          <use href="#au-still" />
          {day > 0 ? <path d={OUTLINE} fill="url(#au-gild)" opacity={day.toFixed(3)} /> : null}
        </g>
        {ARCHES.slice(0, 3).map(([x, , w], i) => <path key={i} d={box(cx + x * k - w * 0.32, foot + 6, w * 0.64, (near - foot) * (i ? 0.5 : 0.75))} fill="url(#au-fall)" opacity={(clamp((T - 900 - i * 300) / 900) * mix(day, 0.8, p.lampDay * 0.5)).toFixed(3)} />)}
        {Array.from({ length: 15 }, (_, i) => {
          const y = foot + 10 + Math.pow(i / 15, 1.25) * (near - foot - 14), w = 60 + rnd(i, 2, 8) * 220 * (0.5 + i / 15), sun = i % 2; // every other ripple lies under the sun
          return <rect key={i} x={f1((sun ? sx + (rnd(i, 1, 8) - 0.5) * 150 : cx + (rnd(i, 1, 8) - 0.5) * W * 0.95) + Math.sin(T / 1100 + i * 1.3) * 22 - w / 2)} y={f1(y)} width={f1(w)} height={f1(2.4 + i * 0.3)} rx={4} fill={p.glow} opacity={((sun ? 0.16 + pink * 0.5 : 0.2) + 0.12 * Math.sin(T / 800 + i)).toFixed(3)} />;
        })}
      </g>
      <path d={water} fill="none" stroke={p.trim} strokeWidth={7} />
      {[0, 1].map((i) => <Mist key={i} x={cx + (i ? 300 : -330) + Math.sin(T / 6100 + i * 3) * 140} y={foot + 34 + i * 60} w={520} h={52} o={mist * 0.62} />)}
      <Walkway W={W} H={H} y={near} cx={cx} p={p} />
      {pink < 1 ? <rect y={foot} width={W} height={H - foot} fill={p.veil[0]} opacity={(p.veil[1] * 0.5 * (1 - pink)).toFixed(3)} /> : null}
      {(v ? [76, 1004] : [1010, 1836]).map((x, i) => <LampPost key={x} x={x} y={near + (v ? 70 : 34)} s={v ? 0.92 : 0.72} night={p.veil[1] * 0.75 * (1 - pink)} on={clamp((T - 300 - i * 350) / 700) * mix(day, 1, p.lampDay)} fl={0.9 + 0.08 * Math.sin(T * 0.004 + i * 2)} p={p} />)}
    </svg>
  );
}

/** Birds go up from the roofs, to `both` sides only where no words are in their way. */
function Birds({ t, x, y, both, color }: { t: number; x: number; y: number; both: boolean; color: string }) {
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const q = (t - 100 - i * 130) / 6400;
        if (q <= 0 || q >= 1) return null;
        const wing = Math.sin(t * 0.014 + i * 1.7) * 11, s = 0.75 + rnd(i, 1, 9) * 0.6;
        return <path key={i} transform={"translate(" + f1(x + (i % 4 || !both ? 1 : -1) * Math.pow(q, 0.9) * (300 + rnd(i, 2, 9) * 480) + i * 14) + " " + f1(y - Math.sin(q * 1.6) * (90 + rnd(i, 3, 9) * 170)) + ") scale(" + s.toFixed(2) + ")"} d={"M-26 " + f1(-wing) + "Q-12 " + f1(-9 - wing * 0.4) + " 0 0Q12 " + f1(-9 - wing * 0.4) + " 26 " + f1(-wing) + "Q12 " + f1(-3 - wing * 0.2) + " 0 6Q-12 " + f1(-3 - wing * 0.2) + " -26 " + f1(-wing) + "Z"} fill={color} opacity={(clamp(q * 8) * clamp((1 - q) * 5)).toFixed(3)} />;
      })}
    </>
  );
}

/* ------------------------------------------------------------------ *
 * Phulkari: diamonds of satin stitches, as they are counted on the cloth
 * ------------------------------------------------------------------ */

/** The stitches of one diamond: `a` wide and `b` tall (half sizes), its up direction turned to `r` radians. */
const diamond = (x: number, y: number, a: number, b: number, n: number, r = -Math.PI / 2) =>
  Array.from({ length: n }, (_, j) => {
    const u = ((j + 0.5) / n) * 2 - 1, l = b * (1 - Math.abs(u)) + 1, c = Math.cos(r), s = Math.sin(r);
    const px = x - s * u * a, py = y + c * u * a;
    return "M" + f1(px - c * l) + " " + f1(py - s * l) + "L" + f1(px + c * l) + " " + f1(py + s * l);
  });
type Thread = { c: string; d: string[] };
const SECTORS = 14;
/** One of the fourteen parts of the round phulkari: two large diamonds, the small ones between them, the edge. */
const sector = (i: number): Thread[] => {
  const at = (q: number, R: number, a: number, b: number, n: number) => { const th = ((i + q) / SECTORS) * Math.PI * 2 - Math.PI / 2; return diamond(Math.cos(th) * R, Math.sin(th) * R, a, b, n, th); };
  return [
    { c: SILK[0], d: at(0.25, 303, 33, 37, 13) }, { c: SILK[1], d: at(0.75, 303, 33, 37, 13) },
    { c: SILK[2], d: at(0.25, 303, 19, 21, 8) }, { c: SILK[0], d: at(0.75, 303, 19, 21, 8) },
    { c: SILK[3], d: [...at(0.25, 303, 8, 9, 4), ...at(0, 336, 20, 15, 8), ...at(0.5, 336, 20, 15, 8)] },
    { c: SILK[2], d: [...at(0.75, 303, 8, 9, 4), ...at(0, 270, 17, 15, 7), ...at(0.5, 270, 17, 15, 7)] },
    { c: SILK[4], d: Array.from({ length: 10 }, (_, j) => { const a = ((i + j / 10) / SECTORS) * Math.PI * 2 - Math.PI / 2; return "M" + f1(Math.cos(a) * 246) + " " + f1(Math.sin(a) * 246) + "L" + f1(Math.cos(a + 0.03) * 246) + " " + f1(Math.sin(a + 0.03) * 246); }) },
  ];
};
const GUIDE = many(SECTORS * 2, (i) => { const at = (q: number, R: number) => { const a = ((i + q) / (SECTORS * 2)) * Math.PI * 2 - Math.PI / 2; return f1(Math.cos(a) * R) + " " + f1(Math.sin(a) * R); }; return "M" + at(0, 303) + "L" + at(0.5, 340) + "L" + at(1, 303) + "L" + at(0.5, 266) + "Z"; });
/** `q` 0..1 is how much of it is sewn. */
const Sewn = React.memo(function Sewn({ i, q }: { i: number; q: number }) {
  const s = React.useMemo(() => sector(i), [i]);
  return <>{s.map((x, j) => <path key={j} d={x.d.slice(0, Math.ceil(x.d.length * q)).join("")} stroke={x.c} />)}</>;
});

/** The date in a round phulkari that is embroidered as we watch, a needle going round it. */
function Medallion({ t, size, children }: { t: number; size: number; children: React.ReactNode }) {
  const come = tw(t, 0, 1200, E.outCubic), sew = tw(t, 250, 3400, E.inOutQuad) * SECTORS;
  const a = (sew / SECTORS) * Math.PI * 2 - Math.PI / 2, dip = Math.sin(t * 0.021) * 26, R = 303 + dip;
  const nx = Math.cos(a) * R, ny = Math.sin(a) * R, tx = -Math.sin(a), ty = Math.cos(a);
  return (
    <div style={{ position: "relative", flex: "0 0 auto", width: size, height: size, opacity: clamp(come * 1.8), transform: "scale(" + mix(come, 0.86, 1).toFixed(4) + ")" }}>
      <svg width={size} height={size} viewBox="-366 -366 732 732" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <Grad round id="au-cloth" stops={[[0, "#A32A3C"], [0.7, CLOTH], [1, CLOTH2]]} />
          <Grad round id="au-aura" stops={[[0.6, "#FFD0A6", 0.5], [1, "#FFD0A6", 0]]} />
        </defs>
        <circle r={500} fill="url(#au-aura)" />
        <path d={many(56, (i) => { const b = (i / 56) * Math.PI * 2; return disc(Math.cos(b) * 354, Math.sin(b) * 354, 13); })} fill="#E9B440" />
        <circle r={356} fill="#C98A22" />
        <circle r={351} fill="url(#au-cloth)" />
        {/* the pattern marked on the cloth before it is sewn */}
        <path d={GUIDE} fill="none" stroke="#FFE9C4" strokeOpacity={0.34} strokeWidth={1.8} strokeDasharray="5 5" />
        <g strokeWidth={4.7} fill="none">
          {Array.from({ length: SECTORS }, (_, i) => { const q = clamp(sew - i); return q ? <Sewn key={i} i={i} q={Math.ceil(q * 26) / 26} /> : null; })}
        </g>
        {sew > 0 && sew < SECTORS ? (
          <g fill="none" strokeLinecap="round">
            <path d={"M" + f1(nx) + " " + f1(ny) + "Q" + f1(nx * 1.12 - tx * 40) + " " + f1(ny * 1.12 - ty * 40) + " " + f1(Math.cos(a - 0.12) * 303) + " " + f1(Math.sin(a - 0.12) * 303)} stroke={SILK[Math.floor(sew) % 3]} strokeWidth={3.4} />
            <path d={"M" + f1(nx) + " " + f1(ny) + "l" + f1(tx * 66 + Math.cos(a) * 14) + " " + f1(ty * 66 + Math.sin(a) * 14)} stroke="#FFF9E6" strokeWidth={5.5} />
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", transform: "scale(" + (size / 710).toFixed(3) + ")" }}>{children}</div>
    </div>
  );
}

/** A rectangular phulkari, w x h, with a border `b` wide round the photo, and tassels. */
const Phulkari = React.memo(function Phulkari({ w, h, b }: { w: number; h: number; b: number }) {
  const spots: [number, number, number][] = [];
  const nx = Math.round((w - b) / (b * 0.86)), ny = Math.round((h - b) / (b * 0.86));
  for (let i = 0; i <= nx; i++) for (const y of [b / 2, h - b / 2]) spots.push([b / 2 + (i * (w - b)) / nx, y, i]);
  for (let i = 1; i < ny; i++) for (const x of [b / 2, w - b / 2]) spots.push([x, b / 2 + (i * (h - b)) / ny, i]);
  const by = (f: (s: [number, number, number]) => string[], even?: number) => spots.filter((s) => even === undefined || s[2] % 2 === even).flatMap(f).join("");
  const mid = (x: number, y: number) => (x < b || x > w - b ? [0, 1] : [1, 0]);
  return (
    <svg width={w} height={h + 70} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {Array.from({ length: Math.round(w / 40) }, (_, i, a = Math.round(w / 40)) => { const x = ((i + 0.5) * w) / a; return <path key={i} d={"M" + f1(x) + " " + (h - 4) + "v18M" + f1(x - 8) + " " + (h + 44) + "q-2 -30 8 -34q10 4 8 34M" + f1(x) + " " + (h + 12) + "v32"} stroke={SILK[i % 4]} strokeWidth={6} strokeLinecap="round" fill="none" />; })}
      <rect width={w} height={h} rx={4} fill={CLOTH} />
      <rect x={5} y={5} width={w - 10} height={h - 10} fill="none" stroke="#E9B440" strokeWidth={6} />
      <g strokeWidth={4.2} fill="none">
        <path d={by(([x, y]) => diamond(x, y, b * 0.36, b * 0.36, 11), 0)} stroke={SILK[0]} />
        <path d={by(([x, y]) => diamond(x, y, b * 0.36, b * 0.36, 11), 1)} stroke={SILK[1]} />
        <path d={by(([x, y]) => diamond(x, y, b * 0.19, b * 0.19, 6))} stroke={SILK[2]} />
        <path d={by(([x, y]) => { const [dx, dy] = mid(x, y), g = b * 0.43; return [...diamond(x + dx * g + dy * b * 0.33, y + dy * g + dx * b * 0.33, b * 0.12, b * 0.12, 4), ...diamond(x + dx * g - dy * b * 0.33, y + dy * g - dx * b * 0.33, b * 0.12, b * 0.12, 4)]; })} stroke={SILK[3]} />
      </g>
      <rect x={b - 5} y={b - 5} width={w - b * 2 + 10} height={h - b * 2 + 10} fill="none" stroke="#E9B440" strokeWidth={10} />
    </svg>
  );
});

/** Two marble pillars under a cusped arch, w x h; the pillars' middles are 62 px in. */
const Pillars = React.memo(function Pillars({ w, h, p }: { w: number; h: number; p: Paint }) {
  const n = 11, at = (i: number) => { const a = Math.PI * (i / n); return f1(w / 2 - Math.cos(a) * (w / 2 - 98)) + " " + f1(268 - Math.pow(Math.sin(a), 0.8) * 150); };
  const arch = "M98 268" + many(n, (i) => "A" + f1(w / 21) + " " + f1(w / 24) + " 0 0 1 " + at(i + 1));
  const one = (x: number) => (
    <g key={x} transform={"translate(" + x + " 0)"}>
      <path d={"M-30 250H30L34 " + (h - 150) + "H-34Z"} fill="url(#au-pil)" />
      <path d={[-18, -6, 6, 18].map((q) => "M" + q + " 292L" + q * 1.14 + " " + (h - 170)).join("")} stroke={p.deep} strokeOpacity={0.45} strokeWidth={3} />
      {/* lotus capital, pot base */}
      <path d={"M-32 296Q-50 268 -44 250H44Q50 268 32 296Z M-34 " + (h - 156) + "C-60 " + (h - 136) + " -62 " + (h - 88) + " -36 " + (h - 66) + "H36C62 " + (h - 88) + " 60 " + (h - 136) + " 34 " + (h - 156) + "Z"} fill="url(#au-pil)" />
      <path d={many(4, (i) => "M" + (-40 + i * 20) + " 252q3 30 10 40q7 -10 10 -40Z") + many(5, (i) => "M" + (-45 + i * 18) + " " + (h - 72) + "q0 -38 9 -52q9 14 9 52Z")} fill={p.lit} stroke={p.shade} strokeWidth={2.5} />
      <path d={box(-38, 292, 76, 9) + box(-42, h - 166, 84, 11) + box(-48, h - 70, 96, 16) + box(-60, h - 54, 120, 24) + box(-70, h - 30, 140, 30)} fill={p.stone} />
      <path d={box(-38, 292, 76, 3) + box(-42, h - 166, 84, 4) + box(-60, h - 54, 120, 5) + box(-70, h - 30, 140, 6)} fill={p.trim} />
      <path d={many(5, (i) => gemAt(-48 + i * 24, h - 11, 6))} fill={p.gold} />
    </g>
  );
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs><Grad id="au-pil" stops={[[0, p.shade], [0.3, p.stone], [0.7, p.lit], [1, p.shade]]} /></defs>
      <path fillRule="evenodd" d={box(20, 40, w - 40, 228) + arch + "Z"} fill="url(#au-wall)" />
      <path d={arch} fill="none" stroke={p.trim} strokeWidth={9} />
      <path d={arch} fill="none" stroke={p.gold} strokeWidth={3} />
      {/* inlaid flowers beside the arch */}
      {[100, w - 100].map((x) => [0, 72, 144, 216, 288].map((a) => <path key={x + "" + a} transform={"translate(" + x + " 118) rotate(" + a + ")"} d="M0 -5Q-13 -22 0 -34Q13 -22 0 -5Z" fill={a % 144 ? SILK[0] : SILK[1]} />))}
      <path d={[100, w - 100].map((x) => disc(x, 118, 6)).join("")} fill={SILK[2]} />
      <path d={knobs(26, 22, w - 52, Math.round(w / 52))} fill={p.stone} />
      <path d={box(0, 20, w, 10)} fill={p.trim} />
      <path d={box(8, 30, w - 16, 22)} fill={p.stone} />
      <path d={box(20, 52, w - 40, 7)} fill={p.deep} fillOpacity={0.5} />
      <path d={many(Math.round(w / 40), (i) => gemAt(28 + (i * (w - 56)) / (Math.round(w / 40) - 1), 41, 7))} fill={p.gold} />
      {[62, w - 62].map(one)}
    </svg>
  );
});

/* ------------------------------------------------------------------ *
 * The couple from behind, 780 x 820, feet at y = 790
 * ------------------------------------------------------------------ */

const cubic = (a: number[], q: number) => { const m = 1 - q, k = [m * m * m, 3 * m * m * q, 3 * m * q * q, q * q * q]; return [0, 1].map((o) => k[0] * a[o] + k[1] * a[2 + o] + k[2] * a[4 + o] + k[3] * a[6 + o]); };
const gemAt = (x: number, y: number, s: number) => "M" + f1(x) + " " + f1(y - s) + "L" + f1(x + s) + " " + f1(y) + "L" + f1(x) + " " + f1(y + s) + "L" + f1(x - s) + " " + f1(y) + "Z";
const HEM = Array.from({ length: 9 }, (_, i) => cubic([84, 618, 160, 664, 250, 664, 326, 618], i / 8));
/** The right side of her dupatta: over the head, the shoulder, the arm, down to the hem. The left is its mirror. */
const SIDE = [[253, 186, 255, 214, 268, 230, 284, 252], [284, 252, 302, 276, 302, 320, 307, 360], [307, 360, 318, 460, 338, 550, 346, 640]];
const EDGE = [0, 1].map((m) => SIDE.flatMap((e, j) => Array.from({ length: [4, 5, 12][j] }, (_, i) => cubic(e, i / [4, 5, 12][j]))).map(([x, y]) => [m ? 410 - x + 9 : x - 9, y]));
const sideD = (m: number) => { const X = (x: number) => (m ? 410 - x : x); return SIDE.map((e) => "C" + X(e[2]) + " " + e[3] + " " + X(e[4]) + " " + e[5] + " " + X(e[6]) + " " + e[7]).join(""); };
const VEIL_PATH = "M205 120C232 120 255 138 253 186" + sideD(0) + "Q205 704 64 640C72 550 92 460 103 360C108 320 108 276 126 252C142 230 155 214 157 186C155 138 178 120 205 120Z";

/** Her dupatta over the head, bordered with phulkari. It never changes, so the breeze can move it in one step. */
const Dupatta = React.memo(function Dupatta({ p }: { p: Paint }) {
  const c = p.veilCloth;
  return (
    <>
      <path d={VEIL_PATH} fill="url(#au-dup)" />
      <path d="M186 132C172 260 152 440 138 640M205 124C204 280 196 460 190 664M224 132C242 270 262 450 276 646M172 168C164 240 134 300 124 470M238 168C246 240 276 300 286 470" fill="none" stroke={c[2]} strokeWidth={7} strokeOpacity={0.42} strokeLinecap="round" />
      <path d="M195 128C188 270 172 450 162 650M234 142C254 270 282 450 306 640" fill="none" stroke="#FFD9A8" strokeWidth={3.5} strokeOpacity={0.4} />
      <path d={many(17, (i) => { const r = Math.floor(i / 3), q = (i % 3) - 1; return gemAt(205 + q * (24 + r * 13) + (r % 2 ? 9 : -3), 268 + r * 54, 6.5); })} fill={SILK[2]} />
      {/* the border */}
      <path d="M71 586Q205 648 339 586L346 640Q205 704 64 640Z" fill={CLOTH2} />
      <path d={"M" + EDGE.map((e) => e.map((q) => f1(q[0]) + " " + f1(q[1])).join("L")).join("M")} fill="none" stroke={CLOTH2} strokeWidth={19} />
      <path d={HEM.map((q, i) => (i % 2 ? "" : gemAt(q[0], q[1], 21))).join("") + EDGE.map((e) => e.map((q, i) => (i % 2 ? gemAt(q[0], q[1], 8.5) : "")).join("")).join("")} fill={SILK[1]} />
      <path d={HEM.map((q, i) => (i % 2 ? gemAt(q[0], q[1], 21) : "")).join("") + EDGE.map((e) => e.map((q, i) => (i % 2 ? "" : gemAt(q[0], q[1], 8.5))).join("")).join("")} fill={SILK[0]} />
      <path d={HEM.map((q) => gemAt(q[0], q[1], 11)).join("") + EDGE.map((e) => e.map((q) => gemAt(q[0], q[1], 4)).join("")).join("")} fill={SILK[2]} />
      <path d={HEM.map((q) => gemAt(q[0], q[1], 4.5)).join("") + HEM.slice(1).map((q, i) => gemAt((q[0] + HEM[i][0]) / 2, (q[1] + HEM[i][1]) / 2 - 17, 6) + gemAt((q[0] + HEM[i][0]) / 2, (q[1] + HEM[i][1]) / 2 + 17, 6)).join("")} fill={SILK[3]} />
      <path d="M71 586Q205 648 339 586M64 640Q205 704 346 640" fill="none" stroke={p.gold} strokeWidth={6} />
      <path d={VEIL_PATH.slice(0, VEIL_PATH.indexOf("Q"))} fill="none" stroke={p.gold} strokeWidth={4.5} />
      <path d="M64 640C72 550 92 460 103 360C108 320 108 276 126 252C142 230 155 214 157 186C155 138 178 120 205 120" fill="none" stroke={p.gold} strokeWidth={4.5} />
    </>
  );
});

const SKIN = "#B0714A", SKIN2 = "#8E5434";
/** Everything of the two that stands still: her skirt, and all of him but the palla. */
const Standing = React.memo(function Standing({ p }: { p: Paint }) {
  const T0 = p.turban, G = p.gold;
  return (
    <>
      {/* her skirt */}
      <path d="M150 470H260C300 560 346 680 372 776Q205 822 38 776C64 680 110 560 150 470Z" fill="url(#au-skirt)" />
      <path d="M172 560C150 640 122 710 104 792M196 560C190 650 180 730 172 802M218 560C224 650 236 730 244 802M242 560C262 640 292 710 310 790" fill="none" stroke={G} strokeOpacity={0.4} strokeWidth={3} />
      <path d="M38 776Q205 822 372 776L360 736Q205 780 50 736Z" fill={G} />
      <path d={many(15, (i) => { const x = 58 + i * 21, k = 1 - Math.pow((i - 7) / 7.6, 2); return gemAt(x, 757 + k * 22, 9); })} fill={p.skirt[1]} />
      <path d="M52 730Q205 774 358 730" fill="none" stroke={G} strokeWidth={3} />
      <g transform="translate(528 0)">
        {/* legs and juttis */}
        <path d="M-54 610L-46 766H-12L-3 620Z M3 620L12 766H46L54 610Z" fill="#EADBC0" />
        <path d="M-48 700H-14M-47 722H-13M-46 744H-13M14 700H48M13 722H47M13 744H46" stroke="#C4AE88" strokeWidth={3} />
        <path d="M-56 778Q-52 758 -28 760Q-8 762 -9 782Q-34 792 -56 778Z M9 782Q8 762 28 760Q52 758 56 778Q34 792 9 782Z" fill={p.palla[2]} stroke={G} strokeWidth={3} />
        {/* arms: the near one hangs, the other holds the kirpan */}
        <path d="M-73 196C-102 214 -110 280 -111 336C-111 380 -106 408 -98 432L-66 428C-68 398 -66 372 -62 340L-46 220Z" fill="url(#au-coat)" />
        <path d="M-99 418L-66 414L-65 432L-97 437Z" fill={G} />
        <path d="M-96 436Q-98 466 -88 474Q-72 476 -66 458L-66 432Z" fill={SKIN} />
        {/* the achkan */}
        <path d="M-37 176Q0 162 37 176Q74 184 78 208L68 366Q78 500 92 640Q0 664 -92 640Q-78 500 -68 366L-78 208Q-74 184 -37 176Z" fill="url(#au-coat)" />
        <path d="M0 178V470M0 470L-9 650M0 470L9 650" fill="none" stroke="#B4935F" strokeWidth={2.6} opacity={0.75} />
        <path d="M-60 400C-64 480 -72 560 -78 628M60 400C64 480 72 560 78 628" fill="none" stroke="#B4935F" strokeWidth={2.4} opacity={0.4} />
        <path d="M-92 640Q0 664 92 640L89 610Q0 634 -89 610Z" fill={G} />
        <path d={many(9, (i) => gemAt(-74 + i * 18.5, 626 + (1 - Math.pow((i - 4) / 4.4, 2)) * 11, 6))} fill={T0[1]} />
        <path d={many(20, (i) => { const r = Math.floor(i / 4), c = i % 4; return gemAt(-49 + c * 32 + (r % 2 ? 6 : -4), 428 + r * 36, 5.5); })} fill={G} fillOpacity={0.8} />
        {/* the sash */}
        <path d="M-69 346Q0 362 69 346L71 392Q0 408 -71 392Z" fill={T0[1]} />
        <path d="M-69 358Q0 374 69 358M-70 374Q0 390 70 374" fill="none" stroke={T0[2]} strokeWidth={3.5} opacity={0.7} />
        <path d="M-69 346Q0 362 69 346M-71 392Q0 408 71 392" fill="none" stroke={G} strokeWidth={4} />
        {/* the kirpan in its scabbard, held at his side */}
        <path d="M94 446C104 540 126 622 172 704L189 692C152 614 134 532 126 440Z" fill={T0[2]} />
        <path d="M102 446C112 536 134 616 176 692" fill="none" stroke={T0[0]} strokeWidth={4} opacity={0.8} />
        <path d="M94 446L126 440L129 468L97 474Z M152 664L172 653L190 690Q184 712 178 716Q170 708 152 664Z M112 556L138 550L141 562L115 569Z" fill={G} />
        <path d="M100 440L122 436L115 384L101 386Z" fill="#F6DFA4" />
        <path d="M84 440Q110 422 138 432L136 442Q110 436 88 449Z M96 388Q106 374 122 382L119 392Q108 386 98 394Z" fill={G} />
        <path d="M136 436C146 412 138 392 120 386" fill="none" stroke={G} strokeWidth={5} />
        <path d={disc(106, 371, 8)} fill={G} />
        <path d="M71 194C100 212 120 280 124 336C126 372 122 400 116 424L84 418C88 392 86 368 80 336L58 226Z" fill="url(#au-coat)" />
        <path d="M84 404L119 410L115 428L82 422Z" fill={G} />
        <path d="M84 424Q82 446 92 458L128 452Q134 440 128 432Q118 436 114 428Z" fill={SKIN} />
        <path d="M100 456L98 440M110 454L108 438M119 452L117 437" stroke={SKIN2} strokeWidth={2.5} />
        {/* neck, collar, turban */}
        <path d="M-23 136H23V180Q0 192 -23 180Z" fill={SKIN2} />
        <path d="M-44 188Q0 160 44 188L38 168Q0 150 -38 168Z" fill="#FBEFD6" stroke={G} strokeWidth={3} />
        <path d="M-63 116C-78 66 -50 16 0 12C50 16 78 66 63 116C54 142 24 152 0 152C-24 152 -54 142 -63 116Z" fill="url(#au-turban)" />
        {/* its folds: one side laid over the other */}
        <clipPath id="au-tc"><path d="M-63 116C-78 66 -50 16 0 12C50 16 78 66 63 116C54 142 24 152 0 152C-24 152 -54 142 -63 116Z" /></clipPath>
        <g clipPath="url(#au-tc)">
        <path d="M64 112C44 132 18 138 -10 128M68 94C48 116 20 122 -16 108M69 76C50 98 22 104 -20 88M66 58C48 80 22 84 -22 68M58 42C42 60 18 64 -22 50" fill="none" stroke={T0[2]} strokeWidth={4} opacity={0.55} strokeLinecap="round" />
        <path d="M-60 118C-40 138 -8 146 26 144C16 120 14 64 34 22C24 14 10 12 0 12C-50 16 -76 66 -60 118Z" fill={T0[0]} />
        <path d="M-64 104C-44 124 -14 132 22 130M-68 86C-48 108 -16 114 19 110M-68 68C-50 90 -18 96 18 90M-62 50C-46 70 -16 76 20 68M-50 32C-34 50 -10 54 26 44" fill="none" stroke={T0[2]} strokeWidth={4} opacity={0.6} strokeLinecap="round" />
        <path d="M26 144C16 120 14 64 34 22" fill="none" stroke={T0[2]} strokeWidth={5} opacity={0.7} />
        </g>
      </g>
    </>
  );
});

/** Bride and groom on the walkway. The palla goes from his shoulder, across his back, into her hand. */
function Couple({ t, w, p, day }: { t: number; w: number; p: Paint; day: boolean }) {
  const s = Math.sin(t / 1300) * 5, G = p.gold, pull = tw(t, 700, 1500, E.outBack); // the cloth comes up into her hand
  const dip = mix(pull, 60, 0) + s;
  const swag = "M560 172C524 240 478 296 436 334C416 362 " + f1(410) + " " + f1(452 + dip) + " 380 " + f1(474 + dip) + " C360 " + f1(484 + dip) + " 346 462 344 424L318 434C322 520 344 " + f1(566 + dip) + " 382 " + f1(556 + dip) + "C430 " + f1(546 + dip) + " 436 436 464 402C508 360 578 292 607 206Z";
  const tail = "M300 430L330 426C342 480 " + f1(352 + s) + " 560 " + f1(364 + s * 1.8) + " 646L" + f1(296 + s * 1.8) + " 654C" + f1(300 + s) + " 570 298 500 300 430Z";
  return (
    <svg width={w} height={(w * 820) / 780} viewBox="0 0 780 820" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <Grad id="au-coat" stops={[[0, "#C3A98A"], [0.4, "#EFDFC2"], [0.78, "#FFF7E4"], [1, "#E3CDA6"]]} />
        <Grad id="au-turban" stops={even([p.turban[1], p.turban[0]])} />
        <Grad id="au-skirt" stops={[[0, p.skirt[1]], [0.5, p.skirt[0]], [0.75, p.skirt[0]], [1, p.skirt[1]]]} />
        <Grad id="au-dup" stops={[[0, p.veilCloth[2]], [0.45, p.veilCloth[1]], [0.8, p.veilCloth[0]], [1, p.veilCloth[1]]]} />
        <Grad id="au-palla" stops={[[0, p.palla[1]], [0.45, p.palla[0]], [1, p.palla[1]]]} />
      </defs>
      <ellipse cx={375} cy={792} rx={350} ry={20} fill="#0B1230" opacity={day ? 0.18 : 0.34} />
      <Standing p={p} />
      <g transform="translate(17 2)">
      <path d={tail} fill="url(#au-palla)" />
      <path d={"M312 440C322 510 " + f1(318 + s) + " 580 " + f1(316 + s * 1.8) + " 650M322 440C334 510 " + f1(340 + s) + " 580 " + f1(342 + s * 1.8) + " 648"} fill="none" stroke={p.palla[2]} strokeWidth={4} opacity={0.6} />
      <g transform={"translate(" + f1(s * 1.8) + " 0)"}>
        <path d="M296 612L359 604L364 646L296 654Z" fill={G} />
        <path d={many(4, (i) => gemAt(306 + i * 16, 633 - i * 1.6, 7))} fill={p.turban[1]} />
        <path d={many(9, (i) => "M" + f1(299 + i * 7.8) + " " + f1(653 - i) + "l1 26")} stroke={p.palla[1]} strokeWidth={4} strokeLinecap="round" />
      </g>
      </g>
      <path d={swag} fill="url(#au-palla)" />
      <path d={"M578 180C540 252 492 306 448 344C426 374 " + f1(424) + " " + f1(478 + dip) + " 382 " + f1(500 + dip) + "C354 " + f1(512 + dip) + " 338 474 336 430M594 190C556 268 500 326 456 372C430 402 " + f1(430) + " " + f1(508 + dip) + " 382 " + f1(530 + dip) + "C346 " + f1(538 + dip) + " 330 490 327 434"} fill="none" stroke={p.palla[2]} strokeWidth={4.5} opacity={0.55} />
      <path d={swag.slice(0, swag.indexOf("L318"))} fill="none" stroke={G} strokeWidth={6} />
      <path d={"M318 434C322 520 344 " + f1(566 + dip) + " 382 " + f1(556 + dip) + "C430 " + f1(546 + dip) + " 436 436 464 402C508 360 578 292 607 206"} fill="none" stroke={G} strokeWidth={6} />
      {/* the bride: dupatta in the breeze, then the arm that holds the palla */}
      <path d="M270 244C306 262 330 310 334 366L298 380C294 340 280 300 262 280Z" fill="url(#au-skirt)" />
      <path d="M294 366L334 352L336 370L298 384Z" fill={G} />
      <g transform={"translate(0 186) skewX(" + (-s * 0.13).toFixed(3) + ") translate(0 -186)"}><Dupatta p={p} /></g>
      <path d="M300 380L334 368C338 388 342 402 346 416L322 432C312 416 304 400 300 380Z" fill={SKIN} />
      <path d="M302 387L336 376M305 396L338 385M308 405L341 393M313 415L343 402" stroke="#D3122F" strokeWidth={6} />
      <path d="M299 378L334 366M317 424L345 410" stroke={G} strokeWidth={5} />
      <path d="M316 436Q316 418 334 412Q352 410 354 426Q356 444 340 448Q322 450 316 436Z" fill={SKIN} />
      <path d="M326 447L324 432M336 448L334 431M346 444L344 430" stroke={SKIN2} strokeWidth={2.5} />
      {/* kalire at her wrist */}
      <g transform={"translate(312 424) rotate(" + f1(s * 1.6) + ")"} fill={G}>
        <path d="M0 0L-7 22M0 0L6 26" stroke={G} strokeWidth={2.5} />
        <path d="M-17 36Q-15 20 -7 20Q2 20 3 36Z M-4 42Q-2 25 6 25Q15 25 17 42Z" />
        <path d={disc(-13, 42, 3) + disc(-7, 43, 3) + disc(-1, 42, 3) + disc(1, 48, 3) + disc(7, 49, 3) + disc(13, 48, 3)} />
      </g>
      {/* the sun on their right shoulders */}
      <path d="M591 116C606 66 578 28 540 15M602 200C630 220 648 282 652 336M253 186C255 214 268 230 284 252" fill="none" stroke={p.sun[1]} strokeWidth={4.5} strokeOpacity={0.8} strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Small drawings for the day's plan, 140 x 140 about 0,0
 * ------------------------------------------------------------------ */

function PlanIcon({ of, t, p }: { of: string; t: number; p: Paint }) {
  const w = of.toLowerCase();
  if (/milni|baraat|welcome/.test(w)) {
    // two garlands, one for each family
    const loop = (x: number, c: string[], r: number) => (
      <g transform={"translate(" + x + " -46) rotate(" + f1(r + Math.sin(t / 700 + x) * 2.5) + ")"}>
        {Array.from({ length: 17 }, (_, i) => { const a = i / 16, side = a < 0.36 || a > 0.64, q = Math.PI * clamp((a - 0.36) / 0.28); return <circle key={i} cx={f1(-Math.cos(q) * 24)} cy={f1(side ? Math.min(a, 1 - a) * 172 : 62 + Math.sin(q) * 24)} r={8.4} fill={c[i % 2]} />; })}
        <circle cy={96} r={9} fill={SILK[0]} />
      </g>
    );
    return <>{loop(-19, ["#FF8A1C", "#FFB52E"], 7)}{loop(19, ["#FFC928", "#FFF3D6"], -7)}</>;
  }
  if (/laa?va+n|anand|ceremony|karaj/.test(w))
    // steps going down to the water
    return (
      <>
        {[0, 1, 2, 3].map((i) => <g key={i}><path d={box(-30 - i * 10, -46 + i * 17, 60 + i * 20, 8)} fill={p.trim} /><path d={box(-30 - i * 10, -38 + i * 17, 60 + i * 20, 9)} fill={p.shade} /></g>)}
        {[0, 1, 2].map((i) => <path key={i} transform={"translate(" + f1(Math.sin(t / 700 + i) * 5) + " " + (34 + i * 12) + ")"} d={"M" + (-54 + i * 11) + " 0q13 -8 26 0t26 0t26 0" + (i < 2 ? "t" + (26 - i * 8) + " 0" : "")} fill="none" stroke={i % 2 ? "#BFE0F2" : "#7DB8DC"} strokeWidth={5} strokeLinecap="round" />)}
      </>
    );
  if (/langar|lunch|meal|breakfast|dinner|tea/.test(w))
    // a row of plates, all alike
    return (
      <>
        <path d="M-60 44L-34 -44H34L60 44Z" fill={CLOTH} />
        <path d="M-52 44L-29 -44M52 44L29 -44" stroke={SILK[2]} strokeWidth={4} />
        {[[-28, 0.55], [-3, 0.78], [29, 1.02]].map(([y, s], i) => (
          <g key={i} transform={"translate(0 " + y + ") scale(" + s + ")"}>
            <ellipse cy={3} rx={41} ry={15} fill="#8D99A8" /><ellipse rx={41} ry={14.5} fill="#E9EEF3" /><ellipse rx={34} ry={11} fill="#C3CDD8" />
            <ellipse cx={-14} cy={1} rx={14} ry={6} fill="#E8B968" /><ellipse cx={11} cy={-4} rx={9} ry={4.4} fill="#E09A1E" /><ellipse cx={18} cy={3} rx={9} ry={4.2} fill="#FFFFFF" />
          </g>
        ))}
      </>
    );
  return <g strokeWidth={5} fill="none"><path d={diamond(0, 0, 46, 46, 15).join("")} stroke={SILK[0]} /><path d={diamond(0, 0, 25, 25, 8).join("")} stroke={SILK[2]} /></g>;
}

/* ------------------------------------------------------------------ *
 * The mustard fields the invite ends in
 * ------------------------------------------------------------------ */

const FieldStill = React.memo(function FieldStill({ W, h, cx, p }: { W: number; h: number; cx: number; p: Paint }) {
  const top = (x: number) => 26 - Math.sin((x / W) * Math.PI * 1.3 + 0.5) * 14;
  const tuft = (x: number, y: number, r: number) => "M" + f1(x - r * 1.7) + " " + f1(y) + "q" + f1(r * 1.7) + " " + f1(-r * 1.9) + " " + f1(r * 3.4) + " 0q" + f1(-r * 1.7) + " " + f1(r * 0.9) + " " + f1(-r * 3.4) + " 0Z";
  const dots = (n: number, k: number, r0: number, r1: number) => many(n, (i) => {
    const q = Math.pow((i + rnd(i, k, 2)) / n, 1.6), x = rnd(i, k + 1, 2) * W, path = 26 + q * 190;
    return Math.abs(x - cx) < path * 0.9 ? "" : tuft(x, top(x) + 8 + q * (h - 30), mix(q, r0, r1) * (0.7 + rnd(i, k + 2, 2) * 0.6));
  });
  return (
    <g>
      <path d={"M0 " + (h + 4) + "V" + f1(top(0)) + many(12, (i) => "L" + f1(((i + 1) * W) / 12) + " " + f1(top(((i + 1) * W) / 12))) + "V" + (h + 4) + "Z"} fill="url(#au-crop)" />
      <path d={"M" + f1(cx - 24) + " " + f1(top(cx) + 2) + "Q" + f1(cx + 40) + " " + f1(h * 0.4) + " " + f1(cx - 150) + " " + (h + 4) + "H" + f1(cx + 170) + "Q" + f1(cx + 110) + " " + f1(h * 0.4) + " " + f1(cx + 24) + " " + f1(top(cx) + 2) + "Z"} fill="url(#au-path)" />
      <path d={"M" + f1(cx - 10) + " " + f1(top(cx) + 6) + "Q" + f1(cx + 48) + " " + f1(h * 0.42) + " " + f1(cx - 66) + " " + (h + 4) + "M" + f1(cx + 11) + " " + f1(top(cx) + 6) + "Q" + f1(cx + 92) + " " + f1(h * 0.42) + " " + f1(cx + 84) + " " + (h + 4)} fill="none" stroke="#A97F45" strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" />
      <path d={many(46, (i) => { const q = Math.pow((i + 0.5) / 46, 0.8); return tuft(cx + 34 * Math.sin(q * 3) + (rnd(i, 2, 7) - 0.5) * (30 + q * 230), top(cx) + 14 + q * (h - 30), 1.6 + q * 5.5); })} fill={p.field[0]} />
      <path d={dots(260, 1, 3, 17)} fill={p.field[2]} opacity={0.7} />
      <path d={dots(330, 5, 3, 13)} fill={p.field[1]} />
      <path d={dots(520, 9, 2.4, 10)} fill={p.field[0]} />
      <path d={dots(170, 13, 1.4, 5)} fill="#FFF3A6" />
      {Array.from({ length: Math.round(W / 74) }, (_, i) => { const x = i * 74 + rnd(i, 8, 3) * 40; return Math.abs(x - cx) < 116 ? null : <g key={i} transform={"translate(" + f1(x) + " " + f1(h * (0.8 + rnd(i, 9, 3) * 0.08)) + ") scale(0.62)"}><Mustard h={150 + rnd(i, 7, 3) * 50} k={i + 40} p={p} /></g>; })}
    </g>
  );
});
/** One mustard plant, its foot at 0,0. */
const Mustard = React.memo(function Mustard({ h, k, p }: { h: number; k: number; p: Paint }) {
  const heads: number[][] = [[0, -h, 1], [-34, -h * 0.78, 0.8], [36, -h * 0.7, 0.82], [-18, -h * 0.55, 0.55]];
  return (
    <g>
      <path d={heads.map(([x, y], i) => (i ? "M0 " + f1(y * 0.72) + "Q" + f1(x * 0.8) + " " + f1(y * 0.8) + " " + x + " " + f1(y) : "M0 0Q" + (k % 2 ? 9 : -9) + " " + f1(y / 2) + " 0 " + f1(y))).join("")} fill="none" stroke="#5F7A2B" strokeWidth={6} strokeLinecap="round" />
      <path d={"M0 " + f1(-h * 0.2) + "Q-44 " + f1(-h * 0.3) + " -58 " + f1(-h * 0.2) + "Q-30 " + f1(-h * 0.12) + " 0 " + f1(-h * 0.16) + "Z M0 " + f1(-h * 0.36) + "Q40 " + f1(-h * 0.48) + " 56 " + f1(-h * 0.4) + "Q30 " + f1(-h * 0.3) + " 0 " + f1(-h * 0.32) + "Z"} fill="#6F8D34" />
      {[p.field[1], p.field[0], "#FFF0A0"].map((c, j) => (
        <path key={j} d={heads.map(([x, y, s], a) => many(j === 2 ? 5 : 9, (i) => { const r = rnd(i + a * 9, j + k, 6), b = rnd(i, a + j * 3 + k, 7) * 6.3; return disc(x + Math.cos(b) * r * 26 * s, y + Math.sin(b) * r * 30 * s, (j === 2 ? 3 : 9 - j) * s); })).join("")} fill={c} />
      ))}
    </g>
  );
});
function MustardField({ t, W, h, cx, lift, p }: { t: number; W: number; h: number; cx: number; lift: number; p: Paint }) {
  const up = tw(t, 0, 2200, E.outCubic), n = Math.round(W / 92);
  return (
    <svg width={W} height={h} viewBox={"0 0 " + W + " " + h} style={{ position: "absolute", left: 0, bottom: 0, overflow: "visible", transform: "translateY(" + f1((1 - up) * (h + 40)) + "px)" }}>
      <defs><Grad down id="au-crop" stops={[[0, p.field[0]], [0.35, p.field[1]], [1, p.field[2]]]} /><Grad down id="au-path" stops={[[0, "#F6DBA2"], [1, "#C39A5E"]]} /><Grad down id="au-low" stops={[[0, p.glow, 0.55], [1, p.glow, 0]]} /></defs>
      <FieldStill W={W} h={h} cx={cx} p={p} />
      <path d={"M0 40Q" + W / 2 + " -6 " + W + " 52V" + f1(h * 0.55) + "H0Z"} fill="url(#au-low)" />
      {Array.from({ length: n }, (_, i) => {
        const x = ((i + 0.5) * W) / n, d = Math.abs(x - cx);
        return d < 130 ? null : <g key={i} transform={"translate(" + f1(x) + " " + f1(h + 26) + ") rotate(" + f1(Math.sin(t / 1000 + x / 260) * 2.6) + ")"}><Mustard h={Math.min(h * 0.62, 130 + d * 0.3 + rnd(i, 3, 3) * 60)} k={i} p={p} /></g>;
      })}
      {/* the wind lifts petals off the field; they fade before they reach the words */}
      {Array.from({ length: 26 }, (_, i) => {
        const q = ((t + rnd(i, 1, 12) * 5200) % 5200) / 5200, x = rnd(i, 2, 12) * W * 1.1 - W * 0.12;
        const o = clamp(q * 7) * clamp((1 - q) * 3) * clamp((t - 900) / 1500);
        return o ? <path key={i} transform={"translate(" + f1(x + q * 210 + Math.sin(t / 620 + i) * 24) + " " + f1(h * (0.25 + rnd(i, 3, 12) * 0.6) - q * lift) + ") rotate(" + f1(t / 9 + i * 57) + ") scale(" + f1(0.9 + rnd(i, 4, 12) * 0.9) + ")"} d="M-11 0Q-2 -10 11 -2Q3 9 -11 0Z" fill={["#FFD530", "#FFB01F", "#FFF0A8"][i % 3]} opacity={o.toFixed(2)} /> : null;
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The template
 * ------------------------------------------------------------------ */

/** The words' area: calm sky above the finial in 9:16, the left side above the water in 16:9. */
function Words({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) {
  return <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...(v ? { left: 50, right: 50, top: 130, height: H - 1112 - 130 } : { left: 70, width: 850, top: 40, height: 590 }) }}>{children}</div>;
}
/** Text that fills up to `rows` lines of `width` at most. */
const fit = (s: unknown, max: number, width: number, rows: number) => {
  const x = String(s ?? ""), long = Math.max(4, ...x.split(/\s+/).map((q) => q.length));
  return Math.floor(Math.min(max, width / (long * 0.62), rows === 1 ? width / (Math.max(4, x.length) * 0.56) : (width * rows * 0.86) / (Math.max(4, x.length) * 0.56)));
};

/** What anandUtsav draws; its fields, colours and sample text are in ../anand-utsav.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => <Place T={T} total={total} theme={theme} W={W} H={H} v={vertical} at={clock(data)} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme), day = theme.id === "basant", wide = S(960, 840);
    const body = (fs: number, more: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: fs, lineHeight: 1.32, ...more });
    const between = { in: { kind: "fade" as const, dur: 800 }, out: { kind: "fade" as const, dur: OUT } };
    const size = nameSize([data.groomName, data.brideName], S(132, 122), S(940, 830));
    const parents = (x: string, t: number, start: number) => (x ? <div style={body(Math.max(S(38, 36), fit(x, S(44, 42), wide, 1)), { lineHeight: 1.22, textWrap: "balance", ...fade(t, { start, dur: 900 }) })}>{x}</div> : null);
    const both = [data.groomName, data.brideName].map((x) => String(x || "").split(" ")[0]).join(" & ");
    const plan = lines(data.schedule).slice(0, 5).map((l) => l.split(/\s+[—–-]\s+/));

    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: LEN.title,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: OUT },
        render: ({ t, H }) => {
          const o = tw(t, 500, 1900, E.outCubic);
          return (
            <Words v={v} H={H} gap={S(4, 0)}>
              {data.showOnkar !== false ? (
                <div style={{ position: "relative", fontFamily: "var(--f-gurmukhi)", color: theme.accent, fontSize: S(250, 230), lineHeight: 1.28, opacity: o, transform: "scale(" + mix(o, 0.86, 1).toFixed(4) + ")" }}>
                  <div style={{ position: "absolute", left: "50%", top: "50%", width: 760, height: 760, margin: "-380px 0 0 -380px", background: "radial-gradient(circle," + p.glow + (day ? "" : "66") + " 0%," + p.glow + "22 40%," + p.glow + "00 68%)" }} />
                  <span style={{ position: "relative" }}>ੴ</span>
                </div>
              ) : null}
              {data.localTitle ? (
                <Headline t={t} theme={theme} v={v} start={1500} size={fit(data.localTitle, S(116, 104), wide, 1)} font="var(--f-gurmukhi)" lineHeight={1.5}>{data.localTitle}</Headline>
              ) : null}
            </Words>
          );
        },
      },
    ];

    if (lines(data.hosts).length || data.inviteLine)
      scenes.push({
        id: "families",
        label: "Families",
        duration: LEN.families,
        ...between,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(24, 22)}>
            <Kicker t={t} theme={theme} v={v} start={450} size={S(36, 32)} spacing="0.08em" color={theme.accent}>With the blessings of Waheguru</Kicker>
            <div>
              {lines(data.hosts).map((l, i) => <Headline key={i} t={t} theme={theme} v={v} start={600 + i * 200} size={Math.max(44, fit(l, S(78, 74), wide, 2) * (lines(data.hosts).length > 1 ? 0.76 : 1))} lineHeight={1.3} style={{ fontWeight: 600, textWrap: "balance" }}>{l}</Headline>)}
            </div>
            <DiamondRule t={t} start={900} width={S(320, 340)} color={theme.line} />
            {data.inviteLine ? <div style={body(S(50, 48), { maxWidth: S(800, 760), textWrap: "balance", ...rise(t, { start: 1100, dur: 1000, dist: 18 }) })}>{data.inviteLine}</div> : null}
          </Words>
        ),
      });

    scenes.push({
      id: "names",
      label: "The couple",
      duration: LEN.names,
      ...between,
      render: ({ t, H }) => {
        const up = tw(t, 0, 1500, E.outCubic), w = S(716, 520);
        return (
          <>
            <div style={{ position: "absolute", left: S(540, 1400) - w / 2, bottom: S(26, 12), opacity: clamp(up * 1.6), transform: "translateY(" + f1((1 - up) * 150) + "px)" }}>
              <Couple t={t} w={w} p={p} day={day} />
            </div>
            <Words v={v} H={H - S(24, 0)} gap={S(6, 10)}>
              <Headline t={t} theme={theme} v={v} start={400} size={size} lineHeight={1.3} style={{ fontWeight: 600 }}>{data.groomName}</Headline>
              {parents(data.groomParents, t, 900)}
              <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.accent, fontFamily: theme.fontDisplay, fontSize: S(56, 54), lineHeight: 1.15, ...fade(t, { start: 900, dur: 900 }) }}>
                <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />&amp;<span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
              </div>
              <Headline t={t} theme={theme} v={v} start={1050} size={size} lineHeight={1.3} style={{ fontWeight: 600 }}>{data.brideName}</Headline>
              {parents(data.brideParents, t, 1550)}
            </Words>
          </>
        );
      },
    });

    if (data.photo?.src)
      scenes.push({
        id: "photo",
        label: "Your photo",
        duration: LEN.photo,
        ...between,
        // A phulkari let down between two marble pillars, the photo in the middle of it.
        render: ({ t, d, H }) => {
          const w = S(1052, 800), top = S(116 + (H - 1920) * 0.3, 26), h = H - top - S(66, 30), b = S(84, 70);
          const cw = w - S(214, 204), ch = Math.min(h - S(500, 330), (cw - b * 2) * 1.3 + b * 2), down = tw(t, 100, 1700, E.outCubic);
          return (
            <div style={{ position: "absolute", left: S(14, 90), top, width: w, height: h }}>
              <div style={{ position: "absolute", left: (w - cw) / 2, top: S(196, 176), width: cw, height: ch, transformOrigin: "50% 0", transform: "translateY(" + f1((down - 1) * 260) + "px) rotate(" + (Math.sin(t / 1100) * mix(clamp(t / 4000), 0.9, 0.35)).toFixed(3) + "deg)", opacity: clamp(down * 2) }}>
                <svg width={cw} height={110} style={{ position: "absolute", left: 0, top: -108, overflow: "visible" }}><path d={[0.12, 0.5, 0.88].map((q) => "M" + f1(cw * q) + " -40V112").join("")} stroke={p.gold} strokeWidth={6} /></svg>
                <Phulkari w={cw} h={ch} b={b} />
                <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ position: "absolute", left: b, top: b, width: cw - b * 2, height: ch - b * 2 }} />
              </div>
              <Pillars w={w} h={h} p={p} />
            </div>
          );
        },
      });

    scenes.push({
      id: "date",
      label: "Date",
      duration: LEN.date,
      ...between,
      render: ({ t, H }) => {
        const d = dateParts(data.weddingDate), tm = prettyTime(data.weddingTime), z = S(690, 612);
        const line = (start: number, more: React.CSSProperties): React.CSSProperties => ({ fontFamily: theme.fontBody, color: "#FFF3DA", lineHeight: 1.25, ...more, ...rise(t, { start, dur: 900, dist: 14 }) });
        return (
          <Words v={v} H={H - S(40, 0)}>
            <Medallion t={t} size={z}>
              <div style={line(400, { fontFamily: theme.fontDisplay, fontWeight: 600, color: "#FFD15C", fontSize: 44, marginTop: 6 })}>Anand Karaj</div>
              <div style={line(550, { fontSize: 40, letterSpacing: "0.04em" })}>{d.weekday}</div>
              <Headline t={t} theme={theme} v={true} start={650} size={146} color="#FFFFFF" lineHeight={1.1} style={{ fontWeight: 600 }}>{String(Number(d.day))}</Headline>
              <div style={line(950, { fontFamily: theme.fontDisplay, fontWeight: 600, fontSize: 46 })}>{d.month} {d.year}</div>
              {tm ? <div style={line(1150, { fontSize: 42, marginTop: 4 })}>{tm}</div> : null}
            </Medallion>
          </Words>
        );
      },
    });

    if (plan.length)
      scenes.push({
        id: "schedule",
        label: "Schedule",
        duration: LEN.schedule,
        ...between,
        render: ({ t, H }) => {
          const n = plan.length, r = Math.min(166, (S(640, 540) - (n - 1) * 24) / n);
          return (
            <Words v={v} H={H}>
              <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24 }}>
              {/* one thread sews the day together */}
              <div style={{ position: "absolute", left: r / 2 - 2, top: r / 2, bottom: r / 2, borderLeft: "5px dashed " + theme.line, transformOrigin: "50% 0", transform: "scaleY(" + tw(t, 300, plan.length * 520, E.inOutQuad).toFixed(3) + ")" }} />
              {plan.map(([a, b], i) => {
                const st = 200 + i * 420, o = tw(t, st, 900, E.outBack);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 40, textAlign: "left", position: "relative" }}>
                    <svg width={r} height={r} viewBox="-90 -90 180 180" style={{ flex: "0 0 auto", overflow: "visible", opacity: clamp(o * 2), transform: "scale(" + mix(o, 0.7, 1).toFixed(3) + ")" }}>
                      <circle r={86} fill={day ? theme.ink : theme.bg2} />
                      <circle r={86} fill="none" stroke={theme.line} strokeWidth={4} />
                      <circle r={77} fill="none" stroke={SILK[i % 3]} strokeWidth={5} strokeDasharray="9 7.1" />
                      <g transform="scale(0.98)"><PlanIcon of={a} t={t} p={p} /></g>
                    </svg>
                    <div style={rise(t, { start: st + 150, dur: 900, dist: 18 })}>
                      <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: theme.ink, fontSize: fit(a, Math.min(66, r * 0.42), 590, 1), lineHeight: 1.2 }}>{a}</div>
                      {b ? <div style={body(Math.max(38, Math.min(46, r * 0.32)), { color: theme.accent, letterSpacing: "0.04em", lineHeight: 1.25 })}>{b}</div> : null}
                    </div>
                  </div>
                );
              })}
              </div>
            </Words>
          );
        },
      });

    scenes.push({
      id: "venue",
      label: "Venue",
      duration: LEN.venue,
      ...between,
      render: ({ t, H }) => (
        <Words v={v} H={H} gap={S(18, 18)}>
          <Kicker t={t} theme={theme} v={v} start={150} size={36} color={theme.accent} spacing="0.2em">At</Kicker>
          <Headline t={t} theme={theme} v={v} start={350} size={fit(data.venueName, S(104, 96), wide, 2)} lineHeight={1.24} style={{ fontWeight: 600, textWrap: "balance" }}>{data.venueName}</Headline>
          <DiamondRule t={t} start={800} width={S(320, 340)} color={theme.line} />
          <div>{lines(data.venueAddress).map((l, i) => <div key={i} style={body(fit(l, S(50, 48), wide, 3), { textWrap: "balance", ...rise(t, { start: 900 + i * 150, dur: 900, dist: 16 }) })}>{l}</div>)}</div>
        </Words>
      ),
    });

    if (data.showReception !== false && (data.receptionVenue || data.receptionDate)) {
      const r = dateParts(data.receptionDate);
      scenes.push({
        id: "reception",
        label: "Reception",
        duration: LEN.reception,
        ...between,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(18, 18)}>
            <Headline t={t} theme={theme} v={v} start={100} size={S(104, 100)} color={theme.accent} lineHeight={1.28} style={{ fontWeight: 600 }}>Reception</Headline>
            {data.receptionDate ? <div style={body(S(52, 52), rise(t, { start: 450, dur: 900, dist: 18 }))}>{r.weekday}, {Number(r.day)} {r.month} {r.year}</div> : null}
            {prettyTime(data.receptionTime) ? <div style={body(S(48, 48), rise(t, { start: 620, dur: 900, dist: 16 }))}>{prettyTime(data.receptionTime)}</div> : null}
            <DiamondRule t={t} start={800} width={S(320, 340)} color={theme.line} />
            {data.receptionVenue ? <div style={body(fit(data.receptionVenue, S(62, 60), wide, 2), { fontFamily: theme.fontDisplay, fontWeight: 600, textWrap: "balance", ...rise(t, { start: 950, dur: 900, dist: 16 }) })}>{data.receptionVenue}</div> : null}
          </Words>
        ),
      });
    }

    scenes.push({
      id: "close",
      label: "Closing",
      duration: LEN.close,
      in: { kind: "fade", dur: 700 },
      render: ({ t, W, H }) => (
        <>
          <MustardField t={t} W={W} h={S(612, 296)} cx={S(540, 1400)} lift={S(620, 220)} p={p} />
          <Words v={v} H={H} gap={S(20, 20)}>
            {data.showFateh !== false ? (
              <div>{FATEH.map((l, i) => <Headline key={i} t={t} theme={theme} v={v} start={400 + i * 300} size={S(68, 62)} font="var(--f-gurmukhi)" color={theme.accent} lineHeight={1.6} style={{ whiteSpace: "nowrap" }}>{l}</Headline>)}</div>
            ) : null}
            <DiamondRule t={t} start={1200} width={S(320, 340)} color={theme.line} />
            <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: theme.ink, fontSize: fit(both, S(104, 98), wide, 1), lineHeight: 1.3, ...rise(t, { start: 1300, dur: 1100, dist: 22 }) }}>{both}</div>
            {data.closingLine ? <div style={body(fit(data.closingLine, S(48, 46), wide, 1), rise(t, { start: 1700, dur: 900, dist: 16 }))}>{data.closingLine}</div> : null}
            {data.rsvp ? <div style={body(S(44, 42), { textWrap: "balance", ...fade(t, { start: 2200, dur: 900 }) })}>{data.rsvp}</div> : null}
          </Words>
        </>
      ),
    });

    return scenes;
  },
};
