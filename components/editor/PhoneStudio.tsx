"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Frame } from "@/components/Frame";
import { LanguagePicker, languageOptions } from "@/components/LanguagePicker";
import { LegalLinks } from "@/components/LegalLinks";
import { AgreeNote } from "@/components/PayTrust";
import { PosterThumb } from "@/components/PosterThumb";
import { PriceLine } from "@/components/editor/PriceLine";
import { Logo } from "@/components/site/SiteHeader";
import { track } from "@/lib/analytics";
import { CATEGORIES, countIn } from "@/lib/catalog";
import { PAYMENTS, VIDEO_EXPORT } from "@/lib/features";
import { STILL, momentOf, sceneForField } from "@/lib/fieldScene";
import { SIZES, type buildTimeline } from "@/lib/project";
import { chainOf, eventDone, isDone as stepDone, isExample, leftovers, stepsFor, type StepId } from "@/lib/steps";
import { DESIGNS } from "@/lib/templates";
import type { CategoryId, EventItem, Field, Project } from "@/lib/types";
import { baseOf } from "@/lib/variants";
import { FieldInput, MusicPanel, VenueBox, hintsFor } from "./Fields";
import { MoreBelow, Row } from "./Scroll";
import { GuestExperience, QuizPanel, RsvpPanel } from "./GuestPanels";
import { PagePanel, PagePartForm, pageState, type PagePart } from "./PagePanel";
import { canHavePage, pageName, type PagePatch } from "@/lib/weddingPage";

/**
 * The studio on phones (up to 860px; rebuilt 2026-12-24, owner: "editor space very limited in mobile, user lost here").
 * Of 21 visitors who opened the studio that month, 14 never changed a field: under a small preview, a time slider and
 * scene chips the form got a quarter of the screen, beside two "Get link" buttons.
 *
 * Now the invitation is the screen. Under it is one small step at a time (lib/steps.ts), one or two boxes each, and one
 * button that leads to the next and, at the end, to the link. For lazy thumbs (owner, 2026-12-25): the button and the
 * keyboard's own "next" go through names, date and venue only, skip what is already filled in, and open the next box
 * with its keyboard or date picker, so nothing has to be tapped twice. The photo has its tab; everything else optional is
 * behind "More", one tile per subject, in the same place, so the invitation never leaves the screen.
 * Tapping words on the invitation opens the box they come from. While the keyboard is up the bars step aside and the
 * invitation zooms to the words being typed.
 *
 * It holds no project state: app/create/page.tsx owns the project, the clock and the dialogs, for desktop too.
 */
type Props = {
  project: Project;
  main: ReturnType<typeof buildTimeline>;
  T: number;
  playing: boolean;
  start: StepId;
  /** They came without choosing a design: the first step offers to change it. */
  undecided: boolean;
  saved: boolean;
  linkLabel: string;
  seek: (t: number) => void;
  setPlaying: (on: boolean) => void;
  togglePlay: () => void;
  setField: (key: string, value: any) => void;
  setPage: (patch: PagePatch) => void;
  update: (patch: Partial<Project>) => void;
  chooseTemplate: (id: string, source: "sidebar" | "gallery" | "language") => void;
  getLink: () => void;
  openGallery: () => void;
  openExport: () => void;
  importJSON: (f: File) => void;
  reset: () => void;
  say: (m: string) => void;
};

const TYPES = "input:not([type]),input[type=text],input[type=tel],textarea"; // what brings up a keyboard

const ICONS: Record<StepId, React.ReactNode> = {
  design: <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />,
  names: <path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z" />,
  words: <path d="M4 6h16M4 12h16M4 18h10" />,
  events: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  date: <path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4" />,
  venue: <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z" />,
  photo: <path d="M4 7h4l1.5-2.5h5L16 7h4v12H4zM12 16.2a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8z" />,
  more: <path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" />,
};

export function PhoneStudio(props: Props) {
  const { project, main, T, playing, linkLabel, seek, setPlaying, togglePlay, setField, update, chooseTemplate, getLink, say } = props;
  const tpl = main.template;
  const { steps, extras } = useMemo(() => stepsFor(tpl), [tpl]);
  const chain = useMemo(() => chainOf(steps), [steps]);
  // A design switch can take the open step or tile away (a design with one function has no "Functions").
  const [stepNow, setStep] = useState<StepId>(props.start);
  const step = stepNow === "more" || steps.some((s) => s.id === stepNow) ? stepNow : chain[0].id;
  const [tileNow, setTile] = useState<string | null>(null); // under More: which subject is open
  const tile = tileNow?.startsWith("x-") && !extras.some((e) => e.id === tileNow) ? null : tileNow;
  // The wedding page under the invitation: the tile "page", and one for each of its parts ("page-dress") behind it.
  const canPage = canHavePage(tpl.id), page = useMemo(() => pageState(project), [project]);
  const pagePart = tile?.startsWith("page-") ? (tile.slice(5) as PagePart) : null;
  const [seePage, setSeePage] = useState(false); // the last step's line: the page opens over its tile at once
  const [full, setFull] = useState(false);
  const [menu, setMenu] = useState(false);
  const [typing, setTyping] = useState(false);
  const [hint, setHint] = useState(true);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [fn, setFn] = useState(0); // the function being edited, in designs that carry every function
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const now = steps.find((s) => s.id === step);
  const root = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const art = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLDivElement | null>(null);

  // The venue and where it is: one box (Fields.tsx, VenueBox).
  const venueBox = useMemo(() => {
    const f = steps.find((s) => s.id === "venue")?.fields ?? [];
    return f.length === 2 && f[0].type === "text" && (f[1].type === "text" || f[1].type === "textarea") ? ([f[0], f[1]] as const) : null;
  }, [steps]);

  const seen = useRef(new Set<StepId>());
  useEffect(() => {
    if (seen.current.has(step)) return;
    seen.current.add(step);
    track("studio_step_viewed", { template_id: tpl.id, step });
  }, [step, tpl.id]);

  /* ---------- the screen: what the keyboard and the browser's bars leave ---------- */
  useEffect(() => {
    const vv = window.visualViewport;
    let least = Infinity; // the shortest the screen got while typing: the keyboard is up
    const fit = () => {
      if (vv && vv.scale > 1.01) return; // pinched to read something: not the keyboard
      const h = vv?.height ?? window.innerHeight;
      if (!root.current?.classList.contains("typing")) least = Infinity;
      else if (h > least + 120) {
        // Android's Back closes the keyboard but leaves the box focused, so no blur says so.
        least = Infinity;
        (document.activeElement as HTMLElement | null)?.blur?.();
      } else least = Math.min(least, h);
      root.current?.style.setProperty("--ps-h", Math.round(vv?.height ?? window.innerHeight) + "px");
      root.current?.style.setProperty("--ps-top", Math.round(vv?.offsetTop ?? 0) + "px");
    };
    fit();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    return () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);

  /* ---------- scenes ---------- */
  const showScene = useCallback(
    (key: string) => {
      const at = momentOf(key, main);
      setPlaying(false); // also with no clear scene: words must not move on while they are typed
      if (at != null) seek(at);
    },
    [main, seek, setPlaying],
  );
  const showEvent = (n: number) => {
    const i = main.scenes.findIndex((s) => s.id === "event-" + n);
    if (i < 0) return false;
    setPlaying(false);
    seek(main.slots[i].start + main.scenes[i].duration * STILL);
    return true;
  };
  const openEvent = (n: number) => {
    setFn(n);
    added.current = !showEvent(n); // a function just added gets its scene on the next render
  };
  const added = useRef(false);
  useEffect(() => {
    if (added.current && showEvent(fn)) added.current = false;
  });
  const active = Math.max(0, main.slots.reduce((n, s, i) => (T >= s.start ? i : n), 0));
  const toScene = (i: number) => {
    if (i < 0 || i >= main.scenes.length) return;
    seek(main.slots[i].start + (playing ? (main.scenes[i].in?.dur ?? 0) + 100 : main.scenes[i].duration * STILL));
  };

  /** `open`: they asked for this step with its button, so its first empty box opens at once: the keyboard, or the date picker.
      Now, not on the next render: phones allow both only inside the tap (or key) itself. */
  const go = (id: StepId, open = false) => {
    const s = steps.find((x) => x.id === id);
    const ask = open && !!s && /^(names|date|venue)$/.test(id) && !isDone(s); // a New Year's wish is there to read first
    if (!ask) (document.activeElement as HTMLElement | null)?.blur?.();
    flushSync(() => {
      setStep(id);
      setTile(null);
      setTyping(ask && id !== "date");
      if (id === "design") {
        if (T >= main.total - 50) seek(0); // it had ended
        setPlaying(true);
      } else if (id === "events" && showEvent(fn)) return;
      else if (s?.fields[0]) showScene(s.fields[0].key);
    });
    if (!ask) return;
    const boxes = [...(panel.current?.querySelectorAll<HTMLInputElement>("[data-field] input:not([type=file]),[data-field] textarea") ?? [])];
    const box = boxes.find((b) => !b.value) ?? boxes[0];
    box?.focus({ preventScroll: true });
    if (box?.type === "date")
      try {
        box.showPicker();
      } catch {} // an older phone: the focus opened it, or one tap will
  };
  const isDone = (s: (typeof steps)[number]) => stepDone(s, project, tpl.defaults);
  // What the button leads to: the next step they have not filled in; none left = the link.
  const here = chain.findIndex((s) => s.id === step);
  const after = chain.slice(here + 1).find((s) => !isDone(s));
  // Several functions: the button goes through them too, or four strangers' functions would go out after the first.
  const evField = step === "events" ? now?.fields.find((f) => f.type === "events") : undefined;
  const events = (evField ? project.data[evField.key] ?? [] : []) as EventItem[];
  const nextFn = events.findIndex((e, i) => i > fn && !eventDone(e));
  /** The first function that is still an example, wherever they are now. */
  const toFunctions = () => {
    const s = steps.find((x) => x.id === "events")!;
    go("events");
    openEvent(Math.max(0, ((project.data[s.fields[0].key] ?? []) as EventItem[]).findIndex((e) => !eventDone(e))));
  };
  const last = !after && nextFn < 0 && step !== "more";

  // A photo just added: show it.
  const photoKey = steps.find((s) => s.id === "photo")?.fields[0]?.key;
  const photo = photoKey ? project.data[photoKey] : null;
  const hadPhoto = useRef(photo);
  useEffect(() => {
    if (photo && photo !== hadPhoto.current && photoKey && step === "photo") showScene(photoKey);
    hadPhoto.current = photo;
  }, [photo, photoKey, step, showScene]);

  /* ---------- typing ---------- */
  const leave = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (leave.current && clearTimeout(leave.current)), []);
  const onFocus = (e: React.FocusEvent) => {
    const el = e.target as HTMLElement;
    if (leave.current) clearTimeout(leave.current);
    const ev = el.closest("[data-event]")?.getAttribute("data-event");
    const key = el.closest("[data-field]")?.getAttribute("data-field") ?? null;
    if (ev != null) {
      showEvent(+ev);
    } else if (key) showScene(key);
    setFocusKey(ev != null ? "event-" + ev : key);
    if (el.matches(TYPES)) {
      setTyping(true);
    } else leave.current = setTimeout(() => setTyping(false), 250); // a date, a switch, a button: no keyboard any more
  };
  // Wait a moment: the next box may be about to take over, and a tap must land before the page moves back.
  const onBlur = () => {
    if (leave.current) clearTimeout(leave.current);
    leave.current = setTimeout(() => setTyping(false), 250);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (e.key !== "Enter" || el.tagName !== "INPUT" || !el.matches(TYPES)) return;
    e.preventDefault();
    const boxes = [...(panel.current?.querySelectorAll<HTMLElement>(TYPES) ?? [])];
    const next = boxes[boxes.indexOf(el) + 1];
    if (next) next.focus();
    else if (here >= 0 && after && step !== "events") go(after.id, true);
    else el.blur();
  };

  /* ---------- the invitation's size; zoomed to the words being typed ---------- */
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = canvas.current!;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    // In the same frame: a step with a taller panel used to show the invitation cut off first, then at its new size.
    const ro = new ResizeObserver(() => flushSync(fit));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { W, H: baseH } = SIZES[project.orientation];
  const tall = project.orientation === "vertical";
  // Full screen: the shape of this phone, as guests get it (LiveInvite).
  const H = full && tall && box.w ? Math.max(1920, Math.min(2400, Math.round((W * box.h) / box.w))) : baseH;
  const pad = full ? 0 : typing ? 6 : 12;
  const fitW = Math.min(box.w - pad * 2, ((box.h - pad * 2) * W) / H);
  const zoom = typing && tall && fitW < box.w * 0.7;
  const artW = Math.max(40, zoom ? Math.min(box.w - 16, fitW * 2.4) : fitW);
  const artH = (artW * H) / W;
  const [spot, setSpot] = useState(0.3); // where the words being typed are, 0..1 from the top
  const typedValue = focusKey?.startsWith("event-") ? (Object.values(project.data).find(Array.isArray) as EventItem[] | undefined)?.[+focusKey.slice(6)]?.name : focusKey ? project.data[focusKey] : null;
  useLayoutEffect(() => {
    if (!zoom || !art.current) return;
    const y = whereIs(art.current, String(typedValue ?? ""));
    if (y != null) setSpot((v) => (Math.abs(v - y) > 0.015 ? y : v));
  }, [zoom, typedValue, T, artW]);
  const top = zoom ? Math.max(box.h - artH - 8, Math.min(8, box.h / 2 - spot * artH)) : (box.h - artH) / 2;

  // The box being typed in stays in sight when the keyboard has taken its place (iPhones do not do it inside a fixed page).
  useLayoutEffect(() => {
    const el = document.activeElement as HTMLElement | null;
    const pane = typing ? el?.closest<HTMLElement>(".ps-scroll") : null;
    if (!el || !pane) return;
    const a = (el.closest(".ps-f") ?? el).getBoundingClientRect(), b = el.getBoundingClientRect(), p = pane.getBoundingClientRect();
    if (b.bottom > p.bottom - 8) pane.scrollTop += b.bottom - p.bottom + 8;
    else if (a.top < p.top) pane.scrollTop -= p.top - Math.min(a.top, b.top) + 4;
  }, [typing, focusKey, box.h]);

  /* ---------- touching the invitation: words open their box, a swipe changes the scene ---------- */
  const down = useRef<{ x: number; y: number } | null>(null);
  const openField = (key: string) => {
    const s = steps.find((x) => x.fields.some((f) => f.key === key));
    if (s?.id === "venue" && venueBox) key = venueBox[0].key; // one box for both
    const e = extras.find((x) => x.fields.some((f) => f.key === key));
    if (!s && !e) return false;
    // Now, not on the next render: iPhones open the keyboard only for a focus inside the tap itself.
    flushSync(() => {
      setHint(false); // they know
      setPlaying(false);
      setStep(s ? s.id : "more");
      setTile(s ? null : e!.id);
    });
    panel.current?.querySelector<HTMLElement>('[data-field="' + key + '"] ' + "input:not([type=file]),[data-field=\"" + key + '"] textarea')?.focus({ preventScroll: true });
    return true;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = down.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) toScene(active + (dx < 0 ? 1 : -1));
    if (Math.hypot(dx, dy) > 12) down.current = null; // no tap
  };
  // On the click, not on pointerup: the click that follows a touch would take the focus away from the box again.
  const onTap = (e: React.MouseEvent) => {
    if (!down.current) return;
    down.current = null;
    if (full) return togglePlay();
    const key = art.current ? fieldAt(art.current, e.clientX, e.clientY, project.data, (k) => sceneForField(k, main.scenes) === active) : null;
    if (key && openField(key)) return;
    if (typing) return (document.activeElement as HTMLElement | null)?.blur?.(); // done typing
    // Words that are not a field as typed (a date is written out): the step this scene belongs to.
    const ev = main.scenes[active].id.match(/^event-(\d+)$/);
    if (key === "" && ev && steps.some((x) => x.id === "events")) {
      setHint(false);
      setStep("events");
      setTile(null);
      return openEvent(+ev[1]);
    }
    if (key === "") {
      const s = steps.find((x) => x.fields.some((f) => sceneForField(f.key, main.scenes) === active));
      if (s) {
        setHint(false);
        return go(s.id, true);
      }
    }
    togglePlay();
  };

  /* ---------- pieces ---------- */
  const languages = languageOptions(project.templateId).length > 0;
  const pal = tpl.palettes.find((p) => p.id === project.paletteId) ?? tpl.palettes[0];
  const chosen = baseOf(project.templateId);
  const pick = useRef(chooseTemplate);
  pick.current = chooseTemplate;
  // Kept between renders: while the invitation plays, this component renders once a frame.
  const posters = useMemo(
    () =>
      DESIGNS.filter((t) => cat === "all" || t.categories.includes(cat)).map((t) => (
        <button key={t.id} className={t.id === chosen ? "on" : ""} onClick={() => pick.current(t.id, "sidebar")} aria-pressed={t.id === chosen}>
          <span>
            <PosterThumb t={t} />
          </span>
          {t.name}
        </button>
      )),
    [cat, chosen],
  );
  const cats = useMemo(() => (["all", ...CATEGORIES.map((c) => c.id)] as (CategoryId | "all")[]).filter((c) => c === "all" || countIn(DESIGNS, c) > 0), []);
  const field = (f: Field) => (
    <div key={f.key} data-field={f.key} className={"ps-f t-" + f.type}>
      <FieldInput
        field={f}
        value={project.data[f.key]}
        set={setField}
        onError={say}
        one={f.type === "events" ? { at: fn, open: openEvent } : undefined}
        phone
        {...hintsFor(f, project, tpl.defaults)}
      />
    </div>
  );
  // What still shows the design's example (names, date, venue, functions, a programme's hours): said once, at the end, as a
  // shortcut. No stopper.
  const examples: { label: string; open: () => void }[] = [
    ...chain.filter((s) => s.id !== "photo" && s.fields[0].key !== "message" && !isDone(s) && !(typing && s.id === step)).map((s) => ({ label: s.label, open: () => (s.id === "events" ? toFunctions() : go(s.id, true)) })),
    ...leftovers(tpl, project, extras).map((x) => ({ label: x.label, open: () => { setStep("more"); setTile(x.extra); showScene(x.key); } })),
  ];
  const parents = extras.find((e) => e.fields.some((f) => /parents$/i.test(f.key)));

  const tiles: { id: string; title: string; note: string; wide?: boolean }[] = [
...(canPage || project.page ? [{ id: "page", title: canPage ? pageName(project) : "Wedding page", wide: true, note: canPage ? page.line : "Not in this design" }] : []),
    ...extras.map((e) => ({ id: e.id, title: e.title, note: noteOf(e.fields.map((f) => project.data[f.key])) })),
    { id: "music", title: "Music", note: project.music?.name ?? "Add a song" },
    { id: "rsvp", title: "RSVP", note: page.parts.find((x) => x.id === "rsvp")!.note },
    ...(languages ? [{ id: "language", title: "Language", note: languageOptions(project.templateId).find((o) => o.id === project.templateId)?.label ?? "" }] : []),
    { id: "quiz", title: "Couple quiz", note: project.quiz?.on ? "On" : "Off" },
    { id: "guest", title: "Guest extras", note: "Buttons on the scenes" },
    { id: "pace", title: "Speed & shape", note: tall ? "Phone shape" : "TV shape" },
  ];

  const tileBody = () => {
    const e = extras.find((x) => x.id === tile);
    if (e) return <div className="ps-fields">{e.fields.map(field)}</div>;
    if (tile === "music") return <MusicPanel music={project.music} setMusic={(m) => update({ music: m })} onError={say} />;
    if (tile === "page") return <PagePanel phone project={project} setPage={props.setPage} onError={say} state={page} pause={() => { setPlaying(false); setSeePage(false); }} seeNow={seePage} open={(p) => setTile("page-" + p)} />;
    if (pagePart && pagePart !== "rsvp") return <div className="ps-fields wp-form"><PagePartForm phone part={pagePart} project={project} setPage={props.setPage} onError={say} state={page} /></div>;
    if (tile === "rsvp" || pagePart) return <Open><RsvpPanel project={project} update={update} /></Open>;
    if (tile === "quiz") return <Open><QuizPanel project={project} update={update} /></Open>;
    if (tile === "guest") return <Open><GuestExperience project={project} update={update} /></Open>;
    if (tile === "language") return <LanguagePicker templateId={project.templateId} onChange={(id) => chooseTemplate(id, "language")} />;
    return (
      <div className="ps-fields">
        <div className="ps-shape" role="radiogroup" aria-label="Shape">
          {(["vertical", "horizontal"] as const).map((o) => (
            <button key={o} role="radio" aria-checked={project.orientation === o} className={project.orientation === o ? "on" : ""} onClick={() => update({ orientation: o })}>
              {o === "vertical" ? "Phone (upright)" : "TV (wide)"}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="lbl">
            <span>Speed</span>
            <em>{(main.total / project.speed / 1000).toFixed(0)} seconds</em>
          </span>
          <input className="range" type="range" min={0.7} max={1.4} step={0.05} value={project.speed} onChange={(e2) => update({ speed: +e2.target.value })} />
        </label>
        <button className="btn sm ghost" onClick={props.reset}>
          Start this design again
        </button>
      </div>
    );
  };

  const photoStep = steps.find((s) => s.id === "photo");
  return (
    <div ref={root} className={"ps" + (typing ? " typing" : "") + (full ? " full" : "") + (step === "more" && tile?.startsWith("page") ? " on-page" : "")}>
      <header className="ps-top">
        <Logo />
        {props.saved ? <small className="ps-saved">Saved on this phone</small> : null}
        <div className="ps-top-r">
          <button className="ps-link" onClick={getLink}>
            Get link
          </button>
          <button className="ps-dots" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            ⋯
          </button>
          {menu ? (
            <>
              <div className="menu-scrim" onClick={() => setMenu(false)} />
              <div className="menu" role="menu">
                <button role="menuitem" onClick={() => { setMenu(false); props.openGallery(); }}>
                  All designs
                </button>
                <Link role="menuitem" href="/">
                  Home
                </Link>
                <label role="menuitem">
                  <input type="file" accept="application/json" hidden onChange={(e) => { setMenu(false); if (e.target.files?.[0]) props.importJSON(e.target.files[0]); }} />
                  Open a saved project
                </label>
                {VIDEO_EXPORT ? (
                  <button role="menuitem" onClick={() => { setMenu(false); props.openExport(); }}>
                    Export MP4
                  </button>
                ) : null}
                <LegalLinks className="menu-legal" />
              </div>
            </>
          ) : null}
        </div>
      </header>

      {/* ---------- the invitation ---------- */}
      <main className="ps-canvas" ref={canvas} style={{ background: "linear-gradient(180deg, " + pal.bg2 + ", " + pal.bg + ")" }}>
        <div
          className="ps-touch"
          onPointerDown={(e) => {
            down.current = { x: e.clientX, y: e.clientY };
            if (typing) e.preventDefault(); // keep the keyboard
          }}
          onPointerUp={onUp}
          onClick={onTap}
          onPointerCancel={() => (down.current = null)}
        >
          {box.w ? (
            <div ref={art} className="ps-art" style={{ width: artW, height: artH, transform: "translate(" + ((box.w - artW) / 2).toFixed(1) + "px, " + top.toFixed(1) + "px)" }}>
              {/* Not <Stage>: that one measures its box a frame later, and the size is known here. */}
              <div className="stage-surface" style={{ width: W, height: H, transform: "scale(" + artW / W + ")", transformOrigin: "0 0" }}>
                <Frame project={project} template={tpl} theme={main.theme} scenes={main.scenes} slots={main.slots} total={main.total} T={Math.min(T, main.total)} height={full && tall ? H : undefined} playing={playing} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="ps-bars" aria-label="Scenes">
          {main.scenes.map((s, i) => (
            <button key={s.id} onClick={() => toScene(i)} aria-label={s.label} aria-current={i === active}>
              <i>
                <b style={{ width: (i < active ? 1 : i > active ? 0 : Math.max(0.04, Math.min(1, (T - main.slots[i].start) / s.duration))) * 100 + "%" }} />
              </i>
            </button>
          ))}
        </div>
        <button className="ps-round play" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
          <svg width="16" height="16" viewBox="0 0 14 14">
            <path d={playing ? "M2 1h3.5v12H2zM8.5 1H12v12H8.5z" : "M3 1 13 7 3 13z"} fill="currentColor" />
          </svg>
        </button>
        <button
          className="ps-round big"
          onClick={() => {
            setFull(!full);
            if (!full) {
              seek(0);
              setPlaying(true);
            }
          }}
          aria-label={full ? "Back to editing" : "Watch full screen"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d={full ? "M6 6l12 12M18 6L6 18" : "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"} />
          </svg>
        </button>
        {step === "design" && !full ? (
          <div className="ps-colours" role="radiogroup" aria-label="Colours">
            {tpl.palettes.map((p) => (
              <button key={p.id} role="radio" aria-checked={p.id === pal.id} aria-label={p.name} className={p.id === pal.id ? "on" : ""} onClick={() => update({ paletteId: p.id })}>
                <i style={{ background: "linear-gradient(135deg, " + p.bg + " 50%, " + p.accent + " 50%)" }} />
              </button>
            ))}
          </div>
        ) : null}
        {step === "design" && languages && !full ? (
          <button className="ps-lang" onClick={() => { setStep("more"); setTile("language"); }}>
            Language: {languageOptions(project.templateId).find((o) => o.id === project.templateId)?.label} ›
          </button>
        ) : null}
        {full || typing ? null : props.undecided && here === 0 ? (
          <button className="ps-lang" onClick={() => go("design")}>
            Change design ›
          </button>
        ) : hint && last && step !== "design" ? (
          <div className="ps-hint">Tap any words to change them</div>
        ) : null}
      </main>

      {/* ---------- one step at a time ---------- */}
      <section className="ps-panel" ref={panel} onFocus={onFocus} onBlur={onBlur} onKeyDown={onKeyDown} aria-label={now?.label ?? "More"}>
        {step === "design" ? (
          <>
            <Row className="ps-cats" keep={cat}>
              {cats.map((id) => (
                <button key={id} className={cat === id ? "on" : ""} onClick={() => setCat(id)}>
                  {id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label}
                </button>
              ))}
            </Row>
            <Row className="ps-designs" keep={cat + chosen}>
              {posters}
              <button className="all" onClick={props.openGallery}>
                <span>See all {DESIGNS.length}</span>
                &nbsp;
              </button>
            </Row>
          </>
        ) : step === "more" ? (
          tile ? (
            <>
              <div className="ps-head">
                <button onClick={() => { setTile(pagePart ? "page" : null); setTyping(false); }} aria-label="Back">
                  ‹
                </button>
                <b>{pagePart ? page.parts.find((x) => x.id === pagePart)?.title : tiles.find((x) => x.id === tile)?.title}</b>
                <button className="done" onClick={() => { setTile(pagePart ? "page" : null); setTyping(false); }}>
                  Done
                </button>
              </div>
              <div className="ps-scroll" key={tile}>
                {tileBody()}
                <MoreBelow />
              </div>
            </>
          ) : (
            <div className="ps-scroll">
              <div className="ps-tiles">
                {tiles.map((x) => (
                  <button
                    key={x.id}
                    className={x.wide ? "wide" : undefined}
                    onClick={() => {
                      setTile(x.id);
                      const first = extras.find((e) => e.id === x.id)?.fields[0];
                      if (first) showScene(first.key);
                    }}
                  >
                    <b>{x.title}</b>
                    <small>{x.note || "Add"}</small>
                  </button>
                ))}
              </div>
              <MoreBelow />
            </div>
          )
        ) : (
          <div className="ps-scroll" key={step}>
            <div className={"ps-fields " + step}>
              {step === "venue" && venueBox ? (
                <div data-field={venueBox[0].key} className="ps-f">
                  <VenueBox key={tpl.id} name={venueBox[0]} rest={venueBox[1]} project={project} defaults={tpl.defaults} set={setField} />
                </div>
              ) : (
                now?.fields.map(field)
              )}
            </div>
            {step === "names" && parents && !typing ? (
              <button className="ps-side" onClick={() => { setStep("more"); setTile(parents.id); showScene(parents.fields.find((f) => /parents$/i.test(f.key))!.key); }}>
                Parents&rsquo; names{parents.fields.some((f) => /parents$/i.test(f.key) && isExample(f.key, project, tpl.defaults)) ? " (now an example)" : " (optional)"} ›
              </button>
            ) : null}
            {last && photoStep?.optional && step !== "photo" && !isDone(photoStep) && !typing ? (
              <button className="ps-side" onClick={() => go("photo")}>
                Add a photo (optional) ›
              </button>
            ) : null}
            {last && canPage && !typing ? (
              <button className="ps-side page" onClick={() => { setSeePage(page.on); setStep("more"); setTile("page"); }}>
                {page.on ? <><b>See your {pageName(project).toLowerCase()}</b> (already made) ›</> : "Add your " + pageName(project).toLowerCase() + ": map, photos, RSVP ›"}
              </button>
            ) : null}
            <MoreBelow />
          </div>
        )}

        {step !== "more" ? (
          // Pressing the button must not close the keyboard first: the page would move and the tap would miss.
          <div className="ps-go" onPointerDown={(e) => typing && e.preventDefault()}>
            <button className="btn primary" onClick={() => {
              if (nextFn >= 0) {
                openEvent(nextFn);
                return (document.activeElement as HTMLElement | null)?.blur?.();
              }
              if (after) return go(after.id, true);
              (document.activeElement as HTMLElement | null)?.blur?.(); // or the dialog opens behind the keyboard
              setTyping(false);
              getLink();
            }}>
              {last ? linkLabel : step === "design" ? "Use this design" : "Next: " + (nextFn >= 0 ? events[nextFn].name || "next function" : after!.next)} →
            </button>
            {last ? (
              <>
                {examples.length ? (
                  <p>
                    Still an example:{" "}
                    {examples.map((x, i) => (
                      <React.Fragment key={x.label}>
                        {i ? ", " : ""}
                        <button onClick={x.open}>{x.label.toLowerCase()}</button>
                      </React.Fragment>
                    ))}
                  </p>
                ) : null}
                {PAYMENTS ? (
                  <p>
                    <PriceLine project={project} page={page.on} />
                  </p>
                ) : null}
                {typing ? null : <AgreeNote creating />}
              </>
            ) : null}
          </div>
        ) : null}
      </section>

      <nav className="ps-nav" aria-label="Steps">
        {[...steps, { id: "more" as const, label: "More" }].map((s) => (
          <button key={s.id} className={step === s.id ? "on" : ""} aria-current={step === s.id ? "step" : undefined} onClick={() => go(s.id)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {ICONS[s.id]}
            </svg>
            {s.label}
            {"fields" in s && s.id !== "design" && isDone(s) ? <i aria-label="done">✓</i> : null}
          </button>
        ))}
      </nav>
    </div>
  );
}

/** A panel of GuestPanels.tsx is a <details>; here its tile is already the heading, so it is simply open. */
function Open({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => ref.current?.querySelectorAll("details").forEach((d) => (d.open = true)));
  return (
    <div ref={ref} className="ps-open">
      {children}
    </div>
  );
}

const noteOf = (values: any[]) => String(values.find((v) => typeof v === "string" && v.trim()) ?? "").split("\n")[0].slice(0, 60);

/* ---------- finding words on the drawn invitation ---------- */
const squash = (s: string) => s.toLowerCase().replace(/[\s\u200b]+/g, "");

function* words(root: Element): Generator<{ node: Text; rect: DOMRect }> {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    if (!node.data.trim()) continue;
    const r = document.createRange();
    r.selectNodeContents(node);
    const rect = r.getBoundingClientRect();
    if (rect.width && rect.height) yield { node, rect };
  }
}

/** How far down the invitation (0..1) this text stands, or null when it is not on it now. */
function whereIs(art: Element, text: string): number | null {
  const want = squash(text.split("\n")[0]);
  if (!want) return null;
  const all = (art.querySelector(".stage-surface") ?? art).getBoundingClientRect();
  let best: { y: number; n: number } | null = null;
  for (const { node, rect } of words(art)) {
    const s = squash(node.data);
    if (!(want.includes(s) || s.includes(want))) continue;
    const n = Math.min(s.length, want.length);
    if (n >= Math.min(2, want.length) && (!best || n > best.n)) best = { y: (rect.top + rect.height / 2 - all.top) / all.height, n };
  }
  return best ? Math.max(0, Math.min(1, best.y)) : null;
}

/** The field whose words were tapped; "" = words that are no field's own text; null = no words there. */
function fieldAt(art: Element, x: number, y: number, data: Record<string, any>, inScene: (key: string) => boolean): string | null {
  const PAD = 14;
  let hit: Text | null = null, near = Infinity;
  for (const { node, rect } of words(art)) {
    if (x < rect.left - PAD || x > rect.right + PAD || y < rect.top - PAD || y > rect.bottom + PAD) continue;
    const far = Math.abs(y - (rect.top + rect.height / 2)) + Math.max(0, rect.left - x, x - rect.right);
    if (far < near) (near = far), (hit = node);
  }
  if (!hit) return null;
  const fields = Object.entries(data).filter((e): e is [string, string] => typeof e[1] === "string" && !!e[1].trim() && !/^\d{4}-\d\d-\d\d$|^\d\d:\d\d$/.test(e[1]));
  // Words are often split into pieces (one span per word or letter): climb until a parent's text is a whole field or line.
  let el: Element | null = hit.parentElement;
  for (let n = 0; el && el !== art && n < 7; n++, el = el.parentElement) {
    const s = squash(el.textContent ?? "");
    if (s.length > 160) break;
    const same = fields.filter(([, v]) => squash(v) === s || v.split("\n").some((l) => squash(l) === s));
    if (same.length) return (same.find(([k]) => inScene(k)) ?? same[0])[0];
  }
  const s = squash(hit.data);
  if (s.length > 2) {
    const has = fields.filter(([k, v]) => inScene(k) && squash(v).includes(s));
    if (has.length) return has[0][0];
  }
  return "";
}
