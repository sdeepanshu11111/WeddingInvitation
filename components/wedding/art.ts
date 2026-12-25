/* What a wedding page needs from a design: pictures, colours, fonts. WeddingPage.tsx knows nothing else about it.

   A THEME is a world of pictures (a palace, a temple, a garden) in two to four MOODS (dusk, night, dawn...). One file per
   theme in ./themes, one drawing script per theme in scripts/wedding-art (start at its kit.mjs). `null` = not drawn yet,
   the palace stands in. themeFor(templateId, paletteId) picks the theme by the design, the mood by the design's
   palette (the mood whose `keys` are nearest to its background), and works the colours of the text out from the palette
   itself, checked for contrast: an emerald design gets an emerald page, whatever the picture above it. */
import { getTemplate } from "@/lib/templates";
import type { Palette } from "@/lib/types";
import { baseOf } from "@/lib/variants";
import { contrast, distance, hex, lch, mix, readable, type Lch } from "./colour";
import { chapel } from "./themes/chapel";
import { garden } from "./themes/garden";
import { mehrab } from "./themes/mehrab";
import { palace } from "./themes/palace";
import { punjab } from "./themes/punjab";
import { temple } from "./themes/temple";

/** w and h: the picture's proportions, so nothing jumps while it loads. `wide`: the same drawing, larger, for wide screens. */
export type Pic = { src: string; w: number; h: number; wide?: string };
/** A place inside a picture, in percent of it. */
export type Box = { left: number; top: number; width: number; height: number };
/** A piece of clothing in white (`cloth`), tinted on the page, with its gold thread on top. */
export type Garment = { cloth: string; gold: string; w: number; h: number };

/** The opening on a phone is two pictures, both 390 units wide and both standing on the foot of the screen: `back` (sky and
    what stands in it; cropped at the top on a short screen) and `front` (what frames it, see-through), whose `top` and
    `foot` units keep their size while the little between them stretches. So it fits any height.
    On a wide page it is one picture, `wide`. Numbers are units of the picture. */
export type Opening = {
  back: Pic;
  front: Pic & { top: number; foot: number };
  /** Where the words may stand: from `top` under the upper edge to `foot` over the lower one, `side` from each side. */
  words: { top: number; foot: number; side: number };
  /** The plate for the line to what is below: over the lower edge, width and height. */
  cue: { foot: number; w: number; h: number };
  wide: Pic;
  wideWords: { top: number; foot: number; w: number };
  wideCue: { foot: number; w: number; h: number };
};

/** Words on a picture: the strong ink, the quieter one, gold, and the shade behind the letters. */
export type Ink = { ink: string; soft: string; gold: string; shade: string };

export type Mood = {
  id: string;
  /** Backgrounds this mood belongs to. A design's palette takes the mood with the nearest one. */
  keys: string[];
  /** A dark page (night blue): only for designs whose own background is blue. */
  dark?: boolean;
  opening: Opening;
  sky: Ink;
  /** The last picture; `wideAt`: the words of the wide one, in percent. Phones: words from the top. */
  closing: Pic;
  closingWide: Pic & { words: Box };
  end: Ink;
  /** What the last picture fades into at its foot; near black when left out. A pale picture needs its own colour. */
  foot?: string;
  /** The frame of the couple's photo, see-through at `hole`. */
  window: Pic & { hole: Box };
  /** Flowers on nothing, for border-image: corners of `slice` px. The page puts the colour and the gold lines under it. */
  border: { src: string; slice: number };
  /** A CSS filter for the painted functions, so they sit in this light. */
  grade?: string;
};

export type SceneKind = "haldi" | "mehendi" | "mehendi-sangeet" | "sangeet" | "wedding" | "anand-karaj" | "reception" | "ring" | "other";
export type Theme = {
  id: string;
  moods: Mood[];
  /** The functions, 800 x 500. What is missing comes from the palace, so draw at least "wedding" for your tradition. */
  scenes?: Partial<Record<SceneKind, Pic>>;
  map?: Pic;
  letter?: Pic;
  /** The ornament under a title. */
  rule?: Pic;
  rail?: Pic;
  garments?: Garment[];
  /** Words families of this tradition use for a function, asked before the common ones (KINDS, below). */
  kinds?: [RegExp, SceneKind][];
};

export type PageColours = {
  paper: string;
  /** Cards and the menu, a shade off the paper. */
  leaf: string;
  ink: string;
  soft: string;
  /** Headings, times and the chosen state. */
  accent: string;
  button: string;
  onButton: string;
  /** Gold for small marks and rules, readable on the paper. */
  gold: string;
  /** The deep colour of the design: day bars, the photo band, under the flower border; and the words on it. */
  ground: string;
  onGround: string;
};
export type PageArt = Omit<Required<Theme>, "moods" | "scenes" | "kinds"> & {
  mood: Mood;
  colours: PageColours;
  /** size and weight of the body: Cormorant is small and thin for its size. */
  fonts: { display: string; body: string; size: number; weight: number };
  paper: string;
  scene: (functionName: string) => Pic;
};

/* ---- which theme a design belongs to ---- */
const THEMES = { palace, temple, mehrab, punjab, chapel, garden };
export type ThemeId = keyof typeof THEMES;
const BY_DESIGN: Record<ThemeId, string[]> = {
  palace: ["sandhya-mahal", "royal-mandala", "rajwada-palace", "hindi-shubh-vivah", "shaadi-yatra", "shaadi-utsav", "bou-bari", "shubho-bibaho", "paithani-wada", "shubh-mangal", "haldi-aangan", "haldi-marigold", "mehendi-bagh", "mehendi-paisley", "sangeet-manch", "sangeet-night", "sheesh-mahal", "reception-gala"],
  temple: ["south-kalyanam", "kalyana-gopuram", "tamil-thirumanam", "telugu-pelli", "kannada-maduve", "kerala-vivaham", "kayal-kalyanam"],
  mehrab: ["nikah-mubarak", "noor-e-nikah"],
  punjab: ["anand-karaj", "anand-utsav", "punjabi-viah"],
  chapel: ["holy-matrimony", "chapel-bells"],
  garden: ["blush-botanical", "aurora-modern", "polaroid-memories", "cinematic-reel", "lavender-garden", "floral-rangoli", "sagai-chandni", "sagai-rings", "new-year-wishes", "new-year-party", "new-year-resolutions"],
};
/** The theme a design is meant for, drawn or not. A design nobody listed: by its community, else the garden. */
export function themeIdOf(templateId: string): ThemeId {
  const id = baseOf(templateId), known = (Object.keys(BY_DESIGN) as ThemeId[]).find((k) => BY_DESIGN[k].includes(id));
  if (known) return known;
  const c = getTemplate(templateId).communities;
  return c.includes("south-indian") ? "temple" : c.includes("hindu") ? "palace" : c.includes("muslim") ? "mehrab" : c.includes("sikh") ? "punjab" : c.includes("christian") ? "chapel" : "garden";
}

/* ---- which picture a function's name means, in the words families use ---- */
const HENNA = /me[hn]+e?n?di|m[ae]h[ae]?ndh?i|mendhi|henna|gorintaku|mylanchi|madarangi|मेहंदी|मेहँदी|ਮਹਿੰਦੀ|মেহেন্দি/i;
const MUSIC = /sangeet|dholki|garba|dandiya|cocktail|\bdj\b|music|dance|jaago|ladies|sufi|qawwali|संगीत|ਜਾਗੋ/i;
const KINDS: [RegExp, SceneKind][] = [
  [/haldi|pithi|ubtan|mai?yaa?n|mayou?n|nalangu|mangala? ?snan|pasupu|arishina|holud|halad|हल्दी|हळद|হলুদ|ਮਾਈਆਂ/i, "haldi"],
  [/engage|sagai|\brings?\b|mangni|roka|nischay|nischitartham|nichaya|sakhar ?puda|ashirbad|aratakshate|tilak|सगाई/i, "ring"],
  [/recep|dinner|lunch|bhoj|bha+t|walima|gala|valima|feast|swagat|varaverppu|salkkaram|vindu|high tea|स्वागत|রিসেপশন|বৌভাত/i, "reception"],
  [/wedding(?!s? breakfast)|vivah|shaadi|shadi|pher[ae]|jaimala|jai mala|var ?mala|baraat|muhurt|marriage|\blagn?a?n?\b|nikah|anand karaj|pelli|kalyan|matrimony|biye|bibaho|thirumanam|maduve|viah|marriage ceremony|^ceremony$|mass|विवाह|शादी/i, "wedding"],
  [/party/i, "sangeet"],
];
export function sceneKind(name: string, own: [RegExp, SceneKind][] = []): SceneKind {
  const mine = own.find(([re]) => re.test(name));
  if (mine) return mine[1];
  if (HENNA.test(name)) return MUSIC.test(name) ? "mehendi-sangeet" : "mehendi";
  if (MUSIC.test(name)) return "sangeet";
  return KINDS.find(([re]) => re.test(name))?.[1] ?? "other";
}

/* ---- the page's colours, worked out from the design's palette ---- */
const GOLD_ON_DARK = "#EBCB85", CREAM = "#FBF4E6";
function coloursOf(p: Palette, mood: Mood): PageColours {
  const [L, c, h] = lch(p.bg), light = L > 0.6;
  // The design's own colour: its background when that is deep, its accent when the background is pale. Black and silver
  // designs have none; their gold is taken instead.
  const grey = !light && c <= 0.035 && lch(p.bg2)[1] <= 0.045;
  const own: Lch = light || grey ? lch(p.accent) : c > 0.035 ? [L, c, h] : lch(p.bg2);
  if (mood.dark) {
    const hue = own[2], paper = hex([0.262, Math.min(0.075, Math.max(0.045, c)), hue]), leaf = hex([0.315, 0.07, hue]);
    const accent = readable(lch(contrast(p.accent, paper) > 6 ? p.accent : GOLD_ON_DARK), paper, 7);
    return { paper, leaf, ink: "#FDF6E9", soft: hex([0.86, 0.025, hue]), accent, button: accent, onButton: hex([0.23, 0.07, hue]), gold: GOLD_ON_DARK, ground: hex([0.205, 0.062, hue]), onGround: "#FFF5E2" };
  }
  const paper = light && L > 0.94 && c < 0.045 ? mix(CREAM, p.bg, 0.55) : CREAM, strong: Lch = [Math.min(own[0], 0.42), Math.max(grey ? 0.05 : 0.075, Math.min(own[1], 0.17)), own[2]];
  const accent = readable(strong, paper, 7.4), a = lch(accent);
  const ink = hex([0.255, Math.min(0.055, a[1] * 0.5), a[2]]);
  return { paper, leaf: mix(paper, "#FFFFFF", 0.62), ink, soft: hex([0.42, Math.min(0.045, a[1] * 0.4), a[2]]), accent, button: accent, onButton: "#FFF8EC", gold: readable([0.52, 0.095, 78], paper, 5), ground: hex([Math.min(a[0], 0.31), Math.min(a[1], 0.125), a[2]]), onGround: "#FFF3DE" };
}

/* ---- put together ---- */
const DIR = "/wedding/shared/";
const wear = (n: string, w: number, h: number): Garment => ({ cloth: DIR + "wear-" + n + ".webp", gold: DIR + "wear-" + n + "-zari.webp", w, h });
const SHARED = {
  map: { src: DIR + "map.webp", w: 720, h: 424, wide: DIR + "map-l.webp" } as Pic,
  letter: { src: DIR + "letter.webp", w: 460, h: 377, wide: DIR + "letter-l.webp" } as Pic,
  rule: { src: DIR + "rule.webp", w: 560, h: 90 } as Pic,
  rail: { src: DIR + "rail.webp", w: 760, h: 60 } as Pic,
  garments: [wear("lehenga", 170, 222), wear("sherwani", 130, 212), wear("drape", 90, 196), wear("saree", 120, 202), wear("drape", 90, 196)],
};
const near = (p: Palette, m: Mood) => Math.min(...m.keys.map((k) => distance(k, p.bg)));

export function themeFor(templateId: string, paletteId: string): PageArt {
  const t = getTemplate(templateId), p = t.palettes.find((x) => x.id === paletteId) ?? t.palettes[0];
  const id = themeIdOf(templateId), theme: Theme = THEMES[id] ?? palace;
  const mood = theme.moods.reduce((a, b) => (near(p, b) < near(p, a) ? b : a));
  const scenes = { ...palace.scenes, ...theme.scenes } as Record<SceneKind, Pic>;
  // The palace's wedding is a mandap with the sacred fire: never for a nikah, an anand karaj or a church wedding.
  if (/mehrab|punjab|chapel/.test(id) && !THEMES[id]?.scenes?.wedding) scenes.wedding = scenes.reception;
  // The design's own fonts. A script face with flourishes is for the invite; names here stay easy to read.
  const own = t.fonts, script = /vibes|caveat/.test(own.script) ? "" : own.script, small = /^var\(--f-cormorant\)/.test(own.body);
  // Marcellus writes 0 like O: the digits come from another face (page.module.css).
  const clear = (f: string) => (/^var\(--f-marcellus\)/.test(f) ? '"wp digits", ' + f : f);
  return {
    id: theme.id,
    mood,
    colours: coloursOf(p, mood),
    fonts: { display: clear([own.display, script === own.display ? "" : script].filter(Boolean).join(", ")), body: clear(own.body), size: small ? 1.16 : 1, weight: small ? 500 : 400 },
    paper: DIR + "paper.webp",
    map: theme.map ?? SHARED.map,
    letter: theme.letter ?? SHARED.letter,
    rule: theme.rule ?? SHARED.rule,
    rail: theme.rail ?? SHARED.rail,
    garments: theme.garments ?? SHARED.garments,
    scene: (name) => scenes[sceneKind(name, theme.kinds)],
  };
}
