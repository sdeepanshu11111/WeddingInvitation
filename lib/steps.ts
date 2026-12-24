import type { Field, FieldGroup, TemplateDef } from "./types";

/* The phone studio (components/editor/PhoneStudio.tsx) asks for one thing at a time. Which step a form field belongs to
   follows from its key (the designs share their field names) or its type; whatever is left over is under "More", by the
   design's own groups. So every design, old and new, gets the same few steps without listing them itself. */

export type StepId = "design" | "names" | "words" | "events" | "date" | "venue" | "photo" | "more";
export type Step = { id: StepId; label: string; next: string; fields: Field[] };
/** One tile under "More": the fields of a group that no step asks for. */
export type Extra = { id: string; title: string; fields: Field[] };

const NAMES = /^(brideName|groomName|nameA|nameB)$/;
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
  names: ["Names", "add your names"],
  words: ["Message", "write your message"],
  events: ["Functions", "your functions"],
  date: ["Date", "date and time"],
  venue: ["Venue", "the venue"],
  photo: ["Photo", "add a photo"],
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
    if (fields) steps.push({ id, label: TEXT[id][0], next: TEXT[id][1], fields });
  }
  return { steps, extras };
}

/** Fields whose sample is somebody else's fact: shown as a hint in an empty box, not as text to delete first. */
export const isFact = (key: string) => NAMES.test(key) || VENUE.test(key) || /parents$/i.test(key);

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
/** Still the design's own example? */
export const untouched = (key: string, value: unknown, defaults: Record<string, any>) => same(value, defaults[key]);
