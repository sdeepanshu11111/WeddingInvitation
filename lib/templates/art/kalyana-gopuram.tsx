import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Petals, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { SkyWords, Stars } from "@/components/illustrated";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Kalyana Gopuram, "the wedding at the temple gate" (2026-12-24): an illustrated design for South Indian weddings. One
   painted place at first light: a stepped gopuram across the temple tank, palms and the red and white temple wall either
   side, stone steps with two brass lamps in front. Carved doors open on it before dawn; the niches light tier by tier, a
   kolam draws itself on the steps, and the sun comes up behind the tower. For the date the sun rises into the sky with
   the muhurtham in it; at the end the steps glide away and lamps float on the water.
   The niches are empty on purpose: no gods or figures are drawn. The couple are seen from behind in a Kanjivaram saree and
   a veshti (drawn here: the shared couple wears north Indian clothes). The photo hangs on an oonjal, the wedding swing.
   The headings in five languages are the ones of south-kalyanam.tsx. */

/** The painted colours. `night` / `sky` are the sky before dawn and after; `veil` darkens the stone until the light comes. */
type Paint = {
  night: string[]; sky: string[]; veil: string; veilO: number; sun: string[]; glow: string; stars: number;
  lit: string; stone: string; shade: string; trim: string; red: string; blue: string; dark: string; lamp: string;
  granite: [string, string, string]; palm: string; palm2: string; far: string; water: string[]; water2: string[]; floor: string; floor2: string; kolam: string;
  silk: [string, string, string]; border: string; blouse: string;
};
const PAINT: Record<string, Paint> = {
  vaigarai: { night: ["#020F17", "#04212C", "#083A47", "#125A62", "#2F827F", "#6DAF9D"], sky: ["#04303C", "#08505C", "#22817F", "#86AE92", "#F6C079", "#FFE3A8"], veil: "#052733", veilO: 0.74, sun: ["#FFF9DF", "#FFE08C", "#FBB44C"], glow: "#FFD58A", stars: 1, lit: "#FFDDA8", stone: "#E9A363", shade: "#97493C", trim: "#FFF1CF", red: "#BF3F30", blue: "#1E7D7B", dark: "#3E1F2A", lamp: "#FFD777", granite: ["#D9BF9A", "#A07F6E", "#5A4850"], palm: "#062D30", palm2: "#14585A", far: "#1B6A69", water: ["#2C7477", "#0A3D49", "#02161F"], water2: ["#F0BE80", "#2C8484", "#05303C"], floor: "#7C6A66", floor2: "#2B3A42", kolam: "#FFF8E6", silk: ["#6E0A35", "#C2185B", "#8E0F45"], border: "#0E6B58", blouse: "#0F7A66" },
  kumkumam: { night: ["#16030B", "#320714", "#5C0E1E", "#8E2426", "#C1542F", "#E89A4E"], sky: ["#3C0713", "#6A0F1E", "#A22A29", "#DB6A34", "#F8AE54", "#FFDF9C"], veil: "#2E0713", veilO: 0.66, sun: ["#FFF6D2", "#FFD778", "#F79D3A"], glow: "#FFC766", stars: 0.8, lit: "#FFE0AC", stone: "#E2A05A", shade: "#7E3128", trim: "#FFF0C9", red: "#8E1828", blue: "#B4702A", dark: "#3A0E18", lamp: "#FFDD85", granite: ["#DDB08A", "#9C6354", "#4E2530"], palm: "#28060F", palm2: "#651C22", far: "#7D2325", water: ["#A8472F", "#4E0F1C", "#1A040B"], water2: ["#FBBE6C", "#A2392C", "#3A0813"], floor: "#8A4C40", floor2: "#33101A", kolam: "#FFF3D6", silk: ["#0A4A3C", "#128A6C", "#0B5A4A"], border: "#9A1530", blouse: "#A81C36" },
  vaazhai: { night: ["#03120B", "#072719", "#0E4128", "#1F613A", "#4C8A4E", "#93B26B"], sky: ["#0A3920", "#13582E", "#37833F", "#9DB862", "#F5D27C", "#FFF0BB"], veil: "#07281A", veilO: 0.68, sun: ["#FFFBE0", "#FFE58E", "#F6B945"], glow: "#FFE394", stars: 0.8, lit: "#FFEBC2", stone: "#E6B878", shade: "#8F5B3A", trim: "#FFF8DE", red: "#B8432B", blue: "#2C7A4B", dark: "#33251A", lamp: "#FFDF80", granite: ["#D8CBA2", "#968A66", "#4A4F3B"], palm: "#05291A", palm2: "#1A5B34", far: "#246A3E", water: ["#3F7F50", "#0D3D26", "#03140C"], water2: ["#F3D892", "#3F8A4C", "#0A3A21"], floor: "#7F7A58", floor2: "#23372A", kolam: "#FFFBEA", silk: ["#8A1A0E", "#E0452B", "#A82A17"], border: "#7A1230", blouse: "#7A1230" },
  kaalai: { night: ["#CFE4E8", "#DCEBE8", "#ECEDE0", "#F8E6CF", "#FBD9B6", "#FBCDA0"], sky: ["#A9DCE6", "#C6E9EB", "#E4F3E8", "#FFF3D2", "#FFE3AC", "#FFD78F"], veil: "#7D98A6", veilO: 0.3, sun: ["#FFFDEE", "#FFEDB0", "#FFCB62"], glow: "#FFF0BE", stars: 0, lit: "#FFF7E4", stone: "#F6CD98", shade: "#C97B58", trim: "#FFFFFF", red: "#CF4430", blue: "#1E8D8A", dark: "#7E4438", lamp: "#FFD262", granite: ["#F1DFC2", "#C9A98C", "#8D7570"], palm: "#2F7F5C", palm2: "#69AD75", far: "#94C3A4", water: ["#BFDCD8", "#8DBFC0", "#5A9AA0"], water2: ["#FFE9BC", "#9CD0CC", "#5FA6AA"], floor: "#E3C6A6", floor2: "#B08E7A", kolam: "#FFFFFF", silk: ["#8E0E3F", "#D81B60", "#A81350"], border: "#0E6B58", blouse: "#0F7A66" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.vaigarai;
const BRASS = "#E2AC3C", BRASS_LIT = "#FFE9A6", BRASS_DARK = "#94601A";

/** The word on the invite in each language, as in south-kalyanam.tsx, with its font and the size that fits. */
const HEADERS: Record<string, { title: string; sub: string; font: string; size: [number, number] }> = {
  tamil: { title: "சுப முகூர்த்தம்", sub: "திருமண அழைப்பிதழ்", font: "var(--f-tamil), serif", size: [116, 85] },
  telugu: { title: "శుభ వివాహం", sub: "శుభలేఖ", font: "var(--f-telugu), serif", size: [158, 140] },
  malayalam: { title: "ശുഭ വിവാഹം", sub: "വിവാഹ ക്ഷണം", font: "var(--f-malayalam), serif", size: [138, 124] },
  kannada: { title: "ಶುಭ ವಿವಾಹ", sub: "ಮದುವೆಯ ಆಮಂತ್ರಣ", font: "var(--f-kannada), serif", size: [158, 140] },
  english: { title: "Subha Muhurtham", sub: "Wedding Invitation", font: "var(--f-cinzel), serif", size: [122, 104] },
};

type Stop = [number, string, number?];
/** A gradient on one line: left to right, `down`, or `round`. */
function Grad({ stops, down, round, ...a }: { stops: Stop[]; down?: boolean; round?: boolean } & React.SVGProps<any>) {
  const c = stops.map(([o, col, op = 1], i) => <stop key={i} offset={o} stopColor={col} stopOpacity={op} />);
  return round ? <radialGradient {...a}>{c}</radialGradient> : <linearGradient x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"} {...a}>{c}</linearGradient>;
}

/* ---------- Time: the backdrop needs to know when the date and the venue come, so the lengths are written once ---------- */
const LEN = { title: 5600, names: 7000, photo: 5000, families: 4600, date: 6000, venue: 4800, reception: 4600, close: 6200 };
const OUT = 700;
/** When the date and the venue scenes start. A photo adds 2.5 s to the names and photo scenes (lib/project.ts). */
function clock(d: Record<string, any>) {
  const extra = d.photo?.src ? 2500 : 0;
  const names = LEN.title - OUT;
  const date = names + LEN.names + extra - OUT + (extra ? LEN.photo + extra - OUT : 0) + (d.brideParents || d.groomParents ? LEN.families - OUT : 0);
  return { names, date, venue: date + LEN.date - OUT };
}

/* ---------- The gopuram: its foot at 0,0, 684 tall, 540 wide ---------- */
const box = (x: number, y: number, w: number, h: number) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z";
const disc = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 1 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(r) + " 0 1 1 " + f1(-2 * r) + " 0Z";
/** Shapes painted one over the other: [colour, path, opacity]. */
const Ink = ({ of }: { of: [string, string, number?][] }) => <>{of.map(([c, d, o], i) => <path key={i} d={d} fill={c} fillOpacity={o} />)}</>;
/** A niche: x its centre, y its foot, a round head with a small point. */
const niche = (x: number, y: number, w: number, h: number) => "M" + f1(x - w / 2) + " " + f1(y) + "V" + f1(y - h * 0.6) + "Q" + f1(x - w / 2) + " " + f1(y - h * 0.88) + " " + f1(x) + " " + f1(y - h) + "Q" + f1(x + w / 2) + " " + f1(y - h * 0.88) + " " + f1(x + w / 2) + " " + f1(y - h * 0.6) + "V" + f1(y) + "Z";
/** The curved eave (kapota): `a` is half its width at the top. */
const eave = (a: number, y: number, h: number) => "M" + f1(-a) + " " + f1(y) + "H" + f1(a) + "C" + f1(a + 3) + " " + f1(y + h * 0.55) + " " + f1(a + 9) + " " + f1(y + h * 0.85) + " " + f1(a + 15) + " " + f1(y + h) + "H" + f1(-a - 15) + "C" + f1(-a - 9) + " " + f1(y + h * 0.85) + " " + f1(-a - 3) + " " + f1(y + h * 0.55) + " " + f1(-a) + " " + f1(y) + "Z";
/** A small dome on a square body: the corner shrines of every tier. */
const kuta = (x: number, y: number, s: number) => "M" + f1(x - s * 0.5) + " " + f1(y - s * 0.42) + "C" + f1(x - s * 0.72) + " " + f1(y - s * 0.86) + " " + f1(x - s * 0.24) + " " + f1(y - s * 1.12) + " " + f1(x) + " " + f1(y - s * 1.3) + "C" + f1(x + s * 0.24) + " " + f1(y - s * 1.12) + " " + f1(x + s * 0.72) + " " + f1(y - s * 0.86) + " " + f1(x + s * 0.5) + " " + f1(y - s * 0.42) + "Z";
/** A small barrel roof: the middle shrine of every tier. */
const sala = (x: number, y: number, w: number, s: number) => "M" + f1(x - w / 2) + " " + f1(y - s * 0.42) + "C" + f1(x - w / 2 - s * 0.14) + " " + f1(y - s * 0.9) + " " + f1(x - w / 2 + s * 0.1) + " " + f1(y - s * 1.12) + " " + f1(x - w / 2 + s * 0.3) + " " + f1(y - s * 1.16) + "H" + f1(x + w / 2 - s * 0.3) + "C" + f1(x + w / 2 - s * 0.1) + " " + f1(y - s * 1.12) + " " + f1(x + w / 2 + s * 0.14) + " " + f1(y - s * 0.9) + " " + f1(x + w / 2) + " " + f1(y - s * 0.42) + "Z";

type Tier = { y: number; h: number; w: number; s: number; side: number[] };
const TIERS: Tier[] = (() => {
  let y = -208;
  return ([[84, 424, 30], [75, 366, 27], [67, 314, 24], [59, 268, 21], [52, 228, 19]] as const).map(([h, w, s], i) => {
    const t = { y, h, w, s, side: i < 3 ? [0.23, 0.325, 0.42] : [0.26, 0.4] };
    y -= h;
    return t;
  });
})();
/** The horned gable ends; both drawn clockwise, so the darkness over them has no holes. */
const HORNS = "M-116 -566Q-139 -598 -121 -646Q-104 -622 -104 -600Q-102 -580 -97 -566Z M97 -566Q102 -580 104 -600Q104 -622 121 -646Q139 -598 116 -566Z";
const VAULT = "M-114 -566C-124 -598 -112 -628 -92 -640H92C112 -628 124 -598 114 -566Z";
const each = (f: (x: number) => string, xs: number[]) => xs.map((x) => f(-x) + f(x)).join("");
/** The openings of a tier that hold a lamp. */
const openings = (t: Tier) => niche(0, t.y - 7, t.w * 0.13, t.h * 0.74) + each((x) => niche(x, t.y - 9, t.w * 0.048 + 3, t.h * 0.56), t.side.map((k) => k * t.w));
const BASE_NICHES = each((x) => niche(x, -52, 30, 78), [112, 192]);
const DOOR = box(-44, -164, 88, 130);
/** The row of small shrines on the ledge of tier i, in front of the tier above: corners, middle, between. */
const SHRINES = TIERS.map((t, i) => {
  const next = TIERS[i + 1], a = t.w / 2, s = (next?.s ?? 17) * 0.9, w = (next?.w ?? 190) * 0.27;
  const from = w / 2 + s * 0.5, to = a - s * 1.25, n = i < 2 ? 3 : 2;
  return { y: t.y - t.h - 3, s, w, corner: [a - s * 0.62], mid: Array.from({ length: n }, (_, k) => from + ((to - from) * (k + 0.5)) / n) };
});
const SHRINE_OUT = SHRINES.map(({ y, s, w, corner, mid }) => sala(0, y, w, s) + box(-w / 2, y - s * 0.46, w, s * 0.46) + each((x) => kuta(x, y, s), corner) + each((x) => kuta(x, y, s * 0.82), mid) + each((x) => box(x - s * 0.42, y - s * 0.46, s * 0.84, s * 0.46), [...corner, ...mid])).join("");
/** The outline, for the darkness before dawn. */
const OUTLINE = box(-238, -192, 476, 160) + eave(246, -210, 24) + box(-262, -188, 524, 4) + TIERS.map((t) => box(-t.w / 2, t.y - t.h, t.w, t.h) + eave(t.w / 2, t.y - t.h - 4, 13) + box(-t.w / 2 - 15, t.y - t.h + 8, t.w + 30, 3)).join("") + HORNS + box(-92, -568, 184, 24) + VAULT + box(-122, -570, 244, 8) + box(-100, -648, 200, 9);

/** The brass pots on the ridge, a row of seven. */
function Kalasam({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
      <path d="M-7 0H7L5 -5H-5Z M-10 -13C-10 -21 10 -21 10 -13C10 -6 5 -4 0 -4C-5 -4 -10 -6 -10 -13Z M-4 -19H4L6 -24H-6Z M-5 -24C-8 -31 -2 -36 0 -45C2 -36 8 -31 5 -24Z" fill={BRASS} />
      <path d="M-6 -15C-5 -18 -3 -19 0 -19C-3 -16 -4 -10 -2 -6C-6 -8 -7 -11 -6 -15Z M-3 -25C-4 -30 -1 -34 0 -41C0 -34 -1 -30 0 -25Z" fill={BRASS_LIT} />
    </g>
  );
}

const Gopuram = React.memo(function Gopuram({ g, p }: { g: string; p: Paint }) {
  const wall = "url(#" + g + "wall)";
  return (
    <g>
      <defs>
        <Grad id={g + "wall"} x1="0" y1="0" x2="1" y2="0.12" stops={[[0, p.lit], [0.52, p.stone], [1, p.shade]]} />
        <Grad id={g + "gran"} x1="0" y1="0" x2="1" y2="0.2" stops={[[0, p.granite[0]], [0.5, p.granite[1]], [1, p.granite[2]]]} />
        <Grad id={g + "vault"} down stops={[[0, p.trim], [0.35, p.lit], [1, p.red]]} />
      </defs>
      {/* the barrel roof, its horseshoe windows and brass pots */}
      {[-84, -56, -28, 0, 28, 56, 84].map((x) => <Kalasam key={x} x={x} y={-645} s={x ? 0.86 : 1.05} />)}
      <Ink of={[[wall, box(-92, -568, 184, 26)], [p.trim, each((x) => box(x - 5, -566, 10, 22), [14, 42, 72]), 0.7], ["url(#" + g + "vault)", VAULT]]} />
      <path d={Array.from({ length: 15 }, (_, i) => "M" + (i - 7) * 13 + " -639Q" + f1((i - 7) * 15.4) + " -604 " + f1((i - 7) * 15.6) + " -567").join("")} stroke={p.shade} strokeOpacity={0.42} strokeWidth={2} fill="none" />
      {/* the horned gable ends */}
      <path d={HORNS} fill={p.red} />
      <path d={each((x) => "M" + f1(x * 1.04) + " -648C" + f1(x * 1.12) + " -660 " + f1(x * 1.2) + " -656 " + f1(x * 1.17) + " -646", [116])} fill="none" stroke={BRASS} strokeWidth={4} strokeLinecap="round" />
      <Ink of={[
        [p.trim, box(-100, -648, 200, 9)], [p.trim, box(-122, -570, 244, 8)],
        [p.trim, disc(0, -596, 27) + "M-34 -570Q-30 -586 -24 -596H24Q30 -586 34 -570Z" + each((x) => disc(x, -590, 14), [62])],
        [p.blue, disc(0, -596, 21) + each((x) => disc(x, -590, 10), [62])], [p.dark, disc(0, -596, 12) + each((x) => disc(x, -590, 5), [62])], [p.trim, "M-6 -622L0 -640L6 -622Z"],
      ]} />

      {TIERS.slice().reverse().map((t, r) => {
        const i = 4 - r, a = t.w / 2, top = t.y - t.h;
        const pil = [0.09, ...t.side.map((k) => k - 0.044), t.side[t.side.length - 1] + 0.044].map((k) => k * t.w);
        return (
          <g key={i}>
            <Ink of={[[wall, box(-a, top, t.w, t.h)], [p.shade, box(-a, top + 8, t.w, 9), 0.42]]} />
            {/* the middle bay stands forward */}
            <Ink of={[[p.lit, box(-t.w * 0.125, top + 6, t.w * 0.25, t.h - 6), 0.75], [p.shade, box(t.w * 0.125, top + 8, 5, t.h - 8), 0.55]]} />
            {/* pilasters with their capitals, the niche frames */}
            <path d={each((x) => box(x - 2.6, top + 14, 5.2, t.h - 20) + box(x - 5, top + 14, 10, 4), pil)} fill={p.trim} fillOpacity={0.88} />
            <path d={each((x) => box(x + 2.6, top + 18, 2, t.h - 24), pil)} fill={p.shade} fillOpacity={0.5} />
            <path d={niche(0, t.y - 6, t.w * 0.13 + 10, t.h * 0.74 + 9)} fill={i % 2 ? p.blue : p.red} />
            <path d={niche(0, t.y - 6, t.w * 0.13 + 5, t.h * 0.74 + 4) + each((x) => niche(x, t.y - 8, t.w * 0.048 + 8, t.h * 0.56 + 6), t.side.map((k) => k * t.w))} fill={p.trim} />
            <path d={openings(t)} fill={p.dark} />
            <path d={box(-a - 3, t.y - 6, t.w + 6, 6)} fill={p.shade} fillOpacity={0.6} />
            {/* the eave with a row of horseshoes */}
            <path d={eave(a, top - 4, 13)} fill={p.stone} />
            <path d={eave(a, top - 4, 5)} fill={p.lit} />
            <path d={box(-a - 15, top + 8, t.w + 30, 2.6)} fill={p.trim} />
            <path d={each((x) => disc(x, top + 2.5, 4.4), Array.from({ length: Math.floor(a / 26) }, (_, n) => 14 + n * 27))} fill={p.red} />
          </g>
        );
      })}

      {/* the granite storey with the gate */}
      <Ink of={[
        ["url(#" + g + "gran)", box(-238, -192, 476, 160)], [p.granite[2], box(-238, -186, 476, 12), 0.5], [p.stone, eave(246, -210, 24)], [p.lit, eave(246, -210, 8)],
        [p.trim, box(-262, -188, 524, 3.5)], [p.red, each((x) => disc(x, -198, 6.5), [22, 64, 106, 148, 190, 232])], [p.trim, each((x) => disc(x, -198, 2.8), [22, 64, 106, 148, 190, 232])],
        [p.granite[0], each((x) => box(x - 7, -174, 14, 140) + box(x - 12, -174, 24, 6) + box(x - 10, -162, 20, 4) + box(x - 11, -42, 22, 8), [82, 146, 226])],
        [p.granite[2], each((x) => box(x + 4, -160, 3, 116), [82, 146, 226]), 0.55], [p.granite[0], each((x) => niche(x, -49, 40, 90), [112, 192])], [p.dark, BASE_NICHES],
        [p.granite[0], box(-62, -182, 124, 148)], [p.red, box(-55, -175, 110, 141)], [p.trim, box(-51, -171, 102, 137)], [p.dark, DOOR], ["url(#" + g + "gran)", box(-270, -34, 540, 34)],
        [p.granite[0], box(-274, -36, 548, 5) + box(-270, -14, 540, 3)], [p.granite[2], box(-270, -9, 540, 9), 0.6],
        [p.lit, box(-64, -26, 128, 9) + box(-74, -17, 148, 9) + box(-84, -8, 168, 9)], [p.shade, box(-64, -18, 128, 2) + box(-74, -9, 148, 2), 0.6],
      ]} />
    </g>
  );
});

/** What stands in front of the lit niches: the small shrines and the banana plants at the gate. */
const Shrines = React.memo(function Shrines({ g, p }: { g: string; p: Paint }) {
  return (
    <g id={g + "front"}>
      {SHRINES.map(({ y, s, w, corner, mid }, i) => (
        <g key={i}>
          <path d={box(-w / 2 + 2, y - s * 0.46, w - 4, s * 0.46) + each((x) => box(x - s * 0.42, y - s * 0.46, s * 0.84, s * 0.46), [...corner, ...mid])} fill={"url(#" + g + "wall)"} />
          <path d={sala(0, y, w, s) + each((x) => kuta(x, y, s), corner)} fill={i % 2 ? p.red : p.blue} />
          <path d={each((x) => kuta(x, y, s * 0.82), mid)} fill={i % 2 ? p.blue : p.red} />
          <path d={box(-w / 2 - 2, y - s * 0.5, w + 4, 3) + each((x) => box(x - s * 0.56, y - s * 0.5, s * 1.12, 3), [...corner, ...mid]) + box(-w / 2 + s * 0.28, y - s * 1.2, w - s * 0.56, 2.6) + disc(0, y - s * 0.78, s * 0.2) + each((x) => disc(x, y - s * 0.74, s * 0.15), [...corner, ...mid])} fill={p.trim} />
          <path d={each((x) => disc(x, y - s * 1.36, 2.4), corner) + disc(0, y - s * 1.32, 2.6) + each((x) => disc(x, y - s * 1.32, 2.4), [w * 0.28])} fill={BRASS} />
        </g>
      ))}
      <Banana x={-76} f={1} />
      <Banana x={76} f={-1} />
    </g>
  );
});

/** The lamps in the niches: the gate first, then tier by tier to the top. */
function NicheLights({ T, g, p }: { T: number; g: string; p: Paint }) {
  const on = (i: number) => tw(T, 1100 + i * 620, 700, E.outCubic) * (0.9 + 0.08 * Math.sin(T * 0.005 + i * 2.1));
  return (
    <g fill={p.lamp}>
      <path d={DOOR} opacity={on(0)} />
      <path d={box(-26, -132, 52, 98)} fill="#FFF6D6" opacity={on(0) * 0.75} />
      <path d={BASE_NICHES} opacity={on(0.5)} />
      {TIERS.map((t, i) => <g key={i} opacity={on(i + 1)}><ellipse cx={0} cy={t.y - t.h * 0.4} rx={t.w * 0.62} ry={t.h * 0.95} fill={"url(#" + g + "lamp)"} opacity={0.3} /><path d={openings(t)} /></g>)}
      <path d={disc(0, -596, 12) + each((x) => disc(x, -590, 5), [62])} opacity={on(6)} />
    </g>
  );
}

/* ---------- Around the tower ---------- */

const hallBays = (x0: number, x1: number) => { const n = Math.max(2, Math.round((x1 - x0) / 62)); return Array.from({ length: n + 1 }, (_, i) => x0 + (i * (x1 - x0)) / n); };
const hallRoof = (x0: number, x1: number) => hallBays(x0, x1).map((x, i, a) => kuta(x, -168, 22) + (i ? kuta((x + a[i - 1]) / 2, -168, 16) : "")).join("");
/** The temple wall in red and white stripes, a pillared hall behind it, and the steps down to the tank. */
const Court = React.memo(function Court({ g, p, l, r, drop, left }: { g: string; p: Paint; l: number; r: number; drop: number; left: boolean }) {
  const hall = (x0: number, x1: number) => {
    const xs = hallBays(x0, x1);
    return (
      <g>
        <Ink of={[
          [p.dark, box(x0, -156, x1 - x0, 156)], ["url(#" + g + "in)", box(x0, -156, x1 - x0, 156)],
          [p.granite[0], xs.map((x) => box(x - 7, -146, 14, 146) + box(x - 14, -146, 28, 9)).join("")], [p.granite[2], xs.map((x) => box(x + 2, -137, 5, 137)).join(""), 0.6],
          [p.stone, box(x0 - 14, -168, x1 - x0 + 28, 16)], [p.trim, box(x0 - 14, -170, x1 - x0 + 28, 4)], [p.red, hallRoof(x0, x1)],
        ]} />
      </g>
    );
  };
  const n = Math.ceil((r - l) / 30);
  return (
    <g>
      {left ? hall(l, -230) : null}
      {hall(230, r)}
      <Ink of={[
        [p.trim, box(l, -78, r - l, 78)], [p.red, Array.from({ length: n }, (_, i) => (i % 2 ? box(l + i * 30, -78, 30, 78) : "")).join("")], [p.shade, box(l, -78, r - l, 10), 0.35],
        [p.stone, box(l, -88, r - l, 11)], [p.trim, box(l, -90, r - l, 4)],
      ]} />
      {/* the far steps */}
      {[0, 1, 2].map((i) => (
        <g key={i}><Ink of={[[p.granite[1], box(l, (i * drop) / 3, r - l, drop / 3 + 1)], [p.granite[0], box(l, (i * drop) / 3, r - l, 4)], [p.granite[2], box(l, ((i + 1) * drop) / 3 - 3, r - l, 3), 0.7]]} /></g>
      ))}
    </g>
  );
});

/** A coconut palm's crown: arching fronds, their leaflets hanging from the spine. Drawn once. */
const Crown = React.memo(function Crown({ a, b, seed }: { a: string; b: string; seed: number }) {
  // a frond leaves the trunk at `ang` (0 = right, 90 = up) and bends down under its own weight
  const frond = (ang: number, len: number) => {
    const c = Math.cos((ang * Math.PI) / 180), n = Math.sin((ang * Math.PI) / 180);
    const mx = c * len * 0.62, my = -n * len * 0.82 - len * 0.12, ex = c * len * 1.08, ey = -n * len * 0.78 + len * (0.14 + 0.42 * Math.abs(c));
    let d = "M0 0Q" + f1(mx) + " " + f1(my) + " " + f1(ex) + " " + f1(ey);
    for (let i = 3; i < 22; i++) {
      const q = i / 22, m = 1 - q;
      const x = 2 * m * q * mx + q * q * ex, y = 2 * m * q * my + q * q * ey;
      const tx = 2 * m * mx + 2 * q * (ex - mx), ty = 2 * m * my + 2 * q * (ey - my), tl = Math.hypot(tx, ty), L = len * (0.08 + 0.2 * Math.sin(Math.PI * Math.min(1, q * 0.95)));
      for (const s of [-1, 1]) d += "M" + f1(x) + " " + f1(y) + "l" + f1(((tx / tl) * 0.75 - (ty / tl) * s * 0.55) * L) + " " + f1(((ty / tl) * 0.75 + (tx / tl) * s * 0.55) * L + L * 0.34);
    }
    return d;
  };
  const fan = (angs: number[], k: number) => angs.map((x, i) => frond(x + (rnd(i, seed, k) - 0.5) * 12, 132 + rnd(i, seed + k, 3) * 30)).join("");
  return (
    <g fill="none" strokeLinecap="round">
      <path d={fan([-14, 22, 58, 96, 132, 166, 196], 1)} stroke={a} strokeWidth={3.6} />
      <path d={fan([4, 40, 78, 114, 150, 182], 5)} stroke={b} strokeWidth={3} />
      <path d={disc(-9, 9, 9) + disc(10, 10, 9) + disc(1, 17, 9)} fill={b} />
    </g>
  );
});
function Palm({ x, y, h, s, lean, T, i, p }: { x: number; y: number; h: number; s: number; lean: number; T: number; i: number; p: Paint }) {
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ")"}>
      <path d={"M" + -9 * s + " 0Q" + f1(lean * 0.2 - 7 * s) + " " + f1(-h * 0.55) + " " + f1(lean - 4 * s) + " " + -h + "H" + f1(lean + 4 * s) + "Q" + f1(lean * 0.2 + 7 * s) + " " + f1(-h * 0.55) + " " + 10 * s + " 0Z"} fill={p.palm} />
      <g transform={"translate(" + lean + " " + -h + ") rotate(" + f1(Math.sin(T / 1700 + i * 1.4) * 1.8) + ") scale(" + s + ")"}><Crown a={p.palm} b={p.palm2} seed={i + 1} /></g>
    </g>
  );
}

/** A banana plant tied to the gate post, with its hanging bunch. `f` mirrors it. */
const Banana = React.memo(function Banana({ x, f }: { x: number; f: number }) {
  const leaf = (dx: number, dy: number, w: number) => "M0 -112Q" + f1(dx * 0.35 - w) + " " + f1(-112 + dy * 0.9) + " " + dx + " " + f1(-112 + dy) + "Q" + f1(dx * 0.62 + w * 0.7) + " " + f1(-112 + dy * 0.36) + " 0 -112Z";
  return (
    <g transform={"translate(" + x + " -30) scale(" + f + " 1)"}>
      <path d="M-7 0Q-5 -60 -4 -116H5Q6 -60 8 0Z" fill="#8FA860" />
      <path d="M3 0Q3 -60 2 -116H5Q6 -60 8 0Z" fill="#5E7D3E" />
      <path d={leaf(-62, -6, 14) + leaf(58, -20, -14) + leaf(-34, -64, 14)} fill="#2F7D3B" />
      <path d={leaf(-52, -40, 13) + leaf(38, -62, -13) + leaf(4, -78, 11)} fill="#4FA34C" />
      <path d="M0 -112Q-22 -132 -52 -152M0 -112Q16 -146 38 -174M0 -112Q2 -150 4 -190" stroke="#BFDD8A" strokeWidth={1.6} fill="none" />
      <path d="M4 -112Q20 -104 20 -84" stroke="#6E8B45" strokeWidth={4} fill="none" />
      <path d="M12 -88H28L26 -62Q20 -56 14 -62Z" fill="#D9C24A" />
      <path d="M12 -80H28M13 -71H27" stroke="#8C8A2C" strokeWidth={2} />
      <path d="M20 -58C27 -52 26 -42 20 -36C14 -42 13 -52 20 -58Z" fill="#8E1F45" />
    </g>
  );
});

/** Mango leaves on a string, tassels of jasmine and marigold between, across the top of the picture. */
const Garland = React.memo(function Garland({ w }: { w: number }) {
  const n = Math.round(w / 38);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const k = (i + 0.5) / n, y = 4 * k * (1 - k) * 34, l = 66 + 4 * k * (1 - k) * 20;
        return (
          <g key={i} transform={"translate(" + f1(k * w) + " " + f1(y) + ") rotate(" + f1((0.5 - k) * 26 + (rnd(i, 3, 7) - 0.5) * 10) + ")"}>
            <path d={"M0 0C-20 " + f1(l * 0.3) + " -15 " + f1(l * 0.66) + " 0 " + f1(l) + "C15 " + f1(l * 0.66) + " 20 " + f1(l * 0.3) + " 0 0Z"} fill={i % 3 === 1 ? "#5BA548" : "#2F7D3B"} />
            <path d={"M0 0C-20 " + f1(l * 0.3) + " -15 " + f1(l * 0.66) + " 0 " + f1(l) + "Z"} fill="#0D3B22" fillOpacity={0.28} />
            <path d={"M0 2V" + f1(l * 0.86)} stroke="#C7E29A" strokeWidth={1.6} strokeOpacity={0.8} />
          </g>
        );
      })}
      <path d={"M0 0Q" + f1(w / 2) + " 68 " + w + " 0"} fill="none" stroke="#E9C46A" strokeWidth={5} />
      <g>
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cy={8 + i * 15} r={i === 6 ? 12 : 8.5} fill={i === 6 ? "#E8741C" : i % 3 === 2 ? "#F2A32C" : "#FFFBEF"} />)}
        <circle cy={96} r={6} fill="#FFC24D" />
      </g>
    </g>
  );
});

/** A kuthuvilakku, the tall brass lamp: 120 x 470 with its foot at 0,0. */
const LampBody = React.memo(function LampBody({ g }: { g: string }) {
  const b = "url(#" + g + "brass)";
  return (
    <g>
      <path d="M-58 0H58L50 -14H-50Z M-46 -14H46C40 -38 18 -42 12 -58H-12C-18 -42 -40 -38 -46 -14Z" fill={b} />
      <path d="M-8 -58H8V-348H-8Z" fill={b} />
      <path d="M-22 -92C-22 -106 22 -106 22 -92C22 -80 -22 -80 -22 -92Z M-17 -160H17L12 -148H-12Z M-17 -160H17L12 -172H-12Z M-24 -232C-24 -248 24 -248 24 -232C24 -218 -24 -218 -24 -232Z M-15 -296H15L10 -286H-10Z M-15 -296H15L10 -306H-10Z" fill={b} />
      <path d="M-66 -372C-58 -346 -26 -340 0 -340C26 -340 58 -346 66 -372Z" fill={b} />
      <ellipse cy={-372} rx={66} ry={11} fill={BRASS_LIT} />
      <ellipse cy={-371} rx={54} ry={7} fill={BRASS_DARK} />
      <path d="M-6 -372H6V-404H-6Z M-12 -404H12L0 -452Z M-14 -410C-14 -424 14 -424 14 -410C14 -400 -14 -400 -14 -410Z" fill={b} />
      <path d="M-4 -70V-340M-40 -8H-10" stroke={BRASS_LIT} strokeWidth={2.5} strokeOpacity={0.8} />
    </g>
  );
});
const flame = (x: number, y: number, h: number) => "M" + f1(x) + " " + f1(y - h) + "C" + f1(x + h * 0.3) + " " + f1(y - h * 0.5) + " " + f1(x + h * 0.26) + " " + f1(y - h * 0.14) + " " + f1(x) + " " + f1(y) + "C" + f1(x - h * 0.26) + " " + f1(y - h * 0.14) + " " + f1(x - h * 0.3) + " " + f1(y - h * 0.5) + " " + f1(x) + " " + f1(y - h) + "Z";
function Vilakku({ x, y, s, T, i, on, g }: { x: number; y: number; s: number; T: number; i: number; on: number; g: string }) {
  const xs = [-56, -29, 0, 29, 56];
  const h = (k: number) => (31 + 5 * Math.sin(T * 0.009 + k * 2.1 + i)) * on;
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")"}>
      <ellipse cy={2} rx={84} ry={12} fill="#000" opacity={0.28} />
      <circle cy={-390} r={210} fill={"url(#" + g + "lamp)"} opacity={on * (0.8 + 0.08 * Math.sin(T * 0.006 + i))} />
      <LampBody g={g} />
      {on > 0.02 ? (
        <>
          <path d={xs.map((q, k) => flame(q, -372 + (k === 2 ? 6 : k % 4 ? 5 : 0), h(k))).join("")} fill="#FFA92E" />
          <path d={xs.map((q, k) => flame(q, -373 + (k === 2 ? 6 : k % 4 ? 5 : 0), h(k) * 0.6)).join("")} fill="#FFF6CB" />
        </>
      ) : null}
    </g>
  );
}

/* ---------- Kolam: one line that weaves round its dots and closes on itself ---------- */
const weave = (R: number, amp: number, lobes: number, turns: number, n: number) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 * turns, r = R * (1 + amp * Math.cos((lobes * a) / turns));
    d += (i ? "L" : "M") + f1(r * Math.sin(a)) + " " + f1(-r * Math.cos(a));
  }
  return d + "Z";
};
const ring = (n: number, R: number, r: number, off = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * Math.PI * 2; return disc(R * Math.sin(a), -R * Math.cos(a), r); }).join("");
const KOLAM = { rim: weave(84, 0.15, 28, 3, 336), mid: weave(50, 0.3, 16, 3, 240), heart: weave(18, 0.55, 8, 1, 120), dots: ring(28, 84, 1.5, 0.5) + ring(16, 50, 1.6, 0.5) + ring(8, 30, 1.6, 0.5) + disc(0, 0, 2.4) };
const SUN_KOLAM = { line: weave(113, 0.06, 40, 3, 480), dots: ring(40, 113, 1.2, 0.5) + ring(40, 123, 0.9) };

/** `k` 0 to 1: the lines go round, then the dots are there. */
function Kolam({ k, color, w }: { k: number; color: string; w: number }) {
  if (k <= 0) return null;
  const line = (d: string, a: number, b: number) => <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={(1 - clamp((k - a) / (b - a))).toFixed(4)} opacity={k > a ? 1 : 0} />;
  return (
    <g>
      <g fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round">{line(KOLAM.heart, 0, 0.3)}{line(KOLAM.mid, 0.12, 0.68)}{line(KOLAM.rim, 0.3, 1)}</g>
      <path d={KOLAM.dots} fill={color} opacity={clamp(k * 3)} />
    </g>
  );
}

/* ---------- On the water ---------- */
const Lotus = React.memo(function Lotus({ pads }: { pads: string }) {
  const petal = (a: number, l: number, w: number) => <path key={a + "" + l} transform={"rotate(" + a + ")"} d={"M0 0C" + -w + " " + f1(-l * 0.35) + " " + f1(-w * 0.8) + " " + f1(-l * 0.8) + " 0 " + -l + "C" + f1(w * 0.8) + " " + f1(-l * 0.8) + " " + w + " " + f1(-l * 0.35) + " 0 0Z"} />;
  return (
    <g>
      <ellipse cx={-46} cy={10} rx={48} ry={11} fill={pads} />
      <ellipse cx={52} cy={14} rx={42} ry={9} fill={pads} />
      <g fill="#E88AA8">{[-78, -52, 52, 78].map((a) => petal(a, 42, 11))}</g>
      <g fill="#F7B4C6">{[-34, 34].map((a) => petal(a, 46, 12))}</g>
      <g fill="#FFD9E0">{[-14, 14].map((a) => petal(a, 46, 11))}</g>
      <g fill="#FFEDEE">{petal(0, 42, 9)}</g>
    </g>
  );
});
/** A lamp set afloat in a leaf cup, with its light on the ripples. */
function LeafLamp({ x, y, s, T, i, on, g, glow }: { x: number; y: number; s: number; T: number; i: number; on: number; g: string; glow: string }) {
  const h = 40 + 5 * Math.sin(T * 0.01 + i * 2.3);
  return (
    <g transform={"translate(" + f1(x + Math.sin(T / 2400 + i) * 12) + " " + f1(y + Math.sin(T / 900 + i * 1.9) * 4) + ") scale(" + s.toFixed(3) + ")"} opacity={on}>
      <ellipse cy={-14} rx={92} ry={80} fill={"url(#" + g + "lamp)"} />
      <path d="M-40 24H40L18 30H-18Z M-22 38H22L8 43H-8Z" fill={glow} opacity={0.45} />
      <Ink of={[["#2F7D3B", "M-46 -8C-34 22 34 22 46 -8C24 -2 -24 -2 -46 -8Z"], ["#8CC152", "M-46 -8C-24 4 24 4 46 -8C24 -14 -24 -14 -46 -8Z"]]} />
      <circle cx={-18} cy={-8} r={7} fill="#FFFBEF" />
      <circle cx={18} cy={-8} r={7} fill="#E9577A" />
      <Ink of={[["#FFA92E", flame(0, -7, h)], ["#FFF6CB", flame(0, -8, h * 0.6)]]} />
    </g>
  );
}

/* ---------- The place ---------- */
const SKY_AT = [0, 0.3, 0.55, 0.72, 0.88, 1];
/** cx: the tower's middle; foot: where it stands; lake: the waterline; near: the edge of the steps we stand on. */
const place = (W: number, H: number, v: boolean) => (v ? { cx: W / 2, foot: H - 505, lake: H - 455, near: H - 196, k: 0.94 } : { cx: 1385, foot: 880, lake: 908, near: H - 92, k: 1.09 });
const sunSeat = (H: number, v: boolean) => (v ? { x: 540, y: 150 + (H - 1290) / 2 + 30, r: 322 } : { x: 495, y: 438, r: 298 });

/** The words' area: the sky, and in 16:9 only the part of it above the temple wall. */
function Words({ v, H, gap, children }: { v: boolean; H: number; gap: number; children: React.ReactNode }) {
  if (v) return <SkyWords v H={H} gap={gap}>{children}</SkyWords>;
  return <div style={{ position: "absolute", left: 70, width: 850, top: 100, height: 660, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap }}>{children}</div>;
}

const Still = React.memo(function Still({ g, p, l, r, drop, left }: { g: string; p: Paint; l: number; r: number; drop: number; left: boolean }) {
  return <g id={g + "still"}><Court g={g} p={p} l={l} r={r} drop={drop} left={left} /><Gopuram g={g} p={p} /></g>;
});

function Place({ T, total, theme, W, H, vertical: v, at }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean; at: ReturnType<typeof clock> }) {
  const p = paintOf(theme), g = "kg-" + theme.id + "-";
  const { cx, foot, lake, near, k } = place(W, H, v);
  const go = clamp(T / Math.max(1, total)), end = total - LEN.close;
  const dawn = E.inOutQuad(clamp((T - 3200) / (at.date + 1200 - 3200)));
  const push = (z: number) => "translate(" + cx + " " + lake + ") scale(" + z.toFixed(4) + ") translate(" + -cx + " " + -lake + ")";
  const zoom = 1 + go * 0.06 + tw(T, end, 5200, E.inOutCubic) * 0.04;
  // The sun climbs behind the tower, rises into the sky to hold the date, then opens into daylight.
  const climb = E.inOutQuad(clamp((T - 4600) / 6500)), up = tw(T, at.date, 2300, E.inOutCubic), melt = tw(T, at.venue - 500, 1500, E.inOutQuad);
  const seat = sunSeat(H, v);
  const sx = mix(up, cx, seat.x), sy = mix(up, foot - mix(climb, 40, 372) * k, seat.y), sr = mix(up, v ? 236 : 262, seat.r) * (1 + melt * 0.9);
  const slide = tw(T, end, 3000, E.inOutCubic) * (v ? 330 : 190); // the steps glide away at the end
  const l = (-cx - 60) / k, r = (W - cx + 60) / k, drop = (lake - foot) / k;
  const deep = H - lake, veil = 0.8 - 0.24 * dawn; // how much water lies over the reflection
  const trees: [number, number, number, number][] = v ? [[-452, 470, 0.98, -26], [-318, 560, 0.86, 22], [330, 540, 0.92, -18], [462, 430, 1.04, 24]] : [[-345, 510, 0.74, -20], [356, 600, 0.95, -14], [470, 470, 1.05, 24]];
  const lamps = 16;
  const lit = clamp((T - 1300) / 700);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <Grad down id={g + "night"} stops={p.night.map((c, i): Stop => [SKY_AT[i], c])} />
        <Grad down id={g + "sky"} stops={p.sky.map((c, i): Stop => [SKY_AT[i], c])} />
        <Grad down id={g + "w1"} stops={p.water.map((c, i): Stop => [i / 2, c])} />
        <Grad down id={g + "w2"} stops={p.water2.map((c, i): Stop => [i / 2, c])} />
        <Grad round id={g + "glow"} stops={[[0, p.glow, 0.95], [0.4, p.glow, 0.42], [1, p.glow, 0]]} />
        <Grad round id={g + "ray"} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={v ? 1050 : 900} stops={[[0.2, p.glow, 0.6], [1, p.glow, 0]]} />
        <Grad round id={g + "sun"} stops={[[0, p.sun[0]], [0.72, p.sun[1]], [1, p.sun[2]]]} />
        <Grad round id={g + "lamp"} stops={[[0, "#FFD27A", 0.7], [1, "#FFAE45", 0]]} />
        <Grad id={g + "in"} down stops={[[0, p.lamp, 0.35], [1, p.lamp, 0.95]]} />
        <Grad id={g + "brass"} stops={[[0, BRASS_DARK], [0.3, BRASS_LIT], [0.6, BRASS], [1, BRASS_DARK]]} />
        <Grad id={g + "floor"} down stops={[[0, p.floor], [1, p.floor2]]} />
        <clipPath id={g + "tank"}><rect y={lake} width={W} height={deep} /></clipPath>
      </defs>
      {dawn < 1 ? <rect width={W} height={lake + 2} fill={"url(#" + g + "night)"} /> : null}
      <rect width={W} height={lake + 2} fill={"url(#" + g + "sky)"} opacity={dawn} />
      {p.stars && dawn < 0.8 ? (
        <g opacity={p.stars * (1 - dawn / 0.8)}><Stars W={W} H={H} n={v ? 90 : 110} /></g>
      ) : null}
      <circle cx={cx} cy={foot - 250 * k} r={v ? 760 : 740} fill={"url(#" + g + "glow)"} opacity={0.3 + dawn * 0.6} />
      {/* morning rays, once the sun is up */}
      {melt > 0 ? <path transform={"translate(" + cx + " " + f1(foot - 330 * k) + ") rotate(" + f1(T / 900) + ")"} d={Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, w = 0.07 + (i % 3) * 0.02; return "M0 0L" + f1(1500 * Math.cos(a - w)) + " " + f1(1500 * Math.sin(a - w)) + "L" + f1(1500 * Math.cos(a + w)) + " " + f1(1500 * Math.sin(a + w)) + "Z"; }).join("")} fill={"url(#" + g + "ray)"} opacity={melt * 0.5} /> : null}
      {melt < 1 ? (
        <g transform={"translate(" + f1(sx) + " " + f1(sy) + ") scale(" + (sr / 100).toFixed(4) + ")"} opacity={(1 - melt) * clamp(climb * 5)}>
          <circle r={mix(up, 190, 165)} fill={"url(#" + g + "glow)"} opacity={0.75} />
          <circle r={100} fill={"url(#" + g + "sun)"} />
          {up > 0.4 ? (
            <>
              <path d={SUN_KOLAM.line} pathLength={1} fill="none" stroke={theme.id === "kaalai" ? "#C8791C" : "#FFF6DA"} strokeWidth={1.1} strokeDasharray="1 1" strokeDashoffset={(1 - tw(T, at.date + 1300, 3000, E.inOutQuad)).toFixed(4)} />
              <path d={SUN_KOLAM.dots} fill={theme.id === "kaalai" ? "#C8791C" : "#FFF6DA"} opacity={tw(T, at.date + 1900, 1400)} />
            </>
          ) : null}
        </g>
      ) : null}
      {/* birds leave the tower with the first sun */}
      {T > at.venue - 300 && T < at.venue + 9000
        ? Array.from({ length: 9 }, (_, i) => {
            const q = (T - at.venue - 200 - i * 190) / 6800;
            if (q <= 0 || q >= 1) return null;
            const dir = i % 3 ? 1 : -1, s = 0.7 + rnd(i, 1, 9) * 0.6, wing = Math.sin(T * 0.013 + i * 1.7) * 11;
            return <path key={i} transform={"translate(" + f1(cx + dir * (60 + Math.pow(q, 0.9) * (380 + rnd(i, 2, 9) * 300))) + " " + f1(foot - 470 * k - Math.sin(q * 1.6) * (170 + rnd(i, 3, 9) * 190)) + ") scale(" + s.toFixed(2) + ")"} d={"M-26 " + f1(-wing) + "Q-12 " + f1(-9 - wing * 0.4) + " 0 0Q12 " + f1(-9 - wing * 0.4) + " 26 " + f1(-wing) + "Q12 " + f1(-3 - wing * 0.2) + " 0 6Q-12 " + f1(-3 - wing * 0.2) + " -26 " + f1(-wing) + "Z"} fill={p.palm} opacity={clamp(q * 8) * clamp((1 - q) * 5)} />;
          })
        : null}
      {/* trees, then the temple */}
      <g transform={push(1 + go * 0.03)}>
        <path d={"M-60 " + (foot + 4) + "V" + (foot - 150) + Array.from({ length: 14 }, (_, i) => "Q" + f1(-60 + (i + 0.5) * ((W + 120) / 14)) + " " + f1(foot - 210 - rnd(i, 1, 4) * 70) + " " + f1(-60 + (i + 1) * ((W + 120) / 14)) + " " + f1(foot - 160 - rnd(i, 2, 4) * 30)).join("") + "V" + (foot + 4) + "Z"} fill={p.far} opacity={0.85} />
        {trees.map(([x, h, s, lean], i) => <Palm key={i} x={cx + x} y={foot} h={h} s={s} lean={lean} T={T} i={i} p={p} />)}
      </g>
      <g transform={push(zoom)}>
        <g transform={"translate(" + cx + " " + foot + ") scale(" + k + ")"}>
          <Still g={g} p={p} l={l} r={r} drop={drop} left={v} />
          {dawn < 1 ? <path d={OUTLINE + (v ? box(l, -170, -238 - l, 138) + hallRoof(l, -230) : box(l, -90, -238 - l, 58)) + box(238, -170, r - 238, 138) + hallRoof(230, r) + box(l, -32, r - l, 32 + drop)} fill={p.veil} opacity={p.veilO * (1 - dawn)} /> : null}
          <NicheLights T={T} g={g} p={p} />
          <Shrines g={g} p={p} />
          {dawn < 1 ? <path d={SHRINE_OUT} fill={p.veil} opacity={p.veilO * 0.72 * (1 - dawn)} /> : null}
        </g>
      </g>
      {/* the tank: the tower upside down in it, light on the ripples, lotus */}
      {dawn < 1 ? <rect y={lake} width={W} height={deep} fill={"url(#" + g + "w1)"} /> : null}
      <rect y={lake} width={W} height={deep} fill={"url(#" + g + "w2)"} opacity={dawn} />
      <g clipPath={"url(#" + g + "tank)"}>
        <g transform={push(zoom)}>
          <g transform={"translate(" + f1(cx + Math.sin(T / 1300) * 3) + " " + f1(lake + drop * k * 0.6) + ") scale(" + k + " " + (-k * 0.6).toFixed(4) + ")"}>
            <use href={"#" + g + "still"} />
            <NicheLights T={T} g={g} p={p} />
            <use href={"#" + g + "front"} />
          </g>
        </g>
        {/* The water laid over it again, not an opacity on the group: older Chromes lost pieces of a see-through group for
            single frames, and the reflection flickered. The same colours come out. */}
        {dawn < 1 ? <rect y={lake} width={W} height={deep} fill={"url(#" + g + "w1)"} opacity={(veil * (1 - dawn)) / (1 - veil * dawn)} /> : null}
        <rect y={lake} width={W} height={deep} fill={"url(#" + g + "w2)"} opacity={veil * dawn} />
        {Array.from({ length: 13 }, (_, i) => {
          const y = lake + 10 + Math.pow(i / 13, 1.3) * deep, w = 70 + rnd(i, 2, 8) * 230 * (0.5 + i / 13);
          return <rect key={i} x={f1(cx + (rnd(i, 1, 8) - 0.5) * W * 0.95 + Math.sin(T / 1100 + i * 1.3) * 24 - w / 2)} y={f1(y)} width={f1(w)} height={2 + i * 0.2} rx={2} fill={p.glow} opacity={0.2 + 0.14 * Math.sin(T / 800 + i)} />;
        })}
        {(v ? [[150, 70, 0.62], [905, 58, 0.55], [300, 172, 0.95], [800, 150, 0.86]] : [[1010, 34, 0.5], [1790, 40, 0.5], [180, 50, 0.6], [620, 62, 0.7]]).map(([x, y, s], i) => (
          <g key={i} transform={"translate(" + f1(x + Math.sin(T / 2600 + i * 2) * 8) + " " + f1(lake + y + Math.sin(T / 1000 + i * 1.7) * 3) + ") scale(" + s + ")"}><Lotus pads={p.palm2} /></g>
        ))}
        {T > end
          ? Array.from({ length: lamps }, (_, i) => {
              const q = (i + 0.6) / lamps, y = lake + 26 + Math.pow(q, 1.25) * (deep - 56);
              return <LeafLamp key={i} i={i} T={T} g={g} glow={p.glow} x={v ? 80 + ((i * 397) % 920) : 80 + ((i * 727) % 1760)} y={y + (1 - tw(T, end + 500 + (1 - q) * 1700, 1800, E.outCubic)) * 60} s={(v ? 0.42 : 0.4) + q * (v ? 0.86 : 0.6)} on={tw(T, end + 500 + (1 - q) * 1700, 900, E.outQuad)} />;
            })
          : null}
      </g>
      {/* the steps we stand on */}
      {slide < (v ? 329 : 189) ? (
        <g transform={"translate(0 " + f1(slide) + ")"}>
          <rect y={near} width={W} height={H - near + 4} fill={"url(#" + g + "floor)"} />
          <Ink of={[[p.granite[0], box(0, near, W, 7)], [p.granite[2], box(0, near + 7, W, 5), 0.6]]} />
          <path d={Array.from({ length: 11 }, (_, i) => "M" + f1(cx + (i - 5) * 150) + " " + (near + 12) + "L" + f1(cx + (i - 5) * 262) + " " + H).join("") + "M0 " + f1(mix(0.38, near, H)) + "H" + W} stroke={p.granite[2]} strokeOpacity={0.45} strokeWidth={3} fill="none" />
          <g transform={"translate(" + cx + " " + f1(near + (H - near) * 0.54) + ") scale(" + (v ? "3.9 0.86" : "3.3 0.4") + ")"}><Kolam k={clamp((T - 2600) / 4200)} color={p.kolam} w={1.5} /></g>
          <Vilakku x={v ? 92 : 985} y={H - (v ? 58 : 34)} s={v ? 1.02 : 0.86} T={T} i={0} on={lit} g={g} />
          <Vilakku x={v ? W - 92 : 1790} y={H - (v ? 58 : 34)} s={v ? 1.02 : 0.86} T={T} i={1} on={clamp((T - 1750) / 700)} g={g} />
        </g>
      ) : null}
      {/* the thoranam */}
      {Array.from({ length: v ? 4 : 7 }, (_, i) => {
        const w = W / (v ? 4 : 7);
        return <g key={i} transform={"translate(" + f1(i * w) + " " + f1(-6 - (1 - tw(T, 700 + i * 90, 1300, E.outBack)) * 150) + ") rotate(" + f1(Math.sin(T / 1500 + i * 0.9) * 0.7) + ")"}><Garland w={w} /></g>;
      })}
    </svg>
  );
}

/* ---------- The temple doors it opens through ---------- */
const DoorLeaf = React.memo(function DoorLeaf({ w, h, flip }: { w: number; h: number; flip: boolean }) {
  const rows = Math.round(h / 240), rh = (h - 60) / rows, cw = (w - 90) / 2;
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ display: "block", transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <Grad id="kg-wood" stops={[[0, "#2A0F0B"], [0.7, "#57261A"], [1, "#7A3A22"]]} />
        <Grad round id="kg-boss" cx="0.38" cy="0.32" r="0.75" stops={[[0, "#FFF0B8"], [0.45, "#E2AC3C"], [1, "#7E4F14"]]} />
      </defs>
      <rect width={w} height={h} fill="url(#kg-wood)" />
      {Array.from({ length: rows * 2 }, (_, i) => {
        const x = 34 + (i % 2) * (cw + 22), y = 30 + Math.floor(i / 2) * rh;
        return (
          <g key={i}>
            <rect x={x} y={y + 8} width={cw} height={rh - 22} fill="#1C0907" fillOpacity={0.55} />
            <rect x={x + 8} y={y + 16} width={cw - 16} height={rh - 38} fill="url(#kg-wood)" stroke="#9A5A2C" strokeWidth={2.5} />
            <circle cx={x + cw / 2} cy={y + rh / 2 - 3} r={34} fill="url(#kg-boss)" />
            <circle cx={x + cw / 2} cy={y + rh / 2 - 3} r={48} fill="none" stroke="#C98F2E" strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
          </g>
        );
      })}
      <path d={"M" + (w - 13) + " 0V" + h} stroke="#C98F2E" strokeWidth={6} />
      {Array.from({ length: rows * 2 }, (_, i) => <circle key={i} cx={w - 13} cy={((i + 0.5) * h) / (rows * 2)} r={11} fill="url(#kg-boss)" />)}
      <circle cx={w - 62} cy={h * 0.52 + 52} r={44} fill="none" stroke="#E2AC3C" strokeWidth={13} />
      <circle cx={w - 62} cy={h * 0.52} r={22} fill="url(#kg-boss)" />
    </svg>
  );
});
function TempleDoors({ t, W, H }: { t: number; W: number; H: number }) {
  const o = tw(t, 450, 2300, E.inOutCubic);
  if (o >= 1) return null;
  const leaf = (s: number): React.CSSProperties => ({ position: "absolute", top: 0, left: s < 0 ? 0 : W / 2, width: W / 2, height: H, transformOrigin: s < 0 ? "0 50%" : "100% 50%", transform: "perspective(" + W * 1.9 + "px) rotateY(" + f1(-s * o * 96) + "deg)", backfaceVisibility: "hidden" });
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 60%", transform: "scale(" + mix(o, 1, 1.35).toFixed(4) + ")", opacity: 1 - tw(t, 2150, 600, E.inQuad) }}>
      <div style={leaf(-1)}><DoorLeaf w={W / 2} h={H} flip={false} /></div>
      <div style={leaf(1)}><DoorLeaf w={W / 2} h={H} flip /></div>
      {/* the light in the gap before they move */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: W / 2 - 60, width: 120, background: "linear-gradient(90deg, rgba(255,205,110,0), rgba(255,226,150,0.85), rgba(255,205,110,0))", opacity: clamp(t / 350) * (1 - tw(t, 500, 700)) }} />
    </div>
  );
}

/* ---------- The couple, from behind: 700 x 820, feet at y = 790 ---------- */
function Couple({ t, w, p, day }: { t: number; w: number; p: Paint; day: boolean }) {
  const sway = Math.sin(t / 1300) * 4, plait = Math.sin(t / 1100 + 1) * 3;
  const skin = "#A2643E", skin2 = "#7F4A2D", gold = "#EDBB4E", hair = "#1B0E10";
  const maalai = (cx: number, y: number, a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => { const q = (i / (n - 1)) * Math.PI; return <circle key={i} cx={f1(cx - Math.cos(q) * a)} cy={f1(y + Math.sin(q) * b)} r={i % 4 === 2 ? 13 : 12} fill={i % 4 === 2 ? "#D7263D" : i % 2 ? "#FFFDF2" : "#F3E7C6"} />; });
  return (
    <svg width={w} height={(w * 820) / 700} viewBox="0 0 700 820" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <Grad id="kg-veshti" stops={[[0, "#D8CBB0"], [0.38, "#FFFDF4"], [0.72, "#F3EAD4"], [1, "#B9A98A"]]} />
        <Grad id="kg-skin" stops={[[0, "#B87650"], [0.5, skin], [1, skin2]]} />
        <Grad id={"kg-silk-" + p.silk[1].slice(1)} stops={[[0, p.silk[0]], [0.36, p.silk[1]], [0.68, p.silk[2]], [1, p.silk[0]]]} />
        <Grad id="kg-zari" stops={[[0, "#B57F22"], [0.4, "#FFE08A"], [1, "#C68E2B"]]} />
      </defs>
      <ellipse cx={350} cy={792} rx={280} ry={18} fill="#000" opacity={day ? 0.18 : 0.34} />

      {/* ---- groom: veshti, angavastram, garland ---- */}
      <path d="M204 752H238L236 780Q220 794 204 782Z M262 752H296L298 782Q282 794 264 780Z" fill={skin2} />
      {/* arms */}
      <path d="M172 200C148 218 140 268 136 322C132 366 140 404 150 440L180 434C176 398 176 366 182 330L200 236Z" fill="url(#kg-skin)" />
      <path d="M328 200C352 218 358 268 360 318C362 360 366 396 374 428L344 438C334 400 326 366 320 330L302 236Z" fill="url(#kg-skin)" />
      <path d="M150 436Q148 466 160 474Q176 476 182 456L180 432Z" fill={skin} />
      <path d="M137 298Q160 306 187 300L185 314Q160 320 136 312Z M313 300Q338 306 359 298L360 312Q338 320 315 314Z" fill="url(#kg-zari)" />
      {/* back */}
      <path d="M212 178Q250 168 288 178C318 184 336 196 332 216C326 268 318 330 316 396Q250 410 184 396C182 330 174 268 168 216C164 196 182 184 212 178Z" fill="url(#kg-skin)" />
      <path d="M250 214V384M212 236Q226 262 216 292M288 236Q274 262 284 292" fill="none" stroke={skin2} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
      {/* veshti */}
      <path d="M184 384Q250 400 316 384C328 500 338 640 344 760Q250 784 156 760C162 640 172 500 184 384Z" fill="url(#kg-veshti)" />
      <path d="M200 420C196 540 190 650 184 758M226 424C224 540 222 660 218 766M306 420C310 540 318 650 322 758" fill="none" stroke="#B5A482" strokeOpacity={0.6} strokeWidth={3} />
      <Ink of={[["url(#kg-zari)", "M262 398C268 520 274 650 278 772L296 770C292 650 286 520 278 397Z"], ["url(#kg-zari)", "M156 760Q250 784 344 760L342 730Q250 754 158 730Z"]]} />
      <path d="M158 722Q250 746 342 722" fill="none" stroke={p.border} strokeWidth={5} />
      <path d="M182 380Q250 396 318 380L320 410Q250 426 180 410Z" fill={p.border} />
      <path d="M182 383Q250 399 318 383M180 406Q250 422 320 406" fill="none" stroke="url(#kg-zari)" strokeWidth={5} />
      {/* angavastram: over the left shoulder, across the back, one end hanging */}
      <path d="M176 192Q198 178 226 178C254 246 290 320 317 372L316 398Q290 402 268 402C232 340 194 262 172 214Z" fill="url(#kg-veshti)" />
      <path d="M226 178C254 246 290 320 317 372M172 214C194 262 232 340 268 402" fill="none" stroke="url(#kg-zari)" strokeWidth={8} />
      <path d={"M172 196Q188 182 210 180L" + f1(214 + sway * 0.5) + " 500L" + f1(170 + sway * 0.6) + " 504Z"} fill="url(#kg-veshti)" />
      <path d={"M210 180L" + f1(214 + sway * 0.5) + " 500M172 196L" + f1(170 + sway * 0.6) + " 504"} stroke="url(#kg-zari)" strokeWidth={6} />
      <path d={"M" + f1(170 + sway * 0.6) + " 482L" + f1(214 + sway * 0.5) + " 478L" + f1(214 + sway * 0.5) + " 500L" + f1(170 + sway * 0.6) + " 504Z"} fill="url(#kg-zari)" />
      {/* neck, garland, head */}
      <path d="M224 140H276V184Q250 196 224 184Z" fill={skin} />
      {maalai(250, 190, 60, 88, 19)}
      {maalai(250, 186, 48, 74, 15)}
      <path d={disc(204, 122, 10) + disc(296, 122, 10)} fill={skin} />
      <path d="M204 116C198 60 224 38 252 38C282 38 302 62 296 116C294 146 280 164 250 164C220 164 206 146 204 116Z" fill={hair} />
      <path d="M222 62C234 50 254 46 272 54M214 84C222 72 234 66 246 64" fill="none" stroke="#4A3134" strokeWidth={5} strokeLinecap="round" />

      {/* ---- bride: Kanjivaram, long plait with jasmine ---- */}
      <path d="M418 268C398 286 388 330 382 372L374 428L400 436C410 404 416 380 422 352L436 292Z" fill="url(#kg-skin)" />
      <path d="M522 268C544 286 554 330 558 376C560 402 560 424 558 446L530 448C528 420 526 392 518 364L502 292Z" fill="url(#kg-skin)" />
      <path d="M418 266C396 284 388 322 382 362L418 370L438 292Z M522 266C544 284 552 322 557 364L520 370L502 292Z" fill={p.blouse} />
      <path d="M384 350L420 358L417 371L381 364Z M519 358L556 352L558 366L520 372Z" fill="url(#kg-zari)" />
      <path d="M376 404L404 412M373 420L400 428M529 414H560M530 432H560" stroke={gold} strokeWidth={6} />
      <path d="M375 412L402 420M529 423H560" stroke="#C6263F" strokeWidth={5} />
      <path d="M531 446Q530 474 544 480Q560 478 558 446Z" fill={skin} />
      {/* joined hands */}
      <path d="M344 432Q348 460 370 462Q394 460 400 434L374 420Z" fill={skin} />
      {/* blouse back, waist */}
      <path d="M426 262Q470 246 514 262Q526 270 520 300L508 374Q470 384 432 374L420 300Q414 270 426 262Z" fill={p.blouse} />
      <path d="M440 256Q470 316 500 256L494 240H446Z M432 372Q470 384 508 372L512 408Q470 418 428 408Z" fill={skin} />
      <path d="M438 258Q470 322 502 258" fill="none" stroke="url(#kg-zari)" strokeWidth={6} />
      {/* the saree */}
      <path d="M426 398Q470 410 514 398C538 432 550 476 556 528C566 620 584 700 600 770Q470 806 342 770C358 700 376 620 386 528C392 476 404 432 426 398Z" fill={"url(#kg-silk-" + p.silk[1].slice(1) + ")"} />
      <path d="M430 424C452 520 520 600 562 640M426 440C436 560 480 680 560 742M512 420C530 500 556 580 580 690" fill="none" stroke={p.silk[0]} strokeOpacity={0.75} strokeWidth={4} />
      <path d="M342 770Q470 806 600 770L588 706Q470 742 356 706Z" fill={p.border} />
      <path d="M342 770Q470 806 600 770L596 746Q470 782 348 746Z M356 706Q470 742 588 706L586 696Q470 732 358 696Z" fill="url(#kg-zari)" />
      {/* the row of temple peaks above the border */}
      <path d={Array.from({ length: 15 }, (_, i) => { const x = 364 + i * 15.6, y = 700 + (1 - Math.pow((i - 7) / 7, 2)) * 19; return "M" + f1(x - 7.8) + " " + f1(y) + "L" + f1(x) + " " + f1(y - 22) + "L" + f1(x + 7.8) + " " + f1(y) + "Z"; }).join("") + Array.from({ length: 11 }, (_, i) => { const x = 372 + i * 20, y = 734 + (1 - Math.pow((i - 5) / 5, 2)) * 18; return "M" + x + " " + f1(y - 8) + "L" + (x + 6) + " " + f1(y) + "L" + x + " " + f1(y + 8) + "L" + (x - 6) + " " + f1(y) + "Z"; }).join("")} fill="url(#kg-zari)" />
      <g fill={gold} opacity={0.92}>{[[492, 470], [524, 500], [484, 530], [516, 560], [548, 590], [488, 594], [520, 628], [556, 656], [486, 660]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r={5} />)}</g>
      {/* pallu: over the left shoulder and down the back */}
      <path d={"M410 272Q430 254 454 258C458 360 450 470 " + f1(456 + sway) + " 640L" + f1(362 + sway * 1.5) + " 634C376 500 398 380 410 272Z"} fill={"url(#kg-silk-" + p.silk[1].slice(1) + ")"} />
      <path d={"M454 258C458 360 450 470 " + f1(456 + sway) + " 640M410 272C398 380 376 500 " + f1(362 + sway * 1.5) + " 634"} fill="none" stroke="url(#kg-zari)" strokeWidth={9} />
      <path d={"M" + f1(370 + sway * 1.3) + " 560L" + f1(453 + sway * 0.8) + " 564L" + f1(456 + sway) + " 640L" + f1(362 + sway * 1.5) + " 634Z"} fill="url(#kg-zari)" />
      <path d={"M" + f1(369 + sway * 1.3) + " 578L" + f1(454 + sway * 0.8) + " 582M" + f1(366 + sway * 1.4) + " 604L" + f1(455 + sway) + " 609"} stroke={p.border} strokeWidth={7} />
      <g fill={gold}>{[[424, 330], [416, 384], [430, 430], [406, 470], [428, 516]].map(([x, y]) => <circle key={y} cx={x} cy={y} r={5} />)}</g>
      <path d="M424 396Q470 410 516 396L520 414Q470 428 420 414Z" fill="url(#kg-zari)" />
      <circle cx={470} cy={411} r={9} fill="#C6263F" stroke={BRASS_LIT} strokeWidth={3} />
      {/* neck, head, plait */}
      <path d="M448 214H492V258Q470 270 448 258Z" fill={skin} />
      <path d="M424 192V210M516 192V210" stroke={gold} strokeWidth={5} />
      <Ink of={[[gold, "M416 210H432L436 224H412Z M508 210H524L528 224H504Z"], [hair, "M426 178C424 142 446 126 470 126C494 126 516 142 514 178C512 214 494 230 470 230C446 230 428 214 426 178Z"]]} />
      <g transform={"rotate(" + f1(plait * 0.35) + " 470 220)"}>
        <path d="M448 214C444 300 452 420 460 520H482C490 420 496 300 492 214Z" fill={hair} />
        {/* jasmine wound round it, gold discs down the middle, tassels */}
        {Array.from({ length: 13 }, (_, r) => {
          const y = 226 + r * 22.5, a = 26 - r * 1.05;
          return [-1, -0.34, 0.34, 1].map((q) => <circle key={r + "" + q} cx={f1(470 + q * a)} cy={f1(y + (1 - q * q) * 7)} r={f1(7.6 - r * 0.14)} fill={(r + (q > 0 ? 1 : 0)) % 2 ? "#FFFEF6" : "#F4EBD2"} />);
        })}
        {[250, 306, 362, 418, 474].map((y, i) => <g key={y}><circle cx={470} cy={y} r={11.5 - i} fill="url(#kg-zari)" /><circle cx={470} cy={y} r={4.6 - i * 0.4} fill="#C6263F" /></g>)}
        <path d="M462 518L454 556M471 520V564M480 518L488 556" stroke={hair} strokeWidth={5} />
        <path d={disc(453, 562, 8) + disc(471, 570, 8) + disc(489, 562, 8)} fill={gold} />
      </g>
      {Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI * (0.02 + (i / 12) * 0.96);
        return <circle key={i} cx={f1(470 - Math.cos(a) * 36)} cy={f1(186 + Math.sin(a) * 30)} r={7.4} fill={i % 2 ? "#FFFEF6" : "#F4EBD2"} />;
      })}
      <circle cx={470} cy={170} r={18} fill="url(#kg-zari)" />
      <circle cx={470} cy={170} r={8} fill="#C6263F" />
      {/* the sun's light on their shoulders */}
      <path d="M204 116C198 60 224 38 252 38M172 200C148 218 140 268 136 322M514 178C516 150 500 128 474 126M522 268C544 286 554 330 558 376" fill="none" stroke={p.sun[1]} strokeWidth={4} strokeOpacity={0.75} strokeLinecap="round" />
    </svg>
  );
}

/** A brass chain with jasmine wound round it, for the swing. */
const Chain = React.memo(function Chain({ x, h }: { x: number; h: number }) {
  return (
    <g>
      <path d={"M" + x + " 0V" + h} stroke={BRASS_DARK} strokeWidth={9} />
      <path d={"M" + x + " 0V" + h} stroke={BRASS} strokeWidth={9} strokeDasharray="14 7" />
      {Array.from({ length: Math.floor(h / 26) }, (_, i) => <circle key={i} cx={x + (i % 2 ? 9 : -9)} cy={14 + i * 26} r={11} fill={i % 5 === 3 ? "#E8741C" : i % 2 ? "#FFFDF2" : "#F3E7C6"} />)}
    </g>
  );
});

/* ---------- The template ---------- */
/** What kalyanaGopuram draws; its fields, colours and sample text are in ../kalyana-gopuram.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => (
    <>
      <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} at={clock(data)} />
      <Petals t={T} color={theme.id === "kaalai" ? "#E56A86" : "#FFFBEC"} count={9 + Math.round(9 * clamp((T - total + LEN.close) / 1500))} W={W} H={H} seed={17} />
    </>
  ),

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme), day = theme.id === "kaalai";
    const hdr = HEADERS[data.language] ?? HEADERS.tamil;
    const own = String(data.headerText ?? "").trim();
    // Cinzel is all capitals, a little wider than the fonts nameSize() was made for.
    const caps = (xs: string[], max: number, width: number) => nameSize(xs, max, width / 1.1);
    const longest = (x: unknown) => String(x ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0];
    const size = caps([data.brideName, data.groomName], S(146, 128), S(960, 850));
    const range = [prettyTime(data.muhurthamStart), prettyTime(data.muhurthamEnd)].filter(Boolean).join(" – ");
    const body = (fs: number, more: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: fs, lineHeight: 1.35, ...more });
    const between = { in: { kind: "fade" as const, dur: 800 }, out: { kind: "fade" as const, dur: OUT } };

    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: LEN.title,
        out: { kind: "fade", dur: OUT },
        render: ({ t, W, H }) => (
          <>
            <Words v={v} H={H} gap={S(22, 20)}>
              <Kicker t={t} theme={theme} v={v} start={2200} size={S(37, 32)} spacing={S("0.1em", "0.08em")} color={theme.ink}>{data.kicker}</Kicker>
              <Headline t={t} theme={theme} v={v} start={2500} size={own ? nameSize([longest(own)], S(130, 118), S(900, 800)) : S(hdr.size[0], hdr.size[1])} font={own ? "var(--f-cinzel), " + hdr.font : hdr.font} color={theme.accent} lineHeight={data.language === "english" ? 1.2 : 1.5}>
                {own || hdr.title}
              </Headline>
              <DiamondRule t={t} start={3100} width={S(360, 380)} color={theme.line} />
              {own ? null : <div style={{ fontFamily: hdr.font, color: theme.ink, fontSize: S(52, 48), lineHeight: 1.5, ...rise(t, { start: 3300, dur: 900, dist: 18 }) }}>{hdr.sub}</div>}
            </Words>
            <TempleDoors t={t} W={W} H={H} />
          </>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: LEN.names,
        ...between,
        render: ({ t, H }) => {
          const up = tw(t, 100, 1500, E.outCubic), w = S(650, 560);
          return (
            <>
              <div style={{ position: "absolute", left: S((1080 - w) / 2, 1385 - w / 2), bottom: S(44, 16), transform: "translateY(" + f1((1 - up) * 130) + "px)", opacity: clamp(up * 1.6) }}>
                <Couple t={t} w={w} p={p} day={day} />
              </div>
              <Words v={v} H={H} gap={S(14, 18)}>
                <Headline t={t} theme={theme} v={v} start={500} size={size} lineHeight={1.3} style={{ fontWeight: 600 }}>{data.brideName}</Headline>
                <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.accent, fontFamily: "var(--f-playfair)", fontStyle: "italic", fontSize: S(66, 62), lineHeight: 1, ...fade(t, { start: 1000, dur: 900 }) }}>
                  <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
                  &amp;
                  <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
                </div>
                <Headline t={t} theme={theme} v={v} start={1200} size={size} lineHeight={1.3} style={{ fontWeight: 600 }}>{data.groomName}</Headline>
                <div style={body(S(48, 46), { letterSpacing: "0.02em", ...rise(t, { start: 2000, dur: 900, dist: 18 }) })}>{data.inviteLine}</div>
              </Words>
            </>
          );
        },
      },
    ];

    if (data.photo?.src)
      scenes.push({
        id: "photo",
        label: "Your photo",
        duration: LEN.photo,
        ...between,
        // The photo comes down on an oonjal, the swing of South Indian weddings, and settles.
        render: ({ t, d, H }) => {
          const w = S(760, 600), h = S(1010, 740), top = S((H - h) / 2 - 40, 150);
          const down = tw(t, 0, 1700, E.outCubic);
          const swing = Math.sin(t / 820) * mix(clamp(t / 5000), 2.4, 0.9);
          return (
            <div style={{ position: "absolute", left: S((1080 - w) / 2, 200), top: 0, width: w, height: top + h, transformOrigin: "50% -300px", transform: "translateY(" + f1((down - 1) * (top + h) * 0.6) + "px) rotate(" + swing.toFixed(3) + "deg)", opacity: clamp(down * 2) }}>
              <svg width={w} height={top + h + 90} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <Chain x={-6} h={top + h + 20} />
                <Chain x={w + 6} h={top + h + 20} />
                {/* the plank */}
                <path d={box(-58, top + h + 10, w + 116, 34)} fill="#8A4524" />
                <path d={box(-58, top + h + 10, w + 116, 9)} fill="#C9793E" />
                <path d={box(-58, top + h + 38, w + 116, 6)} fill="#4E2212" />
                <path d={each((x) => box(w / 2 + x - 15, top + h + 6, 30, 42), [w / 2 + 6])} fill={BRASS} />
                {Array.from({ length: 11 }, (_, i) => (
                  <g key={i} transform={"translate(" + f1(((i + 0.5) * w) / 11) + " " + (top + h + 44) + ")"}>
                    <circle cy={8} r={9} fill="#FFFDF2" />
                    <circle cy={24} r={9} fill="#F3E7C6" />
                    <circle cy={41} r={11} fill={i % 2 ? "#D7263D" : "#E8741C"} />
                  </g>
                ))}
              </svg>
              <div style={{ position: "absolute", left: 0, top, width: w, height: h, padding: 14, background: "linear-gradient(120deg," + BRASS_DARK + "," + BRASS_LIT + " 30%," + BRASS + " 60%," + BRASS_DARK + ")", borderRadius: 10 }}>
                <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%", borderRadius: 4 }} />
              </div>
            </div>
          );
        },
      });

    if (data.brideParents || data.groomParents)
      scenes.push({
        id: "families",
        label: "Families",
        duration: LEN.families,
        ...between,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(18, 18)}>
            {[
              [data.brideName, data.brideParents],
              [data.groomName, data.groomParents],
            ].map(([n, par], i) => (
              <React.Fragment key={i}>
                {i ? <DiamondRule t={t} start={800} width={S(300, 320)} color={theme.line} /> : null}
                <div>
                  <Headline t={t} theme={theme} v={v} start={200 + i * 600} size={caps([n], S(92, 88), S(920, 830))} color={theme.accent} lineHeight={1.3} style={{ fontWeight: 600 }}>{n}</Headline>
                  {par ? <div style={body(S(46, 44), rise(t, { start: 550 + i * 600, dur: 900, dist: 16 }))}>{par}</div> : null}
                </div>
              </React.Fragment>
            ))}
          </Words>
        ),
      });

    scenes.push(
      {
        id: "date",
        label: "Date",
        duration: LEN.date,
        out: { kind: "fade", dur: OUT },
        // The sun itself is in the backdrop, so it can rise from behind the tower; these are the words in it.
        render: ({ t, H }) => {
          const s = sunSeat(H, v), d = dateParts(data.weddingDate), ink = "#5A1420", red = "#A3172F";
          const line = (a: number): React.CSSProperties => ({ fontFamily: theme.fontBody, color: ink, ...rise(t, { start: a, dur: 900, dist: 16 }) });
          return (
            <div style={{ position: "absolute", left: s.x - s.r, top: s.y - s.r - S(16, 0), width: s.r * 2, height: s.r * 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <div style={{ ...line(1700), fontFamily: theme.fontDisplay, color: red, fontWeight: 600, fontSize: S(50, 46), letterSpacing: "0.04em", lineHeight: 1.2 }}>Muhurtham</div>
              <div style={{ ...line(1900), fontSize: S(42, 40), letterSpacing: "0.06em", marginTop: S(8, 4) }}>{d.weekday}</div>
              <Headline t={t} theme={theme} v={v} start={2000} size={S(180, 146)} color={red} lineHeight={1.12} style={{ fontWeight: 600 }}>{String(Number(d.day))}</Headline>
              <div style={{ ...line(2300), fontFamily: theme.fontDisplay, fontSize: S(48, 46), letterSpacing: "0.03em", lineHeight: 1.2 }}>{d.month} {d.year}</div>
              {range ? <div style={{ ...line(2600), fontSize: S(43, 42), marginTop: S(12, 6) }}>{range}</div> : null}
            </div>
          );
        },
      },
      {
        id: "venue",
        label: "Venue",
        duration: LEN.venue,
        ...between,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(12, 12)}>
            <Kicker t={t} theme={theme} v={v} start={200} size={36} color={theme.ink}>
              At
            </Kicker>
            <Headline t={t} theme={theme} v={v} start={450} size={caps([longest(data.venueName)], S(98, 92), S(920, 830))} color={theme.accent} lineHeight={1.25} style={{ fontWeight: 600 }}>{data.venueName}</Headline>
            {lines(data.venueAddress).map((l, i) => <div key={i} style={body(S(48, 46), rise(t, { start: 1000 + i * 150, dur: 900, dist: 16 }))}>{l}</div>)}
          </Words>
        ),
      }
    );

    if (data.showReception !== false && data.receptionDate) {
      const r = dateParts(data.receptionDate);
      scenes.push({
        id: "reception",
        label: "Reception",
        duration: LEN.reception,
        ...between,
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(16, 16)}>
            <Headline t={t} theme={theme} v={v} start={150} size={S(94, 92)} color={theme.accent} lineHeight={1.3} style={{ fontWeight: 600 }}>
              Reception
            </Headline>
            <div style={body(S(52, 52), rise(t, { start: 550, dur: 900, dist: 18 }))}>{r.weekday}, {Number(r.day)} {r.month} {r.year}</div>
            {prettyTime(data.receptionTime) ? <div style={body(S(46, 46), rise(t, { start: 750, dur: 900, dist: 16 }))}>{prettyTime(data.receptionTime)} onwards</div> : null}
            <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} />
            {data.receptionVenue ? <div style={body(S(58, 56), rise(t, { start: 1100, dur: 900, dist: 16 }))}>{data.receptionVenue}</div> : null}
          </Words>
        ),
      });
    }

    scenes.push({
      id: "close",
      label: "Closing",
      duration: LEN.close,
      in: { kind: "fade", dur: 900 },
      render: ({ t, H }) => (
        <Words v={v} H={H} gap={S(28, 26)}>
          <Headline t={t} theme={theme} v={v} start={400} size={nameSize([longest(data.closingLine)], S(70, 68), S(760, 700))} lineHeight={1.35} style={{ textWrap: "balance" }}>{data.closingLine}</Headline>
          <DiamondRule t={t} start={1100} width={S(340, 360)} color={theme.line} />
          <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: theme.accent, fontSize: caps([data.brideName + " & " + data.groomName], S(68, 66), S(960, 850)), lineHeight: 1.3, ...rise(t, { start: 1400, dur: 1000, dist: 20 }) }}>
            {data.brideName} &amp; {data.groomName}
          </div>
          {data.rsvp ? <div style={body(S(44, 42), fade(t, { start: 2100, dur: 1000 }))}>{data.rsvp}</div> : null}
        </Words>
      ),
    });
    return scenes;
  },
};
