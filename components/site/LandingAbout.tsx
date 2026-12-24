import Link from "next/link";
import { Faq, SectionHead } from "@/components/site/Faq";
import { Block } from "@/components/site/GuideText";
import type { GuideBlock } from "@/lib/guides";
import type { LandingFaq } from "@/lib/landing";

/** Under the designs on a landing page (function, state): what the designs do, the reading part (`text`: what to write,
    samples to copy; lib/functionText.ts, lib/stateText.ts), its questions, and links to the related pages. Server-rendered. */
export function LandingAbout({ h, intro, text, faqs, links }: { h: string; intro: string[]; text?: { h: string; intro: string[]; sections: { h: string; blocks: GuideBlock[] }[] }; faqs: LandingFaq[]; links: { label: string; items: { href: string; text: string }[] }[] }) {
  return (
    <>
      <section className="sec t-about">
        <SectionHead label="About">{h}</SectionHead>
        {intro.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </section>
      {text ? (
        <section className="sec surface">
          <article className="land-read">
            <h2>{text.h}</h2>
            {text.intro.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
            {text.sections.map((s) => (
              <section key={s.h}>
                <h3>{s.h}</h3>
                {s.blocks.map((b, i) => (
                  <Block key={i} b={b} />
                ))}
              </section>
            ))}
          </article>
        </section>
      ) : null}
      <section className={"sec" + (text ? "" : " surface")}>
        <SectionHead label="Questions" center>
          Frequently <em>asked.</em>
        </SectionHead>
        <Faq items={faqs.map((x) => ({ q: x.q, a: x.a }))} />
      </section>
      <nav className="sec t-about" aria-label="Related pages">
        {links.map((g) => (
          <div key={g.label} className="land-links">
            <h3>{g.label}</h3>
            <div className="lang-row">
              {g.items.map((x) => (
                <Link key={x.href} href={x.href} prefetch={false} className="chip-o">
                  {x.text}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
}
