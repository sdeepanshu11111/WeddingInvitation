import type { Garment, Ink, Mood, Pic, Theme } from "../art";

/* The temple: a pillared stone hall with mango leaves and jasmine, a gopuram across its tank, brass lamps, banana trees, a
   kolam. South Indian designs. No figures on the tower. Pictures: scripts/wedding-art/temple.mjs and temple.scenes.mjs. */
const DIR = "/wedding/temple/", SHARED = "/wedding/shared/";
const pic = (name: string, w: number, h: number, wide = false): Pic => ({ src: DIR + name + ".webp", w, h, ...(wide ? { wide: DIR + name + "-l.webp" } : null) });

const mood = (id: string, keys: string[], sky: Ink, more: Partial<Mood> = {}): Mood => ({
  id,
  keys,
  opening: {
    back: pic("sky-" + id, 780, 1688),
    front: { ...pic("arch-" + id, 780, 1000), top: 320, foot: 160 },
    words: { top: 88, foot: 298, side: 34 },
    cue: { foot: 18, w: 226, h: 54 },
    wide: pic("opening-" + id, 1920, 1093),
    wideWords: { top: 116, foot: 322, w: 510 },
    wideCue: { foot: 27, w: 256, h: 54 },
  },
  sky,
  closing: pic("closing-" + id, 780, 1520),
  closingWide: { ...pic("closing-wide-" + id, 1920, 1093), words: { left: 6, top: 20, width: 40, height: 48 } },
  end: sky,
  window: { ...pic("window-" + id, 620, 948, true), hole: { left: 15.4, top: 27, width: 69.2, height: 53.8 } },
  border: { src: DIR + "border-" + id + ".webp", slice: 102 },
  ...more,
});
const scene = (n: string) => pic("fn-" + n, 700, 438, true);
const wear = (n: string, w: number, h: number, dir = DIR): Garment => ({ cloth: dir + "wear-" + n + ".webp", gold: dir + "wear-" + n + "-zari.webp", w, h });

const TEAL: Ink = { ink: "#FFF9EA", soft: "#E3EFE4", gold: "#FFE09A", shade: "rgba(3, 26, 36, 0.62)" };

export const temple: Theme = {
  id: "temple",
  moods: [
    // First light over the tank: teal and green silks.
    mood("dawn", ["#0A4A56", "#0D4D57", "#0E4A57", "#17552F", "#1E4D2B", "#1F5130", "#215A2E", "#17694A"], TEAL),
    // The same hour over a dark page, for the night blue design.
    mood("dawn", ["#0D2A54"], TEAL, { dark: true, grade: "brightness(0.9) saturate(0.88)" }),
    // Kumkum: red and purple silks.
    mood("kumkum", ["#7A1222", "#6E0F1A", "#7A1420", "#8C1420", "#7E1524", "#B23A47", "#4B1E6B", "#5B1B6B"], { ink: "#FFF7E8", soft: "#FFE6CF", gold: "#FFDC94", shade: "rgba(48, 4, 14, 0.62)" }),
    // Full morning: ivory, sandal and turmeric.
    mood("day", ["#D6EEEC", "#FBF5E6", "#FFE082", "#FCF7EA", "#FFD54F", "#FBF0D9", "#FDF4DF"], { ink: "#45131F", soft: "#5E2C2C", gold: "#8E1F2E", shade: "rgba(255, 250, 236, 0.82)" }, { foot: "#5A3E34" }),
  ],
  scenes: { haldi: scene("haldi"), mehendi: scene("mehendi"), "mehendi-sangeet": scene("henna-music"), sangeet: scene("sangeet"), wedding: scene("wedding"), reception: scene("reception"), ring: scene("ring"), other: scene("home") },
  rule: pic("rule", 560, 90),
  garments: [wear("kanchi", 120, 202), wear("veshti", 130, 216), wear("lehenga", 170, 222, SHARED), wear("saree", 120, 202, SHARED), wear("drape", 90, 196, SHARED)],
  // Names of functions in the four languages, and the ones only the south has.
  kinds: [
    [/மருதாணி|మెహందీ|గోరింటాకు|ಮೆಹಂದಿ|ಮದರಂಗಿ|മൈലാഞ്ചി/, "mehendi"],
    [/நலங்கு|மஞ்சள்|పసుపు|హల్దీ|మంగళ ?స్నానం|ಅರಿಶಿನ|ಅರಿಶಿಣ|മഞ്ഞൾ|ഹൽദി/, "haldi"],
    [/நிச்சய|నిశ్చితార్థ|ನಿಶ್ಚಿತಾರ್ಥ|ನಿಶ್ಚಯ|നിശ്ചയ/i, "ring"],
    [/janava?sam|nadas?waram|k[ua]tcheri|kacheri|carnatic|mappillai az|ஜானவாசம்|கச்சேரி|சங்கீத்|సంగీత్|ಸಂಗೀತ|സംഗീത/i, "sangeet"],
    [/sadh?ya|வரவேற்பு|విందు|రిసెప్షన్|ಆರತಕ್ಷತೆ|സദ്യ|സൽക്കാര|റിസപ്ഷൻ/i, "reception"],
    [/muh[ou]o?rth?am|sumuh|thaali|\bthali\b|mangalya|jeelakarra|talambralu|\bdhare\b|kanyadh?an|vivaham|kalyanam|திருமண|கல்யாண|முகூர்த்த|పెళ్లి|పెళ్ళి|వివాహ|కళ్యాణ|ముహూర్త|ಮದುವೆ|ವಿವಾಹ|ಮುಹೂರ್ತ|ಧಾರೆ|വിവാഹ|കല്യാണ|മുഹൂർത്ത|താലി/i, "wedding"],
  ],
};
