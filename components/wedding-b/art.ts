/* What a wedding page needs from a design: pictures, colours, fonts. The sections (WeddingPage.tsx) know nothing else about
   it, so another design brings its own object of this type. Dependency-free. */

/** w and h: the picture's proportions, so nothing jumps while it loads. `wide`: another file for screens from 861px, larger
    or (with ww and wh) composed differently. */
export type Pic = { src: string; w: number; h: number; wide?: string; ww?: number; wh?: number };

export type PageColours = {
  paper: string;
  /** Cards and the row of links, a shade off the paper. */
  leaf: string;
  ink: string;
  soft: string;
  /** Headings and the chosen state. */
  accent: string;
  button: string;
  onButton: string;
  /** Gold for rules and small capitals: readable on the paper. */
  gold: string;
  /** Behind the vine borders, the day ribbons and the photos; and the words on it. */
  ground: string;
  onGround: string;
  /** The words over the closing picture. */
  closingInk: string;
  closingShade: string;
};

export type PagePalette = {
  colours: PageColours;
  opening: Pic;
  closing: Pic;
  /** The window the couple's photo stands in, with a transparent opening. */
  window: Pic;
  /** For CSS border-image: a square with corners of `slice` px. */
  border: { src: string; slice: number };
};

export type PageArt = {
  fonts: { display: string; body: string; words: string };
  palettes: Record<string, PagePalette>;
  /** Tiles: paper is near white and takes the palette's colour. */
  paper: string;
  flecks: string;
  meadow: Pic;
  map: Pic;
  letter: Pic;
  rod: Pic;
  /** Hanging cloth: light and shade only, over the couple's own colour cut out with the mask. */
  cloth: { shade: string; mask: string; w: number; h: number };
  /** What guests wear, laid out. */
  attire: Pic;
  /** Small flowers in one strip, `n` across. */
  posies: { src: string; n: number };
  /** Where the photo shows in the window, in % of the picture. */
  windowHole: { left: number; top: number; width: number; height: number };
  /** The picture for a function, by its name. */
  scene: (name: string) => Pic;
};

/** Which kind of function a name means. The evening of "Mehendi & Sangeet" is the sangeet. */
export type SceneKind = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception" | "ring" | "other";
export function sceneKind(name: string): SceneKind {
  const n = name.toLowerCase();
  if (/sangeet|garba|dandiya|dj|cocktail|music|jaago|party/.test(n)) return "sangeet";
  if (/haldi|pithi|halad|holud|nalangu|pasupu|mangala|maiya/.test(n)) return "haldi";
  if (/mehendi|mehndi|henna|mylanchi/.test(n)) return "mehendi";
  if (/engage|sagai|roka|ring|mangni|nischay|nichay|tilak/.test(n)) return "ring";
  if (/reception|dinner|walima|bhaat|bhat|lunch|swagat/.test(n)) return "reception";
  if (/wedding|vivah|shaadi|shadi|phere|pheras|muhurt|nikah|anand karaj|matrimony|kalyanam|lagna|marriage/.test(n)) return "wedding";
  return "other";
}
