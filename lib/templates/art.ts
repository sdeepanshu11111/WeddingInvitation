import type { TemplateDef } from "../types";

/**
 * The illustrated designs are big drawings (60 to 100 KB of code each). Every page that lists designs loads the whole
 * registry (./index.ts), so their drawing lives in ./art/<id>.tsx and is downloaded only when the design is shown.
 * lib/templates/<id>.tsx keeps what lists and forms need: names, colours, fields, sample text.
 *
 * In the browser wait with useArt() / <Drawn> (components/Drawn.tsx) before calling buildTimeline(): `build` throws when
 * the drawing is not there yet. The guest page suspends instead, so its cover is still in the server's HTML.
 */
export type Art = Pick<TemplateDef, "build" | "backdrop">;

export function drawnLater(meta: Omit<TemplateDef, "build" | "backdrop" | "art">, get: () => Promise<Art>): TemplateDef {
  let art: Art | null = null;
  let pending: Promise<void> | null = null;
  const here = () => {
    if (!art) throw new Error("The drawing of " + meta.id + " is not loaded: wait with useArt() or <Drawn>");
    return art;
  };
  // A dropped connection is common on phones: try three times before giving up, and start afresh when asked again.
  const fetchArt = async () => {
    for (let n = 0; ; n++) {
      try {
        art = await get();
        return;
      } catch (e) {
        if (n === 2) throw e;
        await new Promise((r) => setTimeout(r, 600 * (n + 1)));
      }
    }
  };
  return {
    ...meta,
    art: {
      ready: () => !!art,
      load: () => (pending ??= fetchArt().catch((e) => { pending = null; throw e; })),
    },
    build: (...a) => here().build(...a),
    backdrop: (c) => here().backdrop?.(c) ?? null,
  };
}

export const artReady = (t: TemplateDef) => !t.art || t.art.ready();
export const loadArt = (t: TemplateDef): Promise<void> => (artReady(t) ? Promise.resolve() : t.art!.load());
