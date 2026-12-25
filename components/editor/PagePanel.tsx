"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { forLink } from "@/lib/carry";
import { compressImage } from "@/lib/project";
import { mainFunction } from "@/lib/inviteDetails";
import { occasionOf } from "@/lib/occasion";
import { rsvpSetup } from "@/lib/rsvp";
import { fit, isDone, stepsFor } from "@/lib/steps";
import { getTemplate } from "@/lib/templates";
import type { Asset, Field, Project } from "@/lib/types";
import { PAGE_MAX, canHavePage, pageModel, pageName, pageWanted, pageWorth, type PageFunction, type PageNote, type PageOptions, type PagePatch } from "@/lib/weddingPage";
import { baseOf } from "@/lib/variants";
import { FieldInput } from "./Fields";
import { PagePreview } from "./PagePreview";
import { Row } from "./Scroll";

/* The studio's form for the wedding page (lib/weddingPage.ts). The page is there already, made from the invitation, so this
   says so, shows it ("See your page") and offers one subject at a time: a tile each on phones (PhoneStudio keeps which one
   is open, like its other tiles), a list that unfolds in the wide studio. The switch comes last: most never need it.
   Everything is optional; what a tile says comes from pageModel() of the copy a link would publish, so it never promises
   more than guests get. */

export type PagePart = "welcome" | "functions" | "dress" | "story" | "photos" | "notes" | "rsvp";
/** Merged into the page as it is by then: a photo that took a second to shrink must not undo what was typed meanwhile. */
type SetPage = (patch: PagePatch) => void;
type Props = { project: Project; setPage: SetPage; onError: (m: string) => void };

const arr = <T,>(v: T[] | undefined): T[] => (Array.isArray(v) ? v : []);
// A project file may hold anything.
const functionsOf = (o: PageOptions) => arr(o.functions).filter((f) => typeof f?.name === "string");
const notesOf = (o: PageOptions) => arr(o.notes).filter((n) => typeof n?.title === "string" && typeof n.text === "string");
const wordsOf = (v: unknown) => (typeof v === "string" ? v : "");
const utc = (v: string) => Date.parse(v + "T00:00:00Z");
const day = (v: string) => new Date(utc(v)).getUTCDate() + " " + "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[new Date(utc(v)).getUTCMonth()];
const later = (v: string, n: number) => new Date(utc(v) + n * 864e5).toISOString().slice(0, 10);
const cut = (s?: string) => (s ?? "").split("\n")[0].slice(0, 60);

export type PageState = {
  on: boolean;
  parts: { id: PagePart; title: string; note: string; done: boolean; todo?: boolean }[]; // todo: something in it is not finished, so guests do not get that
  added: number;
  /** What the invitation itself already gives the page, and what it cannot give yet. */
  has: string[];
  lacks: string[];
  /** Guests get no page yet: no date of theirs and nothing written. */
  empty: boolean;
  /** Under its name on a tile. */
  line: string;
  main: { name: string; date?: string; place?: string };
  /** The functions the invitation itself puts on the page. */
  shown: { name: string; date: string }[];
};

/** What guests would find on the page right now. */
export function pageState(project: Project): PageState {
  const t = getTemplate(project.templateId), o = project.page ?? {};
  const p = forLink({ ...project, page: { ...o, on: true } }), m = pageModel(p);
  const { steps } = stepsFor(t);
  const known = steps.filter((s) => /^(names|date|venue|events)$/.test(s.id));
  const own = p.page?.functions ?? [], noText = notesOf(o).length - m.notes.length;
  const undated = functionsOf(o).filter((f) => !f.date).map((f) => f.name.trim() || "A new function");
  const rsvp = rsvpSetup(p);
  const party = !!occasionOf(t.id), ofInvite = m.events.filter((e) => !own.some((f) => f.name.trim() === e.name && f.date === e.date));
  const name = mainFunction(t.id, project.data), free = functionsFor(t.communities, name, ofInvite);
  const all: PageState["parts"] = [
    { id: "functions", title: "Functions", done: own.length > 0, todo: undated.length > 0, note: undated.length ? (undated.length > 1 ? undated.length + " functions need a date" : undated[0] + " needs a date") : own.map((f) => f.name.trim()).join(", ") || free.slice(0, 3).join(", ") + "…" },
    { id: "photos", title: "Photos", done: m.photos.length > 0, note: arr(o.photos).length ? m.photos.length + " of " + PAGE_MAX.photos : m.photos.length ? "From your invitation" : "Up to " + PAGE_MAX.photos },
    { id: "dress", title: "Dress code", done: !!m.dress, note: cut(m.dress?.text) || (m.dress ? m.dress.colours.length + (m.dress.colours.length > 1 ? " colours" : " colour") : "What to wear") },
    { id: "rsvp", title: "RSVP", done: !!rsvp, note: rsvp ? (rsvp.mode === "form" ? "A short form" : "On WhatsApp") : project.rsvp?.mode === "off" ? "Off" : "Add a mobile number" },
    { id: "story", title: "Your story", done: !!m.story, note: cut(m.story) || "How you two met" },
    { id: "notes", title: "Good to know", done: m.notes.length > 0, todo: noText > 0, note: noText > 0 ? noText + (noText > 1 ? " notes are" : " note is") + " still empty" : m.notes.map((n) => n.title).join(", ") || "Stay, parking, travel" },
    { id: "welcome", title: "Welcome note", done: !!m.welcome, note: cut(m.welcome) || "A line to your guests" },
  ];
  // A design with a list of functions has them all there already; a New Year's party has no Haldi and no love story.
  const parts = all.filter((x) => (x.id === "functions" ? functionsOf(o).length > 0 || !(party || steps.some((s) => s.id === "events")) : x.id !== "story" || !party || x.done));
  const place = p.sample?.includes("venueName") ? "" : [p.data.venueName, ...String(p.data.venueAddress ?? p.data.venueCity ?? "").split("\n")].filter(Boolean).join(", ");
  const label = (s: (typeof known)[number]) => s.label.toLowerCase();
  const on = pageWanted(project), added = parts.filter((x) => x.done);
  return {
    on,
    parts,
    added: added.length,
    has: known.filter((s) => isDone(s, project, t.defaults)).map(label),
    lacks: known.filter((s) => !isDone(s, project, t.defaults)).map(label),
    empty: !pageWorth(p),
    line: !on ? "Off. Guests get the invitation only" : added.length ? "On it: " + added.map((x) => x.title.toLowerCase()).join(", ") : "Already there. Add photos, dress code and more",
    main: { name, date: m.date, place: fit(place, PAGE_MAX.venue) },
    shown: ofInvite,
  };
}

/** The page over the studio. Android's Back closes it, as "Done" does. */
function useSee(templateId: string, pause: () => void, atOnce?: boolean) {
  const [see, setSee] = useState(false);
  const open = () => {
    pause(); // the invitation, and its song, would play on underneath
    track("page_part_opened", { template_id: templateId, part: "preview" });
    window.history.pushState({ ...window.history.state, pagePreview: true }, "");
    setSee(true);
  };
  const first = useRef(atOnce);
  useEffect(() => {
    if (first.current) open();
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!see) return;
    const back = () => setSee(false);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [see]);
  return { see, open, close: () => (window.history.state?.pagePreview ? window.history.back() : setSee(false)) };
}

/** What is on the page, and the switch. `part`: the subject open below its line (wide studio); phones leave it out.
    `seeNow`: they asked to see the page, so it opens over this panel. */
export function PagePanel({ project, setPage, onError, state, phone, part, open, pause, seeNow }: Props & { state: PageState; phone?: boolean; part?: PagePart | null; open: (part: PagePart) => void; pause: () => void; seeNow?: boolean }) {
  const { see, open: openSee, close } = useSee(project.templateId, pause, seeNow);
  if (!canHavePage(project.templateId))
    return (
      <p className="wp-say">
        This design is a greeting card, so guests get the card only. What you wrote for a page is kept, and is back as soon as you choose an invitation.
      </p>
    );
  const { on, parts, has, lacks } = state, name = pageName(project);
  const go = (id: PagePart) => {
    if (part !== id) track("page_part_opened", { template_id: project.templateId, part: id });
    open(id);
  };
  return (
    <div className="wp">
      {on ? (
        <>
          <p className="wp-say" role="status">
            <b>Your page is already made.</b> Guests scroll down to it after your invitation.{" "}
            {has.length ? "It has your " + and(has) + "." : ""}{lacks.length ? " Your " + and(lacks) + (has.length ? " will" : "") + " come from the invitation once you fill " + (lacks.length > 1 || lacks[0].endsWith("s") ? "them" : "it") + " in there." : " Add more only if you like."}
          </p>
          <button type="button" className="wp-see" onClick={openSee}>
            See your page
          </button>
          {see ? <PagePreview project={project} name={name} empty={state.empty} onClose={close} /> : null}
          <div className={phone ? "ps-tiles wp-parts" : "wp-parts wide"}>
            {parts.map((x) => (
              <React.Fragment key={x.id}>
                <button type="button" className={x.todo ? "todo" : x.done ? "done" : ""} aria-expanded={phone ? undefined : part === x.id} onClick={() => go(x.id)}>
                  <b>
                    {x.title}
                    {x.done && !x.todo ? <i aria-label="added">✓</i> : null}
                  </b>
                  <small>{x.note}</small>
                </button>
                {!phone && part === x.id ? (
                  <div className="wp-body">
                    <PagePartForm part={x.id} project={project} setPage={setPage} onError={onError} state={state} />
                  </div>
                ) : null}
              </React.Fragment>
            ))}
          </div>
          <p className="wp-foot">What you leave empty is simply not on the page.</p>
        </>
      ) : null}
      <button type="button" role="switch" aria-checked={on} className="wp-switch" onClick={() => setPage({ on: !on })}>
        <span>
          <b>{on ? name + " is on" : "Add your " + name.toLowerCase()}</b>
          <small>{on ? "Switch it off and guests get the invitation only." : "Guests scroll down to it after your invitation: dates, map, photos and RSVP in one place. It costs nothing more."}</small>
        </span>
        <i className={"switch" + (on ? " on" : "")} aria-hidden />
      </button>
      {!on && project.page && parts.some((x) => x.done && x.id !== "rsvp") ? <p className="wp-say">What you wrote for it is kept.</p> : null}
    </div>
  );
}
const and = (x: string[]) => (x.length > 1 ? x.slice(0, -1).join(", ") + " and " : "") + x[x.length - 1];

/** One subject's boxes. RSVP has a panel of its own (GuestPanels.tsx). */
export function PagePartForm({ part, project, setPage, onError, state, phone }: Props & { part: PagePart; state: PageState; phone?: boolean }) {
  const o = project.page ?? {};
  const box = (f: Field, value: unknown, set: (v: any) => void) => (
    <div className="ps-f">
      <FieldInput field={f} value={value} set={(_, v) => set(v)} onError={onError} phone={phone} />
    </div>
  );
  if (part === "welcome")
    return (
      <>
        {box({ key: "welcome", type: "textarea", label: "Your words to the guests", max: PAGE_MAX.welcome, placeholder: "e.g. Two families, one lake and three evenings together. We would be so happy to have you with us." }, wordsOf(o.welcome), (v) => setPage({ welcome: v }))}
        {wordsOf(o.welcome).trim() ? null : (
          <Chips label="Or tap one of these" items={occasionOf(project.templateId) ? PARTY_WELCOMES : WELCOMES} onPick={(v) => setPage({ welcome: v })} />
        )}
      </>
    );
  if (part === "story")
    return (
      <>
        {box({ key: "story", type: "textarea", label: "Your story", max: PAGE_MAX.story, placeholder: "e.g. We met at a friend’s wedding in Jaipur, both looking for the same cup of chai…" }, wordsOf(o.story), (v) => setPage({ story: v }))}
        <p className="wp-hint">Three lines are enough: where you met, who asked, what you look forward to.</p>
      </>
    );
  if (part === "functions") return <Functions items={functionsOf(o)} put={(functions) => setPage({ functions })} state={state} communities={getTemplate(project.templateId).communities} box={box} />;
  if (part === "notes") return <Notes items={notesOf(o)} put={(notes) => setPage({ notes })} box={box} />;
  if (part === "dress") return <Dress onInvite={wordsOf(project.data.dressCode).trim() && !wordsOf(o.dress?.text).trim() ? pageModel(forLink(project)).dress?.text : undefined} value={o.dress ?? {}} put={(dress) => setPage({ dress })} box={box} />;
  if (part === "photos") return <Photos items={arr(o.photos).filter((x) => typeof x?.src === "string")} put={(photos) => setPage({ photos })} addOne={(a) => setPage((o) => { const has = arr(o.photos); return has.some((x) => x?.src === a.src) ? {} : { photos: [...has, a].slice(0, PAGE_MAX.photos) }; })} project={project} onError={onError} />;
  return null;
}
type Box = (f: Field, value: unknown, set: (v: any) => void) => React.ReactNode;

const PARTY_WELCOMES = ["We can’t wait to celebrate with you.", "Come hungry, come early, and bring your dancing shoes."];
const WELCOMES = ["We can’t wait to celebrate with you.", "Your blessings mean the world to us. Please come.", "Come hungry, come early, and bring your dancing shoes."];

function Chips({ label, items, onPick }: { label?: string; items: string[]; onPick: (v: string) => void }) {
  return (
    <div className="wp-chips">
      {label ? <span>{label}</span> : null}
      {items.map((x) => (
        <button type="button" key={x} className="chip add-chip" onClick={() => onPick(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}

/** One of a list at a time, as the functions of an invitation are edited; `at` = names.length: adding one. */
function Tabs({ names, at, open, max }: { names: string[]; at: number; open: (i: number) => void; max: number }) {
  if (!names.length) return null;
  return (
    <Row className="event-tabs" keep={at + "/" + names.length}>
      {names.map((n, i) => (
        <button type="button" key={i} className={i === at ? "on" : ""} aria-pressed={i === at} onClick={() => open(i)}>
          {n}
        </button>
      ))}
      {names.length < max ? (
        <button type="button" className={"add" + (at >= names.length ? " on" : "")} onClick={() => open(names.length)}>
          + Add
        </button>
      ) : null}
    </Row>
  );
}

/* ---------------- functions ---------------- */

/** The functions a family like theirs has, without what the page has already. A Haldi's page may want the wedding too. */
function functionsFor(communities: string[], main: string, there: { name: string }[]): string[] {
  const taken = [main, ...there.map((x) => x.name)], wedding = !/^(haldi|mehendi|sangeet|reception|engagement)\b/i.test(main);
  const only = communities.length === 1 ? communities[0] : "";
  const list = only === "muslim" ? ["Mehendi", "Haldi", "Sangeet", "Walima", "Engagement"] : only === "christian" ? ["Engagement", "Mehendi", "Sangeet", "Reception", "Cocktail"] : ["Haldi", "Mehendi", "Sangeet", "Reception", "Engagement", "Cocktail"];
  return [...(wedding ? [] : ["Wedding"]), ...list].filter((n) => !taken.some((x) => x.toLowerCase().includes(n.toLowerCase())));
}

function Functions({ items, put, state, communities, box }: { items: PageFunction[]; put: (v: PageFunction[]) => void; state: PageState; communities: string[]; box: Box }) {
  const { main, shown } = state;
  const [now, setAt] = useState(() => (items.length ? Math.max(0, items.findIndex((f) => !f.date)) : 0));
  const at = Math.min(now, items.length), f = items[at];
  const patch = (p: Partial<PageFunction>) => put(items.map((x, i) => (i === at ? { ...x, ...p } : x)));
  // No date and no place go in by themselves: an empty box is asked again, a wrong date is sent to 300 guests.
  const add = (name: string) => {
    setAt(items.length);
    put([...items, { name, date: "" }]);
  };
  const places = [...new Set([main.place, ...items.filter((x) => x !== f).map((x) => x.venue?.trim())])].filter((x): x is string => !!x).slice(0, 3);
  const free = functionsFor(communities, main.name, [...shown, ...items]);
  return (
    <>
      <Tabs names={items.map((x) => x.name.trim() || "New function")} at={at} open={setAt} max={PAGE_MAX.functions} />
      {!f ? (
        items.length < PAGE_MAX.functions ? (
          <>
            <Chips label="Which one would you like to add?" items={[...free.map((n) => "+ " + n), "+ Another one"]} onPick={(x) => add(x === "+ Another one" ? "" : x.slice(2))} />
            <p className="wp-hint">
              {shown.length ? "Already on the page, from your invitation: " + shown.map((e) => e.name + ", " + day(e.date)).join("; ") + "." : "The " + main.name.toLowerCase() + " itself comes from your invitation, once its date is in there."}
            </p>
          </>
        ) : null
      ) : (
        <>
          {box({ key: "name", type: "text", label: "Function", max: PAGE_MAX.name, placeholder: "e.g. Haldi" }, f.name, (name) => patch({ name }))}
          <div className="row2">
            {box({ key: "date", type: "date", label: "Date" }, f.date, (date) => patch({ date }))}
            {box({ key: "time", type: "time", label: "Time" }, f.time ?? "", (time) => patch({ time }))}
          </div>
          {f.date ? null : (
            <>
              {main.date ? (
                <div className="wp-chips">
                  {([["2 days before", -2], ["Day before", -1], ["Same day", 0], ["Day after", 1]] as const).map(([label, n]) => (
                    <button type="button" key={n} className="chip add-chip" onClick={() => patch({ date: later(main.date!, n) })}>
                      {label}, {day(later(main.date!, n))}
                    </button>
                  ))}
                </div>
              ) : null}
              <p className="wp-hint warn">Guests see {f.name.trim() || "it"} once it has a date.</p>
            </>
          )}
          {box({ key: "venue", type: "text", label: "Place", max: PAGE_MAX.venue, placeholder: "e.g. Garden Courtyard, Lake Palace" }, f.venue ?? "", (venue) => patch({ venue }))}
          {f.venue?.trim() || !places.length ? null : (
            <div className="wp-chips">
              {places.map((x) => (
                <button type="button" key={x} className="chip add-chip same" onClick={() => patch({ venue: x })}>
                  Same place: {x}
                </button>
              ))}
            </div>
          )}
          {box({ key: "dress", type: "text", label: "What to wear (optional)", max: PAGE_MAX.functionDress, placeholder: "e.g. Yellow, and nothing you mind staining" }, f.dress ?? "", (dress) => patch({ dress }))}
          <button type="button" className="wp-remove" onClick={() => { put(items.filter((_, i) => i !== at)); setAt(Math.max(0, at - 1)); }}>
            Remove {f.name.trim() || "this function"}
          </button>
        </>
      )}
    </>
  );
}

/* ---------------- dress code ---------------- */

const COLOURS: [name: string, hex: string][] = [
  ["Haldi yellow", "#F6C945"], ["Marigold", "#EE9B1C"], ["Kesar", "#D9622B"], ["Sindoor red", "#B01E2E"], ["Maroon", "#6E1423"], ["Rani pink", "#C2185B"], ["Coral", "#EE7F6D"],
  ["Peach", "#F6B99A"], ["Blush pink", "#F0C3C6"], ["Lavender", "#B9A5D3"], ["Jamun purple", "#4B2450"], ["Navy blue", "#1B2A52"], ["Royal blue", "#2747A3"], ["Powder blue", "#A9C6DD"],
  ["Peacock blue", "#0E6F7C"], ["Bottle green", "#1F5C4A"], ["Mehendi green", "#6B7B2C"], ["Pista green", "#B5D0A0"], ["Gold", "#C9A24A"], ["Champagne", "#E6D2AC"], ["Ivory", "#FBF4E4"],
];
const nameOf = (hex: string) => COLOURS.find(([, h]) => h.toLowerCase() === hex.toLowerCase())?.[0] ?? "Your colour";

function Dress({ value, onInvite, put, box }: { onInvite?: string; value: NonNullable<PageOptions["dress"]>; put: (v: PageOptions["dress"]) => void; box: Box }) {
  const chosen = arr(value.colours).filter((c) => typeof c === "string"), full = chosen.length >= PAGE_MAX.colours;
  const has = (hex: string) => chosen.some((c) => c.toLowerCase() === hex.toLowerCase());
  const tap = (hex: string) => {
    if (has(hex)) put({ ...value, colours: chosen.filter((c) => c.toLowerCase() !== hex.toLowerCase()) });
    else if (!full) put({ ...value, colours: [...chosen, hex] });
  };
  // A colour from elsewhere (an older palette, a project file) can still be taken out.
  const all = [...COLOURS, ...chosen.filter((c) => nameOf(c) === "Your colour").map((c): [string, string] => ["Your colour", c])];
  return (
    <>
      <div className="field">
        <div className="lbl">
          <span>Colours to wear</span>
          <em>{chosen.length}/{PAGE_MAX.colours}</em>
        </div>
        <div className="wp-colours">
          {all.map(([name, hex]) => (
            <button type="button" key={name + hex} aria-pressed={has(hex)} aria-label={name} title={name} disabled={full && !has(hex)} className={has(hex) ? "on" : ""} onClick={() => tap(hex)}>
              <i style={{ background: hex }} />
            </button>
          ))}
        </div>
        <p className="wp-hint" role="status">
          {chosen.length ? chosen.map(nameOf).join(", ") + (full ? ". That is the most; tap one to take it out." : "") : "Tap up to " + PAGE_MAX.colours + ". Guests see them side by side."}
        </p>
      </div>
      {box({ key: "text", type: "textarea", label: "In words (optional)", max: PAGE_MAX.dress, placeholder: "e.g. Festive Indian wear. Evenings by the lake are cool, so bring a shawl." }, wordsOf(value.text), (text) => put({ ...value, text }))}
      {onInvite ? <p className="wp-hint">Until you write here, the page says what is on your invitation: “{onInvite}”.</p> : null}
    </>
  );
}

/* ---------------- photos ---------------- */

/* Smaller than the invitation's own photo (Fields.tsx): eight of them stand on one page that opens on mobile data. */
const EDGE = 1280, QUALITY = 0.8;

function Photos({ items, put, addOne, project, onError }: { items: Asset[]; put: (v: Asset[]) => void; addOne: (a: Asset) => void; project: Project; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(0);
  const max = PAGE_MAX.photos;
  const invite = project.data.photo as Asset | null | undefined;
  const add = async (files: File[]) => {
    const some = files.slice(0, max - items.length);
    if (!some.length) return;
    let failed = 0;
    setBusy(some.length);
    for (const f of some) {
      try {
        const src = await compressImage(f, EDGE, QUALITY);
        addOne({ src, name: f.name, kind: "image" }); // to the list as it is by then: they may have left this form and come back
      } catch {
        failed++; // a clip, or a format this browser cannot read
      }
      setBusy((n) => n - 1);
    }
    if (failed) onError(failed > 1 ? failed + " files could not be read as photos." : "One file could not be read as a photo.");
    else if (files.length > some.length) onError("The page holds " + max + " photos. The first " + some.length + " were added.");
  };
  const move = (i: number, d: number) => {
    const next = items.slice();
    if (!next[i + d]) return;
    [next[i], next[i + d]] = [next[i + d], next[i]];
    put(next);
  };
  const input = <input type="file" accept="image/*" multiple hidden disabled={busy > 0} onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />;
  return (
    <div className="field">
      {items.length || busy ? (
        <div className="gallery">
          {items.map((a, i) => (
            <div className="g" key={a.src.slice(-60) + i}>
              <img src={a.src} alt={"Photo " + (i + 1)} />
              <span className="n">{i + 1}</span>
              <div className="ctl">
                <button type="button" aria-label="Move earlier" onClick={() => move(i, -1)}>←</button>
                <button type="button" aria-label={"Remove photo " + (i + 1)} onClick={() => put(items.filter((_, k) => k !== i))}>✕</button>
                <button type="button" aria-label="Move later" onClick={() => move(i, 1)}>→</button>
              </div>
            </div>
          ))}
          {items.length < max ? (
            <label className="add" aria-label="Add photos">
              {input}
              {busy ? "…" : "+"}
            </label>
          ) : null}
        </div>
      ) : (
        <label className="drop">
          {input}+ Choose photos
        </label>
      )}
      {invite?.src && items.length && items.length < max && !items.some((x) => x.src === invite.src) ? (
        <Chips items={["+ The photo from your invitation"]} onPick={() => put([invite, ...items])} />
      ) : null}
      <p className="wp-hint" role="status">
        {busy ? "Getting " + busy + (busy > 1 ? " photos" : " photo") + " ready…" : items.length ? items.length + " of " + max + ". The first one stands beside your story." : invite?.src ? "Until you add some, the page shows the photo from your invitation." : "Up to " + max + ". The first one stands beside your story."}
      </p>
    </div>
  );
}

/* ---------------- good to know ---------------- */

const NOTES: [title: string, hint: string][] = [
  ["Where to stay", "e.g. Rooms are held for our guests at Hotel Lakend until 15 November. Mention our names when you call."],
  ["Parking", "e.g. Valet at the main gate. Coming by coach? Use the back entrance."],
  ["How to reach", "e.g. The airport is 40 minutes away. Tell us your flight and a car will be waiting."],
];

function Notes({ items, put, box }: { items: PageNote[]; put: (v: PageNote[]) => void; box: Box }) {
  const [now, setAt] = useState(() => (items.length ? Math.max(0, items.findIndex((n) => !n.text.trim())) : 0));
  const at = Math.min(now, items.length), n = items[at];
  const patch = (p: Partial<PageNote>) => put(items.map((x, i) => (i === at ? { ...x, ...p } : x)));
  const add = (title: string) => {
    setAt(items.length);
    put([...items, { title, text: "" }]);
  };
  const free = NOTES.map(([t]) => t).filter((t) => !items.some((x) => x.title.trim().toLowerCase() === t.toLowerCase()));
  return (
    <>
      <Tabs names={items.map((x) => x.title.trim() || "New note")} at={at} open={setAt} max={PAGE_MAX.notes} />
      {!n ? (
        <Chips label="What do your guests ask you about?" items={[...free.map((t) => "+ " + t), "+ Something else"]} onPick={(x) => add(x === "+ Something else" ? "" : x.slice(2))} />
      ) : (
        <>
          {box({ key: "title", type: "text", label: "Heading", max: PAGE_MAX.noteTitle, placeholder: "e.g. Children" }, n.title, (title) => patch({ title }))}
          {box({ key: "text", type: "textarea", label: "What guests should know", max: PAGE_MAX.note, placeholder: NOTES.find(([t]) => t === n.title)?.[1] ?? "e.g. A play room with nannies is open all evening." }, n.text, (text) => patch({ text }))}
          {n.text.trim() && n.title.trim() ? null : <p className="wp-hint warn">Guests see it once {n.text.trim() ? "it has a heading" : "you have written a line"}.</p>}
          <button type="button" className="wp-remove" onClick={() => { put(items.filter((_, i) => i !== at)); setAt(Math.max(0, at - 1)); }}>
            Remove {n.title.trim() || "this note"}
          </button>
        </>
      )}
    </>
  );
}

/* ---------------- the wide studio ---------------- */

/** A group in the right column, open from the start. RSVP is a group of its own there: its line leads to it. */
export function PageGroup({ toRsvp, pause, ...props }: Props & { toRsvp: () => void; pause: () => void }) {
  const { project } = props;
  const [part, setPart] = useState<PagePart | null>(null);
  const state = useMemo(() => pageState(project), [project]);
  const can = canHavePage(project.templateId);
  if (!can && !project.page) return null;
  return (
    <details className="group" open>
      <summary>
        <span>
          {can ? pageName(project) : "Wedding page"} <small className="wp-count">{!can ? "not in this design" : state.on ? "included" : "off"}</small>
        </span>
      </summary>
      <div className="group-body">
        <PagePanel {...props} pause={pause} state={state} part={part} open={(id) => (id === "rsvp" ? toRsvp() : setPart(part === id ? null : id))} />
      </div>
    </details>
  );
}
