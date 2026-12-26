import type { Metadata } from "next";
import { sampleProject } from "@/app/sample/[design]/couple";
import { Sample } from "@/components/wedding/Sample";
import { coupleTitle } from "@/lib/project";
import { getTemplate } from "@/lib/templates";
import type { Project } from "@/lib/types";
import type { PageOptions } from "@/lib/weddingPage";

/* Our own test bench for the wedding page, with a made-up couple; what visitors see is /sample/<design>. Never in search.
   ?template=<any design> &palette=<its palette> &bare=1 (names, date and venue only) &long=1 (long names and texts, more
   functions) &one=1 (a single name) &native=1 (names in Devanagari) &wa=1 (replies go straight to WhatsApp, with a call button)
   &box=1 (inside a scrolling box, as on the guest page). */
export const metadata: Metadata = { title: "Wedding page sample", robots: { index: false, follow: false } };

export default function SamplePage({ searchParams: q }: { searchParams: Record<string, string | undefined> }) {
  const t = getTemplate(q.template ?? "sandhya-mahal"), full = sampleProject(t), page = full.page ?? { on: true };
  const long: PageOptions = {
    ...page,
    welcome: "With the blessings of our grandparents and the love of two very large and very noisy families, we invite you to spend three days with us, to eat too much, to sing badly and to dance until the lamps on the lake go out. Nothing would make us happier than seeing you there.",
    functions: [...(page.functions ?? []), { name: "Cocktail & Sufi Night under the Stars", date: String(full.data.weddingDate ?? "2027-12-08"), time: "21:30", venue: "Old Boathouse and Upper Garden Terrace, City Palace Road, Udaipur", dress: "Anything that sparkles, with a shawl for the cold lake wind" }, { name: "Griha Pravesh", date: String(full.data.weddingDate ?? "2027-12-08"), time: "08:00", venue: "The family home" }],
    story: [page.story, page.story, page.story].filter(Boolean).join("\n\n"),
    photos: [...(page.photos ?? []), ...(page.photos ?? [])],
    notes: [...(page.notes ?? []), { title: "Children are very welcome", text: "There is a supervised play room beside the hall during every evening function, with dinner served there at seven." }],
  };
  const both = (bride: string, groom: string) => ({ ...("brideName" in full.data ? { brideName: bride } : { nameB: bride }), ...("groomName" in full.data ? { groomName: groom } : { nameA: groom }) });
  const project: Project = {
    ...full,
    paletteId: t.palettes.some((p) => p.id === q.palette) ? q.palette! : full.paletteId,
    data: {
      ...full.data,
      ...(q.long ? { ...both("Venkatalakshmi", "Harshvardhan Singh"), brideParents: "Daughter of Mrs Rajyalakshmi & Mr Venkataramana Subramaniam", groomParents: "Son of Mrs Bhuvaneshwari & Mr Digvijay Singh Rathore" } : null),
      ...(q.native ? both("अदिति", "सिद्धार्थ") : null),
      ...(q.one ? both("Aaradhya", "") : null),
      ...(q.bare ? { brideParents: "", groomParents: "", photo: null, photos: [] } : null),
    },
    rsvp: q.bare ? { mode: "off" } : q.wa ? { ...full.rsvp, mode: "whatsapp", call: true } : full.rsvp,
    page: q.bare ? { on: true } : q.long ? long : page,
  };
  const view = <Sample project={project} title={coupleTitle(project.data)} />;
  return q.box ? <div id="box" style={{ position: "fixed", inset: 0, overflowY: "auto" }}>{view}</div> : view;
}
