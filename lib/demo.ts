import type { Asset, TemplateDef } from "./types";

/**
 * The sample "photo" every design shows before the couple adds their own (previews, cards, the home page, posters):
 * illustrated portraits in public/sample, drawn by scripts/sample-photos.mjs (2026-12-24, in place of the dark
 * silhouettes that made designs look unfinished). Nothing to license, nobody's face. Picked by the design's tradition:
 * a tilak, a bindi and a kalgi are wrong on a nikah, an Anand Karaj or a church invitation. `n` picks another one for a
 * gallery of several photos. Faces sit at 25-52% of the height, so circle, square and arch crops keep them.
 */
const HINDU = ["red", "haldi", "blush"];
function samplesFor(t: TemplateDef): string[] {
  const c = t.communities, only = (x: string) => c.length === 1 && c[0] === x;
  if (only("muslim")) return ["nikah", "blush"];
  if (only("christian")) return ["church", "blush"];
  if (c[0] === "south-indian") return ["south"];
  if (c[0] === "sikh") return ["sikh", "blush"];
  if (c.includes("muslim") || c.includes("christian") || !c.includes("hindu")) return ["blush", "nikah", "church"]; // for everyone: no marks
  if (t.categories[0] === "haldi") return ["haldi", "red"];
  return HINDU;
}
export const demoPhoto = (t: TemplateDef, n = 0): Asset => {
  const list = samplesFor(t);
  return { src: "/sample/" + list[n % list.length] + ".webp", name: "sample-" + (n + 1) + ".webp", kind: "image" };
};

/** Fill every empty image / gallery field of a template with demo photos. */
export function withDemoMedia(t: TemplateDef, data: Record<string, any>): Record<string, any> {
  const out = { ...data };
  let n = 0;
  for (const f of t.groups.flatMap((g) => g.fields)) {
    if (f.type === "image" && !out[f.key]) out[f.key] = demoPhoto(t, n++);
    if (f.type === "gallery" && !(out[f.key] || []).length) {
      out[f.key] = Array.from({ length: Math.min(f.max, 5) }, () => demoPhoto(t, n++));
    }
  }
  return out;
}
