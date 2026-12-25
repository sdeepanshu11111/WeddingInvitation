"use client";
import Link from "next/link";
import { functionPath } from "@/lib/landing";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { PAYMENTS } from "@/lib/features";
import { PriceTag } from "@/components/PriceTag";
import { PRICE_RANGE } from "@/lib/pricing";

/** The Mangalam lockup (public/brand/mangalam-logo.png, 546×290, transparent). Its height comes from CSS. */
export function Logo() {
  return (
    <Link href="/" className="logo-mark">
      <img src="/brand/mangalam-logo.png" width={546} height={290} alt="Mangalam by Futureproof" />
    </Link>
  );
}

/** Promo strip + sticky header for the public pages (home, templates, policies): logo · nav · one call to action.
 *  Phones get burger · logo · Create, and a menu that opens right under the header. */
export function SiteHeader() {
  const pathname = usePathname() || "/";
  const head = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(64);
  const [scrolled, setScrolled] = useState(false);
  const inTemplates = pathname === "/templates" || pathname.startsWith("/templates/");

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  // The promo strip scrolls away, so the header's bottom edge moves: measure it when the menu opens.
  const toggle = () => {
    setMenuTop(Math.round(head.current?.getBoundingClientRect().bottom ?? 64));
    setOpen((o) => !o);
  };

  return (
    <>
      <div className="promo">
        <span className="promo-long">
          {PAYMENTS ? (
            <>
              <b><PriceTag /></b> once for your invitation and wedding page, without the watermark. Making them is free.
            </>
          ) : (
            <>Create your invitation free and share it on WhatsApp in minutes.</>
          )}
        </span>
        <span className="promo-short">
          {PAYMENTS ? (
            <>
              Free to make · <b><PriceTag /></b> without watermark
            </>
          ) : (
            <>Create free · share on WhatsApp</>
          )}
        </span>
        <Link href="/contact" className="promo-link">
          Contact
        </Link>
      </div>
      <header ref={head} className={"site-head" + (scrolled ? " scrolled" : "") + (open ? " open" : "")}>
        <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu" onClick={toggle}>
          <i />
          <i />
          <i />
        </button>
        <Logo />
        <nav className="site-nav" aria-label="Main">
          <div className="nav-drop">
            <Link href="/templates" className={inTemplates ? "on" : undefined} aria-current={pathname === "/templates" ? "page" : undefined}>
              Designs <Caret />
            </Link>
            <div className="drop-panel">
              <span className="mono-label">Browse by function</span>
              <div className="drop-grid">
                {CATEGORIES.map((c) => (
                  <Link key={c.id} href={functionPath(c.id)}>
                    <b>{c.label}</b>
                    <small lang="hi">{c.local}</small>
                  </Link>
                ))}
              </div>
              <Link href="/templates" className="drop-all">
                All designs →
              </Link>
            </div>
          </div>
          <Link href="/#how">How it works</Link>
          {PAYMENTS ? <Link href="/#pricing">Price</Link> : null}
          <Link href="/guides">Guides</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>
        <div className="head-end">
          <Link href="/create" className="nav-studio">
            Open studio
          </Link>
          <Link href="/templates" className="cta-btn sm">
            <span className="desk-txt">Make my invitation</span>
            <span className="mob-txt">Create free</span>
          </Link>
        </div>
      </header>
      {open ? (
        <div id="site-menu" className="m-menu" style={{ top: menuTop }} onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <span className="mono-label">Designs by function</span>
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={functionPath(c.id)} className="m-cat">
              {c.label} <small lang="hi">{c.local}</small>
            </Link>
          ))}
          <Link href="/templates" className="m-cat">
            All designs →
          </Link>
          <Link href="/watch" className="m-cat">
            Swipe through them, full screen →
          </Link>
          <div className="m-sep" />
          <Link href="/#how">How it works</Link>
          <Link href="/wedding-website">Your wedding page</Link>
          <Link href="/#pricing">{PAYMENTS ? "Price: " + PRICE_RANGE : "Free"}</Link>
          <Link href="/guides">Wedding guides</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/create">Open studio</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/templates" className="cta-btn block">
            Make my invitation →
          </Link>
        </div>
      ) : null}
    </>
  );
}

function Caret() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
