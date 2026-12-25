/* What a guest can act on, read straight from an invite's fields: the functions (name, date, time, venue) for
   "Add to calendar" and "Directions", and an RSVP number for "RSVP on WhatsApp". Templates share field names
   (weddingDate, venueName, receptionDate, walimaDate, events...), so this needs no template code and runs on the
   server too (app/e/[slug]/calendar.ics). Invites are in India: times are IST (UTC+5:30, no daylight saving). */

import { isMine, isUnsure, type Marks } from "./mine";
import { baseOf } from "./variants";

/** row: its place in the invite's list of functions (scene `event-<row>`). near: the city, for a venue that does not name
    one (lib/weddingPage.ts); never shown, only for maps and calendars. */
export type InviteEvent = { near?: string; row?: number; name: string; date: string; time?: string; endTime?: string; venue?: string; address?: string };
export type RsvpContactFound = { phone: string; who?: string };
/** rsvp: the first number on the invite; contacts: up to two (Shaadi Utsav lists both families' numbers). */
export type InviteDetails = { events: InviteEvent[]; rsvp: RsvpContactFound | null; contacts: RsvpContactFound[] };

/** The main function's name when it isn't a "Wedding". New templates add theirs here. */
const MAIN: Record<string, string> = {
  "nikah-mubarak": "Nikah",
  "noor-e-nikah": "Nikah",
  "anand-karaj": "Anand Karaj",
  "south-kalyanam": "Muhurtham",
  "kalyana-gopuram": "Muhurtham",
  "tamil-thirumanam": "Muhurtham",
  "telugu-pelli": "Muhurtham",
  "kerala-vivaham": "Muhurtham",
  "kannada-maduve": "Muhurtham",
  "sagai-rings": "Engagement",
  "haldi-marigold": "Haldi",
  "haldi-aangan": "Haldi",
  "mehendi-bagh": "Mehendi",
  "sangeet-manch": "Sangeet",
  "mehendi-paisley": "Mehendi",
  "sangeet-night": "Sangeet",
  "reception-gala": "Reception",
  "holy-matrimony": "Holy Matrimony",
  "anand-utsav": "Anand Karaj",
  "chapel-bells": "Holy Matrimony",
  "kayal-kalyanam": "Muhurtham",
  "sagai-chandni": "Engagement",
  "sheesh-mahal": "Reception",
  "new-year-party": "New Year's Eve party",
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
/** A day that exists: "2027-13-45" and "2027-02-31" would break the page and the calendar file. */
export const realDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().startsWith(v);
const isDate = (v: unknown): v is string => typeof v === "string" && realDate(v);
const oneLine = (v: unknown) => str(v)?.split("\n").map((x) => x.trim()).filter(Boolean).join(", ");

/** "10:00 AM" / "7:30 pm" / "19:30" → "HH:mm". */
export function parseClock(s?: string): string | undefined {
  const m = s && /(\d{1,2})[:.](\d{2})\s*(am|pm)?/i.exec(s);
  if (!m) return undefined;
  let h = +m[1];
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return h < 24 && +m[2] < 60 ? String(h).padStart(2, "0") + ":" + m[2] : undefined;
}

/* The made-up numbers the templates once shipped as sample RSVP lines (until 2026-11-14). Drafts saved before then
   and links made from them still carry these; they belong to strangers, so they never become a WhatsApp button and
   are cleared from a project when a link is made (withoutSamplePhones). */
const SAMPLE_PHONES = new Set(["9814012345", "9876543210", "9820045678", "9820011223", "9848012345", "9829012345", "9810054321", "9822033445", "9811022334", "9831022445"]);
const PHONE = /(?:\+?\s?91[\s-]*)?([6-9]\d{4})[\s-]?(\d{5})(?!\d)/;
const hasSamplePhone = (text: string) => text.split("\n").some((line) => { const m = PHONE.exec(line); return !!m && SAMPLE_PHONES.has(m[1] + m[2]); });

/** A copy of the invite's fields with every text that still holds a sample RSVP number emptied. */
export function withoutSamplePhones<T extends Record<string, any>>(d: T): T {
  const out: Record<string, any> = { ...d };
  for (const [k, v] of Object.entries(d)) if (typeof v === "string" && hasSamplePhone(v)) out[k] = "";
  return out as T;
}

/**
 * The date, venue and functions that are still the design's sample: the invite shows them, but a guest must not get "Add to
 * calendar" or "Directions" for a made-up wedding. Stored with the project when a link is made (Project.sample), so the
 * server never needs the templates. In a list of functions each one is judged by itself: "events.2.date", "events.2.venue";
 * the whole list untouched is "events", as in links made before 2026-12-25.
 */
const SAMPLE_KEYS = /date$|^venue|venue$|address$|^events$/i;
export function sampleKeys(p: { data: Record<string, any>; mine?: string[] }, defaults: Record<string, any>): string[] {
  return Object.keys(p.data).flatMap((k) => {
    const v = p.data[k];
    if (k === "events" && p.mine && Array.isArray(v)) {
      if (!isMine(p.mine, k) && isSampleValue(k, withoutMarks(v), defaults)) return [k];
      return v.flatMap((e, i) => ["date", "venue"].filter((x) => e?.[x] && !isMine(e.mine, x)).map((x) => "events." + i + "." + x));
    }
    // The design's own last line stays on the invitation, but not on their page as if they had written it.
    if (k === "closingLine") return v && !isMine(p.mine, k) && v === defaults[k] ? [k] : [];
    return !isMine(p.mine, k) && isSampleValue(k, v, defaults) ? [k] : [];
  });
}

/** The functions as an invite shows them, without the studio's notes of who set what. */
export const withoutMarks = (events: any[]) => events.map((e) => (e && typeof e === "object" && "mine" in e ? (({ mine: _, ...rest }) => rest)(e) : e));

/** The sample dates were moved on by 364 days on 2026-12-24 (same weekday; most had passed), so a draft saved before
    that still holds the older one. */
const RETIRED_DAYS = 364;
const older = (v: any): any =>
  isDate(v)
    ? new Date(Date.parse(v + "T00:00:00Z") - RETIRED_DAYS * 86400000).toISOString().slice(0, 10)
    : Array.isArray(v)
      ? v.map((e) => (isDate(e?.date) ? { ...e, date: older(e.date) } : e))
      : v;

/** True when a date / venue / events field still holds the template's own sample (today's, or the one before it). */
export function isSampleValue(k: string, v: any, defaults: Record<string, any>): boolean {
  if (!SAMPLE_KEYS.test(k) || v == null || v === "" || defaults[k] == null) return false;
  if (isDate(v) && v.endsWith("-12-31")) return false; // a New Year's Eve party really is on the 31st
  const s = JSON.stringify(v);
  // Twice: one design (its sample was already a year behind) moved on by two steps.
  return [defaults[k], older(defaults[k]), older(older(defaults[k]))].some((x) => s === JSON.stringify(x));
}

/** An older sample, as drafts saved before the dates moved still hold it. */
export const retiredSamples = (v: any): any[] => [older(v), older(older(v))];

/** A saved draft's untouched samples follow the design's current ones, so an example never lies in the past. What is
    theirs stays; what only may be theirs ("?", lib/mine.ts) stays while it is still ahead. */
export function withFreshSamples(d: Record<string, any>, mine: Marks, defaults: Record<string, any>, today = new Date().toISOString().slice(0, 10)): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(d)) {
    if (Array.isArray(v) && k === "events") {
      const all: any[] = Array.isArray(defaults[k]) ? defaults[k] : [];
      const next = v.map((e) => {
        const s = isDate(e?.date) && !isMine(e.mine, "date") && !(isUnsure(e.mine, "date") && e.date >= today) && all.find((x) => x.name === e.name);
        return s && s.date !== e.date && retiredSamples(s.date).includes(e.date) ? { ...e, date: s.date, ...(e.mine ? { mine: e.mine.filter((x: string) => x !== "?date") } : null) } : e;
      });
      if (next.some((e, i) => e !== v[i])) out[k] = next;
    } else if (isDate(v) && v !== defaults[k] && !isMine(mine, k) && !(isUnsure(mine, k) && v >= today) && isSampleValue(k, v, defaults)) out[k] = defaults[k];
  }
  return Object.keys(out).length ? { ...d, ...out } : d;
}

/** The Indian mobile numbers in the text (the families already put them in their RSVP line), as 91XXXXXXXXXX, each
    with the name written before it on its line. */
function findPhones(text: string): RsvpContactFound[] {
  const out: RsvpContactFound[] = [];
  for (const line of text.split("\n")) {
    const m = PHONE.exec(line);
    if (!m || SAMPLE_PHONES.has(m[1] + m[2])) continue;
    const who = line
      .slice(0, m.index)
      .replace(/\brsvp\b(\s+(by|before)\s+[^·|:,-]*)?/i, "")
      .replace(/[·|:,–—-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    out.push({ phone: "91" + m[1] + m[2], who: who && who.length <= 40 ? who : undefined });
  }
  return out;
}

/** What this invite is for, in a word or two: "Wedding", "Nikah", "Haldi". */
export function mainFunction(id: string, d: Record<string, any>): string {
  const templateId = baseOf(id);
  // Floral Rangoli is for any function: its title field says which (Haldi Ceremony, Griha Pravesh...).
  return (templateId === "floral-rangoli" ? str(d.title) : undefined) ?? MAIN[templateId] ?? "Wedding";
}

export function inviteDetails(id: string, data: Record<string, any>, sample?: string[]): InviteDetails {
  const templateId = baseOf(id); // a language version (haldi-marigold-tamil) has its design's fields and main function
  // Fields still holding the template's sample date or venue are treated as empty (see sampleKeys).
  const d: Record<string, any> = Array.isArray(sample) && sample.length ? Object.fromEntries(Object.entries(data).filter(([k]) => !sample.includes(k))) : data;
  const events: InviteEvent[] = [];
  if (Array.isArray(d.events)) {
    // Each function by itself: one whose date is still the design's gives nothing to act on, one whose place is gives no directions.
    const made = (i: number, k: string) => !!sample?.includes("events." + i + "." + k);
    d.events.forEach((e, i) => {
      if (e && str(e.name) && isDate(e.date) && !made(i, "date")) events.push({ row: i, name: str(e.name)!, date: e.date, time: parseClock(e.time), venue: made(i, "venue") ? undefined : str(e.venue) });
    });
  } else if (isDate(d.weddingDate)) {
    // Anand Karaj keeps its times in a schedule ("Anand Karaj — 10:00 AM"); Kalyanam has a muhurtham window.
    const fromSchedule = str(d.schedule)
      ?.split("\n")
      .find((l) => /anand karaj|ceremony|laavan/i.test(l) && parseClock(l));
    events.push({
      name: mainFunction(id, d),
      date: d.weddingDate,
      time: parseClock(d.weddingTime) ?? parseClock(d.muhurthamStart) ?? parseClock(fromSchedule),
      endTime: parseClock(d.muhurthamEnd),
      venue: str(d.venueName) ?? str(d.venueCity),
      address: oneLine(d.venueAddress) ?? (str(d.venueName) ? str(d.venueCity) : undefined),
    });
  }
  if (d.showReception !== false && isDate(d.receptionDate) && templateId !== "reception-gala" && templateId !== "sheesh-mahal")
    events.push({ name: str(d.receptionLabel) ?? "Reception", date: d.receptionDate, time: parseClock(d.receptionTime), venue: str(d.receptionVenue) });
  if (d.showWalima !== false && isDate(d.walimaDate))
    events.push({ name: "Walima", date: d.walimaDate, time: parseClock(d.walimaTime), venue: str(d.walimaVenue), address: oneLine(d.walimaAddress) });

  // RSVP: the fields meant for it first, then any other text the family wrote.
  const keys = Object.keys(d).sort((a, b) => Number(!/rsvp/i.test(a)) - Number(!/rsvp/i.test(b)));
  const contacts: RsvpContactFound[] = [];
  for (const k of keys) {
    if (typeof d[k] !== "string") continue;
    for (const c of findPhones(d[k])) if (contacts.length < 2 && !contacts.some((x) => x.phone === c.phone)) contacts.push(c);
    if (contacts.length >= 2) break;
  }
  return { events, rsvp: contacts[0] ?? null, contacts };
}

/* ---- calendar ---- */

const IST_MIN = 330;
const pad = (n: number) => String(n).padStart(2, "0");
const utcStamp = (ms: number) => {
  const x = new Date(ms);
  return x.getUTCFullYear() + pad(x.getUTCMonth() + 1) + pad(x.getUTCDate()) + "T" + pad(x.getUTCHours()) + pad(x.getUTCMinutes()) + "00Z";
};

/** Start and end as UTC stamps (a 3-hour slot when no end time is given), or all-day dates when there is no time. */
export function eventTimes(ev: InviteEvent): { allDay: boolean; start: string; end: string } {
  const [y, m, day] = ev.date.split("-").map(Number);
  if (!ev.time) {
    const next = new Date(Date.UTC(y, m - 1, day + 1));
    return { allDay: true, start: ev.date.replace(/-/g, ""), end: next.getUTCFullYear() + pad(next.getUTCMonth() + 1) + pad(next.getUTCDate()) };
  }
  const at = (hhmm: string) => Date.UTC(y, m - 1, day, +hhmm.slice(0, 2), +hhmm.slice(3, 5)) - IST_MIN * 60000;
  const start = at(ev.time);
  let end = ev.endTime ? at(ev.endTime) : start + 3 * 3600000;
  if (end <= start) end = start + 3 * 3600000;
  return { allDay: false, start: utcStamp(start), end: utcStamp(end) };
}

const place = (ev: InviteEvent) => [ev.venue, ev.address, ev.near].filter(Boolean).join(", ");

export function googleCalendarUrl(ev: InviteEvent, title: string, link: string): string {
  const t = eventTimes(ev);
  const q = new URLSearchParams({ action: "TEMPLATE", text: title + " · " + ev.name, dates: t.start + "/" + t.end, details: "Your invitation: " + link, location: place(ev) });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}

export const mapsUrl = (ev: InviteEvent) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place(ev));

/** An .ics file with every function (Apple Calendar offers "Add All"). */
export function icsFile(events: InviteEvent[], title: string, link: string, uidBase: string): string {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FutureProof//Invitation//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  events.forEach((ev, i) => {
    const t = eventTimes(ev);
    out.push(
      "BEGIN:VEVENT",
      "UID:" + uidBase + "-" + i + "@futureproof.co.in",
      "DTSTAMP:" + utcStamp(Date.now()),
      t.allDay ? "DTSTART;VALUE=DATE:" + t.start : "DTSTART:" + t.start,
      t.allDay ? "DTEND;VALUE=DATE:" + t.end : "DTEND:" + t.end,
      "SUMMARY:" + esc(title + " · " + ev.name),
      ...(place(ev) ? ["LOCATION:" + esc(place(ev))] : []),
      "DESCRIPTION:" + esc("Your invitation: " + link),
      "URL:" + link,
      "END:VEVENT",
    );
  });
  out.push("END:VCALENDAR");
  return out.join("\r\n") + "\r\n";
}

/** Whole days from today (local) to the date: 0 = today, 1 = tomorrow, negative = past. */
export function daysUntil(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const now = new Date();
  return Math.round((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
}

export const countdownText = (days: number) => (days === 0 ? "Today!" : days === 1 ? "Tomorrow" : days > 1 ? days + " days to go" : "");
