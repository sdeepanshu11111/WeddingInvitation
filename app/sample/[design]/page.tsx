import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { coupleTitle } from "@/lib/project";
import { pageMeta } from "@/lib/seo";
import { DESIGNS, TEMPLATES } from "@/lib/templates";
import { baseOf } from "@/lib/variants";
import { canHavePage } from "@/lib/weddingPage";
import { sampleProject } from "./couple";
import { SampleView } from "./SampleView";

/* /sample/<design>: the wedding page under that design, filled in for its made-up couple, so people can scroll the whole thing
   before they type a word. Static: the designs at build time, a language version on its first visit. noindex: the couples are
   invented and the text is nearly the same on each; /wedding-website is the page for search. */
export const revalidate = false;
export const generateStaticParams = () => DESIGNS.filter((t) => canHavePage(t.id)).map((t) => ({ design: t.id }));

const find = (id: string) => TEMPLATES.find((t) => t.id === id && canHavePage(t.id)); // not getTemplate(): it answers any id

export function generateMetadata({ params }: { params: { design: string } }): Metadata {
  const t = find(params.design);
  if (!t) return {};
  return pageMeta("Sample wedding page, " + t.name + " · " + BRAND, "A sample wedding page with a made-up couple: functions, map, dress code, photos and RSVP.", "/sample/" + t.id, { noindex: true, image: "/og/" + baseOf(t.id) + ".jpg" });
}

export default function SamplePage({ params }: { params: { design: string } }) {
  const t = find(params.design);
  if (!t) notFound();
  const project = sampleProject(t);
  return <SampleView project={project} title={coupleTitle(project.data)} />;
}
