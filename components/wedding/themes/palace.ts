import type { Ink, Mood, Pic, Theme } from "../art";

/* The palace: a carved arch with marigolds over a lake, a lit palace, a marble window. Hindu designs of the north, west and
   east, and every design whose own theme is not drawn yet. Pictures: scripts/wedding-art/palace.mjs. */
const DIR = "/wedding/palace/";
const pic = (name: string, w: number, h: number, wide = false): Pic => ({ src: DIR + name + ".webp", w, h, ...(wide ? { wide: DIR + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    front: { ...pic("arch-" + id, 780, 1000), top: 320, foot: 160 },
    words: { top: 84, foot: 322, side: 34 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 104, foot: 356, w: 440 },
    wideCue: { foot: 50, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 5, top: 22, width: 38, height: 48 } },
  end: sky,
  window: { ...pic("window-" + id, 620, 948, true), hole: { left: 15.6, top: 27.4, width: 68.8, height: 53.4 } },
  border: { src: DIR + "border-" + id + ".webp", slice: 102 },
  ...more,
});
const evening = (shade: string): Ink => ({ ink: "#FFF7EA", soft: "#FBE6D8", gold: "#FFDB94", shade });
const scene = (n: string) => pic("fn-" + n, 700, 438, true);

export const palace: Theme = {
  id: "palace",
  moods: [
    mood("dusk", ["#5A2560", "#4A1D6B", "#5B0A2A", "#7A1420", "#4A0E18", "#141210", "#B4481A", "#8C1420"], evening("rgba(38, 12, 48, 0.6)")),
    mood("night", ["#1B4063", "#16305F", "#0E1A33", "#17124F", "#24409A"], { ...evening("rgba(4, 12, 32, 0.65)"), soft: "#DCE9EE" }, { dark: true, grade: "brightness(0.88) saturate(0.86)" }),
    // The same night over a light page: green and teal designs keep their own colour in the headings.
    mood("night", ["#0C3A2E", "#0B4F5C", "#10574A", "#1E4D2B", "#0F6F78"], { ...evening("rgba(4, 18, 28, 0.65)"), soft: "#DFEEEA" }),
    mood("rose", ["#A41C57", "#8E1251", "#C2381F", "#A92353", "#7A0F5C"], { ...evening("rgba(74, 11, 54, 0.72)"), soft: "#FFECE8", gold: "#FFE8BC" }),
    mood("dawn", ["#FFF3E2", "#FBF4E4", "#FFD54F", "#F3F8C4", "#EAF5EC", "#F3EEFA", "#FFD15C"], { ink: "#4B1A28", soft: "#6A3340", gold: "#8E2A3E", shade: "rgba(255, 246, 232, 0.8)" }, { foot: "#5A3E34" }),
  ],
  scenes: { haldi: scene("haldi"), mehendi: scene("mehendi"), "mehendi-sangeet": scene("henna-music"), sangeet: scene("sangeet"), wedding: scene("wedding"), reception: scene("reception"), ring: scene("ring"), other: scene("home") },
};
