import React from "react";
import type { EventItem, Scene, Theme } from "../../types";
import type { Art } from "../art";
import { E, clamp, fade, mix, rise, tw } from "../../anim";
import { DiamondRule, Petals, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, lines } from "@/components/blocks";
import { Chhatri, CoupleFromBehind, Dome, Stars, type Stone } from "@/components/illustrated";
import { cusp, f1, nameSize, rnd } from "@/lib/draw";

/* Shaadi Yatra, "the wedding journey" (2026-12-24): every function in one invitation, told as a walk down one street of an
   old city. The camera starts at the city gate at sunrise and travels to the right; each function has its own building
   (picked from its name) where the camera stops while the details stand in the sky, and the light changes on the way:
   morning for the Haldi, stars over the mandap, fireworks at the end. A baraat walks along at the bottom through every
   scene and ties it together (small figures without faces; the groom's is behind his sehra).
   `plan()` is the one timetable: build() makes the scenes from it and the backdrop moves the camera by it. A building is
   painted in the light of the moment the camera reaches it, so nothing on the street has to be re-coloured per frame. */

/* ------------------------------------------------------------------ *
 * Colours. A palette holds the street in daylight and the sky at seven moments; `tint` is the night's shadow.
 * ------------------------------------------------------------------ */
type Paint = {
  walls: [string, string, string][]; trim: string; pane: string; cloth: string; cloth2: string; leaf: string; leaf2: string; road: string; road2: string;
  far: string; tint: string; tints: number[]; lamps: number[]; sky: string[][]; stars: number; dark: string; darkSoft: string; darkAccent: string; alwaysDark?: boolean;
};
const KEYS = [0, 0.15, 0.3, 0.46, 0.62, 0.8, 1]; // sunrise, early, day, golden afternoon, dusk, night, late night
const PAINT: Record<string, Paint> = {
  jaipur: {
    walls: [["#FFC7A6", "#EE8A72", "#B4475A"], ["#FFD79A", "#F2A354", "#BC5B3C"], ["#FBB4B0", "#DF6C7B", "#98305A"]],
    trim: "#FFF1D6", pane: "#7A2A48", cloth: "#C2185B", cloth2: "#F6A821", leaf: "#2F7D5B", leaf2: "#5FA974", road: "#F0B98C", road2: "#B86A55", far: "#C9566A", tint: "#320B33",
    tints: [0.12, 0.08, 0, 0.05, 0.34, 0.52, 0.56], lamps: [1, 0, 0, 0, 1, 1, 1],
    sky: [["#A92353", "#E4574F", "#FF9A5C", "#FFDC97"], ["#F79A82", "#FBB994", "#FFD9A8", "#FFEFC8"], ["#79CBC8", "#B4E0D0", "#F8E8C2", "#FFE6B8"], ["#F8AE55", "#FBC474", "#FEDC9C", "#FFF1C6"], ["#5A1244", "#A8264F", "#EC6240", "#FFB858"], ["#1C0A2B", "#4B1039", "#97293F", "#E57238"], ["#10061B", "#300B31", "#6D1939", "#C64E30"]],
    stars: 1, dark: "#4A0D22", darkSoft: "#6E2233", darkAccent: "#A3123F",
  },
  jodhpur: {
    walls: [["#BFE0F7", "#6FA9DE", "#2F62A6"], ["#DCEBF7", "#9DBFE3", "#4F78B4"], ["#8FC1EE", "#4483C6", "#1F4A8C"]],
    trim: "#FFFFFF", pane: "#1D3470", cloth: "#D2436B", cloth2: "#F7B733", leaf: "#2E7C6B", leaf2: "#5DAA8C", road: "#E3CDB4", road2: "#8C8FB4", far: "#6C86C6", tint: "#0B1140",
    tints: [0.13, 0.08, 0, 0.05, 0.36, 0.54, 0.58], lamps: [1, 0, 0, 0, 1, 1, 1],
    sky: [["#1D3585", "#4F69BE", "#A9A9DC", "#FFD3A8"], ["#8FAFE4", "#B7CBEE", "#E3E3F0", "#FFEBCF"], ["#7CC3EC", "#AEDCF3", "#DDF1F6", "#FFF3D9"], ["#F6C27C", "#F8D29A", "#FAE3BE", "#FFF3DA"], ["#1D2468", "#4A4298", "#B0629C", "#FFAF78"], ["#0A1036", "#18235F", "#3C4592", "#A9739F"], ["#050922", "#0E1645", "#28367E", "#74609C"]],
    stars: 1, dark: "#14224F", darkSoft: "#33447A", darkAccent: "#A8244F",
  },
  bagh: {
    walls: [["#FFF0C2", "#EBC87F", "#A57A3C"], ["#E3EFC9", "#A9C78E", "#557F5B"], ["#FFE2A0", "#E0AC52", "#95602C"]],
    trim: "#FFFBE8", pane: "#1F4B3D", cloth: "#0F6B50", cloth2: "#E9B43A", leaf: "#1F6B4B", leaf2: "#58A06A", road: "#E9D3A0", road2: "#8E8A58", far: "#5E9478", tint: "#04241F",
    tints: [0.12, 0.08, 0, 0.05, 0.36, 0.54, 0.58], lamps: [1, 0, 0, 0, 1, 1, 1],
    sky: [["#0C4F43", "#36866A", "#A6C788", "#FFE6A0"], ["#9CCFAE", "#C0DFBB", "#E8EFC8", "#FFF3CC"], ["#A5DBCB", "#C9E9D4", "#EDF4D6", "#FFF3CC"], ["#F0CB68", "#F4D888", "#F8E6B0", "#FFF6D8"], ["#0A3A35", "#2A6449", "#B5964A", "#FFD27A"], ["#051E1C", "#0B3731", "#2A6148", "#CB9D4B"], ["#03110E", "#07251E", "#164836", "#96803E"]],
    stars: 1, dark: "#12382D", darkSoft: "#3A5B45", darkAccent: "#8A4A0C",
  },
  subah: {
    walls: [["#FFFAF0", "#F6DFC2", "#D0A07E"], ["#FFF0D8", "#F3CFA2", "#C98C62"], ["#FDEBE2", "#EFC4B2", "#C58878"]],
    trim: "#FFFFFF", pane: "#A8685A", cloth: "#D0455A", cloth2: "#F2A93B", leaf: "#6C9A6A", leaf2: "#A2C08E", road: "#FBE6CB", road2: "#DDB391", far: "#E9B9A0", tint: "#B45A3C",
    tints: [0.04, 0, 0, 0.03, 0.08, 0.14, 0.18], lamps: [1, 0, 0, 0, 1, 1, 1],
    sky: [["#FFE9CC", "#FFDDBB", "#FFD0A8", "#FFF2D6"], ["#FFF3E0", "#FFEBD2", "#FFE0BE", "#FFF6E2"], ["#E9F3EE", "#F6F3E4", "#FFEFD6", "#FFF7E4"], ["#FFE9BE", "#FFE3B4", "#FFDCA8", "#FFF4DA"], ["#FFDCC0", "#FFCDAA", "#FFBD96", "#FFE6BE"], ["#FBD0B4", "#FBC2A2", "#FAAF8E", "#FFDDB0"], ["#F9C9B2", "#F9B9A0", "#F8A58A", "#FFD6A8"]],
    stars: 0, dark: "#521A24", darkSoft: "#7C3F40", darkAccent: "#A81F45", alwaysDark: true,
  },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.jaipur;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a: string, b: string, k: number) => {
  const x = rgb(a), y = rgb(b);
  return "#" + x.map((v, i) => Math.round(mix(clamp(k), v, y[i])).toString(16).padStart(2, "0")).join("");
};
/** Where a phase of the day falls between two of the KEYS. */
const between = (ph: number): [number, number] => {
  let i = 0;
  while (i < KEYS.length - 2 && ph > KEYS[i + 1]) i++;
  return [i, clamp((ph - KEYS[i]) / (KEYS[i + 1] - KEYS[i]))];
};
const at = (a: number[], ph: number) => { const [i, k] = between(ph); return mix(k, a[i], a[i + 1]); };
const isLight = (p: Paint, ph: number) => !!p.alwaysDark || (ph > 0.08 && ph < 0.55);
/** The words' colours against the sky of that moment. */
const inkAt = (theme: Theme, ph: number): Theme => {
  const p = paintOf(theme);
  return isLight(p, ph) ? { ...theme, ink: p.dark, soft: p.darkSoft, accent: p.darkAccent, line: p.darkAccent } : theme;
};

/** One wall colour of the street in the light of one moment. */
type Tone = Stone & { pane: string; cloth: string; cloth2: string; cream: string; leaf: string; leaf2: string; on: number };
const GLOW = "#FFD98A";
const toneOf = (p: Paint, wall: number, ph: number): Tone => {
  const k = at(p.tints, ph), on = at(p.lamps, ph);
  const d = (c: string, m = 1) => hex(c, p.tint, k * m);
  const [lit, stone, shade] = p.walls[wall % 3];
  return { lit: d(lit, 0.85), stone: d(stone), shade: d(shade), trim: d(p.trim, 0.6), pane: hex(d(p.pane), GLOW, on), cloth: d(p.cloth, 0.6), cloth2: d(p.cloth2, 0.4), cream: d("#FFF4DC", 0.5), leaf: d(p.leaf), leaf2: d(p.leaf2), glow: hex(d(p.pane), GLOW, on), on };
};

/* ------------------------------------------------------------------ *
 * The timetable
 * ------------------------------------------------------------------ */
type Kind = "gate" | "banner" | "haveli" | "wall" | "haldi" | "mehendi" | "sangeet" | "ring" | "baraat" | "mandap" | "canopy" | "hall" | "row" | "palace";
type Stop = { id: string; kind: Kind; dur: number; ph: number; start: number; ev?: EventItem };

/** The building and the light for a function, from its name; its real hour wins over the name's usual one. */
const siteOf = (ev: EventItem, i: number, n: number): [Kind, number] => {
  const s = ev.name.toLowerCase();
  const usual: [Kind, number] =
    /haldi|turmeric|pithi|ubtan|maiyan|vatna|halad|mangal ?snan/.test(s) ? ["haldi", 0.3]
    : /me?he?n?di|henna/.test(s) ? ["mehendi", 0.46]
    : /brunch|breakfast|lunch|high tea/.test(s) ? ["haveli", 0.3]
    : /recep|dinner|gala|bhoj/.test(s) ? ["hall", 0.92]
    : /sangeet|cocktail|dance|party|\bdj\b|garba|dandiya|jaago|bachelor|music/.test(s) ? ["sangeet", 0.62]
    : /\brings?\b|engage|sagai|roka|mangni|kurmai|shagun|tilak|misri|sakhar/.test(s) ? ["ring", 0.46]
    : /bara+t|ghurchari|\bjanj\b|sehra|milni/.test(s) ? ["baraat", 0.62]
    : /anand|laa?va+n|nikah|church|matrimony/.test(s) ? ["canopy", 0.3] // no fire at these
    : /wedding|phera|shaadi|shadi|vivah|lagna|kalyan|mandap|muhurt|marriage/.test(s) ? ["mandap", 0.8]
    : ["haveli", [0.3, 0.46, 0.62, 0.8, 0.92][Math.min(4, Math.floor(((i + 0.5) / n) * 5))]];
  const h = parseInt(ev.time ?? "", 10);
  return isNaN(h) ? usual : [usual[0], h >= 4 && h < 12 ? 0.3 : h >= 12 && h < 17 ? 0.46 : Math.max(0.62, usual[1])];
};
const OUT = 700; // every scene but the last fades out over this, while the next one starts
const eventsOf = (d: Record<string, any>): EventItem[] => (Array.isArray(d.events) ? d.events : []).filter((e: EventItem) => e && e.name).slice(0, 8);

function plan(d: Record<string, any>): Stop[] {
  const evs = eventsOf(d), n = evs.length, photo = !!d.photo?.src;
  const s: Omit<Stop, "start">[] = [{ id: "title", kind: "gate", dur: 5000, ph: 0 }, { id: "names", kind: "banner", dur: 5200, ph: 0 }];
  if (d.brideParents || d.groomParents || lines(d.hosts).length) s.push({ id: "families", kind: "haveli", dur: 5000, ph: 0.15 });
  if (photo) s.push({ id: "photo", kind: "wall", dur: 3900, ph: 0.3 });
  evs.forEach((ev, i) => { const [kind, ph] = siteOf(ev, i, n); s.push({ id: "event-" + i, kind, dur: n > 5 ? 4400 : 4800, ph, ev }); });
  if (n > 1) s.push({ id: "overview", kind: "row", dur: 5400 + n * 250, ph: 0.92 });
  s.push({ id: "close", kind: "palace", dur: 6400, ph: 1 });
  let c = 0;
  return s.map((x) => {
    const start = c;
    // buildTimeline (lib/project.ts, PHOTO_EXTRA_MS) keeps these two on screen longer when there is a photo
    c += x.dur + (photo && /^(names|photo)$/.test(x.id) ? 2500 : 0) - OUT;
    return { ...x, start };
  });
}

/** Sizes of the world: g = the foot of the houses, D = from one stop to the next, k = their scale, f = a figure's scale. */
const world = (W: number, H: number, v: boolean) => ({ g: H - (v ? 385 : 250), D: v ? 1380 : 1920, k: v ? 1 : 0.9, f: v ? 1.12 : 0.86, feet: H - (v ? 82 : 26) });
/** Where on the screen a stop stands: in the middle, or on the right beside its words in 16:9. */
const focus = (s: Stop, W: number, v: boolean) => (v || s.kind === "banner" || s.kind === "wall" || s.kind === "row" ? W / 2 : 1385);

const TRAVEL = 1900;
/** Camera, light and the baraat's front man at time T. */
function camera(stops: Stop[], T: number, W: number, v: boolean) {
  const { D } = world(W, 0, v);
  const n = stops.length;
  const xs = stops.map((s, i) => i * D - focus(s, W, v));
  let i = 0;
  while (i < n - 1 && T >= stops[i + 1].start - 250) i++;
  const p = i ? tw(T, stops[i].start - 250, TRAVEL, E.inOutCubic) : 1;
  const from = Math.max(0, i - 1);
  // the baraat walks forward while the camera rests, and the camera gains on it while it travels
  const c = (k: number) => mix(n > 1 ? k / (n - 1) : 0, v ? 640 : 1560, v ? 3240 : 3780);
  const rest = 140, a = (k: number) => (k ? stops[k].start - 250 + TRAVEL : 3600), b = (k: number) => (k < n - 1 ? stops[k + 1].start - 250 : stops[k].start + stops[k].dur);
  const half = (k: number) => (rest * (b(k) - a(k))) / 2000;
  let F: number;
  if (T >= a(i)) F = c(i) - half(i) + (rest * (T - a(i))) / 1000;
  else if (!i) F = mix(T / 3600, -120, c(0) - half(0));
  else {
    const q = (T - b(i - 1)) / TRAVEL, m = (rest * TRAVEL) / 1000, p0 = c(i - 1) + half(i - 1), p1 = c(i) - half(i);
    const q2 = q * q, q3 = q2 * q;
    F = (2 * q3 - 3 * q2 + 1) * p0 + (q3 - 2 * q2 + q) * m + (3 * q2 - 2 * q3) * p1 + (q3 - q2) * m;
  }
  return { x: mix(p, xs[from], xs[i]), ph: mix(p, stops[from].ph, stops[i].ph), i, p, front: F, xs };
}

/* ------------------------------------------------------------------ *
 * Small parts every building uses. y = 0 is the ground, x = 0 the middle.
 * ------------------------------------------------------------------ */
const sag = (x1: number, y1: number, x2: number, y2: number, s: number) => `M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + s * 2)} ${f1(x2)} ${f1(y2)}`;
const swags = (x1: number, x2: number, y: number, n: number, s: number) => Array.from({ length: n }, (_, i) => sag(mix(i / n, x1, x2), y, mix((i + 1) / n, x1, x2), y, s)).join("");
/** A string of marigolds along a path: round dashes, so a whole string is two elements. */
function Mala({ d, r = 9, a = "#F28A1E", b = "#FFC233" }: { d: string; r?: number; a?: string; b?: string }) {
  const s = { d, fill: "none", strokeWidth: r * 2, strokeLinecap: "round" as const, strokeDasharray: `0.1 ${f1(r * 3.3)}` };
  return <><path {...s} stroke={a} /><path {...s} stroke={b} strokeDashoffset={f1(r * 1.65)} /></>;
}
/** A string of bulbs. */
function Bulbs({ d, on, r = 4, gap = 26 }: { d: string; on: number; r?: number; gap?: number }) {
  const s = { d, fill: "none", strokeLinecap: "round" as const, strokeDasharray: `0.1 ${gap}` };
  return <><path d={d} fill="none" stroke="#4A2330" strokeWidth={1.5} strokeOpacity={0.5} />{on > 0.3 ? <path {...s} stroke="#FFC75A" strokeWidth={r * 5} strokeOpacity={0.28 * on} /> : null}<path {...s} stroke={hex("#FFF3D2", "#FFF6D0", on)} strokeWidth={r * 2} /></>;
}
function Defs({ id, c }: { id: string; c: Tone }) {
  return (
    <defs>
      <linearGradient id={id + "-w"} x1="0" y1="0" x2="1" y2="0.7"><stop offset="0" stopColor={c.lit} /><stop offset="0.5" stopColor={c.stone} /><stop offset="1" stopColor={c.shade} /></linearGradient>
      <linearGradient id={id + "-dome"} x1="0" y1="0" x2="1" y2="0.35"><stop offset="0.05" stopColor={c.trim} /><stop offset="0.45" stopColor={c.lit} /><stop offset="1" stopColor={c.shade} /></linearGradient>
      <linearGradient id={id + "-c"} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={hex(c.cloth, "#FFFFFF", 0.18)} /><stop offset="0.5" stopColor={c.cloth} /><stop offset="1" stopColor={hex(c.cloth, "#2A0520", 0.35)} /></linearGradient>
    </defs>
  );
}
/** A block of wall with cornices and a scalloped parapet. */
function Block({ x, w, h, id, c, y = 0, tooth = 24 }: { x: number; w: number; h: number; id: string; c: Tone; y?: number; tooth?: number }) {
  const n = Math.max(2, Math.round(w / tooth)), s = w / n, t = y - h;
  return (
    <g>
      <path d={Array.from({ length: n }, (_, i) => `M${f1(x + i * s + s * 0.12)} ${t}v${f1(-s * 0.4)}q${f1(s * 0.38)} ${f1(-s * 0.7)} ${f1(s * 0.76)} 0v${f1(s * 0.4)}z`).join("")} fill={c.lit} /><rect x={x} y={t} width={w} height={h} fill={`url(#${id}-w)`} />
      <path d={`M${x - 8} ${t}h${w + 16}v9h${-w - 16}z`} fill={c.trim} /><path d={`M${x} ${t + 20}h${w}v5h${-w}z`} fill={c.shade} fillOpacity={0.45} />
    </g>
  );
}
type W4 = [number, number, number, number];
/** Arched windows with their surrounds; [x, foot, width, height]. */
function Windows({ at: a, c }: { at: W4[]; c: Tone }) {
  return (
    <g>
      <path d={a.map(([x, y, w, h]) => cusp(x, y + 5, w + 16, h + 16)).join("")} fill={c.trim} /><path d={a.map(([x, y, w, h]) => cusp(x, y, w, h)).join("")} fill={c.pane} />
      <path d={a.map(([x, y, w, h]) => `M${x} ${y}v${f1(-h * 0.9)}M${f1(x - w / 2)} ${f1(y - h * 0.42)}h${w}`).join("")} stroke={c.shade} strokeWidth={3} strokeOpacity={0.7} /><path d={a.map(([x, y, w]) => `M${f1(x - w / 2 - 12)} ${y + 5}h${w + 24}v8h${-w - 24}z`).join("")} fill={c.lit} />
    </g>
  );
}
/** A carved balcony under a curved Bengal roof; y = the foot of its railing. */
function Jharokha({ x, y, w, id, c }: { x: number; y: number; w: number; id: string; c: Tone }) {
  const h = w * 1.16, t = y - h, r = w * 0.3;
  return (
    <g>
      <path d={`M${f1(x - w * 0.54)} ${y}Q${f1(x - w * 0.42)} ${f1(y + w * 0.2)} ${f1(x - w * 0.1)} ${f1(y + w * 0.32)}h${f1(w * 0.2)}Q${f1(x + w * 0.42)} ${f1(y + w * 0.2)} ${f1(x + w * 0.54)} ${y}z`} fill={c.shade} />
      <rect x={x - w * 0.46} y={t - w * 0.12} width={w * 0.92} height={h - r + w * 0.12} fill={c.lit} /><path d={[-0.3, 0, 0.3].map((k) => cusp(x + w * k, y - r, w * (k ? 0.2 : 0.28), h * (k ? 0.6 : 0.68))).join("")} fill={c.pane} />
      <rect x={x - w * 0.54} y={y - r} width={w * 1.08} height={r} fill={`url(#${id}-w)`} /><path d={Array.from({ length: 7 }, (_, i) => cusp(x + w * (-0.44 + i * 0.147), y - r * 0.14, w * 0.1, r * 0.62)).join("")} fill={c.shade} fillOpacity={0.6} />
      <path d={`M${f1(x - w * 0.57)} ${f1(y - r - 5)}h${f1(w * 1.14)}v8h${f1(-w * 1.14)}zM${f1(x - w * 0.57)} ${f1(y - 5)}h${f1(w * 1.14)}v8h${f1(-w * 1.14)}z`} fill={c.trim} />
      <path d={`M${f1(x - w * 0.64)} ${f1(t + w * 0.08)}Q${f1(x - w * 0.46)} ${f1(t - w * 0.02)} ${f1(x - w * 0.36)} ${f1(t - w * 0.16)}Q${x} ${f1(t - w * 0.5)} ${f1(x + w * 0.36)} ${f1(t - w * 0.16)}Q${f1(x + w * 0.46)} ${f1(t - w * 0.02)} ${f1(x + w * 0.64)} ${f1(t + w * 0.08)}Q${x} ${f1(t - w * 0.14)} ${f1(x - w * 0.64)} ${f1(t + w * 0.08)}z`} fill={`url(#${id}-dome)`} />
      <path d={[-0.2, 0, 0.2].map((k) => `M${f1(x + w * k)} ${f1(t - w * (k ? 0.24 : 0.32))}v${f1(-w * 0.12)}`).join("")} stroke={c.trim} strokeWidth={w * 0.03} strokeLinecap="round" />
    </g>
  );
}
/** The door of a house: steps, a cusped arch, the light of the hall behind. */
const Door = ({ x, w, h, c }: { x: number; w: number; h: number; c: Tone }) => (
  <g>
    <path d={cusp(x, 0, w + 44, h + 38)} fill={c.trim} /><path d={cusp(x, 0, w + 22, h + 20)} fill={c.shade} /><path d={cusp(x, 0, w, h)} fill={c.pane} /><path d={`M${x - w * 0.7} -8h${w * 1.4}v8h${-w * 1.4}zM${x - w * 0.82} 0h${w * 1.64}v9h${-w * 1.64}z`} fill={c.lit} />
  </g>
);
/** Painted flowers on a panel, as on the gates of Jaipur. */
const Fresco = ({ at: a, r, fill }: { at: [number, number][]; r: number; fill: string }) => (
  <path fill={fill} d={a.map(([x, y]) => [0, 1, 2, 3, 4, 5].map((i) => { const g = (i * Math.PI) / 3, X = x + Math.cos(g) * r, Y = y + Math.sin(g) * r; return `M${x} ${y}Q${f1(x + Math.cos(g + 0.6) * r * 0.8)} ${f1(y + Math.sin(g + 0.6) * r * 0.8)} ${f1(X)} ${f1(Y)}Q${f1(x + Math.cos(g - 0.6) * r * 0.8)} ${f1(y + Math.sin(g - 0.6) * r * 0.8)} ${x} ${y}`; }).join("")).join("")} />
);
/** A brass pot of marigolds. */
const Pot = ({ x, s, c }: { x: number; s: number; c: Tone }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <path d="M-34 -44C-46 -20 -30 0 -18 0H18C30 0 46 -20 34 -44Z" fill={c.cloth2} /><path d="M10 -44C24 -20 14 0 8 0H18C30 0 46 -20 34 -44Z" fill="#9A5418" fillOpacity={0.45} />
    <path d="M-48 -50C-52 -78 -26 -76 -22 -84C-14 -102 16 -102 22 -84C32 -78 52 -74 48 -50C20 -40 -20 -40 -48 -50Z" fill={c.leaf} /><Mala d="M-36 -56Q0 -46 36 -56M-20 -74Q0 -68 22 -74" r={11} />
  </g>
);

/* ------------------------------------------------------------------ *
 * The buildings: about 800 wide and up to 640 tall. Drawn once each.
 * ------------------------------------------------------------------ */
const row = (y: number, w: number, h: number, xs: number[]): W4[] => xs.map((x) => [x, y, w, h]);
const both = (f: (s: number) => React.ReactNode) => [-1, 1].map((s) => <React.Fragment key={s}>{f(s)}</React.Fragment>);

function Gate({ id, c, flags }: { id: string; c: Tone; flags?: boolean }) {
  return (
    <g>
      <Block x={-430} w={860} h={330} id={id} c={c} /><Windows at={row(-60, 46, 92, [-372, 372]).concat(row(-196, 40, 74, [-372, 372]))} c={c} />
      {both((s) => (
        <g>
          <rect x={s * 262 - 62} y={-470} width={124} height={470} fill={`url(#${id}-w)`} /><path d={[-470, -330, -180, -40].map((y) => `M${s * 262 - 70} ${y}h140v11h-140z`).join("")} fill={c.trim} />
          <path d={cusp(s * 262, -200, 70, 112) + cusp(s * 262, -350, 60, 96)} fill={c.trim} fillOpacity={0.9} /><path d={cusp(s * 262, -204, 54, 96) + cusp(s * 262, -354, 46, 80)} fill={c.pane} /><Fresco at={[[s * 262, -108]]} r={36} fill={c.cloth} />
          <Chhatri x={s * 262} y={-470} w={118} id={id} p={c} />
        </g>
      ))}
      <Block x={-190} w={380} h={500} id={id} c={c} tooth={27} /><path d="M-206 -424H206L192 -402H-192Z" fill={c.shade} fillOpacity={0.7} /><Windows at={row(-428, 34, 50, [-126, -76, 76, 126]).concat(row(-428, 44, 62, [0]))} c={c} /><Dome x={0} y={-524} r={66} id={id} p={c} />
      {both((s) => <Chhatri x={s * 146} y={-508} w={56} id={id} p={c} />)}
      <Fresco at={[[-136, -330], [136, -330], [-160, -250], [160, -250]]} r={24} fill={c.cloth} /><path d={cusp(0, 0, 292, 392)} fill={c.trim} /><path d={cusp(0, 0, 268, 372)} fill={c.cloth} /><path d={cusp(0, 0, 244, 354)} fill={c.pane} /><Mala d={swags(-190, 190, -396, 4, 15)} r={9} />
      {flags ? <Mala d={swags(-430, -200, -306, 3, 16) + swags(200, 430, -306, 3, 16)} r={9} /> : null}
    </g>
  );
}

function Haveli({ id, c, w = 720 }: { id: string; c: Tone; w?: number }) {
  const e = w / 2;
  return (
    <g>
      <Block x={-e} w={w} h={450} id={id} c={c} />
      {both((s) => <Chhatri x={s * (e - 62)} y={-462} w={92} id={id} p={c} />)}
      <Block x={-130} w={260} h={540} id={id} c={c} /><Dome x={0} y={-566} r={44} id={id} p={c} /><path d={`M${-e - 14} -190h${w + 28}l-16 20h${-w + 4}z`} fill={c.shade} fillOpacity={0.6} />
      <Windows at={row(-226, 56, 104, [-e + 60, -e + 146, e - 146, e - 60]).concat(row(-48, 56, 92, [-e + 60, -e + 146, e - 146, e - 60]), row(-372, 40, 58, [-e + 60, -e + 146, e - 146, e - 60]))} c={c} /><Jharokha x={0} y={-236} w={170} id={id} c={c} />
      <Fresco at={[[-104, -110], [104, -110]]} r={22} fill={c.cloth} /><Door x={0} w={104} h={158} c={c} /><Mala d={swags(-e, e, -432, 7, 17)} />
      {both((s) => <Pot x={s * 124} s={0.8} c={c} />)}
      <Bulbs d={swags(-e, e, -168, 9, 9)} on={c.on} />
    </g>
  );
}

function Haldi({ id, c, c2 }: { id: string; c: Tone; c2: Tone }) {
  return (
    <g>
      <Defs id={id + "b"} c={c2} /><Block x={-330} w={660} h={452} id={id + "b"} c={c2} /><Windows at={row(-306, 48, 88, [-282, -206, 206, 282])} c={c2} />
      {both((s) => <Chhatri x={s * 268} y={-464} w={96} id={id + "b"} p={c2} />)}
      <Block x={-420} w={840} h={250} id={id} c={c} /><Block x={-218} w={436} h={432} id={id} c={c} tooth={27} /><path d="M-250 -444Q-150 -470 -96 -520Q0 -610 96 -520Q150 -470 250 -444Q0 -500 -250 -444Z" fill={`url(#${id}-dome)`} />
      <path d="M0 -560v-44M-90 -520v-26M90 -520v-26" stroke={c.trim} strokeWidth={7} strokeLinecap="round" /><Fresco at={[[-172, -350], [172, -350]]} r={32} fill={c.cloth} /><path d={cusp(0, 0, 336, 384)} fill={c.trim} /><path d={cusp(0, 0, 308, 362)} fill={hex(c.cloth2, "#FFF0B0", 0.55)} />
      {/* the courtyard inside: a tulsi-green tree, the yellow awning, the low seat */}
      <path d="M-154 0V-40H154V0Z" fill={c.lit} /><path d="M-154 -40V-128H154V-40Z" fill={hex(c.lit, c.stone, 0.4)} /><path d={[-90, 0, 90].map((x) => cusp(x, -40, 54, 78)).join("")} fill={c.lit} />
      <path d="M-14 -120C-40 -110 -70 -130 -62 -158C-84 -176 -66 -212 -40 -208C-34 -240 34 -240 40 -208C66 -212 84 -176 62 -158C70 -130 40 -110 14 -120V-60H-14Z" fill={c.leaf2} /><path d="M-62 -34H62V-58Q0 -70 -62 -58Z M-54 -34V0H-42V-34Z M42 -34V0H54V-34Z" fill={c.cloth} />
      <path d="M-26 -60C-30 -84 30 -84 26 -60Z" fill="#FFC21C" />
      {/* drapes and the flower curtain */}
      {both((s) => (
        <g>
          <path d={`M${s * 154} -226C${s * 120} -250 ${s * 60} -300 ${s * 6} -322C${s * 30} -200 ${s * 92} -170 ${s * 122} -140L${s * 104} 0H${s * 154}Z`} fill="#FFC928" />
          <path d={`M${s * 40} -296C${s * 60} -210 ${s * 110} -190 ${s * 134} -140M${s * 90} -268C${s * 104} -220 ${s * 130} -190 ${s * 144} -150M${s * 128} -130V0`} stroke="#E08A14" strokeWidth={5} fill="none" strokeOpacity={0.7} />
          <path d={`M${s * 100} -146h${s * 54}v14h${s * -54}z`} fill={c.cloth} /><Mala d={`M${s * 186} -402V-60M${s * 206} -402V-120`} r={11} /><Windows at={[[s * 318, -58, 66, 124]]} c={c} /><Mala d={swags(s * 226, s * 420, -214, 3, 20)} r={11} /><Pot x={s * 206} s={1.25} c={c} />
          <Pot x={s * 392} s={0.95} c={c} />
        </g>
      ))}
      <Mala d={swags(-206, 206, -404, 5, 22)} r={12} /><Mala d={[-126, -84, -42, 0, 42, 84, 126].map((x, i) => `M${x} ${-268 - (3 - Math.abs(i - 3)) * 24}V${-196 - (3 - Math.abs(i - 3)) * 34}`).join("")} r={8} />
      {/* mango leaves over the door */}
      <path d={Array.from({ length: 15 }, (_, i) => `M${-196 + i * 28} -388q9 20 0 42q-9 -22 0 -42z`).join("")} fill={c.leaf} />
    </g>
  );
}

function Mehendi({ id, c }: { id: string; c: Tone }) {
  // the crown: small round masses of leaves over five big ones, darker below, lighter where the light falls
  const crown = (r0: number, dy: number, n: number, k: number) => [[-262, -400, 112], [-120, -492, 140], [76, -510, 136], [262, -412, 118], [6, -400, 140]].map(([x, y, R], j) => Array.from({ length: n }, (_, i) => { const g = (i / n) * 6.283 + j, q = R * k, r = r0 * (0.8 + rnd(i, j, 4) * 0.5), X = x + Math.cos(g) * q - dy * 0.4, Y = y + Math.sin(g) * q * 0.8 - dy; return `M${f1(X - r)} ${f1(Y)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(r * 2)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-r * 2)} 0`; }).join("")).join("");
  const jaali: [number, number][] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) jaali.push([-3 + i, j]);
  return (
    <g>
      <path d="M-250 0C-226 -130 -236 -220 -286 -330L-240 -306C-226 -350 -190 -400 -150 -420L-186 -290C-150 -330 -60 -350 0 -370C-90 -310 -150 -250 -160 -170C-166 -100 -150 -40 -130 0Z" fill={hex(c.shade, "#4A2A20", 0.7)} />
      <path d={crown(62, 0, 11, 0.78) + crown(120, 0, 1, 0)} fill={hex(c.leaf, "#0A2A22", 0.18)} /><path d={crown(50, 18, 9, 0.6) + crown(80, 14, 1, 0)} fill={c.leaf} /><path d={crown(34, 40, 7, 0.55)} fill={c.leaf2} /><path d={crown(17, 62, 6, 0.5)} fill={hex(c.leaf2, "#FFF2B8", 0.28)} />
      <Mala d={[-330, -210, -150, 60, 190, 320].map((x, i) => `M${x} ${-340 - (i % 3) * 18}v${70 + (i % 2) * 50}`).join("")} r={8} a="#FFF4E0" b={c.cloth} /><Block x={-420} w={840} h={196} id={id} c={c} />
      {/* pierced panels */}
      {[-318, 318].map((x) => (
        <g key={x}>
          <rect x={x - 82} y={-162} width={164} height={122} fill={c.trim} /><rect x={x - 74} y={-154} width={148} height={106} fill={c.pane} /><path d={jaali.map(([i, j]) => `M${x + i * 24.6 + 12} ${-150 + j * 34}l12 17l-12 17l-12 -17z`).join("")} fill="none" stroke={c.lit} strokeWidth={5} />
        </g>
      ))}
      {/* a gate with a round flowered top */}
      <Block x={-150} w={300} h={286} id={id} c={c} /><path d={cusp(0, 0, 216, 252)} fill={c.trim} /><path d={cusp(0, 0, 194, 236)} fill={hex(c.leaf2, "#FFF2C0", 0.4)} /><path d="M-97 0V-60C-70 -90 -50 -60 -30 -84C0 -110 30 -70 50 -88C70 -96 90 -70 97 -60V0Z" fill={c.leaf} />
      <Mala d="M-124 0V-150Q-120 -262 0 -300Q120 -262 124 -150V0" r={13} a={c.cloth} b="#FFE9D2" />
      {/* the seat for the henna: a mattress, bolsters and a tray */}
      <path d="M-394 -34H-176V0H-394Z" fill={`url(#${id}-c)`} /><path d="M-394 -34H-176V-26H-394Z" fill={c.cloth2} /><path d="M-392 -72h60a19 19 0 0 1 0 38h-60a19 19 0 0 1 0 -38zM-250 -72h60a19 19 0 0 1 0 38h-60a19 19 0 0 1 0 -38z" fill={c.cloth2} />
      <path d="M-392 -72v38M-332 -72v38M-250 -72v38M-190 -72v38" stroke={c.cloth} strokeWidth={5} /><Pot x={188} s={0.95} c={c} />
    </g>
  );
}

function Sangeet({ id, c }: { id: string; c: Tone }) {
  return (
    <g>
      <Block x={-420} w={840} h={470} id={id} c={c} /><Block x={-230} w={460} h={548} id={id} c={c} />
      {both((s) => <Chhatri x={s * 356} y={-482} w={100} id={id} p={c} />)}
      <Dome x={0} y={-574} r={50} id={id} p={c} />
      <defs>
        <radialGradient id={id + "-s"} cy="0.9" r="0.95"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.45" stopColor="#FF9A4A" /><stop offset="1" stopColor={hex(c.cloth, "#3A0730", 0.35)} /></radialGradient>
      </defs>
      <Windows at={row(-470 + 40, 40, 62, [-196, 196]).concat(row(-458, 44, 60, [-60, 0, 60]))} c={c} /><path d="M-306 0V-290Q-300 -392 0 -400Q300 -392 306 -290V0Z" fill={c.trim} /><path d="M-288 -40V-286Q-282 -374 0 -382Q282 -374 288 -286V-40Z" fill={`url(#${id}-s)`} />
      <path d="M-306 -46H306V0H-306Z" fill={hex(c.shade, "#2A0A1E", 0.3)} /><path d="M-306 -46H306V-36H-306Z" fill={c.cloth2} />
      {both((s) => (
        <g>
          <path d={`M${s * 288} -46V-286Q${s * 280} -372 ${s * 40} -381C${s * 60} -300 ${s * 190} -250 ${s * 214} -168L${s * 196} -46Z`} fill={`url(#${id}-c)`} />
          <path d={`M${s * 120} -372C${s * 140} -300 ${s * 220} -250 ${s * 236} -170V-46M${s * 200} -354C${s * 214} -290 ${s * 254} -250 ${s * 262} -170V-46`} stroke="#2A0520" strokeOpacity={0.35} strokeWidth={6} fill="none" /><path d={`M${s * 206} -178h${s * 80}v16h${s * -80}z`} fill={c.cloth2} />
          <Windows at={[[s * 364, -52, 54, 110], [s * 364, -232, 48, 88]]} c={c} />
        </g>
      ))}
      <path d={swags(-200, 200, -374, 4, 24) + "V-384H-200Z"} fill={c.cloth} /><Bulbs d="M-297 -10V-290Q-290 -384 0 -391Q290 -384 297 -290V-10" on={c.on} r={6} gap={27} /><Bulbs d="M-296 -22H296" on={c.on} r={7} gap={42} /><Bulbs d={swags(-420, 420, -446, 8, 13)} on={c.on} />
    </g>
  );
}

function Ring({ id, c }: { id: string; c: Tone }) {
  return (
    <g>
      <Block x={-360} w={720} h={440} id={id} c={c} />
      {both((s) => <Chhatri x={s * 298} y={-452} w={100} id={id} p={c} />)}
      <Windows at={row(-70, 60, 110, [-286, -196, 196, 286]).concat(row(-262, 56, 104, [-292, 292]))} c={c} /><path d="M-374 -196H374L358 -176H-358Z" fill={c.shade} fillOpacity={0.6} /><Jharokha x={0} y={-176} w={318} id={id} c={c} />
      {/* the two of them at the balcony: outlines against the light */}
      <path d={cusp(0, -272, 92, 236)} fill="#FFE3A0" />
      <g fill="#4A1428">
        <path d="M-44 -272V-352Q-42 -376 -26 -378V-388A17 17 0 1 1 -8 -388V-378Q8 -374 8 -350V-272Z" /><path d="M-38 -396Q-40 -422 -16 -422Q8 -420 6 -396Q-16 -406 -38 -396Z" fill="#8E1F3C" />
        <path d="M10 -272L14 -340Q20 -358 28 -360C16 -378 20 -404 38 -404C56 -404 62 -384 58 -366C72 -340 72 -300 76 -272Z" fill="#7A1A38" />
      </g>
      <path d={Array.from({ length: 9 }, (_, i) => cusp(-140 + i * 35, -190, 24, 60)).join("")} fill={c.shade} fillOpacity={0.5} /><Mala d={swags(-181, 181, -272, 4, 20)} r={12} a="#E2486B" b="#FFE3DC" /><Mala d="M-181 -272V-150M181 -272V-150" r={11} a="#E2486B" b="#FFE3DC" />
      <Door x={0} w={92} h={112} c={c} /><Mala d={swags(-360, -190, -420, 2, 20) + swags(190, 360, -420, 2, 20)} a="#E2486B" b="#FFE3DC" /><Bulbs d={swags(-360, 360, -176, 8, 14)} on={c.on} />
      {both((s) => <Pot x={s * 120} s={1.05} c={c} />)}
    </g>
  );
}

function Mandap({ id, c, fire }: { id: string; c: Tone; fire: boolean }) {
  const pink = "#F06A86";
  return (
    <g>
      {/* a low garden wall with lamps behind it */}
      <Block x={-430} w={860} h={130} id={id} c={c} /><Bulbs d={swags(-430, 430, -150, 7, -10)} on={c.on} />
      {/* back curtain of flowers */}
      <path d="M-236 -40V-430H236V-40Z" fill={hex(c.cloth, "#2A0520", 0.25)} fillOpacity={0.55} /><Mala d={Array.from({ length: 13 }, (_, i) => `M${-216 + i * 36} -430V${-190 - Math.abs(i - 6) * -22 - (i % 2) * 30}`).join("")} r={8} a="#FFF6E2" b={pink} />
      <path d="M-240 -430H-216V-40H-240ZM216 -430H240V-40H216Z" fill={c.stone} />
      {/* roof: a cloth dome with a scalloped valance */}
      <path d="M-300 -432C-280 -500 -170 -520 -120 -560Q-60 -604 0 -640Q60 -604 120 -560C170 -520 280 -500 300 -432Z" fill={`url(#${id}-c)`} />
      <path d="M0 -640C-40 -580 -90 -520 -110 -432M0 -640C40 -580 90 -520 110 -432M0 -640V-432" stroke={c.cloth2} strokeWidth={6} fill="none" strokeOpacity={0.85} /><path d="M0 -636V-676" stroke={c.cloth2} strokeWidth={8} strokeLinecap="round" /><circle cy={-650} r={12} fill={c.cloth2} />
      <path d={`M-306 -440H306V-420${Array.from({ length: 12 }, (_, i) => `q-12.8 40 -25.5 40t-25.5 -40`).join("")}Z`} fill={c.cloth2} /><Mala d="M-306 -436H306" r={13} a={pink} b="#FFF1DC" /><Mala d={swags(-286, 286, -414, 4, 34)} r={11} a="#F28A1E" b="#FFC233" />
      {/* platform */}
      <path d="M-330 -46H330V0H-330Z" fill={`url(#${id}-w)`} /><path d="M-338 -52H338V-42H-338Z" fill={c.trim} /><path d="M-120 -26H120V0H-120Z" fill={c.lit} /><Mala d={swags(-330, -124, -40, 4, 12) + swags(124, 330, -40, 4, 12)} r={7} />
      {/* front pillars wrapped in flowers, plantain leaves at their feet */}
      {both((s) => (
        <g>
          <path d={`M${s * 270 - 17} -430h34v384h-34z`} fill={c.trim} />
          <Mala d={`M${s * 270 - 14} -424${Array.from({ length: 6 }, (_, i) => `q${i % 2 ? -28 : 28} 32 0 62`).join("")}M${s * 270 + 14} -424${Array.from({ length: 6 }, (_, i) => `q${i % 2 ? 28 : -28} 32 0 62`).join("")}`} r={10} a={pink} b="#FFF1DC" />
          <path d={`M${s * 300} -46C${s * 296} -150 ${s * 330} -220 ${s * 384} -256C${s * 390} -180 ${s * 352} -90 ${s * 312} -46ZM${s * 306} -46C${s * 330} -110 ${s * 380} -140 ${s * 428} -140C${s * 412} -90 ${s * 360} -54 ${s * 316} -46Z`} fill={c.leaf} />
          <path d={`M${s * 306} -50C${s * 306} -140 ${s * 340} -210 ${s * 380} -246M${s * 312} -50C${s * 340} -100 ${s * 380} -126 ${s * 420} -134`} stroke={c.leaf2} strokeWidth={5} fill="none" />
          {fire ? (
            <g transform={`translate(${s * 196} -52)`}>
              {/* stacked clay pots, as in the chori of a North Indian mandap */}
              {[[34, 0], [27, -48], [20, -86]].map(([r, y], i) => <path key={i} d={`M${-r * 0.6} ${y}C${-r * 1.4} ${y - r * 0.5} ${-r} ${f1(y - r * 1.36)} ${-r * 0.5} ${f1(y - r * 1.4)}H${r * 0.5}C${r} ${f1(y - r * 1.36)} ${r * 1.4} ${y - r * 0.5} ${r * 0.6} ${y}Z`} fill={i === 1 ? c.cloth2 : hex(c.cloth, "#C8552A", 0.7)} />)}
              <path d="M-36 -22H36M-29 -66H29" stroke="#FFF1DC" strokeWidth={4} strokeDasharray="7 6" />
            </g>
          ) : (
            <g transform={`translate(${s * 190} -46)`}><Pot x={0} s={1.1} c={c} /></g>
          )}
        </g>
      ))}
      {fire ? (
        <g>
          <path d="M-122 -52h70v-40q-35 -14 -70 0zM52 -52h70v-40q-35 -14 -70 0z" fill={c.cloth} /><path d="M-126 -96h78v10h-78zM48 -96h78v10h-78z" fill={c.cloth2} /><path d="M-46 -52H46L36 -86H-36ZM-52 -94H52V-84H-52Z" fill="#A8482A" /><path d="M-52 -94H52V-89H-52Z" fill="#F0A24A" />
        </g>
      ) : (
        <path d="M-120 -52H120V-84Q0 -104 -120 -84Z" fill={`url(#${id}-c)`} />
      )}
    </g>
  );
}

function Hall({ id, c, all }: { id: string; c: Tone; all?: boolean }) {
  const xs = [-318, -210, 210, 318];
  const chandelier = (x: number, y: number, s: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -70V0M-40 0Q0 26 40 0M-26 -14Q0 6 26 -14" stroke="#B8741E" strokeWidth={5} fill="none" /><path d="M-40 -12V0M-20 -4V10M0 0V14M20 -4V10M40 -12V0" stroke="#FFFBE6" strokeWidth={9} strokeLinecap="round" />
      <path d="M-22 20L0 52L22 20" fill="none" stroke="#FFF6D0" strokeWidth={5} strokeDasharray="1 8" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <Block x={-430} w={860} h={400} id={id} c={c} />
      {both((s) => <Dome x={s * 372} y={-424} r={42} id={id} p={c} />)}
      <Block x={-150} w={300} h={478} id={id} c={c} tooth={27} /><Dome x={0} y={-502} r={78} id={id} p={c} />
      {both((s) => <Chhatri x={s * 118} y={-488} w={60} id={id} p={c} />)}
      <Windows at={row(-52, 78, 170, xs).concat(row(-262, 56, 84, xs), row(-392, 34, 48, [-90, -45, 45, 90]))} c={c} /><path d="M-444 -240H444L428 -220H-428Z" fill={c.trim} />
      {xs.map((x) => chandelier(x, -150, 0.62))}
      <path d={cusp(0, -30, 220, 336)} fill={c.trim} /><path d={cusp(0, -30, 194, 314)} fill={hex(c.pane, "#FFF0C0", 0.35)} /><path d="M-97 -30V-200C-70 -190 -66 -120 -80 -30ZM97 -30V-200C70 -190 66 -120 80 -30Z" fill={c.cloth} />
      {chandelier(0, -190, 1.15)}
      <path d="M-170 -30H170V-15H-170ZM-196 -15H196V0H-196Z" fill={c.lit} /><path d="M-56 -30H56L82 0H-82Z" fill={c.cloth} /><path d="M-56 -30L-82 0M56 -30L82 0" stroke={c.cloth2} strokeWidth={5} />
      {/* a curtain of fairy lights down the front */}
      <Bulbs d={Array.from({ length: 13 }, (_, i) => { const x = -420 + i * 70; return Math.abs(x) < 150 ? "" : `M${x} -386v${110 + (i % 3) * 46}`; }).join("")} on={c.on} r={3.6} gap={19} />
      <Bulbs d={swags(-150, 150, -470, 3, 14) + swags(-430, -150, -392, 3, 14) + swags(150, 430, -392, 3, 14)} on={c.on} r={4.4} gap={20} />
      {all ? <Mala d={swags(-430, 430, -214, 9, 18)} /> : null}
      {both((s) => <Pot x={s * 226} s={1.15} c={c} />)}
    </g>
  );
}

/** The wall the photo hangs on. */
function PhotoWall({ id, c, h }: { id: string; c: Tone; h: number }) {
  return (
    <g>
      <Block x={-500} w={1000} h={h} id={id} c={c} tooth={30} /><path d={`M-500 ${-h + 40}h1000v14h-1000z`} fill={c.cloth} fillOpacity={0.7} />
      {both((s) => (
        <g>
          <Chhatri x={s * 400} y={-h - 12} w={120} id={id} p={c} /><Windows at={[-60, -260, -460, -660, -860].filter((y) => y > -h + 230).map((y) => [s * 452, y, 48, 96] as W4)} c={c} />
        </g>
      ))}
      <Mala d={swags(-500, 500, -h + 70, 7, 26)} r={12} />
    </g>
  );
}

const Building = React.memo(function Building({ kind, id, pal, ph, h = 0 }: { kind: Kind; id: string; pal: string; ph: number; h?: number }) {
  const p = PAINT[pal];
  const wall = ({ gate: 0, haveli: 1, wall: 2, haldi: 1, mehendi: 0, sangeet: 2, ring: 2, baraat: 1, mandap: 1, canopy: 1, hall: 0, palace: 2 } as Record<string, number>)[kind] ?? 0;
  const c = toneOf(p, wall, ph);
  return (
    <g>
      <Defs id={id} c={c} />
      {kind === "gate" || kind === "baraat" ? <Gate id={id} c={c} flags={kind === "baraat"} />
      : kind === "haldi" ? <Haldi id={id} c={c} c2={toneOf(p, 0, ph)} />
      : kind === "mehendi" ? <Mehendi id={id} c={c} />
      : kind === "sangeet" ? <Sangeet id={id} c={c} />
      : kind === "ring" ? <Ring id={id} c={c} />
      : kind === "mandap" || kind === "canopy" ? <Mandap id={id} c={c} fire={kind === "mandap"} />
      : kind === "hall" || kind === "palace" ? <Hall id={id} c={c} all={kind === "palace"} />
      : kind === "wall" ? <PhotoWall id={id} c={c} h={h} />
      : <Haveli id={id} c={c} />}
    </g>
  );
});

/** The ordinary houses between two stops: x0 to x1, low ones in 16:9 where the words stand above them. */
const Houses = React.memo(function Houses({ n, x0, x1, low, id, pal, ph }: { n: number; x0: number; x1: number; low: boolean; id: string; pal: string; ph: number }) {
  const p = PAINT[pal];
  const cnt = Math.max(1, Math.round((x1 - x0) / 168)), w = (x1 - x0) / cnt;
  const tones = [0, 1, 2].map((i) => toneOf(p, i, ph));
  const hs = Array.from({ length: cnt }, (_, i) => (low ? 120 + rnd(i, n, 3) * 70 : 250 + rnd(i, n, 3) * 210));
  return (
    <g>
      {tones.map((c, i) => <Defs key={i} id={id + i} c={c} />)}
      {hs.map((h, i) => {
        const k = (i + n) % 3, c = tones[k], x = x0 + i * w, m = x + w / 2, floors = Math.max(1, Math.floor((h - 100) / 118));
        const shop = rnd(i, n, 9) > 0.4;
        return (
          <g key={i}>
            <Block x={x} w={w} h={h} id={id + k} c={c} />
            {!low && rnd(i, n, 5) > 0.55 ? <Chhatri x={m} y={-h - 10} w={74} id={id + k} p={c} /> : null}
            {low ? null : <Windows at={Array.from({ length: floors }, (_, f) => row(-134 - f * 118, 36, 70, [m - w * 0.24, m + w * 0.24])).flat()} c={c} />}
            {shop ? (
              <g>
                <path d={`M${f1(x + 16)} -84h${f1(w - 32)}V0h${f1(32 - w)}z`} fill={c.pane} /><path d={`M${f1(x + 6)} -92h${f1(w - 12)}l10 30h${f1(-w - 8)}z`} fill={i % 2 ? c.cloth : c.cloth2} />
                <path d={Array.from({ length: 4 }, (_, j) => `M${f1(x + 6 + ((j + 0.5) * (w - 12)) / 4)} -92l${f1((j - 1.5) * 4)} 30`).join("")} stroke={c.cream} strokeWidth={13} />
              </g>
            ) : (
              <Door x={m} w={50} h={82} c={c} />
            )}
          </g>
        );
      })}
      <Mala d={swags(x0 - 20, x1 + 20, low ? -104 : -218, cnt, 22)} r={7} /><Bulbs d={swags(x0 - 30, x1 + 30, low ? -112 : -236, cnt, 14)} on={tones[0].on} />
    </g>
  );
});

/** What moves at a building: doors, flags, lamps, dancers, the fire. */
function Alive({ kind, T, on, p }: { kind: Kind; T: number; on: number; p: Paint }) {
  const flag = (x: number, y: number, s = 1, i = 0) => {
    const w = Math.sin(T / 260 + i) * 7;
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 0V-74" stroke="#7A3A1E" strokeWidth={5} strokeLinecap="round" /><path d={`M2 -74Q40 ${f1(-86 - w)} 88 ${f1(-57 + w)}Q40 ${f1(-50 - w)} 2 -38Z`} fill={i % 2 ? p.cloth2 : p.cloth} />
      </g>
    );
  };
  if (kind === "gate") {
    const o = mix(tw(T, 700, 2600, E.inOutCubic), 1, 0.16).toFixed(3);
    return (
      <g>
        <clipPath id="sy-door"><path d={cusp(0, 0, 244, 354)} /></clipPath>
        <g clipPath="url(#sy-door)">
          <rect x={-122} y={-354} width={244} height={354} fill="url(#sy-dawn)" />
          {both((s) => (
            <g transform={`translate(${s * 122} 0) scale(${(-s * +o).toFixed(3)} 1)`}>
              <rect y={-354} width={122} height={354} fill="#7B2F1E" /><path d="M8 -346H114V0H8ZM61 -346V0M8 -232H114M8 -118H114" fill="none" stroke="#C97B3A" strokeWidth={5} /><path d="M34 -300V-20M88 -300V-20" stroke="#FFC861" strokeWidth={10} strokeLinecap="round" strokeDasharray="0.1 28" />
            </g>
          ))}
        </g>
        {flag(0, -650, 1, 0)}{flag(-262, -640, 0.8, 1)}{flag(262, -640, 0.8, 3)}
      </g>
    );
  }
  if (kind === "baraat") return <g>{[-372, -262, 0, 262, 372].map((x, i) => flag(x, i === 2 ? -650 : i % 4 ? -640 : -346, i === 2 ? 1 : 0.8, i))}</g>;
  if (kind === "haveli" || kind === "ring") return <g>{flag(kind === "ring" ? -298 : 0, kind === "ring" ? -598 : -642, kind === "ring" ? 0.9 : 0.64, 0)}{kind === "ring" ? flag(298, -598, 0.9, 1) : null}</g>;
  if (kind === "mehendi")
    return (
      <g>
        {[[-300, -372, 78], [-196, -420, 120], [-20, -440, 60], [150, -420, 106], [286, -380, 80]].map(([x, y, l], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${f1(Math.sin(T / 1100 + i * 1.4) * 4)})`}>
            <path d={`M0 0V${l}`} stroke="#6B3A22" strokeWidth={3} />
            <g transform={`translate(0 ${l})`}>
              <circle cy={26} r={74} fill="url(#sy-lamp)" opacity={0.25 + on * 0.75} /><path d="M-12 0H12L24 14V42L12 56H-12L-24 42V14Z" fill={["#E2486B", "#F6A821", "#2FA58E"][i % 3]} />
              <path d="M-12 14H12V42H-12Z" fill="#FFF0B8" /><path d="M-14 0H14M-14 56H14M0 56V70" stroke="#8A4A1C" strokeWidth={4} />
            </g>
          </g>
        ))}
        {/* a swing on flowered ropes */}
        <g transform={`translate(306 -400) rotate(${f1(Math.sin(T / 900) * 5)})`}>
          <Mala d="M-52 0V330M52 0V330" r={6} a="#FFF4E0" b="#E2486B" /><path d="M-70 330H70V346H-70Z" fill="#7B2F1E" /><path d="M-60 312q60 -12 120 0v18h-120z" fill={p.cloth2} />
        </g>
      </g>
    );
  if (kind === "sangeet")
    return (
      <g>
        {[-1, 0, 1, 2].map((i) => {
          const a = Math.sin(T / 1300 + i * 1.7) * 16 + (i - 0.5) * 17;
          return <path key={i} transform={`translate(${(i - 0.5) * 150} -560) rotate(${f1(a)})`} d="M-7 0L-50 -480H50L7 0Z" fill="url(#sy-beam)" opacity={0.25 + on * 0.55} />;
        })}
        {[-108, 0, 108].map((x, i) => {
          const w = Math.sin(T / 230 + i * 2.1), u = Math.abs(w) * 9;
          return (
            <g key={i} transform={`translate(${f1(x + w * 8)} ${f1(-46 - u)})`} fill="#4B1030">
              <path d={`M-14 -92Q0 -98 14 -92C24 -60 ${f1(50 + w * 9)} -26 ${f1(54 + w * 12)} 0Q0 12 ${f1(-54 + w * 12)} 0C${f1(-50 + w * 9)} -26 -24 -60 -14 -92Z`} />
              <path d="M-14 -136Q0 -144 14 -136L13 -90H-13Z" /><circle cy={-160} r={14} /><circle cx={-13} cy={-164} r={8} />
              <path d={`M-12 -132Q${f1(-44 - w * 6)} -148 ${f1(-34 - w * 8)} -190M12 -132Q${f1(44 - w * 6)} -148 ${f1(36 - w * 8)} -186`} fill="none" stroke="#4B1030" strokeWidth={9} strokeLinecap="round" />
            </g>
          );
        })}
      </g>
    );
  if (kind === "mandap") {
    const fl = (i: number) => 1 + 0.16 * Math.sin(T * 0.012 + i * 2.1) + 0.08 * Math.sin(T * 0.021 + i);
    const flame = (w: number, h: number, i: number) => { const s = Math.sin(T * 0.009 + i) * 7; return `M${-w} 0C${f1(-w * 1.3)} ${f1(-h * 0.4)} ${f1(-w * 0.3 + s)} ${f1(-h * 0.6)} ${f1(s)} ${f1(-h * fl(i))}C${f1(w * 0.4 + s)} ${f1(-h * 0.6)} ${f1(w * 1.3)} ${f1(-h * 0.4)} ${w} 0Z`; };
    return (
      <g transform="translate(0 -92)">
        <circle cy={-50} r={250} fill="url(#sy-lamp)" opacity={0.75 + 0.12 * Math.sin(T * 0.01)} />
        <path d={flame(40, 128, 0)} fill="#F2641E" /><path d={flame(27, 90, 1)} fill="#FFB02E" /><path d={flame(14, 54, 2)} fill="#FFF3B8" />
        {Array.from({ length: 7 }, (_, i) => { const k = (T / 1700 + i / 7) % 1; return <circle key={i} cx={f1(Math.sin(i * 5 + k * 5) * 34)} cy={f1(-90 - k * 260)} r={3.4} fill="#FFD27A" opacity={f1(1 - k)} />; })}
      </g>
    );
  }
  if (kind === "hall" || kind === "palace")
    return (
      <g>
        <circle cy={-170} r={360} fill="url(#sy-lamp)" opacity={on * 0.55} />
        {Array.from({ length: 9 }, (_, i) => { const a = Math.max(0, Math.sin(T / 420 + i * 2.4)), s = 5 + a * 12; return <path key={i} transform={`translate(${f1(-400 + rnd(i, 1, 7) * 800)} ${f1(-60 - rnd(i, 2, 7) * 400)})`} d={`M0 ${f1(-s)}Q0 0 ${f1(s)} 0Q0 0 0 ${f1(s)}Q0 0 ${f1(-s)} 0Q0 0 0 ${f1(-s)}Z`} fill="#FFFDF0" opacity={f1(a)} />; })}
      </g>
    );
  return null;
}

/* ------------------------------------------------------------------ *
 * The baraat: figures about 270 tall, facing right, feet at y = 0
 * ------------------------------------------------------------------ */
const GOLD = "#F2B83A";
type Dress = { coat: string; pants: string; wrap: string; skin?: string; trim?: string };
const ManBody = React.memo(function ManBody({ d, band }: { d: Dress; band?: boolean }) {
  const skin = d.skin ?? "#A5633C", trim = d.trim ?? GOLD;
  return (
    <g>
      <path d="M-6 -226H9V-198H-6Z" fill={skin} /><ellipse cx={4} cy={-238} rx={17} ry={20} fill={skin} />
      {band ? <path d="M-19 -208Q0 -218 20 -206Q29 -196 27 -166L28 -112Q0 -104 -27 -112L-26 -166Q-28 -198 -19 -208Z" fill={d.coat} /> : <path d="M-18 -208Q0 -218 19 -206Q28 -196 26 -170L34 -78Q2 -68 -32 -78L-25 -170Q-28 -198 -18 -208Z" fill={d.coat} />}
      <path d={band ? "M-28 -120Q0 -112 28 -120V-111Q0 -103 -28 -111ZM-26 -154Q0 -146 27 -154V-147Q0 -139 -26 -147Z" : "M-31 -88Q2 -78 33 -88L34 -78Q2 -68 -32 -78Z"} fill={trim} /><path d="M-18 -208L-25 -170L-26 -112L-14 -110L-8 -210Z" fill="#000" fillOpacity={0.14} />
      <path d="M12 -206L14 -112" stroke={trim} strokeWidth={4} strokeDasharray={band ? "4 7" : undefined} />
      {band ? (
        <><path d="M-17 -244C-20 -270 4 -276 20 -266L24 -246Q4 -238 -17 -244Z" fill={d.wrap} /><path d="M14 -248Q32 -248 38 -238Q24 -236 12 -240Z" fill="#2A1018" /><path d="M2 -268C-6 -290 -2 -304 10 -310C16 -296 14 -280 10 -268Z" fill="#FFF6E2" /></>
      ) : (
        <><path d="M-12 -250C-34 -236 -32 -212 -40 -192L-26 -190C-22 -212 -14 -226 -4 -240Z" fill={d.wrap} /><path d="M-18 -242C-26 -272 2 -288 20 -274C34 -262 28 -248 24 -242C8 -250 -6 -250 -18 -242Z" fill={d.wrap} /><path d="M-16 -250C0 -270 14 -272 28 -262M-14 -262C-2 -276 8 -280 18 -276" stroke="#000" strokeOpacity={0.18} strokeWidth={4} fill="none" /></>
      )}
    </g>
  );
});
/** Walking legs; `w` is the step's angle. */
function Legs({ w, d, hip = -104 }: { w: number; d: Dress; hip?: number }) {
  const leg = (a: number) => { const x = Math.sin(a) * 27, l = Math.max(0, Math.cos(a)) * 13; return [`M1 ${hip}Q${f1(x * 0.3 + 9)} -54 ${f1(x)} ${f1(-9 - l)}`, `M${f1(x - 9)} ${f1(-14 - l)}h12q14 4 17 13h-29z`]; };
  const [a, sa] = leg(w + Math.PI), [b, sb] = leg(w);
  return <><path d={a} stroke={hex(d.pants, "#000000", 0.2)} strokeWidth={16} fill="none" /><path d={sa} fill="#5A1A20" /><path d={b} stroke={d.pants} strokeWidth={17} fill="none" /><path d={sb} fill="#8A2A2A" /></>;
}
const Arm = ({ d, c, skin = "#A5633C" }: { d: string; c: string; skin?: string }) => {
  const [x, y] = d.trim().split(/[ ,]+/).slice(-2).map(Number);
  return <><path d={d} stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx={x} cy={y} r={8} fill={skin} /></>;
};
const WomanBody = React.memo(function WomanBody({ a, b, veil }: { a: string; b: string; veil: string }) {
  return (
    <g>
      <path d="M-5 -222H9V-196H-5Z" fill="#A5633C" /><ellipse cx={4} cy={-234} rx={16} ry={19} fill="#A5633C" /><path d="M-14 -242C-14 -262 14 -264 20 -246C10 -248 2 -244 -4 -228L-12 -216C-30 -212 -36 -234 -22 -242Z" fill="#24100F" />
      <path d="M-30 -238A13 13 0 0 0 -14 -214" stroke="#FFFBEA" strokeWidth={7} strokeDasharray="0.1 7" strokeLinecap="round" fill="none" /><path d="M-16 -204Q0 -212 17 -203L18 -150Q0 -144 -17 -150Z" fill={b} />
      <path d="M-14 -206C-30 -180 -40 -120 -62 -84L-34 -78C-20 -110 -6 -150 14 -196Z" fill={veil} /><path d="M-62 -84L-34 -78" stroke={GOLD} strokeWidth={6} /><path d="M-16 -158Q0 -152 18 -158V-148Q0 -142 -17 -148Z" fill={GOLD} /><circle cx={0} cy={-224} r={4} fill={GOLD} />
    </g>
  );
});
function Woman({ T, i, a, b, veil, dance }: { T: number; i: number; a: string; b: string; veil: string; dance?: boolean }) {
  const w = Math.sin(T / 210 + i), s = w * 8, u = Math.abs(Math.sin(T / 210 + i)) * 7;
  return (
    <g transform={`translate(0 ${f1(-u)})`}>
      {dance ? <Arm c={b} d={`M-8 -196Q-34 -216 ${f1(-30 + s)} -262`} /> : null}
      <path d={`M-15 -152Q0 -158 17 -152C26 -108 ${f1(48 + s)} -50 ${f1(58 + s)} -6Q0 10 ${f1(-56 + s)} -6C${f1(-46 + s)} -50 -24 -108 -15 -152Z`} fill={a} />
      <path d={`M0 -154Q${f1(s * 0.4)} -80 ${f1(s)} 0M-8 -152Q${f1(-24 + s * 0.6)} -70 ${f1(-30 + s)} -2M8 -152Q${f1(24 + s * 0.6)} -70 ${f1(32 + s)} -2`} stroke="#000" strokeOpacity={0.14} strokeWidth={5} fill="none" />
      <path d={`M${f1(-54 + s)} -18Q0 -2 ${f1(56 + s)} -18L${f1(58 + s)} -6Q0 10 ${f1(-56 + s)} -6Z`} fill={GOLD} /><WomanBody a={a} b={b} veil={veil} />
      {dance ? <Arm c={b} d={`M10 -196Q42 -206 ${f1(38 - s)} ${f1(-254 + s)}`} /> : (
        <><Arm c={b} d="M10 -194Q22 -160 46 -170" /><path d="M20 -178H76L68 -166H28Z" fill={GOLD} /><path d="M32 -180q16 -22 32 0z" fill="#F28A1E" /><path d={`M48 -190q-7 -12 0 ${f1(-20 - u)}q7 12 0 ${f1(20 + u)}z`} fill="#FFE08A" /></>
      )}
    </g>
  );
}
function Man({ T, i, d, band, children, arms }: { T: number; i: number; d: Dress; band?: boolean; children?: React.ReactNode; arms: string[] }) {
  const w = T / 210 + i * 1.3;
  return (
    <g transform={`translate(0 ${f1(-Math.abs(Math.cos(w)) * 6)})`}>
      <Legs w={w} d={d} /><ManBody d={d} band={band} />{children}
      {arms.map((a, k) => <Arm key={k} d={a} c={d.coat} skin={d.skin} />)}
    </g>
  );
}

const HorseBody = React.memo(function HorseBody() {
  return (
    <g>
      <path d="M-126 -190C-90 -208 -40 -194 0 -192C40 -190 66 -206 88 -238C100 -260 108 -282 122 -298L126 -318L138 -300C156 -290 176 -264 186 -246C190 -234 178 -226 166 -229C152 -232 142 -240 134 -240C130 -214 124 -180 108 -150C98 -126 82 -112 58 -108C20 -98 -40 -98 -80 -110C-112 -118 -136 -140 -138 -166C-138 -180 -134 -186 -126 -190Z" fill="#FFF8EC" />
      <path d="M-138 -166C-136 -140 -112 -118 -80 -110C-40 -98 20 -98 58 -108C82 -112 98 -126 108 -150C70 -126 -60 -122 -138 -166Z" fill="#D9C3B2" /><path d="M122 -298C100 -290 84 -262 74 -236C66 -220 56 -210 44 -202C70 -204 92 -226 104 -250C110 -266 118 -282 130 -292Z" fill="#E6D3C0" />
      {/* saddle cloth, garland, bridle and plume */}
      <path d="M-70 -200Q-10 -188 44 -198L58 -112Q-6 -94 -76 -112Z" fill="#B5173F" /><path d="M-76 -124Q-6 -106 56 -124L58 -112Q-6 -94 -76 -112Z" fill={GOLD} /><Mala d="M-72 -110Q-6 -92 56 -110" r={5} /><Mala d="M70 -236Q104 -180 124 -214M62 -222Q100 -140 126 -196" r={7} />
      <path d="M124 -290L146 -238M140 -254L180 -262" stroke="#B5173F" strokeWidth={5} fill="none" /><path d="M176 -244Q110 -190 44 -206" stroke="#B5173F" strokeWidth={4} fill="none" />
      <path d="M124 -308C116 -340 130 -356 146 -354C138 -340 140 -324 134 -304Z" fill="#E2486B" /><circle cx={150} cy={-272} r={4} fill="#3A1C1A" />
    </g>
  );
});
const Groom = React.memo(function Groom() {
  return (
    <g>
      <path d="M-20 -204Q14 -212 36 -188Q44 -160 34 -128" stroke="#F3E0BC" strokeWidth={24} fill="none" strokeLinecap="round" /><path d="M24 -128H42L58 -114Q40 -108 22 -112Z" fill="#8E1F2E" />
      <path d="M-34 -196Q-40 -290 -18 -302Q4 -312 20 -300Q32 -284 30 -230L38 -190Q0 -180 -34 -196Z" fill="#FBEFD6" /><path d="M-34 -196Q-40 -290 -18 -302L-10 -304Q-24 -250 -14 -188Z" fill="#CDB48E" />
      <path d="M8 -302Q18 -250 10 -192" stroke={GOLD} strokeWidth={5} fill="none" /><path d="M-16 -300Q-24 -240 26 -196L14 -190Q-38 -236 -30 -290Z" fill="#A31F37" /><path d="M-2 -322H14V-296H-2Z" fill="#A5633C" /><ellipse cx={8} cy={-334} rx={19} ry={22} fill="#A5633C" />
      <path d="M-14 -342C-40 -320 -34 -290 -44 -262L-28 -258C-24 -290 -14 -310 0 -326Z" fill="#8E142B" /><path d="M-16 -338C-26 -372 8 -390 28 -374C44 -360 36 -344 30 -338C12 -348 -2 -346 -16 -338Z" fill="#D22C47" /><path d="M22 -374C16 -400 30 -416 44 -410C36 -400 40 -386 32 -370Z" fill={GOLD} />
      {/* the sehra: strings of flowers over his face */}
      <path d="M8 -344Q22 -350 34 -342" stroke={GOLD} strokeWidth={7} strokeLinecap="round" fill="none" /><Mala d="M9 -338V-284M17 -339V-276M25 -339V-280M32 -337V-290" r={4.4} a="#FFF8E8" b="#F28A1E" />
      <path d="M-4 -284Q10 -240 44 -236" stroke="#F3E0BC" strokeWidth={15} fill="none" strokeLinecap="round" /><circle cx={46} cy={-236} r={8} fill="#A5633C" />
    </g>
  );
});
function Horse({ T }: { T: number }) {
  const w = T / 230, bob = Math.sin(w * 2) * 4;
  const leg = (x: number, a: number, back: boolean, dark: boolean) => { const s = Math.sin(a) * 26, l = Math.max(0, Math.cos(a)) * 22, k = back ? -12 : 12; return <><path d={`M${x} -140L${f1(x + s * 0.5 + k)} -72L${f1(x + s)} ${f1(-10 - l)}`} stroke={dark ? "#CDB6A6" : "#FFF8EC"} strokeWidth={20} strokeLinejoin="round" fill="none" /><path d={`M${f1(x + s - 11)} ${f1(-16 - l)}h22l6 15h-30z`} fill="#5B3A30" /></>; };
  return (
    <g>
      {leg(-104, w, true, true)}{leg(66, w + 2.6, false, true)}
      <g transform={`translate(0 ${f1(bob)})`}>
        <path d={`M-130 -180C${f1(-166 + bob)} -176 ${f1(-172 + bob * 2)} -120 ${f1(-160 + bob * 3)} -70C-150 -100 -146 -130 -124 -158Z`} fill="#E6D3C0" /><HorseBody /><Groom />
      </g>
      {leg(-88, w + 3.4, true, false)}{leg(84, w + 5.4, false, false)}
    </g>
  );
}
/** The parasol held over the groom. */
function Parasol({ T }: { T: number }) {
  return (
    <g transform={`rotate(${f1(Math.sin(T / 600) * 2)})`}>
      <path d="M0 -150V-520" stroke={GOLD} strokeWidth={8} strokeLinecap="round" /><path d="M-124 -436C-112 -500 -40 -522 0 -528C40 -522 112 -500 124 -436Q93 -452 62 -436Q31 -452 0 -436Q-31 -452 -62 -436Q-93 -452 -124 -436Z" fill="#C8173F" />
      <path d="M0 -528C-30 -510 -60 -470 -62 -436Q-31 -452 0 -436Q31 -452 62 -436C60 -470 30 -510 0 -528Z" fill="#F6A821" /><path d="M-124 -430Q-93 -446 -62 -430Q-31 -446 0 -430Q31 -446 62 -430Q93 -446 124 -430" stroke="#FFF1CF" strokeWidth={11} strokeDasharray="3 6" fill="none" />
      <circle cy={-536} r={10} fill={GOLD} />
    </g>
  );
}
const CarBody = React.memo(function CarBody() {
  return (
    <g>
      <path d="M-286 -104C-296 -170 -262 -196 -214 -196H44L58 -166H214Q246 -164 250 -128L252 -78H-276Z" fill="#8E1631" />
      <path d="M-286 -104C-296 -170 -262 -196 -214 -196H44L48 -186H-206C-252 -184 -272 -150 -266 -104Z" fill="#C43A52" /><path d="M58 -166H214Q246 -164 250 -128L64 -140Z" fill="#B52A47" />
      <path d="M-276 -98H252V-78H-276Z" fill="#5E0C22" /><path d="M-60 -180V-90M44 -190V-90" stroke="#5E0C22" strokeWidth={4} /><path d="M-48 -140h22M56 -140h12" stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
      <path d="M92 -150V-104M112 -150V-104M132 -150V-104" stroke="#5E0C22" strokeWidth={6} /><path d="M46 -194L30 -262M46 -194H36" stroke={GOLD} strokeWidth={7} strokeLinecap="round" /><path d="M-290 -176C-306 -214 -262 -226 -214 -218L-200 -196H-270Z" fill="#F7E7C6" />
      <path d="M-262 -62C-262 -132 -98 -132 -92 -62L-70 -52H92L112 -62C116 -132 262 -136 270 -58L250 -58C240 -100 138 -100 132 -56L108 -40H-84L-112 -56C-120 -100 -236 -100 -244 -58Z" fill="#F7E7C6" />
      <path d="M250 -166V-88" stroke={GOLD} strokeWidth={14} strokeLinecap="round" /><circle cx={240} cy={-172} r={19} fill={GOLD} /><circle cx={246} cy={-172} r={13} fill="#FFFBE2" />
      <Mala d={swags(-270, 40, -176, 4, 22) + sag(64, -160, 236, -150, 22)} r={9} /><Mala d="M-262 -200Q-160 -186 -70 -200" r={13} a="#E2486B" b="#FFF1DC" />
      <path d="M150 -166C128 -196 112 -180 122 -166C108 -164 118 -146 150 -164C182 -146 192 -164 178 -166C188 -180 172 -196 150 -166Z" fill="#FFD766" />
    </g>
  );
});
function Car({ T }: { T: number }) {
  return (
    <g>
      <g transform="translate(-20 -26) scale(0.92)"><ManBody d={{ coat: "#FFF4DC", pants: "#FFF4DC", wrap: "#F6A821" }} /></g>
      <g transform={`translate(0 ${f1(Math.sin(T / 160) * 1.6)})`}><CarBody /></g>
      <path d="M-10 -196Q10 -188 28 -196" stroke="#FFF4DC" strokeWidth={13} strokeLinecap="round" fill="none" />
      {[-177, 190].map((x) => (
        <g key={x} transform={`translate(${x} -48)`}>
          <circle r={48} fill="#2A1518" /><circle r={33} fill="#FFF1D6" /><circle r={27} fill="#7A1A30" />
          <path transform={`rotate(${f1((T * 0.17) % 360)})`} d="M-30 0H30M0 -30V30M-21 -21L21 21M-21 21L21 -21" stroke={GOLD} strokeWidth={5} /><circle r={9} fill={GOLD} />
        </g>
      ))}
    </g>
  );
}

const RED: Dress = { coat: "#C4182F", pants: "#FFF3DC", wrap: "#C4182F" };
const TEAL: Dress = { coat: "#0F7C7A", pants: "#FFF3DC", wrap: "#F6A821", skin: "#8F5433" };
const SUN: Dress = { coat: "#F6A821", pants: "#FFF6E4", wrap: "#C2185B" };
const IVORY: Dress = { coat: "#FFF1D2", pants: "#E8D3A8", wrap: "#C4182F", skin: "#8F5433" };
/** A lamp bearer: a pole of glass lamps, as carried beside a baraat. */
const LampMan = ({ T, i, on }: { T: number; i: number; on: number }) => (
  <Man T={T} i={i} d={IVORY} arms={["M8 -196Q22 -168 40 -176"]}>
    <circle cx={40} cy={-346} r={150} fill="url(#sy-lamp)" opacity={0.2 + on * 0.8} /><path d="M40 -120V-350M40 -300Q-6 -296 -4 -330M40 -300Q86 -296 84 -330" stroke={GOLD} strokeWidth={6} fill="none" />
    {[[-4, -350], [40, -374], [84, -350]].map(([x, y]) => <g key={x}><path d={`M${x - 14} ${y + 20}Q${x - 24} ${y - 6} ${x} ${y - 24}Q${x + 24} ${y - 6} ${x + 14} ${y + 20}Z`} fill="#FFE9A8" /><circle cx={x} cy={y + 4} r={8} fill="#FFFDF0" /></g>)}
  </Man>
);
/** Everyone, from the front of the baraat (0) to the car at its end. */
const LINE: { x: number; w: number; el: (T: number, on: number) => React.ReactNode }[] = [
  { x: 0, w: 130, el: (T, on) => <LampMan T={T} i={0} on={on} /> },
  { x: -150, w: 160, el: (T) => ( // the sousaphone
    <Man T={T} i={1} d={RED} band arms={["M10 -194Q34 -172 26 -146"]}>
      <path d="M-26 -120C-60 -170 -44 -236 0 -232C38 -228 40 -160 8 -146" stroke="#C98A1E" strokeWidth={17} fill="none" /><path d="M-30 -150C-70 -230 -44 -280 -10 -300" stroke={GOLD} strokeWidth={17} fill="none" />
      <path d="M-22 -286C-44 -310 -40 -352 -16 -372L56 -318C40 -292 8 -280 -6 -290Z" fill={GOLD} /><ellipse cx={20} cy={-345} rx={46} ry={20} transform="rotate(37 20 -345)" fill="#A8641A" />
    </Man>) },
  { x: -300, w: 130, el: (T) => (
    <Man T={T} i={2} d={RED} band arms={["M8 -194Q34 -196 48 -222", "M12 -196Q42 -188 66 -216"]}>
      <g transform={`rotate(${f1(Math.sin(T / 300) * 4 - 6)} 22 -230)`}><path d="M22 -236H112" stroke={GOLD} strokeWidth={8} /><path d="M100 -240Q126 -242 140 -262V-206Q126 -228 100 -230Z" fill={GOLD} /><path d="M44 -228H84V-216H44Z" fill="none" stroke={GOLD} strokeWidth={5} /></g>
    </Man>) },
  { x: -450, w: 140, el: (T) => { const h = Math.sin(T / 105); return ( // the big drum
    <Man T={T} i={3} d={RED} band arms={[`M10 -194Q${f1(46 + h * 6)} -196 ${f1(58 + h * 8)} ${f1(-178 - h * 14)}`]}>
      <ellipse cx={38} cy={-140} rx={54} ry={56} fill="#FFF6E2" stroke="#C4182F" strokeWidth={11} /><ellipse cx={38} cy={-140} rx={36} ry={38} fill="none" stroke={GOLD} strokeWidth={4} /><Fresco at={[[38, -140]]} r={24} fill="#C2185B" />
      <path d={`M${f1(58 + h * 8)} ${f1(-178 - h * 14)}L48 -146`} stroke="#6B2C18" strokeWidth={6} /><circle cx={48} cy={-146} r={10} fill="#FFE9C8" />
    </Man>); } },
  { x: -600, w: 150, el: (T) => { const h = Math.sin(T / 120), g = Math.sin(T / 120 + 2); return ( // the dhol
    <Man T={T} i={4} d={SUN} arms={[`M10 -194Q30 -176 ${f1(56 + h * 6)} ${f1(-176 + h * 12)}`]}>
      <path d="M-18 -204L20 -128" stroke="#C2185B" strokeWidth={8} />
      <g transform="rotate(-12 4 -134)"><path d="M-46 -166Q4 -186 54 -166V-102Q4 -82 -46 -102Z" fill="#A3421E" /><path d="M-46 -166L-20 -96L4 -176L30 -94L54 -166" stroke="#FFF1CF" strokeWidth={4} fill="none" /><ellipse cx={54} cy={-134} rx={12} ry={33} fill="#FFF1DC" stroke={GOLD} strokeWidth={5} /><ellipse cx={-46} cy={-134} rx={12} ry={33} fill="#D9A86A" stroke={GOLD} strokeWidth={5} /></g>
      <path d={`M${f1(56 + h * 6)} ${f1(-176 + h * 12)}L66 -144`} stroke="#5B2A14" strokeWidth={5} /><path d={`M-14 -190Q-52 -184 ${f1(-60 - g * 5)} ${f1(-160 + g * 10)}`} stroke={SUN.coat} strokeWidth={14} fill="none" strokeLinecap="round" />
    </Man>); } },
  { x: -745, w: 130, el: (T) => <Woman T={T} i={0} a="#C2185B" b="#F6A821" veil="#FFD15C" dance /> },
  { x: -885, w: 130, el: (T) => { const h = Math.sin(T / 210 + 2) * 12; return <Man T={T} i={6} d={TEAL} arms={[`M-10 -196Q-42 -214 ${f1(-40 + h)} -258`, `M12 -196Q44 -212 ${f1(46 + h)} -262`]} />; } },
  { x: -1025, w: 130, el: (T) => <Woman T={T} i={3} a="#12806E" b="#C2185B" veil="#F9A8B8" dance /> },
  { x: -1165, w: 130, el: (T) => { const h = Math.sin(T / 210 + 4) * 12; return <Man T={T} i={9} d={SUN} arms={[`M-10 -196Q-42 -200 ${f1(-52 + h)} -240`, `M12 -196Q40 -216 ${f1(36 + h)} -266`]} />; } },
  { x: -1450, w: 330, el: (T) => (
    <g>
      <g transform="translate(-52 0)"><Man T={T} i={11} d={IVORY} arms={["M6 -196Q30 -196 42 -216"]} /></g>
      <g transform="translate(-10 0)"><Parasol T={T} /></g><Horse T={T} />
    </g>) },
  { x: -1690, w: 130, el: (T, on) => <LampMan T={T} i={12} on={on} /> },
  { x: -1830, w: 130, el: (T) => <Woman T={T} i={5} a="#7A2A8E" b="#F28A1E" veil="#FFC9A0" /> },
  { x: -1965, w: 130, el: (T) => <Woman T={T} i={7} a="#D8432E" b="#0F7C7A" veil="#FFE08A" /> },
  { x: -2100, w: 130, el: (T) => <Man T={T} i={14} d={TEAL} arms={["M10 -196Q30 -170 22 -140"]} /> },
  { x: -2440, w: 320, el: (T) => <Car T={T} /> },
];

/* ------------------------------------------------------------------ *
 * The place
 * ------------------------------------------------------------------ */
const HILLS = "M-100 0V-150Q120 -300 330 -210Q520 -140 700 -250Q900 -370 1130 -230Q1330 -120 1560 -240Q1800 -350 2060 -210Q2300 -110 2560 -230V0Z";
/** A fort along the ridge. */
const FORT = "M690 -236V-300h26v-16h22v16h70v-34h30v34h64v-58q22 -40 44 0v58h60v-22h30v22h76v-40q18 -32 36 0v90Z" + Array.from({ length: 20 }, (_, i) => `M${700 + i * 24} -300v-9h11v9z`).join("");
const TILE = 1500;
/** The roofs of the city behind the street, one tile of it. */
const ROOFS = Array.from({ length: 13 }, (_, i) => {
  const x = i * 116, h = 200 + rnd(i, 1, 21) * 190, w = 122;
  const dome = i % 4 === 1 ? `M${x + 22} ${f1(-h)}c-12 -40 14 -60 39 -84c25 24 51 44 39 84z` : i % 4 === 3 ? `M${x + 30} ${f1(-h)}v-34h-8l14 -14q25 -40 50 0l14 14h-8v34z` : `M${x + 20} ${f1(-h)}v-26h40v26z`;
  return `M${x} 0V${f1(-h)}h${w}V0z` + dome;
}).join("");
const ROOF_LIGHTS = Array.from({ length: 40 }, (_, i) => `M${f1(rnd(i, 1, 31) * TILE)} ${f1(-40 - rnd(i, 2, 31) * 190)}v-13`).join("");
const Roofs = React.memo(function Roofs({ fill, lamp }: { fill: string; lamp: number }) {
  return <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * TILE} 0)`}><path d={ROOFS} fill={fill} />{lamp > 0.3 ? <path d={ROOF_LIGHTS} stroke={GLOW} strokeWidth={9} strokeOpacity={lamp * 0.7} /> : null}</g>)}</g>;
});

function Fireworks({ t, W, H, v, p }: { t: number; W: number; H: number; v: boolean; p: Paint }) {
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: 11 }, (_, i) => {
        const k = (t - 700 - i * 520) / 2300;
        if (k <= 0 || k >= 1) return null;
        const x = v ? [0.14, 0.86, 0.5, 0.1, 0.9, 0.3, 0.74, 0.12, 0.88, 0.2, 0.8][i] * W : 940 + [0.2, 0.75, 0.5, 0.92, 0.1, 0.62, 0.35, 0.84, 0.22, 0.6, 0.9][i] * 900;
        const y = (v ? [0.43, 0.42, 0.04, 0.07, 0.06, 0.46, 0.45, 0.44, 0.43, 0.05, 0.07][i] : [0.2, 0.16, 0.12, 0.26, 0.28, 0.24, 0.14, 0.2, 0.3, 0.13, 0.22][i]) * H;
        const e = E.outCubic(k), R = (v ? 250 : 210) * (0.8 + rnd(i, 3, 8) * 0.5) * (v && y < H * 0.2 ? 0.62 : 1), n = 20;
        const ray = (a: number, b: number) => Array.from({ length: n }, (_, j) => { const g = (j / n) * Math.PI * 2; return `M${f1(x + Math.cos(g) * a)} ${f1(y + Math.sin(g) * a + k * k * 60)}L${f1(x + Math.cos(g) * b)} ${f1(y + Math.sin(g) * b + k * k * 60)}`; }).join("");
        const c = p.stars ? ["#FFD76A", "#FF8FA8", "#FFF1C8", "#8FE3D4"][i % 4] : [p.cloth, "#E07A1E", "#2F8F7A"][i % 3];
        return <g key={i} opacity={f1(1 - k * k)}><path d={ray(R * e * (0.3 + k * 0.62), R * e)} stroke={c} strokeWidth={5} /><path d={ray(R * e * (0.2 + k * 0.3), R * e * 0.55)} stroke={p.stars ? "#FFF6D8" : p.cloth2} strokeWidth={4} /><path d={ray(R * e * 1.1, R * e * 1.11)} stroke={c} strokeWidth={8} /></g>;
      })}
    </g>
  );
}

/** One piece of the street as a layer of its own: the phone paints it once and then only moves it. */
const Piece = ({ x, y = 0, s = 1, children }: { x: number; y?: number; s?: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 0, height: 0, willChange: "transform", transform: `translate3d(${f1(x)}px,0,0) scale(${s})` }}>
    <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>{children}</svg>
  </div>
);

/** A gateway of cloth across the street, with the couple's names on it. */
function Banner({ T, t, H, v, d, p, theme }: { T: number; t: number; H: number; v: boolean; d: Record<string, any>; p: Paint; theme: Theme }) {
  const w = v ? 940 : 1240, tall = v ? 1215 + clamp((H - 1920) * 0.6, 0, 260) : 800, ph = v ? 684 : 510;
  const c = toneOf(p, 1, 0), open = tw(t, 350, 1400, E.outCubic), sway = Math.sin(T / 1500) * 0.35;
  const size = nameSize([d.brideName, d.groomName], v ? 170 : 136, v ? 900 : 1100);
  const mid = v ? 296 : 220, cream = "#FFF6E0", gold = "#FFD98A";
  const word = (y: number, s: number, fill: string, text: string, at0: number, font = theme.fontDisplay) => {
    const o = tw(t, at0, 900, E.outCubic);
    return <text y={y + (1 - o) * 26} opacity={o} textAnchor="middle" fontSize={s} fill={fill} style={{ fontFamily: font, fontWeight: 600 }}>{text}</text>;
  };
  const cloth = hex(p.cloth, "#2A0416", 0.38);
  return (
    <g>
      {both((s) => (
        <g transform={`translate(${s * (w / 2 - 14)} 0)`}>
          <path d={`M-32 0V${-tall}H32V0Z`} fill={c.cream} /><path d={Array.from({ length: Math.ceil(tall / 92) }, (_, i) => `M-32 ${-i * 92}L32 ${-i * 92 - 46}V${-i * 92 - 92}L-32 ${-i * 92 - 46}Z`).join("")} fill={p.cloth} /><path d={`M12 0V${-tall}H32V0Z`} fill="#3A0A20" fillOpacity={0.22} />
          <path d={`M-44 0H44V-34H-44ZM-42 ${-tall}H42V${-tall - 20}H-42Z`} fill={p.cloth2} /><path d={`M-34 ${-tall - 20}C-50 ${-tall - 60} -18 ${-tall - 84} 0 ${-tall - 116}C18 ${-tall - 84} 50 ${-tall - 60} 34 ${-tall - 20}Z`} fill={p.cloth2} />
          <path d={`M0 ${-tall - 110}V${-tall - 190}`} stroke="#8A4A1C" strokeWidth={6} /><path d={`M2 ${-tall - 190}Q30 ${f1(-tall - 200 + Math.sin(T / 260 + s) * 8)} 78 ${f1(-tall - 172 + Math.sin(T / 260 + s + 1) * 8)}Q34 ${-tall - 160} 2 ${-tall - 146}Z`} fill={p.cloth} />
          <Mala d={`M${-s * 60} ${-tall + ph * 0.2}V${-tall + ph + (v ? 230 : 90)}`} r={11} />
        </g>
      ))}
      <g transform={`translate(0 ${-tall + 14}) rotate(${sway.toFixed(3)})`}>
        <g transform={`scale(1 ${mix(open, 0.05, 1).toFixed(3)})`}>
          <path d={`M${-w / 2 + 34} 0H${w / 2 - 34}V${ph}${Array.from({ length: 10 }, () => `q${-(w - 68) / 40} 44 ${-(w - 68) / 20} 44t${-(w - 68) / 20} -44`).join("")}Z`} fill={gold} /><path d={`M${-w / 2 + 34} 0H${w / 2 - 34}V${ph - 12}H${-w / 2 + 34}Z`} fill={cloth} />
          <path d={`M${-w / 2 + 34} 0H${w / 2 - 34}V${ph - 12}H${-w / 2 + 34}Z`} fill="url(#sy-fold)" /><path d={`M${-w / 2 + 62} 34H${w / 2 - 62}V${ph - 42}H${-w / 2 + 62}Z`} fill="none" stroke={gold} strokeWidth={4} />
          <path d={`M${-w / 2 + 74} 46H${w / 2 - 74}V${ph - 54}H${-w / 2 + 74}Z`} fill="none" stroke={gold} strokeWidth={9} strokeLinecap="round" strokeDasharray="0.1 21" strokeOpacity={0.75} />
        </g>
        <path d={`M${-w / 2} -6H${w / 2}`} stroke={p.cloth2} strokeWidth={24} strokeLinecap="round" />
        {word(mid - (v ? 58 : 42), size, cream, d.brideName, 1150)}
        {word(mid + 26, v ? 84 : 66, gold, "&", 1500, "var(--f-playfair)")}
        {both((s) => <path d={`M${s * 62} ${mid}h${s * 150}`} stroke={gold} strokeWidth={2.5} strokeOpacity={0.7 * tw(t, 1500, 800)} />)}
        {word(mid + (v ? 64 : 46) + size * 0.74, size, cream, d.groomName, 1650)}
        {word(ph - (v ? 92 : 78), v ? 44 : 40, gold, d.inviteLine, 2200, theme.fontBody)}
        <Mala d={swags(-w / 2 + 30, w / 2 - 30, 6, 6, v ? 24 : 18)} r={11} />
      </g>
    </g>
  );
}

function Place({ T, total, theme, W, H, vertical: v, data }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean; data: Record<string, any> }) {
  const p = paintOf(theme), stops = plan(data);
  const last = stops[stops.length - 1];
  last.start = Math.max(last.start, total - last.dur); // the couple's quiz, when there is one, plays before the end
  const { x: cam, ph, i: now, p: went, front } = camera(stops, T, W, v);
  const { g, D, k, f, feet } = world(W, H, v);
  const [si, sk] = between(ph);
  const sky = p.sky[si].map((c, j) => hex(c, p.sky[si + 1][j], sk));
  const on = at(p.lamps, ph), night = p.stars * clamp((ph - 0.55) / 0.2), tint = at(p.tints, ph);
  const haze = hex(hex(p.far, p.tint, tint), sky[3], 0.42), haze2 = hex(sky[2], hex(p.far, p.tint, tint), 0.3);
  const road = hex(p.road, p.tint, tint * 0.9), road2 = hex(p.road2, p.tint, tint);
  const calm = (s: Stop) => (s.kind === "banner" || s.kind === "wall" ? 0 : 1);
  const end = now < stops.length - 1 ? stops[now + 1].start - 250 : last.start + last.dur;
  const rest = clamp((T - stops[now].start - TRAVEL + 250) / Math.max(1, end - stops[now].start - TRAVEL + 250));
  const zoom = 1 + 0.035 * (went < 1 ? (1 - went) * calm(stops[Math.max(0, now - 1)]) : E.inOutQuad(rest) * calm(stops[now]));
  const zx = focus(stops[now], W, v), mid = mix(went, focus(stops[Math.max(0, now - 1)], W, v), zx);
  const near = (x: number, half: number) => x + half > cam - 60 && x - half < cam + W + 60;
  const sun = clamp(ph / 0.62), high = Math.sin(Math.PI * sun);
  const pal = theme.id in PAINT ? theme.id : "jaipur", seed = "sy-" + pal.slice(0, 3);
  const photo = stops.findIndex((s) => s.kind === "wall");
  const wallH = v ? Math.min(1270, H - 640) : 830;
  const px = photo >= 0 ? photo * D - cam : 0;
  const [pw, phh] = v ? [700, 900] : [460, 560];
  const flat = quant(on);
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sy-sky" x1="0" y1="0" x2="0" y2="1">{sky.map((c, j) => <stop key={j} offset={[0, 0.4, 0.74, 1][j]} stopColor={c} />)}</linearGradient>
          <linearGradient id="sy-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={road} /><stop offset="1" stopColor={road2} /></linearGradient>
          <linearGradient id="sy-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[0][2]} /><stop offset="1" stopColor="#FFF3C4" /></linearGradient>
          <linearGradient id="sy-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE6A8" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE6A8" stopOpacity={0} /></linearGradient>
          <radialGradient id="sy-lamp"><stop offset="0" stopColor="#FFD583" stopOpacity={0.62} /><stop offset="1" stopColor="#FFB347" stopOpacity={0} /></radialGradient>
          <radialGradient id="sy-sun"><stop offset="0" stopColor="#FFF6CF" stopOpacity={0.95} /><stop offset="0.3" stopColor="#FFE9A6" stopOpacity={0.45} /><stop offset="1" stopColor="#FFE9A6" stopOpacity={0} /></radialGradient>
          <linearGradient id="sy-fold" x1="0" y1="0" x2="0.16" y2="0" spreadMethod="reflect"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.1} /><stop offset="1" stopColor="#1A0010" stopOpacity={0.16} /></linearGradient>
        </defs>
        <rect width={W} height={g + 4} fill="url(#sy-sky)" />
        {night > 0 ? <g opacity={night}><Stars W={W} H={g * 1.3} n={v ? 90 : 110} /><circle cx={W * (v ? 0.87 : 0.94)} cy={v ? 130 : 96} r={150} fill="url(#sy-sun)" opacity={0.7} /><circle cx={W * (v ? 0.87 : 0.94)} cy={v ? 130 : 96} r={44} fill="#FFF6DC" /></g> : null}
        {night < 1 ? <g opacity={1 - night}><circle cx={W * mix(sun, 0.5, 0.86)} cy={g - 300 - high * g * 0.46} r={v ? 460 : 420} fill="url(#sy-sun)" opacity={f1(1 - high * 0.45)} /><circle cx={W * mix(sun, 0.5, 0.86)} cy={g - 300 - high * g * 0.46} r={64} fill="#FFFBE8" opacity={f1(0.9 * clamp(1 - high * 1.6))} /></g> : null}
        {ph > 0.97 ? <Fireworks t={T - last.start} W={W} H={H} v={v} p={p} /> : null}
        <g transform={`translate(${f1(-cam * 0.05 - 40)} ${g})`}><g transform={`scale(1.6 ${v ? 1.75 : 1.05})`}><path d={HILLS + FORT} fill={haze2} /></g></g>
        <g transform={`translate(${f1(-((cam * 0.24 + 6000) % TILE))} ${g - 40}) scale(1 ${v ? 1 : 0.62})`}><Roofs fill={quantHex(haze)} lamp={quant(on)} /></g>
        {/* the street: a pavement, then the road, whose marks pass faster the nearer they are */}
        <rect y={g} width={W} height={H - g} fill="url(#sy-road)" /><path d={`M0 ${g}H${W}V${g + 34}H0Z`} fill={hex(road, "#FFFFFF", 0.22)} /><path d={`M0 ${g + 34}H${W}V${g + 46}H0Z`} fill={road2} />
        {[0.24, 0.42, 0.66, 0.9].map((q, j) => (
          <path key={j} d={`M-20 ${f1(g + 46 + q * (H - g - 46))}H${W + 20}`} stroke={j % 2 ? road2 : hex(road, "#FFFFFF", 0.3)} strokeOpacity={0.5} strokeWidth={3 + q * 4} strokeLinecap="round" strokeDasharray={`${f1(90 + q * 150)} ${f1(70 + q * 60)} ${f1(30 + q * 40)} ${f1(120 + q * 90)}`} strokeDashoffset={f1(cam * (1 + q * 0.12))} />
        ))}
        {[0.14, 0.52, 0.8].map((q, j) => (
          <path key={j} d={`M-20 ${f1(g + 50 + q * (H - g - 50))}H${W + 20}`} stroke={["#F28A1E", "#E2486B", "#FFC233"][j]} strokeWidth={6 + q * 5} strokeLinecap="round" strokeOpacity={0.85} strokeDasharray={`0.1 ${137 + j * 40} 0.1 ${61 + j * 21} 0.1 ${219 + j * 13}`} strokeDashoffset={f1(cam * (1 + q * 0.12))} />
        ))}
      </svg>
      {/* houses and the buildings the camera stops at */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${f1(zx)}px ${g}px`, transform: `scale(${zoom.toFixed(4)})` }}>
        {near(-D / 2, D / 2) ? <Piece x={-cam} y={g}><Houses n={9} x0={-D + 60} x1={-446 * k} low={!v} id={seed + "hx"} pal={pal} ph={0} /></Piece> : null}
        {stops.map((s, j) => {
          const half = (o: Stop) => (o.kind === "wall" ? 512 : (o.kind === "banner" || o.kind === "row" ? 370 : 446) * k);
          const next = stops[j + 1], x0 = j * D + half(s), x1 = next ? (j + 1) * D - half(next) : x0 + 1000;
          const kind: Kind = s.kind === "banner" || s.kind === "row" ? "haveli" : s.kind;
          const size = s.kind === "wall" ? 1 : /^(mandap|canopy)$/.test(kind) ? k * 0.93 : k;
          return (
            <React.Fragment key={s.id}>
              {near((x0 + x1) / 2, (x1 - x0) / 2 + 60) ? <Piece x={x0 - cam} y={g}><Houses n={j} x0={0} x1={x1 - x0} low={!v} id={seed + "h" + j} pal={pal} ph={next ? (s.ph + next.ph) / 2 : s.ph} /></Piece> : null}
              {near(j * D, 560) ? (
                <>
                  <Piece x={j * D - cam} y={g} s={size}><Building kind={kind} id={seed + "b" + j} pal={pal} ph={s.ph} h={wallH} /></Piece>
                  <Piece x={j * D - cam} y={g} s={size}><Alive kind={kind} T={T} on={at(p.lamps, s.ph)} p={p} /></Piece>
                </>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
      {photo >= 0 && Math.abs(px - W / 2) < W ? (
        <div style={{ position: "absolute", left: px - pw / 2, top: g - wallH + (v ? 150 : 62), width: pw, height: phh, transformOrigin: "50% -60px", transform: `rotate(${(Math.sin(T / 1500) * 0.5 * (1 - rest * 0.6)).toFixed(3)}deg)` }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#FFE7A6,#D9962E 40%,#FFDF94 60%,#A8641A)", boxShadow: "0 26px 50px rgba(50,10,20,0.45)", borderRadius: 8 }} /><div style={{ position: "absolute", inset: 24, background: "#FFF8EA", borderRadius: 3 }} />
          <Photo src={data.photo?.src} t={T - stops[photo].start} d={stops[photo].dur + 2500} theme={theme} style={{ position: "absolute", inset: 42 }} />
          <svg width={pw} height={phh} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={`M${pw * 0.2} 6L${pw / 2} -64L${pw * 0.8} 6`} fill="none" stroke="#7A3A1E" strokeWidth={6} /><circle cx={pw / 2} cy={-64} r={13} fill="#D9962E" /><Mala d={sag(-6, 10, pw + 6, 10, v ? 96 : 70) + `M-6 10V${phh * 0.52}M${pw + 6} 10V${phh * 0.52}`} r={v ? 15 : 12} />
          </svg>
        </div>
      ) : null}
      {near(D, 720) ? <Piece x={D - cam} y={g}><Banner T={T} t={T - stops[1].start} H={H} v={v} d={data} p={p} theme={theme} /></Piece> : null}
      <svg width={W} height={760} viewBox={`0 ${H - 760} ${W} 760`} style={{ position: "absolute", left: 0, bottom: 0 }}>
        {/* the baraat, darker with the evening but lit by its own lamps */}
        {LINE.map((m, j) => {
          const x = front + m.x * f;
          if (x < -m.w * f - 40 || x > W + m.w * f + 40) return null;
          return <g key={j} transform={`translate(${f1(x)} ${feet - (j % 2) * 16}) scale(${f})`}><ellipse cx={0} cy={2} rx={m.w * 0.5} ry={11} fill="#2A0A1A" opacity={0.24} />{m.el(T, flat)}</g>;
        })}
      </svg>
      {/* lamp posts pass in front between one stop and the next */}
        {stops.slice(0, -1).map((_, j) => {
          const x = mid + ((j + 0.5) * D - (cam + mid)) * 1.75;
          if (x < -200 || x > W + 200) return null;
          return (
            <Piece key={j} x={x} y={H + 20}>
              <circle cy={-(v ? 830 : 560)} r={190} fill="url(#sy-lamp)" opacity={on} /><path d={`M-13 0L-8 ${-(v ? 780 : 510)}H8L13 0Z`} fill="#4A1626" /><Mala d={`M-10 0${Array.from({ length: v ? 9 : 6 }, (_, i) => `q${i % 2 ? -26 : 26} -42 0 -84`).join("")}`} r={12} />
              <path transform={`translate(0 ${-(v ? 780 : 510)})`} d="M-30 0H30L44 -86L0 -128L-44 -86Z" fill={hex("#FFF0C4", GLOW, on)} stroke="#4A1626" strokeWidth={8} strokeLinejoin="round" />
            </Piece>
          );
        })}
    </>
  );
}
const quant = (n: number) => Math.round(n * 5) / 5;
/** Fewer different colours while the light changes, so the memoised roofs are not redrawn on every frame. */
const quantHex = (h: string) => "#" + rgb(h).map((x) => Math.min(255, Math.round(x / 6) * 6).toString(16).padStart(2, "0")).join("");

/* ------------------------------------------------------------------ *
 * Scenes
 * ------------------------------------------------------------------ */

/** The words' place: the sky above the roofs in 9:16, the left in 16:9. */
const Sky = ({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) => (
  <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...(v ? { left: 60, right: 60, top: 110, height: H - 385 - 690 - 110 } : { left: 70, width: 850, top: 40, height: 570 }) }}>{children}</div>
);
const longest = (s: unknown) => String(s ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";

/** The street as a painted map: each function with its building, date, time and place. */
function StreetMap({ t, W, H, v, theme, data, stops }: { t: number; W: number; H: number; v: boolean; theme: Theme; data: Record<string, any>; stops: Stop[] }) {
  const p = paintOf(theme), evs = stops.filter((s) => s.ev), n = evs.length;
  const up = tw(t, 100, 1200, E.outCubic), pal = theme.id in PAINT ? theme.id : "jaipur";
  const w = v ? 984 : 1720, h = v ? Math.min(1500, H - 420) : 900, head = v ? 250 : 170;
  const rows = v ? n : n > 4 ? 2 : 1, cols = v ? 1 : Math.ceil(n / rows);
  const cell = v ? Math.min(230, (h - head - 60) / n) : (h - head - 40) / rows, cw = (w - 120) / cols;
  const top = v ? head + (h - head - 40 - cell * n) / 2 : head;
  const spot = (i: number): [number, number] => (v ? [168 + (i % 2 ? 26 : -26), top + cell * (i + 0.5)] : [60 + cw * ((i % cols) + 0.5), top + cell * Math.floor(i / cols) + (rows > 1 ? 118 : 250)]);
  const pts = evs.map((_, i) => spot(i));
  const foot = v ? Math.min(46, cell * 0.24) : 14;
  let d = v ? `M${pts[0][0]} ${head - 20}` : `M60 ${pts[0][1] + foot}`;
  pts.forEach(([x, y], i) => {
    const [a, b] = i ? pts[i - 1] : v ? [x, head - 60] : [60, y];
    d += v ? `C${a} ${f1(b + foot + cell * 0.4)} ${x} ${f1(y + foot - cell * 0.5)} ${x} ${f1(y + foot)}` : y === b ? `L${f1(x)} ${f1(y + foot)}` : `H${w - 110}C${w - 40} ${f1(b + foot)} ${w - 40} ${f1(b + cell * 0.62)} ${w - 110} ${f1(b + cell * 0.62)}H120C10 ${f1(b + cell * 0.62)} 10 ${f1(y + foot)} ${f1(x)} ${f1(y + foot)}`;
  });
  d += v ? `V${h - 66}` : `H${w - 60}`;
  const ink = "#4A1420", soft = "#7A3B3A", red = p.alwaysDark ? p.darkAccent : hex(p.cloth, "#3A0416", 0.3);
  const bs = v ? Math.min(0.2, (cell - 30) / 700) : rows > 1 ? 0.19 : 0.34;
  return (
    <div style={{ position: "absolute", left: (W - w) / 2, top: v ? 90 + Math.max(0, (H - 420 - h) / 2) : 40, width: w, height: h, opacity: clamp(up * 1.8), transform: `translateY(${f1((1 - up) * -140)}px)` }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><linearGradient id="sy-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF8E6" /><stop offset="1" stopColor="#FBE6C0" /></linearGradient></defs>
        <rect x={6} y={12} width={w} height={h} rx={14} fill="#1A0410" opacity={0.3} /><rect width={w} height={h} rx={12} fill="url(#sy-paper)" />
        <rect x={18} y={18} width={w - 36} height={h - 36} rx={6} fill="none" stroke={red} strokeWidth={4} /><rect x={29} y={29} width={w - 58} height={h - 58} rx={4} fill="none" stroke="#D9962E" strokeWidth={2.5} />
        <path d={`M0 0H${w}`} stroke="#8A4A1C" strokeWidth={26} strokeLinecap="round" /><circle cy={0} r={20} fill="#D9962E" /><circle cx={w} cy={0} r={20} fill="#D9962E" />
        <path d={d} fill="none" stroke="#EBC58E" strokeWidth={v ? 40 : 34} strokeLinecap="round" /><path d={d} fill="none" stroke="#FFF8E6" strokeWidth={4} strokeDasharray="16 16" />
        {evs.map((s, i) => {
          const o = tw(t, 600 + i * 220, 700, E.outBack);
          return o ? <g key={i} transform={`translate(${f1(pts[i][0])} ${f1(pts[i][1] + foot)}) scale(${(bs * o).toFixed(4)})`}><ellipse cy={6} rx={470} ry={46} fill="#B9803E" opacity={0.35} /><Building kind={s.kind} id={"sy-m" + theme.id.slice(0, 3) + i} pal={pal} ph={0.3} /></g> : null;
        })}
      </svg>
      <div style={{ position: "absolute", left: 40, right: 40, top: v ? 52 : 34, textAlign: "center" }}>
        <div style={{ fontFamily: theme.fontBody, color: soft, fontSize: 36, letterSpacing: "0.1em", ...fade(t, { start: 300, dur: 700 }) }}>The whole journey</div>
        <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: red, fontSize: nameSize([data.brideName + " & " + data.groomName], v ? 84 : 78, v ? 860 : 1300), lineHeight: 1.35, whiteSpace: "nowrap", ...fade(t, { start: 450, dur: 800 }) }}>{data.brideName} &amp; {data.groomName}</div>
      </div>
      {evs.map(({ ev }, i) => {
        const dt = dateParts(ev!.date), tm = prettyTime(ev!.time), tight = v ? cell < 170 : rows > 1;
        const when = [ev!.date ? dt.weekday.slice(0, 3) + ", " + Number(dt.day) + " " + dt.month.slice(0, 3) : "", tm].filter(Boolean).join(" · ");
        const box: React.CSSProperties = v ? { left: 318, width: w - 318 - 50, top: pts[i][1] - cell / 2, height: cell, display: "flex", flexDirection: "column", justifyContent: "center" } : { left: pts[i][0] - cw / 2 + 12, width: cw - 24, top: pts[i][1] + foot + (tight ? 16 : 24), textAlign: "center" };
        const one: React.CSSProperties = { overflow: "hidden", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: tight ? 1 : 2 };
        return (
          <div key={i} style={{ position: "absolute", ...box, ...rise(t, { start: 750 + i * 220, dur: 800, dist: 18 }) }}>
            <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: red, fontSize: Math.max(v ? 36 : 30, nameSize([ev!.name], tight ? 46 : 56, v ? 660 : (cw - 30) * 1.1)), lineHeight: 1.22, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ev!.name}</div>
            <div style={{ fontFamily: theme.fontBody, color: ink, fontSize: tight ? (v ? 37 : 34) : 41, lineHeight: 1.2, whiteSpace: "nowrap" }}>{when}</div>
            {ev!.venue ? <div style={{ fontFamily: theme.fontBody, color: soft, fontSize: tight ? 34 : 36, lineHeight: 1.22, ...one }}>{ev!.venue}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

/** What shaadiYatra draws; its fields, colours and sample text are in ../shaadi-yatra.tsx. */
export const art: Art = {
  backdrop: ({ T, total, theme, W, H, vertical, data }) => (
    <>
      <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} data={data} /><Petals t={T} color={theme.id === "jodhpur" ? "#FFB53C" : "#FF9D3C"} count={9} W={W} H={H} seed={23} />
    </>
  ),

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <X>(a: X, b: X): X {
      return v ? a : b;
    };
    const stops = plan(data);
    const body = (th: Theme, size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: th.ink, fontSize: size, lineHeight: 1.35, ...extra });
    const IN = { kind: "fade" as const, dur: 500 }, AWAY = { kind: "fade" as const, dur: OUT };

    return stops.map((s, i): Scene => {
      const th = inkAt(theme, s.ph);
      const base = { id: s.id, duration: s.dur, in: IN, out: AWAY };
      if (s.ev) {
        const ev = s.ev, d = dateParts(ev.date), tm = prettyTime(ev.time);
        const wait = /banner|wall/.test(stops[i - 1].kind) ? 500 : 0; // until the tall banner or photo wall has left the sky
        return {
          ...base,
          label: ev.name,
          render: ({ t: now, H }, t = now - wait) => (
            <Sky v={v} H={H} gap={S(12, 10)}>
              <Headline t={t} theme={th} v={v} start={450} size={Math.max(nameSize([ev.name], S(168, 146), S(930, 800)), nameSize([longest(ev.name)], S(100, 92), S(930, 800)))} style={{ fontWeight: 600, textWrap: "balance" }} color={th.accent} lineHeight={1.3}>{ev.name}</Headline>
              <DiamondRule t={t} start={800} width={S(360, 380)} color={th.line} />
              {ev.date ? <div style={body(th, S(64, 60), { fontFamily: theme.fontDisplay, fontWeight: 600, marginTop: 14, ...rise(t, { start: 800, dur: 900, dist: 20 }) })}>{d.weekday}, {Number(d.day)} {d.month}</div> : null}
              {tm ? <div style={body(th, S(54, 52), { letterSpacing: "0.06em", ...rise(t, { start: 950, dur: 900, dist: 18 }) })}>{tm}</div> : null}
              {ev.venue ? <div style={body(th, S(52, 48), { marginTop: S(16, 10), textWrap: "balance", ...rise(t, { start: 1100, dur: 900, dist: 16 }) })}>{ev.venue}</div> : null}
              {ev.note ? <div style={body(th, S(44, 42), { color: th.soft, textWrap: "balance", ...fade(t, { start: 1300, dur: 900 }) })}>{ev.note}</div> : null}
            </Sky>
          ),
        };
      }
      switch (s.id) {
        case "title":
          return {
            ...base,
            label: "Opening",
            in: undefined,
            render: ({ t, H }) => (
              <Sky v={v} H={H} gap={S(20, 18)}>
                {data.blessing ? <div style={body(th, S(50, 46), { fontFamily: "var(--f-devanagari)", ...fade(t, { start: 300, dur: 900 }) })}>{data.blessing}</div> : null}
                <Headline t={t} theme={th} v={v} start={800} size={nameSize([longest(data.localTitle)], S(196, 176), S(620, 560))} font="var(--f-rozha)" color={th.accent} lineHeight={1.42}>{data.localTitle}</Headline>
                <DiamondRule t={t} start={1500} width={S(380, 400)} color={th.line} />
                <div style={body(th, S(50, 46), rise(t, { start: 1700, dur: 900, dist: 18 }))}>{data.kicker}</div>
              </Sky>
            ),
          };
        case "names": // the words are on the banner, which belongs to the street (see Banner)
          return { ...base, label: "The couple", render: () => null };
        case "photo":
          return { ...base, label: "Your photo", render: () => null };
        case "families":
          return {
            ...base,
            label: "Families",
            render: ({ t, H }) => (
              <Sky v={v} H={H} gap={S(12, 6)}>
                {lines(data.hosts).length ? <Kicker t={t} theme={th} v={v} start={950} size={S(36, 32)} spacing="0.12em" color={th.accent}>With the blessings of</Kicker> : null}
                {lines(data.hosts).map((l, i) => <Headline key={i} t={t} theme={th} v={v} start={1000 + i * 130} size={nameSize([l], S(56, 42), S(900, 800))} style={{ fontWeight: 600 }} lineHeight={1.3}>{l}</Headline>)}
                <DiamondRule t={t} start={1250} width={S(320, 340)} color={th.line} />
                {[[data.brideName, data.brideParents], [data.groomName, data.groomParents]].filter((x) => x[1]).map(([n, par], i) => (
                  <div key={i} style={{ marginTop: S(10, 4) }}>
                    <Headline t={t} theme={th} v={v} start={1250 + i * 250} size={nameSize([n], S(88, 60), S(880, 780))} style={{ fontWeight: 600 }} color={th.accent} lineHeight={1.25}>{n}</Headline>
                    <div style={body(th, S(46, 40), rise(t, { start: 1450 + i * 250, dur: 900, dist: 16 }))}>{par}</div>
                  </div>
                ))}
              </Sky>
            ),
          };
        case "overview":
          return { ...base, label: "At a glance", render: ({ t, W, H }) => <StreetMap t={t} W={W} H={H} v={v} theme={theme} data={data} stops={stops} /> };
        default:
          return {
            ...base,
            label: "Closing",
            out: undefined,
            render: ({ t, H }) => {
              const w = S(520, 420), up = tw(t, 500, 1500, E.outCubic);
              return (
                <>
                  <div style={{ position: "absolute", left: S(540, 1385) - w / 2, bottom: S(26, 8), opacity: clamp(up * 1.6), transform: `translateY(${f1((1 - up) * 120)}px)` }}>
                    <CoupleFromBehind t={t} w={w} rim={GLOW} day={theme.id === "subah"} />
                  </div>
                  <Sky v={v} H={H} gap={S(26, 22)}>
                    <Headline t={t} theme={th} v={v} start={900} size={S(92, 80)} style={{ fontWeight: 600, textWrap: "balance" }} lineHeight={1.3}>{data.closingLine}</Headline>
                    <DiamondRule t={t} start={1500} width={S(340, 360)} color={th.line} />
                    <div style={{ fontFamily: theme.fontDisplay, fontWeight: 600, color: th.accent, fontSize: nameSize([data.brideName + " & " + data.groomName], S(78, 72), S(920, 820)), lineHeight: 1.35, ...rise(t, { start: 1700, dur: 1000, dist: 20 }) }}>{data.brideName} &amp; {data.groomName}</div>
                    {lines(data.rsvp).map((l, i) => <div key={i} style={body(th, S(44, 42), fade(t, { start: 2100 + i * 150, dur: 900 }))}>{l}</div>)}
                  </Sky>
                </>
              );
            },
          };
      }
    });
  },
};
