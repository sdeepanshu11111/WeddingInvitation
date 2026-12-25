import type { Garment, Ink, Mood, Pic, Theme } from "../art";

/* The mehrab: a white marble arch inlaid with flowers over a moonlit garden, its water channel and a lit garden pavilion.
   Nikah designs. Geometry, flowers, water and lanterns only: no living beings, no mosque, no Arabic drawn by us.
   Pictures: scripts/wedding-art/mehrab.mjs. */
const DIR = "/wedding/mehrab/", SHARED = "/wedding/shared/";
const pic = (name: string, w: number, h: number, wide = false): Pic => ({ src: DIR + name + ".webp", w, h, ...(wide ? { wide: DIR + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    // 390 x 560: the ledge is taller than the palace's, so its lanterns stay below the part that stretches.
    front: { ...pic("arch-" + id, 780, 1120), top: 320, foot: 220 },
    words: { top: 107, foot: 303, side: 44 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 147, foot: 349, w: 440 },
    wideCue: { foot: 50, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 5, top: 20, width: 38, height: 48 } },
  end: sky,
  window: { ...pic("window-" + id, 640, 979, true), hole: { left: 18.8, top: 21.1, width: 62.4, height: 63.4 } },
  border: { src: DIR + "border-" + id + ".webp", slice: 102 },
  ...more,
});
const night: Ink = { ink: "#FFFBEF", soft: "#DCEAE0", gold: "#F7D78E", shade: "rgba(3, 16, 22, 0.46)" };
const scene = (n: string) => pic("fn-" + n, 720, 450, true);
const wear = (n: string, w: number, h: number, dir = DIR): Garment => ({ cloth: dir + "wear-" + n + ".webp", gold: dir + "wear-" + n + "-zari.webp", w, h });

export const mehrab: Theme = {
  id: "mehrab",
  moods: [
    // The same moonlit garden twice: over a light page for the green designs, over a night page for the blue ones.
    mood("noor", ["#0F463B", "#0B3D2E"], night),
    mood("noor", ["#1C3060", "#0F1B33"], night, { dark: true, grade: "brightness(0.9) saturate(0.9)" }),
    mood("gulab", ["#8E3560", "#4A1436"], { ink: "#FFF9F0", soft: "#FBE3DA", gold: "#FFE0A0", shade: "rgba(44, 10, 44, 0.5)" }),
    mood("subah", ["#FBF5E8", "#FBF6EA"], { ink: "#173A30", soft: "#34544A", gold: "#7A4A12", shade: "rgba(250, 248, 236, 0.66)" }, { foot: "#3F7650" }),
  ],
  scenes: { wedding: scene("wedding"), reception: scene("walima"), mehendi: scene("mehendi"), haldi: scene("mayun"), sangeet: scene("music"), "mehendi-sangeet": scene("henna-music"), other: scene("door") },
  letter: pic("letter", 460, 377, true),
  rule: pic("rule", 560, 90),
  garments: [wear("gharara", 180, 222), wear("sherwani", 130, 212, SHARED), wear("drape", 90, 196, SHARED), wear("anarkali", 170, 222), wear("drape", 90, 196, SHARED)],
  kinds: [
    [/(me[hn]+e?n?di|mahendi|henna).*(dholki|dholak|qawwali|mehfil)|(dholki|dholak|qawwali|mehfil).*(me[hn]+e?n?di|mahendi|henna)/i, "mehendi-sangeet"],
    [/nikah|nikkah|\baqd\b|bara+t\b|نکاح|بارات|شادی/i, "wedding"],
    [/walima|valima|da+wat|iftar|ولیمہ|دعوت/i, "reception"],
    [/mayo?un|mayoon|manjha|ubtan|مایوں/i, "haldi"],
    [/mangni|ba+t pakki|imam zamin|منگنی/i, "ring"],
    [/dholki|dholak|qawwali|mehfil|قوالی|ڈھولکی/i, "sangeet"],
    [/مہندی/, "mehendi"],
  ],
};
