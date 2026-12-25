import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSense } from "@/components/AdSense";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Block } from "@/components/site/GuideText";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { BRAND } from "@/lib/brand";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/* /guides/<slug>: one wedding guide (lib/guides.ts). Static, built at deploy. */

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

/** "3 December 2026" as 2026-12-03, whatever the build machine's time zone. */
const isoDay = (d: string) => new Date(d + " UTC").toISOString().slice(0, 10);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = guideBySlug(params.slug);
  if (!g) return {};
  return pageMeta(g.title + " · " + BRAND, g.description, "/guides/" + g.slug);
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = guideBySlug(params.slug);
  if (!g) notFound();
  const related = g.related.map(guideBySlug).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <div className="site legal">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: g.title,
            description: g.description,
            dateModified: isoDay(g.updated),
            inLanguage: "en-IN",
            mainEntityOfPage: SITE_URL + "/guides/" + g.slug,
            author: { "@type": "Organization", name: BRAND, url: SITE_URL + "/about" },
            publisher: { "@type": "Organization", name: BRAND, url: SITE_URL },
          },
          breadcrumbLd(SITE_URL, [["Home", "/"], ["Guides", "/guides"], [g.title, "/guides/" + g.slug]]),
        ]}
      />
      <AdSense />
      <SiteHeader />
      <main className="legal-body guide">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/guides">Guides</Link>
        </nav>
        <article>
          <h1>{g.title}</h1>
          <p className="legal-meta">
            By the {BRAND} team · Updated {g.updated} · {g.minutes} min read
          </p>
          <aside className="guide-answer" aria-label="Quick answer">
            <span>Quick answer</span>
            <p>{g.answer}</p>
          </aside>
          {g.intro.map((p, i) => (
            <p key={i} className={i === 0 ? "guide-lead" : undefined}>
              {p}
            </p>
          ))}
          {g.sections.length > 3 ? (
            <nav className="guide-toc" aria-label="In this guide">
              <span>In this guide</span>
              <ol>
                {g.sections.map((s, i) => (
                  <li key={i}>
                    <a href={"#s" + (i + 1)}>{s.h}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          {g.sections.map((s, i) => (
            <section key={i} id={"s" + (i + 1)}>
              <h2>{s.h}</h2>
              {s.blocks.map((b, j) => (
                <Block key={j} b={b} />
              ))}
            </section>
          ))}
        </article>

        <aside className="guide-cta">
          <b>Making your invitation?</b>
          <p>Type your names and details into a design and get an animated invitation page to send on WhatsApp, with directions, calendar and RSVP buttons for your guests.</p>
          <Link href="/templates" className="cta-btn">
            Browse designs →
          </Link>
          {g.designs?.length ? (
            <div className="lang-row guide-designs">
              {g.designs.map((d) => (
                <Link key={d.href} href={d.href} prefetch={false} className="chip-o">
                  {d.text}
                </Link>
              ))}
            </div>
          ) : null}
        </aside>

        {related.length ? (
          <section className="guide-related">
            <h2>Related guides</h2>
            <ul>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={"/guides/" + r.slug}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
