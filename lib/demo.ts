import type { Asset, TemplateDef } from "./types";

/**
 * The sample "photo" every design shows before the couple adds their own (previews, cards, the home page, posters):
 * illustrated portraits in public/sample, drawn by scripts/sample-photos.mjs (2026-12-24, in place of the dark
 * silhouettes that made designs look unfinished). Nothing to license, nobody's face. Picked by the design's tradition:
 * a tilak, a bindi and a kalgi are wrong on a nikah, an Anand Karaj or a church invitation. `n` picks another one for a
 * gallery of several photos: the same couple from behind (`<name>-2`), so one invite or one page never mixes two traditions
 * (2026-12-25: a church page once showed a suit and gown, then a turban and a dupatta). Faces sit at 25-52% of the height, so
 * circle, square and arch crops keep them.
 */
const SAMPLES = {
  hindu: ["red", "red-2", "haldi"],
  haldi: ["haldi", "haldi-2", "red"],
  south: ["south", "south-2"],
  sikh: ["sikh", "sikh-2"],
  muslim: ["nikah", "nikah-2"],
  christian: ["church", "church-2"],
  everyone: ["blush", "blush-2"], // no marks
};
export type Tradition = keyof typeof SAMPLES;
export function traditionOf(t: TemplateDef): Tradition {
  const c = t.communities, only = (x: string) => c.length === 1 && c[0] === x;
  if (only("muslim")) return "muslim";
  if (only("christian")) return "christian";
  if (c[0] === "south-indian") return "south";
  if (c[0] === "sikh") return "sikh";
  if (c.includes("muslim") || c.includes("christian") || !c.includes("hindu")) return "everyone";
  return t.categories[0] === "haldi" ? "haldi" : "hindu";
}
const asset = (name: string, n: number): Asset => ({ src: "/sample/" + name + ".webp", name: "sample-" + (n + 1) + ".webp", kind: "image" });
/** Every sample picture of a tradition, each once. */
export const samplePhotos = (k: Tradition): Asset[] => SAMPLES[k].map(asset);
export const demoPhoto = (t: TemplateDef, n = 0): Asset => {
  const list = SAMPLES[traditionOf(t)];
  return asset(list[n % list.length], n);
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
