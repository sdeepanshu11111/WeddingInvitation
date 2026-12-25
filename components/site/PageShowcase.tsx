"use client";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { PAYMENTS } from "@/lib/features";
import { PRICE_RANGE } from "@/lib/pricing";
import { SectionHead } from "./Faq";
import { Arrow, CtaLink } from "./Landing";
import { SAMPLE } from "./samplePage";

/* The wedding page, shown to people who have not made one (home page and /wedding-website): five real screens of our sample
   page (/sample/<SAMPLE>) in a phone, one after the other as if somebody scrolled. They are pictures (scripts/page-shots.mjs:
   run it again when the page's look or its sample text changes), because the page itself would cost every visitor its art.
   The first loads as it comes near the screen, the rest only then too. */

const SCREENS = ["the couple's names and photo", "the list of functions", "the way to the venue", "the couple's story", "the RSVP"];
const HOLD_MS = 3400;

/** Which screen shows: it moves on by itself while the phone is in view, until somebody picks one. */
export function useTour() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(false);
  const loaded = useRef(new Set<number>());
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const soon = new IntersectionObserver((x) => x.some((e) => e.isIntersecting) && (setNear(true), soon.disconnect()), { rootMargin: "300px" });
    const now = new IntersectionObserver((x) => setInView(x[x.length - 1].isIntersecting), { threshold: 0.5 });
    soon.observe(el);
    now.observe(el);
    return () => (soon.disconnect(), now.disconnect());
  }, []);
  useEffect(() => {
    if (!inView || picked || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // A screen that has not arrived yet is waited for, never shown empty.
    const id = setInterval(() => setAt((n) => (n + 1 === SCREENS.length ? 0 : loaded.current.has(n + 1) ? n + 1 : n)), HOLD_MS);
    return () => clearInterval(id);
  }, [inView, picked]);
  const pick = (n: number) => (setPicked(true), setNear(true), setAt(n));
  return { ref, near, at, pick, onLoad: (n: number) => void loaded.current.add(n) };
}

export function PagePhone({ tour }: { tour: ReturnType<typeof useTour> }) {
  return (
    <div className="pphone" ref={tour.ref}>
      <Link href={"/sample/" + SAMPLE} prefetch={false} aria-label="Open the sample wedding page">
        <span className="pphone-in" style={{ transform: "translateY(" + -100 * tour.at + "%)" }}>
          {SCREENS.map((what, n) => (
            <span key={n}>
              {n === 0 || tour.near ? (
                <img src={"/wedding-shots/" + SAMPLE + "-" + (n + 1) + ".webp"} width={390} height={800} loading={n ? "eager" : "lazy"} decoding="async" alt={"Sample wedding page: " + what} onLoad={() => tour.onLoad(n)} />
              ) : null}
            </span>
          ))}
        </span>
      </Link>
    </div>
  );
}

/** The phone by itself, for a server-rendered page. */
export function PagePhoneTour() {
  return <PagePhone tour={useTour()} />;
}

/** [title, text, the screen that shows it] */
const POINTS: [string, string, number][] = [
  ["Every function, in order", "Haldi to reception, each with its day, time, place and what to wear.", 1],
  ["The way to every venue", "Directions open in Google Maps, and each function goes into their calendar.", 2],
  ["Your story and your photos", "How you met, in your words. As much or as little as you like.", 3],
  ["Where to stay, and RSVP", "Hotel, parking, flights, and a reply that comes to your WhatsApp.", 4],
];

/** Home, right after the designs. */
export function PageShowcase() {
  const tour = useTour();
  return (
    <section className="sec pshow" id="wedding-page">
      <div className="pshow-head">
        <SectionHead label="Your wedding page">
          The invitation plays. <em>The page stays.</em>
        </SectionHead>
        <p className="sec-lead">Guests watch your invitation, then scroll on to your wedding page. Same link. They come back to it for a time or an address, right up to the wedding.</p>
      </div>
      <PagePhone tour={tour} />
      <div className="pshow-say">
        <ul className="pshow-points">
          {POINTS.map(([title, text, n]) => (
            <li key={n}>
              <button type="button" className={tour.at === n ? "on" : undefined} aria-pressed={tour.at === n} onClick={() => tour.pick(n)}>
                <b>{title}</b>
                <span>{text}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="pshow-note">
          It starts with what you type for the invitation. Add the rest if you like: guests see only what you filled in.
          {PAYMENTS ? (
            <>
              {" "}
              <b>Free to make, {PRICE_RANGE} once for both without the watermark.</b>
            </>
          ) : null}
        </p>
        <div className="sec-cta pshow-go">
          <CtaLink href="/create" section="page" className="cta-btn lg">
            Make my wedding page <Arrow />
          </CtaLink>
          <Link href={"/sample/" + SAMPLE} prefetch={false} className="text-link">
            See a sample page
          </Link>
        </div>
      </div>
    </section>
  );
}
