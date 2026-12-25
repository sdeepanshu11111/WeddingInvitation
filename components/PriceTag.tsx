"use client";
import React, { useEffect, useState } from "react";
import { newYearSeason } from "@/lib/occasion";
import { FLAT_PRICE_INR, priceOf } from "@/lib/pricing";

/** True during the New Year season. Starts from the page's own build or render time and is checked again in the
    browser, because most pages are static and may be served after the season is over. */
export function useSeason() {
  const [on, setOn] = useState(() => newYearSeason());
  useEffect(() => setOn(newYearSeason()), []);
  return on;
}

/** "₹499": what a link made today costs (id: with this design). No struck-through price beside it: this one was never higher, and a made-up
    "was" price is misleading advertising. */
export function PriceTag({ id }: { id?: string }) {
  return <span className="price-tag">₹{id ? priceOf(id) : FLAT_PRICE_INR}</span>;
}
