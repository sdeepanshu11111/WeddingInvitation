import React from "react";
import type { Scene, TemplateDef, Theme } from "../types";
import { E, clamp, fade, mix, rise, tw } from "../anim";
import { DiamondRule, Petals, Photo, dateParts, prettyTime } from "@/components/primitives";
import { DateBlock, Headline, Kicker, VenueBlock, lines } from "@/components/blocks";
import { CoupleFromBehind, Dome, SkyWords, Stars, f1, nameSize, rnd, type Look, type Stone } from "@/components/illustrated";
import { Arabic, BISMILLAH, BISMILLAH_EN, DUA, DUA_EN } from "./nikah-mubarak";

/* Noor-e-Nikah, "the light of the Nikah" (2026-12-24): an illustrated design like Sandhya Mahal, in a Mughal garden by
   moonlight. The camera comes down from the night sky to a marble pavilion (a baradari, a garden pavilion: not a mosque
   and not a tomb) at the end of a long pool, between cypress trees; the lamps along the water light from near to far and
   lanterns hang in front. The couple stand under an arch of flowers, seen from behind, the bride fully covered; families
   who prefer no figures switch them off (`showCouple`). The date hangs inside a large lantern.
   The Arabic is the checked text of nikah-mubarak.tsx, imported so it is written once. */

type Paint = Stone & { sky: string[]; moon: string; halo: string; tree: string; tree2: string; far: string; lawn: string[]; path: string; path2: string; water: string[]; opening: string; rose: string; stars: number; glass: string; glassInk: string; glassSoft: string; glassAccent: string; metal: string };
const PAINT: Record<string, Paint> = {
  noor: { sky: ["#03110F", "#07261F", "#0F463B", "#2F7565", "#A9C09A"], moon: "#FFF7DC", halo: "#F3E7B4", lit: "#F4F1E0", stone: "#BFD0BF", shade: "#4C7B70", trim: "#FFF9E6", glow: "#FFD98A", opening: "#1C4A41", tree: "#0A2B24", tree2: "#1C5546", far: "#1A5447", lawn: ["#1F5B45", "#0B2D24"], path: "#A9BFAF", path2: "#5C8479", water: ["#8FB39F", "#1F5A50", "#07241F"], rose: "#F2A7A7", stars: 1, glass: "#FFF4D2", glassInk: "#23372C", glassSoft: "#5E6B4C", glassAccent: "#0E6B50", metal: "#D9B45A" },
  neel: { sky: ["#050817", "#0C1636", "#1C3060", "#4A6399", "#C3BFD0"], moon: "#FFFBEF", halo: "#DDE4FF", lit: "#F2F4FC", stone: "#B4C0DD", shade: "#475C8D", trim: "#FFFFFF", glow: "#FFDC94", opening: "#1C2E5C", tree: "#081230", tree2: "#1D3365", far: "#22386C", lawn: ["#24417A", "#0B1738"], path: "#A7B4D4", path2: "#566A9C", water: ["#90A4CF", "#243E78", "#070F29"], rose: "#F3B9CE", stars: 1, glass: "#FFF6DE", glassInk: "#1C2850", glassSoft: "#59618A", glassAccent: "#25408A", metal: "#D8C48A" },
  gulab: { sky: ["#2A0A28", "#5A1A47", "#A4436A", "#E88B86", "#FCD8AE"], moon: "#FFF8E4", halo: "#FFE9BE", lit: "#FFF1E4", stone: "#EDBFB4", shade: "#A55E7C", trim: "#FFFAF0", glow: "#FFE09A", opening: "#7A2F58", tree: "#3F1238", tree2: "#7C2F5C", far: "#8D3A64", lawn: ["#8A3F62", "#3E1436"], path: "#F0C6B8", path2: "#A9607C", water: ["#F1AE9E", "#9A3F67", "#3B1033"], rose: "#FFD0C4", stars: 0.6, glass: "#FFF3DA", glassInk: "#4B1733", glassSoft: "#8A4C62", glassAccent: "#A4245A", metal: "#F0C67A" },
  subah: { sky: ["#FBF5E8", "#F8ECD6", "#F3DEC0", "#EBCBA6", "#FAEACB"], moon: "#FFE2A0", halo: "#FFEFC2", lit: "#FFFFFF", stone: "#F3E6D2", shade: "#C9AC8B", trim: "#FFFFFF", glow: "#D79A45", opening: "#9A7B5C", tree: "#4E7A60", tree2: "#87A883", far: "#A9BF9B", lawn: ["#B9CB9F", "#86A77E"], path: "#FFF6E6", path2: "#D3B996", water: ["#F6E2C2", "#C6CDB4", "#93AE9C"], rose: "#D9697B", stars: 0, glass: "#FFFDF6", glassInk: "#2F2A1C", glassSoft: "#6E6248", glassAccent: "#0E6B50", metal: "#B5862F" },
};
const paintOf = (theme: Theme) => PAINT[theme.id] ?? PAINT.noor;

/** Champagne sherwani, cream safa and an emerald stole; a rose gharara under an ivory dupatta. */
const LOOK: Look = {
  coat: ["#B79C72", "#F6E8CB", "#E2CDA5", "#9F8257"], churidar: "#E9DCC0", shoe: "#5B4023", stole: "#0F6A50", safa: ["#F7EBD2", "#EAD9B6", "#BFA373"], kalgi: false,
  skirt: ["#8E3354", "#E08198", "#CB6381", "#7A2747"], choli: "#C85F7D", hem: "#8E3354", bangle: "#0F6A50", veil: ["#FFF6E4", "#FBEBD3", "#F5DFC4"], veilOpacity: [0.97, 0.9, 0.74],
  gold: "#DDB45C", modest: true,
};

/** A plain four-centred arch opening (mehrab): x is its centre, y its foot. */
const mehrab = (x: number, y: number, w: number, h: number) => {
  const l = x - w / 2, r = x + w / 2, s = y - h * 0.6;
  return "M" + f1(l) + " " + f1(y) + "V" + f1(s) + "C" + f1(l) + " " + f1(s - h * 0.2) + " " + f1(x - w * 0.24) + " " + f1(s - h * 0.29) + " " + f1(x) + " " + f1(y - h) + "C" + f1(x + w * 0.24) + " " + f1(s - h * 0.29) + " " + f1(r) + " " + f1(s - h * 0.2) + " " + f1(r) + " " + f1(s) + "V" + f1(y) + "Z";
};

/* ------------------------------------------------------------------ *
 * The pavilion: 1000 x 620, standing on y = 620
 * ------------------------------------------------------------------ */
const BAYS = [130, 262, 738, 870]; // the arches either side of the great one
const JAALI = Array.from({ length: 25 }, (_, i) => 20 + i * 40);

/** A small domed kiosk on slender pillars. */
function Kiosk({ x, y, w, p }: { x: number; y: number; w: number; p: Paint }) {
  const h = w * 0.62;
  return (
    <g>
      <path d={[-0.24, 0.24].map((k) => mehrab(x + w * k, y, w * 0.34, h * 0.94)).join("")} fill={p.glow} fillOpacity={0.55} />
      {[-0.46, -0.04, 0.38].map((k, i) => (
        <rect key={i} x={x + w * k} y={y - h} width={w * 0.08} height={h} fill={i === 2 ? p.stone : p.lit} />
      ))}
      <path d={"M" + f1(x - w * 0.62) + " " + f1(y - h + w * 0.04) + "L" + f1(x - w * 0.48) + " " + f1(y - h - w * 0.08) + "H" + f1(x + w * 0.48) + "L" + f1(x + w * 0.62) + " " + f1(y - h + w * 0.04) + "Z"} fill={p.stone} />
      <Dome x={x} y={y - h - w * 0.13} r={w * 0.36} id="nn" p={p} />
    </g>
  );
}

const Pavilion = React.memo(function Pavilion({ paint: p }: { paint: Paint }) {
  return (
    <g>
      <defs>
        <linearGradient id="nn-wall" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={p.lit} />
          <stop offset="0.6" stopColor={p.stone} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
        <linearGradient id="nn-dome" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0.05" stopColor={p.trim} />
          <stop offset="0.5" stopColor={p.lit} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
      </defs>
      {/* plinth and steps */}
      <path d="M-30 580H1030V620H-30Z" fill="url(#nn-wall)" />
      <path d="M-30 580H1030V587H-30Z" fill={p.trim} />
      <path d={mehrab(0, 618, 1, 1) + Array.from({ length: 17 }, (_, i) => mehrab(i * 62 + 4, 616, 34, 24)).join("")} fill={p.shade} fillOpacity={0.45} />
      <path d="M380 586H620V598H380Z M360 598H640V610H360Z M340 610H660V624H340Z" fill={p.lit} />
      {/* the arcade */}
      <rect x={40} y={318} width={920} height={264} fill="url(#nn-wall)" />
      <path d="M22 300H978L966 324H34Z" fill={p.stone} />
      <path d="M22 294H978V302H22Z" fill={p.trim} />
      {/* parapet: a row of pointed merlons */}
      <path d={JAALI.map((x) => "M" + x + " 294V280Q" + (x + 8) + " 266 " + (x + 16) + " 262Q" + (x + 24) + " 266 " + (x + 32) + " 280V294Z").join("")} fill={p.lit} />
      {BAYS.map((x) => (
        <g key={x}>
          <path d={"M" + (x - 58) + " 336H" + (x + 58) + "V580H" + (x - 58) + "Z"} fill={p.trim} fillOpacity={0.5} />
          <path d={mehrab(x, 580, 92, 214)} fill={p.opening} />
          <path d={mehrab(x, 580, 92, 214)} fill="none" stroke={p.shade} strokeOpacity={0.6} strokeWidth={3} />
        </g>
      ))}
      {/* the great arch, in a frame that rises above the parapet */}
      <rect x={352} y={226} width={296} height={356} fill="url(#nn-wall)" />
      <path d="M340 214H660V228H340Z" fill={p.trim} />
      <path d={Array.from({ length: 8 }, (_, i) => "M" + (344 + i * 40) + " 214V202Q" + (352 + i * 40) + " 188 " + (360 + i * 40) + " 184Q" + (368 + i * 40) + " 188 " + (376 + i * 40) + " 202V214Z").join("")} fill={p.lit} />
      <rect x={374} y={248} width={252} height={334} fill={p.shade} fillOpacity={0.28} />
      <path d={mehrab(500, 582, 206, 306)} fill={p.opening} />
      <path d={mehrab(500, 582, 206, 306)} fill="none" stroke={p.trim} strokeWidth={5} />
      {/* spandrel flowers */}
      <g fill={p.trim}>
        {[404, 596].map((x) => (
          <g key={x} transform={"translate(" + x + " 292)"}>
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse key={i} rx={3.6} ry={11} cy={-9} transform={"rotate(" + i * 45 + ")"} />
            ))}
          </g>
        ))}
      </g>
      {/* roof: a wide dome on a drum between two kiosks */}
      <rect x={398} y={150} width={204} height={38} fill="url(#nn-wall)" />
      <path d={Array.from({ length: 7 }, (_, i) => mehrab(416 + i * 28, 186, 17, 28)).join("")} fill={p.glow} fillOpacity={0.6} />
      <Dome x={500} y={146} r={94} id="nn" p={p} />
      <Kiosk x={204} y={268} w={104} p={p} />
      <Kiosk x={796} y={268} w={104} p={p} />
    </g>
  );
});

/** Lamplight inside the arches. */
function PavilionLights({ T, paint: p }: { T: number; paint: Paint }) {
  const g = clamp((T - 1800) / 1600);
  return (
    <g fill="url(#nn-in)">
      <path d={mehrab(500, 582, 206, 306)} opacity={g * (0.93 + 0.05 * Math.sin(T * 0.004))} />
      <path d={BAYS.map((x) => mehrab(x, 580, 92, 214)).join("")} opacity={g * (0.8 + 0.06 * Math.sin(T * 0.005 + 1))} />
      <path d={mehrab(500, 582, 92, 190)} fill={p.trim} opacity={g * 0.55} />
    </g>
  );
}

/* ------------------------------------------------------------------ *
 * The garden, in perspective: k = 0 at the pavilion, 1 at the bottom edge
 * ------------------------------------------------------------------ */
const place = (W: number, H: number, v: boolean) => ({ cx: v ? W / 2 : 1385, hz: v ? H - 620 : 800, g: v ? 620 : 280, k: v ? 0.76 : 0.72 });

function Cypress({ x, y, h, a, b }: { x: number; y: number; h: number; a: string; b: string }) {
  const w = h * 0.15;
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ")"}>
      <rect x={-w * 0.1} y={-h * 0.06} width={w * 0.2} height={h * 0.07} fill={a} />
      <path d={"M0 " + f1(-h) + "C" + f1(w * 0.34) + " " + f1(-h * 0.76) + " " + f1(w * 1.02) + " " + f1(-h * 0.46) + " " + f1(w * 0.86) + " " + f1(-h * 0.2) + "Q" + f1(w * 0.7) + " " + f1(-h * 0.04) + " 0 " + f1(-h * 0.03) + "Q" + f1(-w * 0.7) + " " + f1(-h * 0.04) + " " + f1(-w * 0.86) + " " + f1(-h * 0.2) + "C" + f1(-w * 1.02) + " " + f1(-h * 0.46) + " " + f1(-w * 0.34) + " " + f1(-h * 0.76) + " 0 " + f1(-h) + "Z"} fill={a} />
      <path d={"M0 " + f1(-h) + "C" + f1(-w * 0.34) + " " + f1(-h * 0.76) + " " + f1(-w * 1.02) + " " + f1(-h * 0.46) + " " + f1(-w * 0.86) + " " + f1(-h * 0.2) + "Q" + f1(-w * 0.72) + " " + f1(-h * 0.08) + " " + f1(-w * 0.34) + " " + f1(-h * 0.05) + "C" + f1(-w * 0.62) + " " + f1(-h * 0.36) + " " + f1(-w * 0.26) + " " + f1(-h * 0.7) + " 0 " + f1(-h) + "Z"} fill={b} />
    </g>
  );
}

/** What stands still in the garden: walls and trees behind, lawns, the marble path and the flower beds. */
const Garden = React.memo(function Garden({ W, H, v, paint: p }: { W: number; H: number; v: boolean; paint: Paint }) {
  const { cx, hz, g } = place(W, H, v);
  const strip = (near: number, far: number) => "M" + f1(cx - far) + " " + hz + "H" + f1(cx + far) + "L" + f1(cx + near) + " " + (hz + g) + "H" + f1(cx - near) + "Z";
  const n = v ? 330 : 420, fr = v ? 46 : 60; // half widths of the pool, near and far
  return (
    <g>
      <defs>
        <linearGradient id="nn-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.lawn[0]} />
          <stop offset="1" stopColor={p.lawn[1]} />
        </linearGradient>
        <linearGradient id="nn-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.path} />
          <stop offset="1" stopColor={p.path2} />
        </linearGradient>
      </defs>
      <rect x={-20} y={hz} width={W + 40} height={g + 40} fill="url(#nn-lawn)" />
      <path d={strip(n * 1.62, fr * 2)} fill="url(#nn-path)" />
      {/* joints of the marble, closer together far away */}
      <path d={Array.from({ length: 13 }, (_, i) => { const k = Math.pow((i + 1) / 13, 2.1); const a = mix(k, fr * 2, n * 1.62); return "M" + f1(cx - a) + " " + f1(hz + g * k) + "H" + f1(cx + a); }).join("")} stroke={p.path2} strokeOpacity={0.55} strokeWidth={2.5} />
      <path d={strip(n * 1.07, fr * 1.24)} fill={p.trim} />
      {/* rose beds along the path */}
      {Array.from({ length: 11 }, (_, i) => {
        const k = Math.pow((i + 1.6) / 12, 2);
        const y = hz + g * k, r = 9 + k * 66;
        return [-1, 1].map((s) => {
          const x = cx + s * (mix(k, fr * 2, n * 1.62) + r * 1.1);
          return (
            <g key={i + "" + s} transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + f1(r) + ")"}>
              <path d="M-1.15 0.1C-1.3 -0.6 -0.7 -1.05 -0.2 -0.85C0.2 -1.2 1 -0.9 1 -0.4C1.35 -0.2 1.2 0.2 1 0.1Z" fill={p.tree2} />
              {Array.from({ length: 5 }, (_, j) => (
                <circle key={j} cx={-0.75 + j * 0.38} cy={-0.32 - rnd(i, j, 3) * 0.42} r={0.14} fill={p.rose} opacity={0.95} />
              ))}
            </g>
          );
        });
      })}
    </g>
  );
});

const Behind = React.memo(function Behind({ W, H, v, paint: p }: { W: number; H: number; v: boolean; paint: Paint }) {
  const { cx, hz } = place(W, H, v);
  const n = 26;
  let d = "M-40 " + (hz + 4);
  for (let i = 0; i <= n; i++) {
    const x = -40 + (i * (W + 80)) / n;
    d += "Q" + f1(x + 6) + " " + f1(hz - 90 - rnd(i, 1, 9) * 90) + " " + f1(x + (W + 80) / n) + " " + f1(hz - 60 - rnd(i, 2, 9) * 40);
  }
  return (
    <g>
      <path d={d + "V" + (hz + 4) + "Z"} fill={p.far} opacity={0.75} />
      {(v ? [-470, -395, 395, 470] : [-440, -385, 400, 470]).map((x, i) => (
        <Cypress key={i} x={cx + x} y={hz + 6} h={v ? 250 + (i % 3 ? 40 : 0) : 230 + (i % 2) * 40} a={p.tree2} b={p.far} />
      ))}
    </g>
  );
});

/** A garden lamp by the water: a small glass on a post. */
function GardenLamp({ x, y, s, on, fl, glow, metal }: { x: number; y: number; s: number; on: number; fl: number; glow: string; metal: string }) {
  return (
    <g transform={"translate(" + f1(x) + " " + f1(y) + ") scale(" + s.toFixed(3) + ")"}>
      <circle cy={-74} r={110} fill="url(#nn-lamp)" opacity={on * fl} />
      <ellipse cy={3} rx={64} ry={11} fill={glow} opacity={on * 0.28} />
      <path d="M-5 0H5V-42H-5Z M-16 0H16V6H-16Z" fill={metal} />
      <path d="M-20 -44H20L26 -82L0 -112L-26 -82Z" fill={glow} opacity={0.25 + on * 0.75} />
      <path d="M-20 -44H20L26 -82H-26Z M-26 -82L0 -112L26 -82Z M0 -44V-112" fill="none" stroke={metal} strokeWidth={4} strokeLinejoin="round" />
      <circle cy={-118} r={6} fill={metal} />
    </g>
  );
}

/** A hanging fanoos: pierced metal over glass. `s` = 1 is about 110 wide and 230 tall. */
function Fanoos({ x, len, s, t, i, on, p }: { x: number; len: number; s: number; t: number; i: number; on: number; p: Paint }) {
  const fl = 0.86 + 0.1 * Math.sin(t * 0.006 + i * 2.1);
  return (
    <g transform={"translate(" + f1(x) + " -20) rotate(" + f1(Math.sin(t / 1500 + i * 1.7) * 2.2) + ")"}>
      <path d={"M0 0V" + f1(len + 20)} stroke={p.metal} strokeWidth={3} />
      <g transform={"translate(0 " + f1(len + 20) + ") scale(" + s + ")"}>
        <circle cy={120} r={170} fill="url(#nn-lamp)" opacity={on * fl * 0.9} />
        <circle cy={-6} r={9} fill="none" stroke={p.metal} strokeWidth={4} />
        <path d="M-10 4H10L16 22C38 30 48 46 50 62H-50C-48 46 -38 30 -16 22Z" fill={p.metal} />
        <path d="M-50 62H50L58 118L40 176H-40L-58 118Z" fill={p.glow} opacity={0.35 + on * fl * 0.6} />
        <path d="M-50 62H50L58 118L40 176H-40L-58 118Z M-17 62L-20 118L-13 176M17 62L20 118L13 176M-58 118H58" fill="none" stroke={p.metal} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={[-35, 0, 35].map((c) => "M" + c + " 104L" + (c + 9) + " 118L" + c + " 132L" + (c - 9) + " 118Z").join("")} fill={p.metal} />
        <path d="M-42 176H42L24 198H-24Z" fill={p.metal} />
        <path d="M0 198V226" stroke={p.metal} strokeWidth={3} />
        <circle cy={230} r={6} fill={p.metal} />
      </g>
    </g>
  );
}

function Place({ T, total, theme, W, H, vertical: v }: { T: number; total: number; theme: Theme; W: number; H: number; vertical: boolean }) {
  const p = paintOf(theme);
  const { cx, hz, g, k } = place(W, H, v);
  const down = tw(T, 0, 5200, E.inOutCubic); // the camera comes down from the sky
  const drop = (1 - down) * (v ? 760 : 460);
  const go = clamp(T / Math.max(1, total));
  const zoom = 1 + go * 0.06;
  const push = (z: number) => "translate(" + cx + " " + hz + ") scale(" + z.toFixed(4) + ") translate(" + -cx + " " + -hz + ")";
  const lamps = clamp((T - 900) / 1500);
  const pw = 1000 * k;
  const n = v ? 330 : 420, fr = v ? 46 : 60;
  const pool = "M" + (cx - fr) + " " + hz + "H" + (cx + fr) + "L" + (cx + n) + " " + (hz + g) + "H" + (cx - n) + "Z";
  const pav = (flip?: boolean) => (
    <g transform={"translate(" + f1(cx - pw / 2) + " " + f1(flip ? hz + 620 * k * 0.8 : hz - 620 * k) + ") scale(" + k + " " + (flip ? -k * 0.8 : k) + ")"}>
      <Pavilion paint={p} />
      <PavilionLights T={T} paint={p} />
    </g>
  );
  const jets = v ? [0.05, 0.16, 0.36] : [0.07, 0.24, 0.55];
  return (
    <svg width={W} height={H} viewBox={"0 0 " + W + " " + H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="nn-sky" x1="0" y1="0" x2="0" y2="1">
          {p.sky.map((c, i) => (
            <stop key={i} offset={[0, 0.32, 0.62, 0.86, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="nn-water" x1="0" y1="0" x2="0" y2="1">
          {p.water.map((c, i) => (
            <stop key={i} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="nn-in" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.glow} stopOpacity={0.75} />
          <stop offset="1" stopColor={p.glow} />
        </linearGradient>
        <radialGradient id="nn-halo">
          <stop offset="0" stopColor={p.halo} stopOpacity={0.8} />
          <stop offset="0.4" stopColor={p.halo} stopOpacity={0.32} />
          <stop offset="1" stopColor={p.halo} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nn-lamp">
          <stop offset="0" stopColor="#FFD98F" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FFB95A" stopOpacity={0} />
        </radialGradient>
        <clipPath id="nn-pool">
          <path d={pool} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={p.sky[0]} />
      <g transform={"translate(0 " + f1(drop * 0.35) + ")"}>
        <rect y={-H * 0.4} width={W} height={hz + H * 0.4 + 4} fill="url(#nn-sky)" />
        {p.stars ? (
          <g opacity={p.stars * 0.85}>
            <Stars W={W} H={H} n={v ? 100 : 120} />
          </g>
        ) : null}
        {/* a full moon low behind the dome */}
        <circle cx={cx} cy={hz - (v ? 368 : 400)} r={v ? 520 : 500} fill="url(#nn-halo)" />
        <circle cx={cx} cy={hz - (v ? 368 : 400)} r={v ? 142 : 164} fill={p.moon} opacity={0.96} />
      </g>
      <g transform={"translate(0 " + f1(drop) + ")"}>
        <g transform={push(1 + go * 0.03)}>
          <Behind W={W} H={H} v={v} paint={p} />
        </g>
        <g transform={push(zoom)}>
          {pav()}
          <Garden W={W} H={H} v={v} paint={p} />
          {/* the pool: the pavilion upside down in it, light on the ripples, three fountains */}
          <path d={pool} fill="url(#nn-water)" />
          <g clipPath="url(#nn-pool)">
            <g opacity={0.55} transform={"translate(" + f1(Math.sin(T / 1300) * 2) + " 0)"}>
              {pav(true)}
            </g>
            {Array.from({ length: 14 }, (_, i) => {
              const q = Math.pow((i + 1) / 14, 1.8);
              const hw = mix(q, fr, n);
              const w = hw * (0.25 + rnd(i, 2, 4) * 0.7);
              return <rect key={i} x={f1(cx + (rnd(i, 1, 4) - 0.5) * hw * 1.4 + Math.sin(T / 1000 + i * 1.4) * 12 - w / 2)} y={f1(hz + g * q)} width={f1(w)} height={1.5 + q * 3.5} rx={2} fill={p.moon} opacity={0.16 + 0.14 * Math.sin(T / 760 + i)} />;
            })}
          </g>
          {jets.map((q, i) => {
            const y = hz + g * q, s = 0.2 + q * 1.5, hgt = 92 * s * (0.94 + 0.06 * Math.sin(T / 210 + i));
            return (
              <g key={i} transform={"translate(" + cx + " " + f1(y) + ")"} fill="none" stroke={p.trim} strokeLinecap="round" opacity={0.85 * lamps}>
                <path d={[-34, -17, 17, 34].map((dx) => "M0 " + f1(-hgt * 0.1) + "Q" + f1(dx * s * 0.45) + " " + f1(-hgt * 1.5) + " " + f1(dx * s) + " 0").join("") + "M0 0V" + f1(-hgt)} strokeWidth={1.4 + s * 1.6} strokeOpacity={0.75} />
                <ellipse rx={46 * s} ry={8 * s} strokeWidth={1.2 + s} strokeOpacity={0.5} />
              </g>
            );
          })}
          {/* lamps along the water: near ones first */}
          {[0.9, 0.55, 0.32, 0.18, 0.09, 0.035].map((q, i) => {
            const on = clamp((T - 2400 - i * 420) / 500);
            const hw = mix(q, fr, n) * 1.3 + 6;
            return [-1, 1].map((s) => <GardenLamp key={i + "" + s} x={cx + s * hw} y={hz + g * q} s={(v ? 0.16 : 0.2) + q * (v ? 1.05 : 0.6)} on={on} fl={0.85 + 0.12 * Math.sin(T * 0.007 + i * 2 + s)} glow={p.glow} metal={p.metal} />);
          })}
          {/* the big cypresses frame the view */}
          {(v ? [[-560, 0.34, 620], [560, 0.34, 620], [-392, 0.12, 400], [392, 0.12, 400]] : [[-452, 0.1, 400], [505, 0.3, 560]]).map(([x, q, h], i) => (
            <Cypress key={i} x={cx + x} y={hz + g * q} h={h} a={p.tree} b={p.tree2} />
          ))}
        </g>
      </g>
      {/* lanterns in front, on the side away from the words */}
      {(v ? [[62, 60, 0.72], [168, 10, 0.5], [912, 24, 0.54], [1016, 70, 0.72]] : [[1010, 60, 0.7], [1130, 190, 0.86], [1700, 230, 0.95], [1830, 80, 0.72]]).map(([x, len, s], i) => (
        <Fanoos key={i} x={x} len={len * (0.4 + 0.6 * tw(T, i * 160, 1500, E.outBack))} s={s} t={T} i={i} on={clamp((T - 500 - i * 300) / 700)} p={p} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Scene pieces
 * ------------------------------------------------------------------ */

/** The new moon and a star. (components/indian.tsx has a Crescent, but its two arcs coincide, so only its star shows;
    designs already sent use it, so it is left as it is.) */
function Hilal({ t, color, size, start = 0 }: { t: number; color: string; size: number; start?: number }) {
  const o = tw(t, start, 1200, E.outBack);
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible", display: "block", transform: "rotate(" + f1(mix(o, -50, -24)) + "deg) scale(" + o.toFixed(3) + ")" }}>
      <path d="M25.2 -31A40 40 0 1 0 25.2 31A33 33 0 1 1 25.2 -31Z" fill={color} />
      <path d="M24 -15L27.8 -4.9L38.6 -4.4L30.2 2.3L33 12.7L24 6.8L15 12.7L17.8 2.3L9.4 -4.4L20.2 -4.9Z" fill={color} />
    </svg>
  );
}

/** An arch of roses and jasmine that blooms from the ground up. w x h, its feet on the bottom edge. */
function FlowerArch({ t, w, h, start, p }: { t: number; w: number; h: number; start: number; p: Paint }) {
  const N = 30;
  const at = (k: number): [number, number] => {
    // up the left side, then over the pointed top
    if (k < 0.52) return [26, h - (k / 0.52) * h * 0.6];
    const q = (k - 0.52) / 0.48, m = 1 - q;
    const x = m * m * m * 26 + 3 * m * m * q * 26 + 3 * m * q * q * (w * 0.27) + q * q * q * (w / 2);
    const y = m * m * m * h * 0.4 + 3 * m * m * q * h * 0.19 + 3 * m * q * q * h * 0.1 + q * q * q * 30;
    return [x, y];
  };
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(" + w + " 0) scale(-1 1)" : undefined}>
          {Array.from({ length: N }, (_, i) => {
            const k = i / (N - 1);
            const o = clamp(tw(t, start + i * 45, 620, E.outBack), 0, 1.2);
            if (!o) return null;
            const [x, y] = at(k);
            const r = 25 + rnd(i, side, 6) * 11;
            const white = (i + side) % 3 === 1;
            return (
              <g key={i} transform={"translate(" + f1(x + (rnd(i, 2 + side, 6) - 0.5) * 20) + " " + f1(y) + ") rotate(" + f1(rnd(i, 4, 6) * 360) + ") scale(" + ((r / 30) * o).toFixed(3) + ")"}>
                <path d="M-8 6C-46 4 -58 -14 -60 -26C-36 -28 -14 -18 -4 0Z M8 -6C44 -2 58 16 60 28C36 30 14 18 4 0Z" fill={p.tree2} />
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cy={-17} rx={15} ry={17} transform={"rotate(" + a + ")"} fill={white ? "#FFFAEF" : "#E98AA0"} />
                ))}
                {[36, 108, 180, 252, 324].map((a) => (
                  <ellipse key={a} cy={-9} rx={10} ry={11} transform={"rotate(" + a + ")"} fill={white ? "#FFEFD2" : "#CF5D7C"} />
                ))}
                <circle r={6} fill={white ? "#E9B94E" : "#A83A5C"} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/** The marble terrace the couple stand on, inlaid with eight-pointed stars. */
function Terrace({ w, h, p }: { w: number; h: number; p: Paint }) {
  const n = Math.round(w / 180), step = w / n;
  return (
    <svg width={w} height={h} viewBox={"0 0 " + w + " " + h} style={{ position: "absolute", left: 0, bottom: 0 }}>
      <defs>
        <linearGradient id="nn-ter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.path} />
          <stop offset="1" stopColor={p.path2} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#nn-ter)" />
      <rect width={w} height={9} fill={p.trim} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={"translate(" + f1((i + 0.5) * step) + " " + f1(h * 0.54) + ") scale(1 0.4)"} fill="none" stroke={p.trim} strokeOpacity={0.6} strokeWidth={5}>
          <path d="M-56 -56H56V56H-56Z" />
          <path d="M-56 -56H56V56H-56Z" transform="rotate(45)" />
        </g>
      ))}
    </svg>
  );
}

/** The date inside a great lantern let down from the top. */
function DateLantern({ t, v, theme, date, time, title }: { t: number; v: boolean; theme: Theme; date?: string; time?: string; title: string }) {
  const p = paintOf(theme);
  const S = v ? 1 : 1.06;
  const come = tw(t, 0, 1900, E.outBack);
  const w = 700 * S, h = 900 * S;
  const fl = 0.9 + 0.08 * Math.sin(t * 0.005);
  const glass = { ...theme, ink: p.glassInk, soft: p.glassSoft, accent: p.glassAccent, line: p.metal };
  return (
    <div style={{ position: "relative", width: w, height: h, transformOrigin: "50% -600px", transform: "translateY(" + f1((1 - come) * -1100) + "px) rotate(" + (Math.sin(t / 1700) * 0.7).toFixed(3) + "deg)" }}>
      <svg width={w} height={h} viewBox="0 0 700 900" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="nn-big">
            <stop offset="0.3" stopColor="#FFDf9A" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFC76A" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="nn-glass" cy="0.42" r="0.72">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.55" stopColor={p.glass} />
            <stop offset="1" stopColor={p.glow} />
          </radialGradient>
        </defs>
        <circle cx={350} cy={470} r={640} fill="url(#nn-big)" opacity={fl} />
        <path d="M350 40V-1200" stroke={p.metal} strokeWidth={7} />
        <circle cx={350} cy={52} r={22} fill="none" stroke={p.metal} strokeWidth={9} />
        <path d="M322 74H378L392 104C520 118 590 158 612 208H88C110 158 180 118 308 104Z" fill={p.metal} />
        <path d={Array.from({ length: 7 }, (_, i) => mehrab(158 + i * 64, 196, 30, 52)).join("")} fill={p.glass} opacity={0.85} />
        <path d="M88 208H612L668 470L590 770H110L32 470Z" fill="url(#nn-glass)" />
        <path d="M88 208H612L668 470L590 770H110L32 470Z" fill="none" stroke={p.metal} strokeWidth={13} strokeLinejoin="round" />
        <path d="M112 234H588L638 470L568 746H132L62 470Z" fill="none" stroke={p.metal} strokeWidth={3.5} strokeOpacity={0.7} />
        <path d="M96 770H604L520 838H180Z" fill={p.metal} />
        <path d={Array.from({ length: 6 }, (_, i) => "M" + (225 + i * 50) + " 788L" + (236 + i * 50) + " 804L" + (225 + i * 50) + " 820L" + (214 + i * 50) + " 804Z").join("")} fill={p.glass} opacity={0.85} />
        <path d="M350 838V886" stroke={p.metal} strokeWidth={6} />
        <circle cx={350} cy={892} r={12} fill={p.metal} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 * S, height: 510 * S, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Headline t={t} theme={glass} v={v} start={900} size={v ? 82 : 76} color={p.glassAccent} lineHeight={1.15}>
          {title}
        </Headline>
        <div style={{ transform: "scale(0.76)", margin: "-44px 0 -56px" }}>
          <DateBlock t={t} theme={glass} v={v} start={1100} date={date} time={time} divider={false} />
        </div>
      </div>
    </div>
  );
}

export const noorENikah: TemplateDef = {
  id: "noor-e-nikah",
  name: "Noor-e-Nikah",
  tagline: "A moonlit Mughal garden: lanterns glow, lamps light along the pool to a marble pavilion, with Bismillah, dua and optional Walima",
  tags: ["Nikah", "Walima", "Illustrated"],
  categories: ["wedding", "reception"],
  communities: ["muslim"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-playfair)", script: "var(--f-playfair)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "noor", name: "Emerald Night", ink: "#FFFBEF", soft: "#D9E6D4", accent: "#F2D27E", bg: "#0F463B", bg2: "#04140F", line: "#D9B45A" },
    { id: "neel", name: "Midnight Blue", ink: "#F7F9FF", soft: "#CBD5EE", accent: "#F1DCA0", bg: "#1C3060", bg2: "#060A1C", line: "#D8C48A" },
    { id: "gulab", name: "Rose Dusk", ink: "#FFF8F0", soft: "#FBDAD6", accent: "#FFDF9C", bg: "#8E3560", bg2: "#2A0A28", line: "#F0C67A" },
    { id: "subah", name: "Ivory Morning", ink: "#3A3020", soft: "#6B5C40", accent: "#0E6B50", bg: "#FBF5E8", bg2: "#F0DDBF", line: "#B5862F" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="46" height="58" viewBox="0 0 100 126">
        <path d="M10 122V56C10 34 34 26 50 4C66 26 90 34 90 56V122Z" fill="none" stroke={p.accent} strokeWidth={5} />
        <path d="M58 52A24 24 0 1 0 58 96A19 19 0 1 1 58 52Z" fill={p.accent} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "groomName", type: "text", label: "Groom", placeholder: "Ayaan", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "S/o Mr & Mrs Imran Khan", max: 60 },
        { key: "brideName", type: "text", label: "Bride", placeholder: "Zara", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "D/o Mr & Mrs Farhan Siddiqui", max: 60 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a mehrab." },
        { key: "showCouple", type: "toggle", label: "Show the couple", hint: "Drawn from behind, no faces. Switch off for an invitation without figures." },
      ],
    },
    {
      title: "Nikah",
      fields: [
        { key: "weddingDate", type: "date", label: "Nikah date" },
        { key: "weddingTime", type: "time", label: "Nikah time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Taj Falaknuma Palace", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Engine Bowli, Falaknuma\nHyderabad", max: 100 },
      ],
    },
    {
      title: "Walima",
      fields: [
        { key: "showWalima", type: "toggle", label: "Include Walima" },
        { key: "walimaDate", type: "date", label: "Walima date" },
        { key: "walimaTime", type: "time", label: "Walima time" },
        { key: "walimaVenue", type: "text", label: "Walima venue", placeholder: "Novotel HICC", max: 40 },
        { key: "walimaAddress", type: "textarea", label: "Walima address", placeholder: "HITEC City\nHyderabad", max: 100 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "showBismillah", type: "toggle", label: "Bismillah in Arabic" },
        { key: "showDua", type: "toggle", label: "Wedding dua in Arabic" },
        { key: "showTranslation", type: "toggle", label: "English translations" },
        { key: "hosts", type: "textarea", label: "Hosted by", placeholder: "Mr & Mrs Imran Khan\nMr & Mrs Farhan Siddiqui", max: 120 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "request the honour of your presence at the Nikah of", max: 80 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    groomName: "Ayaan",
    groomParents: "S/o Mr & Mrs Imran Khan",
    brideName: "Zara",
    brideParents: "D/o Mr & Mrs Farhan Siddiqui",
    photo: null,
    showCouple: true,
    weddingDate: "2027-12-10",
    weddingTime: "19:00",
    venueName: "Taj Falaknuma Palace",
    venueAddress: "Engine Bowli, Falaknuma\nHyderabad",
    showWalima: true,
    walimaDate: "2027-12-12",
    walimaTime: "20:00",
    walimaVenue: "Novotel HICC",
    walimaAddress: "HITEC City\nHyderabad",
    showBismillah: true,
    showDua: true,
    showTranslation: true,
    hosts: "Mr & Mrs Imran Khan\nMr & Mrs Farhan Siddiqui",
    inviteLine: "request the honour of your presence at the Nikah of",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },

  backdrop: ({ T, total, theme, W, H, vertical }) => (
    <>
      <Place T={T} total={total} theme={theme} W={W} H={H} vertical={vertical} />
      {T > 5200 ? <Petals t={T} color={paintOf(theme).rose} count={8} W={W} H={H} seed={17} /> : null}
    </>
  ),

  build: (data, orientation, theme) => {
    const v = orientation === "vertical";
    const S = function <T>(a: T, b: T): T {
      return v ? a : b;
    };
    const p = paintOf(theme);
    const en = data.showTranslation !== false;
    const size = nameSize([data.groomName, data.brideName], S(150, 146), S(900, 830));
    const longest = (s: unknown) => String(s ?? "").split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? "";
    const body = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: theme.fontBody, color: theme.ink, fontSize: s, lineHeight: 1.4, ...extra });
    const wd = dateParts(data.walimaDate);
    const scenes: Scene[] = [];

    if (data.showBismillah !== false)
      scenes.push({
        id: "bismillah",
        label: "Bismillah",
        duration: 5600,
        in: { kind: "fade", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <SkyWords v={v} H={H} gap={S(26, 20)}>
            <Hilal t={t} color={theme.accent} size={S(120, 104)} start={300} />
            <Arabic t={t} start={900} size={S(88, 78)} color={theme.accent}>
              {BISMILLAH}
            </Arabic>
            {en ? <div style={body(S(40, 38), { maxWidth: S(820, 760), ...fade(t, { start: 2100, dur: 1000 }) })}>{BISMILLAH_EN}</div> : null}
          </SkyWords>
        ),
      });

    scenes.push(
      {
        id: "hosts",
        label: "Families",
        duration: 5000,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <SkyWords v={v} H={H} gap={S(26, 24)}>
            <Kicker t={t} theme={theme} v={v} start={200} size={S(34, 30)} spacing="0.16em" color={theme.accent}>
              Together with their families
            </Kicker>
            <div>
              {lines(data.hosts).map((l, i) => (
                <Headline key={i} t={t} theme={theme} v={v} start={500 + i * 220} size={nameSize([l], S(66, 64), S(840, 820))} lineHeight={1.4}>
                  {l}
                </Headline>
              ))}
            </div>
            <DiamondRule t={t} start={1200} width={S(320, 360)} color={theme.line} />
            <div style={body(S(46, 44), { maxWidth: S(800, 760), ...rise(t, { start: 1500, dur: 1000, dist: 18 }) })}>{data.inviteLine}</div>
          </SkyWords>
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
          const cx = place(W, H, v).cx;
          const w = S(590, 500), aw = S(880, 760), ah = S(960, 850);
          return (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H, transform: "translateY(" + f1((1 - up) * 160) + "px)", opacity: clamp(up * 1.6) }}>
                <Terrace w={W} h={S(170, 110)} p={p} />
                <div style={{ position: "absolute", left: cx - aw / 2, bottom: S(110, 70), width: aw, height: ah }}>
                  <FlowerArch t={t} w={aw} h={ah} start={500} p={p} />
                </div>
                {data.showCouple !== false ? (
                  <div style={{ position: "absolute", left: cx - w / 2, bottom: S(44, 22) }}>
                    <CoupleFromBehind t={t} w={w} rim={p.halo} day={theme.id === "subah"} look={LOOK} />
                  </div>
                ) : null}
              </div>
              <SkyWords v={v} H={H - S(70, 0)} gap={S(10, 12)}>
                <Headline t={t} theme={theme} v={v} start={500} size={size} lineHeight={1.3}>
                  {data.groomName}
                </Headline>
                {data.groomParents ? <div style={body(S(44, 42), { lineHeight: 1.2, ...fade(t, { start: 1000, dur: 900 }) })}>{data.groomParents}</div> : null}
                <div style={{ display: "flex", alignItems: "center", gap: 26, margin: "6px 0", color: theme.accent, ...fade(t, { start: 1000, dur: 900 }) }}>
                  <span style={{ width: 96, height: 2, background: "currentColor", opacity: 0.7 }} />
                  <Hilal t={t} color={theme.accent} size={S(58, 56)} start={1000} />
                  <span style={{ width: 96, height: 2, background: "currentColor", opacity: 0.7 }} />
                </div>
                <Headline t={t} theme={theme} v={v} start={1200} size={size} lineHeight={1.3}>
                  {data.brideName}
                </Headline>
                {data.brideParents ? <div style={body(S(44, 42), { lineHeight: 1.2, ...fade(t, { start: 1700, dur: 900 }) })}>{data.brideParents}</div> : null}
              </SkyWords>
            </>
          );
        },
      }
    );

    if (data.photo?.src)
      scenes.push({
        id: "photo",
        label: "Your photo",
        duration: 5600,
        in: { kind: "zoom-in", dur: 900 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, d, W, H }) => {
          const w = S(780, 620), h = S(1160, 870);
          return (
            <div style={{ position: "absolute", left: S((W - w) / 2, 185), top: S((H - h) / 2 - 40, 105), width: w, height: h }}>
              <div style={{ position: "absolute", inset: 0, clipPath: "path('" + mehrab(w / 2, h, w, h) + "')" }}>
                <Photo src={data.photo.src} t={t} d={d} theme={theme} style={{ width: "100%", height: "100%" }} />
              </div>
              <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <path d={mehrab(w / 2, h, w, h)} fill="none" stroke={p.metal} strokeWidth={10} />
                <path d={mehrab(w / 2, h + 22, w + 46, h + 50)} fill="none" stroke={p.metal} strokeOpacity={0.6} strokeWidth={3} />
              </svg>
            </div>
          );
        },
      });

    scenes.push(
      {
        id: "date",
        label: "Nikah",
        duration: 6000,
        in: { kind: "fade", dur: 500 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, W, H }) => (
          <div style={{ position: "absolute", left: S(0, 70), width: S(W, 850), top: S(120, 40), height: S(H * 0.52, 1000), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <DateLantern t={t} v={v} theme={theme} date={data.weddingDate} time={data.weddingTime} title="Nikah" />
          </div>
        ),
      },
      {
        id: "venue",
        label: "Venue",
        duration: 5200,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <SkyWords v={v} H={H}>
            <VenueBlock t={t} theme={{ ...theme, soft: theme.ink }} v={v} start={200} label="At" name={data.venueName} address={data.venueAddress} nameSize={nameSize([longest(data.venueName)], S(112, 104), S(880, 800))} maxWidth={S(940, 830)} />
          </SkyWords>
        ),
      }
    );

    if (data.showWalima !== false)
      scenes.push({
        id: "walima",
        label: "Walima",
        duration: 5600,
        in: { kind: "fade", dur: 800 },
        out: { kind: "fade", dur: 800 },
        render: ({ t, H }) => (
          <SkyWords v={v} H={H} gap={S(12, 16)}>
            <Headline t={t} theme={theme} v={v} start={200} size={S(110, 112)} color={theme.accent} lineHeight={1.15}>
              Walima
            </Headline>
            {data.walimaDate ? (
              <div style={body(S(50, 52), rise(t, { start: 700, dur: 900, dist: 18 }))}>
                {wd.weekday}, {Number(wd.day)} {wd.month} {wd.year}
              </div>
            ) : null}
            {prettyTime(data.walimaTime) ? <div style={body(S(46, 44), rise(t, { start: 900, dur: 900, dist: 16 }))}>{prettyTime(data.walimaTime)}</div> : null}
            <DiamondRule t={t} start={1100} width={S(300, 320)} color={theme.line} />
            <div>
              {data.walimaVenue ? <div style={body(S(66, 62), { fontFamily: theme.fontDisplay, lineHeight: 1.25, ...rise(t, { start: 1300, dur: 900, dist: 16 }) })}>{data.walimaVenue}</div> : null}
              {lines(data.walimaAddress).map((l, i) => (
                <div key={i} style={body(S(44, 42), rise(t, { start: 1550 + i * 150, dur: 900, dist: 14 }))}>
                  {l}
                </div>
              ))}
            </div>
          </SkyWords>
        ),
      });

    scenes.push({
      id: "close",
      label: "Dua",
      duration: 6200,
      in: { kind: "fade", dur: 900 },
      render: ({ t, H }) => (
        <SkyWords v={v} H={H} gap={S(16, 20)}>
          {data.showDua !== false ? (
            <>
              <div style={{ maxWidth: S(800, 760), textWrap: "balance" }}>
                <Arabic t={t} start={300} size={S(68, 64)} color={theme.accent}>
                  {DUA}
                </Arabic>
              </div>
              {en ? <div style={body(S(40, 38), { maxWidth: S(840, 780), ...fade(t, { start: 1500, dur: 1000 }) })}>{DUA_EN}</div> : null}
            </>
          ) : null}
          <DiamondRule t={t} start={1900} width={S(320, 340)} color={theme.line} />
          <div style={{ fontFamily: theme.fontDisplay, color: theme.ink, fontSize: nameSize([data.groomName + " & " + data.brideName], S(68, 70), S(920, 830)), lineHeight: 1.2, ...rise(t, { start: 2100, dur: 1000, dist: 20 }) }}>
            {data.groomName} &amp; {data.brideName}
          </div>
          {data.rsvp ? <div style={body(S(44, 40), fade(t, { start: 2600, dur: 900 }))}>{data.rsvp}</div> : null}
        </SkyWords>
      ),
    });

    return scenes;
  },
};
