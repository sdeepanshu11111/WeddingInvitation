import type { TemplateDef } from "./types";

/** The design's fonts in the scripts its words use, asked for by name. `document.fonts.ready` alone is not enough: a browser may
    ask for a font only once its text is SEEN, so a design kept hidden until "ready" still showed its first frame in a
    stand-in font (home hero, 2026-12-27). Resolves when they are here, or after `ms`: then the browser's swap has to do. */
export function lettersOf(t: TemplateDef, data: Record<string, any>, ms = 2500): Promise<unknown> {
  const css = getComputedStyle(document.documentElement);
  const text = "Aa&0 " + Object.values(data).filter((v) => typeof v === "string").join(" ").slice(0, 600);
  const faces = [...new Set([t.fonts.display, t.fonts.script, t.fonts.body])].flatMap((f) => {
    const family = css.getPropertyValue(/--[\w-]+/.exec(f)?.[0] ?? "").trim();
    return family ? [400, 600].map((w) => document.fonts.load(w + " 40px " + family, text).catch(() => {})) : [];
  });
  return Promise.race([Promise.all(faces), new Promise((r) => setTimeout(r, ms))]);
}
