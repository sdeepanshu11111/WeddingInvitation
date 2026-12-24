import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";
import { Feed } from "./Feed";

// noindex: the same designs as /templates, which is the page search engines should show.
export const metadata: Metadata = pageMeta("Swipe through the designs · " + BRAND, "Watch every invitation design play full screen, with your own names in it. Save the ones you like.", "/watch", { noindex: true });

export default function Watch() {
  return <Feed />;
}
