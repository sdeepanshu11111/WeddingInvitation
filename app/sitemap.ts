import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/catalog";
import { GUIDES } from "@/lib/guides";
import { functionPagePath, statePath } from "@/lib/landing";
import { REGIONS } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import { DESIGNS } from "@/lib/templates";
import { LOCALIZED, versionsOf } from "@/lib/variants";

/** /sitemap.xml (back 2026-11-23 for the AdSense review): only the pages that are indexable today: home, the design
    browser, the studio, one page per function and per state language (back 2026-12-24), one per design and per language version, the
    guides, the English and Hindi wording pages, about and the policy pages. The other wording pages are noindex until a native
    reader has been through them (app/wording/[lang]). Invites are private. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "weekly"): MetadataRoute.Sitemap[number] => ({
    url: SITE_URL + path,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1),
    page("/templates", 0.9),
    ...CATEGORIES.map((c) => page(functionPagePath(c.id), 0.8)),
    ...DESIGNS.map((t) => page("/templates/" + t.id, 0.7)), 
    ...LOCALIZED.flatMap((b) => versionsOf(b).map((id) => page("/templates/" + id, 0.7))), // the language versions: own text since 2026-12-24 (lib/versionText.ts)
    ...REGIONS.map((r) => page(statePath(r.id), 0.8)),
    page("/wedding-website", 0.9),
    page("/create", 0.6),
    page("/guides", 0.8),
    ...GUIDES.map((g) => ({ ...page("/guides/" + g.slug, 0.8, "monthly"), lastModified: new Date(g.updated) })),
    ...["/wording", "/wording/english", "/wording/hindi"].map((p) => page(p, 0.7, "monthly")),
    page("/about", 0.4, "monthly"),
    ...["/privacy", "/terms", "/refunds", "/contact"].map((p) => page(p, 0.2, "monthly")),
  ];
}
