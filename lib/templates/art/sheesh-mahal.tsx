import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Petals, Photo } from "@/components/primitives";
import { DateBlock, Headline, Kicker, Schedule, VenueBlock, lines } from "@/components/blocks";
import { SkyWords } from "@/components/illustrated";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Sheesh Mahal, "the hall of mirrors" (2026-12-24): an illustrated Reception. The place is one long palace hall in true
   perspective: arches down both sides, a vault, a polished floor that mirrors it all, and a stage at the far end. It
   opens in the dark; one candle is lit and its light runs out over hundreds of small mirrors, the way one flame turns
   the ceiling of a real sheesh mahal into a night sky. Then three chandeliers come on and we move slowly down the hall.
   The couple walk to the stage, seen from behind; the date is in a round mirror, the photo in a tall one.
   Performance: every wall, mirror and flower is drawn once, in layers of their own. Only the opacity of the seven
   mirror groups (rings of distance from the candle) and the camera's transform change from frame to frame.
   The words live in the dark crown of the vault in 9:16, and on the shaded wall beside the arch in 16:9. */

type Paint = {
  crown: string; vault: string; shade: string; wall: string; lit: string; trim: string; trim2: string; alcove: string; glow: string;
  dark: string; darkMax: number; floor: string; floor2: string; mirror: [string, string, string]; velvet: [string, string]; rose: [string, string, string]; leaf: string;
  gown: [string, string, string, string]; hem: string; veil: string; suit: [string, string, string]; sil: [string, string, string]; deep: string; day: boolean;
};
const PAINT: Record<string, Paint> = {
  wine: { crown: "#22050F", vault: "#54122A", shade: "#3A0A1B", wall: "#7E2038", lit: "#B5474C", trim: "#F0C36E", trim2: "#9A6230", alcove: "#FFC873", glow: "#FFD98C", dark: "#0C0207", darkMax: 0.93, floor: "#6A1A30", floor2: "#1D040C", mirror: ["#FFE7AE", "#FFC765", "#FFF8E6"], velvet: ["#1F6A5E", "#0E3E3B"], rose: ["#FFF1E4", "#F2A7A0", "#D9546A"], leaf: "#3F6B45", gown: ["#8F5A1E", "#F3CF86", "#DDA94F", "#7E4A18"], hem: "#FFF0C4", veil: "#FFE9BE", suit: ["#0E0F1C", "#2B2E48", "#07070F"], sil: ["#1C040D", "#4A0F25", "#2F0817"], deep: "#8E1F3C", day: false },
  neelam: { crown: "#050B20", vault: "#142A5C", shade: "#0B1838", wall: "#234384", lit: "#5B82BE", trim: "#EBCB86", trim2: "#8C6E3E", alcove: "#FFD48A", glow: "#FFE2A6", dark: "#01030B", darkMax: 0.93, floor: "#1D3A74", floor2: "#040918", mirror: ["#FFE9B8", "#A9CBFF", "#F6FAFF"], velvet: ["#8E1F3C", "#4E0C20"], rose: ["#FFFFFF", "#C9D8F5", "#8FAEE2"], leaf: "#3C6470", gown: ["#5A0A22", "#C22A4C", "#98173A", "#46061A"], hem: "#F3CF86", veil: "#F6B8C0", suit: ["#0A0D18", "#39425F", "#05070F"], sil: ["#030817", "#13285A", "#0A1738"], deep: "#1E3F8C", day: false },
  panna: { crown: "#03150F", vault: "#0D4536", shade: "#072A21", wall: "#17654E", lit: "#4C9C7C", trim: "#EFCB78", trim2: "#8D6E32", alcove: "#FFD07C", glow: "#FFE09A", dark: "#010705", darkMax: 0.93, floor: "#125240", floor2: "#02100B", mirror: ["#FFE9B4", "#FFCB6C", "#EFFFF4"], velvet: ["#A32A4A", "#5C1029"], rose: ["#FFF8EC", "#FFD3C0", "#EE9A8E"], leaf: "#2E7A55", gown: ["#6B0F28", "#CF3A55", "#A81C3C", "#520A1E"], hem: "#F6D58C", veil: "#FFC9BE", suit: ["#15120E", "#4A3F30", "#0B0907"], sil: ["#020F0A", "#0C4030", "#07281E"], deep: "#0E6247", day: false },
  gulab: { crown: "#FFF7EE", vault: "#F6D9CC", shade: "#CE8F88", wall: "#E8B4A8", lit: "#FBE3D6", trim: "#DDAE5C", trim2: "#A9743A", alcove: "#FFF3D8", glow: "#FFFFFF", dark: "#93555F", darkMax: 0.88, floor: "#EFC6B6", floor2: "#C98A80", mirror: ["#FFFFFF", "#FFF0BE", "#D9F0F6"], velvet: ["#B33A5A", "#7E1F3C"], rose: ["#FFFFFF", "#F9B7B9", "#DE6F82"], leaf: "#7FA37A", gown: ["#8E1F3E", "#E0647E", "#C23C5C", "#7A1532"], hem: "#FFE6AE", veil: "#FFFFFF", suit: ["#23304A", "#51658A", "#182238"], sil: ["#5E2233", "#A2566A", "#833C50"], deep: "#A8254C", day: true },
};
/** A gradient in one line: `s` holds [offset, colour, opacity]. */
type Stops = [number, string, number?][];
const Grad = ({ s, rad, user, ...a }: { id: string; s: Stops; rad?: boolean; user?: boolean } & Record<string, unknown>) =>
  React.createElement(rad ? "radialGradient" : "linearGradient", { x1: rad ? undefined : 0, y1: rad ? undefined : 0, x2: rad ? undefined : 0, y2: rad ? undefined : 1, gradientUnits: user ? "userSpaceOnUse" : undefined, ...a }, s.map(([o, c, k], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={k ?? 1} />));
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.wine;

/* ---- The hall in perspective. X is right, Y down, both from the eye; Z is the distance (1 = life size on the canvas). A = half its width, B = the floor, C = where the vault springs, D = the crown. ---- */
type Geo = { cx: number; vy: number; A: number; B: number; C: number; D: number; H: number; v: boolean };
const geo = (H: number, v: boolean): Geo => (v ? { cx: 540, vy: H - 700, A: 600, B: 640, C: 430, D: 860, H, v } : { cx: 1425, vy: 590, A: 760, B: 440, C: 300, D: 700, H, v });
const BAYS = [0.35, 1.1, 1.85, 2.6], BAY = 0.75; // where the pillars stand
const END = 2.6;

/** The hall's inside as one unrolled sheet: u = -2 left foot, -1 left spring, 0 crown, 1, 2 right foot. `m` = seen in the floor. */
const at = (g: Geo, u: number, Z: number, m = false) => {
  const a = Math.abs(u), wall = a >= 1;
  const X = wall ? g.A * Math.sign(u) : g.A * Math.sin((u * Math.PI) / 2);
  const Y = wall ? -g.C + (a - 1) * (g.B + g.C) : -(g.C + (g.D - g.C) * Math.cos((u * Math.PI) / 2));
  return f1(g.cx + X / Z) + " " + f1(g.vy + (m ? 2 * g.B - Y : Y) / Z);
};
const poly = (pts: string[]) => "M" + pts.join("L") + "Z";
/** A strip of the sheet between two heights and two depths. */
const strip = (g: Geo, u0: number, u1: number, z0: number, z1: number, m = false) => {
  const n = Math.abs(u0) >= 1 && Math.abs(u1) >= 1 && u0 * u1 > 0 ? 1 : 44;
  const us = Array.from({ length: n + 1 }, (_, i) => mix(i / n, u0, u1));
  return poly([...us.map((u) => at(g, u, z0, m)), ...us.reverse().map((u) => at(g, u, z1, m))]);
};
/** Half a cusped arch, foot to tip, as [half width, height] of 1 x 1 (the same curve as lib/draw's cusp). */
const HALF: [number, number][] = [[0.5, 0]];
[[-0.5, 0.62, -0.48, 0.75, -0.33, 0.76], [-0.33, 0.76, -0.3, 0.88, -0.12, 0.88], [-0.12, 0.88, -0.06, 0.95, 0, 1]].forEach(([a, b, c, d, e, f]) => {
  for (let i = 1; i <= 7; i++) { const q = i / 7, n = 1 - q; HALF.push([-(n * n * a + 2 * n * q * c + q * q * e), n * n * b + 2 * n * q * d + q * q * f]); }
});
/** An arch in a side wall, from the floor up. */
const wallArch = (g: Geo, side: number, zc: number, w: number, h: number, m = false) =>
  poly([...HALF.map(([x, y]) => at(g, side * (1.985 - y * h), zc - x * w, m)), ...[...HALF].reverse().map(([x, y]) => at(g, side * (1.985 - y * h), zc + x * w, m))]);

/** The stone of the side walls and the vault. */
function Shell({ g, id, p, m = false }: { g: Geo; id: string; p: Paint; m?: boolean }) {
  const mid = (i: number) => (BAYS[i] + BAYS[i + 1]) / 2;
  const each = (f: (i: number, s: number) => string) => [0, 1, 2].map((i) => f(i, -1) + f(i, 1)).join("");
  return (
    <g>
      {[-1, 1].map((s) => (<path key={s} d={strip(g, s, s * 2, 0.6, END, m)} fill={"url(#" + id + (s < 0 ? "wl)" : "wr)")} />))}
      {/* recesses: a dark reveal, a lamplit back, a gold edge */}
      <path d={each((i, s) => wallArch(g, s, mid(i), 0.6, 0.72, m))} fill={p.trim} /> <path d={each((i, s) => wallArch(g, s, mid(i), 0.565, 0.7, m))} fill={p.shade} />
      <path d={each((i, s) => wallArch(g, s, mid(i) - 0.035, 0.47, 0.66, m))} fill={"url(#" + id + "alc)"} />
      {/* pillars, plinth, cornice */}
      <path d={BAYS.slice(1).map((z) => strip(g, -1, -2, z - 0.035, z + 0.035, m) + strip(g, 1, 2, z - 0.035, z + 0.035, m)).join("")} fill={p.lit} /> <path d={BAYS.slice(1).map((z) => strip(g, -1, -2, z + 0.014, z + 0.035, m) + strip(g, 1, 2, z + 0.014, z + 0.035, m)).join("")} fill={p.shade} fillOpacity={0.7} />
      <path d={[-1, 1].map((s) => strip(g, s * 1.94, s * 2, 0.6, END, m) + strip(g, s, s * 1.05, 0.6, END, m)).join("")} fill={p.lit} fillOpacity={0.85} />
      <path d={[-1, 1].map((s) => strip(g, s * 1.05, s * 1.062, 0.6, END, m) + strip(g, s, s * 1.012, 0.6, END, m) + strip(g, s * 1.93, s * 1.94, 0.6, END, m)).join("")} fill={p.trim} />
      {m ? null : (
        <>
          <path d={strip(g, -1, 1, 0.42, END)} fill={"url(#" + id + "vault)"} />
          {/* ribs along the vault and an arch over every pair of pillars */}
          <path d={[-0.8, -0.6, -0.4, 0.4, 0.6, 0.8].map((u) => "M" + at(g, u, 0.42) + "L" + at(g, u, END)).join("")} stroke={"url(#" + id + "ribt)"} strokeOpacity={0.35} strokeWidth={2} />
          {BAYS.slice(1).map((z) => (<g key={z}><path d={strip(g, -1, 1, z - 0.035, z + 0.05)} fill={"url(#" + id + "rib)"} /><path d={strip(g, -1, 1, z - 0.035, z - 0.026)} fill={"url(#" + id + "ribt)"} /></g>))}
        </>
      )}
    </g>
  );
}

const Rose = ({ x, y, r, c, p }: { x: number; y: number; r: number; c: number; p: Paint }) => (
  <g transform={"translate(" + f1(x) + " " + f1(y) + ")"}>
    <circle r={r} fill={p.rose[c]} />
    <path d={"M" + f1(-r * 0.62) + " " + f1(-r * 0.1) + "A" + f1(r * 0.62) + " " + f1(r * 0.62) + " 0 0 1 " + f1(r * 0.5) + " " + f1(-r * 0.36) + "M" + f1(r * 0.62) + " " + f1(r * 0.12) + "A" + f1(r * 0.62) + " " + f1(r * 0.62) + " 0 0 1 " + f1(-r * 0.4) + " " + f1(r * 0.5) + "M" + f1(-r * 0.24) + " 0A" + f1(r * 0.25) + " " + f1(r * 0.25) + " 0 1 1 0 " + f1(r * 0.24)} fill="none" stroke={p.rose[c === 2 ? 1 : 2]} strokeOpacity={0.75} strokeWidth={r * 0.15} strokeLinecap="round" />
  </g>
);

/** The far wall and the stage, 1200 wide, standing on y = 0: a wall of flowers in an arch, the velvet sofa, steps. */
function Stage({ id, p }: { id: string; p: Paint }) {
  const flowers: React.ReactNode[] = [];
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 62 + (j % 2 ? 31 : 0) + (rnd(i, j, 3) - 0.5) * 16, y = -150 - j * 62 + (rnd(i, j, 4) - 0.5) * 16;
      const h = (-y - 90) / 800, half = 350 * (h < 0.6 ? 1 : h < 0.78 ? 0.72 : 0.34);
      if (Math.abs(x) < half && !(Math.abs(x) < 210 && y > -330)) flowers.push(<Rose key={i + "." + j} x={x} y={y} r={27 + rnd(i, j, 5) * 11} c={Math.floor(rnd(i, j, 6) * 3)} p={p} />);
    }
  return (
    <g>
      <path d={cusp(0, -60, 850, 900)} fill={p.trim} /> <path d={cusp(0, -60, 800, 868)} fill={p.leaf} />
      {flowers}
      <path d={cusp(0, -60, 800, 868)} fill={"url(#" + id + "st)"} />
      {/* steps */}
      <path d="M-470 -84H470V-54H-470Z" fill={p.lit} /> <path d="M-540 -54H540V-26H-540Z" fill={p.wall} />
      <path d="M-600 -26H600V2H-600Z" fill={p.shade} /> <path d="M-470 -86H470V-78H-470Z M-540 -56H540V-49H-540Z M-600 -28H600V-21H-600Z" fill={p.trim} />
      {/* sofa */}
      <path d="M-250 -150C-262 -260 -214 -300 -160 -286C-120 -340 -50 -360 0 -372C50 -360 120 -340 160 -286C214 -300 262 -260 250 -150Z" fill={p.trim} /> <path d="M-232 -150C-242 -250 -204 -280 -152 -266C-112 -318 -48 -338 0 -348C48 -338 112 -318 152 -266C204 -280 242 -250 232 -150Z" fill={p.velvet[0]} />
      <path d={[-120, -60, 0, 60, 120].map((x) => "M" + x + " -170Q" + x * 0.9 + " -240 " + x * 0.8 + " -310").join("")} stroke={p.velvet[1]} strokeWidth={5} strokeOpacity={0.6} /> <path d="M-262 -190H-204V-108H-262Z M204 -190H262V-108H204Z" fill={p.velvet[0]} />
      <path d="M-272 -206H-196V-186H-272Z M196 -206H272V-186H196Z M-262 -112H262V-98H-262Z M-250 -98H-232V-84H-250Z M232 -98H250V-84H232Z" fill={p.trim} /> <path d="M-204 -168Q0 -186 204 -168V-112H-204Z" fill={p.velvet[1]} />
      <path d="M-204 -168Q0 -186 204 -168V-150Q0 -166 -204 -150Z" fill={p.velvet[0]} /> <path d="M-176 -196L-116 -210L-104 -156L-166 -148Z M176 -196L116 -210L104 -156L166 -148Z" fill={p.rose[0]} />
    </g>
  );
}

/** Everything in the hall that never changes. */
const Hall = React.memo(function Hall({ W, H, v, id, pal }: { W: number; H: number; v: boolean; id: string; pal: string }) {
  const p = PAINT[pal], g = geo(H, v), k = 1 / END;
  const crown = { user: true, cx: g.cx, cy: g.vy - g.C * k, r: v ? 900 : 820 }, ground = { x1: 0, y1: g.vy + g.B * k, x2: 0, y2: v ? H : 1080 };
  const floor = "M" + at(g, -2, 0.4) + "L" + at(g, -2, END) + "L" + at(g, 2, END) + "L" + at(g, 2, 0.4) + "Z";
  const lane = (X: number, z: number) => f1(g.cx + X / z) + " " + f1(g.vy + g.B / z);
  const Q = [0.62, 0.8, 1, 1.25, 1.55, 1.9, 2.3];
  const stage = "translate(" + g.cx + " " + f1(g.vy + g.B * k) + ") scale(" + (k * (v ? 1 : 0.98)).toFixed(4) + ")";
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {[-1, 1].map((s) => (<Grad key={s} id={id + (s < 0 ? "wl" : "wr")} user x1={g.cx + (s * g.A) / 0.9} y1={0} x2={g.cx + s * g.A * k} y2={0} s={[[0, p.shade], [0.35, p.wall], [0.75, p.lit], [1, p.glow]]} />))}
        <Grad id={id + "vault"} rad {...crown} s={[[0.18, p.glow], [0.255, p.lit], [0.33, p.wall], [0.46, p.vault], [0.76, p.crown]]} />
        <Grad id={id + "rib"} rad {...crown} s={[[0.25, p.lit], [0.33, p.wall, 0.8], [0.44, p.vault, 0.3], [0.6, p.vault, 0]]} />
        <Grad id={id + "ribt"} rad {...crown} s={[[0.28, p.trim], [0.35, p.trim, 0.4], [0.43, p.trim, 0.08], [0.6, p.trim, 0]]} />
        <Grad id={id + "alc"} user x1={0} y1={g.vy - g.C * 0.2} x2={0} y2={g.vy + g.B * 0.8} s={[[0, p.wall], [0.45, p.lit], [1, p.alcove]]} />
        <Grad id={id + "st"} s={[[0, p.shade, 0.5], [0.6, p.glow, 0.12], [1, p.glow, 0.35]]} />
        <Grad id={id + "fl"} user {...ground} s={[[0, p.floor, 0.25], [0.45, p.floor, 0.62], [1, p.floor2, 0.95]]} />
        <Grad id={id + "lane"} user {...ground} s={[[0, p.glow, 0.7], [1, p.glow, 0.04]]} />
        <Grad id={id + "end"} rad s={[[0, p.glow, 0.85], [1, p.glow, 0]]} />
        <clipPath id={id + "fc"}><path d={floor} /></clipPath>
      </defs>
      <rect width={W} height={H} fill={p.crown} />
      <Shell g={g} id={id} p={p} />
      {/* the far wall */}
      <path d={poly(Array.from({ length: 25 }, (_, i) => at(g, -1 + i / 12, END)).concat([at(g, 2, END), at(g, -2, END)]))} fill={p.wall} /> <ellipse cx={g.cx} cy={g.vy + 10} rx={g.A * k} ry={g.A * k * 1.25} fill={"url(#" + id + "end)"} />
      <g transform={stage}><Stage id={id} p={p} /></g>
      {/* the floor: the hall upside down in it, then the marble, then a lane of light to the stage */}
      <path d={floor} fill={p.floor2} />
      <g clipPath={"url(#" + id + "fc)"}>
        <Shell g={g} id={id} p={p} m />
        <g transform={stage + " scale(1 -1)"}><Stage id={id} p={p} /></g>
        <path d={floor} fill={"url(#" + id + "fl)"} /> <path d={poly([lane(-170, 0.4), lane(-170, END), lane(170, END), lane(170, 0.4)])} fill={"url(#" + id + "lane)"} />
        <path d={[-215, -190, 190, 215].map((X) => "M" + lane(X, 0.4) + "L" + lane(X, END)).join("")} stroke={p.trim} strokeOpacity={0.6} strokeWidth={2.5} />
        <path d={Q.slice(0, 6).map((z, i) => [-1, 1].map((s) => poly([lane(s * 400, z), lane(s * 520, (z + Q[i + 1]) / 2), lane(s * 400, Q[i + 1]), lane(s * 280, (z + Q[i + 1]) / 2)])).join("")).join("")} fill="none" stroke={p.trim} strokeOpacity={0.42} strokeWidth={2.5} />
        {/* petals swept to the edges of the lane */}
        {[0, 1, 2].map((c) => (
          <path key={c} fill={p.rose[c]} fillOpacity={0.9} d={Array.from({ length: 60 }, (_, i) => {
            const z = 0.62 + Math.pow(rnd(i, c, 21), 0.8) * 1.9, X = (i % 2 ? 1 : -1) * (205 + (rnd(i, c, 22) - 0.4) * 74), r = (6 + rnd(i, c, 23) * 6) / z;
            const x = g.cx + X / z, y = g.vy + g.B / z;
            return "M" + f1(x - r) + " " + f1(y) + "Q" + f1(x - r * 0.2) + " " + f1(y - r * 0.8) + " " + f1(x + r) + " " + f1(y - r * 0.1) + "Q" + f1(x + r * 0.2) + " " + f1(y + r * 0.6) + " " + f1(x - r) + " " + f1(y) + "Z";
          }).join("")} />
        ))}
      </g>
    </svg>
  );
});

/* ---- The mirrors ---- */
const GROUPS = 6; // and one more (9:16): the pieces where the words will be, lit for a moment before the words come
/** Is this point of a bay (0..1 along it, u down the wall) inside its arch? */
const inArch = (q: number, u: number) => { const h = (1.985 - u) / 0.76, x = Math.abs(q - 0.5) * BAY; if (h > 1.02) return false; const w = h < 0.62 ? 0.5 : h < 0.76 ? 0.42 : h < 0.88 ? 0.28 : 0.1; return x < w * 0.6 + 0.03; };

/** One ring of mirrors: those at about the same distance from the candle. Drawn once; only its opacity changes. */
const Mirrors = React.memo(function Mirrors({ W, H, v, pal, group }: { W: number; H: number; v: boolean; pal: string; group: number }) {
  const p = PAINT[pal], g = geo(H, v);
  const d = ["", "", ""];
  let flames = "";
  const reach = v ? 1500 : 1050;
  const put = (u: number, z: number, du: number, dz: number, c: number, m: boolean, star = false) => {
    const [x, y] = at(g, u, z).split(" ").map(Number);
    if (x < -20 || x > W + 20 || y < -20) return;
    const far = Math.hypot(x - g.cx, y - (H - 330)) / reach;
    const words = star && v && Math.abs(x - 540) < 455 && y < H - 1130;
    if ((words ? GROUPS : Math.min(GROUPS - 1, Math.floor(far * GROUPS))) !== group) return;
    if (star) {
      const k = (c === 1 ? 7.5 : 4.5) * (words ? 1.5 : 1) * (0.55 + rnd(Math.round(x), 1, 6) * 0.6);
      d[c] += "M" + f1(x) + " " + f1(y - k) + "L" + f1(x + k * 0.7) + " " + f1(y) + "L" + f1(x) + " " + f1(y + k) + "L" + f1(x - k * 0.7) + " " + f1(y) + "Z";
      return;
    }
    d[c] += poly([at(g, u - du, z, m), at(g, u, z + dz, m), at(g, u + du, z, m), at(g, u, z - dz, m)]);
    // the candle itself, tiny, in some of the larger pieces
    if (!m && c === 1 && z < 1.9 && rnd(Math.round(x), Math.round(y), 3) > 0.62) {
      const s = 9 / z;
      flames += "M" + f1(x) + " " + f1(y - s) + "Q" + f1(x + s * 0.7) + " " + f1(y + s * 0.2) + " " + f1(x) + " " + f1(y + s * 0.7) + "Q" + f1(x - s * 0.7) + " " + f1(y + s * 0.2) + " " + f1(x) + " " + f1(y - s) + "Z";
    }
  };
  for (let b = 0; b < 3; b++) {
    const cols = b > 1 ? 12 : 15;
    for (let s = -1; s <= 1; s += 2)
      for (let i = 0; i < cols; i++) {
        const q = (i + 0.5) / cols;
        for (let j = 0; j < 24; j++) {
          const u = 1.085 + j * 0.036, q2 = q + (j % 2 ? 0.5 / cols : 0);
          if (q2 > 0.96 || q2 < 0.04 || inArch(q2, u)) continue;
          const c = (i + j) % 3, big = c === 1 ? 1 : 0.62;
          for (const m of j > 13 ? [false, true] : [false]) put(s * u, BAYS[b] + q2 * BAY, 0.0125 * big, 0.018 * big, c, m);
        }
        for (let j = 0; j < 12; j++) {
          const u = 0.07 + j * 0.078, c = (i + j) % 3;
          // thinning out towards the crown
          if (rnd(i + b * 9, j, 30 + s) > (group === GROUPS ? 0.7 : 0.16 + u * u * 0.84)) continue;
          put(s * (u + (i % 2) * 0.039), BAYS[b] + q * BAY, 0, 0, c, false, true);
        }
      }
  }
  return (<svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>{d.map((x, c) => (<path key={c} d={x} fill={p.mirror[c]} />))}<path d={flames} fill="#FF8A1F" /></svg>);
});

/* ---- Chandeliers and flower stands ---- */
const ARMS = [-142, -104, -58, 58, 104, 142];
/** A crystal chandelier, 340 x 330, its ring at y = 0. Strings of crystal are round-capped dashes. */
const Crystal = React.memo(function Crystal({ pal }: { pal: string }) {
  const p = PAINT[pal], cut = p.day ? "#BFD3DA" : "#FFF6DF";
  const strands = [-1, -0.62, -0.25, 0.25, 0.62, 1];
  return (
    <g fill="none">
      <path d={strands.map((k) => "M" + k * 10 + " -138Q" + k * 34 + " -50 " + k * 106 + " -14").join("")} stroke={cut} strokeOpacity={0.85} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 7.4" />
      <path d={strands.map((k) => "M" + k * 106 + " 4Q" + k * 84 + " 66 0 98").join("")} stroke={cut} strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 8" /> <path d="M-106 4Q-53 40 0 14Q53 40 106 4M-80 38Q0 74 80 38" stroke={cut} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 7.4" />
      <path d={ARMS.map((x) => "M0 -30C" + x * 0.35 + " 40 " + x * 0.95 + " 34 " + x + " -26").join("")} stroke={p.trim} strokeWidth={5} /> <path d="M-110 -8H110V6H-110Z M-14 -146H14L22 -128H-22Z M-5 -128H5V60H-5Z M-34 -84H34L24 -72H-24Z" fill={p.trim} />
      <path d="M-110 2H110V6H-110Z M4 -128H5V60H2Z" fill={p.trim2} /> <path d={ARMS.map((x) => "M" + (x - 13) + " -34H" + (x + 13) + "L" + (x + 7) + " -24H" + (x - 7) + "Z").join("")} fill={p.trim} />
      <path d={ARMS.map((x) => "M" + (x - 5) + " -58H" + (x + 5) + "V-34H" + (x - 5) + "Z").join("")} fill="#FFF9EC" />
      <path d={[...ARMS, 0].map((x) => { const y = x ? -14 : 108; return "M" + x + " " + y + "L" + (x + 6) + " " + (y + 14) + "L" + x + " " + (y + 28) + "L" + (x - 6) + " " + (y + 14) + "Z"; }).join("")} fill={cut} />
    </g>
  );
});

function Chandelier({ T, x, y, s, on, i, id, pal, chain }: { T: number; x: number; y: number; s: number; on: number; i: number; id: string; pal: string; chain: number }) {
  const p = PAINT[pal], S = 760 * s, fl = 0.94 + 0.06 * Math.sin(T * 0.006 + i * 2);
  return (
    <svg width={S} height={S} viewBox="-380 -380 760 760" style={{ position: "absolute", left: x - S / 2, top: y - S / 2, overflow: "visible", transformOrigin: "50% -20%", transform: "rotate(" + (Math.sin(T / 1900 + i * 1.7) * 0.6).toFixed(3) + "deg)" }}>
      <defs><Grad id={id + "ch"} rad s={[[0, p.glow, 0.62], [0.4, p.glow, 0.2], [1, p.glow, 0]]} /><Grad id={id + "cn"} s={[[0, p.trim2, 0], [1, p.trim]]} /></defs>
      <rect x={-2} y={-146 - chain} width={4} height={chain} fill={"url(#" + id + "cn)"} />
      <circle r={370} fill={"url(#" + id + "ch)"} opacity={on * fl} />
      <g opacity={0.12 + 0.88 * on}><Crystal pal={pal} /></g>
      <g opacity={on}>
        <path d={ARMS.map((a) => "M" + a + " -92Q" + (a + 11) + " -68 " + a + " -57Q" + (a - 11) + " -68 " + a + " -92Z").join("")} fill="#FFC14A" /> <path d={ARMS.map((a) => "M" + a + " -80Q" + (a + 6) + " -66 " + a + " -59Q" + (a - 6) + " -66 " + a + " -80Z").join("")} fill="#FFFBE6" />
      </g>
    </svg>
  );
}

/** A tall brass stand with a cloud of flowers, 260 x 640, its foot at the bottom. */
const FlowerStand = React.memo(function FlowerStand({ pal, w, seed, dim }: { pal: string; w: number; seed: number; dim?: boolean }) {
  const q = PAINT[pal], k = q.dark; // dim: the same shape in the colour of the dark, laid over the lit one
  const p: Paint = dim ? { ...q, trim: k, trim2: k, leaf: k, rose: [k, k, k], mirror: [k, k, k] } : q;
  return (
    <svg width={w} height={(w * 660) / 260} viewBox="-130 -650 260 660" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <ellipse rx={84} ry={13} fill="#000" opacity={p.day ? 0.14 : 0.35} /> <path d="M-56 0Q-50 -20 -14 -30L-7 -60V-470H7V-60L14 -30Q50 -20 56 0Z" fill={p.trim2} />
      <path d="M-56 0Q-50 -20 -14 -30L-7 -60V-470H-1V-60L-4 -28Q-32 -16 -36 0Z M-15 -250H15V-236H-15Z M-13 -66H13V-54H-13Z M-46 -470Q0 -430 46 -470Z" fill={p.trim} />
      {Array.from({ length: 13 }, (_, i) => {
        const a = (i / 13) * Math.PI * 2;
        return <path key={i} transform={"translate(" + f1(Math.cos(a) * 92) + " " + f1(-548 + Math.sin(a) * 78) + ") rotate(" + f1((a * 180) / Math.PI) + ")"} d="M-20 0Q8 -24 42 0Q8 22 -20 0Z" fill={p.leaf} />;
      })}
      {Array.from({ length: 27 }, (_, i) => {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 27) * 94;
        return <Rose key={i} x={Math.cos(a) * r} y={-548 + Math.sin(a) * r * 0.86} r={21 + rnd(i, seed, 8) * 9} c={(i * 7 + seed) % 5 === 0 ? 2 : (i + seed) % 2} p={p} />;
      })}
      <path d="M-66 -478Q-78 -420 -70 -372M-34 -462Q-40 -420 -36 -388M66 -478Q78 -420 70 -372M34 -462Q40 -420 36 -388" fill="none" stroke={p.day ? p.rose[2] : p.mirror[2]} strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 10" />
    </svg>
  );
});

/* ---- The place ---- */

const hole = cusp(1425, 1140, 960, 1110);
/** 16:9 only: the wall we stand beside, with the arch we look through. The words are on this wall. */
const FrontWall = React.memo(function FrontWall({ id, pal }: { id: string; pal: string }) {
  const p = PAINT[pal];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs><Grad id={id + "fw"} x2={1} y2={0.2} s={[[0, p.crown], [0.42, p.day ? p.crown : p.vault], [0.6, p.wall], [1, p.vault]]} /></defs>
      <path fillRule="evenodd" fill={"url(#" + id + "fw)"} d={"M0 0H1920V1080H0Z" + hole} /> <path d={hole} fill="none" stroke={p.trim2} strokeWidth={26} />
      <path d={hole} fill="none" stroke={p.trim} strokeWidth={12} /> <path d={cusp(1425, 1140, 1016, 1136)} fill="none" stroke={p.day ? p.trim2 : p.mirror[0]} strokeOpacity={0.85} strokeWidth={9} strokeLinecap="round" strokeDasharray="0.1 22" />
    </svg>
  );
});

function Place({ T, total, theme, W, H, vertical: v }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const pal = PAINT[theme.id] ? theme.id : "wine";
  const p = PAINT[pal], g = geo(H, v), id = "sm-" + pal + "-";
  const go = clamp(T / Math.max(1, total));
  const walk = go * 0.075 + tw(T, 3600, 5200, E.inOutCubic) * 0.035;
  const lamps = [tw(T, 4300, 700, E.outCubic), tw(T, 5000, 700, E.outCubic), tw(T, 5700, 900, E.outCubic)];
  const dark = p.darkMax * (1 - lamps[0] * 0.32 - lamps[1] * 0.32 - lamps[2] * 0.36) * (1 - (p.day ? 0.66 : 0.18) * tw(T, 700, 2600, E.outCubic));
  const full: React.CSSProperties = { position: "absolute", inset: 0 };
  const cam = (k: number): React.CSSProperties => ({ ...full, transformOrigin: g.cx + "px " + g.vy + "px", transform: "scale(" + (1 + walk * k).toFixed(5) + ")", willChange: "transform" });
  const hung = v ? [[186, H - 1010, 0.86, 170], [894, H - 1010, 0.86, 170], [540, H - 962, 0.7, 60]] : [[1238, 268, 0.56, 60], [1612, 268, 0.56, 60], [1425, 316, 0.56, 200]];
  const stands = v ? [[1.02, 335], [1.5, 300]] : [[0.98, 330], [1.5, 330]];
  return (
    <div style={{ ...full, overflow: "hidden", background: p.crown }}>
      <div style={cam(1)}>
        <Hall W={W} H={H} v={v} id={id} pal={pal} />
        <div style={{ ...full, background: p.dark, opacity: dark, willChange: "opacity" }} />
        {Array.from({ length: GROUPS + 1 }, (_, k) => {
          const over = k === GROUPS, on = tw(T, over ? 1700 : 800 + k * 400, 1100, E.outCubic) * (over ? 1 - tw(T, 2800, 1300, E.inOutCubic) : 1);
          if (over && (!v || !on)) return null;
          return (<div key={k} style={{ ...full, opacity: f1(100 * ((over ? 0 : 0.05) + on * (0.8 + 0.15 * Math.sin(T / 620 + k * 1.9)))) + "%", willChange: "opacity" }}><Mirrors W={W} H={H} v={v} pal={pal} group={k} /></div>);
        })}
        {hung.map(([x, y, s, chain], i) => (<Chandelier key={i} T={T} x={x} y={y} s={s} on={lamps[i]} i={i} id={id} pal={pal} chain={chain} />))}
      </div>
      {/* the flower stands; the nearer pair slides past us before the guests come in */}
      {[1, 0].map((k) => {
        const by = k ? 0 : tw(go, 0.4, 0.24, E.inQuad), [z, X] = stands[k], w = (v ? 268 : 210) / z;
        if (by >= 1) return null;
        return (
          <div key={k} style={{ ...cam(1.9), transform: "scale(" + ((1 + walk * 1.9) * (1 + by * 1.3)).toFixed(5) + ")" }}>
            {[-1, 1].map((s) => {
              const seed = k * 2 + (s > 0 ? 1 : 0);
              return (
                <div key={s} style={{ position: "absolute", left: g.cx + (s * X) / z - w / 2, top: g.vy + g.B / z - (w * 650) / 260, width: w, height: (w * 660) / 260 }}>
                  <FlowerStand pal={pal} w={w} seed={seed} />
                  {dark > 0.004 ? <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, dark * 1.04) }}><FlowerStand pal={pal} w={w} seed={seed} dim /></div> : null}
                </div>
              );
            })}
          </div>
        );
      })}
      {v ? null : (<><FrontWall id={id} pal={pal} /><svg width={W} height={H} style={full}><path fillRule="evenodd" d={"M0 0H1920V1080H0Z" + hole} fill={p.dark} opacity={dark * 0.8} /></svg></>)}
    </div>
  );
}

/* ---- Scene pieces ---- */

/** The words, in one column that keeps its height however much is written. */
const Words = ({ v, H, gap, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) => (
  <SkyWords v={v} H={v ? H - 80 : H}><div style={{ width: "100%", flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div></SkyWords>
);

/** The candle it all starts from: struck at 500 ms, foot at (x, y). */
function Candle({ t, x, y, s, id, p }: { t: number; x: number; y: number; s: number; id: string; p: Paint }) {
  const lit = tw(t, 500, 900, E.outBack), spread = tw(t, 500, 3600, E.outCubic);
  const fl = 1 + 0.07 * Math.sin(t * 0.013) + 0.05 * Math.sin(t * 0.031);
  return (
    <svg width={900 * s} height={900 * s} viewBox="-450 -700 900 900" style={{ position: "absolute", left: x - 450 * s, top: y - 700 * s, overflow: "visible" }}>
      <defs><Grad id={id + "cg"} rad s={[[0, "#FFD98A", 0.85], [0.25, "#FFB547", 0.38], [1, "#FF9A2E", 0]]} /><Grad id={id + "wax"} s={[[0, "#FFE7B0"], [0.35, "#FFF6E2"], [1, "#D9BE94"]]} /></defs>
      <ellipse cy={8} rx={250 * spread} ry={50 * spread} fill={"url(#" + id + "cg)"} />
      <g opacity={0.18 + 0.82 * clamp(lit)}>
      <path d="M-74 4Q-70 -16 -26 -22L-12 -44H12L26 -22Q70 -16 74 4Q0 22 -74 4Z M-46 -62Q0 -40 46 -62L40 -70H-40Z M-9 -64H9V-40H-9Z" fill={p.trim2} /> <path d="M-74 4Q-70 -16 -26 -22L-12 -44H-2L-8 -20Q-44 -12 -52 9Z M-46 -62Q0 -40 46 -62L40 -70H-40Z" fill="#F2C76C" />
      <path d="M-21 -66V-226Q-12 -236 0 -228Q14 -238 21 -224V-66Q0 -58 -21 -66Z" fill={"url(#" + id + "wax)"} /> <path d="M-21 -210Q-29 -176 -23 -160Q-17 -170 -14 -214Z" fill="#FFF6E2" />
      <path d="M0 -228V-246" stroke="#3A2414" strokeWidth={4} />
      </g>
      <circle cy={-272} r={430 * spread * fl} fill={"url(#" + id + "cg)"} />
      <g transform={"translate(" + f1(Math.sin(t * 0.005) * 2) + " -240) scale(" + lit.toFixed(3) + " " + (lit * fl).toFixed(3) + ")"}>
        <path d="M0 -92C26 -48 25 -12 0 0C-25 -12 -26 -48 0 -92Z" fill="#FF9E2C" /> <path d="M0 -70C16 -38 16 -10 0 -3C-16 -10 -16 -38 0 -70Z" fill="#FFD766" />
        <path d="M0 -42C9 -24 9 -8 0 -4C-9 -8 -9 -24 0 -42Z" fill="#FFFBE8" />
      </g>
    </svg>
  );
}

/** The couple in reception clothes, from behind: his bandhgala suit, her gown-like lehenga under a long veil. 700 x 840,
    feet at y = 790. Only the veil and their step move. */
const CoupleBody = React.memo(function CoupleBody({ id, pal }: { id: string; pal: string }) {
  const p = PAINT[pal], skin = "#A9673F", skin2 = "#8A4F2E";
  return (
    <g>
      <defs><Grad id={id + "suit"} x2={1} y2={0} s={[[0, p.suit[2]], [0.33, p.suit[1]], [0.67, p.suit[0]], [1, p.suit[2]]]} /><Grad id={id + "gown"} x2={1} y2={0} s={[[0, p.gown[0]], [0.33, p.gown[1]], [0.67, p.gown[2]], [1, p.gown[3]]]} /></defs>
      {/* him */}
      <path d="M186 440L196 764H240L250 540L260 764H304L312 440Z" fill={"url(#" + id + "suit)"} /> <path d="M250 540L244 700M218 520L216 760M282 520L284 760" stroke={p.suit[2]} strokeWidth={3} strokeOpacity={0.8} fill="none" />
      <path d="M190 780Q192 758 218 758Q242 760 242 780Q216 794 190 780Z M258 780Q258 760 282 758Q308 758 310 780Q284 794 258 780Z" fill="#120C0C" /> <path d="M194 772Q216 782 240 772M260 772Q284 782 306 772" stroke="#5A4238" strokeWidth={3} fill="none" />
      <path d="M176 198C150 216 144 284 142 340C141 384 146 412 154 440L186 436C184 402 186 372 190 340L206 222Z M322 198C346 216 352 270 356 324C359 364 362 392 366 420L336 430C328 398 320 366 314 334L296 222Z" fill={"url(#" + id + "suit)"} />
      <path d="M152 430L186 426L187 436L154 441Z M334 420L365 411L367 421L337 431Z" fill="#F4ECDD" /> <path d="M155 442Q152 470 165 476Q179 478 185 462L186 438Z" fill={skin} />
      <path d="M212 178Q249 164 286 178Q322 186 326 210L315 340Q322 420 328 492Q249 512 170 492Q176 420 183 340L172 210Q176 186 212 178Z" fill={"url(#" + id + "suit)"} /> <path d="M249 186V400M249 400L243 502M206 214Q216 330 204 496M292 214Q282 330 294 496" stroke={p.suit[2]} strokeWidth={3} fill="none" />
      <path d="M183 340Q249 352 315 340" stroke={p.suit[1]} strokeWidth={2.5} strokeOpacity={0.7} fill="none" /> <path d="M229 130H269V170Q249 180 229 170Z" fill={skin2} />
      <path d="M208 184Q249 164 290 184L287 158Q249 144 211 158Z" fill={p.suit[1]} /> <path d="M210 164Q249 149 288 164" stroke={p.trim} strokeWidth={4.5} fill="none" />
      <ellipse cx={203} cy={106} rx={9} ry={14} fill={skin} /> <ellipse cx={295} cy={106} rx={9} ry={14} fill={skin} />
      <path d="M205 112C194 56 214 28 250 26C286 28 304 56 293 112C290 136 272 148 249 148C226 148 208 136 205 112Z" fill="#1C1110" /> <path d="M222 48C232 38 262 36 276 50M212 82C222 58 236 50 250 50M288 84C284 66 274 58 262 54M222 128Q249 142 276 128" stroke="#4A332B" strokeWidth={4} strokeLinecap="round" fill="none" />
      {/* her */}
      <path d="M414 266C396 288 388 330 382 372L372 424L396 434C404 408 410 388 416 362L432 290Z M514 266C534 286 544 330 548 376C550 402 550 420 548 440L522 442C520 416 516 392 512 366L496 290Z" fill={skin} /> <path d="M416 262Q400 276 397 312L424 318L436 270Z M512 262Q530 276 534 312L506 318L492 270Z" fill={p.gown[2]} />
      <path d="M396 306L424 313L423 321L395 314Z M534 306L506 313L507 321L535 314Z" fill={p.hem} /> <path d="M376 396L402 404M373 410L399 418M520 402H549M521 418H549" stroke={p.trim} strokeWidth={6} fill="none" />
      <path d="M340 428Q346 456 368 458Q392 458 398 432L370 418Z" fill={skin} /> <path d="M340 429Q352 446 372 444" stroke={skin2} strokeWidth={3} fill="none" />
      <path d="M416 264Q464 246 512 264Q524 272 519 294L505 372L512 420Q464 432 416 420L423 372L409 294Q404 272 416 264Z" fill={"url(#" + id + "gown)"} /> <path d="M430 260Q464 340 498 260L486 244H442Z" fill={skin} />
      <path d="M430 260Q464 340 498 260" stroke={p.hem} strokeWidth={5} fill="none" /> <path d="M418 404Q464 420 510 404C526 520 590 640 652 772Q560 812 464 812Q366 812 276 772C338 640 402 520 418 404Z" fill={"url(#" + id + "gown)"} />
      <path d="M440 430C424 560 390 680 340 796M456 432C450 560 432 690 416 808M474 432C480 560 498 690 512 808M490 430C508 560 540 680 590 796" stroke={p.gown[3]} strokeOpacity={0.5} strokeWidth={4} fill="none" />
      <path d="M276 772Q366 812 464 812Q560 812 652 772L640 746Q556 784 464 784Q372 784 288 746Z" fill={p.hem} fillOpacity={0.9} /> <path d="M296 730Q376 766 464 766Q552 766 632 730M418 412Q464 428 510 412" stroke={p.hem} strokeWidth={5} fill="none" />
      <g fill={p.hem} fillOpacity={0.85}>
        {Array.from({ length: 28 }, (_, i) => {
          const r = Math.floor(i / 4), c = (i % 4) - 1.5 + (r % 2 ? 0.25 : -0.25);
          return <path key={i} transform={"translate(" + f1(464 + c * (20 + r * 10)) + " " + f1(462 + r * 38) + ") scale(" + f1(0.7 + r * 0.07) + ")"} d="M0 -10Q2 -2 10 0Q2 2 0 10Q-2 2 -10 0Q-2 -2 0 -10Z" />;
        })}
      </g>
      <path d="M447 208H481V256Q464 264 447 256Z" fill={skin2} /> <circle cx={464} cy={170} r={45} fill="#1E1010" />
      <circle cx={464} cy={196} r={30} fill="#2E1A18" /> <path d="M446 190Q464 178 482 192M444 202Q464 190 484 204" stroke="#53352E" strokeWidth={3.5} fill="none" />
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={f1(464 + Math.cos(a) * 34)} cy={f1(196 + Math.sin(a) * 34)} r={7} fill={i % 2 ? p.rose[1] : "#FFFDF4"} />; })}
    </g>
  );
});

function Couple({ t, w, id, pal, step = 1 }: { t: number; w: number; id: string; pal: string; step?: number }) {
  const p = PAINT[pal], sway = Math.sin(t / 1100) * 7 * step, lift = Math.abs(Math.sin(t / 420)) * 5 * step;
  const veil = "M424 152C430 128 498 128 504 152C524 260 " + f1(580 + sway) + " 480 " + f1(636 + sway * 1.6) + " 792Q" + f1(560 + sway) + " 838 " + f1(462 + sway * 1.6) + " 836Q" + f1(360 + sway) + " 836 " + f1(290 + sway * 1.6) + " 792C" + f1(346 + sway) + " 480 404 260 424 152Z";
  return (
    <svg width={w} height={(w * 840) / 700} viewBox="0 0 700 840" style={{ overflow: "visible", display: "block" }}>
      <defs><Grad id={id + "veil"} s={[[0, p.veil, 0.12], [0.16, p.veil, 0.2], [0.4, p.veil, 0.4], [1, p.veil, 0.42]]} /></defs>
      <g transform="translate(0 1590) scale(1 -1)" opacity={0.22}><CoupleBody id={id} pal={pal} /></g>
      <ellipse cx={380} cy={796} rx={290} ry={20} fill="#000" opacity={p.day ? 0.18 : 0.36} />
      <g transform={"translate(0 " + f1(-lift) + ")"}>
        <CoupleBody id={id} pal={pal} />
        <path d={veil} fill={"url(#" + id + "veil)"} stroke={p.hem} strokeOpacity={0.85} strokeWidth={5} />
        <path d="M428 158Q464 132 500 158L496 142Q464 118 432 142Z" fill={p.trim} />
        <path d="M205 100C196 54 216 28 250 26M176 198C150 216 144 284 142 340M504 152C518 220 540 320 566 420" fill="none" stroke={p.glow} strokeWidth={4} strokeOpacity={0.6} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A round mirror in a carved frame. */
const MirrorFrame = React.memo(function MirrorFrame({ id, pal, size }: { id: string; pal: string; size: number }) {
  const p = PAINT[pal];
  const metal = p.trim, low = p.trim2;
  const ring = (n: number, f: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => <g key={i} transform={"rotate(" + f1((i * 360) / n) + ")"}>{f(i)}</g>);
  return (
    <svg width={size} height={size} viewBox="-130 -130 260 260" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <Grad id={id + "glass"} x2={1} s={[[0, "#FFFFFF"], [0.45, "#FBF3E6"], [0.75, p.day ? "#E4F0F2" : "#F3E2CB"], [1, p.day ? "#C9DFE4" : "#DCC3A6"]]} />
        <Grad id={id + "mh"} rad s={[[0.6, p.glow, 0.5], [1, p.glow, 0]]} />
      </defs>
      <circle r={172} fill={"url(#" + id + "mh)"} />
      {ring(12, () => (<><path d="M-9 -104Q-13 -119 0 -131Q13 -119 9 -104Z" transform="rotate(15)" fill={low} /><path d="M-6 -106Q-9 -118 0 -127Q9 -118 6 -106Z" transform="rotate(15)" fill={metal} /><circle cy={-103} r={20} fill={low} /><circle cy={-103.5} r={17.6} fill={metal} /><path d="M0 -118C5 -112 7 -108 0 -103.5C-7 -108 -5 -112 0 -118Z" fill={p.velvet[0]} /><path d="M-13 -106A13.4 13.4 0 0 1 -5 -115.5M13 -106A13.4 13.4 0 0 0 5 -115.5" stroke={low} strokeWidth={1.6} strokeLinecap="round" fill="none" /></>))}
      {/* the carved leaf that crowns it */}
      <g transform="translate(0 -112)">
        {[-62, 62, -32, 32, 0].map((a) => (<g key={a} transform={"rotate(" + a + ")"}><path d="M0 4C-13 -6 -10 -20 0 -34C10 -20 13 -6 0 4Z" fill={low} /><path d="M0 1C-9 -7 -7 -18 0 -29C7 -18 9 -7 0 1Z" fill={metal} /><path d="M0 -4V-20" stroke={low} strokeWidth={1.4} strokeLinecap="round" /></g>))}
        <circle r={7.5} fill={low} /><circle r={5.6} fill={p.rose[2]} /><circle cx={-1.6} cy={-1.8} r={1.6} fill="#fff" fillOpacity={0.8} />
      </g>
      <circle r={105} fill={low} />
      <circle r={102.5} fill={metal} />
      {ring(36, (i) => (<path d="M0 -101L2.9 -96.6L0 -92.2L-2.9 -96.6Z" fill={i % 3 ? "#FFFDF4" : p.velvet[0]} />))}
      <circle r={91.5} fill={low} />
      <circle r={89.5} fill={"url(#" + id + "glass)"} />
      <circle r={86.5} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={0.8} />
    </svg>
  );
});

/** The side wall seen straight on, for the photo: an arch with a lamp on either side, mirror work between. */
const SideWall = React.memo(function SideWall({ W, H, x, id, pal }: { W: number; H: number; x: number; id: string; pal: string }) {
  const p = PAINT[pal];
  const v = H > W, gap = v ? 700 : 610, aw = v ? 470 : 470, foot = H - (v ? 170 : 90), ah = v ? 1240 : 900;
  let a = "", b = "";
  const step = 66;
  for (let j = 0; j * step < H + step; j++)
    for (let i = 0; i * step < W + step; i++) {
      const px = i * step + (j % 2 ? step / 2 : 0), py = j * step, big = (i + j) % 2 === 0, r = big ? 13 : 7;
      const d = "M" + px + " " + (py - r * 1.4) + "L" + (px + r) + " " + py + "L" + px + " " + f1(py + r * 1.4) + "L" + (px - r) + " " + py + "Z";
      if (big) a += d;
      else b += d;
    }
  const xs = [x - gap, x + gap];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs><Grad id={id + "sw"} rad user cx={x} cy={H * 0.45} r={v ? 1050 : 1100} s={[[0, p.lit], [0.5, p.wall], [1, p.shade]]} /><Grad id={id + "swa"} s={[[0, p.shade], [0.5, p.wall], [1, p.alcove]]} /></defs>
      <rect width={W} height={H} fill={"url(#" + id + "sw)"} />
      <path d={a} fill={p.mirror[1]} fillOpacity={0.75} />
      <path d={b} fill={p.mirror[2]} fillOpacity={0.6} />
      <path d={xs.map((c) => cusp(c, foot, aw + 70, ah + 60)).join("")} fill={p.trim2} />
      <path d={xs.map((c) => cusp(c, foot, aw + 54, ah + 46)).join("")} fill={p.trim} />
      <path d={xs.map((c) => cusp(c, foot, aw + 30, ah + 26)).join("")} fill={p.lit} />
      <path d={xs.map((c) => cusp(c, foot, aw, ah)).join("")} fill={"url(#" + id + "swa)"} />
      <rect y={foot} width={W} height={H - foot} fill={p.shade} />
      <path d={Array.from({ length: Math.ceil(W / 90) }, (_, i) => cusp(i * 90 + 45, H - 24, 62, H - foot - 66)).join("")} fill={p.wall} />
      <path d={"M0 " + foot + "H" + W + "V" + (foot + 12) + "H0Z M0 " + (foot + 26) + "H" + W + "V" + (foot + 30) + "H0Z"} fill={p.trim} />
    </svg>
  );
});

/** The cake on its table, 520 x 620, foot at y = 0. */
const Cake = React.memo(function Cake({ pal, id }: { pal: string; id: string }) {
  const p = PAINT[pal];
  const cream = "#FFF8EC";
  const tiers = [[150, -196, 92], [112, -288, 84], [76, -372, 76], [44, -448, 62]];
  return (
    <g>
      <Grad id={id + "ck"} x2={1} y2={0} s={[[0, "#F3E2CB"], [0.25, cream], [0.6, cream], [1, "#DDBF9F"]]} />
      <ellipse cy={2} rx={270} ry={24} fill="#000" opacity={p.day ? 0.14 : 0.35} />
      <path d="M-238 -170H238L262 0Q0 26 -262 0Z" fill={p.gown[1]} />
      <path d="M-238 -170H238L262 0Q0 26 -262 0Z M-150 -170L-176 12M-60 -170L-70 16M60 -170L70 16M150 -170L176 12" fill="none" stroke={p.gown[2]} strokeWidth={7} strokeOpacity={0.7} />
      <path d={Array.from({ length: 7 }, (_, i) => "M" + (-238 + i * 68) + " -168Q" + (-204 + i * 68) + " -104 " + (-170 + i * 68) + " -168Z").join("")} fill={p.hem} />
      <ellipse cy={-172} rx={246} ry={26} fill={cream} />
      <ellipse cy={-180} rx={176} ry={18} fill={p.trim} />
      {tiers.map(([r, y, h], i) => (
        <g key={i}>
          <path d={"M" + -r + " " + (y - h + 14) + "V" + (y + 4) + "Q0 " + (y + 26) + " " + r + " " + (y + 4) + "V" + (y - h + 14) + "Z"} fill={"url(#" + id + "ck)"} />
          <ellipse cy={y - h + 14} rx={r} ry={r * 0.13} fill="#FFFDF8" />
          <path d={"M" + -r + " " + y + "Q0 " + (y + 22) + " " + r + " " + y} fill="none" stroke={p.trim} strokeWidth={8} strokeDasharray="0.1 11" strokeLinecap="round" />
        </g>
      ))}
      {[[-128, -196, 24, 2], [-92, -186, 20, 1], [86, -284, 22, 2], [54, -276, 18, 0], [-62, -362, 20, 1], [-36, -356, 16, 2], [0, -520, 25, 2], [-28, -508, 18, 1], [28, -508, 18, 0]].map(([x, y, r, c], i) => (<Rose key={i} x={x} y={y} r={r} c={c} p={p} />))}
    </g>
  );
});

/** Guests along both sides, dark against the light and without faces. `come` 0..1 brings them in, `raise` lifts their arms. */
function Guests({ t, W, H, cx, half, s, come, raise, pal }: { t: number; W: number; H: number; cx: number; half: number; s: number; come: number; raise: number; pal: string }) {
  const p = PAINT[pal];
  const SPOTS = [[0.99, 1.02, 0], [0.74, 0.9, 1], [0.57, 0.78, 0], [0.9, 0.78, 1]];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      {[3, 2, 1, 0].map((i) =>
        [-1, 1].map((side) => {
          const [fx, k, woman] = SPOTS[i], her = side > 0 ? !woman : !!woman;
          const c = clamp(come * 1.6 - i * 0.2), e = E.outCubic(c);
          const bob = Math.sin(t / 520 + i * 1.7 + side) * 4 * raise;
          const lift = E.inOutCubic(clamp(raise * 1.5 - i * 0.16)), up = clamp(lift * 2.4 - 1.2);
          const arm = mix(lift, 172, -10) + Math.sin(t / 430 + i * 2 + side) * 5 * raise;
          const x = cx + side * (half * fx + (1 - e) * 360), y = H + 30 - (1.02 - k) * 620 * s + bob;
          const dress = p.sil[(i * 2 + (side > 0 ? 2 : 1)) % 3];
          return (
            <g key={i + "" + side} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + (-side * k * s).toFixed(3) + " " + (k * s).toFixed(3) + ")"} opacity={clamp(c * 2)}>
              <ellipse cy={2} rx={122} ry={14} fill="#000" opacity={0.28} />
              <g transform={"translate(" + (her ? 34 : 50) + " -316) rotate(" + f1(arm) + ")"}>
                <path d="M-18 2Q-22 -62 2 -128L27 -123Q22 -60 18 2Q0 18 -18 2Z" fill={dress} />
                <path d="M16 -4Q22 -62 27 -122" stroke={p.glow} strokeOpacity={0.55} strokeWidth={4} fill="none" />
                {up > 0 ? (
                  <g opacity={up}>
                    <path d="M-7 -262H45Q48 -216 25 -208V-150H13V-208Q-10 -216 -7 -262Z" fill={p.day ? "#fff" : p.glow} fillOpacity={0.5} />
                    <path d="M-7 -240H45Q45 -214 19 -209Q-7 -214 -7 -240Z" fill="#F6B53A" />
                    <path d="M-7 -262H45Q48 -216 19 -207Q-10 -216 -7 -262Z M19 -207V-168" fill="none" stroke={p.trim} strokeWidth={4} />
                    <path transform={"translate(47 -266) scale(" + f1(0.7 + 0.5 * Math.sin(t / 260 + i * 2 + side)) + ")"} d="M0 -30Q3 -4 24 0Q3 4 0 30Q-3 4 -24 0Q-3 -4 0 -30Z" fill="#FFFBEA" />
                  </g>
                ) : null}
                <path d="M3 -134Q-4 -154 5 -166Q18 -178 31 -168Q38 -152 29 -132Z" fill={p.sil[0]} />
                <path d="M7 -164L31 -160M6 -152L32 -149" stroke={dress} strokeWidth={2.5} strokeLinecap="round" />
                <path d="M0 -122L28 -117L30 -135L3 -140Z" fill={p.trim} />
              </g>
              {her ? (
                <>
                  <path d="M-13 -372C-13 -350 -24 -344 -44 -336C-64 -326 -62 -280 -52 -240C-46 -210 -48 -190 -58 -160C-80 -100 -104 -50 -118 -6Q0 22 114 -6C98 -50 70 -110 52 -160C44 -190 44 -210 50 -240C58 -280 60 -326 42 -336C22 -344 13 -350 13 -372Z" fill={dress} />
                  <path d="M38 -337C14 -250 -40 -190 -98 -52L-82 -26C-46 -160 40 -230 54 -290Q54 -326 38 -337Z" fill={p.trim} fillOpacity={0.22} />
                  <path d="M38 -337C14 -250 -40 -190 -98 -52" stroke={p.trim} strokeOpacity={0.85} strokeWidth={6} fill="none" />
                  <path d="M-112 -24Q0 4 108 -24" stroke={p.trim} strokeOpacity={0.75} strokeWidth={8} fill="none" />
                  <ellipse cy={-402} rx={32} ry={37} fill={p.sil[0]} />
                  <circle cx={-26} cy={-388} r={22} fill={p.sil[0]} />
                  <path d="M-8 -384A20 20 0 1 0 -24 -366" stroke={p.rose[0]} strokeWidth={9} strokeLinecap="round" strokeDasharray="0.1 11" fill="none" />
                </>
              ) : (
                <>
                  <path d="M-58 -140L-52 -8H-8L0 -120L8 -8H52L58 -140Z" fill={p.sil[0]} />
                  <path d="M-60 -10H-8Q-6 6 -32 6Q-62 6 -60 -10Z M8 -10H58Q62 6 32 6Q6 6 8 -10Z" fill={p.sil[0]} />
                  <path d="M-16 -374C-16 -352 -32 -346 -56 -337C-78 -328 -84 -300 -86 -250L-88 -176Q-78 -166 -64 -174L-66 -112Q0 -94 68 -112L62 -240L74 -290C74 -316 70 -330 54 -337C32 -346 16 -352 16 -374Z" fill={dress} />
                  <path d="M-62 -296Q-66 -230 -64 -172M0 -108V-206" stroke={p.sil[0]} strokeWidth={4} strokeLinecap="round" fill="none" />
                  <path d="M-86 -186Q-76 -178 -64 -184M-21 -353Q0 -345 21 -353" stroke={p.trim} strokeWidth={6} fill="none" />
                  <path d="M-86 -170Q-88 -146 -76 -142Q-64 -146 -65 -168Z" fill={p.sil[0]} />
                  <ellipse cy={-404} rx={32} ry={38} fill={p.sil[0]} />
                </>
              )}
              <path d={her ? "M25 -426C36 -412 36 -392 27 -376M42 -334C58 -324 58 -284 50 -244C44 -214 44 -192 52 -162Q72 -100 104 -36" : "M25 -430C36 -414 36 -396 27 -380M54 -334C72 -324 74 -290 62 -240L67 -116"} fill="none" stroke={p.glow} strokeOpacity={p.day ? 0.6 : 0.8} strokeWidth={4.5} strokeLinecap="round" />
            </g>
          );
        }),
      )}
    </svg>
  );
}

/* ---- The template ---- */

/** What sheeshMahal draws; its fields, colours and sample text are in ../sheesh-mahal.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical }) => <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T { return v ? a : b; };
    const p = paintOf(theme), pal = PAINT[theme.id] ? theme.id : "wine", id = "sm-" + pal + "-";
    const names = [data.brideName, data.groomName];
    const size = nameSize(names, S(200, 190), S(1420, 1200)); // the script is narrow: more letters fit than nameSize assumes
    const longest = (s: unknown) => String(s ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";
    const body = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: s, lineHeight: 1.35, ...extra });
    // the script's last strokes lean out of their box, and Headline clips at it
    const pen = (x: React.ReactNode) => <span style={{ display: "inline-block", padding: "0 0.18em", textWrap: "balance" }}>{x}</span>;
    const prog = lines(data.schedule);
    const scenes: Scene[] = [
      {
        id: "title", label: "Opening", duration: 7200, out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <>
            <Candle t={t} x={S(540, 1425)} y={S(H - 130, 1010)} s={S(1, 0.86)} id={id} p={p} />
            <Words v={v} H={H} gap={S(20, 18)}>
              <Kicker t={t} theme={theme} v={v} start={3000} size={S(38, 36)} spacing={S("0.14em", "0.1em")} color={theme.ink}>{data.hostLine}</Kicker>
              <Headline t={t} theme={theme} v={v} start={3300} dur={1500} size={nameSize([longest(data.title)], String(data.title).length > 12 ? 160 : S(250, 236), S(1230, 1080))} font={theme.fontScript} color={theme.accent} lineHeight={1.34}>
                {pen(data.title)}
              </Headline>
              <DiamondRule t={t} start={4000} width={S(360, 380)} color={theme.line} />
            </Words>
          </>
        ),
      },
      {
        id: "names", label: "The couple", duration: 6800, in: { kind: "fade", dur: 900 }, out: { kind: "fade", dur: 800 },
        // They walk away from us down the lane of light: the same perspective as the hall, so their feet stay on the floor.
        render: ({ t, d, W, H }) => {
          const g = geo(H, v);
          const z = mix(E.outQuad(clamp(t / d)), S(1.0, 0.98), S(1.42, 1.36));
          const w = S(640, 520), s = 1 / z;
          return (
            <>
              <div style={{ position: "absolute", left: g.cx - w * 0.52, top: g.vy, width: w, transformOrigin: "52% 0", transform: "translateY(" + f1(g.B * s) + "px) scale(" + s.toFixed(4) + ")", opacity: clamp(t / 700) }}>
                <div style={{ position: "absolute", left: 0, bottom: (-w * 50) / 700 }}><Couple t={t} w={w} id={id} pal={pal} /></div>
              </div>
              <Petals t={t} color={p.rose[2]} count={10} W={W} H={H} seed={19} />
              <Words v={v} H={H} gap={S(4, 6)}>
                <Headline t={t} theme={theme} v={v} start={750} size={size} font={theme.fontScript} color={theme.accent} lineHeight={1.3}>{pen(names[0])}</Headline>
                <div style={{ display: "flex", alignItems: "center", gap: 26, color: theme.ink, fontFamily: theme.fontDisplay, fontSize: 60, lineHeight: 1, marginTop: -size * S(0.22, 0.16), ...fade(t, { start: 1150, dur: 900 }) }}>
                  <span style={{ width: 100, height: 2, background: theme.line }} />
                  &amp;
                  <span style={{ width: 100, height: 2, background: theme.line }} />
                </div>
                <Headline t={t} theme={theme} v={v} start={1350} size={size} font={theme.fontScript} color={theme.accent} lineHeight={1.3}>{pen(names[1])}</Headline>
                <div style={body(S(46, 44), rise(t, { start: 1900, dur: 900, dist: 18 }))}>{data.inviteLine}</div>
              </Words>
            </>
          );
        },
      },
    ];

    if (data.photo?.src)
      scenes.push({
        id: "photo", label: "Your photo", duration: 5200, in: { kind: "fade", dur: 900 }, out: { kind: "fade", dur: 900 },
        // We turn to the side wall: a tall mirror between two arches, and the photo comes up in the glass.
        render: ({ t, d, W, H }) => {
          const w = S(660, 600), h = S(1180, 880), x = S(W / 2, 960), y = S((H - h) / 2 - 50, 92);
          const show = tw(t, 500, 1300, E.inOutCubic), gl = tw(t, 700, 1700, E.inOutCubic);
          return (
            <>
              <div style={{ position: "absolute", inset: 0, transform: "scale(" + mix(clamp(t / d), 1.05, 1).toFixed(4) + ")", willChange: "transform" }}><SideWall W={W} H={H} x={x} id={id} pal={pal} />{v ? null : [-1, 1].map((s) => (<div key={s} style={{ position: "absolute", left: x + s * 610 - 145, top: H - 96 - 725, width: 290, height: 736 }}><FlowerStand pal={pal} w={290} seed={s + 1} /></div>))}</div>
              <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h }}>
                <TallFrame w={w} h={h} p={p} />
                <div style={{ position: "absolute", inset: 0, clipPath: "path('" + cusp(w / 2, h, w, h) + "')", background: "linear-gradient(120deg," + p.mirror[2] + "," + p.lit + " 45%," + p.mirror[2] + " 55%," + p.wall + ")" }}>
                  <div style={{ position: "absolute", inset: 0, opacity: show }}><Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} /></div>
                  <div style={{ position: "absolute", top: -80, bottom: -80, left: 0, width: 190, background: "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.6),rgba(255,255,255,0))", transform: "translateX(" + f1(mix(gl, -420, w + 260)) + "px) skewX(-18deg)" }} />
                </div>
                <FrameRoses w={w} h={h} p={p} />
              </div>
            </>
          );
        },
      });

    if (data.brideParents || data.groomParents)
      scenes.push({
        id: "families", label: "Families", duration: 4800, in: { kind: "fade", dur: 800 }, out: { kind: "fade", dur: 700 },
        render: ({ t, H }) => (
          <Words v={v} H={H} gap={S(22, 22)}>
            {[data.brideParents, data.groomParents].map((par, i) => (
              <React.Fragment key={i}>
                {i ? <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} /> : null}
                <div>
                  <Headline t={t} theme={theme} v={v} start={200 + i * 700} size={nameSize([names[i]], S(136, 130), S(1200, 1060))} font={theme.fontScript} color={theme.accent} lineHeight={1.32}>{pen(names[i])}</Headline>
                  {par ? <div style={body(S(46, 44), rise(t, { start: 600 + i * 700, dur: 900, dist: 16 }))}>{par}</div> : null}
                </div>
              </React.Fragment>
            ))}
          </Words>
        ),
      });

    scenes.push(
      {
        id: "date", label: "Date", duration: 5800, in: { kind: "fade", dur: 700 }, out: { kind: "fade", dur: 800 },
        // The mirror turns to face us, and the date is in the glass.
        render: ({ t, H }) => {
          const r = 440;
          const turn = tw(t, 100, 1700, E.outBack), sh = tw(t, 1100, 1500, E.inOutCubic) + tw(t, 4000, 1500, E.inOutCubic);
          const streak = mix(sh % 1, -330, 760);
          return (
            <div style={{ position: "absolute", left: S(540, 485) - r, top: S((H - 800) / 2 + 40, 560) - r, width: r * 2, height: r * 2, opacity: clamp(t / 500), transform: "scale(" + mix(turn, 0.12, 1).toFixed(4) + "," + mix(turn, 0.9, 1).toFixed(4) + ")", willChange: "transform" }}>
              <MirrorFrame id={id} pal={pal} size={r * 2} />
              {/* the streak of light is a layer of its own, so the frame is painted once */}
              <div style={{ position: "absolute", left: r * 0.316, top: r * 0.316, width: r * 1.368, height: r * 1.368, borderRadius: "50%", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -60, bottom: -60, left: 0, width: 200, background: "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.8) 35%,rgba(255,255,255,0.8) 60%,rgba(255,255,255,0) 61%,rgba(255,255,255,0) 72%,rgba(255,255,255,0.7) 73%,rgba(255,255,255,0.7) 86%,rgba(255,255,255,0) 87%)", transform: "translateX(" + f1(streak) + "px) skewX(-15deg)", willChange: "transform" }} />
              </div>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                <div style={{ transform: "scale(" + S(0.8, 0.8) + ")" }}>
                  <DateBlock t={t} theme={{ ...theme, ink: "#43121F", soft: "#7A3B3A", line: "#B9824A" }} v={v} start={900} date={data.weddingDate} time={data.weddingTime} accent={p.deep} divider={false} />
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "venue", label: "Venue", duration: 5200, in: { kind: "fade", dur: 800 }, out: { kind: "fade", dur: 800 },
        // The guests come in.
        render: ({ t, W, H }) => (
          <>
            <Guests t={t} W={W} H={H} cx={S(540, 1425)} half={S(450, 420)} s={S(1.15, 0.92)} come={tw(t, 200, 2600, E.linear)} raise={0} pal={pal} />
            {v ? null : <SideShade id={id} pal={pal} />}
            <Words v={v} H={H}>
              <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="At" name={data.venueName} address={data.venueAddress} nameSize={nameSize([longest(data.venueName)], String(data.venueName).length > 26 ? 68 : S(92, 88), S(760, 700))} maxWidth={S(920, 800)} />
              {data.dressCode ? <div style={body(S(42, 40), { marginTop: 26, color: theme.accent, ...fade(t, { start: 1700, dur: 900 }) })}>Dress code · {data.dressCode}</div> : null}
            </Words>
          </>
        ),
      }
    );

    if (prog.length)
      scenes.push({
        id: "programme", label: "The evening", duration: 4800 + prog.length * 250, in: { kind: "fade", dur: 800 }, out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => {
          const up = tw(t, 100, 1300, E.outCubic), k = S(0.98, 0.84);
          return (
            <>
              <svg width={620 * k} height={620 * k} viewBox="-310 -580 620 620" style={{ position: "absolute", left: S(540, 1425) - 310 * k, top: S(H - 110, 1010) - 580 * k + (1 - up) * 90, opacity: up, overflow: "visible" }}><Cake pal={pal} id={id} /></svg>
              <Words v={v} H={H - (v && prog.length > 5 ? 130 : 0)}>
                <Headline t={t} theme={theme} v={v} start={100} size={prog.length > 5 ? 90 : S(118, 122)} font={theme.fontScript} color={theme.accent} lineHeight={1.35} style={{ marginBottom: S(4, 14) }}>{pen("The Evening")}</Headline>
                <Schedule t={t} theme={{ ...theme, fontDisplay: theme.fontBody }} v={v} start={500} lines={prog} width={S(900, 800)} size={prog.length > 5 ? S(40, 42) : S(48, 46)} />
              </Words>
            </>
          );
        },
      });

    scenes.push({
      id: "close", label: "Closing", duration: 6400, in: { kind: "fade", dur: 900 },
      render: ({ t, W, H }) => {
        const g = geo(H, v), w = S(640, 520) / 1.5;
        const x0 = S(0, 960), xw = S(W, 960);
        return (
          <>
            <div style={{ position: "absolute", left: g.cx - w * 0.52, top: g.vy + g.B / 1.5 - (w * 790) / 700, opacity: clamp(t / 700) }}><Couple t={t} w={w} id={id} pal={pal} step={0.4} /></div>
            {/* spots of light thrown by the mirrors */}
            <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 34 }, (_, i) => {
                const k = clamp((t - 900 - rnd(i, 5, 4) * 2600) / 3600);
                if (!k || k >= 1) return null;
                const r = 5 + rnd(i, 3, 4) * 11, a = Math.sin(k * Math.PI);
                const x = x0 + rnd(i, 1, 4) * xw + Math.sin(t / 900 + i) * 26, y = H * S(0.4, 0.12) + rnd(i, 2, 4) * H * S(0.42, 0.6) + k * 170;
                return <path key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(t / 14 + i * 40) + ")"} d={"M0 " + f1(-r) + "L" + f1(r * 0.7) + " 0L0 " + f1(r) + "L" + f1(-r * 0.7) + " 0Z"} fill={i % 4 === 0 ? p.rose[2] : p.mirror[i % 3]} opacity={f1(a * 0.95)} />;
              })}
            </svg>
            <Guests t={t} W={W} H={H} cx={S(540, 1425)} half={S(450, 420)} s={S(1.15, 0.92)} come={1} raise={tw(t, 900, 1700, E.inOutCubic)} pal={pal} />
            {v ? null : <SideShade id={id} pal={pal} />}
            <Words v={v} H={H} gap={S(28, 26)}>
              <Headline t={t} theme={theme} v={v} start={400} size={String(data.closingLine).length > 36 ? 98 : S(118, 116)} font={theme.fontScript} color={theme.accent} lineHeight={1.3}>{pen(data.closingLine)}</Headline>
              <DiamondRule t={t} start={1100} width={S(340, 360)} color={theme.line} />
              <div style={{ fontFamily: theme.fontDisplay, color: theme.ink, fontSize: Math.max(44, nameSize([names.join(" & ")], S(66, 62), S(760, 700))), lineHeight: 1.3, textWrap: "balance", ...rise(t, { start: 1400, dur: 1000, dist: 20 }) }}>{names.join(" & ")}</div>
              {data.rsvp ? <div style={body(S(44, 40), { maxWidth: S(940, 780), ...fade(t, { start: 2100, dur: 1000 }) })}>{data.rsvp}</div> : null}
            </Words>
          </>
        );
      },
    });
    return scenes;
  },
};

/** The photo's frame: carved gold with a mirror border, crowned with a leaf. */
function TallFrame({ w, h, p }: { w: number; h: number; p: Paint }) {
  const c = (k: number, lift = 0) => cusp(w / 2, h + k, w + k * 2, h + k * 2 + lift);
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={c(58, 10)} fill="#000" opacity={0.28} transform="translate(12 22)" />
      <path d={c(56, 10)} fill={p.trim2} />
      <path d={c(50, 8)} fill={p.trim} />
      <path d={c(40, 6)} fill={p.shade} />
      <path d={c(28, 4)} fill="none" stroke="#FFFDF4" strokeWidth={15} strokeLinecap="round" strokeDasharray="0.1 27" />
      <path d={c(15, 2)} fill={p.trim} />
      <path d={c(5)} fill={p.trim2} />
    </svg>
  );
}

/** Roses at the frame's two lower corners, over the photo. */
function FrameRoses({ w, h, p }: { w: number; h: number; p: Paint }) {
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[-1, 1].map((k) =>
        [[-34, 26, 40, 2], [34, 40, 36, 0], [-6, -44, 34, 1], [88, 44, 28, 1], [44, -16, 28, 2], [-30, -96, 26, 0], [134, 50, 20, 0]].map(([x, y, r, col], i) => (
          <g key={k + "" + i} transform={"translate(" + (w / 2 - k * (w / 2 + 10)) + " " + (h + 20) + ") scale(" + k + " 1)"}>
            {i % 2 ? null : <path transform={"translate(" + x + " " + y + ") rotate(" + (i * 38 - 110) + ")"} d="M10 0Q40 -34 92 0Q40 32 10 0Z" fill={p.leaf} />}
            <Rose x={x} y={y} r={r} c={col} p={p} />
          </g>
        )),
      )}
    </svg>
  );
}

/** 16:9: puts the front wall back over guests who stand behind it. */
function SideShade({ id, pal }: { id: string; pal: string }) { return (<div style={{ position: "absolute", inset: 0, clipPath: "inset(0 975px 0 0)" }}><FrontWall id={id} pal={pal} /></div>); }
