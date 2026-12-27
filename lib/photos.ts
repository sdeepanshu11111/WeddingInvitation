/* Photos ready before their scene. Every scene mounts its photo afresh, and an <img> made at that moment has nothing to show
   for a frame or, on a phone, a second: the arch stood empty and dark, then the couple popped in (seen 2026-12-27). An image
   that is already decoded AND still referenced is drawn at once, so they are kept here, not only fetched. */

const KEEP = 24; // the last few designs' worth
const kept = new Map<string, { im: HTMLImageElement; ready: Promise<unknown> }>();

/** Loads, decodes and keeps every photo of an invitation's fields; resolves when all can be drawn (a broken one counts). */
export function holdPhotos(data: Record<string, unknown>): Promise<unknown> {
  const urls = new Set<string>();
  const walk = (v: any) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object" && v.kind === "image" && v.src) urls.add(v.src);
  };
  Object.values(data).forEach(walk);
  const all = [...urls].map((u) => {
    let k = kept.get(u);
    if (k) kept.delete(u); // to the end: the one used last goes last
    else {
      const im = new Image();
      im.src = u;
      k = { im, ready: im.decode().catch(() => void kept.delete(u)) }; // asked for again next time
    }
    kept.set(u, k);
    return k.ready;
  });
  for (const u of kept.keys()) {
    if (kept.size <= Math.max(KEEP, urls.size)) break;
    kept.delete(u);
  }
  return Promise.all(all);
}
