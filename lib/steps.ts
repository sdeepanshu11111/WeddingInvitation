import { isMine, isUnsure } from "./mine";
import type { EventItem, Field, FieldGroup, Project, TemplateDef } from "./types";
import { baseOf } from "./variants";

/* The phone studio (components/editor/PhoneStudio.tsx) asks for one thing at a time. Which step a form field belongs to
   follows from its key (the designs share their field names) or its type; whatever is left over is under "More", by the
   design's own groups. So every design, old and new, gets the same few steps without listing them itself. */

export type StepId = "design" | "names" | "words" | "events" | "date" | "venue" | "photo" | "more";
/** optional: reached from its tab or a link, never by "Next" (a photo is nice to have; names, date and venue are the invite). */
export type Step = { id: StepId; label: string; next: string; fields: Field[]; optional?: boolean };
/** One tile under "More": the fields of a group that no step asks for. */
export type Extra = { id: string; title: string; fields: Field[] };

export const NAMES = /^(brideName|groomName|nameA|nameB)$/;
const DATE = /^(weddingDate|weddingTime|muhurthamStart|muhurthamEnd)$/;
const VENUE = /^(venueName|venueAddress|venueCity)$/;
const WORDS = /^(message|list|details)$/; // the New Year designs: what the card says, or the party's details
const PARENTS = /parents$|^hosts$|^honorifics$|^(groom|bride)Title$/i;

function stepOf(f: Field): StepId | null {
  if (f.type === "image" || f.type === "gallery" || f.type === "video") return "photo";
  if (f.type === "events") return "events";
  if (NAMES.test(f.key)) return "names";
  if (DATE.test(f.key)) return "date";
  if (VENUE.test(f.key)) return "venue";
  return null;
}

const TEXT: Record<Exclude<StepId, "design" | "more">, [label: string, next: string]> = {
  names: ["Names", "your names"],
  words: ["Message", "your message"],
  events: ["Functions", "your functions"],
  date: ["Date", "the date"],
  venue: ["Venue", "the venue"],
  photo: ["Photo", "your photos"],
};

export function stepsFor(t: TemplateDef): { steps: Step[]; extras: Extra[] } {
  const newYear = t.categories[0] === "new-year";
  const by = new Map<StepId, Field[]>();
  const extras: Extra[] = [];
  for (const g of t.groups as FieldGroup[]) {
    const rest: Field[] = [];
    for (const f of g.fields) {
      const s = newYear && WORDS.test(f.key) ? "words" : stepOf(f);
      if (s) by.set(s, [...(by.get(s) ?? []), f]);
      else rest.push(f);
    }
    if (!rest.length) continue;
    const parents = rest.every((f) => PARENTS.test(f.key));
    extras.push({ id: "x-" + g.title, title: parents ? "Parents & family" : rest.length === 1 ? rest[0].label : g.title, fields: rest });
  }
  const steps: Step[] = [{ id: "design", label: "Design", next: "", fields: [] }];
  for (const id of ["names", "words", "events", "date", "venue", "photo"] as const) {
    const fields = by.get(id);
    // A design built around photos or a clip (Polaroid, Cinematic Reel) does ask for them.
    if (fields) steps.push({ id, label: TEXT[id][0], next: TEXT[id][1], fields, ...(id === "photo" && fields[0].type === "image" ? { optional: true } : null) });
  }
  return { steps, extras };
}

/** Fields whose sample is somebody else's fact: shown as a hint in an empty box, not as text to delete first. */
export const isFact = (key: string) => NAMES.test(key) || VENUE.test(key) || /parents$/i.test(key) || /^(reception|walima)(Venue|Address)$/.test(key);

type Data = Record<string, any>;
/** A project, or as much of one as says what is theirs (lib/mine.ts). */
export type Held = Pick<Project, "data" | "mine">;
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
/** Something stands there and the couple did not put it there: it is still the design's own example. */
const sampled = (key: string, p: Held, defaults: Data) => !!defaults[key] && !!p.data[key] && !isMine(p.mine, key) && same(p.data[key], defaults[key]);

/** Not theirs yet, so its box is shown empty. The time is an example only while the date is one: once the date is
    picked, 7 pm beside it may well be right, and it is there to see. */
export function isExample(key: string, p: Held, defaults: Data): boolean {
  const date = DATE_OF[key];
  if (date && !isExample(date, p, defaults)) return false;
  // The 31st of a New Year's party is real, whoever put it there.
  return sampled(key, p, defaults) && !(key === "weddingDate" && p.data.weddingDate.endsWith("-12-31"));
}
/** The date each time stands beside. */
export const DATE_OF: Record<string, string> = { weddingTime: "weddingDate", muhurthamStart: "weddingDate", muhurthamEnd: "weddingDate", receptionTime: "receptionDate", walimaTime: "walimaDate" };

const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};

/** What a function still shows of the design's example, by its own marks; `was`: the design's function of that name. */
export function eventSample(e: EventItem, samples: unknown) {
  const example = (k: "date" | "time" | "venue") => !!e[k] && !isMine(e.mine, k) && !isUnsure(e.mine, k);
  const date = example("date");
  return { date, time: date && example("time"), venue: example("venue"), was: (Array.isArray(samples) ? (samples as EventItem[]) : []).find((x) => x.name === e.name) };
}

export const eventDone = (e: EventItem) => {
  const x = eventSample(e, null);
  return !!e.date && !x.date && !x.venue;
};

/** What this step asks for is their own by now. */
export function isDone(s: Step, p: Held, defaults: Data): boolean {
  const { data } = p;
  const filled = (f: Field) => (Array.isArray(data[f.key]) ? data[f.key].length > 0 : typeof data[f.key] === "string" ? !!data[f.key].trim() : !!data[f.key]);
  const own = (f: Field) => !isExample(f.key, p, defaults);
  if (s.id === "photo") return s.fields.some(filled);
  if (s.id === "names") {
    // One of two names typed still leaves a stranger on the invitation.
    const facts = s.fields.filter((f) => defaults[f.key]);
    return facts.every(own) && facts.filter(filled).length >= (s.fields.some((f) => /one name/i.test(f.hint ?? "")) ? 1 : facts.length);
  }
  if (s.id === "venue") return s.fields.every(own) && s.fields.some(filled);
  // Some phones write today's date into an empty date box the moment it opens: nobody chose that one.
  if (s.id === "date") return !!data.weddingDate && !isExample("weddingDate", p, defaults) && (data.weddingDate !== today() || data.weddingDate.endsWith("-12-31"));
  if (s.id === "events") {
    const items = data[s.fields[0].key];
    return Array.isArray(items) && items.length > 0 && items.every(eventDone);
  }
  return s.fields.some((f) => isMine(p.mine, f.key));
}

/** The steps "Next" goes through, in order. */
export const chainOf = (steps: Step[]) => steps.filter((s) => s.id !== "design" && !s.optional);

/** Where the studio opens: the first thing it does not know yet; with everything there, the last step, which has the link. */
export function firstStep(t: TemplateDef, p: Held): StepId {
  const chain = chainOf(stepsFor(t).steps);
  return (chain.find((s) => !isDone(s, p, t.defaults)) ?? chain[chain.length - 1]).id;
}

/* Sample lines that name strangers, or their reply address. "Together with their families" stays. */
const STRANGERS = /parents$|^hosts$|^hostLine$|^inviters$|^hashtag$|^rsvpLine$/i;
const ANYONE = /^together with/i;
/* These say "With the blessings of" over their hosts, always: a line must stand there. */
const BLESSED = /^(royal-mandala|shaadi-utsav|south-kalyanam|shubh-mangal|shubho-bibaho)$/;
const FAMILIES = "Our families";

/** An invitation with their own names, date and venue must not go out with somebody else's parents, reception or street,
    and most people never open "More" to find them there. So the examples around a fact leave with it: the parents with the
    names, the address with the venue. Only the design's own words go, and only at the moment the fact becomes theirs
    (`before`: the project a moment ago; none = it just came into this design), so nothing that is there later is touched.
    The reception (or walima) shows until they pick their date, and again as soon as they fill it in; a switch they set
    themselves stays. */
export function settle(t: TemplateDef, p: Project, before?: Project): Project {
  const d = t.defaults, out: Data = {};
  const mine = (k: string) => isMine(p.mine, k);
  const now = (keys: string[]) => keys.some(mine) && !(before && keys.some((k) => isMine(before.mine, k)));
  if (now(Object.keys(d).filter((k) => NAMES.test(k))))
    for (const k of Object.keys(d)) if (STRANGERS.test(k) && typeof d[k] === "string" && !ANYONE.test(d[k]) && sampled(k, p, d)) out[k] = BLESSED.test(t.id) && /^host/.test(k) ? FAMILIES : "";
  for (const [name, ...where] of PLACES) if (now([name])) for (const k of where) if (sampled(k, p, d)) out[k] = "";
  for (const [show, of] of PARTIES) {
    if (d[show] === undefined || mine(show)) continue;
    const on = !mine("weddingDate") || ["Date", "Time", "Venue", "Address"].some((x) => mine(of + x));
    if ((p.data[show] !== false) !== on) out[show] = on;
  }
  return Object.keys(out).length ? { ...p, data: { ...p.data, ...out } } : p;
}
const PLACES = [["venueName", "venueAddress", "venueCity"], ["walimaVenue", "walimaAddress"]];
const PARTIES = [["showReception", "reception"], ["showWalima", "walima"]];

/** Examples that no step asks for and guests would take for real: a programme's hours, the function Floral Rangoli is for,
    half a reception, and in drafts from before `settle` somebody else's parents. The studio names them under the button. */
export function leftovers(t: TemplateDef, p: Held, extras: Extra[]): { label: string; key: string; extra: string }[] {
  const d = t.defaults, out: { label: string; key: string; extra: string }[] = [];
  const add = (label: string, key: string) => {
    const e = extras.find((x) => x.fields.some((f) => f.key === key));
    if (e && !out.some((x) => x.label === label)) out.push({ label, key, extra: e.id });
  };
  const named = Object.keys(d).some((k) => NAMES.test(k) && isMine(p.mine, k));
  for (const f of extras.flatMap((e) => e.fields)) {
    if (!sampled(f.key, p, d)) continue;
    if (/^(schedule|programme|lineup|highlights)$/.test(f.key) || (f.key === "title" && baseOf(t.id) === "floral-rangoli")) add(f.label, f.key);
    else if (named && STRANGERS.test(f.key) && !ANYONE.test(d[f.key])) add(/parents$/i.test(f.key) ? "Parents" : f.label, f.key);
  }
  if (isMine(p.mine, "weddingDate"))
    for (const [show, of] of PARTIES)
      if (d[show] !== undefined && p.data[show] !== false)
        for (const k of [of + "Date", of + "Venue", of + "Address"]) if (p.data[k] && !isMine(p.mine, k)) add(of[0].toUpperCase() + of.slice(1), k);
  return out;
}

/** As much of the text as fits, ending at a comma, a line or a space, never inside a word. */
export function fit(text: string, max: number): string {
  if (text.length <= max) return text;
  const s = text.slice(0, max + 1);
  const at = Math.max(s.lastIndexOf(","), s.lastIndexOf("\n"));
  const end = at > max * 0.4 ? at : s.lastIndexOf(" ");
  return text.slice(0, end > 0 ? end : max).replace(/[\s,]+$/, "");
}

/** One box for the whole place: "Hotel Taj, MG Road, Agra" is the venue "Hotel Taj" at "MG Road, Agra". A piece too short
    to be a name ("C-12, Vaishali Nagar, Jaipur") stays with the next one, and a name longer than the design takes runs
    on in the address, so nothing typed is lost. */
export function splitVenue(raw: string, max: number): [name: string, rest: string] {
  const s = raw.trimStart();
  let cut = s.length;
  for (const m of s.matchAll(/[,\n]/g)) {
    if (m[0] === "\n" || (s.slice(0, m.index).match(/\p{L}/gu)?.length ?? 0) >= 4) {
      cut = m.index!;
      break;
    }
  }
  if (cut > max) {
    const space = s.lastIndexOf(" ", max);
    cut = space > 0 ? space : max;
  }
  return [s.slice(0, cut).trim(), s.slice(cut).replace(/^[\s,]+/, "").trimEnd()];
}
