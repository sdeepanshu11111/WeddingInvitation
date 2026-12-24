/* Words for invites that are not for a wedding. The site was built for weddings, so "You're invited", "Your wedding
   link" and "Send blessings" are written all over the guest page and the studio; a design listed here says its own
   instead. Dependency-free (the server's link previews read it too). Null = a wedding function, the usual words. */
import { baseOf } from "./variants";

export type Occasion = {
  cover: string; // the small line over the title on the cover and the preview card
  about: string; // the link preview's description
  invite: (title: string) => string; // the ready WhatsApp message
  link: string; // the studio's button
  ready: string; // the couple's note when the link is made
  open: string; // the cover's button
  bless: [string, string, string]; // the button at the end: before, after, "12 … so far"
  names: [string, string | null]; // the name boxes on the design's page (null = one box)
};

const base = { link: "Get my link", ready: "Your link is ready!", names: ["Your name or family", null] as [string, null] };
const BY_TEMPLATE: Record<string, Occasion> = {
  "new-year-wishes": { ...base, cover: "HAPPY NEW YEAR", about: "A New Year wish for you. Tap to open it.", invite: (t) => "Happy New Year from " + t + "! 🎆 Open this:", open: "Open your wish", bless: ["🎆 Send wishes back", "🎆 Wishes sent", "wishes so far"] },
  "new-year-party": { ...base, cover: "YOU'RE INVITED", about: "You're invited to a New Year's Eve party. Tap to open.", invite: (t) => t + " - you're invited to our New Year's Eve party! 🎉", open: "Open invitation", bless: ["🎉 Send cheers", "🎉 Cheers sent", "cheers so far"], names: ["Hosted by", null] },
  "new-year-resolutions": { ...base, cover: "NEW YEAR, NEW LIST", about: "New Year resolutions, and what will really happen. Tap to open.", invite: (t) => t + "'s New Year resolutions 😄 Open this:", open: "Read the list", bless: ["👏 Good luck!", "👏 Luck sent", "good lucks so far"], names: ["Your name", null] },
};
export const occasionOf = (templateId: string): Occasion | null => BY_TEMPLATE[baseOf(templateId)] ?? null;

/** The New Year season on the site: the home page's section, the hero's chip first in line, the price tag. It ends by
    itself, so nothing about the New Year is left up in the middle of January. */
const SEASON: [number, number] = [Date.parse("2026-12-24T00:00:00+05:30"), Date.parse("2027-01-08T00:00:00+05:30")];
export const newYearSeason = (now = Date.now()) => now >= SEASON[0] && now < SEASON[1];
