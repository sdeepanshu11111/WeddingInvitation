import React from "react";
import type { Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker } from "@/components/blocks";
import { Stars } from "@/components/illustrated";
import { f1, nameSize, rnd } from "@/lib/draw";

/* Kayal Kalyanam, "a wedding on the backwaters" (2026-12-24): the illustrated Kerala wedding. One painted place for the
   whole invite: a wide calm kayal after rain, a nalukettu house with clay-tile roofs and a pillared veranda on the far
   bank, leaning coconut palms, paddy behind, a kettuvallam gliding past. It opens in the rain; the rain clears, the sun
   comes through and a nilavilakku is lit wick by wick. The couple come in a flower-decked canoe, seen from behind; the
   photo hangs in a kasavu cloth between two palms; the muhurtham is laid in flowers, ring by ring, as a pookalam; two
   caparisoned elephants stand at the ghat for the venue; the last scene is evening, with lamps all along the house and
   the steps, mirrored in the water.
   The Malayalam is copied from kerala-vivaham.tsx (every line is an editable field); nothing new was written.
   For cheap phones the painting is cut into a few flat layers that only move as a whole (a CSS transform each), so the
   house, the trees and their reflection are drawn once and not again for every frame. */

type Stop = [number, string, number?];
type Paint = {
  sky: string[]; eve: string[]; veil: string; sun: string; sunRim: string; hill: string[]; paddy: string[]; palm: string[]; trunk: string[];
  tile: string[]; wood: string[]; wall: string[]; stone: string[]; water: string[]; glow: string; near: string; tint: string; tintO: number; night: boolean;
};
const PAINT: Record<string, Paint> = {
  mazha: {
    sky: ["#0A4634", "#17694A", "#2F8757", "#A3CC83", "#F6EDB4"], eve: ["#04202E", "#0A3A4C", "#35697A", "#EC9A68", "#FFC683"], veil: "#3E6358", sun: "#FFF6CF", sunRim: "#FFE79A",
    hill: ["#8FC08B", "#5E9F72"], paddy: ["#B9D65E", "#93C24B", "#6DA83F"], palm: ["#0F5236", "#2C7F3F", "#7DB948"], trunk: ["#A98F6B", "#6B5640"],
    tile: ["#D9764A", "#BC5533", "#9A3F28", "#6B2A1E"], wood: ["#A8683A", "#7A4526", "#4A2716"], wall: ["#FFF3D6", "#D9BF94"], stone: ["#D59A73", "#B0714F", "#7C4A37"],
    water: ["#7DB790", "#1F6A55", "#0B3A32"], glow: "#FFC766", near: "#2C7F3F", tint: "#0A2036", tintO: 0.6, night: false,
  },
  asthamayam: {
    sky: ["#7A1F3C", "#AE3545", "#D65A4A", "#FAA96A", "#FFE3A0"], eve: ["#2C0D30", "#5E1E45", "#A8434F", "#EE8B57", "#FFC878"], veil: "#7E4A56", sun: "#FFF3C4", sunRim: "#FFD07A",
    hill: ["#E08A6A", "#B75F5C"], paddy: ["#E0B35A", "#C08F4A", "#8F6C40"], palm: ["#4A1B33", "#7A3A3C", "#C9824A"], trunk: ["#9C6650", "#56303A"],
    tile: ["#E27B4E", "#C2523C", "#973A36", "#5E2230"], wood: ["#A65C3A", "#6E3428", "#3F1B20"], wall: ["#FFE9C4", "#DDA878"], stone: ["#DB9470", "#A95E50", "#6B3340"],
    water: ["#F0936A", "#8E3A4C", "#431632"], glow: "#FFCB6B", near: "#541A35", tint: "#34102F", tintO: 0.6, night: false,
  },
  nilavu: {
    sky: ["#061633", "#0D2A54", "#1D4D7A", "#4C86A0", "#B9D4C2"], eve: ["#040F28", "#0A2147", "#173F69", "#3B7291", "#9CC0B4"], veil: "#22384F", sun: "#FFFBE8", sunRim: "#D9EAE6",
    hill: ["#3E7488", "#275872"], paddy: ["#3F7E72", "#2F6A66", "#235658"], palm: ["#0A2B3F", "#164A55", "#3D8078"], trunk: ["#5F7280", "#2B3F52"],
    tile: ["#A3604F", "#7E4240", "#5C2F38", "#371E2E"], wood: ["#7E5240", "#54342F", "#2E1D24"], wall: ["#F2E3C2", "#A99A92"], stone: ["#8E7A7A", "#64565F", "#3D3645"],
    water: ["#3D748C", "#12365B", "#061A36"], glow: "#FFC861", near: "#1B5662", tint: "#050F2A", tintO: 0.45, night: true,
  },
  kasavu: {
    sky: ["#FFF9EA", "#FDF1D8", "#F9E7C2", "#F6E3B6", "#FFF8E2"], eve: ["#FDE6C4", "#FBD6A8", "#F5BC8C", "#EDA483", "#FBD0A0"], veil: "#DAD8C6", sun: "#FFFFFF", sunRim: "#FFE9AE",
    hill: ["#D5DDB4", "#B5CB9B"], paddy: ["#D5DE8E", "#B9CF78", "#98B965"], palm: ["#4F8258", "#7BA765", "#B5CC7C"], trunk: ["#C6AE88", "#94795A"],
    tile: ["#E9986F", "#D27B56", "#B56145", "#8C4836"], wood: ["#BC8250", "#935C37", "#633B25"], wall: ["#FFFBEE", "#E9D5AE"], stone: ["#E8BE97", "#CB9470", "#9C6A51"],
    water: ["#D9E3C4", "#9DC2AE", "#6D9E93"], glow: "#FFB84D", near: "#7BA765", tint: "#4A2440", tintO: 0.66, night: false,
  },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.mazha;
const ZARI: Stop[] = [[0, "#B07A1E"], [0.35, "#FFE39A"], [0.6, "#E0A93C"], [1, "#A9731B"]];
const JASMINE = ["#FFFEF6", "#EFE8D2"];

const box = (x: number, y: number, w: number, h: number) => "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z";
const disc = (x: number, y: number, r: number) => "M" + f1(x - r) + " " + f1(y) + "a" + f1(r) + " " + f1(r) + " 0 1 1 " + f1(2 * r) + " 0a" + f1(r) + " " + f1(r) + " 0 1 1 " + f1(-2 * r) + " 0Z";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const trap = (y0: number, a0: number, y1: number, a1: number) => "M" + -a0 + " " + y0 + "H" + a0 + "L" + a1 + " " + y1 + "H" + -a1 + "Z";
/** Several flat shapes in a row: [fill, path, opacity]. */
const Ink = ({ of }: { of: [string, string, number?][] }) => <>{of.map(([c, d, o], i) => <path key={i} d={d} fill={c} fillOpacity={o} />)}</>;
function Grad({ stops, down, round, ...a }: { stops: Stop[]; down?: boolean; round?: boolean } & React.SVGProps<any>) {
  const s = stops.map(([o, c, q], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={q} />);
  return round ? <radialGradient {...a}>{s}</radialGradient> : <linearGradient x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"} {...a}>{s}</linearGradient>;
}
const flame = (x: number, y: number, h: number) => "M" + f1(x) + " " + f1(y - h) + "C" + f1(x + h * 0.32) + " " + f1(y - h * 0.48) + " " + f1(x + h * 0.27) + " " + f1(y - h * 0.1) + " " + f1(x) + " " + f1(y) + "C" + f1(x - h * 0.27) + " " + f1(y - h * 0.1) + " " + f1(x - h * 0.32) + " " + f1(y - h * 0.48) + " " + f1(x) + " " + f1(y - h) + "Z";
/** A string of flowers hanging between two points, `sag` deep. */
const swag = (x0: number, y0: number, x1: number, y1: number, sag: number, r: number, pick: (i: number) => string) => {
  const n = Math.max(2, Math.round((Math.hypot(x1 - x0, y1 - y0) + sag * 0.9) / (r * 1.5)));
  return range(n + 1).map((i) => { const q = i / n; return <circle key={i} cx={f1(mix(q, x0, x1))} cy={f1(mix(q, y0, y1) + sag * 4 * q * (1 - q))} r={r} fill={pick(i)} />; });
};
const MARIGOLD = (i: number) => (i % 3 ? "#F59A1F" : "#FFC93A");
const WHITE = (i: number) => JASMINE[i % 2];

/* ---------- Time: the lengths of the scenes, and where things stand ---------- */
const LEN = { title: 6400, names: 7000, photo: 5200, families: 4800, date: 6400, venue: 5600, close: 6800 };
/** cx, foot: where the house stands; wl: the waterline; k: the house's size. */
const place = (W: number, H: number, v: boolean) => (v ? { cx: W / 2, wl: H - 540, k: 1 } : { cx: 1395, wl: 838, k: 1 });
const FOOT = 66; // the house stands this far above the water

/** A layer that only ever moves as a whole, so a phone keeps its drawing. */
function Lay({ children, style, still }: { children: React.ReactNode; style?: React.CSSProperties; still?: boolean }) {
  return <div style={{ position: "absolute", inset: 0, willChange: still ? undefined : "transform, opacity", ...style }}>{children}</div>;
}
const Svg = ({ W, H, children }: { W: number; H: number; children: React.ReactNode }) => <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;

/* ---------- The nalukettu: centre of its foot at 0,0; 904 wide, 500 tall ---------- */

/** Clay tiles between two edges (half-widths a0 above, a1 below): each row is one dashed line. */
function Tiles({ y0, a0, y1, a1, rows, p, cx = 0 }: { y0: number; a0: number; y1: number; a1: number; rows: number; p: Paint; cx?: number }) {
  const h = (y1 - y0) / rows;
  return (
    <g transform={cx ? "translate(" + cx + " 0)" : undefined}>
      <path d={trap(y0, a0, y1, a1)} fill={p.tile[3]} />
      {range(rows).map((i) => {
        const q = (i + 0.5) / rows, y = y0 + (i + 0.5) * h, a = mix(q, a0, a1);
        return <path key={i} d={"M" + f1(-a) + " " + f1(y) + "H" + f1(a)} stroke={p.tile[(i * 7) % 5 === 1 ? 0 : 1]} strokeWidth={h - 2.2} strokeDasharray="12.4 1.8" strokeDashoffset={(i % 2) * 7} />;
      })}
      {range(rows).map((i) => { const a = mix((i + 0.2) / rows, a0, a1), y = y0 + (i + 0.2) * h; return <path key={i} d={"M" + f1(-a) + " " + f1(y) + "H" + f1(a * 0.3)} stroke={p.tile[0]} strokeWidth={2.4} strokeDasharray="12.4 1.8" strokeDashoffset={(i % 2) * 7} opacity={0.9} />; })}
      <path d={trap(y0, a0, y1, a1)} fill="url(#kk-slope)" />
    </g>
  );
}
/** The carved gable (mukhappu): apex at x 0, y; half-width a, height h. */
function Gable({ y, a, h, p }: { y: number; a: number; h: number; p: Paint }) {
  const at = (q: number) => a * q * 0.84;
  return (
    <g>
      <path d={"M0 " + (y + 8) + "L" + a + " " + (y + h) + "H" + -a + "Z"} fill={p.wood[2]} />
      <path d={range(Math.round(a / 8)).map((i) => { const x = (i + 0.5) * 8 + 4; const top = y + 26 + (x / a) * h; return top < y + h - 8 ? "M" + f1(x) + " " + f1(top) + "V" + f1(y + h - 8) + "M" + f1(-x) + " " + f1(top) + "V" + f1(y + h - 8) : ""; }).join("")} stroke={p.wood[0]} strokeWidth={3.4} />
      <path d={disc(0, y + h * 0.66, a * 0.2)} fill={p.wood[1]} stroke="#E2B24E" strokeWidth={3} />
      <path d={range(8).map((i) => { const q = (i / 8) * Math.PI * 2, r = a * 0.1; return disc(Math.cos(q) * r, y + h * 0.66 + Math.sin(q) * r, a * 0.042); }).join("")} fill="#E2B24E" />
      <path d={"M" + -at(1) + " " + f1(y + h * 0.95) + "H" + at(1)} stroke={p.wood[0]} strokeWidth={8} />
      {/* tiled verges, the left one in the light */}
      <path d={"M0 " + (y - 6) + "L" + (a + 24) + " " + (y + h + 12) + "L" + (a + 2) + " " + (y + h + 14) + "L0 " + (y + 24) + "Z"} fill={p.tile[2]} />
      <path d={"M0 " + (y - 6) + "L" + -(a + 24) + " " + (y + h + 12) + "L" + -(a + 2) + " " + (y + h + 14) + "L0 " + (y + 24) + "Z"} fill={p.tile[0]} />
      <path d={"M" + -(a + 24) + " " + (y + h + 12) + "L0 " + (y - 6) + "L" + (a + 24) + " " + (y + h + 12)} fill="none" stroke={p.tile[3]} strokeWidth={3} strokeOpacity={0.6} />
      <path d={"M-5 " + (y + 2) + "Q-9 " + (y - 16) + " 0 " + (y - 34) + "Q9 " + (y - 16) + " 5 " + (y + 2) + "Z"} fill={p.wood[1]} />
    </g>
  );
}
const PILLARS = [-384, -290, -196, 196, 290, 384];
const DOOR = box(-34, -152, 68, 106);
const PANES = [-337, -243, 243, 337].map((x) => box(x - 21, -134, 42, 56)).join("") + [-232, -146, 146, 232].map((x) => box(x - 19, -308, 38, 36)).join("");
const House = React.memo(function House({ p }: { p: Paint }) {
  const [w0, w1, w2] = p.wood;
  return (
    <g>
      {/* upper storey, slatted, and the great roof */}
      <Ink of={[[w1, box(-292, -322, 584, 66)], [w2, box(-292, -322, 584, 14), 0.6]]} />
      <path d={range(48).map((i) => "M" + (-286 + i * 12.2).toFixed(1) + " -308V-262").join("")} stroke={w0} strokeWidth={4.5} />
      <Ink of={[[w2, PANES]]} />
      <Tiles y0={-452} a0={194} y1={-306} a1={372} rows={13} p={p} />
      <path d={"M-200 -452H200L210 -466Q206 -474 198 -462H-198Q-206 -474 -210 -466Z"} fill={p.tile[2]} />
      <path d={"M-372 -306H372L366 -296H-366Z"} fill={w2} />
      <path d={range(60).map((i) => disc(-363 + i * 12.3, -297, 4)).join("")} fill={w0} />
      <Gable y={-486} a={92} h={112} p={p} />
      {/* veranda: lime-washed wall in the shade of the eave, windows, the door */}
      <Ink of={[[p.wall[1], box(-388, -176, 776, 132)], [p.wall[0], box(-388, -150, 776, 106), 0.75], [w2, box(-388, -176, 776, 24), 0.5]]} />
      <Ink of={[[w0, [-337, -243, 243, 337].map((x) => box(x - 27, -140, 54, 68)).join("") + box(-44, -162, 88, 118)], [w2, PANES + DOOR]]} />
      <Tiles y0={-264} a0={318} y1={-156} a1={452} rows={10} p={p} />
      <path d="M-452 -156H452L445 -144H-445Z" fill={w2} />
      <path d={range(73).map((i) => disc(-440 + i * 12.2, -145, 4.4)).join("")} fill={w0} />
      {/* turned pillars on stone feet, the seat between them */}
      <Ink of={[[p.stone[2], box(-400, -46, 800, 46)], [p.stone[1], box(-404, -50, 808, 10)], [p.stone[0], box(-404, -52, 808, 4)]]} />
      <path d={range(3).map((r) => range(23 + (r % 2)).map((i) => box(-396 + i * 34.6 - (r % 2) * 17 + 1, -39 + r * 13, 32, 11)).join("")).join("")} fill={p.stone[1]} fillOpacity={0.75} />
      <Ink of={[
        [w1, box(-384, -76, 188, 9) + box(196, -76, 188, 9)], [w2, range(14).map((i) => box(-378 + i * 13.4, -67, 5, 17) + box(202 + i * 13.4, -67, 5, 17)).join("")],
        ...PILLARS.flatMap((x): [string, string][] => [[w1, box(x - 9, -146, 18, 96)], [w0, box(x - 9, -146, 7, 96)], [w1, box(x - 15, -146, 30, 8) + box(x - 13, -112, 26, 6) + box(x - 13, -88, 26, 6)], [p.stone[0], box(x - 14, -58, 28, 8)]]),
      ]} />
      {/* the porch */}
      <Gable y={-330} a={128} h={150} p={p} />
      <Ink of={[[w2, box(-138, -176, 276, 12)], [w0, box(-138, -178, 276, 5)], ...[-104, 104].flatMap((x): [string, string][] => [[w1, box(x - 13, -166, 26, 118)], [w0, box(x - 13, -166, 10, 118)], [w1, box(x - 20, -166, 40, 10) + box(x - 18, -126, 36, 7) + box(x - 18, -84, 36, 7)], [p.stone[0], box(x - 20, -60, 40, 12)]])]} />
      {swag(-90, -160, 0, -160, 24, 5.4, MARIGOLD)}{swag(0, -160, 90, -160, 24, 5.4, MARIGOLD)}
      {/* the kadavu: steps down to the water */}
      {range(6).map((i) => { const a = 92 + i * 17, y = -46 + i * 19; return <Ink key={i} of={[[p.stone[1], box(-a, y, a * 2, 20)], [p.stone[0], box(-a, y, a * 2, 5)], [p.stone[2], box(-a, y + 15, a * 2, 5), 0.8]]} />; })}
      <Ink of={[-1, 1].map((s): [string, string] => [p.stone[1], "M" + s * 92 + " -56H" + s * 112 + "L" + s * 206 + " 66H" + s * 178 + "Z"])} />
      <Ink of={[-1, 1].map((s): [string, string] => [p.stone[0], "M" + s * 92 + " -56H" + s * 112 + "L" + s * 116 + " -50H" + s * 96 + "Z"])} />
    </g>
  );
});

/* ---------- Coconut palms ---------- */
/** One frond from 0,0 at `ang` (0 = right, 90 = up): the spine bends under its weight, the leaflets hang from it. */
function frond(ang: number, len: number) {
  const c = Math.cos((ang * Math.PI) / 180), n = Math.sin((ang * Math.PI) / 180);
  const mx = c * len * 0.66, my = -n * len * 0.74 - len * 0.2, ex = c * len * 1.1, ey = -n * len * 0.6 + len * (0.1 + 0.44 * Math.abs(c));
  const spine = "M0 0Q" + f1(mx) + " " + f1(my) + " " + f1(ex) + " " + f1(ey);
  let leaf = "";
  for (let i = 3; i <= 24; i++) {
    const q = i / 24, m = 1 - q, x = 2 * m * q * mx + q * q * ex, y = 2 * m * q * my + q * q * ey;
    const tx = 2 * m * mx + 2 * q * (ex - mx), ty = 2 * m * my + 2 * q * (ey - my), l = Math.hypot(tx, ty) || 1, L = len * (0.1 + 0.24 * Math.sin(Math.PI * Math.min(1, q * 0.92)));
    for (const s of [-1, 1]) {
      const ax = (tx / l) * 0.62 - (ty / l) * s * 0.62, ay = (ty / l) * 0.62 + (tx / l) * s * 0.62;
      leaf += "M" + f1(x) + " " + f1(y) + "q" + f1(ax * L * 0.6) + " " + f1(ay * L * 0.5) + " " + f1(ax * L * 0.95) + " " + f1(ay * L * 0.8 + L * 0.42);
    }
  }
  return { spine, leaf };
}
const Crown = React.memo(function Crown({ p, seed, len = 150 }: { p: Paint; seed: number; len?: number }) {
  const fan = (angs: number[], k: number) => angs.map((a, i) => frond(a + (rnd(i, seed, k) - 0.5) * 14, len * (0.88 + rnd(i, seed + k, 3) * 0.24)));
  const row = (f: { spine: string; leaf: string }[], c: string, s: string, w: number) => <g><path d={f.map((x) => x.leaf).join("")} stroke={c} strokeWidth={w} /><path d={f.map((x) => x.spine).join("")} stroke={s} strokeWidth={w * 0.9} /></g>;
  return (
    <g fill="none" strokeLinecap="round">
      {row(fan([-22, 14, 44, 74, 104, 138, 168, 202], 1), p.palm[0], p.palm[0], 4)}
      {row(fan([-6, 30, 88, 120, 154, 186], 5), p.palm[1], p.palm[2], 3.4)}
      <path d={disc(-15, 11, 9) + disc(16, 12, 9) + disc(-5, 21, 10) + disc(9, 25, 9)} fill={p.trunk[1]} /><path d={disc(1, 8, 11) + disc(-6, 19, 7)} fill={p.palm[2]} fillOpacity={0.75} />
    </g>
  );
});
type PalmAt = { x: number; h: number; lean: number; s: number };
const palmsAt = (W: number, v: boolean): PalmAt[] => (v ? [{ x: 172, h: 318, lean: -44, s: 0.8 }, { x: 26, h: 392, lean: 26, s: 1 }, { x: 948, h: 330, lean: 34, s: 0.8 }, { x: 1066, h: 404, lean: -34, s: 1 }] : [{ x: 1012, h: 316, lean: 46, s: 0.78 }, { x: 1828, h: 420, lean: -30, s: 1 }, { x: 1900, h: 320, lean: 30, s: 0.85 }]);
const Trunk = ({ x, y, h, lean, s, p }: PalmAt & { y: number; p: Paint }) => {
  const b = (o: number, w: number) => "M" + f1(x + o * s) + " " + y + "Q" + f1(x + lean * 0.1 + o * s * 0.6) + " " + f1(y - h * 0.55) + " " + f1(x + lean + o * s * 0.5) + " " + f1(y - h) + "h" + f1(w * s * 0.5) + "Q" + f1(x + lean * 0.1 + (o + w) * s * 0.6) + " " + f1(y - h * 0.55) + " " + f1(x + (o + w) * s) + " " + y + "Z";
  return <g><path d={b(-11, 22)} fill={p.trunk[1]} /><path d={b(-11, 9)} fill={p.trunk[0]} /></g>;
};

/* ---------- The land, the water ---------- */
/** Everything on the far bank that never moves. `flip` = the copy that lies in the water (no far hills). */
const Land = React.memo(function Land({ W, H, v, p, flip }: { W: number; H: number; v: boolean; p: Paint; flip?: boolean }) {
  const { cx, wl, k } = place(W, H, v), hz = wl - 128, n = v ? 15 : 26;
  const ridge = (y: number, a: number, s: number) => "M-60 " + wl + "V" + y + range(9).map((i) => "Q" + f1((i + 0.5) * (W / 8) - 60) + " " + f1(y - a * (0.5 + rnd(i, s, 4))) + " " + f1((i + 1) * (W / 8) - 60) + " " + f1(y - a * 0.2 * rnd(i, s, 6))).join("") + "L" + (W + 90) + " " + wl + "Z";
  return (
    <Svg W={W} H={H}>
      <defs>
        <Grad id="kk-slope" stops={[[0, "#FFF2CF", 0.3], [0.45, "#FFF2CF", 0], [1, p.tile[3], 0.55]]} />
        <Grad id="kk-mist" down stops={[[0, p.sky[4], 0], [1, p.sky[4], 0.75]]} />
        <Grad id="kk-paddy" down stops={p.paddy.map((c, i): Stop => [i / 2, c])} />
      </defs>
      <path d={ridge(hz - 40, 84, 1)} fill={p.hill[0]} opacity={0.6} />
      <path d={ridge(hz - 10, 62, 2)} fill={p.hill[1]} opacity={0.6} />
      <rect x={-60} y={hz - 120} width={W + 120} height={124} fill="url(#kk-mist)" />
      {/* a far row of palms at the edge of the fields */}
      <g stroke={p.hill[1]} strokeLinecap="round" fill="none">
        {range(n).map((i) => { const x = ((i + 0.2 + rnd(i, 3, 2) * 0.6) / n) * W, h = 44 + rnd(i, 4, 2) * 34, l = (rnd(i, 5, 2) - 0.5) * 22; return <path key={i} strokeWidth={4} d={"M" + f1(x) + " " + hz + "Q" + f1(x) + " " + f1(hz - h * 0.6) + " " + f1(x + l) + " " + f1(hz - h) + [-1, -0.7, -0.3, 0.3, 0.7, 1].map((q) => "m0 0q" + f1(q * 16) + " " + f1(-13 + Math.abs(q) * 6) + " " + f1(q * 27) + " " + f1(5 + Math.abs(q) * 6) + "m" + f1(-q * 27) + " " + f1(-5 - Math.abs(q) * 6)).join("")} />; })}
      </g>
      {/* paddy, in the rows it was planted in */}
      <rect x={-60} y={hz} width={W + 120} height={96} fill="url(#kk-paddy)" />
      <path d={range(6).map((i) => "M-60 " + f1(hz + 6 + i * i * 2.6) + "H" + (W + 60)).join("")} stroke={p.paddy[2]} strokeOpacity={0.55} strokeWidth={3} strokeDasharray="7 5" />
      <path d={range(24).map((i) => { const x = W / 2 + (i - 11.5) * (W / 13); return "M" + f1(mix(0.55, cx, x)) + " " + hz + "L" + f1(x) + " " + (hz + 96); }).join("")} stroke={p.paddy[0]} strokeOpacity={0.5} strokeWidth={2.5} />
      {/* the bank and its laterite edge */}
      <path d={"M-60 " + (wl - 66) + "Q" + f1(cx - 380) + " " + (wl - 88) + " " + cx + " " + (wl - 74) + "T" + (W + 60) + " " + (wl - 70) + "V" + wl + "H-60Z"} fill={p.palm[1]} />
      <path d={range(Math.round(W / 26)).map((i) => { const x = i * 26 + rnd(i, 8, 2) * 16, h = 10 + rnd(i, 9, 2) * 16; return "M" + f1(x) + " " + (wl - 22) + "l-5 " + f1(-h) + "l7 " + f1(h * 0.6) + "l4 " + f1(-h * 0.9) + "l5 " + f1(h * 1.3) + "Z"; }).join("")} fill={p.palm[2]} fillOpacity={0.75} />
      <Ink of={[[p.stone[2], box(-60, wl - 24, W + 120, 24)], [p.stone[1], range(Math.round(W / 40) + 3).map((i) => box(-60 + i * 40, wl - 22, 37, 9) + box(-80 + i * 40, wl - 11, 37, 9)).join("")], [p.stone[0], box(-60, wl - 26, W + 120, 4)]]} />
      {palmsAt(W, v).map((q, i) => <g key={i}><Trunk {...q} y={wl - 40} p={p} />{flip ? <g transform={"translate(" + (q.x + q.lean) + " " + (wl - 40 - q.h) + ") scale(" + q.s + ")"}><Crown p={p} seed={i + 1} /></g> : null}</g>)}
      <g transform={"translate(" + cx + " " + (wl - FOOT * k) + ") scale(" + k + ")"}><House p={p} /></g>
      <Egret x={v ? 84 : 470} y={wl - 24} s={0.56} f={1} /><Egret x={v ? 42 : 392} y={wl - 24} s={0.5} f={-1} />
    </Svg>
  );
});

/** Lamps in the windows and the door. */
const Glow = React.memo(function Glow({ W, H, v, p }: { W: number; H: number; v: boolean; p: Paint }) {
  const { cx, wl, k } = place(W, H, v);
  return (
    <Svg W={W} H={H}>
      <defs><Grad id="kk-warm" round stops={[[0, p.glow, 0.6], [1, p.glow, 0]]} /></defs>
      <g transform={"translate(" + cx + " " + (wl - FOOT * k) + ") scale(" + k + ")"}>
        <ellipse cy={-92} rx={440} ry={92} fill="url(#kk-warm)" />
        <path d={PANES + DOOR} fill={p.glow} />
        <path d={[-337, -243, 243, 337].map((x) => box(x - 2, -134, 4, 56) + box(x - 21, -108, 42, 4)).join("") + [-232, -146, 146, 232].map((x) => box(x - 2, -308, 4, 36)).join("")} fill={p.wood[1]} />
        <path d={box(-22, -146, 44, 100)} fill="#FFF1C2" fillOpacity={0.7} />
      </g>
    </Svg>
  );
});

/** Where the evening's lamps stand on the house (house coordinates), in the order they are lit: from the door outwards. */
const line = (x0: number, y0: number, x1: number, y1: number, n: number) => range(n).map((i): [number, number] => [mix(i / (n - 1), x0, x1), mix(i / (n - 1), y0, y1)]);
const LAMPS: [number, number][] = [
  ...range(6).flatMap((i) => { const a = 80 + i * 17, y = -48 + i * 19; return [...line(-a, y, -a + 62, y, 4), ...line(a - 62, y, a, y, 4)]; }),
  ...line(-392, -54, -120, -54, 15), ...line(120, -54, 392, -54, 15), ...line(-440, -150, -160, -150, 17), ...line(160, -150, 440, -150, 17),
  ...line(-148, -170, 0, -338, 11), ...line(148, -170, 14, -322, 10), ...line(-366, -304, 366, -304, 39), ...line(-190, -460, 190, -460, 19),
  ...line(-112, -366, 0, -492, 8), ...line(112, -366, 14, -476, 7), ...line(-540, 40, -214, 40, 16), ...line(214, 40, 540, 40, 16),
];
const LAMP_GROUPS = range(9).map((g) => LAMPS.filter(([x, y]) => Math.min(8, Math.floor((Math.hypot(x, (y + 40) * 1.1) / 560) * 9)) === g));
const LampRow = React.memo(function LampRow({ g, glow }: { g: number; glow: string }) {
  const at = (r: number, up = 0) => LAMP_GROUPS[g].map(([x, y]) => disc(x, y - 7 - up, r)).join("");
  return <g><path d={at(17)} fill={glow} fillOpacity={0.16} /><path d={at(9.5)} fill={glow} fillOpacity={0.36} /><path d={LAMP_GROUPS[g].map(([x, y]) => flame(x, y - 1, 15)).join("")} fill="#FFE7A0" /><path d={at(2.4, -3)} fill="#fff" /></g>;
});

/** The lamps set afloat at the end: across the water, and how near. */
const AFLOAT = [[0.5, 0.16], [0.3, 0.3], [0.68, 0.28], [0.44, 0.46], [0.84, 0.42], [0.17, 0.5], [0.6, 0.62], [0.33, 0.72], [0.9, 0.7], [0.5, 0.92], [0.76, 0.88], [0.22, 0.96]];
/** A kettuvallam, the thatched houseboat: 430 long, its waterline at y = 0. */
const Houseboat = React.memo(function Houseboat({ p }: { p: Paint }) {
  const hump = (x: number, w: number, h: number) => "M" + x + " -30V" + -(h * 0.62) + "Q" + (x + 4) + " " + -h + " " + (x + w * 0.24) + " " + -h + "H" + (x + w * 0.76) + "Q" + (x + w - 4) + " " + -h + " " + (x + w) + " " + -(h * 0.62) + "V-30Z";
  const all = hump(70, 96, 92) + hump(160, 130, 112) + hump(284, 78, 88);
  return (
    <g>
      <path d={all} fill="#C89A55" />
      <path d={range(11).map((i) => "M72 " + -(38 + i * 7) + "H362").join("")} stroke="#8F6430" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="9 3" clipPath="url(#kk-boat)" />
      <defs><clipPath id="kk-boat"><path d={all} /></clipPath></defs>
      <path d="M70 -92H362V-78H70Z M160 -112H290V-96H160Z" fill="#F0CD85" fillOpacity={0.55} clipPath="url(#kk-boat)" />
      <Ink of={[["#4A2A18", box(92, -62, 40, 26) + box(182, -68, 34, 32) + box(232, -68, 34, 32) + box(304, -60, 36, 24)], [p.glow, box(96, -58, 32, 20) + box(186, -64, 26, 26) + box(236, -64, 26, 26) + box(308, -56, 28, 18), 0.8]]} />
      {/* the boatman with his pole */}
      <path d="M33 -106L18 6" stroke="#6B4A2A" strokeWidth={4} />
      <Ink of={[["#FBF3DE", "M36 -58H56L60 -26H34Z"], ["#8A5233", "M38 -86Q47 -92 56 -86L56 -56H37Z M40 -84L27 -72L30 -67L44 -72Z" + disc(47, -97, 8)], ["#231214", "M38 -98Q39 -108 48 -107Q56 -106 55 -97Q48 -102 38 -98Z"]]} />
      <path d="M-18 -50C-8 -34 10 -28 40 -27H372C398 -28 420 -38 432 -62C436 -30 414 2 380 4H52C16 2 -10 -16 -18 -50Z" fill="#3B2015" />
      <path d="M-16 -46C-4 -28 14 -22 40 -21H374C398 -22 418 -34 430 -56" fill="none" stroke="#D9A24A" strokeWidth={3} />
    </g>
  );
});

/** A water lily with its pads. */
const Lily = React.memo(function Lily({ x, y, s, c }: { x: number; y: number; s: number; c: number }) {
  const [a, b] = [["#F27FA6", "#FFD3E0"], ["#FFFFFF", "#FFF3D8"], ["#C062B8", "#F2C4EC"]][c];
  const petal = (r: number, h: number, w: number) => "M0 0C" + f1(-w) + " " + f1(-h * 0.4) + " " + f1(-w * 0.7) + " " + f1(-h * 0.8) + " 0 " + -h + "C" + f1(w * 0.7) + " " + f1(-h * 0.8) + " " + f1(w) + " " + f1(-h * 0.4) + " 0 0Z|" + r;
  const set = (list: string[], fill: string) => list.map((q, i) => { const [d, r] = q.split("|"); return <path key={i} d={d} transform={"rotate(" + r + ")"} fill={fill} />; });
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
      <path d="M-104 14A62 15 0 1 1 -50 24L-66 12Z M20 24A74 17 0 1 0 60 8L44 20Z" fill="#1F6B45" />
      <path d="M-104 12A62 14 0 1 1 -50 20L-66 10Z M20 20A74 16 0 1 0 60 5L44 16Z" fill="#4C9A52" />
      <path d="M-66 10L-108 6M-66 10L-76 -2M44 16L96 24M44 16L80 34" stroke="#8CC566" strokeWidth={2} />
      {set([-78, 78, -56, 56].map((r) => petal(r, 50, 15)), a)}
      {set([-36, 36, -15, 15].map((r) => petal(r, 56, 14)), b)}
      <path d={petal(0, 48, 13).split("|")[0]} fill={a} fillOpacity={0.55} />
      <path d={disc(0, -8, 9)} fill="#FFC53D" />
    </g>
  );
});
const LILIES = (W: number, H: number, v: boolean): [number, number, number, number][] => (v ? [[112, H - 88, 1.15, 0], [962, H - 60, 1.2, 1], [986, H - 262, 0.62, 0], [92, H - 312, 0.5, 1], [700, H - 34, 0.8, 2]] : [[140, H - 60, 1.05, 0], [470, H - 104, 0.7, 1], [800, H - 44, 0.95, 2], [1800, H - 60, 1, 0], [960, H - 150, 0.5, 0]]);
/** A great egret, standing in the shallows. */
const Egret = ({ x, y, s, f }: { x: number; y: number; s: number; f: number }) => (
  <g transform={"translate(" + x + " " + y + ") scale(" + s * f + " " + s + ")"}>
    <path d="M-4 0V-46M10 0V-44" stroke="#3A3A35" strokeWidth={3} />
    <path d="M-40 -38C-24 -74 14 -84 26 -72C30 -58 10 -42 -40 -38Z" fill="#fff" /><path d="M-40 -38C-20 -60 4 -66 18 -60C8 -46 -14 -40 -40 -38Z" fill="#DCE8E0" />
    <path d="M18 -70C40 -84 10 -110 24 -132C28 -139 38 -138 40 -131" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
    <path d="M38 -137L66 -127L40 -126Z" fill="#F0A92B" />
  </g>
);
const Water = React.memo(function Water({ W, H, v }: { W: number; H: number; v: boolean }) {
  return (
    <Svg W={W} H={H}>
      {LILIES(W, H, v).map(([x, y, s, c], i) => <Lily key={i} x={x} y={y} s={s} c={c} />)}
    </Svg>
  );
});

const RAIN = 480; // the rain repeats after this many pixels, so one still drawing can fall for ever
const Rain = React.memo(function Rain({ W, H, n, seed }: { W: number; H: number; n: number; seed: number }) {
  const d = range(Math.ceil(H / RAIN) + 2).map((r) => range(n).map((i) => "M" + f1(rnd(i, 1, seed) * (W + 120)) + " " + f1((r - 1) * RAIN + rnd(i, 2, seed) * RAIN) + "l-8 " + f1(40 + rnd(i, 3, seed) * 46)).join("")).join("");
  return <Svg W={W} H={H}><path d={d} stroke="#fff" strokeOpacity={0.62} strokeWidth={seed > 1 ? 2.2 : 3.4} strokeLinecap="round" /></Svg>;
});
/** Long fronds of a near palm, in the top corners (16:9: only on the right, the words are on the left). */
const Eaves = React.memo(function Eaves({ W, v, p, dusk }: { W: number; v: boolean; p: Paint; dusk?: boolean }) {
  const f = [frond(-8, 300), frond(-38, 262)], g = [frond(188, 290), frond(218, 254)];
  return (
    <Svg W={W} H={400}>
      {[[f, -40], [g, W + 40]].slice(v ? 0 : 1).map(([l, x], i) => (
        <g key={i} transform={"translate(" + x + " -34)"} fill="none" strokeLinecap="round">
          <path d={(l as typeof f).map((q) => q.leaf).join("")} stroke={dusk ? p.palm[0] : p.near} strokeWidth={6} /><path d={(l as typeof f).map((q) => q.spine).join("")} stroke={p.palm[dusk ? 1 : 2]} strokeWidth={5} />
        </g>
      ))}
    </Svg>
  );
});

const Shafts = React.memo(function Shafts({ W, H, x, y, c }: { W: number; H: number; x: number; y: number; c: string }) {
  const ray = (a: number, w: number) => [a - w, a + w].map((q) => "L" + f1(x + Math.cos((q * Math.PI) / 180) * 900) + " " + f1(y - Math.sin((q * Math.PI) / 180) * 900)).join("");
  return <Svg W={W} H={H}><defs><Grad id="kk-ray" round gradientUnits="userSpaceOnUse" cx={x} cy={y} r={880} stops={[[0.09, c, 0], [0.12, c, 0.36], [0.45, c, 0.14], [1, c, 0]]} /></defs><path d={[[152, 5], [128, 4], [104, 6], [80, 3.5], [58, 6], [36, 4], [16, 5]].map(([a, w]) => "M" + x + " " + y + ray(a, w) + "Z").join("")} fill="url(#kk-ray)" /></Svg>;
});
/** A small clay lamp set afloat, with its light on the water. */
const Afloat = React.memo(function Afloat() {
  return <g><ellipse cy={4} rx={110} ry={42} fill="url(#kk-float)" /><ellipse cy={40} rx={13} ry={42} fill="url(#kk-float)" /><path d="M-26 -8C-22 12 22 12 26 -8L32 -13Q0 -3 -26 -8Z" fill="#8A3F22" /><ellipse cx={1} cy={-9} rx={26} ry={5} fill="#D98A4C" /><path d={flame(4, -8, 36)} fill="#FF9E2C" /><path d={flame(4, -9, 23)} fill="#FFF6CB" /></g>;
});

function Place({ T, total, theme, W, H, vertical: v }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const p = paintOf(theme), { cx, wl, k } = place(W, H, v);
  const go = clamp(T / Math.max(1, total)), zoom = "scale(" + (1 + go * 0.05).toFixed(4) + ")", from = cx + "px " + wl + "px";
  const rain = 1 - tw(T, 2600, 2600, E.inOutCubic), sun = tw(T, 2400, 3400, E.inOutCubic);
  const night = total - LEN.close, eve = tw(T, night, 2600, E.inOutCubic);
  const S = v ? { x: 204, y: wl - 468, r: 78 } : { x: 1010, y: wl - 470, r: 78 };
  const css = (c: string[]) => "linear-gradient(180deg," + c.map((x, i) => x + " " + (v ? [0, 30, 58, 84, 100] : [0, 38, 74, 89, 100])[i] + "%").join(",") + ")";
  const lamp = (g: number) => (p.night && g < 3 ? 1 : tw(T, night + 700 + g * 330, 700)) * (0.9 + 0.1 * Math.sin(T * 0.006 + g * 1.9));
  const lamps = T > night || p.night ? <g transform={"translate(" + cx + " " + (wl - FOOT * k) + ") scale(" + k + ")"}>{range(9).map((g) => { const o = lamp(g); return o > 0.01 ? <g key={g} opacity={f1(o * 100) === "0.0" ? 0 : o.toFixed(3)}><LampRow g={g} glow={p.glow} /></g> : null; })}</g> : null;
  const boat = { x: mix(go, v ? -330 : -200, v ? 960 : 1560), y: wl + (v ? 84 : 58), s: v ? 0.92 : 0.84 };
  return (
    <>
      <Lay still style={{ background: css(p.sky), height: wl + 4, bottom: "auto" }}>{null}</Lay>
      <Lay style={{ background: css(p.eve), height: wl + 4, bottom: "auto", opacity: eve }}>{null}</Lay>
      {p.night ? <Lay still><Svg W={W} H={H}><Stars W={W} H={H * 0.9} n={90} /></Svg></Lay> : null}
      {/* the sun behind the palms (the moon in the night palette), and the light it throws */}
      <Lay style={{ opacity: sun * (1 - eve * 0.55), transform: "translateY(" + f1((1 - sun) * 60 + eve * 70) + "px)" }}>
        <div style={{ position: "absolute", left: S.x - 480, top: S.y - 480, width: 960, height: 960, background: "radial-gradient(circle," + p.sunRim + "CC 0%," + p.sunRim + "55 24%," + p.sunRim + "00 68%)" }} />
        <div style={{ position: "absolute", left: S.x - S.r, top: S.y - S.r, width: S.r * 2, height: S.r * 2, borderRadius: "50%", background: "radial-gradient(circle at 42% 38%," + p.sun + "," + p.sunRim + ")" }} />
      </Lay>
      {/* shafts of light as the rain clears; they soften again */}
      <Lay style={{ opacity: sun * (1 - eve) * (1 - 0.6 * tw(T, 5600, 4000)) }}><Shafts W={W} H={H} x={S.x} y={S.y} c={p.sunRim} /></Lay>
      <Lay style={{ transformOrigin: from, transform: zoom }}>
        <Land W={W} H={H} v={v} p={p} />
        {palmsAt(W, v).map((q, i) => (
          <div key={i} style={{ position: "absolute", left: q.x + q.lean, top: wl - 40 - q.h, width: 0, height: 0, willChange: "transform", transform: "rotate(" + (Math.sin(T / 1800 + i * 1.7) * (1.6 + rain * 1.6)).toFixed(3) + "deg)" }}>
            <svg width={1} height={1} style={{ position: "absolute", overflow: "visible", left: 0, top: 0 }}><g transform={"scale(" + q.s + ")"}><Crown p={p} seed={i + 1} /></g></svg>
          </div>
        ))}
      </Lay>
      {/* the kayal: everything on the bank again, upside down and fading */}
      <Lay still style={{ top: wl, overflow: "hidden", background: "linear-gradient(180deg," + p.water.join(",") + ")" }}>
        <Lay style={{ top: -wl, height: H, opacity: 0.55 - eve * 0.1, transformOrigin: from, transform: zoom + " scaleY(-0.82)" }}><Land W={W} H={H} v={v} p={p} flip /></Lay>
        <Lay still style={{ left: S.x - 150, width: 300, background: "linear-gradient(90deg," + p.sunRim + "00," + p.sunRim + "," + p.sunRim + "00)", opacity: sun * (1 - eve) * 0.6 }}>{null}</Lay>
        <Lay still style={{ background: "linear-gradient(180deg," + p.water[0] + "22," + p.water[1] + "AA 48%," + p.water[2] + ")" }}>{null}</Lay>
      </Lay>
      <Lay style={{ transform: "translate(" + f1(boat.x) + "px," + f1(boat.y + Math.sin(T / 1300) * 2) + "px)" }}>
        <Svg W={W} H={H}>
          <g transform={"scale(" + boat.s + " " + -boat.s * 0.7 + ")"} opacity={0.28}><Houseboat p={p} /></g>
          <g transform={"scale(" + boat.s + ")"}><Houseboat p={p} /><path d="M-60 8H20M380 9H470M-110 20H-10" stroke={p.sun} strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" /></g>
        </Svg>
      </Lay>
      <Lay style={{ transform: "translateY(" + f1(Math.sin(T / 1500) * 3) + "px)" }}><Water W={W} H={H} v={v} /></Lay>
      {/* light on the ripples, rings of rain */}
      <Svg W={W} H={H}>
        {range(13).map((i) => { const q = i / 13, y = wl + 10 + Math.pow(q, 1.25) * (H - wl - 30), w = 70 + rnd(i, 2, 8) * 260 * (0.5 + q); return <rect key={i} x={f1(rnd(i, 1, 8) * W + Math.sin(T / 1200 + i * 1.3) * 28 - w / 2)} y={f1(y)} width={f1(w)} height={2.5 + q * 2.5} rx={2} fill={eve > 0.5 || p.night ? p.glow : p.sun} opacity={(0.2 + 0.16 * Math.sin(T / 850 + i * 1.9)).toFixed(3)} />; })}
        {rain > 0.02 ? range(16).map((i) => { const c = 900 + rnd(i, 5, 2) * 500, q = ((T + rnd(i, 6, 2) * 1400) % c) / c, n = Math.floor((T + rnd(i, 6, 2) * 1400) / c), y = wl + 24 + rnd(i + n * 17, 7, 2) * (H - wl - 60), z = 0.5 + (y - wl) / (H - wl); return <ellipse key={i} cx={f1(rnd(i + n * 17, 8, 2) * W)} cy={f1(y)} rx={f1(q * 74 * z)} ry={f1(q * 19 * z)} fill="none" stroke="#fff" strokeWidth={3} opacity={((1 - q) * 0.75 * rain).toFixed(3)} />; }) : null}
      </Svg>
      {/* evening */}
      <Lay style={{ opacity: eve * p.tintO, background: "linear-gradient(180deg," + p.tint + "00 " + f1(((wl - (v ? 640 : 350)) / H) * 100) + "%," + p.tint + "BB " + f1(((wl - (v ? 330 : 170)) / H) * 100) + "%," + p.tint + " " + f1(((wl + 60) / H) * 100) + "%)" }}>{null}</Lay>
      <Lay style={{ transformOrigin: from, transform: zoom, opacity: Math.max(p.night ? 0.9 : 0.25 + rain * 0.35, eve) }}><Glow W={W} H={H} v={v} p={p} /></Lay>
      {lamps ? <Lay style={{ transformOrigin: from, transform: zoom }}><Svg W={W} H={H}>{lamps}</Svg></Lay> : null}
      {/* their light in the water, near the steps only: farther down it reads as loose dots */}
      {lamps ? <Lay still style={{ top: wl, height: 205, bottom: "auto", overflow: "hidden", opacity: 0.5 }}><Lay style={{ top: -wl, height: H, transformOrigin: from, transform: zoom + " scaleY(-0.82) translateX(" + f1(Math.sin(T / 700) * 2.5) + "px)" }}><Svg W={W} H={H}>{lamps}</Svg></Lay></Lay> : null}
      {T > night + 1600 ? (
        <Svg W={W} H={H}>
          <defs><Grad id="kk-float" round stops={[[0, "#FFD27A", 0.8], [0.45, "#FFB34A", 0.3], [1, "#FF9E2C", 0]]} /></defs>
          {AFLOAT.map(([x, d], i) => { const o = tw(T, night + 1700 + i * 190, 900, E.outCubic), z = 0.42 + d * 0.75, X = v ? x * W : 640 + x * 1240; return o > 0.01 ? <g key={i} opacity={o.toFixed(3)} transform={"translate(" + f1(X + Math.sin(T / 1700 + i * 2.1) * 9 + (1 - o) * 26) + " " + f1(wl + 92 + d * (H - wl - 160) + Math.sin(T / 900 + i) * 2.5) + ") scale(" + z.toFixed(2) + ")"}><Afloat /></g> : null; })}
        </Svg>
      ) : null}
      {rain > 0.01 ? (
        <>
          <Lay style={{ background: "linear-gradient(180deg," + p.veil + "00," + p.veil + "DD 45%," + p.veil + "88)", opacity: rain * 0.75 }}>{null}</Lay>
          {[1, 2].map((s) => <Lay key={s} style={{ opacity: rain * (s > 1 ? 0.5 : 0.8), transform: "translate(" + f1((-(T * (s > 1 ? 0.9 : 1.5)) % RAIN) * 0.12) + "px," + f1((T * (s > 1 ? 0.9 : 1.5)) % RAIN) + "px)" }}><Rain W={W} H={H} n={s > 1 ? 30 : 20} seed={s} /></Lay>)}
        </>
      ) : null}
      <Lay style={{ transformOrigin: "50% 0", transform: "rotate(" + (Math.sin(T / 2100) * 0.25).toFixed(3) + "deg)" }}><Eaves W={W} v={v} p={p} />{eve > 0.01 ? <Lay style={{ opacity: eve }}><Eaves W={W} v={v} p={p} dusk /></Lay> : null}</Lay>
    </>
  );
}

/* ---------- Near things: the ghat, the lamp, the couple's canoe ---------- */
const Ghat = React.memo(function Ghat({ W, h, p }: { W: number; h: number; p: Paint }) {
  return (
    <svg width={W} height={h} viewBox={"0 0 " + W + " " + h} style={{ position: "absolute", left: 0, bottom: 0, overflow: "visible" }}>
      <defs><Grad id="kk-ghat" down stops={[[0, p.stone[1]], [1, p.stone[2]]]} /></defs>
      <rect width={W} height={h + 40} fill="url(#kk-ghat)" /><rect y={-6} width={W} height={14} fill={p.stone[0]} /><rect y={8} width={W} height={5} fill={p.stone[2]} fillOpacity={0.6} />
      <path d={range(9).map((i) => "M" + f1((i / 8) * W) + " 12L" + f1(((i / 8) * 1.7 - 0.35) * W) + " " + (h + 40)).join("") + "M0 " + f1(h * 0.5) + "H" + W} stroke={p.stone[2]} strokeOpacity={0.6} strokeWidth={3} />
      {range(26).map((i) => <ellipse key={i} cx={f1(rnd(i, 1, 9) * W)} cy={f1(16 + rnd(i, 2, 9) * (h - 24))} rx={8} ry={4.5} transform={"rotate(" + f1(rnd(i, 3, 9) * 60 - 30) + " " + f1(rnd(i, 1, 9) * W) + " " + f1(16 + rnd(i, 2, 9) * (h - 24)) + ")"} fill={["#FFC93A", "#F47B20", "#FFFDF2", "#E23D6D"][i % 4]} />)}
    </svg>
  );
});
/** A nilavilakku, 700 tall, with a nirapara (the measure of paddy with a coconut flower) beside it. */
const Vilakku = React.memo(function Vilakku() {
  const b = "url(#kk-brass)", knob = (y: number, a: number, h: number) => "M" + -a + " " + y + "C" + -a + " " + (y - h) + " " + a + " " + (y - h) + " " + a + " " + y + "C" + a + " " + (y + h) + " " + -a + " " + (y + h) + " " + -a + " " + y + "Z";
  return (
    <g>
      <defs><Grad id="kk-brass" stops={[[0, "#9A6416"], [0.28, "#FFE9A0"], [0.55, "#E3A934"], [1, "#7C4B10"]]} /></defs>
      <ellipse cx={60} cy={4} rx={230} ry={18} fill="#000" opacity={0.25} />
      <path d="M-104 0H104L96 -18H-96Z M-90 -18H90C80 -52 44 -60 26 -92H-26C-44 -60 -80 -52 -90 -18Z M-12 -90H12L9 -470H-9Z" fill={b} />
      <path d={knob(-104, 32, 13) + knob(-150, 20, 10) + knob(-236, 26, 13) + knob(-262, 17, 8) + knob(-352, 24, 12) + knob(-376, 16, 8) + knob(-452, 26, 12)} fill={b} />
      <path d="M-112 -508C-100 -470 -46 -458 0 -458C46 -458 100 -470 112 -508L96 -514H-96Z" fill={b} />
      <path d="M-112 -508L-128 -516L-108 -520Z M112 -508L128 -516L108 -520Z" fill={b} />
      <ellipse cy={-512} rx={108} ry={17} fill="#FFE9A0" /><ellipse cy={-511} rx={92} ry={12} fill="#7C4B10" />
      <path d={"M-9 -512H9V-566H-9Z M-20 -566H20C24 -590 10 -604 0 -652C-10 -604 -24 -590 -20 -566Z" + knob(-566, 26, 9)} fill={b} />
      {swag(-24, -236, 24, -236, 60, 8, WHITE)}{swag(-20, -240, 20, -240, 34, 8, MARIGOLD)}
      {/* nirapara */}
      <g transform="translate(212 0)">
        {range(15).map((i) => { const a = (i - 7) * 6.4, l = 150 + (7 - Math.abs(i - 7)) * 15; return <path key={i} d={"M0 -132Q" + f1(a * 0.9) + " " + f1(-132 - l * 0.6) + " " + f1(a * 2.5) + " " + f1(-122 - l + Math.abs(a) * 0.9)} stroke={i % 2 ? "#FFF3C4" : "#F0D27C"} strokeWidth={9} strokeDasharray="11 5" strokeLinecap="round" fill="none" />; })}
        <path d="M-66 -120C-50 -164 50 -164 66 -120Z" fill="#E9C25C" /><path d="M-54 -130H50M-40 -142H38" stroke="#B98A2C" strokeWidth={3} strokeDasharray="5 6" />
        <path d="M-68 -122H68L62 0H-62Z" fill="#6B3A1E" /><path d="M-68 -122H-20L-22 0H-62Z" fill="#8C5230" />
        <path d="M-72 -126H72V-108H-72Z M-68 -70H68V-56H-68Z M-65 -14H65V0H-65Z" fill={b} />
      </g>
    </g>
  );
});
const WICKS = [-104, 104, -52, 52, 0];

/** The canoe, side on: gunwale at y = 0, 1000 long, centred. The couple sit in it with their backs to us. */
const Canoe = React.memo(function Canoe() {
  return (
    <g>
      <defs>
        <Grad id="kk-hull" down stops={[[0, "#7A4424"], [0.4, "#4E2817"], [1, "#24110D"]]} />
        <Grad id="kk-zari" stops={ZARI} />
      </defs>
      <path d="M-500 -168C-470 -150 -446 -40 -360 -12C-300 4 300 4 352 -8C430 -28 452 -92 488 -118C500 -40 440 74 330 86C200 98 -220 98 -330 84C-450 66 -520 -60 -500 -168Z" fill="url(#kk-hull)" />
      <path d="M-497 -150C-466 -130 -444 -28 -360 0C-300 16 300 16 354 4C426 -14 454 -78 486 -102" fill="none" stroke="url(#kk-zari)" strokeWidth={11} />
      <path d="M-478 -60C-440 36 -390 56 -320 62C-200 72 200 72 322 62C400 54 450 0 474 -44" fill="none" stroke="#B9813A" strokeOpacity={0.6} strokeWidth={4} />
      <path d={"M-500 -168C-516 -196 -490 -222 -466 -208C-450 -196 -462 -176 -476 -182C-474 -168 -486 -158 -500 -168Z M488 -118C486 -140 506 -150 518 -136C524 -122 508 -112 500 -120Z"} fill="url(#kk-zari)" />
      {range(9).map((i) => { const x = -376 + i * 84; return <g key={i}>{swag(x, 10, x + 84, 10, 30, 8.5, i % 2 ? MARIGOLD : WHITE)}<circle cx={x} cy={10} r={14} fill="#D72C5E" /><circle cx={x} cy={10} r={6} fill="#FFC93A" /></g>; })}
    </g>
  );
});
/** Banana leaves and heaps of flowers at both ends of the canoe, behind the couple. */
const Blooms = React.memo(function Blooms() {
  const heap = (cx: number, w: number, h: number, seed: number) => range(34).map((i) => { const x = (rnd(i, 1, seed) - 0.5) * 2, y = rnd(i, 2, seed) * (1 - x * x); return <g key={i} transform={"translate(" + f1(cx + x * w) + " " + f1(-6 - y * h) + ")"}><circle r={17} fill={["#F59A1F", "#FFC93A", "#D72C5E", "#FFFDF2"][i % 4]} /><circle r={8} fill={["#FFC04D", "#FFE27A", "#F2688E", "#F3E3B4"][i % 4]} /></g>; });
  const leaf = (x: number, r: number, l: number, c: string) => <g transform={"translate(" + x + " -4) rotate(" + r + ")"}><path d={"M0 0C-34 " + -l * 0.3 + " -30 " + -l * 0.8 + " 0 " + -l + "C30 " + -l * 0.8 + " 34 " + -l * 0.3 + " 0 0Z"} fill={c} /><path d={"M0 0V" + -l * 0.96} stroke="#D5E48C" strokeWidth={4} /></g>;
  return <g>{leaf(-300, -34, 220, "#2F7F3E")}{leaf(-260, -8, 250, "#4B9C46")}{leaf(300, 30, 200, "#2F7F3E")}{leaf(262, 6, 226, "#4B9C46")}{heap(-292, 74, 74, 3)}{heap(296, 70, 66, 4)}</g>;
});
const Couple = React.memo(function Couple({ rim }: { rim: string }) {
  const skin = "#A5673F", skin2 = "#7E4829", hair = "#1A0D0F", blouse = "#0F6B4B";
  const g = "url(#kk-zari)", c = "url(#kk-cream)";
  return (
    <g>
      <defs>
        <Grad id="kk-cream" stops={[[0, "#E2D2AE"], [0.36, "#FFFBEE"], [0.7, "#F6EAD0"], [1, "#C9B48A"]]} />
        <Grad id="kk-skin" stops={[[0, "#BC7C52"], [0.5, skin], [1, skin2]]} />
      </defs>
      {/* ---- groom: cream shirt, a kasavu melmundu over his left shoulder ---- */}
      <path d="M-214 -286C-240 -262 -250 -180 -252 -120C-252 -70 -244 -30 -236 20H-196L-188 -210Z" fill={c} />
      <path d="M-34 -286C-12 -262 -4 -190 -2 -120C0 -70 -4 -30 -8 20H-46L-56 -210Z" fill={c} />
      <path d="M-160 -310Q-124 -322 -88 -310C-52 -302 -30 -292 -28 -262C-34 -170 -34 -80 -30 24H-218C-214 -80 -214 -170 -220 -262C-218 -292 -196 -302 -160 -310Z" fill={c} />
      <path d="M-214 -214C-208 -140 -208 -60 -210 20M-36 -214C-42 -140 -42 -60 -40 20M-124 -296V20M-196 -276Q-160 -262 -124 -272Q-88 -262 -52 -276" fill="none" stroke="#A88F5C" strokeOpacity={0.75} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M-214 -290Q-196 -304 -170 -308L-150 -308C-152 -200 -150 -80 -146 24H-218C-220 -90 -222 -200 -214 -290Z" fill="#FFF9E8" />
      <path d="M-154 -308C-156 -200 -154 -80 -150 24M-210 -288C-216 -200 -214 -90 -212 24" fill="none" stroke={g} strokeWidth={9} />
      <path d="M-186 -300C-190 -200 -188 -90 -184 24M-172 -304C-174 -200 -172 -90 -168 24" fill="none" stroke="#D8C598" strokeWidth={3} />
      <path d="M-148 -344H-100V-306Q-124 -292 -148 -306Z" fill={skin2} />
      <path d="M-162 -306Q-124 -286 -86 -306L-92 -322Q-124 -306 -156 -322Z" fill="#FFFBEE" stroke="#CDB585" strokeWidth={2.5} />
      <path d={disc(-173, -376, 11) + disc(-75, -376, 11)} fill={skin} />
      <path d="M-170 -386C-176 -440 -154 -460 -123 -460C-92 -460 -70 -440 -77 -386C-79 -356 -90 -340 -102 -334Q-124 -326 -146 -334C-158 -340 -168 -356 -170 -386Z" fill={hair} />
      <path d="M-154 -440C-142 -452 -122 -454 -104 -446M-162 -416C-152 -430 -138 -436 -124 -438" fill="none" stroke="#4A3134" strokeWidth={5} strokeLinecap="round" />

      {/* ---- bride: kasavu saree, a deep green blouse, a thick ring of jasmine round her bun ---- */}
      <g transform="rotate(-2 110 0)">
        <path d="M44 -262C20 -240 8 -180 6 -128C4 -80 12 -30 18 20H54L62 -190Z" fill="url(#kk-skin)" />
        <path d="M176 -262C200 -240 212 -180 214 -128C216 -80 208 -30 202 20H166L158 -190Z" fill="url(#kk-skin)" />
        <path d="M46 -264C20 -244 10 -196 6 -150L48 -142L66 -210Z M174 -264C200 -244 210 -196 214 -150L172 -142L154 -210Z" fill={blouse} />
        <path d="M7 -162L50 -154L47 -140L5 -148Z M213 -162L170 -154L173 -140L215 -148Z" fill={g} />
        <path d="M60 -270Q110 -284 160 -270Q178 -262 174 -230L160 -96Q110 -84 60 -96L46 -230Q42 -262 60 -270Z" fill={blouse} />
        <path d="M74 -274Q110 -168 146 -274L140 -286H80Z" fill="url(#kk-skin)" />
        <path d="M72 -272Q110 -160 148 -272" fill="none" stroke={g} strokeWidth={8} />
        <path d="M58 -100Q110 -88 162 -100L172 -40Q110 -30 48 -40Z" fill="url(#kk-skin)" />
        <path d="M44 -52Q110 -36 176 -52C190 -26 196 0 198 26H24C26 0 32 -26 44 -52Z" fill={c} />
        <path d="M44 -52Q110 -36 176 -52L179 -34Q110 -18 40 -34Z" fill={g} />
        {/* pallu: over the left shoulder, down the back */}
        <path d="M44 -258Q62 -276 92 -274C112 -180 128 -80 134 26H30C26 -80 34 -180 44 -258Z" fill={c} />
        <path d="M92 -274C112 -180 128 -80 134 26M44 -258C34 -180 26 -80 30 26" fill="none" stroke={g} strokeWidth={13} />
        <path d="M58 -240C56 -150 56 -60 60 24M76 -240C84 -150 94 -60 100 24" fill="none" stroke="#D8C598" strokeWidth={3} />
        {[[66, -190], [74, -140], [58, -108], [86, -84], [66, -48], [98, -28]].map(([x, y]) => <path key={y} transform={"translate(" + x + " " + y + ")"} d="M0 -9Q7 0 0 9Q-7 0 0 -9Z" fill="#D9A23A" />)}
        <g transform="rotate(-7 110 -280)">
        <path d="M88 -318H132V-272Q110 -258 88 -272Z" fill="url(#kk-skin)" />
        <path d="M80 -276Q110 -250 140 -276" fill="none" stroke={g} strokeWidth={7} />
        <path d={"M62 -346V-320M158 -346V-320"} stroke={g} strokeWidth={6} /><path d="M54 -322H70L74 -306H50Z M150 -322H166L170 -306H146Z" fill={g} />
        <path d="M64 -356C60 -402 82 -424 110 -424C138 -424 160 -402 156 -356C154 -322 136 -304 110 -304C84 -304 66 -322 64 -356Z" fill={hair} />
        <path d="M110 -422V-388" stroke="#4A3134" strokeWidth={4} />
        {range(58).map((i) => { const ring = i < 24 ? 0 : i < 43 ? 1 : 2, n = [24, 19, 15][ring], a = ((i - [0, 24, 43][ring]) / n) * Math.PI * 2 + ring * 0.2, r = [45, 35, 25][ring]; return <circle key={i} cx={f1(110 + Math.cos(a) * r)} cy={f1(-346 + Math.sin(a) * r * 0.94)} r={7.8} fill={JASMINE[(i + ring) % 2]} />; })}
        <circle cx={110} cy={-346} r={20} fill={hair} /><path d="M96 -356Q110 -368 124 -356M94 -344Q110 -356 126 -344" fill="none" stroke="#4A3134" strokeWidth={3.5} />
        <circle cx={110} cy={-346} r={9} fill={g} /><circle cx={110} cy={-346} r={4} fill="#C6263F" />
        </g>
      </g>
      {/* the light in front of them, on their edges */}
      <path d="M-170 -386C-176 -440 -154 -460 -123 -460M-214 -286C-240 -262 -250 -180 -252 -120M4 -156C10 -200 22 -246 46 -262" fill="none" stroke={rim} strokeWidth={4.5} strokeOpacity={0.8} strokeLinecap="round" />
    </g>
  );
});

/* ---------- The kasavu cloth and its palms ---------- */
const NearTrunk = React.memo(function NearTrunk({ x, H, lean, p }: { x: number; H: number; lean: number; p: Paint }) {
  const n = Math.round(H / 46);
  return (
    <g transform={"translate(" + x + " 0) skewX(" + lean + ")"}>
      <defs><Grad id="kk-bark" stops={[[0, p.trunk[0]], [0.4, p.trunk[0]], [1, p.trunk[1]]]} /></defs>
      <path d={"M-52 " + (H + 20) + "Q-40 " + H * 0.5 + " -38 -20H38Q42 " + H * 0.5 + " 56 " + (H + 20) + "Z"} fill="url(#kk-bark)" />
      <path d={range(n).map((i) => "M-44 " + f1(i * 46 + rnd(i, 1, x) * 12) + "q42 " + f1(12 + rnd(i, 2, x) * 8) + " 88 -2").join("")} fill="none" stroke={p.trunk[1]} strokeOpacity={0.75} strokeWidth={5} />
    </g>
  );
});
const Cloth = React.memo(function Cloth({ w, h, m, foot }: { w: number; h: number; m: number; foot: number }) {
  const g = "url(#kk-zari2)", inner = (o: number) => box(o, o, w - 2 * o, h - foot + m - 2 * o);
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <Grad id="kk-zari2" stops={[[0, "#B98324"], [0.2, "#FFE6A2"], [0.45, "#D9A038"], [0.7, "#FFE6A2"], [1, "#B07A1E"]]} />
        <Grad id="kk-fold" stops={range(13).map((i): Stop => [i / 12, i % 2 ? "#FFFCF1" : "#E9DAB6"])} />
      </defs>
      <path d={"M0 0H" + w + "Q" + (w - 7) + " " + h * 0.5 + " " + w + " " + h + "H0Q7 " + h * 0.5 + " 0 0Z"} fill="url(#kk-fold)" />
      <path d={inner(16) + inner(46)} fill={g} fillRule="evenodd" /><path d={inner(54) + inner(58)} fill={g} fillRule="evenodd" />
      {/* the pallu's woven end */}
      <Ink of={[[g, box(3, h - 74, w - 6, 50)], [g, box(3, h - 94, w - 6, 6) + box(3, h - 104, w - 6, 3) + box(3, h - 14, w - 6, 5)], ["#8E2A2F", range(Math.floor(w / 40)).map((i) => { const x = 20 + i * ((w - 40) / (Math.floor(w / 40) - 1)); return "M" + f1(x) + " " + (h - 66) + "l9 17l-9 17l-9 -17Z"; }).join(""), 0.85]]} />
      <path d={range(Math.floor(w / 14)).map((i) => "M" + (8 + i * 14) + " " + h + "v" + f1(20 + rnd(i, 1, 3) * 6)).join("")} stroke="#E3B552" strokeWidth={4} strokeLinecap="round" />
      {/* the bamboo it hangs from, wound with flowers */}
      <rect x={-38} y={-14} width={w + 76} height={24} rx={12} fill="#9A7A3C" /><rect x={-38} y={-14} width={w + 76} height={8} rx={4} fill="#D8BD72" />
      {range(4).map((i) => <g key={i}>{swag((i * w) / 4, 2, ((i + 1) * w) / 4, 2, 46, 11, i % 2 ? WHITE : MARIGOLD)}</g>)}
      {range(5).map((i) => <g key={i}><circle cx={(i * w) / 4} cy={0} r={22} fill="#D72C5E" /><circle cx={(i * w) / 4} cy={0} r={11} fill="#FFC93A" /></g>)}
    </svg>
  );
});

/* ---------- The pookalam: rings of petals, r = 100 is its rim ---------- */
type Ring = { r0: number; r1: number; c: [string, string, string]; edge?: number };
const RINGS: Ring[] = [
  { r0: 60, r1: 64, c: ["#F1E7CC", "#FFFFFF", "#FFFDF2"] },
  { r0: 64, r1: 71, c: ["#E88A12", "#FFB52E", "#F59A1F"] },
  { r0: 71, r1: 81, c: ["#A3124A", "#E23D77", "#C61F5B"], edge: 16 },
  { r0: 81, r1: 86, c: ["#F1E7CC", "#FFFFFF", "#FFFDF2"], edge: 16 },
  { r0: 86, r1: 94, c: ["#E9AE12", "#FFDD4A", "#FFC928"], edge: 16 },
  { r0: 94, r1: 100, c: ["#1F6B33", "#5DB04A", "#3F9340"], edge: 32 },
];
/** The wavy outside of a ring: `edge` points, so the rings fit into each other like petals. */
const wave = (r: number, e: number | undefined, a: number, amp: number) => r + (e ? Math.abs(Math.cos((a * e) / 2)) * amp - amp * 0.5 : 0);
/** Each ring in 48 slices, in the order they are laid; a slice is [ground, light petals, mid petals]. */
const SLICES = RINGS.map((g, gi) => {
  const e0 = gi ? RINGS[gi - 1].edge : undefined, amp = (e?: number) => (e === 32 ? 3 : 6), N = 48;
  const at = (r: number, a: number) => f1(Math.sin(a) * r * 10) + " " + f1(-Math.cos(a) * r * 10);
  return range(N).map((s): [string, string, string] => {
    const A = (q: number) => ((s + q) / N) * Math.PI * 2, out = (a: number) => wave(g.r1, g.edge, a, amp(g.edge)), inn = (a: number) => (gi ? wave(g.r0, e0, a, amp(e0)) : g.r0);
    const ground = "M" + range(5).map((i) => at(out(A(i / 4) + 0.002), A(i / 4) + (i === 4 ? 0.004 : 0))).join("L") + "L" + range(5).map((i) => at(inn(A(1 - i / 4)) - 0.4, A(1 - i / 4) + (i ? 0 : 0.004))).join("L") + "Z";
    const petals = (k: number) => range(Math.max(2, Math.round((g.r1 - g.r0) * 0.62))).map((i) => { const a = A(rnd(s * 9 + i, gi, k + 2)), r = mix(0.12 + rnd(s * 9 + i, gi + 4, k + 5) * 0.8, inn(a), out(a)), b = rnd(i, s, k) * 6.3, x = Math.sin(a) * r * 10, y = -Math.cos(a) * r * 10; return "M" + f1(x) + " " + f1(y) + "q" + f1(Math.cos(b) * 7 - Math.sin(b) * 6) + " " + f1(Math.sin(b) * 7 + Math.cos(b) * 6) + " " + f1(Math.cos(b) * 15) + " " + f1(Math.sin(b) * 15) + "q" + f1(-Math.cos(b) * 7 + Math.sin(b) * 6) + " " + f1(-Math.sin(b) * 7 - Math.cos(b) * 6) + " " + f1(-Math.cos(b) * 15) + " " + f1(-Math.sin(b) * 15); }).join("");
    return [ground, petals(1), petals(7)];
  });
});
const LaidRing = React.memo(function LaidRing({ i, n }: { i: number; n: number }) {
  if (!n) return null;
  const s = SLICES[i].slice(0, n), c = RINGS[i].c;
  return <g><path d={s.map((x) => x[0]).join("")} fill={c[0]} /><path d={s.map((x) => x[2]).join("")} fill={c[2]} /><path d={s.map((x) => x[1]).join("")} fill={c[1]} /></g>;
});

/* ---------- The elephants ---------- */
/** One elephant from the front, its feet at y = 0, 520 to the top of its head. */
const Elephant = React.memo(function Elephant({ silk }: { silk: string }) {
  const g = "url(#kk-gold)", both = (d: React.ReactNode) => <>{d}<g transform="scale(-1 1)">{d}</g></>;
  return (
    <g>
      <defs>
        <Grad id="kk-hide" stops={[[0, "#8C8683"], [0.5, "#6F6967"], [1, "#4B4648"]]} />
        <Grad id="kk-gold" down stops={[[0, "#FFE99C"], [0.45, "#F0B93A"], [1, "#B5771B"]]} />
      </defs>
      <ellipse cy={2} rx={190} ry={18} fill="#000" opacity={0.3} />
      {/* back, hind legs, the cloth over its sides */}
      <path d="M-84 0V-200H84V0H28V-120H-28V0Z" fill="#373335" />
      <path d="M-160 -140C-196 -260 -180 -420 -100 -468H100C180 -420 196 -260 160 -140Z" fill="#565152" />
      {both(<><path d="M100 -462C176 -420 192 -300 172 -190L140 -176V-440Z" fill={silk} /><path d="M172 -190L140 -176V-192L175 -208Z M178 -232L140 -216V-224L179 -240Z" fill={g} /></>)}
      {/* forelegs */}
      {both(<><path d="M58 -230H150C158 -150 146 -80 152 -10Q152 0 142 0H74Q64 0 64 -10C68 -80 56 -150 58 -230Z" fill="url(#kk-hide)" /><path d="M76 -2a8 9 0 0 1 16 0Z M96 -1a9 11 0 0 1 18 0Z M118 -1a9 10 0 0 1 17 0Z" fill="#D9CDBE" /><path d="M66 -96Q106 -84 150 -98M68 -76Q108 -66 149 -78" fill="none" stroke="#3F3A3C" strokeOpacity={0.5} strokeWidth={3} /><path d="M61 -52H153V-36H61Z" fill={g} />{range(6).map((i) => <circle key={i} cx={70 + i * 15} cy={-32} r={6} fill="#FFE99C" />)}</>)}
      <path d="M-150 -300C-150 -200 -92 -168 0 -168C92 -168 150 -200 150 -300Z" fill="#6A6462" />
      {/* chains of bells on the chest */}
      <path d="M-118 -290Q0 -120 118 -290" fill="none" stroke="#8E1F2E" strokeWidth={16} />
      {range(13).map((i) => { const q = i / 12; return <circle key={i} cx={f1(mix(q, -118, 118))} cy={f1(-290 + 340 * q * (1 - q))} r={11} fill={g} />; })}
    </g>
  );
});
const Head = React.memo(function Head() {
  const g = "url(#kk-gold)", both = (d: React.ReactNode) => <>{d}<g transform="scale(-1 1)">{d}</g></>;
  return (
    <g>
      {/* trunk */}
      <path d="M-56 -300C-52 -220 -38 -140 -30 -84C-26 -50 -34 -30 -20 -20C0 -8 30 -14 34 -34C36 -48 22 -52 18 -44C24 -90 46 -200 56 -300Z" fill="url(#kk-hide)" />
      <path d={range(9).map((i) => { const y = -212 + i * 19, a = 41 - i * 2.4; return "M" + f1(-a) + " " + y + "Q0 " + (y + 12) + " " + f1(a) + " " + y; }).join("")} fill="none" stroke="#3F3A3C" strokeOpacity={0.5} strokeWidth={3} />
      {/* tusks */}
      {both(<><path d="M52 -276C62 -220 84 -176 122 -152C132 -146 140 -150 134 -158C110 -186 96 -226 92 -282Z" fill="#FFF8E3" /><path d="M52 -276C60 -224 80 -180 118 -156C98 -186 78 -226 70 -278Z" fill="#D9C79E" /><path d="M56 -246L94 -252L95 -238L59 -230Z" fill={g} /></>)}
      {/* the double-domed head */}
      <path d="M0 -508C-22 -534 -84 -530 -106 -480C-128 -430 -124 -370 -106 -330C-92 -296 -74 -270 -52 -258C-20 -246 20 -246 52 -258C74 -270 92 -296 106 -330C124 -370 128 -430 106 -480C84 -530 22 -534 0 -508Z" fill="url(#kk-hide)" />
      {both(<><path d="M80 -371q10 -8 21 1q-11 8 -21 -1Z" fill="#23130F" /><path d="M76 -374q13 -11 28 1M80 -362q11 7 22 1M84 -354q9 5 16 1" fill="none" stroke="#3F3A3C" strokeOpacity={0.75} strokeWidth={3} strokeLinecap="round" /></>)}
      {/* nettipattam */}
      <path d="M0 -528C-30 -548 -84 -528 -88 -476C-90 -436 -72 -396 -58 -360C-46 -326 -34 -282 -22 -246C-16 -226 -8 -212 0 -204C8 -212 16 -226 22 -246C34 -282 46 -326 58 -360C72 -396 90 -436 88 -476C84 -528 30 -548 0 -528Z" fill="#A81F35" />
      <path d="M0 -518C-28 -536 -76 -518 -79 -474C-80 -438 -64 -400 -50 -364C-38 -330 -28 -288 -16 -250C-10 -232 -5 -222 0 -216C5 -222 10 -232 16 -250C28 -288 38 -330 50 -364C64 -400 80 -438 79 -474C76 -518 28 -536 0 -518Z" fill={g} />
      {[[-462, 24], [-404, 19], [-354, 15], [-312, 11.5], [-278, 8.5], [-250, 6]].map(([y, r]) => <g key={y}><circle cy={y} r={r + 4} fill="#C6851F" /><circle cy={y} r={r} fill={g} /><circle cx={-r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill="#FFFBE0" /></g>)}
      <path d={range(26).map((i) => { const q = i / 25, y = mix(q, -504, -262), a = 66 * Math.pow(1 - q, 0.62) + 8 - (q < 0.1 ? 18 : 0); return disc(-a, y, 5.2 - q * 2) + disc(a, y, 5.2 - q * 2); }).join("")} fill="#FFF3BE" />
      <path d={range(7).map((i) => { const y = -492 + i * 26, a = 45 - i * 4.6; return disc(-a, y, 7 - i * 0.6) + disc(a, y, 7 - i * 0.6); }).join("")} fill="#C6263F" />
      <path d={range(6).map((i) => { const y = -478 + i * 26, a = 58 - i * 6; return disc(-a, y, 4) + disc(a, y, 4); }).join("")} fill="#1F7A4C" />
    </g>
  );
});
const Ear = React.memo(function Ear() {
  return <g><path d="M0 -466C34 -506 104 -488 128 -438C146 -396 128 -332 96 -292C80 -270 62 -262 52 -276C40 -296 20 -312 0 -330Z" fill="#6B6564" /><path d="M16 -462C46 -486 96 -470 114 -432C126 -396 112 -340 86 -304C76 -290 66 -286 62 -296C70 -340 60 -420 16 -462Z" fill="#8C7D7A" /><path d="M118 -350C108 -324 92 -300 78 -286" fill="none" stroke="#C9A69A" strokeWidth={9} strokeLinecap="round" /></g>;
});
/** The rider holds a muthukuda; two white venchamaram fans sway beside him. */
const Rider = React.memo(function Rider() {
  return <g><path d="M-62 -512C-66 -556 -40 -578 0 -578C40 -578 66 -556 62 -512C40 -528 20 -530 0 -528C-20 -530 -40 -528 -62 -512Z" fill="#FBF3DE" /><path d="M-60 -520C-40 -534 40 -534 60 -520" fill="none" stroke="#E0A93C" strokeWidth={6} /><Ink of={[["#8A5233", "M-24 -572L-30 -636Q0 -652 30 -636L24 -572Z"], ["#8A5233", "M-30 -636L-58 -590L-22 -568L-20 -578L-44 -592L-20 -622Z"], ["#8A5233", "M30 -636L58 -590L22 -568L20 -578L44 -592L20 -622Z"], ["#74432A", "M-9 -632H9V-664H-9Z"], ["#8A5233", disc(0, -668, 19)], ["#1A0D0F", "M-20 -668C-22 -698 22 -698 20 -668C12 -680 -12 -680 -20 -668Z"], ["#D72C5E", "M-26 -600L28 -634L30 -624L-24 -588Z"]]} /></g>;
});
const Kuda = React.memo(function Kuda({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <path d="M-4 0H4V-250H-4Z" fill="url(#kk-gold)" />
      <path d="M-150 -196C-140 -276 -70 -306 0 -306C70 -306 140 -276 150 -196Q0 -168 -150 -196Z" fill={a} />
      <path d="M-92 -186C-88 -260 -40 -304 0 -306C-20 -290 -36 -240 -36 -181Z M92 -186C88 -260 40 -304 0 -306C20 -290 36 -240 36 -181Z" fill={b} />
      <path d="M-150 -196C-140 -276 -70 -306 0 -306C-60 -296 -112 -262 -122 -192Z" fill="#fff" fillOpacity={0.2} />
      <path d="M-150 -198Q0 -170 150 -198V-184Q0 -154 -150 -184Z" fill="url(#kk-gold)" />
      <path d={range(25).map((i) => { const x = -146 + i * 12.2, y = -184 + 15 * (1 - (x / 150) ** 2); return "M" + f1(x) + " " + f1(y) + "v" + (i % 2 ? 26 : 18); }).join("")} stroke="#F7D77A" strokeWidth={4} strokeLinecap="round" />
      <path d={disc(0, -312, 9) + disc(0, -327, 6) + "M-4 -330L0 -350L4 -330Z"} fill="url(#kk-gold)" />
    </g>
  );
});
const Fan = React.memo(function Fan() {
  return <g><path d="M-3 0H3V-54H-3Z" fill="url(#kk-gold)" /><path d="M0 -48C-34 -60 -46 -110 -22 -138C-10 -150 10 -150 22 -138C46 -110 34 -60 0 -48Z" fill="#FFFDF6" /><path d="M0 -52C-16 -76 -24 -110 -16 -136M0 -52C16 -76 24 -110 16 -136M0 -52V-142" fill="none" stroke="#D9D0BC" strokeWidth={3} /></g>;
});
function Standing({ x, y, s, t, i, silk, silk2, night }: { x: number; y: number; s: number; t: number; i: number; silk: string; silk2: string; night: boolean }) {
  const ear = (0.92 + 0.08 * Math.sin(t / 700 + i * 2)).toFixed(3), fan = Math.sin(t / 620 + i) * 9;
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
      <g transform={"translate(0 -600) rotate(" + (Math.sin(t / 1500 + i * 1.3) * 1.6).toFixed(2) + ")"}><Kuda a={silk} b={silk2} /></g>
      <Elephant silk={silk} />
      {[-1, 1].map((f) => <g key={f} transform={"translate(" + 104 * f + " 0) scale(" + Number(ear) * f + " 1)"}><Ear /></g>)}
      <Rider />
      {[-1, 1].map((f) => <g key={f} transform={"translate(" + 50 * f + " -590) rotate(" + f1(f * 24 + fan) + ")"}><Fan /></g>)}
      <Head />
      {night ? <path d="M-106 -480C-84 -530 -22 -534 0 -508" fill="none" stroke="#BFD6E0" strokeWidth={3} strokeOpacity={0.4} /> : null}
    </g>
  );
}

/* ---------- The template ---------- */
const W_ = { title: "വിവാഹ ക്ഷണക്കത്ത്", muhurtham: "മുഹൂർത്തം", venue: "വേദി", invite: "താങ്കളുടെ സാന്നിധ്യം\nസാദരം പ്രതീക്ഷിക്കുന്നു", closing: "സ്വാഗതം" };
const ML = "var(--f-malayalam)";
const indic = (s: unknown) => /[\u0900-\u0DFF]/.test(String(s ?? ""));

/** What kayalKalyanam draws; its fields, colours and sample text are in ../kayal-kalyanam.tsx. */
export const art: Art = {
  backdrop: (c) => <Place {...c} />,

  build: (data, orientation, theme) => {
    const v = orientation === "vertical", p = paintOf(theme);
    const S = function <T>(a: T, b: T): T { return v ? a : b; };
    const text = (s: string, size: number, t: number, start: number, more?: React.CSSProperties) => <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: size, lineHeight: indic(s) ? 1.5 : 1.35, textWrap: "balance", ...rise(t, { start, dur: 900, dist: 18 }), ...more }}>{s}</div>;
    const lines = (s: unknown) => String(s ?? "").split("\n").filter(Boolean);
    const head = (s: string, size: number, t: number, start: number, color = theme.ink) => <Headline t={t} theme={theme} v={v} start={start} size={size} color={color} lineHeight={indic(s) ? 1.5 : 1.3}>{s}</Headline>;
    const Words = ({ H, gap, children }: { H: number; gap: number; children: React.ReactNode }) => (
      <div style={{ position: "absolute", ...S({ left: 60, width: 960, top: 130, height: H - 1300 }, { left: 60, width: 800, top: 50, height: 580 }), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap }}>{children}</div>
    );
    const seat = (W: number) => S(W / 2, 1395);

    const scenes: Scene[] = [
      {
        id: "title",
        label: "Opening",
        duration: LEN.title,
        out: { kind: "fade", dur: 800 },
        // The rain is in the backdrop; as it clears, the lamp is lit wick by wick.
        render: ({ t, W, H }) => {
          const k = S(0.98, 0.8), up = tw(t, 100, 1500, E.outCubic), on = WICKS.map((_, i) => tw(t, 3000 + i * 420, 600, E.outCubic)), all = on.reduce((a, b) => a + b, 0) / 5;
          return (
            <>
              <Lay style={{ transform: "translateY(" + f1((1 - up) * 120) + "px)" }}><Ghat W={W} h={S(150, 90)} p={p} /></Lay>
              <Lay style={{ transform: "translateY(" + f1((1 - up) * 120) + "px)" }}>
                <Svg W={W} H={H}>
                  <defs><Grad id="kk-halo" round stops={[[0, "#FFE7A0", 0.85], [0.4, "#FFC964", 0.35], [1, "#FFB547", 0]]} /></defs>
                  <g transform={"translate(" + S(W / 2 - 60, 1130) + " " + (H - S(66, 34)) + ") scale(" + k + ")"}>
                    <circle cy={-540} r={330} fill="url(#kk-halo)" opacity={(all * (0.92 + 0.05 * Math.sin(t / 170))).toFixed(3)} />
                    <Vilakku />
                    {WICKS.map((x, i) => { const h = 58 * on[i] * (1 + 0.1 * Math.sin(t * 0.011 + i * 2.2)), y = -510 + (Math.abs(x) > 100 ? -4 : Math.abs(x) > 0 ? 6 : 10); return on[i] > 0.02 ? <g key={i}><path d={flame(x, y, h)} fill="#FF9E2C" /><path d={flame(x, y - 2, h * 0.62)} fill="#FFF6CB" /></g> : null; })}
                  </g>
                </Svg>
              </Lay>
              <Words H={H} gap={S(26, 20)}>
                {head(data.headerText, nameSize([lines(String(data.headerText).replace(/\s+/g, "\n")).sort((a, b) => b.length - a.length)[0]], S(140, 126), S(960, 790)), t, 1500, theme.accent)}
                <DiamondRule t={t} start={2300} width={S(360, 380)} color={theme.line} />
                {data.kicker ? <Kicker t={t} theme={theme} v={v} start={2600} size={S(40, 36)} spacing="0.14em" color={theme.ink}>{data.kicker}</Kicker> : null}
              </Words>
            </>
          );
        },
      },
      {
        id: "names",
        label: "The couple",
        duration: LEN.names,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => {
          const come = tw(t, 0, 4200, E.outCubic), k = S(0.98, 0.84), y = H - S(212, 150), size = nameSize([data.groomName, data.brideName], data.groomTitle || data.brideTitle ? S(118, 100) : S(146, 116), S(960, 790));
          return (
            <>
              <Lay style={{ transform: "translate(" + f1(seat(W) - (1 - come) * 620) + "px," + f1(y + Math.sin(t / 1100) * 4) + "px) rotate(" + (Math.sin(t / 1500) * 0.35).toFixed(3) + "deg)", transformOrigin: "0 0" }}>
                <Svg W={W} H={H}>
                  <g transform={"scale(" + k + ")"}>
                    <path d="M-390 84C-260 142 260 142 384 82C260 164 -260 164 -390 84Z" fill={p.water[2]} opacity={0.6} />
                    <Blooms /><Couple rim={p.sunRim} /><Canoe />
                    <path d="M-420 104H-270M-190 128H60M130 116H330M390 96H500" stroke={p.sun} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
                  </g>
                </Svg>
              </Lay>
              <Words H={H} gap={S(8, 8)}>
                {[[data.groomTitle, data.groomName], [data.brideTitle, data.brideName]].map(([pre, name], i) => (
                  <React.Fragment key={i}>
                    {i ? <div style={{ display: "flex", alignItems: "center", gap: 24, color: theme.accent, fontFamily: "var(--f-fraunces)", fontStyle: "italic", fontSize: size * 0.4, lineHeight: 1, ...fade(t, { start: 1000, dur: 900 }) }}><span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} />&amp;<span style={{ width: 90, height: 2, background: "currentColor", opacity: 0.7 }} /></div> : null}
                    <div>{pre ? text(pre, S(42, 40), t, 400 + i * 700, { color: theme.accent }) : null}{head(name, size, t, 500 + i * 700)}</div>
                  </React.Fragment>
                ))}
                <div style={{ marginTop: S(12, 8) }}>{lines(data.inviteLine).map((l, i) => <React.Fragment key={i}>{text(l, S(42, 40), t, 2000 + i * 200)}</React.Fragment>)}</div>
              </Words>
            </>
          );
        },
      },
      ...(data.photo?.src
        ? [{
            id: "photo",
            label: "Your photo",
            duration: LEN.photo,
            in: { kind: "fade" as const, dur: 700 },
            out: { kind: "fade" as const, dur: 800 },
            render: ({ t, d, W, H }) => {
              const w = S(790, 660), m = 66, foot = S(190, 170), h = S(1180, 890), cx = S(W / 2, 560), top = S((H - h) / 2 - 90, 74), a = S(500, 470);
              const trees = tw(t, 0, 1100, E.outCubic), drop = tw(t, 350, 1300, E.outCubic), sway = Math.sin(t / 1400) * 0.45 * drop;
              return (
                <>
                  {[-1, 1].map((s) => <Lay key={s} style={{ transform: "translateX(" + f1(s * (1 - trees) * 240) + "px)" }}><Svg W={W} H={H}><NearTrunk x={cx + s * a} H={H} lean={s * 1.2} p={p} /></Svg></Lay>)}
                  <Lay style={{ transformOrigin: cx + "px " + top + "px", transform: "rotate(" + sway.toFixed(3) + "deg)", opacity: clamp(drop * 3) }}>
                    <Svg W={W} H={H}><path d={[-1, 1].map((s) => "M" + (cx + s * (w / 2 + 26)) + " " + top + "Q" + (cx + s * (a - 30)) + " " + (top - 10) + " " + (cx + s * a) + " " + (top - 54)).join("")} stroke="#C9A25A" strokeWidth={11} fill="none" strokeLinecap="round" /></Svg>
                    <div style={{ position: "absolute", left: cx - w / 2, top, width: w, height: h, transformOrigin: "50% 0", transform: "scaleY(" + mix(drop, 0.12, 1).toFixed(4) + ")" }}>
                      <Cloth w={w} h={h} m={m} foot={foot} />
                      <div style={{ position: "absolute", left: m, top: m, width: w - 2 * m, height: h - foot - m, boxShadow: "0 0 0 3px #B07A1E" }}><Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} /></div>
                    </div>
                  </Lay>
                </>
              );
            },
          } as Scene]
        : []),
      ...(data.brideParents || data.groomParents
        ? [{
            id: "families",
            label: "Families",
            duration: LEN.families,
            in: { kind: "fade" as const, dur: 800 },
            out: { kind: "fade" as const, dur: 700 },
            // Egrets cross the sky between the words and the roof.
            render: ({ t, W, H }) => (
              <>
                <Svg W={W} H={H}>
                  {range(6).map((i) => {
                    const x = S(-160, 700) + t * 0.2 - i * 92 + Math.abs(i - 2) * -30, y = S(H - 1080, 330) + Math.abs(i - 2) * 46 - t * 0.018 + Math.sin(t / 700 + i) * 6, f = Math.sin(t / 190 + i * 1.1);
                    return <g key={i} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + (0.9 - i * 0.04).toFixed(2) + ")"}><path d="M-52 6L-24 0M-24 -4C-6 -12 22 -10 34 -4C40 -14 52 -14 56 -6L74 -3L54 1C44 8 0 10 -24 -4Z" fill="#fff" stroke="#fff" strokeWidth={3} strokeLinejoin="round" /><path d={"M-10 -4Q-26 " + f1(-30 * f) + " -44 " + f1(-62 * f) + "Q0 " + f1(-46 * f) + " 20 -5Z"} fill="#F4F8F0" /><path d="M56 -7L76 -3L56 0Z" fill="#F0A92B" /></g>;
                  })}
                </Svg>
                <Words H={H} gap={S(20, 18)}>
                  {[[data.groomName, data.groomParents], [data.brideName, data.brideParents]].map(([n, par], i) => (
                    <React.Fragment key={i}>
                      {i ? <DiamondRule t={t} start={900} width={S(300, 320)} color={theme.line} /> : null}
                      <div>{head(n, nameSize([data.groomName, data.brideName], S(104, 98), S(900, 790)), t, 200 + i * 700, theme.accent)}{par ? text(par, S(44, 40), t, 600 + i * 700) : null}</div>
                    </React.Fragment>
                  ))}
                </Words>
              </>
            ),
          } as Scene]
        : []),
      {
        id: "date",
        label: "Muhurtham",
        duration: LEN.date,
        in: { kind: "fade", dur: 700 },
        out: { kind: "fade", dur: 800 },
        render: ({ t: now, W, H }) => {
          const t = now - 450; // the families are gone first
          const R = S(490, 430), x = S(W / 2, 480), y = S(150 + (H - 1290) / 2 + 170, 540), d = dateParts(data.weddingDate), tm = prettyTime(data.weddingTime), dark = "#5A1230", c = tw(t, 0, 800, E.outCubic);
          const line2 = (s: string, size: number, start: number, more?: React.CSSProperties) => <div style={{ fontFamily: theme.fontBody, color: dark, fontSize: size, lineHeight: 1.3, ...rise(t, { start, dur: 800, dist: 16 }), ...more }}>{s}</div>;
          return (
            <>
              <svg width={R * 2.1} height={R * 2.1} viewBox="-1050 -1050 2100 2100" style={{ position: "absolute", left: x - R * 1.05, top: y - R * 1.05, overflow: "visible" }}>
                <circle cy={16} r={mix(tw(t, 300, 3600, E.inOutQuad), 610, 1010)} fill="#000" opacity={0.2 * c} />
                <circle r={606 * c} fill="#FFF9E6" /><circle r={576 * c} fill="none" stroke="#E9D9AE" strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" />
                {RINGS.map((_, i) => <LaidRing key={i} i={i} n={Math.round(48 * tw(t, 250 + i * 480, 1050, E.inOutQuad))} />)}
                {/* the petals still falling into place */}
                {range(18).map((i) => { const q = clamp((t - 200 - i * 170) / 700); if (!q || q >= 1) return null; const a = rnd(i, 1, 6) * 6.28, r = 620 + rnd(i, 2, 6) * 340; return <ellipse key={i} cx={f1(Math.sin(a) * r)} cy={f1(-Math.cos(a) * r - (1 - q) * 420)} rx={20} ry={11} transform={"rotate(" + f1(q * 200 + i * 40) + " " + f1(Math.sin(a) * r) + " " + f1(-Math.cos(a) * r - (1 - q) * 420) + ")"} fill={["#FFC93A", "#F47B20", "#E23D77", "#fff"][i % 4]} opacity={q < 0.2 ? q * 5 : 1} />; })}
              </svg>
              <div style={{ position: "absolute", left: x - R * 0.56, top: y - R * 0.56, width: R * 1.12, height: R * 1.12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                {data.muhurthamLabel ? <div style={{ fontFamily: theme.fontDisplay, color: "#A3124A", fontSize: nameSize([data.muhurthamLabel], S(58, 52), R * 0.92), lineHeight: 1.45, ...rise(t, { start: 450, dur: 900, dist: 18 }) }}>{data.muhurthamLabel}</div> : null}
                {line2(d.weekday, S(42, 38), 700)}
                <div style={{ fontFamily: theme.fontDisplay, color: "#A3124A", fontSize: S(180, 158), lineHeight: 1.08, ...rise(t, { start: 850, dur: 1000, dist: 30 }) }}>{Number(d.day)}</div>
                {line2(d.month + " " + d.year, S(52, 46), 1200)}
                {tm ? line2(tm, S(46, 42), 1500, { color: "#17603A" }) : null}
              </div>
            </>
          );
        },
      },
      {
        id: "venue",
        label: "Venue",
        duration: LEN.venue,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => {
          const up = tw(t, 0, 1500, E.outCubic), big = String(data.venueName ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0], addr = lines(data.venueAddress), long = addr.join("").length > 60 || String(data.venueName).length > 26;
          return (
            <>
              <Lay style={{ transform: "translateY(" + f1((1 - up) * 160) + "px)" }}>
                <Ghat W={W} h={S(200, 130)} p={p} />
                <Svg W={W} H={H}>
                  <Standing x={S(214, 1128)} y={H - S(84, 44)} s={S(0.8, 0.8)} t={t} i={0} silk="#C61F4E" silk2="#F0B32E" night={p.night} />
                  <Standing x={S(866, 1662)} y={H - S(84, 44)} s={S(0.8, 0.8)} t={t} i={1} silk="#15795A" silk2="#E8457C" night={p.night} />
                </Svg>
              </Lay>
              <Words H={H} gap={S(14, 12)}>
                {data.venueLabel ? <div style={{ fontFamily: theme.fontDisplay, color: theme.accent, fontSize: S(60, 56), lineHeight: 1.5, ...fade(t, { start: 200, dur: 800 }) }}>{data.venueLabel}</div> : null}
                {head(data.venueName, Math.min(nameSize([big], S(long ? 84 : 104, long ? 68 : 90), S(940, 790)), S(104, 96)), t, 400)}
                <div>{addr.map((l, i) => <React.Fragment key={i}>{text(l, S(46, 44), t, 1000 + i * 160)}</React.Fragment>)}</div>
              </Words>
            </>
          );
        },
      },
      {
        id: "close",
        label: "Closing",
        duration: LEN.close,
        in: { kind: "fade", dur: 900 },
        // Evening and the lamps are in the backdrop.
        render: ({ t, H }) => (
          <Words H={H} gap={S(24, 20)}>
            {head(data.closingLine, nameSize([data.closingLine], S(156, 140), S(940, 790)), t, 500, theme.accent)}
            <DiamondRule t={t} start={1300} width={S(340, 360)} color={theme.line} />
            {head(data.groomName + " & " + data.brideName, nameSize([data.groomName + " & " + data.brideName], S(84, 78), S(940, 790)), t, 1500)}
            {data.rsvp ? text(data.rsvp, S(44, 42), t, 2200) : null}
          </Words>
        ),
      },
    ];
    return scenes;
  },
};
