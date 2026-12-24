"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { momentGlyphs, momentKind } from "@/app/e/[slug]/Interactive";
import { Drawn } from "@/components/Drawn";
import { Frame, Stage } from "@/components/Frame";
import { useDemoTimeline } from "@/components/LivePreview";
import { PayIcons } from "@/components/PayIcons";
import { PriceTag, useSeason } from "@/components/PriceTag";
import { track } from "@/lib/analytics";
import { CATEGORIES, countIn } from "@/lib/catalog";
import { PAYMENTS } from "@/lib/features";
import { sceneForField } from "@/lib/fieldScene";
import { occasionOf } from "@/lib/occasion";
import { SIZES, type StartNames } from "@/lib/project";
import { forRegion } from "@/lib/regions";
import type { ReviewSummary } from "@/lib/server/reviews";
import { NAME_MAX } from "@/lib/start";
import { loadArt } from "@/lib/templates/art";
import { DESIGNS, REPLACED, TEMPLATES } from "@/lib/templates";
import type { CategoryId, TemplateDef } from "@/lib/types";
import { HeroReviews, SHOW_AVERAGE_FROM } from "./HeroReviews";
import { MobileCta } from "./MobileCta";
import { useStartNames } from "./NamesForm";
import { useRegion } from "./StatePicker";
import { PlayGlyph } from "./TemplateCard";

/** The hero's wedding designs, one per tradition, in the order they play. When the visitor's state is known
    (lib/regions.ts: ?state= from an ad, their earlier pick, the phone's language or the connection), that state's own
    design leads. The other functions list their own designs, the state's first (forRegion). */
const HERO_IDS = ["sandhya-mahal", "kalyana-gopuram", "shaadi-yatra", "noor-e-nikah", "anand-karaj", "holy-matrimony"];
const HERO_FNS: CategoryId[] = ["wedding", "new-year", "haldi", "mehendi", "sangeet", "engagement", "reception"];
const HOLD_MS = 2600; // after a keystroke the preview stays on the names scene this long, then plays on
/** Below this, "N invitations made" is not shown: a small number reads as a warning, not as proof. */
const SHOW_MADE_FROM = 20;
const PHONE = "(max-width: 860px)";

/**
 * Home hero (rebuilt 2026-12-24; owner: "best possible ux"). The invitation is the hero: one large playing design in the
 * middle, the next ones showing on both sides, swiped sideways. Under it the couple's names in one line, then ONE
 * button. Before, a small phone shared its row with a form, and two big buttons competed.
 *
 * Phones, while a name box has the keyboard open (`typing`): the headline and the chips step aside and the playing
 * design shows its upper part right above the boxes, so the names are seen appearing as they are typed.
 * Events: hero_function_picked, hero_design_picked, hero_names_typed, hero_phone_tapped, home_cta_clicked.
 */
export function Hero({ reviews, made = 0 }: { reviews?: ReviewSummary; made?: number }) {
  const { region, picked } = useRegion();
  const season = useSeason(); // the New Year chip is there only in its season (lib/occasion.ts)
  const fns = useMemo(() => HERO_FNS.filter((c) => countIn(DESIGNS, c) > 0 && (c !== "new-year" || season)), [season]);
  const [fn, setFn] = useState<CategoryId>("wedding");
  const [fnPicked, setFnPicked] = useState(false);
  const list = useMemo(() => {
    if (fn === "wedding") {
      const first = region?.designs[0];
      const ids = first ? [first, ...HERO_IDS.filter((id) => id !== first)].slice(0, HERO_IDS.length) : HERO_IDS;
      return ids.map((id) => TEMPLATES.find((t) => t.id === id)).filter(Boolean) as TemplateDef[];
    }
    const { own, rest } = forRegion(
      TEMPLATES.filter((t) => t.categories.includes(fn) && !REPLACED.has(t.id)),
      region,
      picked,
    );
    return [...own, ...rest].slice(0, 6);
  }, [region, picked, fn]);
  const [at, setAt] = useState(0); // may go below 0 or past the end: the row is a circle
  const [chosen, setChosen] = useState(false); // picked a design or typed: stop moving on by itself
  const [live, setLive] = useState(false);
  const { names, set, edited } = useStartNames();
  const [typing, setTyping] = useState(false);
  const typedOnce = useRef(false);
  const idx = ((at % list.length) + list.length) % list.length;
  const t = list[idx];
  const occasion = occasionOf(t.id);

  // The live invite starts once the page has loaded and the phone is idle, or at once on any interaction. Until then
  // the design's poster (public/posters, the same names scene it opens on) is the picture: the page's largest image
  // arrives in ~10 KB instead of after the script, the template and its fonts (owner, 2026-11-18: home was slow).
  useEffect(() => {
    let done = false;
    const go = () => !done && ((done = true), setLive(true));
    const idle = () => {
      const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o: { timeout: number }) => void);
      if (ric) ric(go, { timeout: 2500 });
      else setTimeout(go, 1200);
    };
    if (document.readyState === "complete") setTimeout(idle, 500);
    else window.addEventListener("load", () => setTimeout(idle, 500), { once: true });
    return () => {
      done = true;
    };
  }, []);
  useEffect(() => {
    if (edited || chosen || fnPicked) setLive(true);
  }, [edited, chosen, fnPicked]);

  // Once the hero is live, the next design's drawing comes ahead of the swipe.
  const next = list[(idx + 1) % list.length];
  useEffect(() => {
    if (live) loadArt(next).catch(() => {});
  }, [live, next]);

  const move = (d: number) => {
    if (!d) return;
    setAt((n) => n + d);
    setChosen(true);
    track("hero_design_picked", { template_id: list[(((idx + d) % list.length) + list.length) % list.length].id, function: fn });
  };

  // Typing on a phone. The keyboard takes half the screen, so the section turns into: design, boxes, nothing else.
  const box = useRef<HTMLElement | null>(null);
  const leave = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focus = () => {
    if (leave.current) clearTimeout(leave.current);
    setLive(true);
    if (!window.matchMedia(PHONE).matches || typing) return;
    setTyping(true);
  };
  const blur = () => {
    // Wait a moment: the other box may be next, and a tap on the button must land before the page moves back.
    leave.current = setTimeout(() => setTyping(false), 320);
  };
  useEffect(() => {
    if (!typing) return;
    const vv = window.visualViewport;
    const fit = () => {
      box.current?.style.setProperty("--seen", Math.round(vv?.height ?? window.innerHeight) + "px"); // what the keyboard leaves
      window.scrollTo(0, 0);
    };
    fit();
    const late = [120, 350, 600].map((ms) => setTimeout(fit, ms)); // iOS scrolls to the box by itself while the keyboard comes up
    vv?.addEventListener("resize", fit);
    return () => {
      late.forEach(clearTimeout);
      vv?.removeEventListener("resize", fit);
    };
  }, [typing]);
  useEffect(() => () => void (leave.current && clearTimeout(leave.current)), []);

  const typed = !!(names.bride.trim() || names.groom.trim());
  // The design travels to the studio only once the visitor chose it (swiped, picked a function, or typed their names
  // over it). While the hero moves on by itself, the button must not turn "whatever was playing" into a choice: that
  // opened the studio on a design nobody picked and switched a returning visitor's saved draft to it.
  const create = chosen || fnPicked ? "/create?template=" + t.id : "/create";
  const fnLabel = (c: CategoryId) => CATEGORIES.find((x) => x.id === c)!.label;
  const type = (patch: Partial<StartNames>) => {
    set(patch);
    setChosen(true);
    if (!typedOnce.current) {
      typedOnce.current = true;
      track("hero_names_typed");
    }
  };
  const input = (key: "bride" | "groom", label: string) => (
    <input id={"hero-" + key} aria-label={label} placeholder={label} autoComplete="off" autoCapitalize="words" enterKeyHint="done" maxLength={NAME_MAX} value={names[key]} onFocus={focus} onBlur={blur} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} onChange={(e) => type({ [key]: e.target.value })} />
  );

  return (
    <section className={"hero" + (typing ? " typing" : "")} ref={box}>
      <div className="hero-copy">
        <h1>
          Wedding invites your guests can <em>play with.</em>
        </h1>
        <p className="lead">
          One WhatsApp link with music, RSVP and maps.<span className="desk-txt"> Type your names and watch your own invite come alive. No app, no printing.</span>
        </p>
        {/* The real average (lib/server/reviews.ts), only from 5 rated reviews; the quotes are under the button. */}
        {reviews?.average && reviews.count >= SHOW_AVERAGE_FROM ? (
          <p className="hero-rating">
            <span className="hr-stars" aria-hidden>
              {"★".repeat(Math.round(reviews.average))}
              <i>{"★".repeat(5 - Math.round(reviews.average))}</i>
            </span>{" "}
            <b>{reviews.average.toFixed(1)}</b> from {reviews.count} couples who made their invite here
          </p>
        ) : null}
      </div>

      <div className="hero-fns" role="tablist" aria-label="What are you inviting for?">
        {fns.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={fn === c}
            className={"fn-chip" + (fn === c ? " on" : "")}
            onClick={() => {
              if (c === fn) return;
              setFn(c);
              setAt(0);
              setFnPicked(true);
              track("hero_function_picked", { function: c });
            }}
          >
            {fnLabel(c)}
          </button>
        ))}
      </div>

      <div className="hero-stage">
        <Deck list={list} at={at} idx={idx} live={live} names={names} edited={edited} fn={fn} onMove={move} onEnd={chosen ? undefined : () => setAt((n) => n + 1)} />
        <div className="deck-cap">
          <b>{t.name}</b>
          <span className="deck-dots" aria-hidden>
            {list.map((x, n) => (
              <i key={x.id} className={n === idx ? "on" : ""} />
            ))}
          </span>
        </div>
      </div>

      <div className="hero-go">
        <div className={"hero-names" + (occasion ? " one" : "")}>
          {occasion ? (
            input("bride", occasion.names[0])
          ) : (
            <>
              {input("bride", "Bride's name")}
              <span aria-hidden>&amp;</span>
              {input("groom", "Groom's name")}
            </>
          )}
        </div>
        <Link href={create} className="cta-btn lg block hero-cta" onClick={() => track("home_cta_clicked", { section: "hero" })}>
          {typed ? "Continue with my invite" : "Make my invitation"} <span aria-hidden>→</span>
        </Link>
        <p className="hero-price">
          Free to make, no sign-up.
          {PAYMENTS ? (
            <>
              {" "}
              <b>
                <PriceTag /> once
              </b>{" "}
              removes the watermark.
            </>
          ) : null}
        </p>
        <Link href={"/watch" + (fnPicked ? "?fn=" + fn : "")} className="watch-link" onClick={() => track("home_cta_clicked", { section: "watch" })}>
          <PlayGlyph size={11} /> {typed ? "Watch all " + DESIGNS.length + " designs with our names" : "Watch all " + DESIGNS.length + " designs, full screen"}
        </Link>
        {PAYMENTS ? <PayIcons size={15} /> : null}
        {/* Real numbers only: invitations made in the last 30 days (link records, test links left out), from 20 up. */}
        {made >= SHOW_MADE_FROM ? (
          <p className="hero-made">
            <b>{made}</b> invitations made here in the last 30 days
          </p>
        ) : null}
        {/* Real reviews only (app/admin/reviews); renders nothing until one is approved. */}
        {reviews ? <HeroReviews data={reviews} /> : null}
      </div>

      {/* Phones: "Make my invitation" stays in thumb reach once the hero's own button scrolls away. */}
      {typing ? null : (
        <MobileCta
          href={create}
          label={typed ? "Continue with my invite →" : "Make my invitation →"}
          note="Free to make"
          watch=".hero-cta, .final .cta-btn, .price-card .cta-btn, .price-card .ghost-btn, .sec-cta .cta-btn"
          spacer={false}
          onClick={() => track("home_cta_clicked", { section: "hero" })}
        />
      )}
    </section>
  );
}

/**
 * The designs as a circle of cards: the middle one plays, one on each side peeks in. Drag or swipe sideways, tap a side
 * card, or use the arrows (desktop). Places come from the index alone, so the server's HTML is already right and
 * nothing jumps when the script arrives; vertical swipes stay the page's own scroll (touch-action: pan-y).
 */
function Deck({ list, at, idx, live, names, edited, fn, onMove, onEnd }: { list: TemplateDef[]; at: number; idx: number; live: boolean; names: StartNames; edited: number; fn: CategoryId; onMove: (d: number) => void; onEnd?: () => void }) {
  const el = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ x: number; y: number; id: number; dx: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [seen, setSeen] = useState(true); // off screen: stop drawing
  useEffect(() => {
    const e = el.current;
    if (!e) return;
    const io = new IntersectionObserver(([x]) => setSeen(x.isIntersecting));
    io.observe(e);
    return () => io.disconnect();
  }, []);
  const pull = (dx: number) => el.current?.style.setProperty("--dx", dx + "px");
  const moved = useRef(false);
  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, moved: false };
    moved.current = false;
  };
  const go = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x;
    if (!d.moved && Math.abs(d.dx) > 8) {
      d.moved = moved.current = true;
      setDragging(true);
      el.current?.setPointerCapture(e.pointerId);
    }
    if (d.moved) pull(d.dx);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    pull(0);
    if (d.moved && e.type === "pointerup" && Math.abs(d.dx) > 36) onMove(d.dx < 0 ? 1 : -1);
  };
  const n = list.length;
  return (
    <div className={"deck" + (dragging ? " drag" : "")} ref={el} onPointerDown={down} onPointerMove={go} onPointerUp={up} onPointerCancel={up} role="group" aria-roledescription="carousel" aria-label="Designs">
      {list.map((t, i) => {
        // this card's place on the circle, from the middle: … -1 0 1 …
        let d = (((i - at) % n) + n) % n;
        if (d > n / 2) d -= n;
        const on = i === idx;
        const p = t.palettes[0];
        return (
          <div
            key={i}
            className={"deck-card" + (on ? " on" : Math.abs(d) > 1 ? " far" : "")}
            style={{ ["--d" as any]: d, zIndex: 10 - Math.abs(d), visibility: Math.abs(d) > 2 ? "hidden" : undefined, background: "linear-gradient(180deg, " + p.bg2 + ", " + p.bg + ")" }}
            onClick={() => !moved.current && !on && onMove(d)}
            aria-hidden={!on}
          >
            {Math.abs(d) <= 2 ? <img src={"/posters/" + t.id + ".webp"} alt={on ? t.name + " invitation" : ""} decoding="async" draggable={false} onError={(e) => (e.currentTarget.style.visibility = "hidden")} {...(i === 0 ? { fetchpriority: "high" } : null)} /> : null}
            {on && live ? (
              <Drawn t={t}>
                <HeroPlayer key={t.id} t={t} names={names} edited={edited} running={seen && !dragging} onEnd={onEnd} />
              </Drawn>
            ) : null}
            {on && live ? <PhoneTap t={t} fn={fn} skip={moved} /> : null}
          </div>
        );
      })}
      <button className="deck-arrow l" onClick={() => onMove(-1)} aria-label="Previous design">
        ‹
      </button>
      <button className="deck-arrow r" onClick={() => onMove(1)} aria-label="Next design">
        ›
      </button>
    </div>
  );
}

/** Taps on the playing invite shower flowers over it (haldi, henna, rings… for that function), like a guest's tap. */
function PhoneTap({ t, fn, skip }: { t: TemplateDef; fn: CategoryId; skip: React.MutableRefObject<boolean> }) {
  type Burst = { id: number; x: number; y: number; bits: { dx: number; dy: number; rot: number; size: number; glyph: string; delay: number }[] };
  const [bursts, setBursts] = useState<Burst[]>([]);
  const tapped = useRef(false);
  const glyphs = momentGlyphs(momentKind(fn === "wedding" ? "" : fn, fn === "wedding" ? t.categories : [fn], t.communities));
  const tap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (skip.current) return; // the end of a swipe
    const r = e.currentTarget.getBoundingClientRect();
    const bits = Array.from({ length: 12 }, (_, k) => {
      const a = (k / 12) * Math.PI * 2 + Math.random() * 0.5;
      const d = 46 + Math.random() * 74;
      return { dx: Math.cos(a) * d, dy: Math.sin(a) * d + 30, rot: (Math.random() - 0.5) * 540, size: 15 + Math.random() * 13, glyph: glyphs[k % glyphs.length], delay: Math.random() * 0.08 };
    });
    setBursts((b) => [...b.slice(-5), { id: Date.now() + Math.random(), x: e.clientX - r.left, y: e.clientY - r.top, bits }]);
    if (!tapped.current) {
      tapped.current = true;
      track("hero_phone_tapped", { template_id: t.id });
    }
  };
  return (
    <div className="phone-tap" onClick={tap}>
      {bursts.map((b) => (
        <div key={b.id} className="tm-burst" style={{ left: b.x, top: b.y }} aria-hidden>
          {b.bits.map((x, k) => (
            <span key={k} style={{ fontSize: x.size, animationDelay: x.delay + "s", ["--dx" as any]: x.dx + "px", ["--dy" as any]: x.dy + "px", ["--rot" as any]: x.rot + "deg" }}>
              {x.glyph}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * The playing invitation. It opens on the names scene (the poster shows the same moment, so nothing jumps): the first
 * thing a visitor sees is a couple's names in the design, their own once they type. Holds there while they type,
 * plays on, then moves to the next design, or loops once a design is chosen.
 */
function HeroPlayer({ t, names, edited, running, onEnd }: { t: TemplateDef; names: StartNames; edited: number; running: boolean; onEnd?: () => void }) {
  const { project, tl, poster } = useDemoTimeline(t, "vertical", undefined, names);
  const at = sceneForField("brideName", tl.scenes);
  const opening = at < 0 ? poster : tl.slots[at].start + tl.scenes[at].duration * 0.6; // names written out, as on the poster
  const [T, setT] = useState(opening);
  // Refs: typing changes the timeline every keystroke, and the clock must keep running through that.
  const live = useRef({ tl, edited, onEnd, namesAt: -1 });
  live.current = { tl, edited, onEnd, namesAt: at < 0 ? -1 : tl.slots[at].start + tl.scenes[at].duration * 0.6 };
  const pos = useRef(opening);
  const tick = useCallback((dt: number, now: number) => {
    const { tl, edited, onEnd, namesAt } = live.current;
    if (edited && now - edited < HOLD_MS && namesAt >= 0) pos.current = namesAt;
    else pos.current += dt;
    if (pos.current >= tl.total + 700) {
      if (onEnd) return onEnd(); // the next design
      pos.current = 0;
    }
    setT(Math.min(pos.current, tl.total));
  }, []);
  useEffect(() => {
    if (!running) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      tick(Math.min(100, now - last), now);
      last = now;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, tick]);

  const { W, H } = SIZES.vertical;
  return (
    <div className="deck-live">
      <Stage W={W} H={H}>
        <Frame project={project} template={tl.template} theme={tl.theme} scenes={tl.scenes} slots={tl.slots} total={tl.total} T={T} playing />
      </Stage>
      <div className="reel-bar">
        <i style={{ width: (T / tl.total) * 100 + "%" }} />
      </div>
    </div>
  );
}
