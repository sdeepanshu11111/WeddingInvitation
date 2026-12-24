import React from "react";
import type { Scene, SceneCtx, TemplateDef, Theme } from "../types";
import { E, clamp, fade, mix, pop, rise, tw } from "../anim";
import { DiamondRule, Photo, dateParts, prettyTime } from "@/components/primitives";
import { Headline, Kicker, VenueBlock, lines } from "@/components/blocks";
import { SkyWords, Stars, f1, nameSize, rnd } from "@/components/illustrated";

/* New Year (2026-12-24): three illustrated designs, not wedding ones (category "new-year"; the guest page's words for them
   come from lib/occasion.ts).
   - new-year-wishes: midnight on a sea front. 3-2-1, the year rolls over, fireworks over the skyline and the sea, and a
     family on the promenade watching, seen from behind.
   - new-year-party: the same city from a rooftop strung with lights; the date sits in a clock whose hands reach midnight.
   - new-year-resolutions: the first morning. A diary on the window sill; the list writes itself, then "the honest version".
   `year` is a field, so next year needs new sample text only. Everything is a function of time. */

/** The words' area: in 16:9 it ends above the skyline, which these designs have on both sides. */
function Words({ v, H, gap = 0, children }: { v: boolean; H: number; gap?: number; children: React.ReactNode }) {
  if (v)
    return (
      <SkyWords v H={H} gap={gap}>
        {children}
      </SkyWords>
    );
  return <div style={{ position: "absolute", left: 70, width: 850, top: 90, height: 600, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap }}>{children}</div>;
}

const BODONI = "var(--f-bodoni)", HINDI = "var(--f-rozha)";

/* ------------------------------------------------------------------ *
 * The city by the sea
 * ------------------------------------------------------------------ */
type Night = { sky: string[]; far: string; mid: string; near: string; win: string; sea: string[]; fire: string[]; wall: string; wall2: string; fig: string; rim: string };
const NIGHT: Record<string, Night> = {
  midnight: { sky: ["#040720", "#0D1440", "#27246B", "#5B3485", "#B4577F"], far: "#33306F", mid: "#1D2052", near: "#0E1136", win: "#FFD98A", sea: ["#8A4A80", "#221F5C", "#070A28"], fire: ["#FFD166", "#FF6B8B", "#7CE0FF", "#FFF1C9", "#B692FF"], wall: "#2B2A63", wall2: "#0B0D2C", fig: "#090B26", rim: "#FFD79A" },
  gold: { sky: ["#0A0705", "#1C120A", "#3E2412", "#7A431C", "#D08A3C"], far: "#5A3518", mid: "#33200F", near: "#170E07", win: "#FFE09A", sea: ["#A9672B", "#3A220F", "#0C0704"], fire: ["#FFD166", "#FFF1C9", "#FFB347", "#FFE8A3", "#F58E4A"], wall: "#4A2D14", wall2: "#150C05", fig: "#0E0804", rim: "#FFDFA0" },
  rose: { sky: ["#1B0430", "#3D0C54", "#7C1D6D", "#D0457A", "#FFA585"], far: "#7D2B70", mid: "#4B1655", near: "#260A38", win: "#FFE0A0", sea: ["#D9607C", "#551B5C", "#17062A"], fire: ["#FFE08A", "#FF9EC4", "#9BE8FF", "#FFF4DA", "#FFB38A"], wall: "#5F2160", wall2: "#1E0730", fig: "#17052A", rim: "#FFE0B0" },
  teal: { sky: ["#02141A", "#052A33", "#0C4A52", "#2B7C78", "#A6C79A"], far: "#17575A", mid: "#0B383F", near: "#052027", win: "#FFE39A", sea: ["#5D9E8C", "#0F4148", "#031318"], fire: ["#FFE08A", "#7CF0D0", "#FF9A76", "#F6FFE6", "#8CD3FF"], wall: "#17494E", wall2: "#04181D", fig: "#03141A", rim: "#FFE6B0" },
};
const nightOf = (theme: Theme) => NIGHT[theme.id] ?? NIGHT.midnight;
const horizon = (H: number, v: boolean) => (v ? H - 520 : 790);

/** Buildings, left to right, as one path plus their lit windows. */
function towers(W: number, y: number, seed: number, w0: number, w1: number, h0: number, h1: number, low = 0) {
  let body = "", win = "", x = -20, i = 0;
  while (x < W + 20) {
    const w = mix(rnd(i, 1, seed), w0, w1), h = mix(Math.pow(rnd(i, 2, seed), 1.5), h0, h1) * (x < low ? 0.42 : 1), kind = rnd(i, 3, seed);
    const top = y - h;
    body += "M" + f1(x) + " " + y + "V" + f1(top) + (kind < 0.18 ? "L" + f1(x + w * 0.5) + " " + f1(top - w * 0.5) + "L" + f1(x + w) + " " + f1(top) : kind < 0.3 ? "H" + f1(x + w * 0.28) + "V" + f1(top - 22) + "H" + f1(x + w * 0.72) + "V" + f1(top) + "H" + f1(x + w) : "H" + f1(x + w)) + "V" + y + "Z";
    if (kind > 0.86) body += "M" + f1(x + w / 2 - 2) + " " + f1(top) + "V" + f1(top - 46) + "H" + f1(x + w / 2 + 2) + "V" + f1(top) + "Z";
    const cols = Math.max(2, Math.floor(w / 17));
    for (let r = 0; r * 21 + 16 < h - 14; r++) for (let c = 0; c < cols; c++) if (rnd(i * 40 + r, c + 9, seed) > 0.52) win += "M" + f1(x + 7 + (c * (w - 12)) / cols) + " " + f1(top + 14 + r * 21) + "h7v10h-7Z";
    x += w + mix(rnd(i, 4, seed), -2, 5);
    i++;
  }
  return { body, win };
}

/** Everything in the city that stands still. */
const City = React.memo(function City({ W, H, v, night: n }: { W: number; H: number; v: boolean; night: Night }) {
  const y = horizon(H, v);
  const a = towers(W, y, 3, 34, 74, 90, v ? 330 : 300, v ? 0 : 930), b = towers(W, y, 8, 44, 96, 50, v ? 220 : 200, v ? 0 : 930);
  // A cable bridge across the bay, on the right.
  const bx = v ? 700 : 1330, deck = y - 26;
  const pylon = (x: number, h: number) => "M" + (x - 20) + " " + y + "L" + (x - 3) + " " + (deck - h) + "H" + (x + 3) + "L" + (x + 20) + " " + y + "H" + (x + 13) + "L" + x + " " + (deck - h * 0.55) + "L" + (x - 13) + " " + y + "Z";
  const cables = (x: number, h: number, w: number) => Array.from({ length: 9 }, (_, i) => "M" + x + " " + f1(deck - h + i * h * 0.05) + "L" + f1(x - w + i * w * 0.09) + " " + deck + "M" + x + " " + f1(deck - h + i * h * 0.05) + "L" + f1(x + w - i * w * 0.09) + " " + deck).join("");
  return (
    <g>
      <path d={a.body} fill={n.far} />
      <path d={a.win} fill={n.win} opacity={0.42} />
      <path d={b.body} fill={n.mid} />
      <path d={b.win} fill={n.win} opacity={0.78} />
      <g>
        <path d={"M" + (bx - 190) + " " + deck + "H" + (W + 20) + "V" + (deck + 9) + "H" + (bx - 190) + "Z"} fill={n.near} />
        <path d={pylon(bx, 270) + pylon(bx + 270, 210)} fill={n.near} />
        <path d={cables(bx, 262, 170) + cables(bx + 270, 202, 130)} stroke={n.rim} strokeOpacity={0.45} strokeWidth={1.6} fill="none" />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={bx - 180 + i * 38} cy={deck - 5} r={3.4} fill={n.win} />
        ))}
      </g>
    </g>
  );
});

/** One shell: it climbs, bursts into falling sparks, and goes round again. */
function shell(T: number, i: number, x: number, y: number, r: number, from: number, begin: number) {
  const P = 2750 + rnd(i, 1, 21) * 1100;
  const t = T - begin - [0, 1500, 700, 2050, 1150, 350, 2450][i % 7]; // always one in the air
  if (t < 0) return null;
  const q = t % P, k = Math.floor(t / P);
  const cx = x + (rnd(i, k + 3, 22) - 0.5) * r * 0.5, cy = y + (rnd(i, k + 4, 22) - 0.5) * r * 0.35;
  if (q < 620) {
    const u = E.outCubic(q / 620), yy = mix(u, from, cy);
    return { cx, cy, up: "M" + f1(cx) + " " + f1(yy) + "V" + f1(Math.min(from, yy + 90 * (1 - u) + 14)), a: 0.8, rays: "", inner: "", dots: [] as [number, number][] };
  }
  const b = clamp((q - 620) / 1900);
  if (b >= 1) return null;
  const o = E.outQuart(b), n = 26;
  const ray = (R: number, len: number, turn: number, m: number) => {
    let d = "";
    for (let j = 0; j < m; j++) {
      const an = ((j + turn) / m) * Math.PI * 2, rr = R * o * (0.92 + rnd(j, i, 23) * 0.12), r0 = rr * (1 - len * (1 - b * 0.55)), g = R * 0.3 * b * b;
      d += "M" + f1(cx + Math.cos(an) * r0) + " " + f1(cy + Math.sin(an) * r0 + g * 0.7) + "L" + f1(cx + Math.cos(an) * rr) + " " + f1(cy + Math.sin(an) * rr + g);
    }
    return d;
  };
  const dots: [number, number][] = Array.from({ length: 9 }, (_, j) => {
    const an = (j / 9) * Math.PI * 2 + i;
    return [cx + Math.cos(an) * r * o * 1.06, cy + Math.sin(an) * r * o * 1.06 + r * 0.32 * b * b];
  });
  return { cx, cy, up: "", a: 1 - b * b, rays: ray(r, 0.42, 0, n), inner: ray(r * 0.58, 0.5, 0.5, 16), dots };
}

const SHOW_V: [number, number, number][] = [[190, 930, 185], [860, 900, 200], [540, 1010, 165], [60, 150, 130], [1010, 130, 140], [330, 1090, 120], [750, 1100, 120]];
const SHOW_H: [number, number, number][] = [[1130, 210, 160], [1500, 170, 205], [1790, 280, 150], [1310, 440, 150], [1660, 470, 165], [980, 400, 110], [1880, 520, 120]];

/** Fireworks over the city, with their colour on the water. `begin`: when the first ones go up. */
function Fireworks({ T, W, H, v, n, begin }: { T: number; W: number; H: number; v: boolean; n: Night; begin: number }) {
  if (T < begin) return null;
  const y0 = horizon(H, v), lift = v ? H - 1920 : 0;
  return (
    <g fill="none" strokeLinecap="round">
      {(v ? SHOW_V : SHOW_H).map(([x, y, r], i) => {
        const s = shell(T, i, x, y + (y > 500 && v ? lift : 0), r, y0 - 40, begin);
        if (!s) return null;
        const c = n.fire[i % n.fire.length], c2 = n.fire[(i + 2) % n.fire.length];
        return (
          <g key={i} opacity={s.a}>
            {s.up ? <path d={s.up} stroke={n.fire[3]} strokeWidth={4} /> : null}
            {s.rays ? (
              <>
                <circle cx={s.cx} cy={s.cy} r={r * 1.7} fill={"url(#ny-f" + (i % n.fire.length) + ")"} opacity={0.5 * s.a} />
                <path d={s.rays} stroke={c} strokeWidth={5} />
                <path d={s.inner} stroke={c2} strokeWidth={4} />
                {s.dots.map(([a, b], j) => (
                  <circle key={j} cx={f1(a)} cy={f1(b)} r={4.5} fill={n.fire[3]} />
                ))}
                <ellipse cx={s.cx} cy={y0 + 60 + (y0 - s.cy) * 0.16} rx={r * 0.34} ry={r * 0.9} fill={c} opacity={0.2 * s.a} />
              </>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** The night the first two designs happen in. */
function EveSky({ T, total, W, H, v, theme, begin, sea }: { T: number; total: number; W: number; H: number; v: boolean; theme: Theme; begin: number; sea: boolean }) {
  const n = nightOf(theme), y = horizon(H, v), go = clamp(T / Math.max(1, total));
  const flash = T > begin ? 0.035 + 0.025 * Math.sin((T - begin) / 420) : 0;
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ny-sky" x1="0" y1="0" x2="0" y2="1">
          {n.sky.map((c, i) => (
            <stop key={i} offset={[0, 0.3, 0.6, 0.85, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="ny-sea" x1="0" y1="0" x2="0" y2="1">
          {n.sea.map((c, i) => (
            <stop key={i} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
        {n.fire.map((c, i) => (
          <radialGradient key={i} id={"ny-f" + i}>
            <stop offset="0" stopColor={c} stopOpacity={0.75} />
            <stop offset="1" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
        <radialGradient id="ny-lamp">
          <stop offset="0" stopColor={n.win} stopOpacity={0.85} />
          <stop offset="0.25" stopColor={n.win} stopOpacity={0.3} />
          <stop offset="1" stopColor={n.win} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={y + 2} fill="url(#ny-sky)" />
      <Stars W={W} H={H} n={v ? 80 : 100} />
      <rect width={W} height={y} fill={n.fire[0]} opacity={flash} />
      <Fireworks T={T} W={W} H={H} v={v} n={n} begin={begin} />
      <g transform={"translate(" + f1(W / 2) + " " + y + ") scale(" + (1 + go * 0.05).toFixed(4) + ") translate(" + f1(-W / 2) + " " + -y + ")"}>
        <City W={W} H={H} v={v} night={n} />
      </g>
      {sea ? (
        <g>
          <rect y={y} width={W} height={H - y} fill="url(#ny-sea)" />
          {/* light on the water */}
          {Array.from({ length: 30 }, (_, i) => {
            const q = Math.pow((i + 1) / 30, 1.5), w = 30 + rnd(i, 2, 31) * 170 * (0.4 + q);
            return <rect key={i} x={f1(rnd(i, 1, 31) * W + Math.sin(T / 900 + i * 1.3) * 18 - w / 2)} y={f1(y + 6 + q * (H - y) * 0.86)} width={f1(w)} height={2 + q * 4} rx={3} fill={i % 3 ? n.win : n.fire[i % 5]} opacity={0.16 + 0.12 * Math.sin(T / 700 + i)} />;
          })}
          {/* the necklace of lamps along the bay */}
          {Array.from({ length: 17 }, (_, i) => {
            const q = i / 16, u = 1 - Math.pow(1 - q, 1.7);
            const x = mix(u, v ? -30 : -40, v ? 640 : 1240), yy = y + (H - y) * (v ? 0.5 : 0.56) * Math.pow(1 - q, 2.1) + 6;
            const s = 0.22 + 0.95 * Math.pow(1 - q, 1.8);
            return (
              <g key={i} transform={"translate(" + f1(x) + " " + f1(yy) + ") scale(" + s.toFixed(3) + ")"}>
                <circle cy={-74} r={74} fill="url(#ny-lamp)" />
                <path d="M-3 0V-74H3V0Z" fill={n.near} />
                <circle cy={-76} r={9} fill={n.win} />
                <rect x={-5} y={14} width={10} height={90} rx={5} fill={n.win} opacity={0.18} />
              </g>
            );
          })}
        </g>
      ) : (
        <rect y={y} width={W} height={H - y} fill={n.near} />
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * People, from behind, in silhouette with the fireworks on their edges
 * ------------------------------------------------------------------ */
/** Grandmother, mother in a saree, father with a child on his shoulders, a girl with plaits, grandfather with a stick.
    900 x 620, feet at y = 600. */
function Family({ t, w, n }: { t: number; w: number; n: Night }) {
  const wave = Math.sin(t / 330) * 13;
  const rim = { fill: n.fig, stroke: n.rim, strokeWidth: 3, strokeOpacity: 0.5, strokeLinejoin: "round" as const };
  return (
    <svg width={w} height={(w * 620) / 900} viewBox="0 0 900 620" style={{ display: "block", overflow: "visible" }}>
      {/* grandmother: shawl, bun */}
      <g transform="translate(118 0)" {...rim}>
        <path d="M-50 600C-58 500 -60 420 -44 356C-34 322 34 322 44 356C60 420 58 500 50 600Z" />
        <path d="M-46 352C-58 420 -52 470 -32 492L30 476C52 440 54 392 44 350Z" />
        <circle cy={300} r={30} />
        <circle cy={276} r={14} />
      </g>
      {/* mother: saree, plait, pallu */}
      <g transform="translate(262 0)" {...rim}>
        <path d="M-40 408C-64 480 -72 548 -74 600H70C66 540 56 470 38 408Z" />
        <path d="M-42 292C-52 330 -46 376 -40 412H38C44 376 50 330 42 292C24 276 -24 276 -42 292Z" />
        <path d="M-42 296C-60 330 -66 372 -58 420L-40 418C-42 376 -38 344 -28 312Z" />
        <path d="M36 290C62 330 76 420 74 520C66 536 48 530 42 518C40 440 34 360 10 288Z" />
        <circle cy={240} r={31} />
        <path d="M-8 262C-12 310 -10 352 -4 384L6 384C12 350 12 306 8 262Z" />
      </g>
      {/* the girl holding her hand, two plaits */}
      <g transform="translate(372 0)" {...rim}>
        <path d="M-20 440L-46 548H46L20 440Z M-22 548V600H-6V548Z M6 548V600H22V548Z" />
        <path d="M-24 398C-28 420 -24 440 -20 446H20C24 440 28 420 24 398C12 388 -12 388 -24 398Z" />
        <path d="M-24 402L-64 424L-58 434L-20 420Z" />
        <circle cy={360} r={27} />
        <path d="M-22 372L-36 422L-26 424L-12 380Z M22 372L36 422L26 424L12 380Z" />
      </g>
      {/* father, kurta, with the small one on his shoulders */}
      <g transform="translate(520 0)" {...rim}>
        <path d="M-34 500L-32 600H-8L-2 508L8 600H32L36 500Z" />
        <path d="M-52 286C-62 360 -52 460 -48 528H50C54 460 62 360 52 286C30 266 -30 266 -52 286Z" />
        <path d="M-52 290C-74 316 -72 270 -40 222L-28 230C-46 272 -44 300 -30 312Z M52 290C74 316 72 270 40 222L28 230C46 272 44 300 30 312Z" />
        <circle cy={232} r={31} />
        <g>
          <path d="M-30 200C-34 160 -28 128 0 124C28 128 34 160 30 200C44 214 44 240 36 250L20 244L14 206H-14L-20 244L-36 250C-44 240 -44 214 -30 200Z" />
          <path d={"M-24 146L" + f1(-62 + wave * 0.4) + " " + f1(94 - wave) + "L" + f1(-52 + wave * 0.4) + " " + f1(86 - wave) + "L-14 134Z M24 146L" + f1(62 + wave * 0.4) + " " + f1(94 + wave) + "L" + f1(52 + wave * 0.4) + " " + f1(86 + wave) + "L14 134Z"} />
          <circle cy={96} r={25} />
        </g>
      </g>
      {/* grandfather: shawl over the shoulder, stick */}
      <g transform="translate(690 0)" {...rim}>
        <path d="M-32 500L-30 600H-8L-2 510L6 600H30L32 500Z" />
        <path d="M-46 306C-54 380 -48 460 -44 524H46C50 460 54 380 46 306C28 288 -28 288 -46 306Z" />
        <path d="M44 312C62 350 66 396 62 432L50 432C48 396 42 360 30 330Z M58 424H66V600H58Z" />
        <path d="M-46 306C-20 320 20 380 34 470L12 476C-6 400 -30 350 -50 336Z" fill={n.wall} />
        <circle cy={252} r={30} />
      </g>
    </svg>
  );
}

/** A low sea wall for them to stand at. */
function SeaWall({ w, h, n }: { w: number; h: number; n: Night }) {
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id="ny-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={n.wall} />
          <stop offset="1" stopColor={n.wall2} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#ny-wall)" />
      <rect width={w} height={7} fill={n.rim} opacity={0.5} />
      <path d={Array.from({ length: 12 }, (_, i) => "M" + f1((i / 11) * w) + " 0L" + f1(((i / 11) * 1.9 - 0.45) * w) + " " + h).join("") + "M0 " + f1(h * 0.42) + "H" + w} stroke={n.rim} strokeOpacity={0.12} strokeWidth={3} />
    </svg>
  );
}

/** Friends dancing on the roof. 900 x 560, feet at y = 545. */
function Dancers({ t, w, n }: { t: number; w: number; n: Night }) {
  const rim = { fill: n.fig, stroke: n.rim, strokeWidth: 3, strokeOpacity: 0.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const people = [
    { x: 110, s: 0.94, dress: true }, { x: 262, s: 1.04, dress: false }, { x: 430, s: 0.98, dress: true }, { x: 600, s: 1.06, dress: false }, { x: 772, s: 0.95, dress: true },
  ];
  return (
    <svg width={w} height={(w * 560) / 900} viewBox="0 0 900 560" style={{ display: "block", overflow: "visible" }}>
      {people.map((p, i) => {
        const beat = Math.sin(t / 260 + i * 1.3), lean = beat * 4, hop = Math.abs(beat) * 9;
        const a = Math.sin(t / 310 + i * 2) * 20, b = Math.sin(t / 270 + i) * 20;
        return (
          <g key={i} transform={"translate(" + p.x + " " + f1(545 - hop) + ") scale(" + p.s + ") rotate(" + f1(lean) + ")"} {...rim}>
            {p.dress ? <path d="M-34 -250C-46 -160 -70 -90 -78 -62H78C70 -90 46 -160 34 -250Z M-26 -62L-22 0H-6V-62Z M6 -62L10 0H26L24 -62Z" /> : <path d="M-38 -200L-36 0H-10L0 -150L12 0H38L40 -200Z" />}
            <path d="M-42 -340C-46 -290 -40 -230 -38 -190H38C40 -230 46 -290 42 -340C26 -354 -26 -354 -42 -340Z" />
            <path d={"M-38 -332Q-78 -350 " + f1(-74 + a) + " -432"} fill="none" strokeWidth={24} stroke={n.fig} strokeOpacity={1} />
            <path d={"M38 -332Q78 -350 " + f1(74 + b) + " -436"} fill="none" strokeWidth={24} stroke={n.fig} strokeOpacity={1} />
            <circle cy={-386} r={29} />
            {p.dress ? <path d="M-28 -392C-34 -350 -28 -316 -14 -304H14C28 -316 34 -350 28 -392Z" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

/** Bulbs strung across the roof. */
function StringLights({ t, W, y, n, rows }: { t: number; W: number; y: number; n: Night; rows: [number, number][] }) {
  return (
    <svg width={W} height={600} viewBox={"0 0 " + W + " 600"} style={{ position: "absolute", left: 0, top: y, overflow: "visible" }}>
      <defs>
        <radialGradient id="ny-bulb">
          <stop offset="0" stopColor={n.win} stopOpacity={0.6} />
          <stop offset="1" stopColor={n.win} stopOpacity={0} />
        </radialGradient>
      </defs>
      {rows.map(([dy, sag], r) => (
        <g key={r}>
          <path d={"M-20 " + dy + "Q" + W / 2 + " " + (dy + sag * 2) + " " + (W + 20) + " " + (dy + (r % 2 ? 50 : -30))} fill="none" stroke={n.near} strokeWidth={4} />
          {Array.from({ length: 13 }, (_, i) => {
            const q = (i + 0.5) / 13, x = -20 + q * (W + 40), yy = (1 - q) * (1 - q) * dy + 2 * q * (1 - q) * (dy + sag * 2) + q * q * (dy + (r % 2 ? 50 : -30));
            const g = 0.7 + 0.3 * Math.sin(t / 420 + i * 1.9 + r);
            return (
              <g key={i} transform={"translate(" + f1(x) + " " + f1(yy) + ")"}>
                <circle cy={20} r={58} fill="url(#ny-bulb)" opacity={0.7 * g} />
                <path d="M-5 0H5V9H-5Z" fill={n.near} />
                <ellipse cy={20} rx={10} ry={13} fill={n.win} opacity={0.6 + 0.4 * g} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Words
 * ------------------------------------------------------------------ */
const yearOf = (d: Record<string, any>) => (/^\d{4}$/.test(String(d.year ?? "").trim()) ? String(d.year).trim() : "2027");

/** The year, with every digit that changes rolling over at `at`. */
function YearRoll({ t, year, size, at, color }: { t: number; year: string; size: number; at: number; color: string }) {
  const old = String(+year - 1).padStart(4, "0");
  const o = tw(t, at, 900, E.inOutCubic), hit = tw(t, at + 780, 700, E.outBack);
  return (
    <div style={{ display: "flex", fontFamily: BODONI, fontWeight: 600, fontSize: size, lineHeight: 1, color, transform: "scale(" + mix(hit, 1, 1.06).toFixed(4) + ")", ...fade(t, { start: at - 700, dur: 500 }) }}>
      {year.split("").map((c, i) =>
        c === old[i] ? (
          <span key={i}>{c}</span>
        ) : (
          <span key={i} style={{ display: "inline-block", height: "1em", overflow: "hidden" }}>
            <span style={{ display: "block", transform: "translateY(" + f1(-50 * o) + "%)" }}>
              <span style={{ display: "block", height: "1em" }}>{old[i]}</span>
              <span style={{ display: "block", height: "1em" }}>{c}</span>
            </span>
          </span>
        ),
      )}
    </div>
  );
}

/** 3, 2, 1: each number in a ring that runs out. */
function Count({ t, v, color, ink }: { t: number; v: boolean; color: string; ink: string }) {
  const R = v ? 230 : 210, len = 2 * Math.PI * R;
  return (
    <>
      {[3, 2, 1].map((n, i) => {
        const q = t - 350 - i * 900;
        if (q < 0 || q >= 900) return null;
        const inn = tw(q, 0, 320, E.outBack);
        return (
          <div key={n} style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: clamp(q / 120) * (1 - tw(q, 740, 160, E.inQuad)) }}>
            <svg width={R * 2 + 40} height={R * 2 + 40} viewBox={-R - 20 + " " + (-R - 20) + " " + (R * 2 + 40) + " " + (R * 2 + 40)} style={{ position: "absolute" }}>
              <circle r={R} fill="none" stroke={ink} strokeOpacity={0.2} strokeWidth={8} />
              <circle r={R} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={f1((len * q) / 900)} transform="rotate(-90)" />
            </svg>
            <div style={{ fontFamily: BODONI, fontWeight: 600, fontSize: v ? 320 : 290, lineHeight: 1, color: ink, transform: "scale(" + mix(inn, 0.5, 1).toFixed(4) + ")" }}>{n}</div>
          </div>
        );
      })}
    </>
  );
}

const MIDNIGHT = 3700; // when the year turns, in the wishes design

/* The palettes of the two night designs. */
const NIGHTS = [
  { id: "midnight", name: "Midnight", ink: "#FFFFFF", soft: "#D9D6F5", accent: "#FFD166", bg: "#27246B", bg2: "#070A28", line: "#E9B65C" },
  { id: "gold", name: "Black & Gold", ink: "#FFF8EA", soft: "#E9D3AE", accent: "#FFD98A", bg: "#4A2D14", bg2: "#0C0704", line: "#D9A24E" },
  { id: "rose", name: "Pink Party", ink: "#FFF7F4", soft: "#FFD3DC", accent: "#FFE08A", bg: "#7C1D6D", bg2: "#1B0430", line: "#FFB38A" },
  { id: "teal", name: "Teal", ink: "#F7FFFB", soft: "#CBE6DC", accent: "#FFE08A", bg: "#0C4A52", bg2: "#02141A", line: "#D9C37A" },
];
const thumbYear = (p: { bg: string; bg2: string; accent: string }) => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
    <svg width="54" height="54" viewBox="-50 -50 100 100" stroke={p.accent} strokeWidth={5} strokeLinecap="round">
      <path d={Array.from({ length: 12 }, (_, i) => "M" + f1(Math.cos((i * Math.PI) / 6) * 16) + " " + f1(Math.sin((i * Math.PI) / 6) * 16) + "L" + f1(Math.cos((i * Math.PI) / 6) * 42) + " " + f1(Math.sin((i * Math.PI) / 6) * 42)).join("")} />
    </svg>
  </div>
);

const sizes = (orientation: string) => {
  const v = orientation === "vertical";
  return { v, S: <T,>(a: T, b: T): T => (v ? a : b) };
};

/** Lines that arrive one after another. */
function Lines({ t, items, start, step, style }: { t: number; items: string[]; start: number; step: number; style: React.CSSProperties }) {
  return (
    <div>
      {items.map((l, i) => (
        <div key={i} style={{ ...style, ...rise(t, { start: start + i * step, dur: 900, dist: 26 }) }}>
          {l}
        </div>
      ))}
    </div>
  );
}

function photoScene(data: Record<string, any>, theme: Theme, v: boolean, caption: string): Scene {
  return {
    id: "photo",
    label: "Your photo",
    duration: 5600,
    in: { kind: "zoom-in", dur: 900 },
    out: { kind: "fade", dur: 800 },
    render: ({ t, d, W, H }) => {
      const w = v ? 780 : 640, h = v ? 1000 : 760;
      return (
        <div style={{ position: "absolute", left: v ? (W - w) / 2 : 150, top: (H - h) / 2 - (v ? 60 : 20), width: w, background: "#FFFDF8", padding: 28, boxSizing: "border-box", borderRadius: 10, boxShadow: "0 40px 90px rgba(0,0,0,0.45)", transform: "rotate(-2deg)" }}>
          <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: h - 160 }} />
          <div style={{ fontFamily: "var(--f-caveat)", fontWeight: 600, color: "#2A2440", fontSize: v ? 64 : 58, textAlign: "center", lineHeight: 1.2, paddingTop: 18, ...fade(t, { start: 900, dur: 800 }) }}>{caption}</div>
        </div>
      );
    },
  };
}

/* ================================================================== *
 * 1. Wishes
 * ================================================================== */
export const newYearWishes: TemplateDef = {
  id: "new-year-wishes",
  name: "Midnight Wishes",
  tagline: "3, 2, 1: the year rolls over, fireworks light the bay and your family sends its New Year wishes",
  tags: ["New Year", "Wishes", "Fireworks"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: BODONI, body: "var(--f-marcellus)" },
  palettes: NIGHTS,
  thumb: thumbYear,
  groups: [
    {
      title: "From",
      fields: [
        { key: "nameA", type: "text", label: "Your name or family", placeholder: "The Mehta Family", max: 30 },
        { key: "photo", type: "image", label: "A photo from this year", ratio: "3 / 4", hint: "Optional. It gets a scene of its own." },
        { key: "caption", type: "text", label: "Under the photo", placeholder: "Thank you for this year", max: 32 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "year", type: "text", label: "New year", placeholder: "2027", max: 4 },
        { key: "title", type: "text", label: "Greeting", placeholder: "Happy New Year", max: 28 },
        { key: "local", type: "text", label: "In your language", placeholder: "नए साल की शुभकामनाएँ", max: 40, hint: "Leave it empty to skip this line." },
        { key: "message", type: "textarea", label: "Your wishes, one per line", placeholder: "More slow mornings\nMore chai with old friends", max: 200, hint: "Up to 5 short lines." },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "See you on the other side", max: 48 },
      ],
    },
  ],
  defaults: {
    nameA: "The Mehta Family",
    photo: null,
    caption: "Thank you for this year",
    year: "2027",
    title: "Happy New Year",
    local: "नए साल की शुभकामनाएँ",
    message: "More slow mornings.\nMore chai with old friends.\nMore calls home.\nAnd whatever you are waiting for.",
    closingLine: "With love, until we meet",
  },
  backdrop: ({ T, total, theme, W, H, vertical }) => <EveSky T={T} total={total} W={W} H={H} v={vertical} theme={theme} begin={MIDNIGHT + 500} sea />,
  build: (data, orientation, theme) => {
    const { v, S } = sizes(orientation);
    const n = nightOf(theme), year = yearOf(data);
    const wishes = lines(data.message).slice(0, 5);
    const local = (size: number, t: number, start: number) => (data.local ? <div style={{ fontFamily: HINDI, color: theme.accent, fontSize: nameSize([data.local], size, S(900, 820)), lineHeight: 1.45, ...rise(t, { start, dur: 900, dist: 16 }) }}>{data.local}</div> : null);
    return [
      {
        id: "title",
        label: "Midnight",
        duration: 7600,
        out: { kind: "fade", dur: 700 },
        render: ({ t, H }: SceneCtx) => (
          <Words v={v} H={H} gap={S(26, 22)}>
            <div style={{ position: "absolute", inset: 0 }}>
              <Count t={t} v={v} color={theme.accent} ink={theme.ink} />
            </div>
            <YearRoll t={t} year={year} size={S(350, 310)} at={MIDNIGHT - 300} color={theme.accent} />
            <Headline t={t} theme={theme} v={v} start={MIDNIGHT + 1000} size={nameSize([data.title], S(112, 104), S(920, 830))} lineHeight={1.3}>
              {data.title}
            </Headline>
          </Words>
        ),
      },
      ...(wishes.length
        ? [
            {
              id: "message",
              label: "Wishes",
              duration: 3000 + wishes.length * 1000,
              in: { kind: "fade" as const, dur: 700 },
              out: { kind: "fade" as const, dur: 700 },
              render: ({ t, H }: SceneCtx) => (
                <Words v={v} H={H} gap={S(26, 24)}>
                  <Kicker t={t} theme={theme} v={v} start={100} size={S(34, 30)} spacing="0.16em" color={theme.accent}>
                    For you in {year}
                  </Kicker>
                  <Lines t={t} items={wishes} start={400} step={850} style={{ fontFamily: BODONI, color: theme.ink, fontSize: nameSize([[...wishes].sort((a, b) => b.length - a.length)[0].slice(0, 30)], S(62, 60), S(940, 850)), lineHeight: 1.55 }} />
                </Words>
              ),
            },
          ]
        : []),
      ...(data.photo?.src ? [photoScene(data, theme, v, data.caption)] : []),
      {
        id: "names",
        label: "From you",
        duration: 6800,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }: SceneCtx) => {
          const up = tw(t, 0, 1400, E.outCubic), w = S(940, 820);
          return (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H, transform: "translateY(" + f1((1 - up) * 150) + "px)", opacity: clamp(up * 1.6) }}>
                <SeaWall w={W} h={S(150, 90)} n={n} />
                <div style={{ position: "absolute", left: S((W - w) / 2 + 20, 1010), bottom: S(100, 56) }}>
                  <Family t={t} w={w} n={n} />
                </div>
              </div>
              <Words v={v} H={H} gap={S(14, 16)}>
                <Headline t={t} theme={theme} v={v} start={400} size={nameSize([data.title], S(118, 108), S(930, 840))} lineHeight={1.25}>
                  {data.title}
                </Headline>
                {local(S(60, 56), t, 1000)}
                <DiamondRule t={t} start={1300} width={S(340, 360)} color={theme.line} />
                <div style={{ fontFamily: theme.fontBody, color: theme.soft, fontSize: S(42, 40), ...fade(t, { start: 1500, dur: 800 }) }}>from</div>
                <Headline t={t} theme={theme} v={v} start={1700} size={nameSize([data.nameA], S(86, 82), S(920, 830))} color={theme.accent} lineHeight={1.3}>
                  {data.nameA}
                </Headline>
              </Words>
            </>
          );
        },
      },
      {
        id: "close",
        label: "Closing",
        duration: 5600,
        in: { kind: "fade", dur: 900 },
        render: ({ t, H }: SceneCtx) => (
          <Words v={v} H={H} gap={S(24, 22)}>
            <div style={{ fontFamily: BODONI, fontWeight: 600, fontSize: S(300, 270), lineHeight: 1, color: theme.accent, ...pop(t, { start: 200, dur: 900 }) }}>{year}</div>
            <Headline t={t} theme={theme} v={v} start={800} size={S(74, 70)} lineHeight={1.3}>
              {data.closingLine}
            </Headline>
            <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(50, 46), ...rise(t, { start: 1400, dur: 900, dist: 16 }) }}>{data.nameA}</div>
          </Words>
        ),
      },
    ] as Scene[];
  },
};

/* ================================================================== *
 * 2. The party
 * ================================================================== */
function Clock({ t, size, theme, n }: { t: number; size: number; theme: Theme; n: Night }) {
  const go = tw(t, 500, 3400, E.inOutCubic); // from 11:35 to midnight
  const min = mix(go, -150, 0), hr = mix(go, -12.5, 0);
  return (
    <svg width={size} height={size} viewBox="-200 -200 400 400" style={{ overflow: "visible", display: "block", ...pop(t, { start: 0, dur: 900 }) }}>
      <circle r={226} fill={n.win} opacity={0.12 + 0.1 * tw(t, 3700, 600)} />
      <circle r={186} fill={n.near} stroke={theme.accent} strokeWidth={9} />
      <circle r={168} fill="none" stroke={theme.accent} strokeOpacity={0.4} strokeWidth={2.5} />
      <g stroke={theme.ink} strokeLinecap="round">
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={"M0 " + (i % 5 ? -158 : -142) + "V-162"} strokeWidth={i % 5 ? 2.5 : 8} strokeOpacity={i % 5 ? 0.45 : 1} transform={"rotate(" + i * 6 + ")"} />
        ))}
      </g>
      <path d="M-7 14L-5 -84L0 -98L5 -84L7 14Z" fill={theme.ink} transform={"rotate(" + f1(hr) + ")"} />
      <path d="M-5 20L-3.5 -128L0 -142L3.5 -128L5 20Z" fill={theme.accent} transform={"rotate(" + f1(min) + ")"} />
      <circle r={11} fill={theme.accent} />
    </svg>
  );
}

export const newYearParty: TemplateDef = {
  id: "new-year-party",
  name: "Rooftop Countdown",
  tagline: "A New Year's Eve party invite: string lights, friends dancing over the city and a clock that strikes midnight",
  tags: ["New Year", "Party", "Invite"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: BODONI, body: "var(--f-marcellus)" },
  palettes: [NIGHTS[2], NIGHTS[1], NIGHTS[0], NIGHTS[3]],
  thumb: thumbYear,
  groups: [
    {
      title: "The party",
      fields: [
        { key: "title", type: "text", label: "Party name", placeholder: "New Year's Eve", max: 28 },
        { key: "kicker", type: "text", label: "Line above it", placeholder: "You're invited to our", max: 40 },
        { key: "nameA", type: "text", label: "Hosted by", placeholder: "Riya & Kabir", max: 30 },
        { key: "photo", type: "image", label: "Photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own." },
        { key: "caption", type: "text", label: "Under the photo", placeholder: "Same people, new year", max: 32 },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Starts at" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Our rooftop", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "14 Carter Road, Bandra West\nMumbai", max: 100 },
      ],
    },
    {
      title: "Good to know",
      fields: [
        { key: "details", type: "textarea", label: "Details, one per line", placeholder: "Dress code: something that shines\nDinner from 9", max: 180, hint: "Up to 4 short lines." },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Don't let us count alone", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    title: "New Year's Eve",
    kicker: "You're invited to our",
    nameA: "Riya & Kabir",
    photo: null,
    caption: "Same people, new year",
    weddingDate: "2026-12-31", // the real date of every such party, so it is not treated as a sample (lib/inviteDetails.ts)
    weddingTime: "20:30",
    venueName: "Our rooftop",
    venueAddress: "Carter Road, Bandra West\nMumbai",
    details: "Dress code: something that shines\nDinner from 9, dancing till late\nCountdown on the roof at 11:59",
    closingLine: "Don't let us count alone",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
  backdrop: ({ T, total, theme, W, H, vertical: v }) => {
    const n = nightOf(theme);
    return (
      <>
        <EveSky T={T} total={total} W={W} H={H} v={v} theme={theme} begin={total - 5200} sea={false} />
        <StringLights t={T} W={W} y={v ? 0 : -30} n={n} rows={v ? [[0, 40], [110, -34]] : [[40, 26], [110, -26]]} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H }}>
          <SeaWall w={W} h={v ? 520 : 290} n={n} />
        </div>
      </>
    );
  },
  build: (data, orientation, theme) => {
    const { v, S } = sizes(orientation);
    const n = nightOf(theme), d = dateParts(data.weddingDate), time = prettyTime(data.weddingTime);
    const info = lines(data.details).slice(0, 4);
    const crowd = (t: number, W: number, up = 1) => (
      <div style={{ position: "absolute", left: S((W - 960) / 2, 1000), bottom: S(110, 60), transform: "translateY(" + f1((1 - up) * 160) + "px)", opacity: clamp(up * 1.6) }}>
        <Dancers t={t} w={S(960, 860)} n={n} />
      </div>
    );
    return [
      {
        id: "names",
        label: "The party",
        duration: 6600,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }: SceneCtx) => (
          <>
            {crowd(t, W, tw(t, 0, 1400, E.outCubic))}
            <Words v={v} H={H} gap={S(16, 18)}>
              <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(48, 44), ...fade(t, { start: 300, dur: 800 }) }}>{data.kicker}</div>
              <Headline t={t} theme={theme} v={v} start={600} size={nameSize([data.title], S(134, 124), S(940, 850))} color={theme.accent} lineHeight={1.25}>
                {data.title}
              </Headline>
              <div style={{ fontFamily: BODONI, color: theme.ink, fontSize: S(56, 52), ...rise(t, { start: 1300, dur: 900, dist: 16 }) }}>
                {d.weekday}, {Number(d.day)} {d.month}
              </div>
              <DiamondRule t={t} start={1500} width={S(340, 360)} color={theme.line} />
              <div style={{ fontFamily: theme.fontBody, color: theme.soft, fontSize: S(42, 40), ...fade(t, { start: 1700, dur: 800 }) }}>with</div>
              <Headline t={t} theme={theme} v={v} start={1800} size={nameSize([data.nameA], S(82, 78), S(920, 830))} lineHeight={1.3}>
                {data.nameA}
              </Headline>
            </Words>
          </>
        ),
      },
      ...(data.photo?.src ? [photoScene(data, theme, v, data.caption)] : []),
      {
        id: "date",
        label: "Date",
        duration: 6400,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }: SceneCtx) => (
          <div style={{ position: "absolute", left: S(0, 70), right: S(0, undefined as any), width: S(undefined as any, 850), top: S(190, 90), height: S(H - 1190, 600), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: S(40, 26), textAlign: "center" }}>
            <Clock t={t} size={S(480, 390)} theme={theme} n={n} />
            <div>
              <Headline t={t} theme={theme} v={v} start={900} size={nameSize([d.weekday + ", 31 " + d.month], S(82, 70), S(960, 850))} color={theme.accent} lineHeight={1.25}>
                {d.weekday}, {Number(d.day)} {d.month}
              </Headline>
              {time ? <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(54, 48), marginTop: 10, ...rise(t, { start: 1500, dur: 900, dist: 16 }) }}>from {time}</div> : null}
            </div>
          </div>
        ),
      },
      {
        id: "venue",
        label: "Venue",
        duration: 5200 + info.length * 500,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }: SceneCtx) => (
          <>
            {crowd(t, W)}
            <Words v={v} H={H} gap={S(30, 26)}>
              <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={150} label="" name={data.venueName} address={data.venueAddress} nameSize={nameSize([data.venueName], S(104, 96), S(920, 830))} maxWidth={S(940, 850)} />
              {info.length ? <DiamondRule t={t} start={1300} width={S(300, 320)} color={theme.line} /> : null}
              <Lines t={t} items={info} start={1500} step={450} style={{ fontFamily: theme.fontBody, color: theme.accent, fontSize: S(44, 40), lineHeight: 1.5 }} />
            </Words>
          </>
        ),
      },
      {
        id: "close",
        label: "Midnight",
        duration: 5600,
        in: { kind: "fade", dur: 700 },
        render: ({ t, W, H }: SceneCtx) => (
          <>
            {crowd(t, W)}
            <Words v={v} H={H} gap={S(24, 22)}>
              <div style={{ fontFamily: BODONI, fontWeight: 600, fontSize: S(290, 260), lineHeight: 1, color: theme.accent, ...pop(t, { start: 200, dur: 900 }) }}>{String(+String(data.weddingDate || "2026").slice(0, 4) + 1)}</div>
              <Headline t={t} theme={theme} v={v} start={800} size={nameSize([data.closingLine], S(78, 72), S(1000, 900))} lineHeight={1.3}>
                {data.closingLine}
              </Headline>
              {data.rsvp ? <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(44, 40), ...fade(t, { start: 1500, dur: 900 }) }}>{data.rsvp}</div> : null}
            </Words>
          </>
        ),
      },
    ] as Scene[];
  },
};

/* ================================================================== *
 * 3. Resolutions
 * ================================================================== */
type Dawn = { sky: string[]; sun: string; halo: string; hills: string[]; roofs: string; sill: string[]; kites: string[]; cover: string; coverInk: string; paper: string; rule: string; ink: string; tick: string; red: string };
const DAWN: Record<string, Dawn> = {
  sunrise: { sky: ["#6E8FC9", "#B9B4DB", "#F6C3B8", "#FFD9A0", "#FFE9BE"], sun: "#FFF3C8", halo: "#FFDF8E", hills: ["#C79AB0", "#A57B9C", "#7C5E87"], roofs: "#5A4672", sill: ["#E9C7A0", "#B98860"], kites: ["#E5484D", "#F5A524", "#0E9384", "#7A5AF8"], cover: "#B4343F", coverInk: "#FFE9C4", paper: "#FFFBF0", rule: "#C9D6EA", ink: "#27325C", tick: "#0E8A5F", red: "#E5686C" },
  mint: { sky: ["#7FC4C0", "#B7DFD0", "#E7F1D2", "#FFF0BF", "#FFF8DC"], sun: "#FFFBE0", halo: "#FFE996", hills: ["#9CCBB4", "#74AE99", "#4E8E80"], roofs: "#2F6B66", sill: ["#F1DDB6", "#C9A36D"], kites: ["#E8604C", "#F2B134", "#3D6DCC", "#C254A6"], cover: "#1F6F66", coverInk: "#FFF3CF", paper: "#FFFDF4", rule: "#CFE3DA", ink: "#1E4640", tick: "#D9562F", red: "#EE8C7C" },
  lilac: { sky: ["#C3B2E8", "#D9BCEB", "#F0BEDA", "#FFC9B8", "#FFE4C4"], sun: "#FFF1DA", halo: "#FFD7A8", hills: ["#B58CC4", "#8E68A9", "#69498A"], roofs: "#47306B", sill: ["#E8C6C0", "#B4847F"], kites: ["#FF6B6B", "#FFD166", "#06B6A4", "#FFFFFF"], cover: "#4B2E83", coverInk: "#FFE3F1", paper: "#FFFAFC", rule: "#E0D3EC", ink: "#3A2468", tick: "#D6336C", red: "#E98BB0" },
};
const dawnOf = (theme: Theme) => DAWN[theme.id] ?? DAWN.sunrise;

function Morning({ T, total, W, H, v, theme }: { T: number; total: number; W: number; H: number; v: boolean; theme: Theme }) {
  const p = dawnOf(theme), y = v ? H - 560 : 780;
  const up = tw(T, 0, Math.min(9000, total * 0.4), E.outCubic);
  const sx = v ? W / 2 : 1390, sy = mix(up, y + 60, y - (v ? 250 : 260));
  const hill = (seed: number, h: number) => {
    let d = "M-40 " + (y + 10);
    for (let i = 0; i <= 6; i++) d += "Q" + f1((i - 0.5) * (W / 5)) + " " + f1(y - h - rnd(i, seed, 41) * h) + " " + f1(i * (W / 5)) + " " + f1(y - h * 0.5 - rnd(i, seed + 1, 41) * h * 0.5);
    return d + "V" + (y + 10) + "Z";
  };
  const kites: [number, number, number][] = v ? [[130, y - 500, 0.95], [955, y - 450, 0.85], [800, y - 330, 0.55], [300, y - 330, 0.5]] : [[1120, 180, 0.95], [1700, 150, 1.05], [1560, 420, 0.7], [1010, 430, 0.6]];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="nd-sky" x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => (
            <stop key={i} offset={i / 4} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id="nd-sun">
          <stop offset="0" stopColor={p.halo} stopOpacity={0.95} />
          <stop offset="1" stopColor={p.halo} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="nd-sill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sill[0]} />
          <stop offset="1" stopColor={p.sill[1]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nd-sky)" />
      <circle cx={sx} cy={sy} r={v ? 620 : 560} fill="url(#nd-sun)" />
      <circle cx={sx} cy={sy} r={v ? 128 : 118} fill={p.sun} />
      <path d={hill(3, v ? 190 : 170)} fill={p.hills[0]} opacity={0.75} />
      <path d={hill(6, v ? 120 : 110)} fill={p.hills[1]} />
      {/* rooftops: water tanks, a temple spire, clothes on a line */}
      <path d={Array.from({ length: Math.ceil(W / 120) + 1 }, (_, i) => { const x = i * 120 - 30, h = 40 + rnd(i, 4, 43) * 95; return "M" + x + " " + (y + 10) + "V" + f1(y - h) + "H" + (x + 122) + "V" + (y + 10) + "Z" + (rnd(i, 5, 43) > 0.55 ? "M" + (x + 30) + " " + f1(y - h) + "V" + f1(y - h - 34) + "Q" + (x + 50) + " " + f1(y - h - 46) + " " + (x + 70) + " " + f1(y - h - 34) + "V" + f1(y - h) + "Z" : ""); }).join("") + "M" + (v ? 820 : 1720) + " " + (y + 4) + "C" + (v ? 826 : 1726) + " " + (y - 150) + " " + (v ? 846 : 1746) + " " + (y - 210) + " " + (v ? 860 : 1760) + " " + (y - 260) + "C" + (v ? 874 : 1774) + " " + (y - 210) + " " + (v ? 894 : 1794) + " " + (y - 150) + " " + (v ? 900 : 1800) + " " + (y + 4) + "Z"} fill={p.roofs} />
      {kites.map(([x, ky, s], i) => {
        const dx = Math.sin(T / 1500 + i * 2) * 34, dy = Math.cos(T / 1200 + i) * 20, a = Math.sin(T / 900 + i) * 12 + (i % 2 ? 16 : -16);
        const c = p.kites[i % p.kites.length];
        return (
          <g key={i}>
            <path d={"M" + f1(x + dx) + " " + f1(ky + dy) + "Q" + f1(x + dx - 60 * (i % 2 ? 1 : -1)) + " " + f1((ky + y) / 2) + " " + f1(x + (i % 2 ? -130 : 130)) + " " + (y - 40)} stroke={p.roofs} strokeOpacity={0.4} strokeWidth={1.8} fill="none" />
            <g transform={"translate(" + f1(x + dx) + " " + f1(ky + dy) + ") rotate(" + f1(a) + ") scale(" + s + ")"}>
              <path d="M0 -62L52 0L0 62L-52 0Z" fill={c} />
              <path d="M0 -62L52 0H-52Z" fill="#fff" opacity={0.22} />
              <path d="M0 62L16 86H-16Z" fill={c} />
              <path d="M0 -62V62M-52 0Q0 -34 52 0" stroke={p.roofs} strokeOpacity={0.5} strokeWidth={2.5} fill="none" />
            </g>
          </g>
        );
      })}
      {/* the window sill */}
      <rect y={y + 8} width={W} height={H - y} fill="url(#nd-sill)" />
      <rect y={y + 8} width={W} height={12} fill="#fff" opacity={0.45} />
      <path d={Array.from({ length: 7 }, (_, i) => "M0 " + f1(y + 70 + i * 74) + "Q" + W / 3 + " " + f1(y + 58 + i * 74) + " " + W + " " + f1(y + 74 + i * 74)).join("")} stroke={p.sill[1]} strokeOpacity={0.4} strokeWidth={3} fill="none" />
    </svg>
  );
}

/** Cutting chai in a glass, steaming. 160 x 260. */
function Chai({ t, w }: { t: number; w: number }) {
  return (
    <svg width={w} height={(w * 260) / 160} viewBox="0 0 160 260" style={{ display: "block", overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const q = ((t / 2600 + i / 3) % 1 + 1) % 1, s = Math.sin(t / 500 + i * 2) * 10;
        return <path key={i} d={"M" + (56 + i * 24) + " " + f1(100 - q * 60) + "q" + f1(14 + s) + " -20 0 -40t0 -40"} stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.6 * Math.sin(q * Math.PI)} />;
      })}
      <ellipse cx={80} cy={246} rx={62} ry={10} fill="#000" opacity={0.18} />
      <path d="M30 108L42 240Q80 250 118 240L130 108Z" fill="#fff" opacity={0.35} />
      <path d="M35 136L43 236Q80 245 117 236L125 136Q80 146 35 136Z" fill="#B86B35" />
      <ellipse cx={80} cy={136} rx={45} ry={8} fill="#D9925A" />
      <ellipse cx={80} cy={108} rx={50} ry={9} fill="none" stroke="#fff" strokeWidth={4} opacity={0.9} />
      <path d="M52 120L60 232M80 124V238M108 120L100 232" stroke="#fff" strokeWidth={5} opacity={0.4} />
    </svg>
  );
}

/** The closed diary with the year on its cover. 520 x 400. */
function Diary({ w, p, year }: { w: number; p: Dawn; year: string }) {
  return (
    <svg width={w} height={(w * 400) / 520} viewBox="0 0 520 400" style={{ display: "block", overflow: "visible" }}>
      <ellipse cx={264} cy={384} rx={252} ry={18} fill="#000" opacity={0.2} />
      <path d="M36 352L92 60Q96 46 110 46H470Q484 46 482 60L500 352Q500 368 484 368H52Q34 368 36 352Z" fill="#000" opacity={0.18} transform="translate(8 12)" />
      <path d="M40 350L94 72H476L496 350Q496 372 476 372H60Q38 372 40 350Z" fill={p.paper} />
      <path d="M36 340L92 54Q96 40 110 40H466Q480 40 480 54L498 340Q498 356 482 356H50Q34 356 36 340Z" fill={p.cover} />
      <path d="M64 338L112 60" stroke="#000" strokeOpacity={0.25} strokeWidth={8} />
      <path d="M96 326L136 76H452L470 326Z" fill="none" stroke={p.coverInk} strokeOpacity={0.55} strokeWidth={4} />
      <text x={290} y={236} textAnchor="middle" fontFamily="Bodoni Moda, serif" fontWeight={600} fontSize={112} fill={p.coverInk}>
        {year}
      </text>
      <path d="M392 356L398 398L410 386L424 396L416 356Z" fill={p.kites[1]} />
    </svg>
  );
}

/** A diary page that slides in, with lines that write themselves. */
function Page({ t, v, H, p, title, items, funny }: { t: number; v: boolean; H: number; p: Dawn; title: string; items: string[]; funny?: boolean }) {
  const w = v ? 930 : 1000, h = v ? Math.min(1430, H - 420) : 900;
  const come = tw(t, 0, 1100, E.outCubic);
  const longest = Math.max(12, ...items.map((x) => x.length));
  const row = Math.min(v ? 168 : 112, ((v ? h - 330 : h - 230) / Math.max(4, items.length)));
  const fs = Math.min(v ? 82 : 66, Math.floor(((v ? 700 : 790) / longest) * 2.55), row * 0.6);
  const wrap = fs < (v ? 50 : 44); // long lines take two rows of a readable size
  const size = wrap ? (v ? 52 : 46) : fs;
  return (
    <div style={{ position: "absolute", left: v ? (1080 - w) / 2 : 90, top: v ? (H - h) / 2 + 10 : 90, width: w, height: h, transform: "translateY(" + f1((1 - come) * 1500) + "px) rotate(" + (funny ? 1.6 : -1.2) + "deg)" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: p.paper, boxShadow: "0 40px 90px rgba(40,20,50,0.35)", backgroundImage: "repeating-linear-gradient(transparent 0 " + f1(row - 3) + "px, " + p.rule + " " + f1(row - 3) + "px " + f1(row) + "px)", backgroundPosition: "0 " + (v ? 250 : 165) + "px", backgroundRepeat: "repeat" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: v ? 250 : 165, background: p.paper, borderRadius: "26px 26px 0 0" }} />
      <div style={{ position: "absolute", left: v ? 118 : 110, top: 0, bottom: 0, width: 3, background: p.red, opacity: 0.6 }} />
      {/* spiral */}
      {Array.from({ length: v ? 14 : 15 }, (_, i) => (
        <span key={i} style={{ position: "absolute", top: -22, left: 46 + i * ((w - 104) / (v ? 13 : 14)) - 6, width: 15, height: 58, borderRadius: 9, background: "linear-gradient(90deg,#8E93A6,#F2F3F7,#8E93A6)" }} />
      ))}
      <div style={{ position: "absolute", left: v ? 146 : 140, right: 40, top: v ? 78 : 56, fontFamily: "var(--f-caveat)", fontWeight: 700, color: p.ink, fontSize: Math.min(v ? 118 : 96, Math.floor(((v ? 730 : 800) / Math.max(8, title.length)) * 2.2)), lineHeight: 1.1, ...fade(t, { start: 700, dur: 700 }) }}>{title}</div>
      {items.map((l, i) => {
        const st = 1300 + i * 900, shown = clamp((t - st) / 700), tick = tw(t, st + 750, 420, E.outCubic);
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 34, top: (v ? 250 : 165) + i * row, height: row, display: "flex", alignItems: "center" }}>
            <svg width={v ? 104 : 96} height={80} viewBox="0 0 104 80" style={{ flex: "0 0 auto", overflow: "visible", opacity: clamp((t - st + 250) / 250) }}>
              <rect x={32} y={18} width={44} height={44} rx={9} fill="none" stroke={p.ink} strokeWidth={5} strokeOpacity={0.75} />
              {funny ? (
                <path d="M54 30V44M54 53V54" stroke={p.tick} strokeWidth={8} strokeLinecap="round" fill="none" opacity={tick} />
              ) : (
                <path d="M40 40L52 53L82 10" stroke={p.tick} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={76} strokeDashoffset={f1(76 * (1 - tick))} />
              )}
            </svg>
            <div style={{ marginLeft: v ? 42 : 44, fontFamily: "var(--f-caveat)", fontWeight: 600, color: p.ink, fontSize: size, lineHeight: 1.02, clipPath: "inset(-20% " + f1(100 - shown * 112) + "% -20% -6%)" }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
}

export const newYearResolutions: TemplateDef = {
  id: "new-year-resolutions",
  name: "My Resolutions",
  tagline: "Your New Year resolutions write themselves in a diary at sunrise, then comes the honest version",
  tags: ["New Year", "Resolutions", "Fun"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: "var(--f-caveat)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sunrise", name: "Sunrise", ink: "#2B2350", soft: "#51477A", accent: "#A82F3C", bg: "#FFD9B0", bg2: "#F2B7AE", line: "#A82F3C" },
    { id: "mint", name: "Fresh Mint", ink: "#163F3A", soft: "#3A6660", accent: "#1F6F66", bg: "#E7F1D2", bg2: "#B7DFD0", line: "#1F6F66" },
    { id: "lilac", name: "Lilac Sky", ink: "#2F1B5C", soft: "#5A4488", accent: "#5A2F9A", bg: "#FFD5C4", bg2: "#D9A3CC", line: "#5A2F9A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="46" height="54" viewBox="0 0 92 108" fill="none" stroke={p.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 8H82V100H10Z M24 34L31 41L42 26 M52 35H70 M24 62L31 69L42 54 M52 63H70" />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "Yours",
      fields: [
        { key: "nameA", type: "text", label: "Your name", placeholder: "Riya", max: 24 },
        { key: "year", type: "text", label: "Year", placeholder: "2027", max: 4 },
        { key: "list", type: "textarea", label: "Resolutions, one per line", placeholder: "Read 12 books\nCall Maa every Sunday", max: 220, hint: "Up to 6. Short ones look best." },
      ],
    },
    {
      title: "The honest version",
      fields: [
        { key: "honestTitle", type: "text", label: "Title", placeholder: "What will really happen", max: 28 },
        { key: "honest", type: "textarea", label: "One per line", placeholder: "Buy 12 books", max: 220, hint: "Leave it empty to skip this page." },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "title", type: "text", label: "Opening line", placeholder: "This year, I mean it", max: 36 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Ask me again in December", max: 40 },
      ],
    },
  ],
  defaults: {
    nameA: "Riya",
    year: "2027",
    list: "Read 12 books\nWake up at 6\nCall Maa every Sunday\nSave before I spend\nLess phone, more people",
    honestTitle: "What will really happen",
    honest: "Buy 12 books\nWake up at 6, once\nMaa will call first\nSale on shoes\nPost this list online",
    title: "This year, I mean it",
    closingLine: "Ask me again in December",
  },
  backdrop: ({ T, total, theme, W, H, vertical }) => <Morning T={T} total={total} W={W} H={H} v={vertical} theme={theme} />,
  build: (data, orientation, theme) => {
    const { v, S } = sizes(orientation);
    const p = dawnOf(theme), year = yearOf(data);
    const list = lines(data.list).slice(0, 6), honest = lines(data.honest).slice(0, 6);
    const name = String(data.nameA ?? "").trim();
    const desk = (t: number, H: number, start: number) => (
      <>
        <div style={{ position: "absolute", left: S(190, 1130), bottom: S(110, 40), ...rise(t, { start, dur: 1100, dist: 80 }) }}>
          <Diary w={S(560, 480)} p={p} year={year} />
        </div>
        <div style={{ position: "absolute", left: S(800, 1650), bottom: S(130, 56), ...rise(t, { start: start + 200, dur: 1100, dist: 80 }) }}>
          <Chai t={t} w={S(170, 150)} />
        </div>
      </>
    );
    return [
      {
        id: "title",
        label: "Opening",
        duration: 5200,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 600 },
        render: ({ t, H }: SceneCtx) => (
          <>
            {desk(t, H, 300)}
            <Words v={v} H={H} gap={S(14, 14)}>
              <div style={{ fontFamily: theme.fontBody, color: theme.ink, fontSize: S(50, 46), ...fade(t, { start: 500, dur: 800 }) }}>{name ? name + "'s" : "My"}</div>
              <div style={{ fontFamily: BODONI, fontWeight: 600, color: theme.accent, fontSize: S(270, 200), lineHeight: 1, ...pop(t, { start: 800, dur: 900 }) }}>{year}</div>
              <Headline t={t} theme={theme} v={v} start={1300} size={S(118, 108)} lineHeight={1.2}>
                resolutions
              </Headline>
              <div style={{ fontFamily: "var(--f-caveat)", fontWeight: 600, color: theme.ink, fontSize: S(70, 64), ...rise(t, { start: 2000, dur: 900, dist: 18 }) }}>{data.title}</div>
            </Words>
          </>
        ),
      },
      {
        id: "names",
        label: "The list",
        duration: 3800 + Math.max(1, list.length) * 900,
        out: { kind: "fade", dur: 600 },
        render: ({ t, H }: SceneCtx) => <Page t={t} v={v} H={H} p={p} title={(name ? name + "'s " : "My ") + year + " list"} items={list} />,
      },
      ...(honest.length
        ? [
            {
              id: "honest",
              label: "Honestly",
              duration: 3800 + honest.length * 900,
              out: { kind: "fade" as const, dur: 600 },
              render: ({ t, H }: SceneCtx) => <Page t={t} v={v} H={H} p={p} title={data.honestTitle || "What will really happen"} items={honest} funny />,
            },
          ]
        : []),
      {
        id: "close",
        label: "Closing",
        duration: 5200,
        in: { kind: "fade", dur: 800 },
        render: ({ t, H }: SceneCtx) => (
          <>
            {desk(t, H, 0)}
            <Words v={v} H={H} gap={S(26, 24)}>
              <Headline t={t} theme={theme} v={v} start={300} size={S(104, 96)} lineHeight={1.2}>
                {data.closingLine}
              </Headline>
              <DiamondRule t={t} start={900} width={S(340, 360)} color={theme.line} />
              <div style={{ fontFamily: "var(--f-caveat)", fontWeight: 700, color: theme.accent, fontSize: S(88, 80), ...rise(t, { start: 1200, dur: 900, dist: 18 }) }}>Happy {year}{name ? ", " + name : ""}</div>
            </Words>
          </>
        ),
      },
    ] as Scene[];
  },
};
