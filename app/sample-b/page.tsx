import type { Metadata } from "next";
import { Sample } from "@/components/wedding-b/Sample";
import { demoPhoto } from "@/lib/demo";
import { getTemplate } from "@/lib/templates";
import type { Project } from "@/lib/types";
import { samplePage, type PageOptions } from "@/lib/weddingPage";

/* Our own preview of the wedding page, look "the court album". ?palette=chandni, ?bare=1 (names, date and venue only),
   ?long=1 (long names and texts, five functions). Never in search. */
export const metadata: Metadata = { title: "Wedding page sample", robots: { index: false, follow: false } };

export default function SampleB({ searchParams: q }: { searchParams: Record<string, string | undefined> }) {
  const t = getTemplate("sandhya-mahal");
  const full = samplePage(demoPhoto(t, 0), [demoPhoto(t, 1), demoPhoto(t, 2)]);
  const long: PageOptions = {
    ...full,
    welcome: "With the blessings of our grandparents and the love of two very large and very noisy families, we invite you to spend three days with us, to eat too much, to sing badly and to dance until the lamps on the lake go out. Nothing would make us happier than seeing you there.",
    functions: [...full.functions!, { name: "Cocktail & Sufi Night under the Stars", date: "2027-12-08", time: "21:30", venue: "Old Boathouse and Upper Garden Terrace, City Palace Road, Udaipur", dress: "Anything that sparkles, with a shawl for the cold lake wind" }],
    story: full.story + "\n\n" + full.story + "\n\n" + full.story,
    photos: [...full.photos!, ...full.photos!],
    notes: [...full.notes!, { title: "Children are very welcome", text: "There is a supervised play room beside the Durbar Hall during every evening function, with dinner served there at seven." }],
  };
  const project: Project = {
    templateId: t.id,
    paletteId: t.palettes.some((p) => p.id === q.palette) ? q.palette! : t.palettes[0].id,
    orientation: "vertical",
    data: { ...t.defaults, ...(q.long ? { brideName: "Venkatalakshmi", groomName: "Harshvardhan Singh", brideParents: "Daughter of Mrs Rajyalakshmi & Mr Venkataramana Subramaniam", groomParents: "Son of Mrs Bhuvaneshwari & Mr Digvijay Singh Rathore" } : null), ...(q.bare ? { brideParents: "", groomParents: "" } : null) },
    music: null,
    speed: 1,
    // The form never shows the number; this one only makes the sample's RSVP appear.
    ...(q.bare ? null : { rsvp: { mode: "form" as const, by: "2027-11-15", contacts: [{ name: "", phone: "9000000000" }] } }),
    page: q.bare ? { on: true } : q.long ? long : full,
  };
  const page = <Sample project={project} title={project.data.brideName + " & " + project.data.groomName} />;
  // ?box=1: inside a fixed scrolling box, as on the guest page.
  return q.box ? <div id="box" style={{ position: "fixed", inset: 0, overflowY: "auto" }}>{page}</div> : page;
}
