/* The made-up couple of a sample page (/sample/<design>). samplePage() (lib/weddingPage.ts) is written for Sandhya Mahal's
   wedding at a lake palace in Udaipur; every other design has a couple, a day and a town of its own (its sample text), so the
   functions around it, what to wear and what to know are worked out from that. Ours alone: never part of a real invite. */
import { demoPhoto } from "@/lib/demo";
import { inviteDetails, mainFunction, type InviteEvent } from "@/lib/inviteDetails";
import { LEGAL } from "@/lib/legal";
import { defaultProject } from "@/lib/project";
import type { Project, TemplateDef } from "@/lib/types";
import { baseOf } from "@/lib/variants";
import { samplePage, type PageFunction, type PageOptions } from "@/lib/weddingPage";

const plus = (date: string, days: number) => new Date(Date.parse(date + "T00:00:00Z") + days * 864e5).toISOString().slice(0, 10);

/** "12, North Usman Road, T. Nagar, Chennai" → "Chennai"; the state or country after the town is left off. */
function townOf(e: InviteEvent): string {
  const parts = (e.address ?? e.venue ?? "").split(",").map((x) => x.replace(/[-–]?\s*\d{3}\s?\d{3}\s*$/, "").trim()).filter(Boolean);
  return parts.filter((x) => !/^(rajasthan|india|italy|mexico|goa, india)$/i.test(x)).pop() ?? "";
}

/** The other functions of this wedding, in the couple's own tradition. */
function around(t: TemplateDef, main: InviteEvent, own: InviteEvent[]): PageFunction[] {
  const town = townOf(main);
  const at = (place: string) => (town && !place.includes(town) ? place + ", " + town : place);
  const home = at("The family home"), lawns = at("Lotus Lawns"), hall = main.venue && !/temple/i.test(main.venue) ? at(main.venue) : lawns;
  const f = (name: string, days: number, time: string, venue: string, dress: string): PageFunction => ({ name, date: plus(main.date, days), time, venue, dress });
  const mehendi = (days: number) => f("Mehendi", days, "17:00", home, "Bright colours, sleeves you can roll up");
  const sangeet = (days: number, venue: string) => f("Mehendi & Sangeet", days, "18:30", venue, "Bright colours, comfortable shoes");
  const wedding = (days: number) => f("Wedding", days, "19:00", lawns, "Festive Indian");
  const c = t.communities;
  switch (mainFunction(t.id, {})) {
    case "Haldi":
      return [sangeet(0, home), wedding(1)];
    case "Mehendi":
      return [f("Sangeet", 1, "19:30", lawns, "Something you can dance in"), wedding(2)];
    case "Sangeet":
      return [wedding(1)];
    case "Reception":
      return [f("Wedding", -1, "18:00", lawns, "Festive Indian")];
    case "Engagement":
      return [f("Family lunch", 1, "13:00", home, "Easy and comfortable")];
    case "Nikah":
      return [mehendi(-1)];
    case "Anand Karaj":
      return [sangeet(-1, home)];
    case "Holy Matrimony":
      return [f("Welcome dinner", -1, "19:30", home, "Smart and easy")];
    case "New Year's Eve party":
      return [];
  }
  if (/bou-bari|shubho-bibaho/.test(t.id)) return [f("Gaye Holud", 0, "10:00", home, "Yellow")];
  if (t.id === "floral-rangoli") return [sangeet(0, home), wedding(1)]; // its sample is a haldi
  const party = own.length > 1; // the invitation has its reception already
  if (c[0] === "south-indian") return [mehendi(-2), ...(party ? [] : [f("Reception", 0, "18:30", hall, "Silks or evening wear")])];
  if (!c.includes("hindu") && !c.includes("sikh")) return [f("Welcome dinner", -1, "19:30", hall, "Smart and easy"), f("Farewell brunch", 1, "11:00", hall, "As you like")];
  return [
    f("Haldi", -1, "10:30", home, "Yellow, and nothing you mind staining"),
    sangeet(-1, hall),
    ...(party ? [] : [f("Reception", 1, "19:30", hall, "Evening Indian or formal")]),
  ];
}

function pageFor(t: TemplateDef, project: Project): PageOptions {
  const photos = [0, 1, 2].map((n) => demoPhoto(t, n)).filter((p, i, all) => all.findIndex((x) => x.src === p.src) === i);
  const lake = samplePage(photos[0], photos.slice(1));
  if (baseOf(t.id) === "sandhya-mahal") return lake;
  const own = inviteDetails(t.id, project.data).events;
  const main = own.find((e) => e.date === project.data.weddingDate) ?? own[0];
  if (!main) return { on: true, photos };
  const town = townOf(main);
  if (baseOf(t.id) === "new-year-party")
    return {
      on: true,
      welcome: "Come as you are, bring your loudest laugh, and stay till the sun comes up.",
      dress: { text: "Something that shines, and a warm layer for the roof.", colours: ["#1B1B2F", "#C9A227", "#E8E4DA"] },
      notes: [{ title: "Getting home", text: "Cabs are hard to find after midnight. Tell us if you need a lift, or a sofa." }],
    };
  const temple = /Anand Karaj/.test(main.name) ? " Please keep your head covered in the gurdwara." : "";
  return {
    on: true,
    welcome: "Two families, one celebration, and a place in it for you. We would be so happy to have you with us.",
    // A design with a list of functions shows them all by itself.
    functions: Array.isArray(project.data.events) ? [] : around({ ...t, id: baseOf(t.id) }, main, own),
    dress: { text: "Festive and comfortable: there will be dancing." + temple, colours: lake.dress?.colours },
    story: "We met at a friend's wedding, both looking for the same cup of chai. He gave me his. Four years, two cities and a great many cups later, here we are, and we want you there.",
    photos,
    notes: [
      { title: "Where to stay", text: "Rooms are held for our guests near the venue. Mention our names when you book." },
      { title: town ? "Reaching " + town : "Coming from far", text: "Tell us your train or flight and somebody from the family will be there to meet you." },
      { title: "Parking", text: "There is parking at the venue, and somebody at the gate to help." },
    ],
  };
}

export function sampleProject(t: TemplateDef): Project {
  const base = defaultProject(t.id), page = pageFor(t, base);
  const date = inviteDetails(t.id, base.data).events[0]?.date;
  const bride = String(base.data.brideName ?? base.data.nameB ?? "").split(" ")[0];
  return {
    ...base,
    page,
    // Our own support number: it is never shown (the reply form's button stands in for it), and whatever slips through
    // reaches us and not a stranger. SampleView keeps every WhatsApp and phone link from opening anyway.
    rsvp: LEGAL.phone && date ? { mode: "form", by: plus(date, -18), contacts: [{ name: bride ? bride + "'s family" : "", phone: LEGAL.phone }] } : { mode: "off" },
  };
}
