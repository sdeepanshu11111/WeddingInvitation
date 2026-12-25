import { isSampleValue, retiredSamples, sampleKeys, withFreshSamples, withoutMarks, withoutSamplePhones } from "./inviteDetails";
import { isEmpty, isMine, isUnsure, mark } from "./mine";
import { withNames, type StartNames } from "./project";
import { DATE_OF, fit, settle, splitVenue } from "./steps";
import { getTemplate } from "./templates";
import type { Asset, EventItem, Field, Project, Stash, TemplateDef } from "./types";
import { pageWanted, type PageOptions } from "./weddingPage";

/* Everything that changes a project in the studio, so that what the couple gave stays theirs (Project.mine, lib/mine.ts):
   a field filled in (setValue), names from the home page (putNames), a saved draft opened (opened), another design (moveTo),
   and the copy that leaves this device (forLink). */

type Data = Record<string, any>;
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const fieldsOf = (t: TemplateDef): Field[] => t.groups.flatMap((g) => g.fields);
const isPhoto = (v: any): v is Asset => !!v && typeof v === "object" && v.kind === "image" && !!v.src;

export function setValue(p: Project, key: string, value: unknown): Project {
  return settle(getTemplate(p.templateId), { ...p, data: { ...p.data, [key]: value }, mine: mark(p.mine, key, value) }, p);
}

/** Names typed before the studio (home hero, template page). They are theirs also when the design's example has the same one. */
export function putNames(p: Project, names: StartNames): Project {
  const t = getTemplate(p.templateId), blank = Object.fromEntries(fieldsOf(t).map((f) => [f.key, null]));
  const typed = Object.entries(withNames(t, blank, names)).filter(([, v]) => v);
  return settle(t, { ...p, data: { ...p.data, ...Object.fromEntries(typed) }, mine: typed.reduce((m, [k, v]) => mark(m, k, v), p.mine ?? []) }, p);
}

/* ---------- a saved draft ---------- */

/** What is theirs in a draft from before the list was kept: a value that is neither today's sample nor an older one. An older
    sample is "?" (lib/mine.ts); as the wedding date beside a venue of their own it is theirs, as it was before the list. */
function markOld(p: Project): Project {
  const { defaults } = getTemplate(p.templateId);
  const mine: string[] = [];
  const venue = !isEmpty(p.data.venueName) && !same(p.data.venueName, defaults.venueName);
  let data = p.data;
  for (const [k, v] of Object.entries(p.data)) {
    if (isEmpty(v) || same(v, defaults[k])) continue;
    if (k === "events" && Array.isArray(v) && Array.isArray(defaults[k])) {
      data = { ...data, [k]: v.map((e) => markOldEvent(e, defaults[k])) };
      if (!isSampleValue(k, v, defaults)) mine.push(k);
    } else mine.push(!isSampleValue(k, v, defaults) || (k === "weddingDate" && venue) ? k : "?" + k);
  }
  return { ...p, data, mine };
}

function markOldEvent(e: EventItem, samples: EventItem[]): EventItem {
  const s = samples.find((x) => x.name === e.name) ?? samples.find((x) => (x.date === e.date || retiredSamples(x.date).includes(e.date)) && x.venue === e.venue); // or renamed
  const mine: string[] = [];
  const date = !!e.date && e.date !== s?.date;
  if (date) mine.push(s && retiredSamples(s.date).includes(e.date) ? "?date" : "date");
  if (e.time && (date || e.time !== s?.time)) mine.push("time");
  if (e.venue && e.venue !== s?.venue) mine.push("venue");
  return { ...e, mine };
}

/** A draft or a project file, ready for the studio. What they wrote is never emptied: an old draft's line may be a
    stranger's or theirs, so the studio names it instead (steps.ts, leftovers). Only what is still the design's own is
    settled, as while typing: a sample reception goes once the date is theirs. */
export function opened(p: Project): Project {
  const t = getTemplate(p.templateId), q = Array.isArray(p.mine) ? p : markOld(p);
  const { sample: _, ...rest } = q; // a published copy's list; worked out again at Get link
  const next = { ...rest, data: withFreshSamples(q.data, q.mine, t.defaults) };
  return settle(t, { ...next, mine: q.mine!.filter((k) => k[0] !== "?" || same(next.data[k.slice(1)], q.data[k.slice(1)])) }, next);
}

/* ---------- another design ---------- */

const COUPLE: Record<string, "bride" | "groom"> = { brideName: "bride", nameA: "bride", groomName: "groom", nameB: "groom" };
/** True for them in every design that asks. */
const FACTS = ["brideParents", "groomParents", "hosts", "hashtag", "rsvpLine", "rsvp", "receptionDate", "receptionTime", "receptionVenue", "walimaDate", "walimaTime", "walimaVenue", "walimaAddress"];
const WHEN = ["weddingDate", "weddingTime", "muhurthamStart", "muhurthamEnd"];
const WHERE = ["venueName", "venueAddress", "venueCity"];
const VIDEO = "heroVideo";
const HANDLED = new Set([...Object.keys(COUPLE), ...FACTS, ...WHEN, ...WHERE, VIDEO, "events"]);

/** What of a field is theirs. A time beside a date they picked in this very design is theirs too: it was there to see
    (steps.ts, isExample). Beside a date that only came along from another design it is still that design's own. */
function isTheirs(p: Project, k: string): boolean {
  if (isEmpty(p.data[k])) return false;
  const date = DATE_OF[k], came = p.stash?.placed ?? {};
  return isMine(p.mine, k) || (!!date && isMine(p.mine, date) && !(date in came && same(came[date], p.data[date])));
}

/** The function a design is for. A New Year's party has a date and a place of its own, never the wedding's. */
const kindOf = (t: TemplateDef) => (/^(haldi|mehendi|sangeet|reception|engagement|new-year)$/.test(t.categories[0]) ? t.categories[0] : "wedding");
const KINDS: Record<string, RegExp> = { wedding: /wedding|phera|shaadi|vivah|nikah/i, haldi: /haldi/i, mehendi: /mehendi/i, sangeet: /sangeet/i, reception: /reception/i, engagement: /engagement/i };
const kindsOf = (e: EventItem) => Object.keys(KINDS).filter((k) => KINDS[k].test(e.name));
const PLACE_MAX = 50; // a function's venue is one line

const placeLine = (w: Data) => w.venue ?? fit([w.venueName, ...String(w.venueAddress ?? w.venueCity ?? "").split("\n")].filter(Boolean).join(", "), PLACE_MAX);
/** "MG Road\nAgra, UP" in a design that shows only the city: the last line, or its last piece. */
const cityOf = (address: string, max: number) => {
  const line = address.split("\n").filter(Boolean).pop() ?? "";
  return [line, line.split(",").pop()!.trim()].find((x) => x.length <= max);
};

/** What is theirs when they leave a design. Only what changed since they came into it is written down: what a design was
    merely given (a city out of an address, the wedding's date for a Haldi) never replaces what they typed. */
function leave(p: Project): Stash {
  const t = getTemplate(p.templateId), kind = kindOf(t), was = p.stash?.placed ?? {};
  const s: Stash = { facts: { ...p.stash?.facts }, at: { ...p.stash?.at }, events: p.stash?.events, photos: p.stash?.photos ?? [], words: { ...p.stash?.words }, placed: {} };
  const fields = fieldsOf(t).filter((f) => f.key in p.data), keys = new Set(fields.map((f) => f.key));
  const own = (k: string) => keys.has(k) && isTheirs(p, k);
  const cleared = (k: string) => k in was && keys.has(k) && !own(k);
  const changed = (k: string) => (own(k) && !(k in was && same(was[k], p.data[k]))) || cleared(k);
  const note = (into: Data, k: string, as = k) => {
    if (own(k)) into[as] = p.data[k];
    else if (cleared(k)) delete into[as];
  };

  for (const k of FACTS) if (changed(k)) note(s.facts, k);
  for (const k of Object.keys(COUPLE)) if (changed(k)) note(s.facts, k, kind === "new-year" ? "host" : COUPLE[k]);
  if (keys.has(VIDEO)) {
    if (isEmpty(p.data[VIDEO])) delete s.facts[VIDEO];
    else s.facts[VIDEO] = p.data[VIDEO];
  }

  if (keys.has("events")) {
    const items: EventItem[] = Array.isArray(p.data.events) ? p.data.events : [];
    const theirs = items.length > 0 && (isMine(p.mine, "events") || items.some((e) => e.mine?.some((k) => k[0] !== "?")));
    if (theirs && !same(items, was.events)) {
      s.events = items;
      for (const e of [...items].reverse()) // two of a kind: the first one counts
        for (const k of kindsOf(e)) {
          const old = (was.events as EventItem[] | undefined)?.find((x) => x.name === e.name);
          const rec: Data = { ...s.at[k] };
          if (isMine(e.mine, "date") && (!old || old.date !== e.date || old.time !== e.time)) Object.assign(rec, { weddingDate: e.date }, e.time ? { weddingTime: e.time } : null);
          if (isMine(e.mine, "venue") && old?.venue !== e.venue) {
            for (const x of WHERE) delete rec[x];
            rec.venue = e.venue;
          }
          s.at[k] = rec;
        }
    } else if (!theirs && "events" in was) s.events = undefined;
  } else {
    const when = WHEN.some(changed), where = WHERE.some(changed);
    if (when || where) {
      const rec: Data = { ...s.at[kind] };
      if (when) for (const k of WHEN) note(rec, k);
      if (where) {
        for (const k of [...WHERE, "venue"]) delete rec[k]; // the street belonged to the old place
        for (const k of WHERE) note(rec, k);
      }
      s.at[kind] = rec;
      // The same function in the list of functions, if there is one by now.
      const i = s.events?.findIndex((e) => KINDS[kind]?.test(e.name)) ?? -1;
      if (i >= 0) s.events = s.events!.map((e, n) => (n === i ? known(e, { ...(when ? rec : null), ...(where ? { venue: placeLine(rec) } : { venue: undefined }) }) : e));
    }
  }

  const photos = fields.flatMap((f) => p.data[f.key]).filter(isPhoto);
  s.photos = [...photos, ...s.photos].filter((x, i, all) => all.findIndex((y) => y.src === x.src) === i);

  // The rest belongs to this design (its title, closing line, dress code, a line taken out) and waits here for it.
  const words: Data = {}, mine: string[] = [];
  for (const f of fields) {
    const k = f.key, v = p.data[k];
    if (f.type === "image" || f.type === "gallery" || k === VIDEO) continue;
    if (HANDLED.has(k) && (own(k) || (k === "events" && s.events))) continue;
    if (!isMine(p.mine, k) && (same(v, t.defaults[k]) || typeof v === "boolean")) continue;
    words[k] = v;
    if (isMine(p.mine, k)) mine.push(k);
    if (isUnsure(p.mine, k)) mine.push("?" + k);
  }
  s.words[t.id] = { paletteId: p.paletteId, data: words, mine };
  return s;
}

/** A function with what they already said about it filled in. */
function known(e: EventItem, w: Data): EventItem {
  let mine = e.mine;
  const out = { ...e };
  for (const [k, v] of [["date", w.weddingDate], ["time", w.weddingDate && w.weddingTime], ["venue", w.venue]] as const)
    if (v) {
      out[k] = v;
      mine = mark(mine, k, v);
    }
  return mine ? { ...out, mine } : out;
}

/** Their invitation in another design: everything of theirs it can show goes along, what it cannot waits in the stash and
    comes back with a design that can. Looking around never costs them anything. */
export function moveTo(id: string, p: Project): Project {
  const from = getTemplate(p.templateId), t = getTemplate(id), kind = kindOf(t), s = leave(p);
  const fields = fieldsOf(t), field = new Map(fields.map((f) => [f.key, f]));
  const max = (k: string, none: number) => { const f = field.get(k); return (f && "max" in f && f.max) || none; };
  const before = s.words[t.id];
  const data: Data = { ...t.defaults, ...before?.data }, placed: Data = {};
  let mine: string[] = before?.mine ?? [];
  const put = (k: string, v: unknown) => {
    if (!field.has(k) || isEmpty(v)) return;
    data[k] = v;
    placed[k] = v;
    mine = mark(mine, k, v);
  };

  for (const k of FACTS) if (k !== "rsvp" || String(s.facts[k] ?? "").length <= max(k, 60)) put(k, s.facts[k]);
  const { bride, groom, host } = s.facts;
  if (kind === "new-year") put("nameA", host ?? bride);
  else {
    // "Riya & Kabir" or "The Mehta Family" signed a New Year's card; that is nobody's bride.
    const one = bride ?? (!groom && host && !/&|\band\b|famil/i.test(host) ? host : undefined);
    for (const k of Object.keys(COUPLE)) put(k, COUPLE[k] === "bride" ? one : groom);
  }

  // What the wedding page's list says about a function of this kind, for what no invitation of theirs said yet.
  const listed = (k: string): Data => {
    const all = p.page?.functions, f = Array.isArray(all) ? all.find((x) => typeof x?.name === "string" && KINDS[k]?.test(x.name)) : undefined;
    return f ? { ...(f.date ? { weddingDate: f.date, weddingTime: f.time } : null), venue: f.venue || undefined } : {};
  };

  if (field.has("events")) {
    const list = s.events ?? ((before?.data.events ?? t.defaults.events) as EventItem[]).map((e) => {
      const about = kindsOf(e).map((k) => s.at[k]).find((w) => w && (w.weddingDate || w.venueName || w.venue));
      return about ? known(e, { ...about, venue: placeLine(about) }) : e;
    });
    if (s.events || list.some((e) => e.mine?.some((k) => k[0] !== "?"))) {
      data.events = placed.events = list.slice(0, max("events", 8));
      if (s.events) mine = mark(mine, "events", list);
    }
  } else {
    // Nothing known about this function yet: what their page says of it, or the date and place of the one they come from.
    const here = s.at[kind] ?? {}, now = kind === "new-year" || kindOf(from) === "new-year" ? {} : theirPlace(p);
    const about = [here, listed(kind), now];
    const when = about.find((w) => w.weddingDate) ?? here;
    for (const k of WHEN) put(k, when[k]);
    const where = about.find((w) => w.venueName || w.venue) ?? here;
    const [name, rest] = where.venue ? splitVenue(where.venue, max("venueName", 40)) : [where.venueName, where.venueAddress ?? where.venueCity];
    put("venueName", name);
    put("venueAddress", rest);
    put("venueCity", where.venueCity ?? cityOf(rest ?? "", max("venueCity", 30)));
  }

  if (field.has(VIDEO)) {
    put(VIDEO, s.facts[VIDEO]);
    delete s.facts[VIDEO]; // a clip is large: kept once
  }
  // Photos fill the empty frames in order (one photo fills them all), albums take what they hold.
  const shown = new Set<Asset>();
  let n = 0;
  for (const f of fields) {
    if (!s.photos.length) break;
    if (f.type === "image") put(f.key, s.photos[n++ % s.photos.length]);
    if (f.type === "gallery") put(f.key, s.photos.slice(0, f.max));
    for (const x of [data[f.key]].flat()) if (isPhoto(x)) shown.add(x);
  }
  s.photos = s.photos.filter((x) => !shown.has(x));

  const next: Project = { ...p, templateId: t.id, paletteId: before?.paletteId ?? t.palettes[0].id, data, mine, stash: { ...s, placed } };
  return settle(t, next);
}

/** The date and place a single-function design holds, as far as they are theirs. */
function theirPlace(p: Project): Data {
  if (!("weddingDate" in p.data)) return {};
  return Object.fromEntries([...WHEN, ...WHERE].filter((k) => isTheirs(p, k)).map((k) => [k, p.data[k]]));
}

/* ---------- leaving this device ---------- */

/** Only what is on the invitation: no notes of who set what, nothing kept from other designs, no wedding page. For the video renderer. */
export function onlyInvite(p: Project): Project {
  const { mine: _, stash: __, page: ___, ...rest } = p;
  return { ...rest, data: Array.isArray(p.data.events) ? { ...p.data, events: withoutMarks(p.data.events) } : p.data };
}

/** The wedding page as guests get it: nothing while it is switched off or the design has none (the draft keeps it), and no
    function without a date or note without words, which guests would not see anyway. */
function pageForLink(p: Project): PageOptions | undefined {
  if (!pageWanted(p)) return undefined;
  const { functions, notes, ...page } = p.page ?? {};
  const said = (...v: unknown[]) => v.every((x) => typeof x === "string" && x.trim());
  // Asked once: what they wrote as the invitation's dress code is the page's too, until they say it differently there.
  const dress = isMine(p.mine, "dressCode") && !said(page.dress?.text) ? { dress: { ...page.dress, text: String(p.data.dressCode) } } : null;
  return { ...page, ...dress, on: true, functions: Array.isArray(functions) ? functions.filter((f) => said(f?.name, f?.date)) : [], notes: Array.isArray(notes) ? notes.filter((n) => said(n?.title, n?.text)) : [] };
}

/** What a link publishes, to public storage: only the invitation and its wedding page, without a leftover sample RSVP number,
    and with a note of the dates and places that are still the design's, so guests get no buttons for them. */
export function forLink(p: Project): Project {
  const q = onlyInvite(p), page = pageForLink(p);
  return { ...q, data: withoutSamplePhones(q.data), sample: sampleKeys(p, getTemplate(p.templateId).defaults), ...(page ? { page } : null) };
}

/** A project file to open again later: this design only. */
export function forFile(p: Project): Project {
  const { stash: _, ...rest } = p;
  return rest;
}
