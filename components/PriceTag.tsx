"use client";
import React, { useEffect, useState } from "react";
import { newYearSeason } from "@/lib/occasion";
import { FLAT_PRICE_INR, WAS_PRICE_INR } from "@/lib/pricing";

/** True during the New Year season. Starts from the page's own build or render time and is checked again in the
    browser, because most pages are static and may be served after the season is over. */
export function useSeason() {
  const [on, setOn] = useState(() => newYearSeason());
  useEffect(() => setOn(newYearSeason()), []);
  return on;
}

/** "₹99 ₹59": today's price with the one it replaced struck through, in the New Year season.
    The old price is what invites really cost until 24 Dec 2026 (WAS_PRICE_INR). Never put a price here that was never
    charged: a made-up "was" price is misleading advertising. */
export function PriceTag({ label = false }: { label?: boolean }) {
  const season = useSeason();
  return (
    <span className="price-tag" suppressHydrationWarning>
      {season && WAS_PRICE_INR > FLAT_PRICE_INR ? (
        <>
          <s aria-label={"was ₹" + WAS_PRICE_INR}>₹{WAS_PRICE_INR}</s>{" "}
        </>
      ) : null}
      ₹{FLAT_PRICE_INR}
      {label && season ? <em className="price-ny">New Year price</em> : null}
    </span>
  );
}
