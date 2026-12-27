"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Frame, Stage } from "@/components/Frame";
import { useArt } from "@/components/Drawn";
import { useDemoTimeline, useSteady } from "@/components/LivePreview";
import { NamesForm, useStartNames } from "@/components/site/NamesForm";
import { templateKind } from "@/components/site/TemplateCard";
import { useRegion } from "@/components/site/StatePicker";
import { useSeason } from "@/components/PriceTag";
import { track } from "@/lib/analytics";
import { CATEGORIES, countIn } from "@/lib/catalog";
import { sceneForField } from "@/lib/fieldScene";
import type { StartNames } from "@/lib/project";
import { forRegion } from "@/lib/regions";
import { savedDesigns, shortlistPath, toggleSaved } from "@/lib/saved";
import { DESIGNS, REPLACED, TEMPLATES } from "@/lib/templates";
import type { CategoryId, TemplateDef } from "@/lib/types";

/* /watch: the designs full screen, one per swipe, each playing with the visitor's own names (2026-12-24). Why: visitors
   liked watching the designs and then stopped at the studio's form. Here there is nothing to fill in: swipe, tap for the
   next part of a design, double tap (or ♥) to keep one, then send the kept ones to a partner ("which one?") or make one.
   /watch?pick=<ids> is that shortlist, opened by the partner; /watch?fn=<function> one function's designs.
   Only the design on screen runs; the ones next to it show their poster. Names stay in sessionStorage (lib/start.ts). */

type Mode = { kind: "all" } | { kind: "pick"; ids: string[] };

/** Different kinds of design one after another (a wedding, a haldi, a nikah…) so each swipe is a surprise; the order
    inside each function stays the gallery's. */
function mixed(list: TemplateDef[]): TemplateDef[] {
  const lanes = new Map<string, TemplateDef[]>();
  for (const t of list) lanes.set(t.categories[0], [...(lanes.get(t.categories[0]) ?? []), t]);
  const out: TemplateDef[] = [];
  const wedding = lanes.get("wedding") ?? [];
  const others = [...lanes.entries()].filter(([k]) => k !== "wedding").map(([, v]) => v);
  // every second one a wedding, the rest taking turns
  for (let i = 0; out.length < list.length; i++) {
    const w = wedding.shift();
    if (w) out.push(w);
    for (let n = 0; n < others.length; n++) {
      const lane = others[(i + n) % others.length];
      if (lane.length) {
        out.push(lane.shift()!);
        break;
      }
    }
  }
  return out;
}

export function Feed() {
  const [mode, setMode] = useState<Mode>({ kind: "all" });
  const [fn, setFn] = useState<CategoryId | "all">("all");
  const [ready, setReady] = useState(false);
  const { region, picked } = useRegion();
  const season = useSeason();
  const { names, set, edited } = useStartNames();
  const [saved, setSaved] = useState<string[]>([]);
  const [sheet, setSheet] = useState<"names" | "saved" | null>(null);
  const [at, setAt] = useState(0);
  const [hint, setHint] = useState(false);
  const [pal, setPal] = useState<Record<string, number>>({}); // colour chosen per design
  const [toast, setToast] = useState("");
  const scroller = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const ids = (q.get("pick") ?? "").split(",").filter((id) => TEMPLATES.some((t) => t.id === id)).slice(0, 12);
    const f = CATEGORIES.find((c) => c.id === q.get("fn"))?.id;
    if (ids.length) setMode({ kind: "pick", ids });
    if (f) setFn(f);
    setSaved(savedDesigns());
    setReady(true);
    track("feed_opened", { function: f ?? "all", is_shortlist: ids.length > 0 });
    let seen = true;
    try {
      seen = !!localStorage.getItem("fp.feedhint");
      localStorage.setItem("fp.feedhint", "1");
    } catch {}
    if (!seen) setHint(true);
  }, []);
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(false), 5200);
    return () => clearTimeout(id);
  }, [hint]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const list = useMemo(() => {
    if (mode.kind === "pick") return mode.ids.map((id) => TEMPLATES.find((t) => t.id === id)!);
    const base = TEMPLATES.filter((t) => !REPLACED.has(t.id) && (fn === "all" ? season || t.categories[0] !== "new-year" : t.categories.includes(fn)));
    const { own, rest } = forRegion(base, region, picked);
    return fn === "all" ? mixed([...own, ...rest]) : [...own, ...rest];
  }, [mode, fn, region, picked, season]);

  // Which slide is on screen. The scroller snaps, so the middle of the screen is always inside exactly one slide.
  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (el) setAt(Math.round(el.scrollTop / Math.max(1, el.clientHeight)));
  }, []);
  const go = useCallback((n: number) => {
    const el = scroller.current;
    el?.scrollTo({ top: n * el.clientHeight, behavior: "smooth" });
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    setAt(0);
  }, [list]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (sheet) return e.key === "Escape" ? setSheet(null) : undefined;
      if (e.key === "ArrowDown") go(at + 1);
      else if (e.key === "ArrowUp") go(Math.max(0, at - 1));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [at, go, sheet]);

  const current = list[at];
  // How far people swipe: one event per design that stayed on screen for more than a second.
  const seenIds = useRef(new Set<string>());
  useEffect(() => {
    if (!ready || !current || seenIds.current.has(current.id)) return;
    const id = setTimeout(() => {
      seenIds.current.add(current.id);
      track("feed_design_watched", { template_id: current.id, position: seenIds.current.size });
    }, 1200);
    return () => clearTimeout(id);
  }, [ready, current]);

  const save = (t: TemplateDef, on?: boolean) => {
    const next = toggleSaved(t.id, on);
    if (next.includes(t.id) && !saved.includes(t.id)) {
      track("feed_design_saved", { template_id: t.id, count: next.length });
      setToast(next.length === 1 ? "Saved. Keep swiping, then compare them" : next.length + " saved");
    }
    setSaved(next);
  };
  const share = async (ids: string[], text: string) => {
    const url = location.origin + shortlistPath(ids);
    track("feed_shared", { count: ids.length });
    if (navigator.share) {
      try {
        await navigator.share({ text, url });
      } catch {} // closed without sending
      return;
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener");
  };

  const typed = !!(names.bride.trim() || names.groom.trim());
  const who = [names.bride.trim(), names.groom.trim()].filter(Boolean).join(" & ");
  const chips = (["all", ...CATEGORIES.map((c) => c.id)] as (CategoryId | "all")[]).filter((c) => c === "all" || (countIn(DESIGNS, c) > 0 && (c !== "new-year" || season)));

  return (
    <main className="feed">
      <header className="feed-top">
        <Link href="/templates" className="feed-ic" aria-label="Close">
          ✕
        </Link>
        {mode.kind === "pick" ? (
          <b className="feed-title">{list.length === 1 ? "Someone picked this one" : "Which one do you like?"}</b>
        ) : (
          <div className="feed-chips" role="tablist" aria-label="Function">
            {chips.map((c) => (
              <button key={c} role="tab" aria-selected={fn === c} className={fn === c ? "on" : ""} onClick={() => setFn(c)}>
                {c === "all" ? "All" : CATEGORIES.find((x) => x.id === c)!.label}
              </button>
            ))}
          </div>
        )}
        <button className="feed-ic feed-saved" onClick={() => setSheet("saved")} aria-label={"Saved designs: " + saved.length}>
          ♥{saved.length ? <i>{saved.length}</i> : null}
        </button>
      </header>

      <div className="feed-scroll" ref={scroller} onScroll={onScroll}>
        {ready
          ? list.map((t, i) => (
              <Slide
                key={t.id}
                t={t}
                on={i === at}
                near={Math.abs(i - at) <= 2}
                beside={Math.abs(i - at) <= 1}
                paused={!!sheet}
                names={names}
                edited={edited}
                paletteId={t.palettes[(pal[t.id] ?? 0) % t.palettes.length].id}
                saved={saved.includes(t.id)}
                onSave={(on) => save(t, on)}
              >
                <div className="feed-side">
                  <button className={"feed-act" + (saved.includes(t.id) ? " on" : "")} onClick={() => save(t)} aria-pressed={saved.includes(t.id)}>
                    <span>{saved.includes(t.id) ? "♥" : "♡"}</span>
                    {saved.includes(t.id) ? "Saved" : "Save"}
                  </button>
                  <button className="feed-act" onClick={() => setPal((x) => ({ ...x, [t.id]: (x[t.id] ?? 0) + 1 }))}>
                    <span className="feed-dots" aria-hidden>
                      {t.palettes.slice(0, 4).map((p, n) => (
                        <i key={p.id} className={n === (pal[t.id] ?? 0) % t.palettes.length ? "on" : ""} style={{ background: p.bg, borderColor: p.accent }} />
                      ))}
                    </span>
                    Colour
                  </button>
                  <button className="feed-act" onClick={() => share([t.id], "How about this one for our invite?")}>
                    <span>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z" />
                      </svg>
                    </span>
                    Send
                  </button>
                </div>
                <div className="feed-foot">
                  <b>{t.name}</b>
                  <span>{templateKind(t)}</span>
                  <div className="feed-go">
                    {mode.kind === "pick" ? (
                      <button className="feed-name" onClick={() => share([t.id], "This one ♥ " + t.name)}>
                        ♥ Choose this one
                      </button>
                    ) : (
                      <button className="feed-name" onClick={() => setSheet("names")}>
                        {typed ? who : "Add your names"}
                      </button>
                    )}
                    <Link href={"/create?template=" + t.id + "&palette=" + t.palettes[(pal[t.id] ?? 0) % t.palettes.length].id} className="cta-btn" onClick={() => track("feed_design_chosen", { template_id: t.id, position: i + 1 })}>
                      Use this
                    </Link>
                  </div>
                </div>
              </Slide>
            ))
          : null}
        {ready ? (
          <section className="feed-slide feed-end">
            <div>
              <h2>{mode.kind === "pick" ? "Found the one?" : "That's all of them."}</h2>
              <p>{saved.length ? "You saved " + saved.length + ". Compare them side by side, or ask someone who will be honest." : "Tap ♡ on the ones you like, and they wait for you here."}</p>
              {saved.length ? (
                <button className="cta-btn block" onClick={() => setSheet("saved")}>
                  See my {saved.length} saved
                </button>
              ) : null}
              <button className="ghost-btn block" onClick={() => (mode.kind === "pick" ? (history.replaceState(null, "", "/watch"), setMode({ kind: "all" })) : go(0))}>
                {mode.kind === "pick" ? "See all designs" : "Watch again from the top"}
              </button>
            </div>
          </section>
        ) : null}
      </div>

      {hint ? (
        <div className="feed-hint" aria-hidden>
          <span className="feed-hand">👆</span>
          <b>Swipe up for the next design</b>
          <small>Tap: next part · Double tap: save</small>
        </div>
      ) : null}
      {toast ? <div className="feed-toast" role="status">{toast}</div> : null}

      {sheet ? (
        <div className="feed-veil" onClick={(e) => e.target === e.currentTarget && setSheet(null)}>
          <div className="feed-sheet" role="dialog" aria-modal="true" aria-label={sheet === "names" ? "Your names" : "Saved designs"}>
            <button className="feed-x" onClick={() => setSheet(null)} aria-label="Close">
              ✕
            </button>
            {sheet === "names" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSheet(null);
                }}
              >
                <h2>Your names, in every design</h2>
                <p>They stay on your phone.</p>
                <NamesForm names={names} set={set} id="feed" />
                <button className="cta-btn block">Watch it with our names</button>
              </form>
            ) : saved.length ? (
              <>
                <h2>Your {saved.length === 1 ? "favourite" : saved.length + " favourites"}</h2>
                <div className="feed-grid">
                  {saved.map((id) => {
                    const t = TEMPLATES.find((x) => x.id === id);
                    return t ? (
                      <div key={id} className="feed-card">
                        <Link href={"/templates/" + id} style={{ background: "linear-gradient(160deg," + t.palettes[0].bg + "," + t.palettes[0].bg2 + ")" }}>
                          <img src={"/posters/" + id + ".webp"} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                        </Link>
                        <button onClick={() => save(t, false)} aria-label={"Remove " + t.name}>
                          ✕
                        </button>
                        <b>{t.name}</b>
                      </div>
                    ) : null;
                  })}
                </div>
                <button className="cta-btn block" onClick={() => share(saved.slice(0, 12), saved.length === 1 ? "How about this one for our invite?" : "Which one for our invite? I like these " + Math.min(12, saved.length) + ":")}>
                  Ask my partner which one
                </button>
                <p className="feed-note">Sends a link to these designs only. Your names are not in it.</p>
              </>
            ) : (
              <>
                <h2>Nothing saved yet</h2>
                <p>Tap ♡ or double tap a design you like. They wait for you here, so you can compare them or send them to your partner.</p>
                <button className="cta-btn block" onClick={() => setSheet(null)}>
                  Keep watching
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}

/** One design. Taps: right side = the next part, left third = back, double tap = save (with a burst of hearts). */
function Slide({ t, on, near, beside, paused, names, edited, paletteId, saved, onSave, children }: { t: TemplateDef; on: boolean; near: boolean; beside: boolean; paused: boolean; names: StartNames; edited: number; paletteId: string; saved: boolean; onSave: (on: boolean) => void; children: React.ReactNode }) {
  const p = t.palettes[0];
  const skip = useRef<(d: 1 | -1) => void>(() => {});
  const last = useRef<{ at: number; id: ReturnType<typeof setTimeout> | null }>({ at: 0, id: null });
  const [heart, setHeart] = useState<{ x: number; y: number; id: number } | null>(null);
  const tap = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    if (now - last.current.at < 300) {
      if (last.current.id) clearTimeout(last.current.id);
      last.current = { at: 0, id: null };
      setHeart({ x, y, id: now });
      if (!saved) onSave(true);
      return;
    }
    last.current = { at: now, id: setTimeout(() => skip.current(x < r.width * 0.3 ? -1 : 1), 300) }; // wait: it may be a double tap
  };
  const drawn = useArt(near ? t : null); // the next slides' drawings come while this one is watched
  return (
    <section className="feed-slide" aria-label={t.name}>
      <div className="feed-art" style={{ background: "linear-gradient(180deg, " + p.bg2 + ", " + p.bg + ")" }}>
        {near ? <img src={"/posters/" + t.id + ".webp"} alt="" draggable={false} onError={(e) => (e.currentTarget.style.visibility = "hidden")} /> : null}
        {/* The slides above and below are drawn too, standing still: swiping to one shows the design itself, not a poster
            that changes under the thumb, and the one leaving keeps its picture until it is off the screen. */}
        {beside && drawn ? <Playing t={t} names={names} edited={edited} paletteId={paletteId} paused={paused || !on} skip={skip} /> : null}
        <div className="feed-tap" onClick={tap} />
        {heart ? (
          <span key={heart.id} className="feed-heart" style={{ left: heart.x, top: heart.y }} aria-hidden>
            ♥
          </span>
        ) : null}
        <div className="feed-shade" aria-hidden />
      </div>
      {children}
    </section>
  );
}

/** The design itself, on a canvas of the screen's own shape like a guest's invite. Starts at the names (the poster shows
    the same scene, so nothing jumps), holds there while names are typed, then plays round and round. */
function Playing({ t, names, edited, paletteId, paused, skip }: { t: TemplateDef; names: StartNames; edited: number; paletteId: string; paused: boolean; skip: React.MutableRefObject<(d: 1 | -1) => void> }) {
  const { project, tl } = useDemoTimeline(t, "vertical", paletteId, names);
  const box = useRef<HTMLDivElement | null>(null);
  const [H, setH] = useState(1920);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setH(Math.max(1920, Math.min(2400, Math.round((1080 * el.clientHeight) / Math.max(1, el.clientWidth)))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const namesAt = useMemo(() => {
    const i = Math.max(0, sceneForField("brideName", tl.scenes));
    const hold = tl.slots[i].start + tl.scenes[i].duration * 0.6; // the poster shows the same moment
    return { from: hold, hold };
  }, [tl]);
  const clock = useRef(namesAt.from);
  const [T, setT] = useState(namesAt.from);
  const steady = useSteady(t, project.data);
  useEffect(() => {
    if (!edited) return;
    clock.current = namesAt.hold; // names being typed: show them
    setT(namesAt.hold);
  }, [edited, namesAt]);
  useEffect(() => {
    skip.current = (d) => {
      const i = tl.slots.findIndex((s, n) => clock.current >= s.start && (n === tl.slots.length - 1 || clock.current < tl.slots[n + 1].start));
      const n = (i + d + tl.slots.length) % tl.slots.length;
      clock.current = tl.slots[n].start + 60;
      setT(clock.current);
    };
  }, [tl, skip]);
  useEffect(() => {
    if (paused || !steady) return;
    let raf = 0, before = performance.now();
    const loop = (now: number) => {
      clock.current = (clock.current + Math.max(0, Math.min(100, now - before))) % tl.total;
      before = now;
      setT(clock.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tl.total, paused, steady]);
  const scene = tl.slots.reduce((a, s, i) => (T >= s.start ? i : a), 0);
  return (
    <div ref={box} className={"feed-live" + (steady ? " in" : "")}>
      <Stage W={1080} H={H}>
        <Frame project={project} template={tl.template} theme={tl.theme} scenes={tl.scenes} slots={tl.slots} total={tl.total} T={T} height={H} />
      </Stage>
      <div className="feed-bars" aria-hidden>
        {tl.slots.map((s, i) => (
          <i key={i} className={i < scene ? "done" : ""}>
            {i === scene ? <u style={{ width: Math.min(100, ((T - s.start) / Math.max(1, (tl.slots[i + 1]?.start ?? tl.total) - s.start)) * 100) + "%" }} /> : null}
          </i>
        ))}
      </div>
    </div>
  );
}
