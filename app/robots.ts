import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** /robots.txt (back 2026-11-23 for the AdSense review; removed in the 18 Nov SEO rollback): the site pages are for
    crawlers; the export pages, the admin list and the API are not. Invites (/e/<name>) are deliberately NOT disallowed:
    they carry a noindex tag, and a crawler that is forbidden to fetch a page never sees that tag and may still list the
    bare address (which has the names).

    AI search (2026-12-03, owner: most organic visits come from ChatGPT): the search and AI-assistant crawlers are named
    and welcomed explicitly. ChatGPT search reads OpenAI's own crawlers (OAI-SearchBot indexes, ChatGPT-User fetches a page
    a user asked about) and Bing's index; Perplexity, Gemini (Google-Extended), Claude and Copilot (Bingbot) likewise.
    A crawler that matches a named group ignores the "*" group, so every group carries the same disallow list. */
const BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
];
const DISALLOW = ["/api/", "/admin", "/render", "/client-render"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: BOTS, allow: "/", disallow: DISALLOW }, { userAgent: "*", allow: "/", disallow: DISALLOW }],
    sitemap: SITE_URL + "/sitemap.xml",
    host: SITE_URL,
  };
}
