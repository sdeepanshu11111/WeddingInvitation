import type { Metadata } from "next";
import { defaultProject } from "@/lib/project";
import { getTemplate } from "@/lib/templates";
import { demoPhoto } from "@/lib/demo";
import { samplePage } from "@/lib/weddingPage";
import type { Project } from "@/lib/types";
import { Sample } from "@/components/wedding-a/Sample";

/* Our own preview of the wedding page, look "Inside the palace" (components/wedding-a). ?palette=chandni,
   ?bare=1 only names, date and venue, ?long=1 long names and texts with five functions,
   ?plain=1 a dress code without colours, ?held=1 inside a box that scrolls by itself. */
export const metadata: Metadata = { title: "Wedding page preview", robots: { index: false, follow: false } };

const LONG: Partial<NonNullable<Project["page"]>> = {
  welcome: "After eleven years, three cities, two dogs and one very patient set of parents on each side, we are finally getting married. Nothing would make us happier than to have every one of you there, from the first song to the last dance, for all the days of it.",
  functions: [
    { name: "Ganesh Puja & Mata ki Chowki", date: "2027-12-06", time: "09:00", venue: "Shekhawat Residence, Fateh Sagar Road", dress: "Traditional, heads covered for the puja" },
    { name: "Haldi", date: "2027-12-07", time: "10:30", venue: "Garden Courtyard, Lake Palace", dress: "Yellow, and nothing you mind staining at all" },
    { name: "Mehendi, Sangeet & Cocktail Evening", date: "2027-12-07", time: "18:00", venue: "Lakeside Terrace of the Lake Palace, Pichola", dress: "Bright colours, comfortable shoes" },
    { name: "Baraat", date: "2027-12-08", time: "17:00", venue: "Lal Ghat to the Lake Palace" },
    { name: "Reception & Dinner", date: "2027-12-09", time: "19:30", venue: "Durbar Hall, Lake Palace", dress: "Evening Indian or formal" },
  ],
};

export default function Page({ searchParams: q }: { searchParams: { palette?: string; bare?: string; long?: string; plain?: string; held?: string } }) {
  const t = getTemplate("sandhya-mahal");
  const base = defaultProject(t.id);
  const page = q.bare ? { on: true } : { ...samplePage(demoPhoto(t, 0), [demoPhoto(t, 1), demoPhoto(t, 2)]), ...(q.long ? LONG : null), ...(q.plain ? { dress: { text: "Festive Indian wear for the wedding." } } : null) };
  const data = { ...base.data, ...(q.bare ? { brideParents: "", groomParents: "", closingLine: "" } : null), ...(q.long ? { brideName: "Lakshmipriya Venkat", groomName: "Harshvardhan Singh", brideParents: "Daughter of Smt Rajalakshmi & Shri Venkataraman Subramaniam", groomParents: "Son of Mrs Yashodhara & Mr Digvijay Singh Rathore of Jodhpur" } : null) };
  const project: Project = { ...base, data, page, paletteId: t.palettes.some((p) => p.id === q.palette) ? q.palette! : base.paletteId, rsvp: q.bare ? { mode: "off" } : { mode: "form", by: "2027-11-20", contacts: [{ name: "Meera's family", phone: "9000000000" }] } };
  return <Sample project={project} title={data.brideName + " & " + data.groomName} held={!!q.held} />;
}
