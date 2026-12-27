"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { clamp, transitionStyle } from "@/lib/anim";
import type { Slot } from "@/lib/anim";
import type { Project, Scene, TemplateDef, Theme } from "@/lib/types";
import { SIZES } from "@/lib/project";
import { MonogramContext, monogramOf } from "./primitives";

/**
 * Draws ONE frame of the invitation at internal time T.
 * Same component powers the editor preview and the headless MP4 renderer.
 */
export function Frame({
  project,
  template,
  theme,
  scenes,
  slots,
  total,
  T,
  deterministic = false,
  playing = false,
  height,
}: {
  project: Project;
  template: TemplateDef;
  theme: Theme;
  scenes: Scene[];
  slots: Slot[];
  total: number;
  T: number;
  deterministic?: boolean;
  playing?: boolean;
  /** A taller canvas than the standard 1920 (the guest page on a tall phone, so the invite fills the screen). Scenes
      are centred in it and backdrops draw to it, so the extra height is more background. Studio and MP4 never pass it. */
  height?: number;
}) {
  const { W } = SIZES[project.orientation];
  const H = height ?? SIZES[project.orientation].H;
  const vertical = project.orientation === "vertical";
  const base = { W, H, vertical, data: project.data, theme, deterministic, playing };

  return (
    <MonogramContext.Provider value={monogramOf(project.data)}>
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        overflow: "hidden",
        background: theme.bg,
        color: theme.ink,
        fontFamily: theme.fontBody,
        // Text never wraps mid-glyph in the exported video
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      {template.backdrop ? template.backdrop({ ...base, T, total }) : null}

      {slots.map((slot) => {
        const s = scenes[slot.index];
        // Last scene holds its final frame instead of disappearing.
        const isLast = slot.index === scenes.length - 1;
        if (T < slot.start || (T >= slot.end && !isLast)) return null;
        const t = Math.min(T - slot.start, s.duration);

        let wrap: CSSProperties = {};
        if (s.in && t < s.in.dur) wrap = transitionStyle(s.in, clamp(t / s.in.dur), "in");
        const outStart = s.duration - (s.out?.dur ?? 0);
        if (s.out && t > outStart && !isLast) {
          wrap = { ...wrap, ...transitionStyle(s.out, clamp(1 - (t - outStart) / s.out.dur), "out") };
        }

        return (
          <div
            key={s.id}
            data-scene={s.id}
            style={{ position: "absolute", inset: 0, zIndex: slot.index + 1, willChange: "transform, opacity", ...wrap }}
          >
            {s.render({ ...base, t, d: s.duration, p: clamp(t / s.duration) })}
          </div>
        );
      })}
    </div>
    </MonogramContext.Provider>
  );
}

/** useLayoutEffect in the browser; a plain effect on the server, where layout effects only log a warning. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Scales a W×H design surface to fit whatever box it is placed in. */
export function Stage({ W, H, children, pad = 0 }: { W: number; H: number; children: ReactNode; pad?: number }) {
  const box = useRef<HTMLDivElement | null>(null);
  // null until the box has been measured. The surface stays hidden until then: it used to be drawn at a guessed
  // 0.3 first and jump to the real scale a frame later, which showed as a flicker every time a player mounted
  // (each design change in the home hero, every card scrolling in, the studio, the invite).
  const [k, setK] = useState<number | null>(null);

  // Layout effect: measured before the browser paints, so the first visible frame already has the right scale.
  useIsoLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      // The laid-out size, not getBoundingClientRect: that one includes a parent's transform, so a player mounted in a
      // card that was still growing (home hero) stayed at the smaller scale.
      const cs = getComputedStyle(el), w = parseFloat(cs.width), h = parseFloat(cs.height);
      if (w > 0 && h > 0) setK(Math.max(0.05, Math.min((w - pad * 2) / W, (h - pad * 2) / H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H, pad]);
  const scale = k ?? 0.3;

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", overflow: "hidden" }}>
      <div style={{ width: W * scale, height: H * scale, position: "relative", visibility: k === null ? "hidden" : undefined /* never "visible": it would show through a hidden parent (useSteady) */ }}>
        <div
          className="stage-surface"
          style={{
            width: W,
            height: H,
            transform: "scale(" + scale + ")",
            transformOrigin: "0 0",
            position: "absolute",
            left: 0,
            top: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
