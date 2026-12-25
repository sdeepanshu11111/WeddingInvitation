import type { Garment, Ink, Mood, Pic, Theme } from "../art";

/* The garden: a white pavilion with climbing roses and strings of small lamps, a rotunda across the pond, blossom trees. The
   modern designs, engagements, save the dates and New Year parties: no tradition is shown, so it suits every one.
   Pictures: scripts/wedding-art/garden.mjs and flora.mjs. */
const DIR = "/wedding/garden/", SHARED = "/wedding/shared/", CHAPEL = "/wedding/chapel/";
const pic = (name: string, w: number, h: number, wide = false): Pic => ({ src: DIR + name + ".webp", w, h, ...(wide ? { wide: DIR + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    front: { ...pic("arch-" + id, 780, 1000), top: 320, foot: 160 },
    words: { top: 98, foot: 330, side: 44 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 112, foot: 386, w: 450 },
    wideCue: { foot: 44, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 5, top: 12, width: 38, height: 44 } },
  end: sky,
  window: { ...pic("window-" + id, 640, 979, true), hole: { left: 16.2, top: 27.6, width: 67.6, height: 53.4 } },
  border: { src: DIR + "border-" + id + ".webp", slice: 102 },
  ...more,
});
const scene = (n: string): Pic => pic("fn-" + n, 720, 450, true);
const hall: Pic = { src: CHAPEL + "fn-reception.webp", w: 720, h: 450, wide: CHAPEL + "fn-reception-l.webp" };
const wear = (n: string, w: number, h: number, dir = SHARED): Garment => ({ cloth: dir + "wear-" + n + ".webp", gold: dir + "wear-" + n + "-zari.webp", w, h });
const NIGHT: Ink = { ink: "#FBFAF0", soft: "#DDEBEA", gold: "#FFE0A0", shade: "rgba(4, 18, 32, 0.65)" };

export const garden: Theme = {
  id: "garden",
  moods: [
    // The hour before sunset: every pale design.
    mood("soft", ["#FBF6F1", "#F6F8FA", "#F4F4F0", "#F6EEE3", "#F6F1FC", "#FFF5EF", "#F1FAF6", "#FFF4DE", "#FFF0F4", "#FBEDEA", "#FAF4EA", "#F3E9DA", "#EEF1F4", "#FFD9B0", "#E7F1D2"], { ink: "#432A44", soft: "#594057", gold: "#8A3F5C", shade: "rgba(255, 246, 240, 0.85)" }, { foot: "#4F4A58" }),
    // Violet dusk: black, brown, red and purple designs.
    mood("dusk", ["#1B1033", "#C2410C", "#5A0E24", "#8A3260", "#241B2E", "#3B2F5C", "#7C1D6D", "#4A2D14", "#14100C", "#120B0E"], { ink: "#FFF8F2", soft: "#F3E4F0", gold: "#FFDDA6", shade: "rgba(28, 16, 56, 0.62)" }),
    // Moonlight over a dark page for the blue designs, over a pale page for the green and teal ones.
    mood("night", ["#1B2760", "#27246B", "#16264A"], NIGHT, { dark: true, grade: "brightness(0.9) saturate(0.88)" }),
    mood("night", ["#042F2E", "#0C3B4A", "#1E4D2B", "#0F4938", "#0C4A52", "#0B0B0C", "#0A0E12"], NIGHT),
  ],
  // The mixed henna and music picture is the palace's; its place holds the dinner table here (see kinds).
  scenes: { wedding: scene("wedding"), reception: hall, "mehendi-sangeet": scene("reception"), ring: scene("ring"), sangeet: scene("party"), other: scene("tea") },
  letter: { ...pic("letter", 460, 377), wide: DIR + "letter-l.webp" },
  rule: pic("rule", 560, 90),
  garments: [wear("gown", 150, 218, CHAPEL), wear("sherwani", 130, 212), wear("saree", 120, 202), wear("suit", 124, 214, CHAPEL), wear("lehenga", 170, 222)],
  kinds: [
    [/me[hn]+e?n?di|mahendi|henna/i, "mehendi"],
    [/recep/i, "reception"],
    [/dinner|supper|feast|welcome|rehears/i, "mehendi-sangeet"],
    [/lunch|brunch|breakfast|\btea\b|shower|picnic|farewell|open house/i, "other"],
    [/new year|countdown|midnight|after ?party/i, "sangeet"],
    [/nuptial|\bvows?\b|registry|court|pheras|save the date/i, "wedding"],
    [/propos|betroth/i, "ring"],
  ],
};
