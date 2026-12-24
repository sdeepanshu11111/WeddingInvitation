"use client";
import React, { useState } from "react";
import type { TemplateDef } from "@/lib/types";

/** A design's real picture (public/posters/<id>.webp, scripts/posters.mjs) in a small picker card: the studio's list and
    the home hero's row. They used to show the design's abstract swatch (`thumb`), so visitors opened ten designs one by
    one to see what each looks like (Mixpanel, December 2026). The swatch is the fallback when a poster is missing. */
export function PosterThumb({ t }: { t: TemplateDef }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <>{t.thumb(t.palettes[0])}</>;
  return <img className="poster-thumb" src={"/posters/" + t.id + ".webp"} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setBroken(true)} />;
}
