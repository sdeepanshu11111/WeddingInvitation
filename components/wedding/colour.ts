/* Colour in OKLCH (lightness as the eye sees it, strength, hue), so "the same green, darker" stays that green. */
export type Lch = [number, number, number]; // lightness 0..1, chroma, hue in degrees
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linear = (hex: string) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));

export function lab(hex: string): [number, number, number] {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function lch(hex: string): Lch {
  const [l, a, b] = lab(hex);
  return [l, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
/** Back to a hex colour; a strength the screen cannot show is lowered until it can. */
export function hex([L, c, h]: Lch): string {
  for (; ; c *= 0.94) {
    const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const v = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c < 0.002 || v.every((x) => x > -0.002 && x < 1.002)) return "#" + v.map((x) => { const q = Math.min(1, Math.max(0, x)); return Math.round(255 * (q <= 0.0031308 ? q * 12.92 : 1.055 * q ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0"); }).join("");
  }
}
export const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const luminance = (h: string) => { const [r, g, b] = linear(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** The colour, moved away from the paper until it reads on it. */
export function readable(c: Lch, paper: string, want: number): string {
  const step = luminance(paper) > 0.3 ? -0.01 : 0.01;
  let [L] = c, out = hex(c);
  while (contrast(out, paper) < want && L > 0.08 && L < 0.98) out = hex([(L += step), c[1], c[2]]);
  return out;
}
/** How different two colours look; the hue counts more than the lightness. */
export const distance = (a: string, b: string) => { const [p, q] = [lab(a), lab(b)]; return Math.hypot((p[0] - q[0]) * 0.55, (p[1] - q[1]) * 1.7, (p[2] - q[2]) * 1.7); };
