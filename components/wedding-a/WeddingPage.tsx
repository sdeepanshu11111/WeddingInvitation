"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Asset, Project } from "@/lib/types";
import { pageModel, type PageEvent } from "@/lib/weddingPage";
import { googleCalendarUrl, mapsUrl } from "@/lib/inviteDetails";
import { quickMessage, replyByText, rsvpSetup, waLink } from "@/lib/rsvp";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { artFor, type Box, type PageArt, type Pic } from "./art";
import "./wedding-page.css";

/* The wedding page: what guests scroll through under the invite, and come back to until the wedding. A plain block in the
   document: whoever shows it brings the scrolling. Every section stands only on what the couple filled in
   (lib/weddingPage.ts). The look (pictures, colours) comes from art.ts, so the sections serve any design.
   Nothing here depends on the window: sizes follow the block itself (container queries), so it can also stand in a
   phone frame in the studio. Without JavaScript, or with reduced motion, everything is simply there. */

type Props = {
  project: Project;
  title: string;
  /** The link's name (/e/<name>): the iPhone calendar file and the calendar entry point to it. */
  name?: string;
  /** Opens the RSVP form of the guest page. Without it, the button writes on WhatsApp. */
  onRsvp?: () => void;
  onReplay?: () => void;
  /** Shown in the studio: nothing is counted. */
  preview?: boolean;
};

/* ---- dates: India's calendar, whatever the phone is set to ---- */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const parts = (date: string) => { const [y, m, d] = date.split("-").map(Number); return { y, m, d, wd: DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] }; };
const clock = (t?: string) => { if (!t) return ""; const h = +t.slice(0, 2); return ((h + 11) % 12) + 1 + ":" + t.slice(3) + " " + (h < 12 ? "AM" : "PM"); };
const dayMonth = (date: string) => { const p = parts(date); return p.d + " " + MONTHS[p.m - 1]; };
const longDate = (date: string) => { const p = parts(date); return p.wd + ", " + p.d + " " + MONTHS[p.m - 1] + " " + p.y; };
const daysLeft = (date: string, now: number) => Math.round((Date.parse(date + "T00:00:00Z") - Date.parse(new Date(now + 330 * 60000).toISOString().slice(0, 10) + "T00:00:00Z")) / 86400000);
const soon = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : "");

/* ---- small parts ---- */
const Icon = ({ d }: { d: string }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CAL = "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4";
const PIN = "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z";
const DOWN = "M12 5v14M6 13l6 6 6-6";
const PHONE = "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z";

const at = (b: Box): React.CSSProperties => ({ left: b.left + "%", top: b.top + "%", width: b.width + "%", height: b.height + "%" });
/** A picture that is only ornament. */
const Art = ({ pic, className, eager }: { pic: Pic; className?: string; eager?: boolean }) => <img src={pic.src} width={pic.w} height={pic.h} alt="" aria-hidden className={className} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />;
/** The same scene drawn for a phone and for a wide page: the one that is not shown is never downloaded. */
const Scene = ({ phone, wide }: { phone: Pic; wide: Pic }) => (
  <>
    <Art pic={phone} className="mahal-scene mahal-if-narrow" />
    <Art pic={wide} className="mahal-scene mahal-if-wide" />
  </>
);

function Heading({ art, children }: { art: PageArt; children: React.ReactNode }) {
  return (
    <div className="mahal-head" data-rise>
      <h2>{children}</h2>
      <Art pic={art.rule} className="mahal-rule" />
    </div>
  );
}

const size = (s: string) => Array.from(s).length;
/** What the names' size follows: --len the longest name (kept on one line), --fit the longest line once a long name may
    break between its words. */
const nameVar = (...names: string[]) => {
  const len = Math.max(5, ...names.map(size));
  return { "--len": len, "--fit": len <= 11 ? len : Math.max(11, ...names.flatMap((n) => n.split(/\s+/)).map(size)) } as React.CSSProperties;
};
/** How many functions stand side by side on a wide page, so that no row is left with one. */
const across = (n: number) => (n <= 4 ? n : n % 4 === 0 || n === 7 ? 4 : 3);

export function WeddingPage({ project, title, name, onRsvp, onReplay, preview = false }: Props) {
  const m = useMemo(() => pageModel(project), [project]);
  const art = useMemo(() => artFor(project.templateId, project.paletteId), [project.templateId, project.paletteId]);
  const rsvp = useMemo(() => rsvpSetup(project), [project]);
  const closing = typeof project.data.closingLine === "string" ? project.data.closingLine.trim() : "";

  // Known only in the browser (the page's HTML is cached): today, the phone, the link's own address.
  const [now, setNow] = useState<number | null>(null);
  const [ios, setIos] = useState(false);
  const [link, setLink] = useState("");
  useEffect(() => {
    setNow(Date.now());
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));
    setLink(window.location.origin + "/e/" + (name ?? ""));
  }, [name]);

  const said = useCallback((action: "calendar" | "directions" | "rsvp" | "call") => { if (!preview) track("guest_action_clicked", { action }); }, [preview]);
  const calendar = (e: PageEvent) => (ios && name ? "/e/" + name + "/calendar.ics" : googleCalendarUrl(e, title, link));

  const main = m.events.find((e) => e.date === m.date && e.time === m.time) ?? m.events[0];
  const place = main ? [main.venue, main.address].filter(Boolean).join(", ") : "";
  const next = now === null ? undefined : m.events.find((e) => daysLeft(e.date, now) >= 0);
  const left = m.date && now !== null ? daysLeft(m.date, now) : null;
  const countdown = left === null || left < 0 ? "" : left === 0 ? "Today" : left === 1 ? "Tomorrow" : left + " days to go";
  const byText = now === null ? "" : replyByText(rsvp?.by, new Date(now));

  const [cover, ...rest] = m.photos;
  const photos = m.photos.length > 1 ? rest : [];
  const places = useMemo(() => m.events.filter((e, i, all) => (e.venue || e.address) && all.findIndex((x) => x.venue === e.venue) === i), [m.events]);
  const two = !!m.bride && !!m.groom;
  const families = !!(m.brideParents || m.groomParents);

  const jumps = [
    m.events.length ? ["functions", m.events.length > 1 ? "Functions" : "The day"] : null,
    places.length ? ["map", "Map"] : null,
    m.dress ? ["dress", "Dress"] : null,
    m.story || cover ? ["story", m.story ? "Story" : "Photo"] : null,
    photos.length ? ["photos", "Photos"] : null,
    m.notes.length ? ["know", "Good to know"] : null,
    rsvp ? ["rsvp", "RSVP"] : null,
  ].filter((x): x is string[] => !!x);

  /* The page's own ids, so two pages on one screen (a preview) never answer to the same link. */
  const root = useRef<HTMLDivElement>(null);
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    root.current?.querySelector('[data-sec="' + id + '"]')?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const [here, setHere] = useState("");
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // The page scrolls in whatever holds it (the guest page is not the window).
    let root0: HTMLElement | null = el.parentElement;
    while (root0 && root0 !== document.body && !/auto|scroll/.test(getComputedStyle(root0).overflowY)) root0 = root0.parentElement;
    const box = root0 && root0 !== document.body ? root0 : null;
    // Where the guest is, for the row of links.
    const secs = Array.from(el.querySelectorAll<HTMLElement>("[data-sec]"));
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((list) => { list.forEach((x) => seen.set(x.target, x.isIntersecting)); setHere(secs.filter((s) => seen.get(s)).pop()?.dataset.sec ?? ""); }, { root: box, rootMargin: "-30% 0px -60% 0px" });
    secs.forEach((s) => io.observe(s));
    // Things settle into place as they arrive: only what is still below is moved, so nothing on screen ever
    // blinks, and what a jump passes over (the wide margin above) is simply there.
    let rise: IntersectionObserver | undefined;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-rise]"));
      rise = new IntersectionObserver((list) => list.forEach((x) => { const t = x.target as HTMLElement; if (x.isIntersecting) { t.classList.remove("mahal-wait"); rise!.unobserve(t); } else if (!t.dataset.seen && x.boundingClientRect.top > (x.rootBounds?.bottom ?? innerHeight)) t.classList.add("mahal-wait"); t.dataset.seen = "1"; }), { root: box, rootMargin: "100000px 0px -6% 0px" });
      items.forEach((i) => rise!.observe(i));
    }
    return () => { io.disconnect(); rise?.disconnect(); el.querySelectorAll(".mahal-wait").forEach((x) => x.classList.remove("mahal-wait")); };
  }, [project]);
  // The row of links keeps the current one in view.
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = bar.current, a = b?.querySelector<HTMLElement>('[aria-current="true"]');
    if (b) b.scrollTo({ left: a ? a.offsetLeft - (b.clientWidth - a.clientWidth) / 2 : 0, behavior: "smooth" });
  }, [here]);

  const c = art.colours;
  const vars = { "--mahal-paper": c.paper, "--mahal-ink": c.ink, "--mahal-soft": c.soft, "--mahal-accent": c.accent, "--mahal-on": c.onAccent, "--mahal-gold": c.gold, "--mahal-line": c.line, "--mahal-card": c.card, "--mahal-sky": c.skyInk, "--mahal-sky2": c.skySoft, "--mahal-sky3": c.skyGold, "--mahal-shade": c.skyShade, "--mahal-night": c.night, "--mahal-tile": "url(" + art.paper.src + ")", "--mahal-frame": "url(" + art.frame.src + ") " + art.frame.slice, "--mahal-skirt": "url(" + art.skirt.src + ")", "--mahal-hem": "url(" + art.hem.src + ")", "--mahal-thread": "url(" + art.thread.src + ")", "--mahal-thread-wide": "url(" + art.threadWide.src + ")" } as React.CSSProperties;

  const heroText = (
    <>
      <p className="mahal-kick">{two ? "The wedding of" : "You are invited"}</p>
      <h1 className="mahal-names" style={nameVar(m.bride, m.groom)}>
        {two ? <><span>{m.bride}</span> <i>&amp;</i> <span>{m.groom}</span></> : <span>{m.bride || m.groom || title}</span>}
      </h1>
      {m.date ? <p className="mahal-date">{longDate(m.date)}</p> : null}
      {place ? <p className="mahal-place">{place}</p> : null}
      <p className="mahal-left">{countdown || "\u00a0"}</p>
    </>
  );
  const plate = jumps.length ? (
    <a href="#" onClick={go(jumps[0][0])}>
      <span>{["functions", "map", "rsvp", "photos", "story"].flatMap((k) => jumps.filter(([id]) => id === k)).slice(0, 3).map(([, l]) => l).join(" · ") || "More below"}</span>
      <Icon d={DOWN} />
    </a>
  ) : null;

  return (
    <div className="mahal" ref={root} style={vars}>
      {/* ---- the opening ---- */}
      <header className="mahal-top">
        <Scene phone={art.top.phone} wide={art.top.wide} />
        <div className="mahal-sky mahal-if-narrow" style={at(art.top.phone.sky)}>{heroText}</div>
        <div className="mahal-sky mahal-if-wide" style={at(art.top.wide.sky)}>{heroText}</div>
        {plate ? <><div className="mahal-plate mahal-if-narrow" style={at(art.top.phone.plate)}>{plate}</div><div className="mahal-plate mahal-if-wide" style={at(art.top.wide.plate)}>{plate}</div></> : null}
      </header>

      <main className="mahal-room">
        {jumps.length > 1 ? (
          <nav className="mahal-nav" aria-label="On this page">
            <div ref={bar}>
              {jumps.map(([id, label]) => (
                <a key={id} href="#" onClick={go(id)} aria-current={here === id ? "true" : undefined} className={id === "rsvp" ? "mahal-nav-rsvp" : undefined}>{label}</a>
              ))}
            </div>
          </nav>
        ) : null}

        {/* ---- the two families ---- */}
        {m.welcome || families ? (
          <section className="mahal-sec mahal-welcome">
            <Art pic={art.corner} className="mahal-corner" />
            <Art pic={art.corner} className="mahal-corner mahal-corner-r" />
            {m.welcome ? <p className="mahal-words" data-rise>{m.welcome}</p> : null}
            {families ? (
              <div className="mahal-fams" data-rise>
                {m.bride ? <div><b style={nameVar(m.bride)}>{m.bride}</b>{m.brideParents ? <span>{m.brideParents}</span> : null}</div> : null}
                {two ? <i>&amp;</i> : null}
                {m.groom ? <div><b style={nameVar(m.groom)}>{m.groom}</b>{m.groomParents ? <span>{m.groomParents}</span> : null}</div> : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {/* ---- the functions ---- */}
        {m.events.length ? (
          <section className="mahal-sec" data-sec="functions">
            <Heading art={art}>{m.events.length > 1 ? "The functions" : "The day"}</Heading>
            <ol className={"mahal-line" + (m.events.length === 1 ? " mahal-one" : "")} style={{ "--n": across(m.events.length) } as React.CSSProperties}>
              {m.events.map((e, i) => {
                const when = now === null ? "" : soon(daysLeft(e.date, now));
                return (
                  <li key={i} data-rise className={(i + 1) % across(m.events.length) === 0 ? "mahal-turn" : undefined}>
                    <Art pic={art.icon(e.name)} className="mahal-icon" />
                    <div className="mahal-ev">
                      <h3>{e.name}</h3>
                      <p className="mahal-when">
                        <b>{parts(e.date).wd}, {dayMonth(e.date)}</b>
                        {e.time ? <span>{clock(e.time)}</span> : null}
                        {when ? <em>{when}</em> : null}
                      </p>
                      {e.venue || e.address ? <p className="mahal-where">{e.venue}{e.venue && e.address ? <br /> : null}{e.address}</p> : null}
                      {e.dress ? <p className="mahal-wear">Wear: {e.dress}</p> : null}
                    </div>
                    <div className="mahal-acts">
                      <a className="mahal-btn" href={calendar(e)} target="_blank" rel="noopener" onClick={() => said("calendar")} aria-label={"Add " + e.name + " to calendar"}><Icon d={CAL} />Add to calendar</a>
                      {e.venue || e.address ? <a className="mahal-btn" href={mapsUrl(e)} target="_blank" rel="noopener" onClick={() => said("directions")} aria-label={"Directions to " + (e.venue ?? e.name)}><Icon d={PIN} />Directions</a> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {/* ---- the map ---- */}
        {places.length ? (
          <section className="mahal-sec" data-sec="map">
            <Heading art={art}>Finding us</Heading>
            <MapCard art={art} places={places} said={said} />
          </section>
        ) : null}

        {/* ---- what to wear ---- */}
        {m.dress ? (
          <section className="mahal-sec" data-sec="dress">
            <Heading art={art}>What to wear</Heading>
            <Wardrobe art={art} colours={m.dress.colours} />
            {m.dress.text ? <p className="mahal-text" data-rise>{m.dress.text}</p> : null}
          </section>
        ) : null}

        {/* ---- their story, their photo in the window ---- */}
        {m.story || cover ? (
          <section className={"mahal-sec mahal-story" + (cover && m.story ? " mahal-both" : "")} data-sec="story">
            {cover ? (
              <div className="mahal-window" style={{ aspectRatio: art.window.w + " / " + art.window.h }} data-rise>
                <img className="mahal-face" style={at(art.window.opening)} src={cover.src} alt={two ? m.bride + " and " + m.groom : ""} loading="lazy" decoding="async" />
                <Art pic={art.window} />
              </div>
            ) : null}
            {m.story ? (
              <div>
                <Heading art={art}>Our story</Heading>
                <p className="mahal-text mahal-tale" data-rise>{m.story}</p>
              </div>
            ) : null}
          </section>
        ) : null}

        {photos.length ? (
          <section className="mahal-sec mahal-wide" data-sec="photos">
            <Heading art={art}>Photos</Heading>
            <Album photos={photos} />
          </section>
        ) : null}

        {m.notes.length ? (
          <section className="mahal-sec" data-sec="know">
            <Heading art={art}>Good to know</Heading>
            <dl className="mahal-notes" style={{ "--n": Math.min(3, m.notes.length) } as React.CSSProperties}>
              {m.notes.map((n, i) => <div key={i} data-rise><dt>{n.title}</dt><dd>{n.text}</dd></div>)}
            </dl>
          </section>
        ) : null}

        {/* ---- the answer ---- */}
        {rsvp ? (
          <section className="mahal-sec" data-sec="rsvp">
            <div className="mahal-frame mahal-rsvp" data-rise>
              <Art pic={art.letter} className="mahal-letter" />
              <h2>Will you join us?</h2>
              {byText ? <p className="mahal-by">{byText}</p> : null}
              {rsvp.mode === "form" && onRsvp ? (
                <button className="mahal-cta" onClick={onRsvp}><WhatsAppIcon size={20} />RSVP</button>
              ) : (
                rsvp.contacts.map((k) => (
                  <a key={k.phone} className="mahal-cta" href={waLink(k.phone, quickMessage(next, next && dayMonth(next.date)))} target="_blank" rel="noopener" onClick={() => said("rsvp")}>
                    <WhatsAppIcon size={20} />RSVP{k.name ? " to " + k.name : rsvp.contacts.length > 1 ? "" : " on WhatsApp"}
                  </a>
                ))
              )}
              {rsvp.call ? rsvp.contacts.map((k) => <a key={k.phone} className="mahal-btn" href={"tel:+" + k.phone} onClick={() => said("call")}><Icon d={PHONE} />Call{k.name ? " " + k.name : ""}</a>) : null}
            </div>
          </section>
        ) : null}
      </main>

      {/* ---- the palace at night ---- */}
      <footer className="mahal-end">
        <Scene phone={art.end.phone} wide={art.end.wide} />
        {(["narrow", "wide"] as const).map((k) => (
          <div key={k} className={"mahal-sky mahal-if-" + k} style={at(k === "narrow" ? art.end.phone.sky : art.end.wide.sky)}>
            <p className={"mahal-names" + (two && (m.bride + m.groom).length <= 16 ? " mahal-row" : "")} style={(m.bride + m.groom).length <= 16 && two ? ({ "--len": (m.bride + m.groom).length + 2 } as React.CSSProperties) : nameVar(m.bride, m.groom)}>{two ? <><span>{m.bride}</span> <i>&amp;</i> <span>{m.groom}</span></> : <span>{m.bride || m.groom || title}</span>}</p>
            {closing ? <p className="mahal-place">{closing}</p> : null}
            {m.date ? <p className="mahal-date">{dayMonth(m.date)} {parts(m.date).y}</p> : null}
            {onReplay ? <button className="mahal-again" onClick={onReplay}>Watch the invitation again</button> : null}
          </div>
        ))}
      </footer>
    </div>
  );
}

/** A drawn plan; Google's own map (heavy, and it sees who looks) comes only when a guest asks for it. */
function MapCard({ art, places, said }: { art: PageArt; places: PageEvent[]; said: (a: "directions") => void }) {
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const p = places[Math.min(i, places.length - 1)];
  const q = [p.venue, p.address].filter(Boolean).join(", ");
  return (
    <div className="mahal-frame mahal-map" data-rise>
      <div className="mahal-plan">
        {live ? <iframe key={q} title={"Map of " + q} src={"https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed"} referrerPolicy="no-referrer-when-downgrade" /> : <button onClick={() => setLive(true)} aria-label={"Show the map of " + q}><Art pic={art.map} /><span className="mahal-btn">Show the map</span></button>}
      </div>
      <div className="mahal-spot">
        {places.length > 1 ? <div className="mahal-chips">{places.map((x, k) => <button key={k} aria-pressed={k === i} onClick={() => setI(k)}>{x.name}</button>)}</div> : null}
        <h3>{p.venue ?? p.address}</h3>
        {p.venue && p.address ? <p>{p.address}</p> : null}
        <a className="mahal-cta" href={mapsUrl(p)} target="_blank" rel="noopener" onClick={() => said("directions")}><Icon d={PIN} />Get directions</a>
      </div>
    </div>
  );
}

/** The couple's colours as clothes on a brass rail: white cloth, tinted, its gold thread on top. Without colours it stays ivory. */
function Wardrobe({ art, colours }: { art: PageArt; colours: string[] }) {
  const n = colours.length ? Math.max(colours.length, 1) : 3;
  const list = art.garments.slice(0, n);
  const w = list.reduce((s, g) => s + g.w, 0);
  return (
    <div className="mahal-rail" data-rise style={{ "--w": w } as React.CSSProperties} role={colours.length ? "img" : undefined} aria-label={colours.length ? "The colours of the day, shown as clothes" : undefined}>
      <Art pic={art.rail} className="mahal-rod" />
      {list.map((g, i) => (
        <span key={i} style={{ flexGrow: g.w, aspectRatio: g.w + " / " + g.h, "--c": colours[i] ?? "#F6E9D4", "--m": "url(" + g.cloth + ")" } as React.CSSProperties}>
          <i />
          <img src={g.cloth} alt="" loading="lazy" decoding="async" className="mahal-cloth" />
          <img src={g.gold} alt="" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
}

function Album({ photos }: { photos: Asset[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; if (open !== null && d && !d.open) d.showModal(); }, [open]);
  const step = (k: number) => setOpen((i) => (i === null ? i : (i + k + photos.length) % photos.length));
  return (
    <>
      <div className={"mahal-album" + (photos.length < 4 ? " mahal-few" : "")} data-rise>
        {photos.map((p, i) => <button key={i} onClick={() => setOpen(i)} aria-label={"Photo " + (i + 1) + " of " + photos.length + ", open"}><img src={p.src} alt="" loading="lazy" decoding="async" /></button>)}
      </div>
      <dialog ref={box} className="mahal-box" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }} onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {open !== null ? <img src={photos[open].src} alt={"Photo " + (open + 1)} onClick={() => box.current?.close()} /> : null}
        <button className="mahal-x" onClick={() => box.current?.close()} aria-label="Close"><Icon d="M6 6l12 12M18 6L6 18" /></button>
        {photos.length > 1 ? <><button className="mahal-prev" onClick={() => step(-1)} aria-label="Previous photo"><Icon d="M15 5l-7 7 7 7" /></button><button className="mahal-next" onClick={() => step(1)} aria-label="Next photo"><Icon d="M9 5l7 7-7 7" /></button></> : null}
      </dialog>
    </>
  );
}
