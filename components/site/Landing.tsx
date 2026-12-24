"use client";
import Link from "next/link";
import { functionPath, statePath } from "@/lib/landing";
import React, { useState } from "react";
import { useNearViewport } from "@/components/LivePreview";
import { CATEGORIES, countIn } from "@/lib/catalog";
import { REGIONS, forRegion } from "@/lib/regions";
import { DESIGNS, TEMPLATES } from "@/lib/templates";
import type { CategoryId } from "@/lib/types";
import { useRegion } from "./StatePicker";
import { TemplateCard } from "./TemplateCard";
import { track, type Events } from "@/lib/analytics";

/** Home "Which function?" section: function tabs + the first eight matching cards (six on phones, see site.css),
    the visitor's state's designs first when it is known. Cards open the design's own page, with the visitor's names.
    Below: one link per state's language (/wedding-invitations/<state>), for visitors and for search engines. */
export function Showcase() {
  const tabs = (["all", ...CATEGORIES.map((c) => c.id)] as (CategoryId | "all")[]).filter((id) => countIn(DESIGNS, id) > 0);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const { region, picked } = useRegion();
  const { own, rest } = forRegion(
    TEMPLATES.filter((t) => cat === "all" || t.categories.includes(cat)),
    region,
    picked,
  );
  const list = [...own, ...rest].slice(0, 8);
  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((id) => (
          <button key={id} role="tab" aria-selected={cat === id} className={"tab" + (cat === id ? " on" : "")} onClick={() => setCat(id)}>
            {id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label}
          </button>
        ))}
      </div>
      <div className="t-grid four">
        {list.map((t) => (
          <TemplateCard key={t.id} t={t} />
        ))}
      </div>
      <div className="showcase-foot">
        <Link href={cat === "all" ? "/templates" : functionPath(cat)} className="ghost-btn" onClick={() => track("home_cta_clicked", { section: "designs" })}>
          See all {countIn(DESIGNS, cat)} {cat === "all" ? "designs" : CATEGORIES.find((c) => c.id === cat)!.label.toLowerCase() + " designs"} <Arrow />
        </Link>
      </div>
      {/* prefetch off: eight dynamic pages would each cost a server call the moment this row scrolls into view. */}
      <nav className="lang-links" aria-label="Wedding invitations by language">
        <span className="mono-label">Wedding invitations in your language</span>
        <div className="lang-row">
          {(region ? [region, ...REGIONS.filter((r) => r.id !== region.id)] : REGIONS).map((r) => (
            <Link key={r.id} href={statePath(r.id)} prefetch={false} className="chip-o">
              {r.language}
              <small lang={r.lang}>{r.native}</small>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}

/** Step 1's visual: the design list, sliding in. */
export function DesignStack() {
  const [ref, seen] = useNearViewport<HTMLDivElement>();
  return (
    <div ref={ref} className={"mini-stack" + (seen ? " in" : "")}>
      <div className="mini-head">
        <span>Designs</span>
        <b>{DESIGNS.length}</b>
      </div>
      {DESIGNS.slice(0, 5).map((t, n) => (
        <div key={t.id} className="mini-row" style={{ transitionDelay: n * 70 + "ms" }}>
          <i style={{ background: "linear-gradient(135deg, " + t.palettes[0].bg + ", " + t.palettes[0].accent + ")" }} />
          {t.name}
        </div>
      ))}
    </div>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}


/** A home page call to action that reports which section it was in (`home_cta_clicked`), for the server-rendered page. */
export function CtaLink({ href, section, className, children }: { href: string; section: Events["home_cta_clicked"]["section"]; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => track("home_cta_clicked", { section })}>
      {children}
    </Link>
  );
}
