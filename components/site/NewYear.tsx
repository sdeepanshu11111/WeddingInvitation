"use client";
import React from "react";
import { useSeason } from "@/components/PriceTag";
import { TEMPLATES } from "@/lib/templates";
import { SectionHead } from "./Faq";
import { TemplateCard } from "./TemplateCard";

/** The home page's New Year section (lib/occasion.ts, newYearSeason): three designs that are not for a wedding. */
export function NewYearSection() {
  const on = useSeason();
  if (!on) return null;
  const list = TEMPLATES.filter((t) => t.categories.includes("new-year"));
  return (
    <section className="sec surface" id="new-year">
      <SectionHead label="New Year 2027" center>
        Send a wish that <em>counts down to midnight.</em>
      </SectionHead>
      <p className="sec-lead centered">Wishes from your family, a party invite for the 31st, or your resolutions and the honest version. Free to make, one link for WhatsApp.</p>
      <div className="t-grid three">
        {list.map((t) => (
          <TemplateCard key={t.id} t={t} />
        ))}
      </div>
    </section>
  );
}
