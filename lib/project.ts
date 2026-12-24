import type { Orientation, Project, Scene, TemplateDef, Theme } from "./types";
import { getTemplate } from "./templates";
import { layout } from "./anim";
import { quizOf, quizScene } from "./quiz";
import { isSampleValue } from "./inviteDetails";

export { SIZES, FPS } from "./sizes";

export function makeTheme(t: TemplateDef, paletteId: string): Theme {
  const p = t.palettes.find((x) => x.id === paletteId) ?? t.palettes[0];
  return { ...p, fontDisplay: t.fonts.display, fontScript: t.fonts.script, fontBody: t.fonts.body, ...(t.lang ? { lang: t.lang } : null) };
}

export function defaultProject(templateId: string, prev?: Project): Project {
  const t = getTemplate(templateId);
  // Carry over facts (names, date, venue, uploaded media) — not template-specific copy,
  // since e.g. "kicker" means a different line in each template.
  const carried: Record<string, any> = {};
  if (prev) {
    const fields = t.groups.flatMap((g) => g.fields);
    const keys = new Set(fields.map((f) => f.key));
    const FACTS = new Set(["brideName", "groomName", "nameA", "nameB", "groomParents", "brideParents", "weddingDate", "weddingTime", "venueName", "venueAddress", "venueCity", "rsvpLine", "hashtag", "events", "hosts"]);
    // The old design's untouched sample date or venue is not a fact: carried over, it would no longer equal the new
    // design's sample, so guests would get a calendar button for a wedding nobody is having (sampleKeys).
    const was = getTemplate(prev.templateId).defaults;
    // The same goes for its sample people: they showed up in the next design as if the couple had typed them.
    const ex = (k: string) => was[k] != null && JSON.stringify(prev.data[k]) === JSON.stringify(was[k]);
    // Each name on its own: with only one typed, the other sample would otherwise arrive as a real person. A time counts as an
    // example only while its date is one: 7 pm may well be theirs.
    const sample = (k: string) =>
      ex(k) && (/^(brideName|groomName|nameA|nameB)$|parents$|^hosts$|^hashtag$/i.test(k) || (k === "weddingTime" && isSampleValue("weddingDate", prev.data.weddingDate, was)));
    const media = new Set(fields.filter((f) => f.type === "image" || f.type === "gallery" || f.type === "video").map((f) => f.key));
    for (const [k, v] of Object.entries(prev.data)) {
      if (keys.has(k) && (FACTS.has(k) || media.has(k)) && v != null && v !== "" && !isSampleValue(k, v, was) && !sample(k)) carried[k] = v;
    }
    // Common aliases between templates
    const alias: Record<string, string[]> = {
      nameA: ["brideName", "groomName"], nameB: ["groomName", "brideName"],
      brideName: ["nameA"], groomName: ["nameB"],
    };
    for (const [k, from] of Object.entries(alias)) {
      if (!keys.has(k) || carried[k]) continue;
      // The second choice is for a design with one name only; never the same person twice.
      const src = from.find((f, i) => (i === 0 || !(from[0] in was)) && prev.data[f] && !sample(f));
      if (src) carried[k] = prev.data[src];
    }
    // Uploaded photos follow the couple: fill empty image slots in order, galleries get them all.
    const photos: any[] = Object.values(prev.data)
      .flatMap((v) => (Array.isArray(v) ? v : [v]))
      .filter((v) => v && typeof v === "object" && v.kind === "image");
    let next = 0;
    for (const f of fields) {
      if (carried[f.key]) continue;
      if (f.type === "image" && photos.length) carried[f.key] = photos[next++ % photos.length];
      if (f.type === "gallery" && photos.length) carried[f.key] = photos.slice(0, f.max);
    }
  }
  return {
    templateId: t.id,
    paletteId: t.palettes[0].id,
    orientation: prev?.orientation ?? "vertical",
    data: { ...t.defaults, ...carried },
    music: prev?.music ?? null,
    speed: prev?.speed ?? 1,
    // The couple's guest-page choices, RSVP and quiz belong to the invite, not the design: they follow a design switch.
    ...(prev?.guest ? { guest: prev.guest } : null),
    ...(prev?.rsvp ? { rsvp: prev.rsvp } : null),
    ...(prev?.quiz ? { quiz: prev.quiz } : null),
  };
}

/** Extra time on a scene that shows the couple's photo, when they added one. */
const PHOTO_EXTRA_MS = 2500;
/** Scene ids that carry the couple's photo across the designs (photo, portrait, couple, names, hero, spread). */
const PHOTO_SCENE = /^(photo|portrait|couple|names|hero|spread)$/;
/** The couple uploaded a photo of their own (an image field or a gallery). The sample photo in previews counts too:
    previews then show the same pacing the real invite will have. */
function hasOwnPhoto(d: Record<string, any>): boolean {
  const isImg = (v: any) => v && typeof v === "object" && typeof v.src === "string" && v.src && (v.kind ?? "image") === "image";
  return Object.values(d ?? {}).some((v) => (Array.isArray(v) ? v.some(isImg) : isImg(v)));
}

export function buildTimeline(project: Project) {
  const template = getTemplate(project.templateId);
  const theme = makeTheme(template, project.paletteId);
  // The couple's own photo stays on screen longer (owner, 2026-11-23: it went by too fast, about 3.5 s clear): every
  // scene that shows it gets PHOTO_EXTRA_MS, and the Ken Burns pan, which runs over the scene's duration, slows with it.
  const withPhoto = hasOwnPhoto(project.data);
  const scenes: Scene[] = template
    .build(project.data, project.orientation, theme)
    .map((s) => (withPhoto && PHOTO_SCENE.test(s.id) ? { ...s, duration: s.duration + PHOTO_EXTRA_MS } : s));
  // The couple's quiz (lib/quiz.tsx) goes just before the closing scene.
  const quiz = quizOf(project.quiz);
  if (quiz) scenes.splice(Math.max(1, scenes.length - 1), 0, quizScene(quiz, project.orientation === "vertical", theme));
  const { slots, total } = layout(scenes.map((s) => s.duration), scenes.map((s) => s.out));
  return { template, theme, scenes, slots, total, realTotal: total / project.speed };
}

/** Names typed before the studio (home hero, template page). Bride → brideName / nameA, groom → groomName / nameB
    (the same pairing as defaultProject's aliases); only keys the template has are set, empty names are left alone. */
export type StartNames = { bride: string; groom: string };
export function withNames(t: TemplateDef, data: Record<string, any>, n: Partial<StartNames>): Record<string, any> {
  const keys = new Set(t.groups.flatMap((g) => g.fields.map((f) => f.key)));
  const out = { ...data };
  const put = (k: string, v?: string) => {
    if (keys.has(k) && v && v.trim()) out[k] = v.trim();
  };
  put("brideName", n.bride);
  put("nameA", n.bride);
  put("groomName", n.groom);
  put("nameB", n.groom);
  return out;
}

/** "Aarav & Ananya": the title of share pages and link previews. */
export function coupleTitle(d: Record<string, any>): string {
  return [d.nameA ?? d.groomName, d.nameB ?? d.brideName].filter(Boolean).join(" & ") || "Wedding invitation";
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * The invite's main date, e.g. "Tuesday, 8 December 2026", for link previews and the guest cover. Undefined if
 * none is set. Formatted by hand, not toLocaleDateString: the server (Vercel's Node) and phones format "en-IN"
 * differently, and the cover is server-rendered, so a mismatch breaks hydration.
 */
export function inviteDate(d: Record<string, any>): string | undefined {
  const raw = d.weddingDate ?? (Array.isArray(d.events) ? d.events.find((e: any) => e?.date)?.date : undefined) ?? d.receptionDate ?? d.walimaDate;
  const m = typeof raw === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw) : null;
  if (!m) return undefined;
  const day = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay(); // UTC: no time zone can shift the weekday
  return DAYS[day] + ", " + +m[3] + " " + MONTHS[+m[2] - 1] + " " + m[1];
}

/* ---------------- media helpers (browser only) ---------------- */

export function readAsDataURL(file: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}

/** Downscale photos on upload: keeps projects small and renders fast. */
export async function compressImage(file: File, maxEdge = 2000, quality = 0.9): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function mediaDuration(src: string, kind: "video" | "audio"): Promise<number> {
  return new Promise((res) => {
    const el = document.createElement(kind);
    el.preload = "metadata";
    el.onloadedmetadata = () => res(el.duration || 0);
    el.onerror = () => res(0);
    el.src = src;
  });
}

/* ---------------- tiny IndexedDB store (projects can hold MBs of media) ---------------- */

const DB = "invite-studio";
const STORE = "kv";

function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function idbSet(key: string, val: unknown) {
  const d = await db();
  return new Promise<void>((res, rej) => {
    const tx = d.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(val, key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, "readonly");
    const r = tx.objectStore(STORE).get(key);
    r.onsuccess = () => res(r.result as T);
    r.onerror = () => rej(r.error);
  });
}
