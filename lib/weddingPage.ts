/* The wedding page (owner, 2026-12-25): what guests scroll through under the invite, and come back to until the wedding.
   All functions, dress code, the couple's story, photos, good to know, RSVP. The couple fills it in the studio
   (Project.page); the design's fields still hold names, parents, date and venue, so nothing is asked twice.
   A section exists only when they filled it in: no example of ours may ever stand on a real couple's page.
   Dependency-free apart from inviteDetails.ts: the server reads it too (calendar.ics). */

import { inviteDetails, mainFunction, realDate, parseClock, type InviteEvent } from "./inviteDetails";
import { occasionOf } from "./occasion";
import type { Asset, Project } from "./types";
import { baseOf } from "./variants";

export type PageFunction = { name: string; date: string; time?: string; venue?: string; dress?: string };
export type PageNote = { title: string; text: string };
export type PageOptions = {
  /** In a draft: on unless they switched it off (it is part of what they pay for, and most would never look for a switch).
      In a link: on only when it says so, because links from before have no page. */
  on?: boolean;
  /** Their own words to the guests, above everything. */
  welcome?: string;
  /** Functions besides the one the design itself shows (a design with a list of functions has them there instead). */
  functions?: PageFunction[];
  dress?: { text?: string; colours?: string[] };
  story?: string;
  photos?: Asset[];
  /** Good to know: where to stay, parking, how to reach. */
  notes?: PageNote[];
};

export const PAGE_MAX = { welcome: 300, functions: 8, name: 40, venue: 80, functionDress: 60, dress: 160, colours: 5, story: 900, photos: 8, notes: 5, noteTitle: 40, note: 240 } as const;

/** Greeting cards: no function, so nothing for a page to say. They cost less for it (lib/pricing.ts). */
const CARDS = new Set(["new-year-wishes", "new-year-resolutions"]);
export const canHavePage = (templateId: string) => !CARDS.has(baseOf(templateId));
/** A draft in the studio. */
export const pageWanted = (p: Pick<Project, "templateId" | "page">) => p.page?.on !== false && canHavePage(p.templateId);
/** An invite somebody was sent. */
export const pageOn = (p: Pick<Project, "templateId" | "page">) => p.page?.on === true && canHavePage(p.templateId);

/** A change to the page: the new values, or a function of what the page holds by then. */
export type PagePatch = Partial<PageOptions> | ((now: PageOptions) => Partial<PageOptions>);

export type PageEvent = InviteEvent & { dress?: string };
export type PageModel = {
  /** The line over the names: "The wedding of", "The Nikah of", "Haldi of", a party's own title. */
  kicker: string;
  /** One or two, in the order of the invite's title (some families name the groom first). */
  people: { name: string; parents?: string }[];
  bride: string;
  groom: string;
  brideParents?: string;
  groomParents?: string;
  /** The main function's date, only when it is really theirs. */
  date?: string;
  time?: string;
  welcome?: string;
  events: PageEvent[];
  dress?: { text?: string; colours: string[] };
  story?: string;
  /** The first one stands with the story. */
  photos: Asset[];
  notes: PageNote[];
};

const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
const isDate = (v: unknown): v is string => typeof v === "string" && realDate(v);
const isPhoto = (v: any): v is Asset => !!v && typeof v === "object" && v.kind === "image" && typeof v.src === "string" && !!v.src;

type P = Pick<Project, "templateId" | "data" | "sample" | "page">;

/* Directions to "Durbar Hall" must not end in another town: a function added on the page gets the main venue's city for its
   map search, unless its own words name a place already (receptions are often in the other family's): a city we know, or
   anything after a comma that is not part of the main venue ("Our home, Sikar" beside a wedding in Bhilwara). */
const CITY =
  /\b(agra|ahmedabad|ajmer|aligarh|allahabad|alwar|ambala|amritsar|aurangabad|bareilly|bathinda|belgaum|bengaluru|bangalore|bhopal|bhubaneswar|bikaner|chandigarh|chennai|coimbatore|cuttack|dehradun|delhi|dharamshala|faridabad|gandhinagar|ghaziabad|goa|gorakhpur|gurgaon|gurugram|guwahati|gwalior|haridwar|hubli|hyderabad|indore|jabalpur|jaipur|jaisalmer|jalandhar|jammu|jamshedpur|jhansi|jodhpur|kanpur|karnal|kochi|cochin|kolhapur|kolkata|kota|kozhikode|calicut|lucknow|ludhiana|madurai|manali|mangalore|mangaluru|mathura|meerut|mohali|mumbai|mussoorie|mysore|mysuru|nagpur|nashik|noida|panipat|patiala|patna|pondicherry|prayagraj|pune|pushkar|raipur|rajkot|ranchi|rishikesh|rohtak|salem|shimla|siliguri|srinagar|surat|thane|thrissur|tiruchirappalli|trichy|trivandrum|thiruvananthapuram|tirupati|udaipur|ujjain|vadodara|baroda|varanasi|vijayawada|visakhapatnam|vizag|warangal|dubai|london|singapore)\b/i;
const STREET = /\d|\b(road|rd|marg|street|st|lane|nagar|sector|phase|block|near|opp|opposite|behind|highway|bypass|floor|plot)\b/i;
function cityFor(venue: string | undefined, main?: InviteEvent): string | undefined {
  if (!venue || !main || CITY.test(venue)) return undefined;
  const last = venue.includes(",") ? venue.split(",").pop()!.trim().toLowerCase() : "";
  if (last && !STREET.test(last) && ![main.venue, main.address].join(", ").toLowerCase().includes(last)) return undefined;
  const parts = (main.address ?? main.venue ?? "").split(",").map((x) => x.replace(/\b\d{3}\s?\d{3}\b|[-–]\s*$/g, "").trim()).filter(Boolean);
  const city = (main.address ? parts : parts.slice(1)).filter((x) => !STREET.test(x)).slice(-2);
  return city.filter((x) => !venue.toLowerCase().includes(x.toLowerCase())).join(", ") || undefined;
}

const NAMELESS = new Set(["wedding", "muhurtham", "holy matrimony"]);
function kickerOf(p: P): string {
  if (occasionOf(p.templateId)) return text(p.data.title, 40) ?? "You're invited";
  const f = mainFunction(p.templateId, p.data);
  if (NAMELESS.has(f.toLowerCase())) return "The wedding of";
  return "The " + (/^(engagement|reception|sangeet|haldi|mehendi)$/i.test(f) ? f.toLowerCase() : f) + " of";
}
/** Designs whose own scenes name the bride first; the page keeps their order. The others put the groom first, as coupleTitle does. */
const BRIDE_FIRST = new Set(["sandhya-mahal", "kalyana-gopuram", "shaadi-yatra", "chapel-bells", "bou-bari", "sagai-chandni", "haldi-aangan", "mehendi-bagh", "sangeet-manch", "sheesh-mahal", "blush-botanical", "haldi-marigold", "mehendi-paisley", "sangeet-night", "holy-matrimony"]);
/** Names, whichever way the design calls them. */
function peopleOf(d: Record<string, any>, templateId: string) {
  const bride = { name: text(d.brideName ?? d.nameB, 40) ?? "", parents: text(d.brideParents, 90) };
  const groom = { name: text(d.groomName ?? d.nameA, 40) ?? "", parents: text(d.groomParents, 90) };
  return { bride, groom, people: (BRIDE_FIRST.has(baseOf(templateId)) ? [bride, groom] : [groom, bride]).filter((x) => x.name) };
}

/** Every function guests can act on: the design's own, then the page's, in the order they happen. For an invite without a
    page it is exactly what inviteDetails says. */
export function allEvents(p: P): PageEvent[] {
  const found: PageEvent[] = inviteDetails(p.templateId, p.data, p.sample).events;
  if (!pageOn(p)) return found;
  // The invitation's own reception is often written without its town, or with the main venue's name alone.
  const at = found.find((e) => e.address) ?? found[0];
  const own = found.map((e): PageEvent => (e === at || e.address || !e.venue ? e : at?.address && e.venue.toLowerCase() === at.venue?.toLowerCase() ? { ...e, address: at.address } : { ...e, near: cityFor(e.venue, at) }));
  if (!Array.isArray(p.page?.functions)) return own;
  // The same function on the invitation itself (after a change of design, or typed twice) is listed once: "Haldi" there and
  // "Haldi ceremony" here. What to wear was only written here.
  const plain = (n: string) => n.toLowerCase().replace(/\b(ceremony|function|rasam)\b/g, "").replace(/\s+/g, " ").trim();
  const more = p.page!.functions.slice(0, PAGE_MAX.functions).flatMap((f): PageEvent[] => {
    const name = text(f?.name, PAGE_MAX.name);
    const same = name && own.find((e) => e.date === f.date && plain(e.name) === plain(name));
    if (same) same.dress ??= text(f.dress, PAGE_MAX.functionDress);
    return name && isDate(f.date) && !same ? [{ name, date: f.date, time: parseClock(f.time), venue: text(f.venue, PAGE_MAX.venue), near: cityFor(text(f.venue, PAGE_MAX.venue), at), dress: text(f.dress, PAGE_MAX.functionDress) }] : [];
  });
  return [...own, ...more].sort((a, b) => (a.date + (a.time ?? "99")).localeCompare(b.date + (b.time ?? "99")));
}

const WEDDING = /wedding(?! (eve|week))|vivah|shaadi|shadi|pher[ae]|muhurt|nikah|anand karaj|laavan|lavan\b|ਅਨੰਦ|pelli|kalyan|matrimony|biye|bibaho|thirumanam|maduve|viah|विवाह|शादी|फेरे|लग्न/i;
/** The function the page's date and countdown are for. A design with a list of functions starts with the Haldi, so there it is the
    wedding itself; a list without one has a date for all only when they share it. */
function mainEvent(p: P): InviteEvent | undefined {
  const all = inviteDetails(p.templateId, p.data, p.sample).events;
  if (!Array.isArray(p.data.events) || !all.length) return all[0];
  return all.find((e) => WEDDING.test(e.name)) ?? (all.every((e) => e.date === all[0].date) ? all[0] : undefined);
}

export function pageModel(p: P): PageModel {
  const o = p.page ?? {}, d = p.data;
  const main = mainEvent(p);
  const colours = (Array.isArray(o.dress?.colours) ? o.dress!.colours : []).filter((c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)).slice(0, PAGE_MAX.colours);
  const dress = text(o.dress?.text, PAGE_MAX.dress);
  const photos = (Array.isArray(o.photos) ? o.photos : []).filter(isPhoto).slice(0, PAGE_MAX.photos);
  const onInvite = [d.photo, ...(Array.isArray(d.photos) ? d.photos : [])].filter(isPhoto).slice(0, PAGE_MAX.photos);
  const { bride, groom, people } = peopleOf(d, p.templateId);
  return {
    kicker: kickerOf(p),
    people,
    bride: bride.name,
    groom: groom.name,
    brideParents: bride.parents,
    groomParents: groom.parents,
    date: main?.date,
    time: main?.time,
    welcome: text(o.welcome, PAGE_MAX.welcome),
    events: allEvents(p),
    dress: dress || colours.length ? { text: dress, colours } : undefined,
    story: text(o.story, PAGE_MAX.story),
    // The photo they gave the invite stands on the page too, when they added none here.
    photos: photos.length ? photos : onInvite,
    notes: (Array.isArray(o.notes) ? o.notes : []).flatMap((n) => {
      const title = text(n?.title, PAGE_MAX.noteTitle), body = text(n?.text, PAGE_MAX.note);
      return title && body ? [{ title, text: body }] : [];
    }).slice(0, PAGE_MAX.notes),
  };
}

/** Something for a guest to come back to. Without it (no date of theirs yet, nothing written) the invite ends on its small card. */
export function pageWorth(p: P): boolean {
  const m = pageModel(p);
  return !!(m.events.length || m.welcome || m.story || m.dress || m.notes.length || p.page?.photos?.length);
}

/** What the page is called beside this design: a Haldi's is no "wedding page". */
export function pageName(p: Pick<Project, "templateId" | "data">): string {
  if (occasionOf(p.templateId)) return "Party page";
  const f = mainFunction(p.templateId, p.data), one = f.match(/^(haldi|mehendi|sangeet|reception|engagement)\b/i);
  if (one) return one[0][0].toUpperCase() + one[0].slice(1).toLowerCase() + " page";
  return baseOf(p.templateId) === "floral-rangoli" && !/wedding|vivah|shaadi|nikah|kalyan|viah/i.test(f) ? "Event page" : "Wedding page";
}

/** A made-up couple for our own sample page (/sample/<design>), never for a real invite. Its dates and places fit Sandhya Mahal only;
    /sample/<design> makes the others' own (sampleProject in app/sample/[design]/couple.ts). */
export function samplePage(photo: Asset, more: Asset[]): PageOptions {
  return {
    on: true,
    welcome: "Two families, one lake and three evenings together. We would be so happy to have you with us.",
    functions: [
      { name: "Haldi", date: "2027-12-07", time: "10:30", venue: "Garden Courtyard, Lake Palace", dress: "Yellow, and nothing you mind staining" },
      { name: "Mehendi & Sangeet", date: "2027-12-07", time: "18:00", venue: "Lakeside Terrace, Lake Palace", dress: "Bright colours, comfortable shoes" },
      { name: "Reception", date: "2027-12-09", time: "19:30", venue: "Durbar Hall, Lake Palace", dress: "Evening Indian or formal" },
    ],
    dress: { text: "Festive Indian wear for the wedding. Evenings by the lake are cool in December, so bring a shawl.", colours: ["#8E1F2E", "#D9772B", "#F2C35B", "#1F5C4A", "#4B2450"] },
    story: "We met at a friend's wedding in Jaipur, both looking for the same cup of chai. He gave me his. Four years, two cities and a great many cups later, we are getting married by the lake where he asked.",
    photos: [photo, ...more],
    notes: [
      { title: "Where to stay", text: "Rooms are held for our guests at the Lake Palace until 15 November. Mention our names when you call." },
      { title: "Reaching Udaipur", text: "The airport is 40 minutes away. Tell us your flight and a car will be waiting." },
      { title: "Boats to the palace", text: "They leave the jetty every 15 minutes. The last one back is at midnight." },
    ],
  };
}
