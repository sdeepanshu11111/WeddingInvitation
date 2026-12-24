import React from "react";
import type { Scene, TemplateDef, Theme } from "../types";
import { E, clamp, fade, mix, rise, tw } from "../anim";
import { DiamondRule, Petals, Photo } from "@/components/primitives";
import { DateBlock, Headline, Kicker, VenueBlock } from "@/components/blocks";

/* Sandhya Mahal, "the palace at dusk" (2026-12-24): the first of the illustrated designs. One painted place that every
   scene happens in, in layers with depth: sky, stars, clouds, hills, a sandstone palace whose windows light up one by one,
   and a lake that mirrors it with diyas floating on it. The invite opens looking through a dark arch and the camera walks
   out of it; the couple then stand on the terrace, seen from behind, watching the palace (no faces to get wrong); the moon
   rises with the date in it. All of it is plain SVG and a function of time.
   The words live in the sky in 9:16 (the palace is anchored to the bottom of the canvas, which is 1920 to 2400 tall on a
   guest's phone) and on the left in 16:9 (the palace stands on the right). */

const rnd = (i: number, k: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
const f1 = (n: number) => n.toFixed(1);

/** The painted colours of a palette (the Palette itself only holds text and accent colours). */
type Paint = { sky: string[]; hill: string; hill2: string; lit: string; stone: string; shade: string; trim: string; glow: string; unlit: string; water: string[]; stars: number; glowSky: string; floor: string; floor2: string };
const PAINT: Record<string, Paint> = {
  sandhya: { sky: ["#170F3A", "#41205F", "#93345F", "#E5774F", "#FBC177"], hill: "#6E2F58", hill2: "#4B2450", lit: "#F7B183", stone: "#CF7A62", shade: "#74335A", trim: "#FFD9A6", glow: "#FFE39B", unlit: "#552549", water: ["#A84B5B", "#3A1C4B", "#150D30"], stars: 1, glowSky: "#FFD48A", floor: "#5B2A4C", floor2: "#2A1536" },
  chandni: { sky: ["#050B1F", "#0C1E40", "#1B4063", "#47758C", "#9DBFBF"], hill: "#24506A", hill2: "#17384F", lit: "#C4D6DF", stone: "#7F9DB2", shade: "#2C4A66", trim: "#E8F1F0", glow: "#FFDF94", unlit: "#1E3650", water: ["#37647C", "#0F2944", "#050D20"], stars: 1, glowSky: "#D9EBE2", floor: "#2B4A63", floor2: "#0E2036" },
  gulabi: { sky: ["#4A0B36", "#93164F", "#D34270", "#F48E84", "#FFD3A8"], hill: "#A83C66", hill2: "#7C2453", lit: "#FFCDB4", stone: "#EE967F", shade: "#A03C62", trim: "#FFE8CF", glow: "#FFF0B5", unlit: "#7E2850", water: ["#D9647B", "#7C2050", "#360A2A"], stars: 0.5, glowSky: "#FFE1AE", floor: "#8E2F57", floor2: "#4A1237" },
  subah: { sky: ["#FFF3E2", "#FEE6CF", "#FBD0B4", "#F6B296", "#FBDDB4"], hill: "#E3A08D", hill2: "#CF8580", lit: "#FFF6E9", stone: "#F6D3B4", shade: "#CC8C78", trim: "#FFFDF6", glow: "#C96A45", unlit: "#B87A6C", water: ["#F3B79E", "#DE9A8C", "#B96F70"], stars: 0, glowSky: "#FFF6D6", floor: "#D99C84", floor2: "#A8635E" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.sandhya;

/* ------------------------------------------------------------------ *
 * The palace: 1200 x 800, standing on y = 800
 * ------------------------------------------------------------------ */

/** A ribbed onion dome on a lotus collar, with its finial. */
function Dome({ x, y, r, id, p }: { x: number; y: number; r: number; id: string; p: Paint }) {
  const d = "M" + f1(x - r) + " " + y + "C" + f1(x - r * 1.22) + " " + f1(y - r * 0.72) + " " + f1(x - r * 0.62) + " " + f1(y - r * 1.12) + " " + x + " " + f1(y - r * 1.6) + "C" + f1(x + r * 0.62) + " " + f1(y - r * 1.12) + " " + f1(x + r * 1.22) + " " + f1(y - r * 0.72) + " " + f1(x + r) + " " + y + "Z";
  const rib = (k: number) => "M" + f1(x + r * k) + " " + y + "C" + f1(x + r * k * 1.25) + " " + f1(y - r * 0.75) + " " + f1(x + r * k * 0.6) + " " + f1(y - r * 1.12) + " " + x + " " + f1(y - r * 1.56);
  const n = Math.max(5, Math.round(r / 9));
  return (
    <g>
      <path d={d} fill={"url(#" + id + "-dome)"} />
      <path d={[-0.55, 0, 0.55].map(rib).join("")} fill="none" stroke={p.shade} strokeOpacity={0.35} strokeWidth={Math.max(1.4, r * 0.022)} />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={x - r + ((i + 0.5) * 2 * r) / n} cy={y} r={(r / n) * 1.02} fill={p.trim} fillOpacity={0.85} />
      ))}
      <rect x={x - r * 1.08} y={y + r * 0.04} width={r * 2.16} height={r * 0.16} rx={r * 0.05} fill={p.stone} />
      <path d={"M" + x + " " + f1(y - r * 1.55) + "V" + f1(y - r * 2.05)} stroke={p.trim} strokeWidth={Math.max(2, r * 0.045)} />
      <circle cx={x} cy={y - r * 1.68} r={r * 0.09} fill={p.trim} />
      <circle cx={x} cy={y - r * 1.86} r={r * 0.055} fill={p.trim} />
    </g>
  );
}

/** A cusped arch opening: x is its centre, y its foot. */
const cusp = (x: number, y: number, w: number, h: number) => {
  const l = x - w / 2, r = x + w / 2, s = y - h * 0.62;
  return "M" + f1(l) + " " + f1(y) + "V" + f1(s) + "Q" + f1(l + w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(l + w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(l + w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(x - w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(x - w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x) + " " + f1(y - h) + "Q" + f1(x + w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x + w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(r - w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(r - w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(r - w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(r) + " " + f1(s) + "V" + f1(y) + "Z";
};

/** A chhatri: a small dome on four pillars with an eave; the evening shows through it. */
function Chhatri({ x, y, w, id, p }: { x: number; y: number; w: number; id: string; p: Paint }) {
  const h = w * 0.72, top = y - h;
  return (
    <g>
      <rect x={x - w * 0.46} y={top} width={w * 0.92} height={h} fill={p.glow} fillOpacity={0.5} />
      {[-0.46, -0.17, 0.1, 0.38].map((k, i) => (
        <rect key={i} x={x + w * k} y={top} width={w * 0.085} height={h} fill={i > 1 ? p.stone : p.lit} />
      ))}
      <rect x={x - w * 0.56} y={y - w * 0.07} width={w * 1.12} height={w * 0.1} fill={p.lit} />
      <path d={"M" + f1(x - w * 0.68) + " " + f1(top + w * 0.05) + "L" + f1(x - w * 0.48) + " " + f1(top - w * 0.09) + "H" + f1(x + w * 0.48) + "L" + f1(x + w * 0.68) + " " + f1(top + w * 0.05) + "Z"} fill={p.shade} />
      <Dome x={x} y={top - w * 0.12} r={w * 0.4} id={id} p={p} />
    </g>
  );
}

/** A block of wall: lit from the left, a frieze, and battlements. */
function Wall({ x, y, w, h, id, p, merlon = 26 }: { x: number; y: number; w: number; h: number; id: string; p: Paint; merlon?: number }) {
  const n = Math.floor(w / merlon);
  const step = w / n;
  let teeth = "";
  for (let i = 0; i < n; i++) {
    const a = x + i * step + step * 0.14, b = a + step * 0.72;
    teeth += "M" + f1(a) + " " + y + "V" + f1(y - step * 0.5) + "Q" + f1((a + b) / 2) + " " + f1(y - step * 1.1) + " " + f1(b) + " " + f1(y - step * 0.5) + "V" + y + "Z";
  }
  return (
    <g>
      <path d={teeth} fill={p.lit} />
      <rect x={x} y={y} width={w} height={h} fill={"url(#" + id + "-wall)"} />
      <rect x={x} y={y + 8} width={w} height={5} fill={p.trim} fillOpacity={0.6} />
      <rect x={x} y={y + 20} width={w} height={2.5} fill={p.shade} fillOpacity={0.45} />
    </g>
  );
}

type Win = { x: number; y: number; w: number; h: number };
const row = (y: number, w: number, h: number, xs: number[]): Win[] => xs.map((x) => ({ x, y, w, h }));
/** Every window, in no particular order: they light up one after another. */
const WINDOWS: Win[] = [
  ...row(560, 34, 62, [92, 150, 208, 992, 1050, 1108]),
  ...row(700, 40, 78, [92, 150, 208, 992, 1050, 1108]),
  ...row(430, 34, 60, [330, 384, 816, 870]),
  ...row(560, 38, 72, [318, 372, 426, 774, 828, 882]),
  ...row(705, 42, 84, [318, 372, 426, 774, 828, 882]),
  ...row(310, 36, 66, [500, 550, 650, 700]),
  ...row(320, 50, 88, [600]),
  ...row(450, 40, 74, [490, 545, 655, 710]),
  ...row(455, 56, 96, [600]),
];

/** The stone, drawn once: nothing in it moves, so React keeps it between frames. */
const PalaceStone = React.memo(function PalaceStone({ id, paint: p }: { id: string; paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id={id + "-wall"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.lit} />
          <stop offset="0.45" stopColor={p.stone} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
        <linearGradient id={id + "-dome"} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0.05" stopColor={p.trim} />
          <stop offset="0.45" stopColor={p.lit} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
      </defs>
      {/* far wings and their end pavilions */}
      <Wall x={50} y={470} w={210} h={330} id={id} p={p} />
      <Wall x={940} y={470} w={210} h={330} id={id} p={p} />
      <Chhatri x={82} y={458} w={78} id={id} p={p} />
      <Chhatri x={1118} y={458} w={78} id={id} p={p} />
      {/* main block */}
      <Wall x={285} y={345} w={630} h={455} id={id} p={p} />
      <Dome x={357} y={330} r={48} id={id} p={p} />
      <Dome x={843} y={330} r={48} id={id} p={p} />
      {/* round towers */}
      {[262, 938].map((x) => (
        <g key={x}>
          <rect x={x - 40} y={300} width={80} height={500} fill={"url(#" + id + "-wall)"} />
          {[330, 470, 610].map((y) => (
            <rect key={y} x={x - 46} y={y} width={92} height={13} rx={4} fill={p.trim} fillOpacity={0.75} />
          ))}
          <path d={[430, 570, 720].map((y) => cusp(x, y, 26, 56)).join("")} fill={p.unlit} />
          <Chhatri x={x} y={300} w={96} id={id} p={p} />
        </g>
      ))}
      {/* the tall centre, its balcony, its great dome */}
      <Wall x={455} y={210} w={290} h={590} id={id} p={p} merlon={29} />
      <Chhatri x={486} y={202} w={56} id={id} p={p} />
      <Chhatri x={714} y={202} w={56} id={id} p={p} />
      <rect x={510} y={186} width={180} height={26} rx={4} fill={p.stone} />
      <Dome x={600} y={184} r={86} id={id} p={p} />
      <path d="M440 332H760L748 352H452Z M440 472H760L748 492H452Z" fill={p.shade} fillOpacity={0.75} />
      <path d="M440 326H760V334H440Z M440 466H760V474H440Z" fill={p.trim} />
      {/* the gate */}
      <path d={cusp(600, 800, 190, 292)} fill={p.trim} />
      <path d={cusp(600, 800, 166, 270)} fill={p.shade} />
      {/* window surrounds, dark until they light */}
      <path d={WINDOWS.map((w) => cusp(w.x, w.y + 3, w.w + 9, w.h + 9)).join("")} fill={p.trim} fillOpacity={0.55} />
      <path d={WINDOWS.map((w) => cusp(w.x, w.y, w.w, w.h)).join("")} fill={p.unlit} />
      {/* steps to the water */}
      <path d="M470 772H730V782H470Z M440 782H760V792H440Z M400 792H800V802H400Z" fill={p.lit} />
      <rect x={30} y={788} width={1140} height={14} fill={p.shade} />
    </g>
  );
});

/** The lamps: `T` is the invite's own time, so they keep burning from scene to scene. */
function PalaceLights({ T, paint: p }: { T: number; paint: Paint }) {
  const gate = clamp((T - 900) / 1600);
  return (
    <g fill={p.glow}>
      <path d={cusp(600, 800, 166, 270)} opacity={gate * 0.92} />
      <path d={cusp(600, 800, 84, 190)} fill={p.trim} opacity={gate * 0.7} />
      {WINDOWS.map((w, i) => {
        const on = clamp((T - 1200 - rnd(i, 4) * 5200) / 500);
        return on ? <path key={i} d={cusp(w.x, w.y, w.w, w.h)} opacity={on * (0.86 + 0.1 * Math.sin(T * 0.004 + i * 1.7))} /> : null;
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * The place: sky, hills, palace, lake
 * ------------------------------------------------------------------ */

/** Where the palace stands: k = its scale, x = its left edge, y = the waterline. */
const place = (W: number, H: number, v: boolean) => {
  const k = v ? 0.93 : 0.82;
  return { k, x: v ? (W - 1200 * k) / 2 : 885, y: v ? H - 400 : 905 };
};

const Stars = React.memo(function Stars({ W, H, n }: { W: number; H: number; n: number }) {
  return (
    <g fill="#fff">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={f1(rnd(i, 1, 5) * W)} cy={f1(Math.pow(rnd(i, 2, 5), 1.4) * H * 0.5)} r={f1(0.8 + rnd(i, 3, 5) * 1.6)} opacity={f1(0.2 + rnd(i, 4, 5) * 0.45)} />
      ))}
    </g>
  );
});

/** `fill` is a gradient that thins out towards the flat foot, so a cloud melts into the sky. */
function Cloud({ x, y, s, fill, o }: { x: number; y: number; s: number; fill: string; o: number }) {
  return <path transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s + ")"} fill={"url(#" + fill + ")"} opacity={o} d="M0 0C40 -26 92 -22 120 -10C150 -46 226 -48 262 -18C300 -34 356 -26 380 0C420 2 440 12 452 20H-60C-44 10 -24 2 0 0Z" />;
}

/** A clay lamp on the water, with its light on the ripples. */
function FloatingDiya({ x, y, s, t, i, glow }: { x: number; y: number; s: number; t: number; i: number; glow: string }) {
  const bob = Math.sin(t / 900 + i * 1.9) * 5;
  const fl = 1 + 0.12 * Math.sin(t * 0.011 + i * 2.3);
  return (
    <g transform={"translate(" + f1(x + Math.sin(t / 2600 + i) * 14) + " " + f1(y + bob) + ") scale(" + s.toFixed(2) + ")"}>
      <ellipse cy={-16} rx={74} ry={66} fill="url(#sm-lamp)" opacity={0.75 * fl} />
      <ellipse cy={30} rx={40} ry={7} fill={glow} opacity={0.3} />
      <ellipse cy={44} rx={24} ry={4} fill={glow} opacity={0.2} />
      <path d="M-34 0C-28 24 28 24 34 0Z" fill="#8E3F22" />
      <ellipse rx={34} ry={7} fill="#D98544" />
      <ellipse rx={26} ry={4.5} fill="#6B2C18" />
      <path d={"M0 " + f1(-44 * fl) + "C12 -24 11 -8 0 -3C-11 -8 -12 -24 0 " + f1(-44 * fl) + "Z"} fill="#FFB43C" />
      <path d={"M0 " + f1(-30 * fl) + "C6 -18 6 -8 0 -5C-6 -8 -6 -18 0 " + f1(-30 * fl) + "Z"} fill="#FFF6CF" />
    </g>
  );
}

function Place({ T, total, theme, W, H, vertical: v }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const p = paintOf(theme);
  const at = place(W, H, v);
  const go = clamp(T / Math.max(1, total)); // the slow push-in over the whole invite
  const zoom = 1 + go * 0.07;
  const cx = at.x + 600 * at.k;
  const push = (z: number) => "translate(" + f1(cx) + " " + at.y + ") scale(" + z.toFixed(4) + ") translate(" + f1(-cx) + " " + -at.y + ")";
  const dusk = clamp(T / 6000); // the glow behind the palace settles as the lamps come on
  const diyas = v ? 8 : 7;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sm-sky" x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => (
            <stop key={i} offset={[0, 0.3, 0.58, 0.84, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="sm-water" x1="0" y1="0" x2="0" y2="1">
          {p.water.map((c, i) => (
            <stop key={i} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id="sm-sun">
          <stop offset="0" stopColor={p.glowSky} stopOpacity={0.95} />
          <stop offset="0.35" stopColor={p.glowSky} stopOpacity={0.45} />
          <stop offset="1" stopColor={p.glowSky} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sm-lamp">
          <stop offset="0" stopColor="#FFD27A" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFB347" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="sm-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.water[0]} stopOpacity={0} />
          <stop offset="1" stopColor={p.water[1]} stopOpacity={1} />
        </linearGradient>
        {[3, 4].map((n) => (
          <linearGradient key={n} id={"sm-c" + n} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.1" stopColor={p.sky[n]} />
            <stop offset="1" stopColor={p.sky[n]} stopOpacity={0} />
          </linearGradient>
        ))}
        <clipPath id="sm-lake">
          <rect x={0} y={at.y} width={W} height={H - at.y} />
        </clipPath>
      </defs>
      <rect width={W} height={at.y + 2} fill="url(#sm-sky)" />
      {p.stars ? (
        <g opacity={p.stars * (0.55 + 0.45 * dusk)}>
          <Stars W={W} H={H} n={v ? 90 : 110} />
          {Array.from({ length: 7 }, (_, i) => {
            const a = Math.max(0, Math.sin(T / 700 + i * 2.1));
            const s = 5 + a * 9;
            return <path key={i} transform={"translate(" + f1(rnd(i, 7, 5) * W) + " " + f1(rnd(i, 8, 5) * at.y * 0.5) + ")"} d={"M0 " + f1(-s) + "Q0 0 " + f1(s) + " 0Q0 0 0 " + f1(s) + "Q0 0 " + f1(-s) + " 0Q0 0 0 " + f1(-s) + "Z"} fill="#fff" opacity={f1(0.2 + a * 0.8)} />;
          })}
        </g>
      ) : null}
      <circle cx={cx} cy={at.y - 180} r={v ? 720 : 640} fill="url(#sm-sun)" opacity={0.95 - dusk * 0.25} />
      <Cloud x={-120 + T * 0.009} y={at.y - (v ? 690 : 560)} s={1.15} fill="sm-c3" o={0.6} />
      <Cloud x={W * 0.62 - T * 0.007} y={at.y - (v ? 560 : 660)} s={1.3} fill="sm-c4" o={0.5} />
      <Cloud x={W * 0.2 + T * 0.005} y={at.y - (v ? 480 : 420)} s={0.9} fill="sm-c4" o={0.55} />
      {/* hills, moving less than the palace */}
      <g transform={push(1 + go * 0.025)}>
        <path d={"M-60 " + at.y + "V" + (at.y - 190) + "Q" + f1(W * 0.14) + " " + (at.y - 330) + " " + f1(W * 0.33) + " " + (at.y - 210) + "T" + f1(W * 0.7) + " " + (at.y - 230) + "T" + (W + 60) + " " + (at.y - 260) + "V" + at.y + "Z"} fill={p.hill} opacity={0.55} />
        <path d={"M-60 " + at.y + "V" + (at.y - 90) + "Q" + f1(W * 0.2) + " " + (at.y - 200) + " " + f1(W * 0.42) + " " + (at.y - 110) + "T" + f1(W * 0.8) + " " + (at.y - 120) + "T" + (W + 60) + " " + (at.y - 130) + "V" + at.y + "Z"} fill={p.hill2} opacity={0.7} />
      </g>
      <g transform={push(zoom)}>
        <g transform={"translate(" + f1(at.x) + " " + f1(at.y - 800 * at.k) + ") scale(" + at.k + ")"}>
          <PalaceStone id="sm-p" paint={p} />
          <PalaceLights T={T} paint={p} />
        </g>
      </g>
      {/* the lake: the palace upside down, sinking into the dark, and slow bands of light */}
      <rect y={at.y} width={W} height={H - at.y} fill="url(#sm-water)" />
      <g clipPath="url(#sm-lake)">
        <g transform={push(zoom)} opacity={0.42}>
          <g transform={"translate(" + f1(at.x + Math.sin(T / 1400) * 3) + " " + f1(at.y + 800 * at.k * 0.62) + ") scale(" + at.k + " " + (-at.k * 0.62).toFixed(4) + ")"}>
            <PalaceStone id="sm-r" paint={p} />
            <PalaceLights T={T} paint={p} />
          </g>
        </g>
        <rect y={at.y} width={W} height={H - at.y} fill="url(#sm-fade)" opacity={0.85} />
        {Array.from({ length: 16 }, (_, i) => {
          const y = at.y + 12 + Math.pow(i / 16, 1.3) * (H - at.y);
          const w = 60 + rnd(i, 2, 8) * 260 * (0.5 + i / 16);
          return <rect key={i} x={f1(cx + (rnd(i, 1, 8) - 0.5) * W * 0.95 + Math.sin(T / 1100 + i * 1.3) * 26 - w / 2)} y={f1(y)} width={f1(w)} height={2 + i * 0.16} rx={2} fill={p.glowSky} opacity={0.12 + 0.12 * Math.sin(T / 800 + i)} />;
        })}
        {Array.from({ length: diyas }, (_, i) => (
          <FloatingDiya key={i} i={i} t={T} glow={p.glowSky} x={v ? 70 + ((i * 383) % 940) : 60 + ((i * 709) % 1800)} y={at.y + 60 + ((i * 97) % (H - at.y - 100))} s={0.5 + (((i * 97) % (H - at.y - 100)) / (H - at.y)) * 0.75} />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The dark arch the invite opens through
 * ------------------------------------------------------------------ */
function ArchWalk({ t, W, H, v, theme }: { t: number; W: number; H: number; v: boolean; theme: Theme }) {
  const p = tw(t, 350, 2900, E.inOutCubic);
  if (p >= 1) return null;
  const w = v ? W * 0.72 : 900, h = v ? H * 0.74 : 900;
  const foot = v ? H * 0.9 : H + 40;
  const hole = cusp(W / 2, foot, w, h);
  const inner = cusp(W / 2, foot, w - 44, h - 30);
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, transformOrigin: "50% 58%", transform: "scale(" + mix(p, 1, 2.6).toFixed(4) + ")", opacity: 1 - tw(t, 2300, 900, E.inQuad) }}>
      <path fillRule="evenodd" fill="#120A1E" d={"M-200 -200H" + (W + 200) + "V" + (H + 200) + "H-200Z" + hole} />
      <path d={hole} fill="none" stroke={theme.accent} strokeWidth={7} />
      <path d={inner} fill="none" stroke={theme.accent} strokeWidth={2.5} strokeOpacity={0.6} />
      {/* marigold strings either side */}
      {[-1, 1].map((s) =>
        [0, 1].map((n) => (
          <g key={s + "" + n} transform={"translate(" + f1(W / 2 + s * (w / 2 + 44 + n * 52)) + " 0) rotate(" + f1(Math.sin(t / 800 + n + s) * 1.2) + ")"}>
            {Array.from({ length: Math.round((h * (n ? 0.5 : 0.72)) / 30) }, (_, i) => (
              <g key={i} transform={"translate(0 " + (foot - h + i * 30 - 40) + ")"}>
                <circle r={17} fill={i % 3 ? "#E8741C" : "#F0B429"} />
                <circle r={9} fill={i % 3 ? "#F79A3C" : "#FFD766"} />
              </g>
            ))}
          </g>
        )),
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The couple, from behind, on the terrace: 700 x 820, feet at y = 790
 * ------------------------------------------------------------------ */
function Couple({ t, w, theme }: { t: number; w: number; theme: Theme }) {
  const p = paintOf(theme);
  const sway = Math.sin(t / 1300) * 5; // the evening breeze in the dupatta and the safa's tail
  const skin = "#A9673F", gold = "#F2C35B";
  const light = theme.id === "subah";
  return (
    <svg width={w} height={(w * 820) / 700} viewBox="0 0 700 820" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id="sm-sherwani" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#CDB48E" />
          <stop offset="0.4" stopColor="#FBF0D9" />
          <stop offset="0.78" stopColor="#EBD8B6" />
          <stop offset="1" stopColor="#B9996F" />
        </linearGradient>
        <linearGradient id="sm-lehenga" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6F0D26" />
          <stop offset="0.35" stopColor="#C01F3D" />
          <stop offset="0.65" stopColor="#A81733" />
          <stop offset="1" stopColor="#5C0A20" />
        </linearGradient>
        <linearGradient id="sm-veil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8455A" stopOpacity={0.9} />
          <stop offset="0.5" stopColor="#D8344C" stopOpacity={0.66} />
          <stop offset="1" stopColor="#C8283F" stopOpacity={0.5} />
        </linearGradient>
      </defs>
      <ellipse cx={350} cy={792} rx={300} ry={20} fill="#000" opacity={light ? 0.18 : 0.35} />

      {/* ---- groom ---- */}
      <path d="M196 610L204 766H236L246 620Z M250 620L262 766H294L300 610Z" fill="#E4D0AB" />
      <path d="M194 776Q198 758 222 760Q242 762 240 782Q216 790 194 776Z M258 782Q256 762 276 760Q300 758 304 776Q282 790 258 782Z" fill="#8E1F2E" stroke={gold} strokeWidth={3} />
      {/* arms */}
      <path d="M176 196C150 214 142 280 140 336C139 380 144 410 152 436L184 432C182 400 184 372 188 340L204 220Z" fill="url(#sm-sherwani)" />
      <path d="M322 196C346 214 354 268 358 322C361 362 364 392 368 420L338 430C330 398 322 366 316 334L296 220Z" fill="url(#sm-sherwani)" />
      <path d="M150 424L185 420L186 438L152 442Z M336 416L368 408L371 424L340 434Z" fill={gold} />
      <path d="M154 440Q152 468 164 474Q178 476 184 460L184 436Z" fill={skin} />
      {/* coat */}
      <path d="M212 176Q249 162 286 176Q322 184 326 208L314 372Q322 500 336 634Q249 658 160 634Q176 500 184 372L172 208Q176 184 212 176Z" fill="url(#sm-sherwani)" />
      <path d="M249 176V470" stroke="#B4935F" strokeWidth={2.5} opacity={0.7} />
      <path d="M249 470L240 646M249 470L260 646" stroke="#A98754" strokeWidth={3} />
      <path d="M160 634Q249 658 336 634L333 606Q249 630 164 606Z" fill={gold} />
      <path d="M184 372Q249 386 314 372" fill="none" stroke="#C7A46D" strokeWidth={3} />
      <g fill={gold} opacity={0.85}>
        {Array.from({ length: 24 }, (_, i) => {
          const r = Math.floor(i / 4), c = i % 4;
          return <path key={i} transform={"translate(" + (200 + c * 32 + (r % 2) * 10) + " " + (404 + r * 34) + ")"} d="M0 -7Q5 0 0 7Q-5 0 0 -7Z" />;
        })}
      </g>
      {/* stole over the shoulder */}
      <path d="M296 178Q322 184 326 206L250 420L206 616L176 610L212 410Z" fill="#A31F37" />
      <path d="M296 178L212 410L176 610M326 206L250 420L206 616" fill="none" stroke={gold} strokeWidth={5} />
      <path d="M176 610L206 616L200 640L170 634Z" fill={gold} />
      {/* neck, ears, safa */}
      <path d="M228 138H270V176Q249 190 228 176Z" fill={skin} />
      <path d="M206 186Q249 160 292 186L286 170Q249 152 212 170Z" fill="#F6E7C8" stroke={gold} strokeWidth={3} />
      <circle cx={202} cy={116} r={10} fill={skin} />
      <circle cx={296} cy={116} r={10} fill={skin} />
      <path d="M206 108Q206 156 249 156Q292 156 292 108Z" fill="#2A1512" />
      <path d={"M270 118C300 " + (170 + sway) + " " + f1(292 + sway) + " 250 " + f1(312 + sway * 1.6) + " 330L" + f1(284 + sway * 1.6) + " 340C272 260 264 190 246 128Z"} fill="#C2243F" />
      <path d={"M" + f1(312 + sway * 1.6) + " 330L" + f1(284 + sway * 1.6) + " 340L" + f1(287 + sway * 1.6) + " 354L" + f1(316 + sway * 1.6) + " 344Z"} fill={gold} />
      <path d="M190 112C182 60 216 28 252 28C292 28 316 60 308 112C290 130 208 130 190 112Z" fill="#D22C47" />
      <path d="M194 104C214 66 262 46 306 76M190 92C206 58 240 40 282 38M204 120C236 92 280 80 310 96" fill="none" stroke="#8E142B" strokeWidth={5} opacity={0.6} />
      <path d="M190 112C208 130 290 130 308 112L309 100C288 118 210 118 190 100Z" fill={gold} />
      <path d="M262 40C258 6 282 -22 304 -18C290 -4 300 18 286 42Z" fill={gold} />
      <path d="M284 38C292 14 314 2 330 10C314 18 312 36 298 50Z" fill="#F6DFA4" />

      {/* ---- bride ---- */}
      <path d="M412 266C394 288 386 330 380 372C377 396 374 412 370 426L396 436C404 410 410 388 416 362L432 290Z" fill="#B01A36" />
      <path d="M516 266C536 286 546 330 550 376C552 402 552 420 550 440L522 442C520 416 518 392 512 366L494 290Z" fill="#B01A36" />
      <path d="M380 372L410 382L396 436L370 426Z M514 372L550 376L550 440L522 442Z" fill={skin} />
      <g fill="none" strokeWidth={5}>
        <path d="M378 392L404 400M375 408L400 417M519 398H551M520 416H551" stroke={gold} />
        <path d="M377 400L402 409M519 407H551" stroke="#D92E45" />
      </g>
      {/* joined hands */}
      <path d="M340 430Q346 456 368 458Q392 458 398 434L370 418Z" fill={skin} />
      <path d="M414 262Q464 242 514 262Q524 270 520 292L506 374Q464 384 422 374L408 292Q404 270 414 262Z" fill="#B01A36" />
      <path d="M432 258Q464 300 496 258L492 246H436Z" fill={skin} />
      <path d="M422 372Q464 384 506 372L510 406Q464 414 418 406Z" fill={skin} />
      <path d="M418 402Q464 412 510 402C540 500 606 640 632 776Q464 826 296 776C322 640 388 500 418 402Z" fill="url(#sm-lehenga)" />
      <path d="M418 402Q464 412 510 402L514 420Q464 430 413 420Z" fill={gold} />
      <path d="M436 428C414 540 386 660 362 794M452 430C442 550 430 670 420 802M476 430C486 550 498 670 508 802M492 428C514 540 542 660 566 794" fill="none" stroke={gold} strokeOpacity={0.5} strokeWidth={3} />
      <path d="M296 776Q464 826 632 776L624 736Q464 784 304 736Z" fill={gold} />
      <path d="M300 758Q464 806 628 758" fill="none" stroke="#8E142B" strokeWidth={10} strokeDasharray="3 13" strokeLinecap="round" />
      <path d="M308 716Q464 764 620 716" fill="none" stroke={gold} strokeWidth={4} />
      <g fill={gold} opacity={0.9}>
        {Array.from({ length: 27 }, (_, i) => {
          const r = Math.floor(i / 5), c = (i % 5) - 2;
          const y = 470 + r * 44;
          return <path key={i} transform={"translate(" + f1(464 + c * (20 + r * 10.5) + (r % 2 ? 9 : 0)) + " " + (y + Math.abs(c) * -3) + ")"} d="M0 -8Q6 0 0 8Q-6 0 0 -8Z" />;
        })}
      </g>
      {/* hair in a bun with jasmine, under the dupatta */}
      <path d="M444 214H484V256Q464 268 444 256Z" fill={skin} />
      <circle cx={464} cy={188} r={46} fill="#1E0F10" />
      <circle cx={464} cy={206} r={29} fill="#2C1717" />
      {Array.from({ length: 15 }, (_, i) => {
        const a = (i / 15) * Math.PI * 2;
        return <circle key={i} cx={f1(464 + Math.cos(a) * 32)} cy={f1(206 + Math.sin(a) * 31)} r={6.5} fill="#FFFDF2" />;
      })}
      <path d={"M416 184C414 136 440 122 464 122C490 122 514 136 512 184C518 260 " + f1(552 + sway) + " 380 " + f1(584 + sway * 2.4) + " 640Q" + f1(470 + sway * 2) + " 690 " + f1(350 + sway * 2.4) + " 640C" + f1(378 + sway) + " 380 410 260 416 184Z"} fill="url(#sm-veil)" />
      <path d={"M416 184C414 136 440 122 464 122C490 122 514 136 512 184C518 260 " + f1(552 + sway) + " 380 " + f1(584 + sway * 2.4) + " 640Q" + f1(470 + sway * 2) + " 690 " + f1(350 + sway * 2.4) + " 640C" + f1(378 + sway) + " 380 410 260 416 184Z"} fill="none" stroke={gold} strokeWidth={7} strokeLinejoin="round" />
      <path d={"M" + f1(362 + sway * 2.2) + " 618Q" + f1(470 + sway * 2) + " 662 " + f1(573 + sway * 2.2) + " 618"} fill="none" stroke={gold} strokeWidth={4} strokeDasharray="2 11" strokeLinecap="round" />
      {/* the palace's light on their shoulders */}
      <path d="M190 112C182 60 216 28 252 28M176 196C150 214 142 280 140 336M512 184C516 240 530 310 548 400" fill="none" stroke={p.glowSky} strokeWidth={4} strokeOpacity={0.55} strokeLinecap="round" />
    </svg>
  );
}

/** The terrace they stand on: a stone floor and a carved balustrade behind them. */
function Terrace({ w, h, theme }: { w: number; h: number; theme: Theme }) {
  const p = paintOf(theme);
  const n = Math.round(w / 92), step = w / n, rail = 132;
  return (
    <svg width={w} height={h + rail} viewBox={"0 0 " + w + " " + (h + rail)} style={{ position: "absolute", left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id="sm-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.floor} />
          <stop offset="1" stopColor={p.floor2} />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" fill={p.floor} d={"M0 18H" + w + "V" + (rail + 4) + "H0Z" + Array.from({ length: n }, (_, i) => cusp((i + 0.5) * step, rail - 8, step * 0.66, rail * 0.66)).join("")} />
      <rect y={8} width={w} height={14} rx={4} fill={p.stone} />
      <rect y={8} width={w} height={4} fill={p.trim} fillOpacity={0.8} />
      <rect y={rail - 6} width={w} height={8} fill={p.stone} />
      <rect y={rail} width={w} height={h} fill="url(#sm-floor)" />
      <path d={Array.from({ length: 13 }, (_, i) => "M" + f1((i / 12) * w) + " " + rail + "L" + f1(((i / 12) * 2.4 - 0.7) * w) + " " + (rail + h)).join("") + "M0 " + f1(rail + h * 0.3) + "H" + w + "M0 " + f1(rail + h * 0.68) + "H" + w} stroke={p.trim} strokeOpacity={0.13} strokeWidth={2.5} fill="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * The template
 * ------------------------------------------------------------------ */

/** The words' area: the sky above the palace in 9:16, the left half in 16:9. */
function Sky({ v, H, children, gap = 0 }: { v: boolean; H: number; children: React.ReactNode; gap?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap,
        ...(v ? { left: 60, right: 60, top: 150, height: H - 400 - 760 - 130 } : { left: 70, width: 850, top: 60, bottom: 60 }),
      }}
    >
      {children}
    </div>
  );
}

/** A name's size, so a long one still fits on its line. */
const nameSize = (names: string[], max: number, width: number) => Math.min(max, Math.floor(width / (Math.max(4, ...names.map((n) => String(n ?? "").length)) * 0.6)));

export const sandhyaMahal: TemplateDef = {
  id: "sandhya-mahal",
  name: "Sandhya Mahal",
  tagline: "A palace at dusk: its windows light up one by one, diyas float on the lake and the two of you watch from the terrace",
  tags: ["Palace", "Illustrated", "Royal"],
  categories: ["wedding", "save-the-date"],
  communities: ["hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-rozha)", script: "var(--f-rozha)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sandhya", name: "Dusk", ink: "#FFF6E8", soft: "#F6D9D2", accent: "#FFD27D", bg: "#5A2560", bg2: "#1B1240", line: "#F2B56B" },
    { id: "chandni", name: "Moonlight", ink: "#F4F8FA", soft: "#C9DAE2", accent: "#F4D793", bg: "#1B4063", bg2: "#071228", line: "#C9B27A" },
    { id: "gulabi", name: "Rani Pink", ink: "#FFF7EF", soft: "#FFD9DC", accent: "#FFE09A", bg: "#A41C57", bg2: "#4A0B36", line: "#FFC58F" },
    { id: "subah", name: "Morning", ink: "#4B1A28", soft: "#7C4147", accent: "#A5213F", bg: "#FFF3E2", bg2: "#F9CDB0", line: "#B4583F" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 70%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="52" height="52" viewBox="0 0 100 100" fill={p.accent}>
        <path d="M50 8C64 24 72 30 70 46H30C28 30 36 24 50 8Z M28 50H72V92H60V72Q50 58 40 72V92H28Z M10 62Q18 52 24 62V92H10Z M76 62Q82 52 90 62V92H76Z" />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride", placeholder: "Meera", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Mrs & Mr Shekhawat", max: 60 },
        { key: "groomName", type: "text", label: "Groom", placeholder: "Vikram", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Mrs & Mr Rathore", max: 60 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in an arch window." },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Lake Palace", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Udaipur, Rajasthan", max: 100 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "kicker", type: "text", label: "Opening line", placeholder: "With the blessings of our elders", max: 40 },
        { key: "title", type: "text", label: "Title", placeholder: "शुभ विवाह", max: 24 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to their wedding", max: 60 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come, light a lamp with us", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Meera",
    brideParents: "Daughter of Mrs & Mr Shekhawat",
    groomName: "Vikram",
    groomParents: "Son of Mrs & Mr Rathore",
    photo: null,
    weddingDate: "2027-12-08",
    weddingTime: "19:00",
    venueName: "Lake Palace",
    venueAddress: "Udaipur, Rajasthan",
    kicker: "With the blessings of our elders",
    title: "शुभ विवाह",
    inviteLine: "invite you to their wedding",
    closingLine: "Come, light a lamp with us",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },

  backdrop: ({ T, total, theme, W, H, vertical }) => (
    <>
      <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} />
      <Petals t={T} color={theme.id === "subah" ? "#E0634B" : "#FF9D3C"} count={10} W={W} H={H} seed={11} />
    </>
  ),

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const size = nameSize([data.brideName, data.groomName], S(168, 150), S(940, 830));
    const names = (t: number, start: number, big: number) => (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Headline t={t} theme={theme} v={v} start={start} size={big} lineHeight={1.12}>
          {data.brideName}
        </Headline>
        <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.accent, fontFamily: "var(--f-playfair)", fontStyle: "italic", fontSize: big * 0.42, lineHeight: 1.1, ...fade(t, { start: start + 500, dur: 900 }) }}>
          <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
          &amp;
          <span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />
        </div>
        <Headline t={t} theme={theme} v={v} start={start + 700} size={big} lineHeight={1.12}>
          {data.groomName}
        </Headline>
      </div>
    );
    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: 5600,
        out: { kind: "fade", dur: 700 },
        render: ({ t, W, H }) => (
          <>
            <Sky v={v} H={H} gap={S(34, 26)}>
              <Kicker t={t} theme={theme} v={v} start={2300} size={S(36, 31)} spacing={S("0.16em", "0.1em")} color={theme.ink}>
                {data.kicker}
              </Kicker>
              <Headline t={t} theme={theme} v={v} start={2600} size={S(178, 158)} color={theme.accent} lineHeight={1.42}>
                {data.title}
              </Headline>
              <DiamondRule t={t} start={3300} width={S(360, 380)} color={theme.line} />
            </Sky>
            <ArchWalk t={t} W={W} H={H} v={v} theme={theme} />
          </>
        ),
      },
      {
        id: "names",
        label: "The couple",
        duration: 7200,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => {
          const up = tw(t, 0, 1500, E.outCubic);
          const w = S(700, 560);
          return (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H, transform: "translateY(" + f1((1 - up) * 180) + "px)", opacity: clamp(up * 1.6) }}>
                <Terrace w={W} h={S(150, 90)} theme={theme} />
                <div style={{ position: "absolute", left: S((W - w) / 2, 885 + 600 * 0.82 - w / 2), bottom: S(36, 20) }}>
                  <Couple t={t} w={w} theme={theme} />
                </div>
              </div>
              <Sky v={v} H={H} gap={S(26, 26)}>
                {names(t, 500, size)}
                <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(46, 44), letterSpacing: "0.03em", ...rise(t, { start: 2000, dur: 900, dist: 18 }) }}>{data.inviteLine}</div>
              </Sky>
            </>
          );
        },
      },
      ...(data.photo?.src
        ? [
            {
              id: "photo",
              label: "Your photo",
              duration: 5600,
              in: { kind: "zoom-in" as const, dur: 900 },
              out: { kind: "fade" as const, dur: 800 },
              render: ({ t, d, W, H }) => {
                const w = S(800, 640), h = S(1130, 860);
                return (
                  <div style={{ position: "absolute", left: S((W - w) / 2, 175), top: S((H - h) / 2 - 60, 110), width: w, height: h }}>
                    <div style={{ position: "absolute", inset: 0, clipPath: "path('" + cusp(w / 2, h, w, h) + "')" }}>
                      <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} />
                    </div>
                    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                      <path d={cusp(w / 2, h, w, h)} fill="none" stroke={theme.accent} strokeWidth={9} />
                      <path d={cusp(w / 2, h + 22, w + 44, h + 44)} fill="none" stroke={theme.accent} strokeOpacity={0.55} strokeWidth={3} />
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
              duration: 5000,
              in: { kind: "fade" as const, dur: 800 },
              out: { kind: "fade" as const, dur: 700 },
              render: ({ t, H }) => (
                <Sky v={v} H={H} gap={S(24, 22)}>
                  {[
                    [data.brideName, data.brideParents],
                    [data.groomName, data.groomParents],
                  ].map(([n, par], i) => (
                    <React.Fragment key={i}>
                      {i ? <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} /> : null}
                      <div>
                        <Headline t={t} theme={theme} v={v} start={200 + i * 700} size={nameSize([n], S(108, 104), S(900, 820))} color={theme.accent} lineHeight={1.2}>
                          {n}
                        </Headline>
                        {par ? <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(46, 44), lineHeight: 1.35, ...rise(t, { start: 600 + i * 700, dur: 900, dist: 16 }) }}>{par}</div> : null}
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
        // The moon rises from behind the domes with the date in it.
        render: ({ t, H }) => {
          const r = S(345, 370);
          const day = theme.id === "subah"; // the morning palette: the sun, a shade deeper than its pale sky
          const up = tw(t, 100, 1900, E.outCubic);
          return (
            <Sky v={v} H={H}>
              <div style={{ position: "relative", width: r * 2, height: r * 2, transform: "translateY(" + f1((1 - up) * S(560, 420)) + "px)", opacity: clamp(up * 2) }}>
                <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  <defs>
                    <radialGradient id="sm-halo">
                      <stop offset="0.6" stopColor="#FFF3D2" stopOpacity={0.5} />
                      <stop offset="1" stopColor="#FFF3D2" stopOpacity={0} />
                    </radialGradient>
                    <radialGradient id="sm-moon" cx="0.4" cy="0.35" r="0.75">
                      <stop offset="0" stopColor={day ? "#FFF4D0" : "#FFFDF4"} />
                      <stop offset="0.7" stopColor={day ? "#FFDF9C" : "#FFF0CF"} />
                      <stop offset="1" stopColor={day ? "#FBB96A" : "#F3D5A0"} />
                    </radialGradient>
                  </defs>
                  <circle r={142} fill="url(#sm-halo)" opacity={0.85 + 0.15 * Math.sin(t / 900)} />
                  <circle r={98} fill="url(#sm-moon)" />
                  <g fill="#E6C48C" opacity={day ? 0 : 0.26}>
                    <circle cx={-52} cy={-44} r={13} />
                    <circle cx={58} cy={-50} r={8} />
                    <circle cx={64} cy={34} r={15} />
                    <circle cx={-62} cy={38} r={9} />
                    <circle cx={-20} cy={74} r={10} />
                  </g>
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                  <div style={{ transform: "scale(" + S(0.9, 0.88) + ")" }}>
                    <DateBlock t={t} theme={{ ...theme, ink: "#4B1A28", soft: "#8A4A3C", line: "#B4583F" }} v={v} start={1300} date={data.weddingDate} time={data.weddingTime} accent="#A5213F" divider={false} />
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
        duration: 5200,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <Sky v={v} H={H}>
            <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="At" name={data.venueName} address={data.venueAddress} nameSize={nameSize([data.venueName].map((x) => String(x ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0]), S(124, 112), S(900, 800))} maxWidth={S(940, 830)} />
          </Sky>
        ),
      },
      {
        id: "close",
        label: "Closing",
        duration: 6200,
        in: { kind: "fade", dur: 900 },
        render: ({ t, W, H }) => (
          <>
            {/* sky lanterns let go from the terrace */}
            <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
              <defs>
                <radialGradient id="sm-sl">
                  <stop offset="0" stopColor="#FFC765" stopOpacity={0.6} />
                  <stop offset="1" stopColor="#FF9A3C" stopOpacity={0} />
                </radialGradient>
              </defs>
              {Array.from({ length: 14 }, (_, i) => {
                const k = clamp((t - i * 170) / 9000);
                if (!k) return null;
                const s = 0.35 + rnd(i, 3, 3) * 0.75;
                const x = S(rnd(i, 1, 3) * W, 860 + rnd(i, 1, 3) * 1040) + Math.sin(t / 1400 + i) * 24;
                const y = H - S(330, 150) - k * H * (0.55 + rnd(i, 2, 3) * 0.9);
                return (
                  <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s.toFixed(2) + ")"} opacity={clamp(k * 9)}>
                    <circle r={88} fill="url(#sm-sl)" />
                    <path d="M-26 -34Q0 -50 26 -34L20 32Q0 40 -20 32Z" fill="#FFAE4A" />
                    <path d="M-20 32Q0 40 20 32L17 18Q0 24 -17 18Z" fill="#FFF0B8" />
                  </g>
                );
              })}
            </svg>
            <Sky v={v} H={H} gap={S(34, 28)}>
              <Headline t={t} theme={theme} v={v} start={400} size={S(92, 84)} lineHeight={1.25}>
                {data.closingLine}
              </Headline>
              <DiamondRule t={t} start={1100} width={S(340, 360)} color={theme.line} />
              <div style={{ fontFamily: theme.fontDisplay, color: theme.accent, fontSize: nameSize([data.brideName + " & " + data.groomName], S(76, 72), S(940, 830)), lineHeight: 1.3, ...rise(t, { start: 1400, dur: 1000, dist: 20 }) }}>
                {data.brideName} &amp; {data.groomName}
              </div>
              {data.rsvp ? <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(44, 40), ...fade(t, { start: 2100, dur: 1000 }) }}>{data.rsvp}</div> : null}
            </Sky>
          </>
        ),
      },
    ];
    return scenes;
  },
};
