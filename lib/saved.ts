/* Designs a visitor hearted, on this device only (localStorage `fp.saved`): template ids, newest first. Browser only. */

const KEY = "fp.saved";
const MAX = 30;

export function savedDesigns(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Adds or removes one design and returns the new list. */
export function toggleSaved(id: string, on?: boolean): string[] {
  const list = savedDesigns();
  const has = list.includes(id);
  const want = on ?? !has;
  const next = want ? (has ? list : [id, ...list].slice(0, MAX)) : list.filter((x) => x !== id);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  return next;
}

/** A link to a few designs: "which one do you like?". Template ids only: names never go into an address. */
export const shortlistPath = (ids: string[]) => "/watch?pick=" + ids.join(",");
