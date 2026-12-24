"use client";
import React, { useEffect, useRef, useState } from "react";

/* Wherever something in the studio scrolls, it says so (owner, 2026-12-24: "wherever is scroll, user should be able to
   find it easily"). Phones hide scrollbars, and a mouse cannot swipe a row. Styles: "scroll cues" in app/studio.css. */

const Arrow = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/** Calls `check` whenever the scroller, its size or its content changes. */
function useScroller(get: () => HTMLElement | null, check: (el: HTMLElement) => void) {
  const latest = useRef(check);
  latest.current = check;
  useEffect(() => {
    const el = get();
    if (!el) return;
    const run = () => latest.current(el);
    const ro = new ResizeObserver(run);
    const watch = () => {
      ro.disconnect();
      ro.observe(el);
      for (const c of Array.from(el.children)) ro.observe(c);
    };
    const mo = new MutationObserver(watch);
    mo.observe(el, { childList: true });
    watch();
    el.addEventListener("scroll", run, { passive: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("scroll", run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** A row that scrolls sideways: faded, with a round arrow, on each side that holds more. The chosen item (.on) is
    brought into view when `keep` changes. */
export function Row({ className, keep, children, ...rest }: { keep?: unknown } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [more, setMore] = useState({ l: false, r: false });
  useScroller(
    () => ref.current,
    (el) => {
      const l = el.scrollLeft > 6, r = el.scrollWidth - el.clientWidth - el.scrollLeft > 6;
      setMore((m) => (m.l === l && m.r === r ? m : { l, r }));
    },
  );
  const first = useRef(true);
  useEffect(() => {
    const row = ref.current, on = row?.querySelector<HTMLElement>(".on");
    if (row && on) {
      const a = on.getBoundingClientRect(), b = row.getBoundingClientRect();
      if (a.left < b.left + 44 || a.right > b.right - 44) row.scrollBy({ left: a.left - b.left - (b.width - a.width) / 2, behavior: first.current ? "auto" : "smooth" });
    }
    first.current = false;
  }, [keep]);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className={"sc-row" + (more.l ? " l" : "") + (more.r ? " r" : "")}>
      <div {...rest} ref={ref} className={"sc-in " + (className ?? "")}>
        {children}
      </div>
      {more.l ? (
        <button type="button" className="sc-go prev" onClick={() => go(-1)} aria-label="Show previous">
          <Arrow d="M15 5l-7 7 7 7" />
        </button>
      ) : null}
      {more.r ? (
        <button type="button" className="sc-go next" onClick={() => go(1)} aria-label="Show more">
          <Arrow d="M9 5l7 7-7 7" />
        </button>
      ) : null}
    </div>
  );
}

/** The last child of a panel that scrolls down: "See more ↓" over a fade while there is more below, gone at the end. */
export function MoreBelow() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [on, setOn] = useState(false);
  useScroller(
    () => ref.current?.parentElement ?? null,
    (el) => setOn(el.scrollHeight - el.clientHeight - el.scrollTop > 14),
  );
  return (
    <div ref={ref} className={"sc-more" + (on ? " on" : "")}>
      <button
        type="button"
        tabIndex={on ? 0 : -1}
        aria-hidden={!on}
        onPointerDown={(e) => e.preventDefault()} // the box being typed in keeps its keyboard
        onClick={() => {
          const el = ref.current?.parentElement;
          el?.scrollBy({ top: el.clientHeight * 0.75, behavior: "smooth" });
        }}
      >
        See more <Arrow d="M5 9l7 7 7-7" />
      </button>
    </div>
  );
}
