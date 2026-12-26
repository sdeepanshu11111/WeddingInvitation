"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Asset, Project } from "@/lib/types";
import { googleCalendarUrl, mapsUrl } from "@/lib/inviteDetails";
import { quickMessage, replyByText, rsvpSetup, waLink } from "@/lib/rsvp";
import { pageModel, type PageEvent } from "@/lib/weddingPage";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import type { PageArt, PagePalette, Pic } from "./art";
import { SANDHYA_PAGE } from "./sandhya";
import s from "./page.module.css";

/* The wedding page guests scroll through under the invite, look "the court album" (2026-12-25). A plain block in normal
   flow: it works in any scrolling area. Sections appear only with data (lib/weddingPage.ts); the pictures, colours and
   fonts come from one PageArt object, so another design needs only its own. Everything can be read without script. */

const ART: Record<string, PageArt> = { "sandhya-mahal": SANDHYA_PAGE };
export const pageArt = (templateId: string): PageArt => ART[templateId] ?? SANDHYA_PAGE;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const parts = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return { y, m, day, week: DAYS[new Date(Date.UTC(y, m - 1, day)).getUTCDay()], month: MONTHS[m - 1] };
};
const clock = (t: string) => {
  const h = +t.slice(0, 2);
  return ((h + 11) % 12) + 1 + ":" + t.slice(3) + " " + (h < 12 ? "am" : "pm");
};
/** Whole days from today in India to the date. */
const daysLeft = (d: string) => {
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  return Math.round((Date.parse(d) - Date.parse(today)) / 86400000);
};
const placeOf = (e: PageEvent) => [e.venue, e.address].filter(Boolean).join(", ");
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ---- small parts ---- */

const Icon = ({ d, size = 19 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CAL = "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4";
const PIN = "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const DRESS = "M12 7.5V6.6c1.500-.4 2-1.300 2-2.100a2 2 0 0 0-4 0M12 7.500L2.800 14.600c-.9.7-.4 2.200.8 2.200h16.800c1.200 0 1.700-1.500.8-2.200z";
const DOWN = "M6 9l6 6 6-6";
const CLOSE = "M6 6l12 12M18 6L6 18";

/** A painted picture. `lazy` ones load when the reader gets near. A wide file with sizes of its own is a different drawing;
    without them it is the same one, larger, and only sharp screens fetch it. */
function Painting({ pic, className, alt = "", eager }: { pic: Pic; className?: string; alt?: string; eager?: boolean }) {
  return (
    <picture>
      {pic.wide ? <source media={pic.ww ? "(min-width: 861px)" : "(min-width: 861px) and (min-resolution: 1.3dppx)"} srcSet={pic.wide} width={pic.ww} height={pic.wh} /> : null}
      <img src={pic.src} width={pic.w} height={pic.h} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
    </picture>
  );
}
const Posy = ({ i, className }: { i: number; className?: string }) => <i aria-hidden className={cx(s.posy, className)} style={{ backgroundPositionX: (i % 4) * (100 / 3) + "%" }} />;

/** Comes up softly the first time it is reached. What is already on screen, no script and reduced motion: nothing is hidden. */
function Reveal({ children, className, as: Tag = "div", id }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "li"; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add(s.wait);
    // The scrolling box the page sits in (null = the window), with everything above it counted as reached: a fast
    // flick can jump right past a part, and it must not stay hidden.
    let box = el.parentElement;
    while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const io = new IntersectionObserver(
      (all) => {
        if (!all.some((e) => e.isIntersecting)) return;
        el.classList.remove(s.wait);
        io.disconnect();
      },
      { root: box && box !== document.body && box !== document.documentElement ? box : null, rootMargin: "100000px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove(s.wait);
    };
  }, []);
  return React.createElement(Tag, { ref, className, id }, children);
}

function Head({ children, i = 2 }: { children: React.ReactNode; i?: number }) {
  return (
    <Reveal className={s.head}>
      <Posy i={i} />
      <h2>{children}</h2>
    </Reveal>
  );
}

export type WeddingPageProps = {
  project: Project;
  title: string;
  /** The link's name; without it (studio, sample) there is no calendar file and nothing is counted. */
  name?: string;
  /** Opens the couple's RSVP form. */
  onRsvp?: () => void;
  onReplay?: () => void;
  /** In the studio: nothing is tracked. */
  preview?: boolean;
};

export function WeddingPage({ project, title, name, onRsvp, onReplay, preview }: WeddingPageProps) {
  const m = useMemo(() => pageModel(project), [project]);
  const setup = useMemo(() => rsvpSetup(project), [project]);
  const art = pageArt(project.templateId);
  const pal: PagePalette = art.palettes[project.paletteId] ?? Object.values(art.palettes)[0];
  const uid = React.useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);

  // Known only in the browser: today, the reply-by line, the kind of phone, this page's address.
  const [left, setLeft] = useState<number | null>(null);
  const [byText, setByText] = useState("");
  const [ios, setIos] = useState(false);
  const [link, setLink] = useState("");
  useEffect(() => {
    if (m.date) setLeft(daysLeft(m.date));
    setByText(replyByText(setup?.by));
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));
    setLink(window.location.origin + (name ? "/e/" + name : ""));
  }, [m.date, setup, name]);
  const count = left == null ? "" : left > 1 ? left + " days to go" : left === 1 ? "Tomorrow" : left === 0 ? "Today" : "";

  const told = useCallback((action: "calendar" | "directions" | "rsvp" | "call") => { if (!preview) track("guest_action_clicked", { action }); }, [preview]);
  const calendar = (e: PageEvent) => (ios && name ? "/e/" + name + "/calendar.ics" : googleCalendarUrl(e, title, link));

  const days = useMemo(() => {
    const out: { date: string; events: PageEvent[] }[] = [];
    for (const e of m.events) (out[out.length - 1]?.date === e.date ? out[out.length - 1] : (out.push({ date: e.date, events: [] }), out[out.length - 1])).events.push(e);
    return out;
  }, [m.events]);
  const venues = useMemo(() => {
    const out: { place: string; event: PageEvent; names: string[] }[] = [];
    for (const e of m.events) {
      const place = placeOf(e);
      if (!place) continue;
      const known = out.find((v) => v.place === place);
      known ? known.names.push(e.name) : out.push({ place, event: e, names: [e.name] });
    }
    return out;
  }, [m.events]);

  const portrait = m.photos[0], album = m.photos.slice(1);
  const main = m.events.find((e) => e.date === m.date) ?? m.events[0];
  const day = m.date ? parts(m.date) : null;
  const names = [m.bride, m.groom].filter(Boolean);
  const long = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => w.length)); // a long name breaks at its spaces
  const lastLines = names.join(" & ").length > 17 && names.length > 1 ? [names[0] + " &", names[1]] : [names.join(" & ")];
  const families = [
    { name: m.bride, of: m.brideParents },
    { name: m.groom, of: m.groomParents },
  ].filter((f) => f.name && f.of);
  const closing = typeof project.data.closingLine === "string" ? project.data.closingLine.trim() : "";

  const links = [
    m.events.length ? { id: "functions", label: "Functions" } : null,
    venues.length ? { id: "map", label: "Map" } : null,
    album.length ? { id: "photos", label: "Photos" } : portrait ? { id: "story", label: m.story ? "Story" : "Photo" } : null,
    setup ? { id: "rsvp", label: "RSVP" } : null,
  ].filter((x): x is { id: string; label: string } => !!x);

  const [here, setHere] = useState("");
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((all) => all.forEach((e) => { const id = (e.target as HTMLElement).dataset.part!; if (e.isIntersecting) setHere(id); else setHere((h) => (h === id ? "" : h)); }), { rootMargin: "-30% 0px -60% 0px" });
    el.querySelectorAll("[data-part]").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [links.length]);
  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault(); // the address stays clean, and it works inside a scrolling area
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.current?.querySelector("[data-part='" + id + "']")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };
  const anchor = (id: string) => ({ id: uid + "-" + id, "data-part": id });

  const [open, setOpen] = useState<number | null>(null);
  const c = pal.colours;
  const vars = {
    "--paper": c.paper, "--leaf": c.leaf, "--ink": c.ink, "--soft": c.soft, "--accent": c.accent, "--btn": c.button, "--on-btn": c.onButton, "--gold": c.gold, "--ground": c.ground, "--on-ground": c.onGround, "--close-ink": c.closingInk, "--close-shade": c.closingShade,
    "--paper-img": "url(" + art.paper + ")", "--flecks": "url(" + art.flecks + ")", "--vine": "url(" + pal.border.src + ")", "--slice": pal.border.slice, "--posies": "url(" + art.posies.src + ")",
    "--display": art.fonts.display, "--body": art.fonts.body, "--words": art.fonts.words,
    "--name": Math.min(1, 7.2 / long),
    "--line": Math.max(8, ...lastLines.map((l) => l.length)),
  } as React.CSSProperties;

  const rsvpHref = (phone: string) => { const next = m.events.find((e) => daysLeftSafe(e.date, left != null)); return waLink(phone, quickMessage(next, next ? shortDay(next.date) : undefined)); };
  const more = [m.events.length ? "functions" : "", venues.length ? "map" : "", setup ? "RSVP" : ""].filter(Boolean);

  return (
    <div ref={root} className={s.page} style={vars}>
      {/* ---- first folio ---- */}
      <section className={cx(s.folio, s.open)}>
        <div className={s.openWords}>
          <h1 className={s.names}>
            {names.map((n, i) => (
              <React.Fragment key={i}>
                {i ? <span className={s.and}>&amp;</span> : null}
                <span>{n}</span>
              </React.Fragment>
            ))}
          </h1>
          {day ? (
            <p className={s.when}>
              {day.week}, {day.day} {day.month} {day.y}
            </p>
          ) : null}
          {main && placeOf(main) ? <p className={s.where}>{placeOf(main)}</p> : null}
          {day ? <p className={cx(s.count, !count && s.unset)}>{count || "\u00a0"}</p> : null}
        </div>
        <div className={s.openArt}>
          <Painting pic={pal.opening} eager />
        </div>
        {more.length ? (
          <button type="button" className={s.below} onClick={(e) => { const id = links[0]?.id; if (id) jump(id)(e); }}>
            {(more.length > 1 ? more.slice(0, -1).join(", ") + " and " + more[more.length - 1] : more[0]).replace(/^./, (x) => x.toUpperCase())} below
            <Icon d={DOWN} />
          </button>
        ) : null}
      </section>

      {links.length > 1 ? (
        <nav className={s.nav} aria-label="On this page">
          {links.map((l) => (
            <a key={l.id} href={"#" + uid + "-" + l.id} onClick={jump(l.id)} className={here === l.id ? s.on : undefined} aria-current={here === l.id ? "true" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
      ) : null}

      {/* ---- their words, and the two families ---- */}
      {m.welcome || families.length ? (
        <section className={s.welcome}>
          {m.welcome ? <Reveal className={s.quote}>{m.welcome}</Reveal> : null}
          {families.length ? (
            <Reveal className={s.families}>
              {families.map((f, i) => (
                <React.Fragment key={i}>
                  {i ? <Posy i={3} /> : null}
                  <p>
                    <b>{f.name}</b>
                    <span>{f.of}</span>
                  </p>
                </React.Fragment>
              ))}
            </Reveal>
          ) : null}
          <Painting pic={art.meadow} className={s.meadow} />
        </section>
      ) : null}

      {/* ---- functions ---- */}
      {days.length ? (
        <section className={s.functions} {...anchor("functions")}>
          <Head i={1}>{m.events.length > 1 ? "The functions" : "When and where"}</Head>
          {days.map((d) => {
            const p = parts(d.date);
            return (
              <div key={d.date} className={s.day}>
                <h3 className={s.dayName}>
                  <span>{p.week}</span>
                  <b>
                    {p.day} {p.month}
                  </b>
                </h3>
                <ol>
                  {d.events.map((e, i) => (
                    <Reveal as="li" key={i} className={s.fn}>
                      <div className={s.mini}>
                        <Painting pic={art.scene(e.name)} />
                      </div>
                      <div className={s.fnWords}>
                        <h4>{e.name}</h4>
                        <p className={s.fnWhen}>
                          {p.week.slice(0, 3)}, {p.day} {p.month.slice(0, 3)}
                          {e.time ? <b>{clock(e.time)}{e.endTime ? " to " + clock(e.endTime) : ""}</b> : null}
                        </p>
                        {placeOf(e) ? <p className={s.fnWhere}>{placeOf(e)}</p> : null}
                        {e.dress ? (
                          <p className={s.fnDress}>
                            <Icon d={DRESS} />
                            <span>{e.dress}</span>
                          </p>
                        ) : null}
                        <div className={s.acts}>
                          <a className={cx(s.btn, s.solid)} href={calendar(e)} target="_blank" rel="noopener" onClick={() => told("calendar")} aria-label={"Add " + e.name + " to calendar"}>
                            <Icon d={CAL} /> Add to calendar
                          </a>
                          {placeOf(e) ? (
                            <a className={s.btn} href={mapsUrl(e)} target="_blank" rel="noopener" onClick={() => told("directions")} aria-label={"Directions to " + e.name}>
                              <Icon d={PIN} /> Directions
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </div>
            );
          })}
        </section>
      ) : null}

      {venues.length ? <MapCard art={art} venues={venues} told={told} anchor={anchor("map")} /> : null}

      {/* ---- what to wear ---- */}
      {m.dress ? (
        <section className={s.dress}>
          <Head i={3}>What to wear</Head>
          <div className={s.dressIn}>
            {m.dress.colours.length ? (
              <Reveal className={s.cloths}>
                <Painting pic={art.rod} className={s.rod} />
                <div className={s.hung} style={{ "--n": m.dress.colours.length } as React.CSSProperties}>
                  {m.dress.colours.map((col, i) => (
                    <i key={i} className={i % 2 ? s.flip : undefined} style={{ backgroundColor: col, aspectRatio: art.cloth.w + " / " + art.cloth.h, WebkitMaskImage: "url(" + art.cloth.mask + ")", maskImage: "url(" + art.cloth.mask + ")", backgroundImage: "url(" + art.cloth.shade + ")" }} />
                  ))}
                </div>
              </Reveal>
            ) : null}
            <Reveal className={s.dressWords}>
              <Painting pic={art.attire} />
              {m.dress.text ? <p>{m.dress.text}</p> : null}
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ---- their story ---- */}
      {m.story || portrait ? (
        <section className={cx(s.story, !m.story && s.alone, !portrait && s.wordsOnly)} {...anchor("story")}>
          {portrait ? (
            <Reveal className={s.window}>
              <button type="button" onClick={() => setOpen(0)} aria-label="Enlarge the photo" style={{ left: art.windowHole.left + "%", top: art.windowHole.top + "%", width: art.windowHole.width + "%", height: art.windowHole.height + "%" }}>
                <img src={portrait.src} alt={names.join(" and ")} loading="lazy" decoding="async" />
              </button>
              <Painting pic={pal.window} className={s.frame} />
            </Reveal>
          ) : null}
          {m.story ? (
            <div className={s.storyWords}>
              <Head i={0}>Our story</Head>
              <Reveal className={s.tale}>
                {m.story.split(/\n+/).map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </Reveal>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ---- photos ---- */}
      {album.length ? (
        <section className={s.photos} {...anchor("photos")}>
          <Head i={2}>Photos</Head>
          <ul className={cx(s.album, album.length === 1 && s.one, album.length === 2 && s.two)}>
            {album.map((p, i) => (
              <li key={i}>
                <button type="button" onClick={() => setOpen(i + 1)} aria-label={"Enlarge photo " + (i + 1)}>
                  <img src={p.src} alt="" loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ---- good to know ---- */}
      {m.notes.length ? (
        <section className={s.notes}>
          <Head i={1}>Good to know</Head>
          <div className={s.noteList}>
            {m.notes.map((n, i) => (
              <Reveal key={i} className={s.note}>
                <Posy i={i} />
                <div>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* ---- the reply ---- */}
      {setup ? (
        <section className={s.rsvp} {...anchor("rsvp")}>
          <div className={cx(s.folio, s.rsvpIn)}>
            <Painting pic={art.letter} className={s.letter} />
            <div>
              <h2>Will you join us?</h2>
              {byText ? <p>{byText}</p> : null}
              <div className={s.reply}>
                {setup.mode === "form" && onRsvp ? (
                  <button type="button" className={cx(s.btn, s.solid)} onClick={() => { told("rsvp"); onRsvp(); }}>
                    <WhatsAppIcon size={20} /> RSVP
                  </button>
                ) : (
                  setup.contacts.map((p) => (
                    <a key={p.phone} className={cx(s.btn, s.solid)} href={rsvpHref(p.phone)} target="_blank" rel="noopener" onClick={() => told("rsvp")}>
                      <WhatsAppIcon size={20} /> {p.name ? "RSVP to " + p.name : "RSVP on WhatsApp"}
                    </a>
                  ))
                )}
                {setup.call
                  ? setup.contacts.map((p) => (
                      <a key={"c" + p.phone} className={s.btn} href={"tel:+" + p.phone} onClick={() => told("call")}>
                        Call {p.name ?? ""}
                      </a>
                    ))
                  : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ---- last folio ---- */}
      <section className={cx(s.folio, s.close)}>
        <Painting pic={pal.closing} />
        <div className={cx(s.closeWords, lastLines.length > 1 && s.tall)}>
          {closing ? <p>{closing}</p> : null}
          <h2>
            {lastLines.map((l, i) => (
              <span key={i}>{l} </span>
            ))}
          </h2>
          {day ? (
            <p>
              {day.day} {day.month} {day.y}
            </p>
          ) : null}
          {onReplay ? (
            <button type="button" className={s.replay} onClick={onReplay}>
              Watch the invitation again
            </button>
          ) : null}
        </div>
      </section>

      {open != null ? <Lightbox photos={m.photos} at={open} onAt={setOpen} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

const shortDay = (d: string) => { const p = parts(d); return p.week.slice(0, 3) + ", " + p.day + " " + p.month.slice(0, 3); };
/** Still ahead? On the server and in the first render every date counts as ahead, so the markup matches. */
const daysLeftSafe = (d: string, mounted: boolean) => !mounted || daysLeft(d) >= 0;

/** A drawn card; Google's map is fetched only when somebody asks for it. */
function MapCard({ art, venues, told, anchor }: { art: PageArt; venues: { place: string; event: PageEvent; names: string[] }[]; told: (a: "directions") => void; anchor: { id: string; "data-part": string } }) {
  const [at, setAt] = useState(0);
  const [live, setLive] = useState(false);
  const v = venues[Math.min(at, venues.length - 1)];
  return (
    <section className={s.map} {...anchor}>
      <Head i={0}>How to find us</Head>
      <div className={s.mapIn}>
        <Reveal className={cx(s.folio, s.mapCard)}>
          {live ? (
            <iframe title={"Map: " + v.place} src={"https://www.google.com/maps?q=" + encodeURIComponent(v.place) + "&output=embed"} loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            <button type="button" onClick={() => setLive(true)} aria-label={"Show the map of " + v.place}>
              <Painting pic={art.map} />
              <span className={s.mapTap}>
                <Icon d={PIN} /> Show the map
              </span>
            </button>
          )}
        </Reveal>
        <div className={s.places}>
          <ul>
            {venues.map((x, i) => (
              <li key={i}>
                <button type="button" className={i === at ? s.on : undefined} aria-pressed={i === at} onClick={() => setAt(i)} disabled={venues.length === 1}>
                  <Icon d={PIN} />
                  <span>
                    <b>{x.place}</b>
                    <small>{x.names.join(", ")}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <a className={cx(s.btn, s.solid)} href={mapsUrl(v.event)} target="_blank" rel="noopener" onClick={() => told("directions")}>
            Open in Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}

/** Photos over everything, in the browser's own top layer (the page may sit inside a fixed or scrolling box). */
function Lightbox({ photos, at, onAt, onClose }: { photos: Asset[]; at: number; onAt: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const x0 = useRef<number | null>(null);
  const swiped = useRef(false);
  useEffect(() => { ref.current?.showModal?.(); }, []);
  const go = (d: number) => onAt((at + d + photos.length) % photos.length);
  return (
    <dialog
      ref={ref}
      className={s.light}
      aria-label="Photo"
      onClose={onClose}
      onClick={() => { if (!swiped.current) onClose(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onPointerDown={(e) => { x0.current = e.clientX; swiped.current = false; }}
      onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 40 && photos.length > 1) { swiped.current = true; go(d < 0 ? 1 : -1); } }}
    >
      <img src={photos[at].src} alt="" onClick={(e) => e.stopPropagation()} draggable={false} />
      <button type="button" className={s.x} aria-label="Close" onClick={onClose}>
        <Icon d={CLOSE} size={24} />
      </button>
      {photos.length > 1 ? (
        <div className={s.turn} onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo"><Icon d="M15 6l-6 6 6 6" size={24} /></button>
          <span>{at + 1} of {photos.length}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next photo"><Icon d="M9 6l6 6-6 6" size={24} /></button>
        </div>
      ) : null}
    </dialog>
  );
}
