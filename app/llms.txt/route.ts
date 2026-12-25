import { BRAND } from "@/lib/brand";
import { CATEGORIES } from "@/lib/catalog";
import { PAYMENTS } from "@/lib/features";
import { GUIDES } from "@/lib/guides";
import { functionPagePath, statePath } from "@/lib/landing";
import { PRICE_RANGE } from "@/lib/pricing";
import { REGIONS } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import { STATE_TEXT } from "@/lib/stateText";
import { DESIGNS } from "@/lib/templates";
import { VERSION_TEXT, VERSION_TITLE } from "@/lib/versionText";

/* /llms.txt: what the site is, in plain words, for AI assistants (ChatGPT, Perplexity, Gemini, Claude…) that answer
   questions like "where can I make an animated Tamil wedding invitation to send on WhatsApp". The llms.txt convention:
   a title, a one-line summary, then sections of links. Built at deploy from the same data as the pages, so the lists stay true.

   Back 2026-12-03 (it was removed in the 18 Nov SEO rollback). Links only to indexable pages (the ones in app/sitemap.ts). The price is stated on
   purpose (owner, 2026-12-24): most visitors arrive from ChatGPT, and "what does it cost" is what they ask it. */

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# " + BRAND,
    "",
    "> Animated wedding and function invitations for Indian families, each on its own web page that guests open from one WhatsApp link (no app). Make one free in the browser in a few minutes, with no sign-up" +
      (PAYMENTS ? "; removing the preview watermark costs " + PRICE_RANGE + ", once, for the invitation and its wedding page." : "."),
    "",
    "- " + DESIGNS.length + " designs: Hindu, South Indian, Marathi, Bengali, Muslim (Nikah, Walima), Sikh (Anand Karaj), Christian (church) and modern.",
    "- Versions written in Hindi, Tamil, Telugu, Malayalam, Kannada, Punjabi, Marathi and Bengali.",
    "- Every function: engagement, haldi, mehendi, sangeet, wedding, reception, save the date, or all of them in one invitation.",
    "- Guests can add each function to their calendar, open directions to the venue and RSVP on WhatsApp from the end of the invitation.",
    "- Under the invitation there is a wedding page (a small wedding website): all functions with date, time and place, map and directions, dress code, the couple's story, photos, where to stay, and RSVP. It comes with every wedding design, on the same link.",
    "- It is a web page, not a video file: nothing to download, and the couple can change it after sending; the same link shows the change.",
    "- Plays upright on phones and widescreen on TVs; music and the couple's photos and video can be added.",
    ...(PAYMENTS ? ["- Price: free to make, watch and share with a watermark. " + PRICE_RANGE + " (INR, one time, any wedding design) removes the watermark from that invitation and its wedding page for every guest. UPI, cards or net banking through Razorpay. No subscription."] : []),
    "",
    "## Start",
    "- [Make an invitation](" + SITE_URL + "/create): the studio, free, no sign-up",
    "- [All designs](" + SITE_URL + "/templates)",
    "- [Wedding website](" + SITE_URL + "/wedding-website): the page under every wedding invitation, what is on it, how to make it, and how it compares with an agency-made site and a card image",
    "",
    "## Designs by function",
    ...CATEGORIES.map((c) => "- [" + c.label + " invitations](" + SITE_URL + functionPagePath(c.id) + "): " + c.blurb),
    "",
    "## Wedding invitations by language",
    ...REGIONS.map((r) => "- [" + r.language + " wedding invitations, " + r.label + "](" + SITE_URL + statePath(r.id) + ")" + (STATE_TEXT[r.id] ? ": " + STATE_TEXT[r.id].description : "")),
    "",
    "## Designs",
    ...DESIGNS.map((t) => "- [" + t.name + "](" + SITE_URL + "/templates/" + t.id + "): " + t.tagline),
    "",
    "## Function invitations in Indian languages",
    ...Object.entries(VERSION_TITLE).map(([id, title]) => "- [" + title + "](" + SITE_URL + "/templates/" + id + ")" + (VERSION_TEXT[id] ? ": " + VERSION_TEXT[id].description : "")),
    "",
    "## Guides for Indian wedding invitations",
    ...GUIDES.map((g) => "- [" + g.title + "](" + SITE_URL + "/guides/" + g.slug + "): " + g.description),
    "- [Wedding invitation wording in English](" + SITE_URL + "/wording/english): lines to copy, part by part, and two complete cards",
    "- [Wedding card matter in Hindi](" + SITE_URL + "/wording/hindi): शादी कार्ड का मैटर, with the meaning in English",
    "",
    "## About and policies",
    "- [About " + BRAND + "](" + SITE_URL + "/about)",
    "- [Terms](" + SITE_URL + "/terms)",
    "- [Refunds](" + SITE_URL + "/refunds)",
    "- [Privacy](" + SITE_URL + "/privacy)",
    "- [Contact](" + SITE_URL + "/contact)",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
