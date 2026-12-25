import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSense } from "@/components/AdSense";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq, SectionHead, faqItems, faqJsonLd } from "@/components/site/Faq";
import { LandingAbout } from "@/components/site/LandingAbout";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";
import { CATEGORIES } from "@/lib/catalog";
import { PAYMENTS } from "@/lib/features";
import { functionPath, statePath } from "@/lib/landing";
import { priceOf } from "@/lib/pricing";
import { canHavePage } from "@/lib/weddingPage";
import { occasionOf } from "@/lib/occasion";
import { REGIONS } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import { baseOf } from "@/lib/variants";
import { TEMPLATE_COPY, designTitle } from "@/lib/templateCopy";
import { TEMPLATES } from "@/lib/templates";
import { VERSION_COPY } from "@/lib/templates/languages";
import { VERSION_TEXT, VERSION_TITLE } from "@/lib/versionText";
import { TemplateDetail } from "./TemplateDetail";

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATES.map((t) => ({ id: t.id }));

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const t = TEMPLATES.find((x) => x.id === params.id);
  if (!t) return {};
  const base = baseOf(t.id);
  return pageMeta((VERSION_TITLE[t.id] ?? designTitle(t)) + " · " + BRAND, VERSION_TEXT[t.id]?.description ?? t.tagline + ". Preview it free with your names, then share it on WhatsApp.", "/templates/" + t.id, {
    image: "/og/" + base + ".jpg",
    imageAlt: t.name + " invitation design",
  });
}

export default function TemplatePage({ params }: { params: { id: string } }) {
  const t = TEMPLATES.find((x) => x.id === params.id);
  if (!t) notFound();
  const copy = TEMPLATE_COPY[t.id] ?? VERSION_COPY[t.id];
  const text = VERSION_TEXT[t.id]; // a language version: its own reading text instead of the shared lines
  const region = text ? REGIONS.find((r) => r.designs.includes(t.id)) : undefined;
  const price = priceOf(t.id);
  // schema.org Product: lets search engines and assistants state what this page offers and what it costs.
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t.name + " invitation",
    description: text ? text.description : copy ? copy.for + " " + copy.has : t.tagline,
    category: "Digital wedding invitation",
    brand: { "@type": "Brand", name: BRAND },
    url: SITE_URL + "/templates/" + t.id,
    image: SITE_URL + "/og/" + baseOf(t.id) + ".jpg",
    offers: { "@type": "Offer", price: PAYMENTS ? String(price) : "0", priceCurrency: "INR", availability: "https://schema.org/InStock", url: SITE_URL + "/templates/" + t.id },
  };
  if (text && region) {
    const general = faqItems()
      .filter((x) => /How long|RSVP|cost/.test(x.q))
      .map((x) => ({ q: x.q, a: x.text ?? String(x.a) }));
    const faqs = [...text.faqs, ...general];
    return (
      <div className="site">
        <JsonLd data={[ld, faqJsonLd(faqs), breadcrumbLd(SITE_URL, [["Home", "/"], [region.language + " invitations", statePath(region.id)], [t.name, "/templates/" + t.id]])]} />
        <AdSense />
        <SiteHeader />
        <TemplateDetail id={params.id} />
        <LandingAbout
          h={t.name}
          intro={[
            t.tagline + ". Type your names, dates and venue, watch it play, and send one link on WhatsApp. " +
              (PAYMENTS ? "Making it and getting the link is free; removing the watermark costs ₹" + price + ", once, wedding page included." : ""),
          ]}
          text={text}
          faqs={faqs}
          links={[
            {
              label: "More in " + region.language,
              items: [
                { href: statePath(region.id), text: region.language + " wedding invitations" },
                ...TEMPLATES.filter((x) => x.variantOf && x.lang === t.lang && x.id !== t.id).map((x) => ({ href: "/templates/" + x.id, text: (x.ritual ?? x.name) + " invitation" })),
              ],
            },
            { label: "By function", items: [{ href: functionPath(t.categories[0]), text: "All " + (CATEGORIES.find((c) => c.id === t.categories[0])?.label ?? "function").toLowerCase() + " invitations" }] },
          ]}
        />
        <SiteFooter />
      </div>
    );
  }
  return (
    <div className="site">
      <JsonLd data={[ld, breadcrumbLd(SITE_URL, [["Home", "/"], ["Designs", "/templates"], [t.name, "/templates/" + t.id]])]} />
      <AdSense />
      <SiteHeader />
      <TemplateDetail id={params.id} />
      {copy ? (
        <section className="sec t-about">
          <SectionHead label="About this design">
            {t.name} <em>invitation</em>
          </SectionHead>
          <p>{copy.for}</p>
          <p>{copy.has}</p>
          <p>
            You fill in your own names, dates and photos, watch it play, and get one link to send on WhatsApp. It opens in any phone&rsquo;s
            browser, with no app to install.{" "}
            {PAYMENTS ? "Making it and getting the link is free. Removing the watermark costs ₹" + price + ", once, and you watch the invitation without it before you decide." : ""}
          </p>
          {canHavePage(t.id) ? (
            <p>
              {occasionOf(t.id)
                ? "Under the invitation comes a page for your party, on the same link: the date, time and directions, what to wear, photos, good to know and RSVP. Guests see only what you filled in, and it is there for them until the party."
                : "Under the invitation comes your wedding page, on the same link: every function with its date, time and directions, what to wear, your story, photos, where to stay and RSVP. Guests see only what you filled in, and it is there for them until the wedding."}
            </p>
          ) : null}
          <h3>People use it for</h3>
          <ul>
            {copy.ask.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="sec surface">
        <SectionHead label="Questions" center>
          Frequently <em>asked.</em>
        </SectionHead>
        <Faq items={faqItems(t.id)} />
      </section>
      <SiteFooter />
    </div>
  );
}
