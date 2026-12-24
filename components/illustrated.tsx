"use client";
import React from "react";

/* Parts shared by the illustrated designs (Sandhya Mahal, Noor-e-Nikah): domes, arches, stars, the couple from behind and
   the area their words sit in. Plain SVG, pure functions of `t`; what does not move is memoised. A change here changes
   invites already sent with those designs. */

export const rnd = (i: number, k: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
export const f1 = (n: number) => n.toFixed(1);

/** The colours a dome or pavilion needs. */
export type Stone = { lit: string; stone: string; shade: string; trim: string; glow: string };

/** A ribbed onion dome on a lotus collar, with its finial. */
export function Dome({ x, y, r, id, p }: { x: number; y: number; r: number; id: string; p: Stone }) {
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
export const cusp = (x: number, y: number, w: number, h: number) => {
  const l = x - w / 2, r = x + w / 2, s = y - h * 0.62;
  return "M" + f1(l) + " " + f1(y) + "V" + f1(s) + "Q" + f1(l + w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(l + w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(l + w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(x - w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(x - w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x) + " " + f1(y - h) + "Q" + f1(x + w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x + w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(r - w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(r - w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(r - w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(r) + " " + f1(s) + "V" + f1(y) + "Z";
};

/** A chhatri: a small dome on four pillars with an eave; the evening shows through it. */
export function Chhatri({ x, y, w, id, p }: { x: number; y: number; w: number; id: string; p: Stone }) {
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

export const Stars = React.memo(function Stars({ W, H, n }: { W: number; H: number; n: number }) {
  return (
    <g fill="#fff">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={f1(rnd(i, 1, 5) * W)} cy={f1(Math.pow(rnd(i, 2, 5), 1.4) * H * 0.5)} r={f1(0.8 + rnd(i, 3, 5) * 1.6)} opacity={f1(0.2 + rnd(i, 4, 5) * 0.45)} />
      ))}
    </g>
  );
});

/** What the couple wear. Colours only, plus `kalgi` (the plume on the safa) and `modest` (the bride fully covered: no hair
    through the dupatta, no bare back or waist). */
export type Look = {
  coat: [string, string, string, string]; churidar: string; shoe: string; stole: string; safa: [string, string, string]; kalgi: boolean;
  skirt: [string, string, string, string]; choli: string; hem: string; bangle: string; veil: [string, string, string]; veilOpacity: [number, number, number];
  gold: string; modest: boolean;
};
export const HINDU_LOOK: Look = {
  coat: ["#CDB48E", "#FBF0D9", "#EBD8B6", "#B9996F"], churidar: "#E4D0AB", shoe: "#8E1F2E", stole: "#A31F37", safa: ["#D22C47", "#C2243F", "#8E142B"], kalgi: true,
  skirt: ["#6F0D26", "#C01F3D", "#A81733", "#5C0A20"], choli: "#B01A36", hem: "#8E142B", bangle: "#D92E45", veil: ["#E8455A", "#D8344C", "#C8283F"], veilOpacity: [0.9, 0.66, 0.5],
  gold: "#F2C35B", modest: false,
};

/** A bride and groom seen from behind, hand in hand, looking at the scene in front of them (no faces to get wrong):
    700 x 820, feet at y = 790. `rim` is the light in front of them, `day` a softer shadow, `look` their clothes. */
export function CoupleFromBehind({ t, w, rim, day = false, look = HINDU_LOOK }: { t: number; w: number; rim: string; day?: boolean; look?: Look }) {
  const sway = Math.sin(t / 1300) * 5; // the evening breeze in the dupatta and the safa's tail
  const skin = "#A9673F", gold = look.gold;
  return (
    <svg width={w} height={(w * 820) / 700} viewBox="0 0 700 820" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id="cp-coat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.coat[0]} />
          <stop offset="0.4" stopColor={look.coat[1]} />
          <stop offset="0.78" stopColor={look.coat[2]} />
          <stop offset="1" stopColor={look.coat[3]} />
        </linearGradient>
        <linearGradient id="cp-skirt" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.skirt[0]} />
          <stop offset="0.35" stopColor={look.skirt[1]} />
          <stop offset="0.65" stopColor={look.skirt[2]} />
          <stop offset="1" stopColor={look.skirt[3]} />
        </linearGradient>
        <linearGradient id="cp-veil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.veil[0]} stopOpacity={look.veilOpacity[0]} />
          <stop offset="0.5" stopColor={look.veil[1]} stopOpacity={look.veilOpacity[1]} />
          <stop offset="1" stopColor={look.veil[2]} stopOpacity={look.veilOpacity[2]} />
        </linearGradient>
      </defs>
      <ellipse cx={350} cy={792} rx={300} ry={20} fill="#000" opacity={day ? 0.18 : 0.35} />

      {/* ---- groom ---- */}
      <path d="M196 610L204 766H236L246 620Z M250 620L262 766H294L300 610Z" fill={look.churidar} />
      <path d="M194 776Q198 758 222 760Q242 762 240 782Q216 790 194 776Z M258 782Q256 762 276 760Q300 758 304 776Q282 790 258 782Z" fill={look.shoe} stroke={gold} strokeWidth={3} />
      {/* arms */}
      <path d="M176 196C150 214 142 280 140 336C139 380 144 410 152 436L184 432C182 400 184 372 188 340L204 220Z" fill="url(#cp-coat)" />
      <path d="M322 196C346 214 354 268 358 322C361 362 364 392 368 420L338 430C330 398 322 366 316 334L296 220Z" fill="url(#cp-coat)" />
      <path d="M150 424L185 420L186 438L152 442Z M336 416L368 408L371 424L340 434Z" fill={gold} />
      <path d="M154 440Q152 468 164 474Q178 476 184 460L184 436Z" fill={skin} />
      {/* coat */}
      <path d="M212 176Q249 162 286 176Q322 184 326 208L314 372Q322 500 336 634Q249 658 160 634Q176 500 184 372L172 208Q176 184 212 176Z" fill="url(#cp-coat)" />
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
      <path d="M296 178Q322 184 326 206L250 420L206 616L176 610L212 410Z" fill={look.stole} />
      <path d="M296 178L212 410L176 610M326 206L250 420L206 616" fill="none" stroke={gold} strokeWidth={5} />
      <path d="M176 610L206 616L200 640L170 634Z" fill={gold} />
      {/* neck, ears, safa */}
      <path d="M228 138H270V176Q249 190 228 176Z" fill={skin} />
      <path d="M206 186Q249 160 292 186L286 170Q249 152 212 170Z" fill="#F6E7C8" stroke={gold} strokeWidth={3} />
      <circle cx={202} cy={116} r={10} fill={skin} />
      <circle cx={296} cy={116} r={10} fill={skin} />
      <path d="M206 108Q206 156 249 156Q292 156 292 108Z" fill="#2A1512" />
      <path d={"M270 118C300 " + (170 + sway) + " " + f1(292 + sway) + " 250 " + f1(312 + sway * 1.6) + " 330L" + f1(284 + sway * 1.6) + " 340C272 260 264 190 246 128Z"} fill={look.safa[1]} />
      <path d={"M" + f1(312 + sway * 1.6) + " 330L" + f1(284 + sway * 1.6) + " 340L" + f1(287 + sway * 1.6) + " 354L" + f1(316 + sway * 1.6) + " 344Z"} fill={gold} />
      <path d="M190 112C182 60 216 28 252 28C292 28 316 60 308 112C290 130 208 130 190 112Z" fill={look.safa[0]} />
      <path d="M194 104C214 66 262 46 306 76M190 92C206 58 240 40 282 38M204 120C236 92 280 80 310 96" fill="none" stroke={look.safa[2]} strokeWidth={5} opacity={0.6} />
      <path d="M190 112C208 130 290 130 308 112L309 100C288 118 210 118 190 100Z" fill={gold} />
      {look.kalgi ? (
        <>
          <path d="M262 40C258 6 282 -22 304 -18C290 -4 300 18 286 42Z" fill={gold} />
          <path d="M284 38C292 14 314 2 330 10C314 18 312 36 298 50Z" fill="#F6DFA4" />
        </>
      ) : null}

      {/* ---- bride ---- */}
      <path d="M412 266C394 288 386 330 380 372C377 396 374 412 370 426L396 436C404 410 410 388 416 362L432 290Z" fill={look.choli} />
      <path d="M516 266C536 286 546 330 550 376C552 402 552 420 550 440L522 442C520 416 518 392 512 366L494 290Z" fill={look.choli} />
      <path d="M380 372L410 382L396 436L370 426Z M514 372L550 376L550 440L522 442Z" fill={skin} />
      <g fill="none" strokeWidth={5}>
        <path d="M378 392L404 400M375 408L400 417M519 398H551M520 416H551" stroke={gold} />
        <path d="M377 400L402 409M519 407H551" stroke={look.bangle} />
      </g>
      {/* joined hands */}
      <path d="M340 430Q346 456 368 458Q392 458 398 434L370 418Z" fill={skin} />
      <path d="M414 262Q464 242 514 262Q524 270 520 292L506 374Q464 384 422 374L408 292Q404 270 414 262Z" fill={look.choli} />
      {look.modest ? (
        <path d="M430 262Q464 246 498 262L496 240H432Z M420 368Q464 382 508 368L512 408Q464 418 416 408Z" fill={look.choli} />
      ) : (
        <path d="M432 258Q464 300 496 258L492 246H436Z M422 372Q464 384 506 372L510 406Q464 414 418 406Z" fill={skin} />
      )}
      <path d="M418 402Q464 412 510 402C540 500 606 640 632 776Q464 826 296 776C322 640 388 500 418 402Z" fill="url(#cp-skirt)" />
      <path d="M418 402Q464 412 510 402L514 420Q464 430 413 420Z" fill={gold} />
      <path d="M436 428C414 540 386 660 362 794M452 430C442 550 430 670 420 802M476 430C486 550 498 670 508 802M492 428C514 540 542 660 566 794" fill="none" stroke={gold} strokeOpacity={0.5} strokeWidth={3} />
      <path d="M296 776Q464 826 632 776L624 736Q464 784 304 736Z" fill={gold} />
      <path d="M300 758Q464 806 628 758" fill="none" stroke={look.hem} strokeWidth={10} strokeDasharray="3 13" strokeLinecap="round" />
      <path d="M308 716Q464 764 620 716" fill="none" stroke={gold} strokeWidth={4} />
      <g fill={gold} opacity={0.9}>
        {Array.from({ length: 27 }, (_, i) => {
          const r = Math.floor(i / 5), c = (i % 5) - 2;
          const y = 470 + r * 44;
          return <path key={i} transform={"translate(" + f1(464 + c * (20 + r * 10.5) + (r % 2 ? 9 : 0)) + " " + (y + Math.abs(c) * -3) + ")"} d="M0 -8Q6 0 0 8Q-6 0 0 -8Z" />;
        })}
      </g>
      {/* hair in a bun with jasmine, under the dupatta; a modest look has only the covered head */}
      {look.modest ? (
        <path d="M424 192C424 146 442 134 464 134C486 134 504 146 504 192L500 262H428Z" fill={look.veil[1]} />
      ) : (
        <>
          <path d="M444 214H484V256Q464 268 444 256Z" fill={skin} />
          <circle cx={464} cy={188} r={46} fill="#1E0F10" />
          <circle cx={464} cy={206} r={29} fill="#2C1717" />
          {Array.from({ length: 15 }, (_, i) => {
            const a = (i / 15) * Math.PI * 2;
            return <circle key={i} cx={f1(464 + Math.cos(a) * 32)} cy={f1(206 + Math.sin(a) * 31)} r={6.5} fill="#FFFDF2" />;
          })}
        </>
      )}
      <path d={"M416 184C414 136 440 122 464 122C490 122 514 136 512 184C518 260 " + f1(552 + sway) + " 380 " + f1(584 + sway * 2.4) + " 640Q" + f1(470 + sway * 2) + " 690 " + f1(350 + sway * 2.4) + " 640C" + f1(378 + sway) + " 380 410 260 416 184Z"} fill="url(#cp-veil)" />
      <path d={"M416 184C414 136 440 122 464 122C490 122 514 136 512 184C518 260 " + f1(552 + sway) + " 380 " + f1(584 + sway * 2.4) + " 640Q" + f1(470 + sway * 2) + " 690 " + f1(350 + sway * 2.4) + " 640C" + f1(378 + sway) + " 380 410 260 416 184Z"} fill="none" stroke={gold} strokeWidth={7} strokeLinejoin="round" />
      <path d={"M" + f1(362 + sway * 2.2) + " 618Q" + f1(470 + sway * 2) + " 662 " + f1(573 + sway * 2.2) + " 618"} fill="none" stroke={gold} strokeWidth={4} strokeDasharray="2 11" strokeLinecap="round" />
      {/* the palace's light on their shoulders */}
      <path d="M190 112C182 60 216 28 252 28M176 196C150 214 142 280 140 336M512 184C516 240 530 310 548 400" fill="none" stroke={rim} strokeWidth={4} strokeOpacity={0.55} strokeLinecap="round" />
    </svg>
  );
}

/** The words' area: the sky above the palace in 9:16, the left half in 16:9. */
export function SkyWords({ v, H, children, gap = 0 }: { v: boolean; H: number; children: React.ReactNode; gap?: number }) {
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
export const nameSize = (names: string[], max: number, width: number) => Math.min(max, Math.floor(width / (Math.max(4, ...names.map((n) => String(n ?? "").length)) * 0.6)));
