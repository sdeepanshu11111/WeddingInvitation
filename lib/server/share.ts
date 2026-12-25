import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { BlobNotFoundError, get, head, list, put } from "@vercel/blob";
import type { Project } from "../types";
import { SHARE_STORE } from "../features";
import { MEDIA_TYPES, allSrcs, mapDataUrls, mimeOfDataUrl } from "../media";
import { pricesNow } from "../pricing";
import { SLUG_RE } from "../slug";
import { EXPORT_DIR } from "./paths";

/* =====================================================================
 * Share links: /e/<name>, e.g. /e/aarav-ananya (old /v/<token> links redirect there).
 * The name is the share's id ("token" in the data). Two kinds:
 *   live  - the project itself. The watch page plays it in the guest's
 *           browser with the same <Frame/> code as the editor.
 *   video - a finished MP4 from ./exports (only where MP4 export runs).
 * Storage (SHARE_STORE):
 *   disk  - exports/shares/<name>/{share.json, project.json, media files}
 *   blob  - Vercel Blob, same layout under shares/<name>/. In this mode the
 *           editor uploads media straight to Blob first (Vercel limits request
 *           bodies to 4.5 MB), so the project arrives with Blob URLs.
 * A share changes only when its owner republishes it from the studio (updateLiveShare, since 2026-11-14): the
 * watch page is cached forever and re-rendered by revalidatePath after an update or a payment.
 * A name is claimed by writing project.json with no-overwrite, so two couples
 * can never end up on one link. Live shares get readable names (chosen in the
 * editor); MP4 shares keep random tokens, as export file names are guessable.
 * ===================================================================== */

/** What the link-preview card needs, so it never has to load the templates. */
export type Card = { bg: string; bg2: string; ink: string; soft: string; accent: string; line: string; date?: string; photo?: string };

export type Share =
  /** origin: the site the share was created on (e.g. https://x.vercel.app), for the absolute preview-card URL. */
  /** ownerHash: sha256 of the key only the creator's browser got back (see ownerKey below); missing on older links. */
  /** updatedAt: set when the owner republished the invite to this same link; versions the preview card. */
  /** flat: made by the "Get wedding link" release (2026-11-23) or later: one price whatever the design; a link without it
      keeps the per-design price it was made with. price, cardPrice: rupees, what an invite and a greeting card cost when
      this link was made (missing before the ₹499 release); it never costs more later (lib/pricing.ts, priceForLink). A republish keeps whatever the link had. */
  | { token: string; kind: "live"; title: string; createdAt: number; updatedAt?: number; card: Card; origin?: string; ownerHash?: string; flat?: true; price?: number; cardPrice?: number }
  | { token: string; kind: "video"; title: string; createdAt: number; file: string; vertical: boolean };

export const SHARE_DIR = path.join(EXPORT_DIR, "shares");
/** Readable names (aarav-ananya) and the older random tokens (XA2IIXT4BycK). */
const ID = /^[\w-]{3,64}$/;
const newToken = () => randomBytes(9).toString("base64url");

/* ---------------- storage backends ---------------- */

function blobStoreId() {
  const id = process.env.BLOB_STORE_ID ?? (process.env.BLOB_READ_WRITE_TOKEN ?? "").split("_")[3] ?? "";
  return id.replace(/^store_/, "");
}
/** Public URL prefix of this project's Blob store. */
export const blobBase = () => "https://" + blobStoreId() + ".public.blob.vercel-storage.com/";

/* "Not there" and "could not ask" are different answers. A timeout, a rate limit or a paused store must never be
   read as "no such invite" (the page would cache a 404 for a real, maybe paid, link) or "no such order" (a paid
   customer would be told the payment is for another link, and Razorpay's webhook would stop retrying). So readJSON
   and exists return null / false only when the file is really missing, and throw on anything else. */
const missing = (e: any) => e instanceof BlobNotFoundError || e?.code === "ENOENT" || e?.code === "ENOTDIR";

const store = {
  async readJSON<T>(key: string): Promise<T | null> {
    try {
      if (SHARE_STORE === "blob") {
        // A query string the Blob CDN has never seen, so it can't answer with a "not found" it cached before the file
        // existed (it keeps one for up to a minute; useCache: false only bypasses it for private stores). A guest who
        // opened a name before it was taken must not get a 404 page cached forever. The SDK's own fetch (undici) also
        // stays outside Next's page caching.
        const r = await get(blobBase() + "shares/" + key + "?fresh=" + Date.now(), { access: "public" });
        return r?.statusCode === 200 ? ((await new Response(r.stream).json()) as T) : null;
      }
      return JSON.parse(await fs.readFile(path.join(SHARE_DIR, key), "utf8")) as T;
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  },
  /** Never overwrites unless asked: fails if the file exists (Blob's default, "wx" on disk). That is what claims a
      name. `overwrite` is only for an owner republishing their own invite (readJSON's ?fresh= query gets past the
      CDN copy of the old file). */
  async writeJSON(key: string, value: unknown, overwrite = false) {
    const body = JSON.stringify(value);
    if (SHARE_STORE === "blob") {
      await put("shares/" + key, body, { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: overwrite, cacheControlMaxAge: 31536000 });
      return;
    }
    await fs.mkdir(path.dirname(path.join(SHARE_DIR, key)), { recursive: true });
    await fs.writeFile(path.join(SHARE_DIR, key), body, { flag: overwrite ? "w" : "wx" });
  },
  async exists(key: string): Promise<boolean> {
    try {
      if (SHARE_STORE === "blob") await head("shares/" + key);
      else await fs.access(path.join(SHARE_DIR, key));
      return true;
    } catch (e) {
      if (missing(e)) return false;
      throw e;
    }
  },
  /** Stores one media file of a share and returns the URL the watch page loads it from. */
  async writeMedia(token: string, buf: Buffer, mime: string): Promise<string> {
    const name = createHash("sha1").update(buf).digest("hex").slice(0, 16) + MEDIA_TYPES[mime];
    if (SHARE_STORE === "blob") {
      const r = await put("shares/" + token + "/" + name, buf, { access: "public", contentType: mime, addRandomSuffix: true, cacheControlMaxAge: 31536000 });
      return r.url;
    }
    await fs.mkdir(path.join(SHARE_DIR, token), { recursive: true });
    await fs.writeFile(path.join(SHARE_DIR, token, name), buf);
    return "/api/share/" + token + "/media/" + name;
  },
};

function assertWritable() {
  // Vercel's filesystem is read-only: without a Blob store there is nowhere to keep shares.
  if (SHARE_STORE === "disk" && process.env.VERCEL) {
    throw new Error("Sharing needs a Vercel Blob store. Connect one to this project (Storage → Blob) and redeploy.");
  }
}

/* ---------------- shares ---------------- */

/** An error the API turns into this HTTP status (e.g. 409 when a name is taken). */
export class ShareError extends Error {
  constructor(public status: number, message: string, public suggestion?: string) {
    super(message);
  }
}

/** True once a share holds this name. */
export const nameTaken = async (name: string) => (await store.exists(name + "/project.json")) || (await store.exists(name + "/share.json"));

/** The first free name among base, base-<year>, base-2 ... base-9, then base-<random>. */
export async function suggestName(base: string, year?: string): Promise<string> {
  const stem = SLUG_RE.test(base) ? base.slice(0, 44).replace(/-+$/, "") : "invite";
  const tries = [stem, ...(year ? [stem + "-" + year] : []), ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => stem + "-" + n)];
  for (const t of tries) if (SLUG_RE.test(t) && !(await nameTaken(t))) return t;
  return stem + "-" + randomBytes(3).toString("hex");
}

/**
 * The automatic link name: the first free "<n>-<base>", counting per couple: 1-deepak-sonia, then 2-deepak-sonia...
 * Numbers fill up in order, so it doubles until it finds a free one and then halves back to the first free number:
 * about 2·log2(n) existence checks instead of n. (A gap, e.g. a deleted link, may get skipped; any free number is fine.)
 */
export async function nextNumberedName(base: string): Promise<string> {
  const stem = SLUG_RE.test(base) ? base.slice(0, 44).replace(/-+$/, "") : "invite";
  const at = (n: number) => n + "-" + stem;
  if (!(await nameTaken(at(1)))) return at(1);
  let lo = 1; // taken
  let hi = 2;
  while (await nameTaken(at(hi))) {
    lo = hi;
    hi *= 2;
    if (hi > 1e6) return stem + "-" + randomBytes(3).toString("hex");
  }
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (await nameTaken(at(mid))) lo = mid;
    else hi = mid;
  }
  return at(hi);
}

/* Owner key: the couple's browser gets a random key when it creates a link (kept in its localStorage), and the
   share stores only its sha256. That key is what lets the invite page treat a visitor as the couple (pay, leave a
   number) without accounts, and what stops a stranger from attaching their own number to someone else's link.
   share.json is public in Blob, which is fine for a hash of 144 random bits. */
export const newOwnerKey = () => randomBytes(18).toString("base64url");
export const ownerKeyHash = (key: string) => createHash("sha256").update(key).digest("hex");
export function isOwnerKey(share: Share, key: unknown): boolean {
  if (share.kind !== "live" || !share.ownerHash || typeof key !== "string" || !key) return false;
  const a = Buffer.from(ownerKeyHash(key), "hex");
  const b = Buffer.from(share.ownerHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** "3-deepak-sonia" → "deepak-sonia": the base of an automatic numbered name. */
export const numberedBase = (name: string) => name.replace(/^\d+-/, "");

export async function getShare(token: string): Promise<(Share & { path: string }) | null> {
  if (!ID.test(token)) return null;
  const s = await store.readJSON<Share>(token + "/share.json");
  if (!s) return null;
  return { ...s, path: s.kind === "video" ? path.join(EXPORT_DIR, s.file) : path.join(SHARE_DIR, token) };
}

export async function getLiveProject(token: string): Promise<Project | null> {
  if (!ID.test(token)) return null;
  return store.readJSON<Project>(token + "/project.json");
}

/** Link to a finished MP4 in ./exports. Reuses the token if that file was shared before. */
export async function createVideoShare(file: string, title: string): Promise<Share> {
  const name = path.basename(file);
  if (name !== file || path.extname(name).toLowerCase() !== ".mp4") throw new Error("Bad file name");
  await fs.access(path.join(EXPORT_DIR, name));
  for (const t of await fs.readdir(SHARE_DIR).catch(() => [] as string[])) {
    const s = await getShare(t);
    if (s?.kind === "video" && s.file === name) return s;
  }
  const share: Share = { token: newToken(), kind: "video", title: title.slice(0, 120), createdAt: Date.now(), file: name, vertical: /9x16/.test(name) };
  await store.writeJSON(share.token + "/share.json", share);
  return share;
}

const COLOR = /^#[0-9a-f]{3,8}$/i;

/**
 * Snapshot of a project as a live invitation. Data URLs (photos, video, music)
 * become stored files, so the watch page stays a few KB and media streams
 * separately. Media may only point at this app's own storage.
 */
export async function createLiveShare(project: Project, title: string, card: Partial<Card>, name: string, origin?: string, ownerHash?: string): Promise<Share> {
  assertWritable();
  if (!SLUG_RE.test(name)) throw new ShareError(400, "Use 3–50 lowercase letters, numbers and hyphens for the link name");
  const year = /\b(20\d\d)\b/.exec(typeof card.date === "string" ? card.date : "")?.[1];
  if (await nameTaken(name)) throw new ShareError(409, "That link name is taken", await suggestName(name, year));
  const token = name;
  // On failure remove only what this call created: an existing folder may hold another share's files.
  const hadDir = SHARE_STORE === "disk" && (await store.exists(name));
  let stored: Project;
  try {
    stored = await storeMedia(project, token);
    try {
      await store.writeJSON(token + "/project.json", stored); // claims the name
    } catch (e) {
      // Someone else claimed it between the check above and now.
      if (await nameTaken(name)) throw new ShareError(409, "That link name was just taken", await suggestName(name, year));
      throw e;
    }
  } catch (e) {
    const lostRace = e instanceof ShareError && e.status === 409;
    if (SHARE_STORE === "disk" && !hadDir && !lostRace) await fs.rm(path.join(SHARE_DIR, token), { recursive: true, force: true });
    throw e;
  }

  const share: Share = {
    token,
    kind: "live",
    title: title.slice(0, 120),
    createdAt: Date.now(),
    origin: origin && /^https?:\/\/[\w.-]+(:\d+)?$/.test(origin) ? origin : undefined,
    ownerHash,
    card: cardOf(card, stored),
    ...pricesNow(),
  };
  await store.writeJSON(token + "/share.json", share);
  return share;
}

/** Data URLs become stored files of this share; every other media URL must already be in this app's storage. */
async function storeMedia(project: Project, token: string): Promise<Project> {
  const stored = await mapDataUrls(project, async (src) => {
    const mime = mimeOfDataUrl(src);
    if (!MEDIA_TYPES[mime]) throw new Error("Unsupported media type " + (mime || "unknown"));
    const comma = src.indexOf(",");
    const meta = src.slice(0, comma);
    const body = src.slice(comma + 1);
    const buf = meta.endsWith(";base64") ? Buffer.from(body, "base64") : Buffer.from(decodeURIComponent(body));
    return store.writeMedia(token, buf, mime);
  });
  const ours = (SHARE_STORE === "blob" ? blobBase() : "/api/share/" + token + "/media/").toLowerCase(); // host names ignore case
  const foreign = allSrcs(stored).find((s) => !s.toLowerCase().startsWith(ours));
  if (foreign) throw new Error("Media must be uploaded to this app, not linked from " + foreign.slice(0, 60));
  return stored;
}

/** The preview card's colours, date and first photo, with safe fallbacks for anything the editor did not send. */
function cardOf(card: Partial<Card>, stored: Project): Card {
  const firstImage = (v: any): string | undefined => {
    if (Array.isArray(v)) return v.map(firstImage).find(Boolean);
    if (!v || typeof v !== "object") return undefined;
    if (v.kind === "image" && typeof v.src === "string") return v.src;
    return Object.values(v).map(firstImage).find(Boolean);
  };
  const pick = (k: keyof Card, fallback: string) => (typeof card[k] === "string" && COLOR.test(card[k] as string) ? (card[k] as string) : fallback);
  return {
    bg: pick("bg", "#4a0d1c"), bg2: pick("bg2", "#22050d"), ink: pick("ink", "#fff4e6"),
    soft: pick("soft", "#e8cfc0"), accent: pick("accent", "#e9c46a"), line: pick("line", "#c9a24a"),
    date: typeof card.date === "string" ? card.date.slice(0, 60) : undefined,
    photo: firstImage(stored.data),
  };
}

/**
 * The owner republishes their invite to the SAME link (a corrected time, a new photo): guests who already have the
 * link see the new version, and a paid link stays paid (paid.json is untouched). Only the browser that made the
 * link holds its owner key; anyone else gets 403. The caller revalidates /e/<name>.
 */
export async function updateLiveShare(name: string, key: unknown, project: Project, title: string, card: Partial<Card>): Promise<Share> {
  assertWritable();
  const found = await getShare(name);
  if (!found || found.kind !== "live" || !isOwnerKey(found, key)) throw new ShareError(403, "Only the person who made this invite can change it");
  const stored = await storeMedia(project, found.token);
  const { path: _path, ...old } = found;
  const share: Share = { ...old, title: title.slice(0, 120), updatedAt: Date.now(), card: cardOf(card, stored) };
  await store.writeJSON(found.token + "/project.json", stored, true);
  await store.writeJSON(found.token + "/share.json", share, true);
  return share;
}

/* ---------------- paid links (watermark removed) ---------------- */

/** paymentId / orderId / amount (paise) / paidAt: the first payment. covers: rupees paid on this link in all
    (payments lists every confirmed payment id). A record without `covers` is from before per-design prices
    (2026-11-14) and counts as paid in full, whatever its design costs today. part: only a greeting card's price was
    paid, or a wedding pack stepped in: on a `flat` link `covers` then counts, instead of "paid once, clear for good". */
export type Paid = { orderId: string; paymentId: string; amount: number; paidAt: number; covers?: number; payments?: string[]; pack?: string; part?: true };
const ORDER_ID = /^order_\w{6,40}$/;

/** Remembers which share a Razorpay order was made for, so one payment unlocks exactly one link. card: it was a greeting
    card then (lib/pricing.ts, isCard). Kept with the order, since the design can change before the money comes. */
export async function recordOrder(name: string, orderId: string, amountInr: number, card = false) {
  if (!ID.test(name) || !ORDER_ID.test(orderId)) throw new Error("Bad order");
  await store.writeJSON(name + "/order-" + orderId + ".json", { orderId, createdAt: Date.now(), amountInr, ...(card ? { card: true } : null) });
}

const ORDER_FILE = /^order-(order_\w{6,40})\.json$/;
/** amountInr: missing on orders from before 2026-12-25. pack: for the wedding pack (sold until 23 Nov 2026), so its
    payment also makes this link the couple's pack (markPack). */
export type OrderRecord = { orderId: string; createdAt: number; amountInr?: number; pack?: boolean; card?: boolean };

/**
 * The newest orders made for this link in the last 3 days, which is how long a payment can still turn good. Whoever
 * pays next may be on another phone or in another browser, so only the server can see that somebody already did.
 */
export async function recentOrders(name: string, max = 3): Promise<OrderRecord[]> {
  if (!ID.test(name)) return [];
  let files: { file: string; at: number }[] = [];
  if (SHARE_STORE === "blob") {
    const prefix = "shares/" + name + "/";
    const r = await list({ prefix: prefix + "order-", limit: 1000 }); // the Blob API, not the CDN
    files = r.blobs.map((b) => ({ file: b.pathname.slice(prefix.length), at: +new Date(b.uploadedAt) }));
  } else {
    const dir = path.join(SHARE_DIR, name);
    for (const file of await fs.readdir(dir)) if (ORDER_FILE.test(file)) files.push({ file, at: (await fs.stat(path.join(dir, file))).mtimeMs });
  }
  const newest = files.filter((f) => ORDER_FILE.test(f.file) && Date.now() - f.at < 3 * 86_400_000).sort((a, b) => b.at - a.at).slice(0, max);
  const all = await Promise.all(newest.map((f) => store.readJSON<OrderRecord>(name + "/" + f.file)));
  return all.filter((o): o is OrderRecord => !!o);
}

/** What was written down about an order of this link. */
export async function orderRecord(name: string, orderId: string): Promise<OrderRecord | null> {
  return ID.test(name) && ORDER_ID.test(orderId) ? store.readJSON<OrderRecord>(name + "/order-" + orderId + ".json") : null;
}

/* ---- Wedding pack: one link holds it (pack.json, written once its payment is confirmed); every other link of the
   same couple made on the same device is cleared from it (app/api/pay/pack, coverByPack). ---- */

/** Makes this link the holder of a paid wedding pack. Idempotent (verify and webhook both call it). */
export async function markPack(name: string, p: { orderId: string; paymentId: string }) {
  try {
    await store.writeJSON(name + "/pack.json", { ...p, paidAt: Date.now() });
  } catch (e) {
    if (!(await store.exists(name + "/pack.json"))) throw e;
  }
}

/** Asked from the Blob API like isPaid: the pack is checked right after it was bought. */
export async function hasPack(name: string): Promise<boolean> {
  return ID.test(name) && store.exists(name + "/pack.json");
}

/**
 * Clears a link from the couple's pack: paid.json with `covers` (the pack covers each invite up to that) and no money
 * of its own. A link already covered as much or more (paid itself, or before covers existed) is left alone.
 * Returns true when the link changed.
 */
export async function coverByPack(name: string, packLink: string, covers: number): Promise<boolean> {
  const id = "pack:" + packLink;
  const rec: Paid = { orderId: "pack", paymentId: id, amount: 0, paidAt: Date.now(), covers, payments: [id], pack: packLink, part: true };
  try {
    await store.writeJSON(name + "/paid.json", rec);
    return true;
  } catch (e) {
    if (!(await store.exists(name + "/paid.json"))) throw e;
  }
  const first = await store.readJSON<Paid>(name + "/paid.json");
  if (!first || typeof first.covers !== "number" || first.covers >= covers) return false;
  await store.writeJSON(name + "/paid.json", { ...first, covers, payments: [...(first.payments ?? [first.paymentId]), id], pack: packLink }, true);
  return true;
}

export async function orderBelongsTo(name: string, orderId: string) {
  return ID.test(name) && ORDER_ID.test(orderId) && store.exists(name + "/order-" + orderId + ".json");
}

/**
 * Asked from the Blob API (head), never the public URL: /api/pay/order checks this right before Checkout opens,
 * the CDN keeps that "not found" for up to a minute, and a page re-rendered from it after payment would keep
 * the watermark for good (it is cached forever). Throws if the check itself fails, for the same reason.
 */
export async function isPaid(name: string): Promise<boolean> {
  return ID.test(name) && store.exists(name + "/paid.json");
}

/**
 * Rupees still to pay before this link loses its watermark, for a design that costs `price` (lib/pricing.ts).
 * 0 = clear: a free design, paid in full, or paid before per-design prices existed. After moving a paid link to a
 * dearer design it is the difference. flat (share.json): every design costs the same on such a link, so once paid it
 * stays clear, whatever happens to the price later; only what was paid in `part` is counted.
 */
export async function amountDue(name: string, price: number, flat?: boolean): Promise<number> {
  if (price <= 0 || !ID.test(name)) return 0;
  if (!(await isPaid(name))) return price; // the API answer first: readJSON below goes through the CDN
  const paid = await store.readJSON<Paid>(name + "/paid.json");
  if (flat) return paid?.part ? Math.max(0, price - (paid.covers ?? 0)) : 0;
  if (!paid) return price;
  if (typeof paid.covers !== "number") return 0;
  return Math.max(0, price - paid.covers);
}

/**
 * Records a confirmed payment (checkout callback or webhook; the same payment twice is a no-op). The first one
 * creates paid.json with no-overwrite; a later, different payment (the difference after moving to a dearer design)
 * adds to `covers`. `price` is what the link's design costs now: money beyond it is a double payment to give back,
 * and is logged as REFUND NEEDED. On a `flat` link the first payment is all there is to pay, unless it is in `part` (amountDue).
 * Returns true when this payment was not recorded before: the checkout callback and the webhook both report every
 * payment, and whoever comes first gets true (that is what sends the one `payment_confirmed` event).
 */
export async function markPaid(name: string, paid: Paid, price: number, flat?: boolean): Promise<boolean> {
  const rupees = Math.round(paid.amount / 100);
  try {
    await store.writeJSON(name + "/paid.json", { ...paid, covers: rupees, payments: [paid.paymentId] });
    return true;
  } catch (e) {
    if (!(await store.exists(name + "/paid.json"))) throw e;
  }
  const first = await store.readJSON<Paid>(name + "/paid.json");
  if (!first || !paid.paymentId) return false;
  const seen = first.payments ?? [first.paymentId];
  if (seen.includes(paid.paymentId)) return false;
  const legacy = typeof first.covers !== "number"; // paid in full under the old single price
  const before = legacy || (flat && !first.part) ? price : first.covers!;
  const over = Math.min(rupees, before + rupees - price);
  if (over > 0) console.error("REFUND NEEDED: Rs " + over + " of payment " + paid.paymentId + " (Rs " + rupees + ") on link " + name + " which had Rs " + before + " of Rs " + price + " covered");
  const next: Paid = { ...first, payments: [...seen, paid.paymentId] };
  if (!paid.part) delete next.part; // the rest is paid: from here on it is clear for good
  if (!legacy) next.covers = first.covers! + rupees;
  await store.writeJSON(name + "/paid.json", next, true);
  return true;
}

/** The payment record of a link, or null when it is not paid (for the import into the link records). */
export const paidRecord = (name: string) => (ID.test(name) ? store.readJSON<Paid>(name + "/paid.json") : Promise.resolve(null));

/** The name of every share in storage, for the one-time import into the link records (lib/server/links.ts). */
export async function listShareNames(): Promise<string[]> {
  if (SHARE_STORE !== "blob") return (await fs.readdir(SHARE_DIR).catch(() => [] as string[])).filter((n) => ID.test(n));
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    // folded: one entry per folder under shares/, instead of every file of every share.
    const r = await list({ prefix: "shares/", mode: "folded", cursor, limit: 1000 });
    for (const f of r.folders) {
      const n = f.slice("shares/".length).replace(/\/$/, "");
      if (n !== "uploads" && ID.test(n)) out.push(n);
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

/** Path of one media file inside a disk share, or null if the name is not a plain file name. */
export function shareFile(token: string, name: string): string | null {
  if (!ID.test(token) || !/^[\w.-]+$/.test(name) || name.startsWith(".") || name.endsWith(".json")) return null;
  return path.join(SHARE_DIR, token, name);
}

/**
 * "localhost" links only work on this PC. When the editor is opened on
 * localhost, also offer the machine's Wi-Fi/LAN address so a phone on the
 * same network can open the link.
 */
export function lanOrigin(origin: string): string | null {
  const u = new URL(origin);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)) return null;
  // Skip Hyper-V / WSL / VM adapters (Windows lists them first); prefer home-router ranges.
  const ips = Object.entries(os.networkInterfaces())
    .filter(([name]) => !/vethernet|virtual|vmware|vbox|wsl|hyper-v|bluetooth|loopback/i.test(name))
    .flatMap(([, list]) => list ?? [])
    .filter((a) => a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254."))
    .map((a) => a.address)
    .sort((a, b) => Number(b.startsWith("192.168.")) - Number(a.startsWith("192.168.")));
  return ips.length ? u.protocol + "//" + ips[0] + (u.port ? ":" + u.port : "") : null;
}
