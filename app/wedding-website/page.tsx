import type { Metadata } from "next";
import Link from "next/link";
import { AdSense } from "@/components/AdSense";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq, SectionHead, faqJsonLd, type QA } from "@/components/site/Faq";
import { Block } from "@/components/site/GuideText";
import { MobileCta } from "@/components/site/MobileCta";
import { PagePhoneTour } from "@/components/site/PageShowcase";
import { SAMPLE } from "@/components/site/samplePage";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BRAND } from "@/lib/brand";
import { PAYMENTS } from "@/lib/features";
import { GUIDES, guideBySlug, type GuideBlock } from "@/lib/guides";
import { functionPagePath } from "@/lib/landing";
import { PRICE_RANGE } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { DESIGNS } from "@/lib/templates";
import { PAGE_MAX } from "@/lib/weddingPage";

/* /wedding-website: for people (and the assistants they ask) who search "wedding website India", "free wedding website with
   RSVP", "wedding website for WhatsApp". What ours is, how to make it, and when something else is the better choice. How RSVP
   and privacy work in general is the guide's subject (/guides/wedding-invitation-website-with-rsvp-india): link to it, don't
   repeat it here. Every line must be true of components/wedding, lib/weddingPage.ts and lib/rsvp.ts. No prices of others:
   the cost guide has those, with their sources. */

const PATH = "/wedding-website";
const TITLE = "Wedding website in India with WhatsApp RSVP, free to make";
const DESCRIPTION =
  "Make a wedding website for an Indian wedding on your phone: every function, map, dress code, story, photos and RSVP on WhatsApp, under an animated invitation. One link for all.";
export const metadata: Metadata = pageMeta(TITLE + " · " + BRAND, DESCRIPTION, PATH);

const price = PAYMENTS
  ? "Making the website and sending the link costs nothing; guests then see a preview watermark on it. Removing the watermark costs " + PRICE_RANGE + ", once, for the invitation and the website together."
  : "Making the website and sending the link costs nothing.";

const ON_IT: [string, string][] = [
  ["All your functions", "Haldi, mehendi, sangeet, the wedding, the reception: in order, each with its date, time, place and what to wear."],
  ["Directions and calendar", "Each venue opens in Google Maps. Each function goes into the guest's calendar in a tap or two."],
  ["Dress code, in colours", "A line about what to wear, and up to " + PAGE_MAX.colours + " colours that go well together."],
  ["Your story and photos", "How you met, in your own words, and up to " + PAGE_MAX.photos + " photos."],
  ["Good to know", "Where to stay, parking, the nearest station: the things relatives call to ask."],
  ["RSVP on WhatsApp", "A button or a short form. The reply arrives in your own WhatsApp, or a family member's."],
];

const SECTIONS: { h: string; blocks: GuideBlock[] }[] = [
  {
    h: "How do I make a wedding website?",
    blocks: [
      {
        steps: [
          "Choose one of the [designs](/templates). It becomes the invitation your guests see first.",
          "Type your names, the date and the venue. That is already enough for a website: the page fills itself in from them.",
          "Add what you like under \"Wedding page\": the other functions, what to wear, your story, photos, where to stay. Skip the rest. A part you leave empty is simply not there.",
          "Add a mobile number for replies, if you want RSVPs.",
          "Press \"Get wedding link\" and send the link on WhatsApp.",
        ],
      },
      "The names, date and venue take about two minutes. You can come back for the rest: edit in the same browser, get the link again, and the same link shows the change to everyone who has it.",
    ],
  },
  {
    h: "What do guests see on WhatsApp?",
    blocks: [
      "A link with your names in the address and a small preview card. They tap it and it opens in the phone's browser. There is no app to install and nothing to sign in to. First the invitation plays, with your music if you added some. Then they scroll through the page.",
      "On the morning of the wedding, what a guest needs is the time or the address, not the opening again. So when someone who has seen your page opens the link once more on the same phone, it goes straight to the page.",
    ],
  },
];

/** Three ways to do it, each with what it is good at. We sell one of them, so the other two get their due. */
const WAYS: { name: string; us?: boolean; good: string; less: string; pick: string }[] = [
  {
    name: "A card as an image or PDF",
    good: "Opens inside WhatsApp, even with no internet later. You can make one free in a design app.",
    less: "Nothing on it can be tapped. If a time changes, you send it again to everybody, and the old one stays in their phones.",
    pick: "One function, few guests, no headcount needed.",
  },
  {
    name: "A site from a designer or agency",
    good: "Made for you alone: your own web address, your own layout, a password, anything you ask for.",
    less: "You brief them, wait and approve. Ask what a small change costs, and who pays for the address and hosting next year.",
    pick: "You want something nobody else has, and have the time and budget.",
  },
  {
    name: "A page from " + BRAND,
    us: true,
    good: "Ready today, from your phone. You change it yourself. The invitation, map, calendar and RSVP come on one link.",
    less: "The design is ours and other couples can choose it too. No web address of your own, no password, no guest list to manage.",
    pick: "You want everything in one place for the family groups, without a project.",
  },
];

const FAQS: QA[] = [
  { q: "Can I make a wedding website for free?", a: "Yes. " + price + (PAYMENTS ? " You see it without the watermark before you decide, and there is no subscription." : "") },
  {
    q: "Can one website hold all our functions?",
    a: "Yes. The invitation shows the main function, or all of them if you choose a design made for that, and the page can list up to " + PAGE_MAX.functions + " more. Each has its own date, time, place and dress code. Remember that everyone with the link sees every function on it.",
  },
  { q: "How do guests RSVP?", a: "They tap RSVP, and WhatsApp opens with the reply written, ready to send to the number you gave. With the form they first say how many are coming and to which functions. We keep a count for you, never their names or answers." },
  { q: "Can I use my own domain name?", a: "No. Your page has an address on our site with your first names in it, such as " + SITE_URL.replace(/^https?:\/\//, "") + "/e/1-aarav-ananya. If a domain of your own matters to you, a designer or a general website builder is the better choice." },
  { q: "Will our wedding website show up on Google?", a: "We ask search engines not to list invitations. There is no password, though, so anyone who has the link can open the page. Leave out anything you would not put on a printed card." },
  { q: "Can it be in Hindi, Tamil or another Indian language?", a: "Everything you type can be in any language, and there are invitation designs written in Hindi, Tamil, Telugu, Malayalam, Kannada, Punjabi, Marathi and Bengali. The page's own headings and buttons are in English." },
];

const SHOWN = DESIGNS.slice(0, 6);
const READ = ["wedding-invitation-website-with-rsvp-india", "digital-wedding-invitation-cost-india", "how-to-collect-rsvps", "wedding-invitation-details-checklist"].map(guideBySlug).filter((g): g is (typeof GUIDES)[number] => !!g);
const FUNCTIONS = [["wedding", "Wedding"], ["multi-event", "All functions on one link"], ["engagement", "Engagement"], ["haldi", "Haldi"], ["mehendi", "Mehendi"], ["sangeet", "Sangeet"], ["reception", "Reception"]] as const;

export default function WeddingWebsitePage() {
  return (
    <div className="site">
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebPage", name: TITLE, description: DESCRIPTION, url: SITE_URL + PATH, inLanguage: "en-IN", publisher: { "@type": "Organization", name: BRAND, url: SITE_URL } },
          faqJsonLd(FAQS),
          breadcrumbLd(SITE_URL, [["Home", "/"], ["Wedding website", PATH]]),
        ]}
      />
      <AdSense />
      <SiteHeader />
      <main>
        <section className="sec pshow ww-top">
          <div className="pshow-head">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link> / Wedding website
            </nav>
            <h1>
              Your wedding website, <em>sent as one WhatsApp link.</em>
            </h1>
            <p className="lead">
              An animated invitation, and under it a page with every function, the map, what to wear, your story, photos and RSVP. Made for Indian weddings, on your phone, in minutes.
            </p>
            <div className="pshow-go ww-go">
              <Link href="/create" className="cta-btn lg">
                Make my wedding website
              </Link>
              <Link href={"/sample/" + SAMPLE} prefetch={false} className="text-link">
                See a sample page
              </Link>
            </div>
            {PAYMENTS ? <p className="ww-price">Free to make and send. {PRICE_RANGE} once removes the watermark.</p> : null}
          </div>
          <PagePhoneTour />
        </section>

        <section className="sec surface">
          <SectionHead label="What is on it" center>
            Everything they would <em>call to ask.</em>
          </SectionHead>
          <ul className="ww-on">
            {ON_IT.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="sec">
          <article className="land-read">
            {SECTIONS.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.blocks.map((b, i) => (
                  <Block key={i} b={b} />
                ))}
              </section>
            ))}
          </article>
        </section>

        <section className="sec surface">
          <SectionHead label="Compare" center>
            Image, agency <em>or this?</em>
          </SectionHead>
          <p className="sec-lead centered">We make one of the three, so we are not neutral. Here is when each is the right choice.</p>
          <div className="ww-ways">
            {WAYS.map((w) => (
              <article key={w.name} className={w.us ? "us" : undefined}>
                <h3>{w.name}</h3>
                <dl>
                  <dt>Good</dt>
                  <dd>{w.good}</dd>
                  <dt>Less good</dt>
                  <dd>{w.less}</dd>
                  <dt>Choose it when</dt>
                  <dd>{w.pick}</dd>
                </dl>
              </article>
            ))}
          </div>
          <p className="ww-more">
            {price} What others charge is in <Link href="/guides/digital-wedding-invitation-cost-india">what a digital invitation costs in India</Link>.
          </p>
        </section>

        <section className="sec">
          <SectionHead label="Designs" center>
            Start with <em>a design.</em>
          </SectionHead>
          <div className="ww-designs">
            {SHOWN.map((t) => (
              <Link key={t.id} href={"/templates/" + t.id} prefetch={false}>
                <img src={"/posters/" + t.id + ".webp"} width={360} height={640} loading="lazy" decoding="async" alt={t.name + " invitation design"} />
                <b>{t.name}</b>
              </Link>
            ))}
          </div>
          <div className="sec-cta">
            <Link href="/templates" className="ghost-btn">
              See all {DESIGNS.length} designs
            </Link>
          </div>
        </section>

        <section className="sec surface">
          <SectionHead label="Questions" center>
            Before you <em>start.</em>
          </SectionHead>
          <Faq items={FAQS} />
        </section>

        <nav className="sec t-about" aria-label="Related pages">
          <div className="land-links">
            <h3>Invitations by function</h3>
            <div className="lang-row">
              {FUNCTIONS.map(([id, text]) => (
                <Link key={id} href={functionPagePath(id)} prefetch={false} className="chip-o">
                  {text}
                </Link>
              ))}
            </div>
          </div>
          <div className="land-links">
            <h3>Guides</h3>
            <ul className="ww-read">
              {READ.map((g) => (
                <li key={g.slug}>
                  <Link href={"/guides/" + g.slug} prefetch={false}>
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </main>
      <SiteFooter />
      <MobileCta href="/create" label="Make my wedding website" note="Free to make" watch=".ww-go" />
    </div>
  );
}
