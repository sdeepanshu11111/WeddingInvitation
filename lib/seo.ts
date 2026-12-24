import type { Metadata } from "next";
import { BRAND } from "./brand";

/**
 * Metadata for a public site page: title, description, its one official address (canonical) and the Open Graph / Twitter
 * tags that make a pasted link show a title, a description and a picture. Relative URLs resolve against metadataBase
 * (app/layout.tsx, SITE_URL). Not for /e/<name> invites: those are noindex and have their own card (app/e/[slug]/page.tsx).
 *
 * History: canonical tags, JSON-LD, the sitemap and the state / wording pages went in on 14-17 Nov 2026 and out again on 18 Nov
 * (organic visits had fallen; analytics had also started leaving bots out that week, so the cause was never known). Back
 * together on 24 Dec 2026: 49 visitors in 13 days, 4 of them from Google, gave nothing to protect, and /templates?state=,
 * ?category= and ?utm_source= were all listed as separate copies of one page.
 *
 * `path` is the canonical address: pass the official page's, not the one with a query. `image`: a 1200x630 picture under
 * /public (scripts/og.mjs makes one per design).
 */
export function pageMeta(full: string, description: string, path: string, opts: { noindex?: boolean; image?: string; imageAlt?: string } = {}): Metadata {
  // Google cuts a title at about 60 characters: a long one keeps its words and leaves the brand off.
  const title = full.length > 72 && full.endsWith(" · " + BRAND) ? full.slice(0, -(BRAND.length + 3)) : full;
  const images = [{ url: opts.image ?? "/og/sandhya-mahal.jpg", width: 1200, height: 630, alt: opts.imageAlt ?? "An animated wedding invitation made with " + BRAND }];
  return {
    title,
    description,
    ...(opts.noindex ? { robots: { index: false, follow: true } } : { alternates: { canonical: path } }),
    openGraph: { title, description, url: path, siteName: BRAND, type: "website", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
