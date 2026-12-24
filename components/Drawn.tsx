"use client";
import React, { useEffect, useState } from "react";
import { artReady, loadArt } from "@/lib/templates/art";
import type { TemplateDef } from "@/lib/types";

/** True once a design's drawing is here (lib/templates/art.ts); starts the download. Most designs are always ready. */
export function useArt(t: TemplateDef | null): boolean {
  const [, again] = useState(0);
  const ready = !!t && artReady(t);
  useEffect(() => {
    if (!t || ready) return;
    let off = false;
    const done = () => !off && again((n) => n + 1);
    loadArt(t).then(done, () => setTimeout(done, 4000)); // still offline: the re-render below asks again
    return () => {
      off = true;
    };
  });
  return ready;
}

/** Shows its children once the design can be drawn. Put it over the design's poster or colours. */
export function Drawn({ t, children }: { t: TemplateDef; children: React.ReactNode }) {
  return useArt(t) ? <>{children}</> : null;
}

/** For a component inside <Suspense>: waits for the drawing by suspending, on the server too (its HTML is then complete). */
export function suspendForArt(t: TemplateDef) {
  if (!artReady(t)) throw loadArt(t);
}
