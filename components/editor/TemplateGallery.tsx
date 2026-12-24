"use client";
import React, { useEffect, useRef, useState } from "react";
import { LazyPreview } from "@/components/LivePreview";
import { CATEGORIES, COMMUNITIES, countIn, filterTemplates, type Filter } from "@/lib/catalog";
import { DESIGNS } from "@/lib/templates";
import { baseOf } from "@/lib/variants";
import { MoreBelow, Row } from "./Scroll";
import type { Orientation } from "@/lib/types";

export function TemplateGallery({
  current,
  orientation,
  initial,
  onPick,
  onClose,
}: {
  current: string;
  orientation: Orientation;
  initial?: Partial<Filter>;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [f, setF] = useState<Filter>({ category: "all", community: "all", q: "", ...initial });
  const [hover, setHover] = useState<string | null>(null);
  const [o, setO] = useState<Orientation>(orientation);
  const list = filterTemplates(DESIGNS, f);
  const search = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) search.current?.focus(); // on a phone it would bring up the keyboard
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div className="gallery-m" role="dialog" aria-label="Template gallery">
      <div className="gallery-top">
        <div>
          <h2>Templates</h2>
          <p>
            {DESIGNS.length} designs for every function. <span className="desk-only">Hover a card to play it.</span>
          </p>
        </div>
        <input ref={search} className="input" placeholder="Search: haldi, south indian, nikah, gold..." value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} style={{ maxWidth: 320 }} />
        <div className="seg">
          <button className={o === "vertical" ? "on" : ""} onClick={() => setO("vertical")}>
            9:16
          </button>
          <button className={o === "horizontal" ? "on" : ""} onClick={() => setO("horizontal")}>
            16:9
          </button>
        </div>
        <button className="btn ghost" onClick={onClose} aria-label="Close gallery">
          ✕
        </button>
      </div>

      <Row className="cat-tabs" role="tablist" keep={f.category}>
        {(["all", ...CATEGORIES.map((c) => c.id)] as const).map((id) => {
          const c = CATEGORIES.find((x) => x.id === id);
          const n = countIn(DESIGNS, id);
          return (
            <button key={id} role="tab" aria-selected={f.category === id} className={"cat-tab" + (f.category === id ? " on" : "")} onClick={() => setF({ ...f, category: id })} title={c?.blurb}>
              <span>{c ? c.label : "All"}</span>
              {c ? <small lang="hi">{c.local}</small> : null}
              <em>{n}</em>
            </button>
          );
        })}
      </Row>

      <Row className="comm-row" keep={f.community}>
        <span>Community</span>
        {([{ id: "all", label: "All" }, ...COMMUNITIES] as { id: Filter["community"]; label: string }[]).map((c) => (
          <button key={c.id} className={"chip comm" + (f.community === c.id ? " on" : "")} onClick={() => setF({ ...f, community: c.id })}>
            {c.label}
          </button>
        ))}
      </Row>

      <div className={"gallery-grid " + o}>
        {list.map((t) => (
          <button
            key={t.id}
            className={"g-card" + (t.id === baseOf(current) ? " on" : "")}
            onMouseEnter={() => setHover(t.id)}
            onMouseLeave={() => setHover((h) => (h === t.id ? null : h))}
            onFocus={() => setHover(t.id)}
            onClick={() => onPick(t.id)}
          >
            <div className={"g-prev " + o}>
              <LazyPreview t={t} orientation={o} active={hover === t.id} />
              {t.isNew ? <span className="badge-new">NEW</span> : null}
              {t.id === baseOf(current) ? <span className="badge-cur">In use</span> : null}
            </div>
            <div className="g-meta">
              <b>{t.name}</b>
              <span>{t.tagline}</span>
              <div className="chips">
                {t.categories.map((c) => (
                  <span key={c} className="chip">
                    {CATEGORIES.find((x) => x.id === c)?.label}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
        {!list.length ? <div className="g-empty">No templates match. Try another category or clear the search.</div> : null}
        <MoreBelow />
      </div>
    </div>
  );
}
