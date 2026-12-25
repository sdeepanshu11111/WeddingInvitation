"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { forLink } from "@/lib/carry";
import { coupleTitle } from "@/lib/project";
import { rsvpSetup } from "@/lib/rsvp";
import type { Project } from "@/lib/types";
import type { WeddingPageProps } from "@/components/wedding/WeddingPage";

/** The wedding page as guests will get it, over the studio: the very copy a link would publish. Its code loads on the first tap. */
export function PagePreview({ project, name, empty, onClose }: { project: Project; name: string; empty: boolean; onClose: () => void }) {
  const [Page, setPage] = useState<React.ComponentType<WeddingPageProps> | null>(null);
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const p = useMemo(() => forLink(project), [project]);
  useEffect(() => {
    let off = false;
    import("@/components/wedding/WeddingPage").then((m) => !off && setPage(() => m.WeddingPage), () => !off && setFailed(true));
    const before = document.activeElement as HTMLElement | null;
    // Tab and a screen reader stay in here; the keys scroll it.
    const studio = document.querySelector(".app, .ps");
    studio?.setAttribute("inert", "");
    box.current?.focus();
    return () => {
      off = true;
      studio?.removeAttribute("inert");
      before?.focus?.();
    };
  }, []);
  // On the body: the phone studio's panels move, and a fixed box inside them would move along.
  return createPortal(
    <div className="wpv" role="dialog" aria-modal="true" aria-label={"Your " + name.toLowerCase()} onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") onClose(); }}>
      <div className="wpv-bar">
        <span role="status">{note || (empty ? "Guests see it once your date is in" : "What your guests see")}</span>
        <button type="button" onClick={onClose}>Done</button>
      </div>
      <div className="wpv-page" ref={box} tabIndex={-1}>
        {Page ? <Page project={p} title={coupleTitle(p.data)} onRsvp={rsvpSetup(p)?.mode === "form" ? () => setNote("Guests get your RSVP form here") : undefined} preview /> : failed ? <p role="alert">The page did not load. Check your internet and try again.</p> : <span className="spin" aria-label="Opening your page" />}
      </div>
    </div>,
    document.body,
  );
}
