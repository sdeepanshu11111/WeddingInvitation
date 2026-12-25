"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Asset, Project } from "@/lib/types";
import { googleCalendarUrl, mapsUrl } from "@/lib/inviteDetails";
import { quickMessage, replyByText, rsvpSetup, waLink, type RsvpSetup } from "@/lib/rsvp";
import { pageModel, type PageEvent } from "@/lib/weddingPage";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { sceneKind, themeFor, type Box, type PageArt, type Pic } from "./art";
import s from "./page.module.css";

/* The wedding page guests scroll through under the invite, and come back to until the wedding (2026-12-25). A plain block in
   normal flow: whoever shows it brings the scrolling. Its sizes follow the block itself (container queries), so it also
   stands right in a narrow box on a wide screen, as in the studio. Every section stands only on what the couple filled in
   (lib/weddingPage.ts); pictures, colours and fonts come from art.ts, so the sections serve every design. Without script,
   or with reduced motion, everything is simply there. */

export type WeddingPageProps = {
  project: Project;
  title: string;
  /** The link's name; without it (a sample) calendar buttons use Google Calendar only. */
  name?: string;
  /** Opens the RSVP form. Missing when replies go straight to WhatsApp (rsvpSetup) or are off. */
  onRsvp?: () => void;
  onReplay?: () => void;
  /** The enlarged photo, when whoever shows the page keeps it (the guest page does, so that Back closes it). */
  photo?: number | null;
  onPhoto?: (i: number | null) => void;
  /** The studio or our sample: nothing is tracked. */
  preview?: boolean;
};

/* ---- dates: India's calendar, whatever the phone is set to ---- */
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const parts = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return { y, m, day, week: DAYS[new Date(Date.UTC(y, m - 1, day)).getUTCDay()], month: MONTHS[m - 1] };
};
const clock = (t: string) => {
  const h = +t.slice(0, 2);
  return ((h + 11) % 12) + 1 + ":" + t.slice(3) + "\u00a0" + (h < 12 ? "am" : "pm");
};
/** "Tue 7 Dec" */
const shortDay = (d: string) => { const p = parts(d); return p.week.slice(0, 3) + " " + p.day + " " + p.month.slice(0, 3); };
const todayInIndia = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const placeOf = (e: PageEvent) => [e.venue, e.address].filter(Boolean).join(", ");

/* ---- words in any script ---- */
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
/** Arabic and Indian letters: no slant, no tracking, room above and below for their signs. */
const NATIVE = /[\u0600-\u06ff\u0750-\u077f\u0900-\u0dff]/;
const nat = (t: string) => NATIVE.test(t) && s.nat;
const size = (t: string) => Array.from(t.normalize("NFC").replace(/[\u0900-\u0dff](?=[\u093e-\u094d\u0a3e-\u0a4d\u09be-\u09cd\u0bbe-\u0bcd\u0c3e-\u0c4d\u0cbe-\u0ccd\u0d3e-\u0d4d])/g, "")).length;

/* ---- small parts ---- */
const Icon = ({ d, size = 19 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CAL = "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4";
const PIN = "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const DOWN = "M12 5v13M6.5 12.5L12 18l5.5-5.5";
const CLOSE = "M6 6l12 12M18 6L6 18";
const LEFT = "M15 6l-6 6 6 6", RIGHT = "M9 6l6 6-6 6";

const at = (b: Box): React.CSSProperties => ({ left: b.left + "%", top: b.top + "%", width: b.width + "%", height: b.height + "%" });
const url = (src: string) => "url(" + src + ")";
/** An ornament. Only wide, sharp screens fetch the larger file of the same drawing. */
function Art({ pic, className }: { pic: Pic; className?: string }) {
  return (
    <picture>
      {pic.wide ? <source media="(min-width: 861px) and (min-resolution: 1.2dppx)" srcSet={pic.wide} /> : null}
      <img src={pic.src} width={pic.w} height={pic.h} alt="" className={className} loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
}

/** Comes up softly the first time it is reached. What is already on screen, no script and reduced motion: nothing is hidden. */
function Reveal({ children, className, as: Tag = "div", ...rest }: { children: React.ReactNode; className?: string; as?: "div" | "li" } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add(s.wait);
    // The scrolling box the page sits in (null = the window), with everything above it counted as reached: a fast flick
    // can jump right past a part, and it must not stay hidden.
    let box = el.parentElement;
    while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const io = new IntersectionObserver(
      (all) => {
        if (!all.some((e) => e.isIntersecting)) return;
        el.classList.remove(s.wait);
        io.disconnect();
      },
      { root: box && box !== document.body && box !== document.documentElement ? box : null, rootMargin: "100000px 0px -6% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove(s.wait);
    };
  }, []);
  return React.createElement(Tag, { ref, className: cx(s.rise, className), ...rest }, children);
}

/** A section's title: with the lotus rule on the two sections that matter most, elsewhere a plain gold line. */
const Head = ({ children, rule }: { children: string; rule?: Pic }) => (
  <Reveal className={s.head}>
    <h2>{children}</h2>
    {rule ? <Art pic={rule} className={s.rule} /> : <i aria-hidden />}
  </Reveal>
);

type Told = (action: "calendar" | "directions" | "rsvp" | "call") => void;
/** Replying: the form, or WhatsApp to one or two people of the family. `quiet`: the second place on the page that offers it. */
function Reply({ setup, onRsvp, href, told, quiet }: { setup: RsvpSetup; onRsvp?: () => void; href: (phone: string) => string; told: Told; quiet?: boolean }) {
  const look = quiet ? s.btn : cx(s.btn, s.solid);
  if (setup.mode === "form" && onRsvp)
    return (
      <button type="button" className={look} onClick={() => { told("rsvp"); onRsvp(); }}>
        Reply to the invitation
      </button>
    );
  return (
    <>
      {(quiet ? setup.contacts.slice(0, 1) : setup.contacts).map((c) => (
        <a key={c.phone} className={look} href={href(c.phone)} target="_blank" rel="noopener" onClick={() => told("rsvp")}>
          <WhatsAppIcon size={20} /> {c.name && !quiet ? "Reply to " + c.name : "Reply on WhatsApp"}
        </a>
      ))}
    </>
  );
}

export function WeddingPage({ project, title, name, onRsvp, onReplay, photo, onPhoto, preview }: WeddingPageProps) {
  const m = useMemo(() => pageModel(project), [project]);
  const setup = useMemo(() => rsvpSetup(project), [project]);
  const art = useMemo(() => themeFor(project.templateId, project.paletteId), [project.templateId, project.paletteId]);
  const uid = React.useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);

  // Known only in the browser: today, the reply-by line, the kind of phone, this page's address.
  const [today, setToday] = useState("");
  const [byText, setByText] = useState("");
  const [ios, setIos] = useState(false);
  const [link, setLink] = useState("");
  useEffect(() => {
    setToday(todayInIndia());
    setByText(replyByText(setup?.by));
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));
    setLink(window.location.origin + (name ? "/e/" + name : ""));
  }, [setup, name]);
  const past = (e: PageEvent) => !!today && e.date < today;
  // Once the last function is over the page is a memory: nobody is asked to reply any more.
  const over = m.events.length > 0 && m.events.every(past), asks = over ? null : setup;
  const left = today && m.date ? Math.round((Date.parse(m.date) - Date.parse(today)) / 86400000) : null;
  const count = left == null ? "" : left > 1 ? left + " days to go" : left === 1 ? "Tomorrow" : left === 0 ? "Today" : "";

  const told = useCallback<Told>((action) => { if (!preview) track("guest_action_clicked", { action }); }, [preview]);
  const calendar = (e: PageEvent) => (ios && name ? "/e/" + name + "/calendar.ics" : googleCalendarUrl(e, title, link));
  const replyHref = (phone: string) => {
    // The main function while it is ahead (before the browser knows today, all are), then whatever is still to come.
    const next = [main, ...m.events].find((e) => e && !past(e));
    return waLink(phone, quickMessage(next, next ? shortDay(next.date) : undefined));
  };

  const days = useMemo(() => {
    const out: { date: string; events: { e: PageEvent; i: number }[] }[] = [];
    m.events.forEach((e, i) => { const last = out[out.length - 1]; last?.date === e.date ? last.events.push({ e, i }) : out.push({ date: e.date, events: [{ e, i }] }); });
    return out;
  }, [m.events]);
  const venues = useMemo(() => {
    const out: Venue[] = [];
    for (const e of m.events) {
      const place = placeOf(e), known = out.find((v) => v.place === place);
      if (place) known ? known.names.push(e.name) : out.push({ place, event: e, names: [e.name] });
    }
    return out;
  }, [m.events]);

  const names = m.people.map((p) => p.name);
  const heading = names.length ? names : [title];
  const portrait = m.photos[0], album = m.photos.slice(1);
  const onDay = m.events.filter((e) => e.date === m.date), main = onDay.find((e) => sceneKind(e.name) === "wedding") ?? onDay[0] ?? m.events[0];
  const day = m.date ? parts(m.date) : null;
  const families = m.people.filter((p) => p.parents);
  const words = Math.max(5, ...heading.flatMap((n) => n.split(/\s+/)).map(size)); // a long name breaks at its spaces
  // Cinzel and Yatra draw a letter about 0.8em wide, the other faces 0.6; native letters vary, so they keep the careful number.
  const roomy = !/cinzel|yatra/.test(art.fonts.display) && !heading.some((h) => NATIVE.test(h)), fit = Math.min(1, (roomy ? 8.8 : 7.4) / words);
  // How many lines the names take at that size; "Harpreet Singh" needs two.
  const rows = heading.reduce((n, h) => { let used = 0; return h.split(/\s+/).reduce((k, w) => { const l = size(w); used = used && used + 1 + l <= (roomy ? 9.4 : 8) / fit ? used + 1 + l : ((k += 1), l); return k; }, n); }, 0);
  const lines = heading.join(" & ").length > 17 && heading.length > 1 ? [heading[0] + " &", heading[1]] : [heading.join(" & ")];
  const closing = typeof project.data.closingLine === "string" && !project.sample?.includes("closingLine") ? project.data.closingLine.trim() : "";
  const functions = m.events.length > 1 ? "Functions" : "Details";

  const links = [
    m.events.length ? { id: "functions", label: functions } : null,
    venues.length ? { id: "map", label: "Map" } : null,
    album.length ? { id: "photos", label: "Photos" } : portrait ? { id: "story", label: m.story ? "Story" : "Photo" } : m.story ? { id: "story", label: "Story" } : null,
    asks ? { id: "rsvp", label: "RSVP" } : null,
  ].filter((x): x is { id: string; label: string } => !!x);
  const below = links.filter((l) => l.id !== "photos" && l.id !== "story");

  const [here, setHere] = useState("");
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((all) => all.forEach((e) => { const id = (e.target as HTMLElement).dataset.part!; setHere((h) => (e.isIntersecting ? id : h === id ? "" : h)); }), { rootMargin: "-30% 0px -60% 0px" });
    el.querySelectorAll("[data-part]").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [links.length]);
  /** The address stays clean, and it works inside a scrolling box. */
  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(uid + "-" + id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const part = (id: string) => ({ id: uid + "-" + id, "data-part": id });

  const [own, setOwn] = useState<number | null>(null);
  const open = onPhoto ? photo ?? null : own, setOpen = onPhoto ?? setOwn;
  const c = art.colours, { opening: o, sky, end, border } = art.mood;
  const vars = {
    "--paper": c.paper, "--leaf": c.leaf, "--ink": c.ink, "--soft": c.soft, "--accent": c.accent, "--btn": c.button, "--on-btn": c.onButton, "--gold": c.gold, "--ground": c.ground, "--on-ground": c.onGround,
    "--sky-ink": sky.ink, "--sky-soft": sky.soft, "--sky-gold": sky.gold, "--sky-shade": sky.shade, "--end-ink": end.ink, "--end-soft": end.soft, "--end-shade": end.shade,
    "--paper-img": url(art.paper), "--back": url(o.back.src), "--front": url(o.front.src), "--front-wide": url(o.wide.src), "--flowers": url(border.src), "--slice": border.slice,
    "--ft": o.front.top, "--ff": o.front.foot, "--fw": o.front.w / 390,
    "--wt": o.words.top, "--wf": o.words.foot, "--ws": o.words.side, "--cf": o.cue.foot, "--cw": o.cue.w, "--ch": o.cue.h,
    "--wwt": o.wideWords.top, "--wwf": o.wideWords.foot, "--www": o.wideWords.w, "--wcf": o.wideCue.foot, "--wcw": o.wideCue.w, "--wch": o.wideCue.h,
    "--display": art.fonts.display, "--body": art.fonts.body, "--fs": art.fonts.size, "--fw4": art.fonts.weight,
    "--fit": fit * (rows > 3 ? 0.8 : rows > 2 ? 0.9 : 1), "--line": Math.max(8, ...lines.map(size)),
    "--grade": art.mood.grade ?? "none",
  } as React.CSSProperties;

  return (
    <div ref={root} className={s.page} style={vars}>
      <div className={s.in}>
        {/* ---- the opening ---- */}
        <section className={s.hero}>
          <i className={s.sky} aria-hidden />
          <i className={s.arch} aria-hidden />
          <div className={s.heroWords}>
            <p className={cx(s.kicker, nat(m.kicker))} dir="auto">{m.kicker}</p>
            <h1 className={cx(s.names, heading.length === 1 && s.single)}>
              {heading.map((n, i) => (
                <React.Fragment key={i}>
                  {i ? <span className={s.and}>&amp;</span> : null}
                  <span className={cx(nat(n))} dir="auto">{n}</span>
                </React.Fragment>
              ))}
            </h1>
            {day ? <p className={s.when}>{day.week}, {day.day} {day.month} {day.y}</p> : null}
            {main && placeOf(main) ? <p className={cx(s.where, nat(placeOf(main)))} dir="auto">{placeOf(main)}</p> : null}
            {day ? <p className={s.count}>{count || "\u00a0"}</p> : null}
          </div>
          {below.length ? (
            <button type="button" className={s.cue} onClick={jump(below[0].id)}>
              {below.map((l) => l.label).join(" · ")}
              <Icon d={DOWN} size={18} />
            </button>
          ) : (
            <span className={s.cue} aria-hidden>
              <Icon d={DOWN} size={20} />
            </span>
          )}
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
            {m.welcome ? <Reveal className={cx(s.quote, nat(m.welcome))} dir="auto">{m.welcome}</Reveal> : null}
            {families.length ? (
              <Reveal className={cx(s.families, families.length === 1 && s.one)}>
                {families.map((f, i) => (
                  <React.Fragment key={i}>
                    {i ? <i aria-hidden>&amp;</i> : null}
                    <p>
                      <b className={cx(nat(f.name))} dir="auto">{f.name}</b>
                      <span className={cx(nat(f.parents!))} dir="auto">{f.parents}</span>
                    </p>
                  </React.Fragment>
                ))}
              </Reveal>
            ) : null}
          </section>
        ) : null}

        {/* ---- functions ---- */}
        {days.length ? (
          <section className={s.functions} {...part("functions")}>
            <Head rule={art.rule}>{m.events.length > 1 ? "The functions" : "When and where"}</Head>
            {m.events.length > 1 ? (
              <Reveal className={s.sum}>
                {m.events.map((e, i) => (
                  <a key={i} href={"#" + uid + "-f" + i} onClick={jump("f" + i)}>
                    <b className={cx(nat(e.name))} dir="auto">{e.name}</b>
                    <span>{shortDay(e.date)}{e.time ? <> · {clock(e.time)}</> : null}</span>
                  </a>
                ))}
              </Reveal>
            ) : null}
            {days.map((d) => {
              const p = parts(d.date);
              return (
                <div key={d.date} className={s.day}>
                  <h3 className={s.dayName}>
                    {p.week}, <b>{p.day} {p.month}</b>
                  </h3>
                  <ol>
                    {d.events.map(({ e, i }) => {
                      const place = placeOf(e);
                      return (
                        <Reveal as="li" key={i} className={cx(s.fn, i % 2 === 1 && s.flip)} id={uid + "-f" + i}>
                          <div className={s.mini}>
                            <Art pic={art.scene(e.name)} />
                          </div>
                          <div className={s.fnWords}>
                            <h4 className={cx(nat(e.name))} dir="auto">{e.name}</h4>
                            {e.time ? <p className={s.time}>{clock(e.time)}{e.endTime ? <small> to {clock(e.endTime)}</small> : null}</p> : null}
                            {place ? <p className={cx(s.fnWhere, nat(place))} dir="auto">{place}</p> : null}
                            {e.dress ? <p className={s.fnDress}><span>Wear:</span> {e.dress}</p> : null}
                            <div className={s.acts}>
                              {past(e) ? null : (
                                <a href={calendar(e)} target="_blank" rel="noopener" onClick={() => told("calendar")} aria-label={"Add " + e.name + " to calendar"}>
                                  <Icon d={CAL} /> Add to calendar
                                </a>
                              )}
                              {place ? (
                                <a href={mapsUrl(e)} target="_blank" rel="noopener" onClick={() => told("directions")} aria-label={"Directions to " + e.name}>
                                  <Icon d={PIN} /> Directions
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </Reveal>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
            {asks ? (
              <div className={s.early}>
                <p>Will we see you there?</p>
                <Reply setup={asks} onRsvp={onRsvp} href={replyHref} told={told} quiet />
              </div>
            ) : null}
          </section>
        ) : null}

        {venues.length ? <MapCard map={art.map} venues={venues} told={told} part={part("map")} /> : null}

        {/* ---- what to wear ---- */}
        {m.dress ? (
          <section className={s.dress}>
            <Head>What to wear</Head>
            <div className={cx(s.dressIn, !m.dress.colours.length && s.wordsOnly)}>
              {m.dress.colours.length ? <Wardrobe art={art} colours={m.dress.colours} /> : null}
              {m.dress.text ? <Reveal className={cx(s.dressWords, nat(m.dress.text))} dir="auto">{m.dress.text}</Reveal> : null}
            </div>
          </section>
        ) : null}

        {/* ---- their story, their photo in the window ---- */}
        {m.story || portrait ? (
          <section className={cx(s.story, !(m.story && portrait) && s.alone)} {...part("story")}>
            {portrait ? (
              <Reveal className={s.window} style={{ aspectRatio: art.mood.window.w + " / " + art.mood.window.h }}>
                <button type="button" onClick={() => setOpen(0)} aria-label="Enlarge the photo" style={at(art.mood.window.hole)}>
                  <img src={portrait.src} alt={names.join(" and ")} loading="lazy" decoding="async" />
                </button>
                <Art pic={art.mood.window} className={s.frame} />
              </Reveal>
            ) : null}
            {m.story ? (
              <div className={s.storyWords}>
                <Head rule={art.rule}>Our story</Head>
                <Reveal className={cx(s.tale, nat(m.story))}>
                  {m.story.split(/\n+/).map((t, i) => (
                    <p key={i} dir="auto">{t}</p>
                  ))}
                </Reveal>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* ---- photos ---- */}
        {album.length ? (
          <section className={s.photos} {...part("photos")}>
            <Head>Photos</Head>
            <ul className={cx(s.album, album.length === 1 && s.one)}>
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
            <Head>Good to know</Head>
            <div className={s.noteList}>
              {m.notes.map((n, i) => (
                <Reveal key={i} className={s.note}>
                  <h3 className={cx(nat(n.title))} dir="auto">{n.title}</h3>
                  <p className={cx(nat(n.text))} dir="auto">{n.text}</p>
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}

        {/* ---- the reply ---- */}
        {asks ? (
          <section className={s.rsvp} {...part("rsvp")}>
            <div className={s.folio}>
              <Art pic={art.letter} className={s.letter} />
              <div>
                <h2>Will you join us?</h2>
                {byText ? <p className={s.by}>{byText}</p> : null}
                <div className={s.reply}>
                  <Reply setup={asks} onRsvp={onRsvp} href={replyHref} told={told} />
                  {asks.call ? asks.contacts.map((p) => (
                    <a key={p.phone} className={s.btn} href={"tel:+" + p.phone} onClick={() => told("call")}>
                      Call {p.name ?? "the family"}
                    </a>
                  )) : null}
                </div>
                <p className={s.small}>{asks.mode === "form" && onRsvp ? "Takes half a minute. Your answer goes to the family on WhatsApp." : "Opens WhatsApp with a message ready to send."}</p>
              </div>
            </div>
          </section>
        ) : null}

        {/* ---- the last picture ---- */}
        <section className={s.close} style={{ "--foot": art.mood.foot } as React.CSSProperties}>
          <img src={art.mood.closing.src} width={art.mood.closing.w} height={art.mood.closing.h} alt="" className={s.ifNarrow} loading="lazy" decoding="async" draggable={false} />
          <img src={art.mood.closingWide.src} width={art.mood.closingWide.w} height={art.mood.closingWide.h} alt="" className={s.ifWide} loading="lazy" decoding="async" draggable={false} />
          <div className={s.closeWords} style={{ "--l": art.mood.closingWide.words.left, "--t": art.mood.closingWide.words.top, "--w": art.mood.closingWide.words.width, "--h": art.mood.closingWide.words.height } as React.CSSProperties}>
            {closing ? <p className={cx(nat(closing))} dir="auto">{closing}</p> : null}
            <h2 className={cx(nat(lines.join(" ")))}>
              {lines.map((l, i) => (
                <span key={i} dir="auto">{l}</span>
              ))}
            </h2>
            {day ? <p>{day.day} {day.month} {day.y}</p> : null}
            {onReplay ? (
              <button type="button" className={s.replay} onClick={onReplay}>
                Watch the invitation again
              </button>
            ) : null}
          </div>
        </section>
      </div>
      {open != null ? <Lightbox photos={m.photos} at={open} onAt={setOpen} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

type Venue = { place: string; event: PageEvent; names: string[] };
/** A drawn plan; Google's map is fetched only when somebody asks for it. */
function MapCard({ map, venues, told, part }: { map: Pic; venues: Venue[]; told: Told; part: { id: string; "data-part": string } }) {
  const [on, setOn] = useState(0);
  const [live, setLive] = useState(false);
  const v = venues[Math.min(on, venues.length - 1)], many = venues.length > 1;
  const show = (i: number) => { setOn(i); setLive(true); };
  return (
    <section className={s.map} {...part}>
      <Head>How to find us</Head>
      <div className={s.mapIn}>
        <Reveal className={s.mapCard}>
          {live ? (
            <iframe title={"Map: " + v.place} src={"https://www.google.com/maps?q=" + encodeURIComponent([v.place, v.event.near].filter(Boolean).join(", ")) + "&output=embed"} referrerPolicy="no-referrer" />
          ) : (
            <button type="button" onClick={() => setLive(true)} aria-label={"Show the map of " + v.place}>
              <Art pic={map} />
              <span className={s.mapTap}>Show the map</span>
            </button>
          )}
        </Reveal>
        <ul className={s.places}>
          {venues.map((x, i) => (
            <li key={i}>
              {React.createElement(many ? "button" : "div", many ? { type: "button", className: cx(s.place, live && i === on && s.on), "aria-pressed": live && i === on, onClick: () => show(i) } : { className: s.place },
                <b className={cx(nat(x.place))} dir="auto">{x.place}</b>,
                many ? <small>{x.names.join(", ")}</small> : null)}
              <a href={mapsUrl(x.event)} target="_blank" rel="noopener" onClick={() => told("directions")} aria-label={"Directions to " + x.place}>
                <Icon d={PIN} /> Directions
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The couple's colours, as clothes on a rail: white cloth tinted here, its gold thread on top. */
function Wardrobe({ art, colours }: { art: PageArt; colours: string[] }) {
  const list = art.garments.slice(0, colours.length);
  return (
    <Reveal className={s.rail} style={{ "--w": list.reduce((n, g) => n + g.w, 0) } as React.CSSProperties} role="img" aria-label="The colours of the day, shown as clothes">
      <Art pic={art.rail} className={s.rod} />
      {list.map((g, i) => (
        <span key={i} style={{ flexGrow: g.w, aspectRatio: g.w + " / " + g.h, "--c": colours[i], "--m": url(g.cloth) } as React.CSSProperties}>
          <i />
          <img src={g.cloth} alt="" loading="lazy" decoding="async" className={s.cloth} />
          <img src={g.gold} alt="" loading="lazy" decoding="async" />
        </span>
      ))}
    </Reveal>
  );
}

/** Photos over everything, in the browser's own top layer (the page may sit inside a fixed or scrolling box). */
function Lightbox({ photos, at, onAt, onClose }: { photos: Asset[]; at: number; onAt: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const x0 = useRef<number | null>(null);
  const swiped = useRef(false);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal?.(); }, []);
  const go = (d: number) => onAt((at + d + photos.length) % photos.length);
  return (
    <dialog
      ref={ref}
      className={s.light}
      aria-label="Photo"
      onClose={onClose}
      onClick={() => { if (!swiped.current) onClose(); }}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onPointerDown={(e) => { x0.current = e.clientX; swiped.current = false; }}
      onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 40 && photos.length > 1) { swiped.current = true; go(d < 0 ? 1 : -1); } }}
    >
      <img src={photos[at].src} alt="" onClick={(e) => e.stopPropagation()} draggable={false} />
      <button type="button" className={s.x} aria-label="Close" onClick={onClose}>
        <Icon d={CLOSE} size={24} />
      </button>
      {photos.length > 1 ? (
        <div className={s.turn} onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo"><Icon d={LEFT} size={24} /></button>
          <span>{at + 1} of {photos.length}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next photo"><Icon d={RIGHT} size={24} /></button>
        </div>
      ) : null}
    </dialog>
  );
}
