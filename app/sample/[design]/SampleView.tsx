"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { WeddingPage } from "@/components/wedding/WeddingPage";
import type { Project } from "@/lib/types";

/** The real wedding page (components/wedding) with a made-up couple, and a slim bar that says so. The bar comes with the
    first scroll: the opening fills the screen, with its way down at the very bottom, so a small tag at the top says it there. Calendar and map buttons
    work as on a real page. RSVP has nobody to reply to here, so it says what it would do. */
export function SampleView({ project, title }: { project: Project; title: string }) {
  const router = useRouter();
  const [said, setSaid] = useState(0);
  const [down, setDown] = useState(false);
  useEffect(() => {
    const on = () => setDown(window.scrollY > 90);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!said) return;
    const id = setTimeout(() => setSaid(0), 6000);
    return () => clearTimeout(id);
  }, [said]);
  const make = "/create?template=" + project.templateId;
  const say = () => setSaid(Date.now());
  const toFamily = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest?.('a[href*="wa.me"], a[href*="whatsapp"], a[href^="tel:"]')) return;
    e.preventDefault();
    e.stopPropagation();
    say();
  };
  return (
    <div className="sample">
      <Link href={make} className="sample-tag">
        Sample page · <b>Make mine</b>
      </Link>
      <main onClickCapture={toFamily}>
        <WeddingPage project={project} title={title} onRsvp={say} onReplay={() => router.push("/templates/" + project.templateId)} preview />
      </main>
      <div className={"sample-bar" + (down || said ? " on" : "")} role="region" aria-label="About this sample">
        {said ? (
          <p className="sample-say" role="status">
            On your page, guests say who is coming here, and their reply opens in WhatsApp, ready to send to your family.
          </p>
        ) : null}
        <p>
          <b>This is a sample</b>
          <span>Yours is free to make.</span>
        </p>
        <Link href={make} className="cta-btn">
          Make mine
        </Link>
      </div>
    </div>
  );
}
