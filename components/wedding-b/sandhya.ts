import { sceneKind, type PageArt, type PageColours, type PagePalette, type Pic } from "./art";

/* Sandhya Mahal's wedding page: a court album. The pictures are painted by scripts/wedding-art-b.mjs. */

const at = (f: string) => "/wedding-b/" + f + ".webp";
const pic = (f: string, w: number, h: number, wide = true): Pic => ({ src: at(f), wide: wide ? at(f + "-l") : undefined, w, h });
const palette = (id: string, colours: PageColours): PagePalette => ({
  colours,
  opening: pic("opening-" + id, 900, 1540),
  closing: { src: at("closing-" + id), w: 900, h: 1580, wide: at("closing-wide-" + id), ww: 1800, wh: 1040 },
  window: pic("window-" + id, 800, 1120),
  border: { src: at("border-" + id), slice: 102 },
});

export const SANDHYA_PAGE: PageArt = {
  fonts: { display: "var(--f-rozha)", body: "var(--f-marcellus)", words: "var(--f-cormorant)" },
  palettes: {
    sandhya: palette("sandhya", { paper: "#FFF5E3", leaf: "#FFFBF1", ink: "#3B1830", soft: "#6B4450", accent: "#8E1F3A", button: "#8E1F3A", onButton: "#FFF6E6", gold: "#8A5A17", ground: "#3B1845", onGround: "#FFEFD2", closingInk: "#FFF6E8", closingShade: "#1B1240" }),
    chandni: palette("chandni", { paper: "#13294A", leaf: "#1A3459", ink: "#F6F0DF", soft: "#C9D5DD", accent: "#F1D48C", button: "#EBCB80", onButton: "#0B1A33", gold: "#E3C078", ground: "#08152F", onGround: "#F6E9C4", closingInk: "#F6F8F4", closingShade: "#050C24" }),
    gulabi: palette("gulabi", { paper: "#FFF3EA", leaf: "#FFFBF6", ink: "#4A0B36", soft: "#7B3A57", accent: "#A81E4E", button: "#A81E4E", onButton: "#FFF7EF", gold: "#93561A", ground: "#97174F", onGround: "#FFF1DC", closingInk: "#FFF9F1", closingShade: "#560F3E" }),
    subah: palette("subah", { paper: "#FFFAEE", leaf: "#FFFDF6", ink: "#4B1A28", soft: "#7C4147", accent: "#A5213F", button: "#A5213F", onButton: "#FFF8EC", gold: "#8F5A1C", ground: "#F8E3C2", onGround: "#8A1D37", closingInk: "#4B1A28", closingShade: "#E8F0E0" }),
  },
  paper: at("paper"),
  flecks: at("flecks"),
  meadow: { src: at("meadow"), w: 900, h: 440, wide: at("meadow-wide"), ww: 2200, wh: 440 },
  map: pic("map", 800, 540),
  letter: pic("letter", 640, 400, false),
  rod: pic("rod", 800, 84, false),
  cloth: { shade: at("silk-0"), mask: at("silkmask-0"), w: 300, h: 620 },
  attire: pic("attire", 900, 371),
  posies: { src: at("posies"), n: 4 },
  windowHole: { left: 17.5, top: 19.8, width: 65, height: 60 },
  scene: (name) => pic("fn-" + sceneKind(name), 800, 500),
};
