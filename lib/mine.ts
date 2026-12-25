/* Which fields the couple filled in themselves: Project.mine, the field keys only, never what they hold. It used to be guessed
   by comparing with the design's sample, so a real "Ananya", or an address that happened to be the sample's, was taken for an
   example and emptied. A function in a list carries its own marks (EventItem.mine: "date", "time", "venue"), so they stay
   right when it is renamed, moved or added again. "?key" = a draft from before this list holds an OLDER sample there: theirs or
   not, nobody can tell. It is shown as chosen and never replaced while it is still ahead, but guests get no button for it.
   Dependency-free: the guest page's server code reads it through inviteDetails.ts. */

export type Marks = string[] | undefined;

export const isMine = (marks: Marks, key: string) => !!marks?.includes(key);
export const isUnsure = (marks: Marks, key: string) => !!marks?.includes("?" + key);
export const isEmpty = (v: unknown) => v == null || v === "" || (Array.isArray(v) && !v.length);

/** The marks after `key` was set to `value`: a box cleared to empty gives its key back. */
export function mark(marks: Marks, key: string, value: unknown): string[] {
  const rest = (marks ?? []).filter((k) => k !== key && k !== "?" + key);
  return isEmpty(value) ? rest : [...rest, key];
}

/** One function of a list with something in it changed by the couple. */
export function changeEvent<T extends { mine?: string[] }>(e: T, change: Partial<T>): T {
  let mine: Marks = e.mine;
  for (const k of ["date", "time", "venue"]) if (k in change) mine = mark(mine, k, (change as Record<string, unknown>)[k]);
  return { ...e, ...change, ...(mine ? { mine } : null) };
}
