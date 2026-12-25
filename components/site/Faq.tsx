import Link from "next/link";
import type { ReactNode } from "react";
import { LEADS, PAYMENTS, VIDEO_EXPORT } from "@/lib/features";
import { PRICE_RANGE, priceOf } from "@/lib/pricing";
import { canHavePage } from "@/lib/weddingPage";

/** text: the answer as plain words, for search engines (FAQ structured data, faqJsonLd). Needed when `a` is not a string. */
export type QA = { q: string; a: ReactNode; text?: string };

/** schema.org FAQPage for a list of questions: search engines and AI assistants read the answers from it. */
export function faqJsonLd(items: QA[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items
      .map((x) => ({ q: x.q, text: x.text ?? (typeof x.a === "string" ? x.a : "") }))
      .filter((x) => x.text)
      .map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.text } })),
  };
}

/** Answers describe what the app really does today (flags included), so they stay true as features switch on. `id`: on that
    design's own page; a greeting card has no wedding page and its own price. */
export function faqItems(id?: string): QA[] {
  if (id && !canHavePage(id)) return cardItems(id);
  const items: QA[] = [
    {
      q: "How long does it take?",
      a: "About two minutes. Choose a design, type the names, date and venue, and the preview updates as you type. Your link is ready the moment you press Get wedding link.",
    },
    {
      q: "Do guests need an app?",
      a: "No. The invitation opens in the phone's browser from WhatsApp, SMS or email, with your music if you add some. It plays upright on phones and widescreen on laptops and TVs.",
    },
    {
      q: "Can I change it after sharing?",
      a: "Yes. Edit it in the studio on the same phone or computer you made it on and press Get wedding link again: the same link shows the new version, invitation and wedding page, to everyone who has it, and a paid invite stays paid. From another device, the change goes on a new link.",
    },
    {
      q: "What can guests do on the invitation?",
      a: "It plays by itself. They can tap to skip ahead and hold to pause. As it plays, and again on the wedding page under it, they can add your functions to their calendar and open directions to the venue, and if you add a mobile number they can RSVP on WhatsApp. If you like, you can also ask them one question about the two of you.",
    },
    {
      q: "What is the wedding page?",
      a: "A page under your invitation that guests scroll through and come back to: all your functions with date, time and place, directions, what to wear, your story, photos, where to stay and RSVP. It starts with what you typed for the invitation, and you add the rest if you like. Guests see only the parts you filled in.",
    },
    {
      q: "Who can see it?",
      a: "Anyone who has your link, because guests need no password. We ask search engines not to list it, but guests can forward it, so leave out anything private, such as a room number. You can switch the wedding page off at any time.",
    },
    {
      q: "Can guests RSVP?",
      a: "Yes. Choose a WhatsApp button, or a short RSVP form where guests say if they are coming, how many and for which functions (food preference too, if you ask). The reply goes straight to your WhatsApp or a family member's, and with the form your invite shows you how many have said yes. We don't keep their names or answers.",
    },
    {
      q: "Which communities and languages?",
      a: "Hindu, South Indian, Marathi, Bengali, Muslim, Sikh, Christian and modern designs, and versions written in Hindi, Punjabi, Marathi, Bengali, Tamil, Telugu, Malayalam and Kannada. Everything you type stays in your own words.",
    },
  ];
  if (VIDEO_EXPORT)
    items.push({ q: "Can I download an MP4?", a: "Yes. Export a real MP4 in 9:16 for Reels and WhatsApp Status or 16:9 for YouTube and TV, at 720p, 1080p or 4K." });
  if (LEADS || PAYMENTS)
    items.push({
      q: "Do I have to give my WhatsApp number or email?",
      a: "It is optional: your link works without it. If you add one, we use it only to help you with your invitation and remind you about it. We never sell or share your details, and we stop as soon as you reply STOP.",
    });
  if (PAYMENTS)
    items.push({
      q: "What does it cost? And can I get a refund?",
      text:
        "Making your invitation and getting your wedding link is free. You see it without the watermark first; after that the watermark comes on, and " + PRICE_RANGE + ", paid once, removes it from the invitation and its wedding page, instantly, at the same address your guests already have. All your functions can stand on that one page, every wedding design costs the same, and there is no subscription. If you pay and the watermark stays, we fix it or refund you.",
      a: (
        <>
          Making your invitation and getting your wedding link is free. You see it without the watermark first; after that the watermark comes on,
          and <b>{PRICE_RANGE}, paid once</b>, removes it from the invitation and its wedding page, instantly, at the same address your guests already
          have. All your functions can stand on that one page, every wedding design costs the same, and there is no subscription. If you pay and the watermark stays, we fix it or refund you. Details in our <Link href="/refunds">refund policy</Link>.
        </>
      ),
    });
  return items;
}

/** A greeting card (New Year wishes, resolutions): one animated card on a link, nothing under it. */
function cardItems(id: string): QA[] {
  const items: QA[] = [
    { q: "How long does it take?", a: "About two minutes. Type your name and your message, and the preview updates as you type. Your link is ready the moment you ask for it." },
    { q: "Do people need an app to open it?", a: "No. The card opens in the phone's browser from WhatsApp, SMS or email, with your music if you add some." },
    { q: "Can I change it after sharing?", a: "Yes. Edit it in the studio on the same phone or computer you made it on and get the link again: the same link shows the new version to everyone who has it. From another device, the change goes on a new link." },
    { q: "Who can see it?", a: "Anyone who has your link, because no password is needed. We ask search engines not to list it, but people can forward it, so leave out anything private." },
  ];
  if (PAYMENTS)
    items.push({ q: "What does it cost?", a: "Making the card and getting its link is free. You see it without the watermark first; after that the watermark comes on, and ₹" + priceOf(id) + ", paid once, removes it. There is no subscription. If you pay and the watermark stays, we fix it or refund you." });
  return items;
}

export function Faq({ items }: { items: QA[] }) {
  return (
    <div className="faq">
      {items.map((x) => (
        <details key={x.q} className="faq-item">
          <summary>
            <h3>{x.q}</h3>
            <i aria-hidden>+</i>
          </summary>
          <p>{x.a}</p>
        </details>
      ))}
    </div>
  );
}

/** A short kicker ("How it works") + a display headline (wrap the accent words in <em>). */
export function SectionHead({ label, children, center }: { label: string; children: ReactNode; center?: boolean }) {
  return (
    <div className={"sec-head" + (center ? " centered" : "")}>
      <span className="kicker">{label}</span>
      <h2>{children}</h2>
    </div>
  );
}
