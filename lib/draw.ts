/* Small helpers for the illustrated designs. They are not in components/illustrated.tsx because that file is "use client":
   the server also loads the templates (sitemap, page titles), and calling a function of a client file there fails the
   build ("ec is not a function"). A template may call these while it loads. Sent invites use them: never change a result. */

export const rnd = (i: number, k: number, seed = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
export const f1 = (n: number) => n.toFixed(1);

/** A cusped arch opening: x is its centre, y its foot. */
export const cusp = (x: number, y: number, w: number, h: number) => {
  const l = x - w / 2, r = x + w / 2, s = y - h * 0.62;
  return "M" + f1(l) + " " + f1(y) + "V" + f1(s) + "Q" + f1(l + w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(l + w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(l + w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(x - w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(x - w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x) + " " + f1(y - h) + "Q" + f1(x + w * 0.06) + " " + f1(s - h * 0.33) + " " + f1(x + w * 0.12) + " " + f1(s - h * 0.26) + "Q" + f1(r - w * 0.2) + " " + f1(s - h * 0.26) + " " + f1(r - w * 0.17) + " " + f1(s - h * 0.14) + "Q" + f1(r - w * 0.02) + " " + f1(s - h * 0.13) + " " + f1(r) + " " + f1(s) + "V" + f1(y) + "Z";
};

/** A name's size, so a long one still fits on its line. */
export const nameSize = (names: string[], max: number, width: number) => Math.min(max, Math.floor(width / (Math.max(4, ...names.map((n) => String(n ?? "").length)) * 0.6)));
