import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";

/* The studio is a client page, so its title and description live here. */
export const metadata: Metadata = pageMeta(
  "Make a wedding invitation online, free · " + BRAND,
  "Choose a design, type your names, date and venue, add photos and music, and get one link to send on WhatsApp. No app, no sign-up.",
  "/create",
);

export default function CreateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
