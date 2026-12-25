import type { Garment, Ink, Mood, Pic, Theme } from "../art";

/* The church by the sea: a stone doorway with white roses and candles, a bell tower on its headland, an aisle of flowers.
   Christian designs. No cross, no figure. What is not only a church's (ring, music, garden tea) comes from the garden.
   Pictures: scripts/wedding-art/chapel.mjs and flora.mjs. */
const DIR = "/wedding/chapel/", GARDEN = "/wedding/garden/", SHARED = "/wedding/shared/";
const pic = (name: string, w: number, h: number, wide = false, dir = DIR): Pic => ({ src: dir + name + ".webp", w, h, ...(wide ? { wide: dir + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    front: { ...pic("arch-" + id, 780, 1000), top: 320, foot: 160 },
    words: { top: 92, foot: 334, side: 46 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 122, foot: 376, w: 430 },
    wideCue: { foot: 44, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 5, top: 22, width: 38, height: 46 } },
  end: sky,
  window: { ...pic("window-" + id, 640, 979, true), hole: { left: 16.4, top: 28.2, width: 67.2, height: 52.4 } },
  border: { src: DIR + "border-" + id + ".webp", slice: 102 },
  ...more,
});
const scene = (n: string, dir = DIR) => pic("fn-" + n, 720, 450, true, dir);
const wear = (n: string, w: number, h: number, dir = DIR): Garment => ({ cloth: dir + "wear-" + n + ".webp", gold: dir + "wear-" + n + "-zari.webp", w, h });
const NIGHT: Ink = { ink: "#FBF9EF", soft: "#DDEAE8", gold: "#FFDF9E", shade: "rgba(4, 18, 30, 0.65)" };

export const chapel: Theme = {
  id: "chapel",
  moods: [
    // Clear morning: the pale designs.
    mood("morning", ["#F4F7EE", "#F5F7EF", "#FCF8F1", "#FCF2F1"], { ink: "#2B3A36", soft: "#43524C", gold: "#7A5316", shade: "rgba(252, 250, 242, 0.85)" }, { foot: "#3F5650" }),
    mood("dusk", ["#8A3A58", "#7A2440", "#5E2A3C"], { ink: "#FFF7EE", soft: "#FBE7DF", gold: "#FFDFA2", shade: "rgba(48, 16, 48, 0.6)" }),
    // Moonlight over a dark page: the navy designs. The same light over a pale page: green and teal ones.
    mood("night", ["#16305F", "#16264A"], NIGHT, { dark: true, grade: "brightness(0.9) saturate(0.88)" }),
    mood("night", ["#1B6F6C", "#0F4A4A", "#1E4D3B"], NIGHT),
  ],
  // The mixed henna and music picture is the palace's; its place holds the dinner table here (see kinds).
  scenes: { wedding: scene("wedding"), reception: scene("reception"), "mehendi-sangeet": scene("reception", GARDEN), ring: scene("ring", GARDEN), sangeet: scene("party", GARDEN), other: scene("tea", GARDEN) },
  letter: { ...pic("letter", 460, 377), wide: DIR + "letter-l.webp" },
  rule: pic("rule", 560, 90),
  garments: [wear("gown", 150, 218), wear("saree", 120, 202, SHARED), wear("drape", 90, 196, SHARED), wear("suit", 124, 214), wear("gown", 150, 218)],
  kinds: [
    [/me[hn]+e?n?di|mahendi|henna/i, "mehendi"],
    [/recep/i, "reception"],
    [/dinner|supper|feast|welcome|rehears/i, "mehendi-sangeet"],
    [/lunch|brunch|breakfast|\btea\b|toast|shower|picnic|farewell/i, "other"],
    [/nuptial|\bvows?\b|blessing|service|church|chapel|holy|കുർബാന|വിവാഹ/i, "wedding"],
    [/betroth|kalyana ?nischay|manas ?sammatham/i, "ring"],
    [/\broce\b|madhuram|chantam/i, "haldi"],
  ],
};
