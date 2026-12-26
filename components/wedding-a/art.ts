/* What a design brings to its wedding page: pictures and colours. The page itself (WeddingPage.tsx) knows nothing about
   palaces; a further design is one more PageArt here. The Sandhya Mahal pictures are carved and lit by
   scripts/wedding-art-a.mjs (public/wedding-a), one set per palette, so a guest downloads a single set. */

export type Pic = { src: string; w: number; h: number };
/** A place inside a picture, in percent of it. */
export type Box = { left: number; top: number; width: number; height: number };
/** A piece of clothing in white (`cloth`), tinted on the page, with its gold thread on top. */
export type Garment = { cloth: string; gold: string; w: number; h: number };

export type PageArt = {
  /** The opening picture: `sky` is where the names stand, `plate` where the line to what is below stands. */
  top: { phone: Pic & { sky: Box; plate: Box }; wide: Pic & { sky: Box; plate: Box } };
  /** The closing picture; `sky` holds the names. */
  end: { phone: Pic & { sky: Box }; wide: Pic & { sky: Box } };
  /** The first and last edge of the reading part, over the pictures above and below it. Both repeat sideways. */
  skirt: Pic;
  hem: Pic;
  /** The paper, a tile, and what is drawn on it. */
  paper: Pic;
  rule: Pic;
  corner: Pic;
  /** A nine-slice frame: `slice` pixels of the file are its corners. */
  frame: Pic & { slice: number };
  /** The frame of the couple's photo; the photo stands behind `opening`. */
  window: Pic & { opening: Box };
  map: Pic;
  letter: Pic;
  rail: Pic;
  /** Beads between the functions, standing (phones) and lying (wide): both repeat. */
  thread: Pic;
  threadWide: Pic;
  garments: Garment[];
  icon: (functionName: string) => Pic;
  colours: { paper: string; ink: string; soft: string; accent: string; onAccent: string; gold: string; line: string; card: string; skyInk: string; skySoft: string; skyGold: string; skyShade: string; night: string };
};

const DIR = "/wedding-a/";
const pic = (name: string, w: number, h: number): Pic => ({ src: DIR + name + ".webp", w, h });

/** Which object stands for a function, by the words families use for it. */
const ICONS: [RegExp, string][] = [
  [/haldi|pithi|ubtan|maiyan|nalangu|mangala? ?snan|pasupu|arishina|holud|halad/i, "haldi"],
  [/me[hn]+e?n?di|henna|gorintaku|mylanchi|madarangi/i, "mehendi"],
  [/sangeet|garba|dandiya|cocktail|dj|music|dance|jaago|ladies/i, "sangeet"],
  [/engage|sagai|ring|mangni|roka|nischay|nichaya|sakhar/i, "rings"],
  [/baa?raa?t|procession|jaan\b/i, "baraat"],
  [/recep|dinner|lunch|party|bhoj|bhaat|walima|gala|feast/i, "reception"],
  [/wedding|vivah|shaadi|phere|pheras|muhurt|marriage|lagan|lagna|nikah|anand|pelli|kalyan|ceremony|biye/i, "wedding"],
];
const icon = (name: string) => pic("icon-" + (ICONS.find(([re]) => re.test(name))?.[1] ?? "diya"), 240, 240);

const garment = (n: string, w: number, h: number): Garment => ({ cloth: DIR + "wear-" + n + ".webp", gold: DIR + "wear-" + n + "-zari.webp", w, h });

type Colours = PageArt["colours"];
const dusk = { skyInk: "#FFF6E8", skySoft: "#FBE3D6", skyGold: "#FFD98F" };
const COLOURS: Record<string, Colours> = {
  sandhya: { paper: "#F8F0E4", ink: "#3B1529", soft: "#67464B", accent: "#7A1A38", onAccent: "#FFF6E8", gold: "#8A5716", line: "#DCC5A2", card: "#FFFAF1", ...dusk, skyShade: "rgba(38, 12, 48, 0.55)", night: "#150D30" },
  chandni: { paper: "#F1F4F6", ink: "#0F2740", soft: "#43586B", accent: "#163E68", onAccent: "#F6FAFB", gold: "#765A1B", line: "#BCCAD4", card: "#FBFDFD", ...dusk, skySoft: "#DCE9EE", skyShade: "rgba(4, 12, 32, 0.6)", night: "#050D20" },
  gulabi: { paper: "#FCF0EA", ink: "#4A0B36", soft: "#75414F", accent: "#9C1248", onAccent: "#FFF7EF", gold: "#8D4F1C", line: "#E6BFAF", card: "#FFFAF6", ...dusk, skySoft: "#FFE6E2", skyShade: "rgba(74, 11, 54, 0.6)", night: "#360A2A" },
  subah: { paper: "#FBF5EA", ink: "#4B1A28", soft: "#75454A", accent: "#A5213F", onAccent: "#FFF9F0", gold: "#8A511F", line: "#E3CBA8", card: "#FFFDF8", skyInk: "#4B1A28", skySoft: "#6E333C", skyGold: "#97283F", skyShade: "rgba(255, 246, 232, 0.75)", night: "#B96F70" },
};

export function sandhyaMahalPage(paletteId: string): PageArt {
  const p = COLOURS[paletteId] ? paletteId : "sandhya";
  return {
    top: {
      phone: { ...pic("hero-" + p, 780, 1640), sky: { left: 14, top: 23.5, width: 72, height: 36.5 }, plate: { left: 23.6, top: 87.6, width: 52.8, height: 5.6 } },
      wide: { ...pic("hero-wide-" + p, 2016, 1148), sky: { left: 34, top: 18, width: 32, height: 38.5 }, plate: { left: 41.7, top: 87.6, width: 16.7, height: 5.6 } },
    },
    end: {
      phone: { ...pic("end-" + p, 780, 1520), sky: { left: 5, top: 9, width: 90, height: 28 } },
      wide: { ...pic("end-wide-" + p, 2016, 1148), sky: { left: 5, top: 26, width: 38, height: 40 } },
    },
    skirt: pic("skirt-" + p, 312, 128),
    hem: pic("hem-" + p, 312, 128),
    paper: pic("paper-" + p, 512, 512),
    rule: pic("rule-" + p, 600, 96),
    corner: pic("spray-" + p, 313, 340),
    frame: { ...pic("frame-" + p, 360, 360), slice: 84 },
    window: { ...pic("window-" + p, 680, 1040), opening: { left: 15.6, top: 27.4, width: 68.8, height: 53.4 } },
    map: pic("map-" + p, 680, 400),
    letter: pic("icon-letter", 240, 240),
    rail: pic("wear-rail", 760, 60),
    thread: pic("thread", 48, 144),
    threadWide: pic("thread-wide", 144, 48),
    garments: [garment("lehenga", 170, 222), garment("sherwani", 130, 212), garment("drape", 90, 196), garment("saree", 120, 202), garment("drape", 90, 196)],
    icon,
    colours: COLOURS[p],
  };
}

const PAGES: Record<string, (paletteId: string) => PageArt> = { "sandhya-mahal": sandhyaMahalPage };
export const artFor = (templateId: string, paletteId: string): PageArt => (PAGES[templateId] ?? sandhyaMahalPage)(paletteId);
