/* The made-up couple of a sample page (/sample/<design>). samplePage() (lib/weddingPage.ts) is written for Sandhya Mahal's
   wedding at a lake palace in Udaipur; every other design has a couple, a day and a town of its own (its sample text), so the
   functions around it, what to wear and what to know are worked out from that. Ours alone: never part of a real invite. */
import { samplePhotos, traditionOf, type Tradition } from "@/lib/demo";
import { inviteDetails, mainFunction, type InviteEvent } from "@/lib/inviteDetails";
import { LEGAL } from "@/lib/legal";
import { defaultProject } from "@/lib/project";
import type { Project, TemplateDef } from "@/lib/types";
import { baseOf, languageOf } from "@/lib/variants";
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

/* Designs for everyone whose made-up couple is Sophia & Daniel, Isabella & Mateo or Maya & Leo: a suit and a gown. */
const SUIT_AND_GOWN = /^(blush-botanical|cinematic-reel|aurora-modern)$/;

type Words = { dress: string; colours: string[]; story: string };
const CHAI = "We met at a friend's wedding, both looking for the same cup of chai. He gave me his. Four years, two cities and a great many cups later, here we are, and we want you there.";
const JEWELS = ["#8E1F2E", "#D9772B", "#F2C35B", "#1F5C4A", "#4B2450"];
/** What to wear and the couple's story, each in its own tradition: nobody dances on the Nikah's page. */
const WORDS: Record<Tradition, Words> = {
  hindu: { dress: "Festive Indian wear, and shoes you can dance in.", colours: JEWELS, story: CHAI },
  haldi: { dress: "Yellow for the Haldi, in something you don't mind staining. Festive Indian wear for the rest.", colours: ["#F2C35B", "#D9772B", "#C8506A", "#5E7F35", "#8E1F2E"], story: CHAI },
  south: {
    dress: "Silks and veshtis are welcome.",
    colours: ["#8E1F2E", "#D9A02E", "#1F5C4A", "#B8456B", "#3F2A63"],
    story: "Our families have known each other for years. We only really met on an overnight train, with one tiffin box between us and no phone signal. By morning the food was gone and we were still talking.",
  },
  sikh: {
    dress: "Bright and festive. Phulkari is very welcome.",
    colours: ["#C2255C", "#E08A1E", "#F2C35B", "#1F5C6B", "#5A1E3A"],
    story: "We met at a cousin's wedding, both waiting for one more jalebi before they ran out. He let me have the last one. Three years later, both our families are as happy as we are.",
  },
  muslim: {
    dress: "Festive and modest. Please bring a dupatta or scarf for the Nikah.",
    colours: ["#14654F", "#C9A24A", "#7C2F48", "#2F4A6B", "#D8AE98"],
    story: "Our mothers met first, and decided that we should talk. It took us one very long phone call to agree with them. We would be so happy to have your duas with us on the day.",
  },
  christian: {
    dress: "Suits, dresses or sarees, whatever you feel good in.",
    colours: ["#2C3A52", "#7C9A84", "#D9A7A0", "#C9B27C", "#6B5876"],
    story: "We met in the church choir. She sang, and he mostly turned the pages. Five Christmases later he asked her, and he had learnt all the words.",
  },
  everyone: {
    dress: "Smart and easy, in whatever you feel good in.",
    colours: ["#2C3A52", "#7C9A84", "#D9A7A0", "#C9B27C", "#6B5876"],
    story: "We met at a friend's dinner, the last two people still at the table. We have been the last to leave ever since, and this time we hope you will stay late with us.",
  },
};
/** The silks of each region, by the names used there. */
function regionalDress(t: TemplateDef): string | undefined {
  const id = baseOf(t.id), l = languageOf(t.id);
  if (l === "malayalam" || /^(kerala-vivaham|kayal-kalyanam)$/.test(id)) return "Kasavu sarees and mundus are welcome.";
  if (l === "telugu" || id === "telugu-pelli") return "Pattu sarees and panchas are welcome.";
  if (l === "kannada" || id === "kannada-maduve") return "Silk sarees and panches are welcome.";
  if (/^(bou-bari|shubho-bibaho)$/.test(id)) return "Sarees, dhutis and panjabis are welcome.";
  if (/^(paithani-wada|shubh-mangal)$/.test(id)) return "Paithanis, nauvaris and phetas are welcome.";
}

function pageFor(t: TemplateDef, project: Project): PageOptions {
  // One tradition to a page, its pictures and its words together (lib/demo.ts).
  const kind: Tradition = SUIT_AND_GOWN.test(baseOf(t.id)) ? "christian" : traditionOf(t);
  const photos = samplePhotos(kind);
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
  const mixed = traditionOf(t) === "everyone" && t.communities[0] === "hindu"; // a Mehendi or a Sangeet: unmarked pictures, Indian clothes
  const words = WORDS[mixed ? "hindu" : traditionOf(t)];
  const custom = /Anand Karaj/.test(main.name)
    ? { title: "At the gurdwara", text: "Please cover your head and leave your shoes outside the gurdwara." }
    : main.name === "Nikah"
      ? { title: "Prayers", text: "There is a quiet room for namaz beside the hall." }
      : main.name === "Muhurtham"
        ? { title: "Lunch", text: "Lunch is served on banana leaves after the muhurtham. Please stay for it." }
        : undefined;
  return {
    on: true,
    welcome: "Two families, one celebration, and a place in it for you. We would be so happy to have you with us.",
    // A design with a list of functions shows them all by itself.
    functions: Array.isArray(project.data.events) ? [] : around({ ...t, id: baseOf(t.id) }, main, own),
    dress: { text: regionalDress(t) ?? words.dress, colours: words.colours },
    story: words.story,
    photos,
    notes: [
      ...(custom ? [custom] : []),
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
