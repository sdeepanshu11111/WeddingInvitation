import type { Garment, Ink, Mood, Pic, SceneKind, Theme } from "../art";

/* Sikh and Punjabi weddings: the doorway of a brick haveli, mustard fields behind it, phulkari sewn thread by thread, wheat.
   The Anand Karaj has a picture of its own, a gurdwara from outside: that ceremony is never shown on a lawn or in a hall.
   No gurdwara interior, no Khanda, no scripture. Pictures: scripts/wedding-art/punjab.mjs. */
const DIR = "/wedding/punjab/", SHARED = "/wedding/shared/";
const pic = (name: string, w: number, h: number, wide = false): Pic => ({ src: DIR + name + ".webp", w, h, ...(wide ? { wide: DIR + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    front: { ...pic("arch-" + id, 780, 1080), top: 320, foot: 200 },
    words: { top: 96, foot: 322, side: 34 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 122, foot: 356, w: 440 },
    wideCue: { foot: 50, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 5, top: 22, width: 38, height: 48 } },
  end: sky,
  window: { ...pic("window-" + id, 640, 979, true), hole: { left: 15.6, top: 27.4, width: 68.8, height: 53.4 } },
  border: { src: DIR + "border.webp", slice: 102 },
  ...more,
});
const evening = (shade: string): Ink => ({ ink: "#FFF7EA", soft: "#FBE6D8", gold: "#FFDB94", shade });
const scene = (n: string) => pic("fn-" + n, 700, 438, true);
const wear = (dir: string, n: string, w: number, h: number): Garment => ({ cloth: dir + "wear-" + n + ".webp", gold: dir + "wear-" + n + "-zari.webp", w, h });

/** Only this theme knows this kind, so it is not in the common SceneKind list; art.ts just looks the name up in `scenes`. */
const KARAJ = "anand-karaj" as string as SceneKind;

export const punjab: Theme = {
  id: "punjab",
  moods: [
    mood("golden", ["#B4481A", "#9B1B1B", "#8E1251"], evening("rgba(62, 14, 30, 0.66)")),
    mood("night", ["#0E1F4D", "#123C7A", "#1D467C"], { ...evening("rgba(4, 12, 32, 0.65)"), soft: "#DCE6EE" }, { dark: true, grade: "brightness(0.9) saturate(0.9)" }),
    // The same night over a light page: a green design keeps its own colour in the headings.
    mood("night", ["#0F4A3C"], { ...evening("rgba(4, 18, 28, 0.65)"), soft: "#DFEEEA" }),
    mood("morning", ["#FFD54F", "#E4F0F6", "#FFF7EA"], { ink: "#4B1A28", soft: "#6A3340", gold: "#8E2A3E", shade: "rgba(255, 246, 232, 0.8)" }, { foot: "#5A3E34" }),
  ],
  scenes: { haldi: scene("haldi"), mehendi: scene("mehendi"), "mehendi-sangeet": scene("henna-music"), sangeet: scene("sangeet"), wedding: scene("wedding"), [KARAJ]: scene("anand-karaj"), reception: scene("reception"), ring: scene("ring"), other: scene("home") },
  letter: pic("letter", 460, 377, true),
  rule: pic("rule", 560, 90),
  garments: [wear(DIR, "suit", 150, 212), wear(SHARED, "sherwani", 130, 212), wear(DIR, "phulkari", 100, 196), wear(SHARED, "lehenga", 170, 222), wear(DIR, "phulkari", 100, 196)],
  kinds: [
    [/choo?d+a|choo?ra\b|kali?ra|kalee?re|chunni|kurmai|\broka\b|mangni|ਚੂੜਾ|ਕਲੀਰੇ|ਚੁੰਨੀ|ਕੁੜਮਾਈ|ਰੋਕਾ|ਮੰਗਣੀ/i, "ring"],
    [/mai?yan|vatna|batna|ਮਾਈਆਂ|ਵਟਣਾ|ਹਲਦੀ/i, "haldi"],
    // First the ceremony, so "Milni & Anand Karaj" shows the gurdwara; the flower walk is for a plain "Wedding" and the arrival.
    [/an+and\s*ka+ra?j|\bla+[vw]a+n?\b|gurdwara|gurudwara|langar|ਅਨੰਦ|ਆਨੰਦ|ਲਾਵਾਂ|ਲਾਂਵਾਂ|ਲਾਵਾ|ਗੁਰਦੁਆਰਾ|ਲੰਗਰ|आनंद ?कारज|लावां|लावाँ/i, KARAJ],
    [/bara+t|milni|ਵਿਆਹ|ਬਰਾਤ|ਬਾਰਾਤ|ਮਿਲਣੀ/i, "wedding"],
    [/ਰਿਸੈਪਸ਼ਨ|ਰਿਸੈਪਸ਼ਨ|ਦਾਅਵਤ|ਪਾਰਟੀ/i, "reception"],
  ],
};
