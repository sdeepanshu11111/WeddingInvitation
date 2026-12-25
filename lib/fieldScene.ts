/* Which scene of a template shows a form field, so the studio can jump there when the field is tapped and the
   couple watches their own names, date and venue go in as they type. Scene ids and labels are consistent across
   the templates (names/couple, hosts/blessing, date, venue, photo, close...), so the field key decides the topic
   and the topic picks the first scene whose id or label matches. -1 = no clear scene: the preview stays put. */

type SceneLike = { id: string; label: string };

export function sceneForField(key: string, scenes: SceneLike[]): number {
  const k = key.toLowerCase();
  const first = (...patterns: RegExp[]) => {
    for (const re of patterns) {
      const i = scenes.findIndex((s) => re.test(s.id + " " + s.label.toLowerCase()));
      if (i >= 0) return i;
    }
    return -1;
  };
  const last = scenes.length - 1;
  if (k.startsWith("quiz")) return first(/^quiz$/);
  if (k.startsWith("reception")) return first(/reception/);
  if (k.startsWith("walima")) return first(/walima/);
  if (/event/.test(k)) return first(/^event-0/, /event/);
  if (/caption/.test(k)) return first(/spread|photo/);
  // Before names: "venueName" and "weddingDate" are about the place and day, not the couple.
  // ^nikah: the scene id "nikah" (Nikah details), not the photo scene labelled "Nikah Mubarak".
  if (/venue|address|city|dress|map/.test(k)) return first(/venue|details|muhurtham|^nikah\b|ceremony/, /\bdate\b/); // the film trailer has one card for both
  if (/date|time|muhurtham/.test(k)) return first(/\bdate\b|muhurtham|^nikah\b|ceremony|portrait|details/);
  if (/^(year|local)$/.test(k)) return first(k === "local" ? /^names\b/ : /^title\b/);
  if (k === "list") return first(/^names\b/);
  if (/^honest/.test(k)) return first(/^honest\b/);
  if (k === "details") return first(/^venue\b/); // the New Year party writes them under the place
  if (k === "message") return first(/^message\b/);
  if (k === "caption") return first(/photo/);
  if (/^inviteline$/.test(k)) return first(/\bnames?\b|couple/);
  if (/parents/.test(k)) return first(/^families\b/, /\bnames?\b|couple/, /hosts|blessing/);
  // ^title: Sangeet Night writes the names on its title card ("Sangeet Night"), it has no names scene.
  // The film trailer writes them over its clip; Polaroid and Blush Botanical open with them.
  if (/name|groom|bride|joiner/.test(k)) return first(/\bnames?\b|couple/, /^title\b/, /hero clip/, /opening$/);
  if (/host|blessing|famil|compliment/.test(k)) return k.includes("compliment") ? first(/close|fateh/) : first(/hosts|blessing|famil/);
  if (/closing|rsvp|hashtag|endcard|smallprint/.test(k)) {
    const i = first(/close|fateh|\bend\b/);
    return i >= 0 ? i : last;
  }
  if (/photo|image|portrait|hero|gallery|montage|clip|video/.test(k)) return first(/photo|hero|portrait|spread|montage|clip|henna/);
  if (/tagline/.test(k)) return first(/tagline/);
  if (/lineup|programme|program|performer|highlights/.test(k)) return first(/lineup|programme|evening|highlights/);
  if (/header|kicker|title|studio|opening|local|statement|hook|bismillah|translation/.test(k)) return 0;
  return -1;
}

/** How far into its scene the invitation stands still while something is asked: the words are all in (as on the posters). */
export const STILL = 0.72;
/** The moment that shows a field with its words in place, or null when no scene is clearly its own. */
export function momentOf(key: string, main: { scenes: (SceneLike & { duration: number })[]; slots: { start: number }[] }): number | null {
  const i = sceneForField(key, main.scenes);
  return i < 0 ? null : main.slots[i].start + main.scenes[i].duration * STILL;
}
