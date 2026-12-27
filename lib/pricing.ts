/* What it costs to remove the watermark from an invite (rupees, one time).

   One price for every design, the wedding page included: FLAT_PRICE_INR (owner, 2026-12-27; ₹499 from 25 Dec, ₹59 from
   24 Dec and ₹99 from 23 Nov 2026), and the site says so upfront.
   A price rise never reaches a link that exists already: its share.json keeps the prices it was made at (`price`, and
   `cardPrice` for a greeting card), and it costs that or today's price, whichever is lower. Links from before that mark were
   promised PROMISED_INR at most: those with `flat: true` (since 23 Nov) cost it, older ones what their design cost
   then (LEGACY, below). Always price a real link with priceForLink(templateId, share).

   Prices live here, in one dependency-free file, so the server (orders, the invite page) can read them without loading
   the templates. Changing a price never touches links that are already paid: a payment records how many rupees it
   covers (lib/server/share.ts, Paid.covers), and a link is clear of the watermark while that covers its price. */

import { PAYMENTS } from "./features";
import { baseOf } from "./variants";

/** What removing the watermark costs, whatever the design. The one number to change for a new price. */
export const FLAT_PRICE_INR = 199;
/** The most a link without a `price` of its own may cost: what the site said while it was made. */
const PROMISED_INR = Math.min(59, FLAT_PRICE_INR);

/** Greeting cards without a wedding page (lib/weddingPage.ts, canHavePage) keep the price of an invite alone. */
const CARD_PRICE_INR = 59;
const CARDS = new Set(["new-year-wishes", "new-year-resolutions"]);
/** A payment for one of these does not pay for a wedding: turned into one, the link owes the rest (Paid.part, share.ts). */
export const isCard = (templateId: string) => CARDS.has(baseOf(templateId));

/** What a new link writes down in its share.json. */
export const pricesNow = () => ({ flat: true as const, price: FLAT_PRICE_INR, cardPrice: CARD_PRICE_INR });

/** What a link made today costs to clear of the watermark; 0 when payments are off. */
export function priceOf(templateId?: string): number {
  if (!PAYMENTS) return 0;
  return templateId && isCard(templateId) ? Math.min(CARD_PRICE_INR, FLAT_PRICE_INR) : FLAT_PRICE_INR;
}

const PRICE_FLOOR = 9;

/** The per-design prices before the flat price (₹9 to ₹399; unlisted, so newer than these = PROMISED_INR). Only links without `flat` use it. */
const LEGACY: Record<string, number> = {
  "blush-botanical": 9,
  "aurora-modern": 9,
  "sagai-rings": 9,
  "haldi-marigold": 29,
  "mehendi-paisley": 29,
  "polaroid-memories": 29,
  "sangeet-night": 99,
  "reception-gala": 99,
  "royal-mandala": 99,
  "south-kalyanam": 99,
  "tamil-thirumanam": 99,
  "telugu-pelli": 99,
  "kerala-vivaham": 99,
  "kannada-maduve": 99,
  "hindi-shubh-vivah": 99,
  "punjabi-viah": 99,
  "nikah-mubarak": 149,
  "anand-karaj": 149,
  "holy-matrimony": 149,
  "shubh-mangal": 149,
  "shubho-bibaho": 149,
  "rajwada-palace": 149,
  "floral-rangoli": 49,
  "lavender-garden": 29,
  "shaadi-utsav": 299,
  "cinematic-reel": 399,
};

/** The old per-design price (a language version costs what its design costs), for links without `flat`. */
function legacyPriceOf(templateId: string): number {
  if (!PAYMENTS) return 0;
  const p = LEGACY[templateId] ?? LEGACY[baseOf(templateId)] ?? PROMISED_INR;
  return p <= 0 ? 0 : Math.min(PROMISED_INR, Math.max(PRICE_FLOOR, Math.round(p)));
}

/* Links made while a design was free stay free: its couple sent it out without a watermark, and it must not grow one.
   The cut-off is the release that made them ₹9: commit 4b6dfa0 at 16:24 IST on 17 Nov, live a few minutes later
   (16:35 leaves room for the deploy). Keyed by design; versions follow it. */
const RELEASED_9 = Date.parse("2026-11-17T16:35:00+05:30");
const FREE_UNTIL: Record<string, number> = {
  "blush-botanical": RELEASED_9,
  "aurora-modern": RELEASED_9,
  "sagai-rings": RELEASED_9,
};

/** What THIS link costs: the price it was made at (`price` in its share.json) or today's if that is lower; a link from
    before that mark at most PROMISED_INR, or 0 when it was made while its design was free (FREE_UNTIL). Use this, not
    priceOf, wherever a real link is priced: its invite page, its order and its payment. */
export function priceForLink(templateId: string, link: { createdAt: number; flat?: boolean; price?: number; cardPrice?: number }): number {
  if (link.flat) return Math.min(priceOf(templateId), (isCard(templateId) ? link.cardPrice : link.price) ?? PROMISED_INR);
  const until = FREE_UNTIL[templateId] ?? FREE_UNTIL[baseOf(templateId)];
  return until && link.createdAt < until ? 0 : legacyPriceOf(templateId);
}

/** What a link costs now, as the site and the policy pages say it ("₹199"). */
export const PRICE_MIN = FLAT_PRICE_INR;
export const PRICE_RANGE = "₹" + PRICE_MIN;

/* ---- Wedding pack (owner, 2026-11-17): one payment for every invite of one couple's wedding. ----
   No longer sold (2026-11-23: one flat price per invite). A pack already bought keeps covering that couple's links, each
   up to PACK_COVERS rupees (app/api/pay/pack; Terms, section 6). */
export const PACK_COVERS = 149;
