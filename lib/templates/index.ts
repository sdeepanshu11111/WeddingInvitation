import type { TemplateDef } from "../types";
import { royalMandala } from "./royal-mandala";
import { sandhyaMahal } from "./sandhya-mahal";
import { shaadiUtsav } from "./shaadi-utsav";
import { southKalyanam } from "./south-kalyanam";
import { tamilThirumanam } from "./tamil-thirumanam";
import { teluguPelli } from "./telugu-pelli";
import { keralaVivaham } from "./kerala-vivaham";
import { kannadaMaduve } from "./kannada-maduve";
import { hindiShubhVivah } from "./hindi-shubh-vivah";
import { punjabiViah } from "./punjabi-viah";
import { nikahMubarak } from "./nikah-mubarak";
import { noorENikah } from "./noor-e-nikah";
import { anandKaraj } from "./anand-karaj";
import { sagaiRings } from "./sagai-rings";
import { haldiMarigold } from "./haldi-marigold";
import { mehendiPaisley } from "./mehendi-paisley";
import { sangeetNight } from "./sangeet-night";
import { receptionGala } from "./reception-gala";
import { blushBotanical } from "./blush-botanical";
import { cinematicReel } from "./cinematic-reel";
import { polaroidMemories } from "./polaroid-memories";
import { holyMatrimony } from "./holy-matrimony";
import { shubhMangal } from "./shubh-mangal";
import { shubhoBibaho } from "./shubho-bibaho";
import { auroraModern } from "./aurora-modern";
import { rajwadaPalace } from "./rajwada-palace";
import { floralRangoli } from "./floral-rangoli";
import { lavenderGarden } from "./lavender-garden";
import { kalyanaGopuram } from "./kalyana-gopuram";
import { anandUtsav } from "./anand-utsav";
import { bouBari } from "./bou-bari";
import { chapelBells } from "./chapel-bells";
import { kayalKalyanam } from "./kayal-kalyanam";
import { paithaniWada } from "./paithani-wada";
import { sagaiChandni } from "./sagai-chandni";
import { sheeshMahal } from "./sheesh-mahal";
import { shaadiYatra } from "./shaadi-yatra";
import { haldiAangan } from "./haldi-aangan";
import { mehendiBagh } from "./mehendi-bagh";
import { sangeetManch } from "./sangeet-manch";
import { newYearParty, newYearResolutions, newYearWishes } from "./new-year";
import { LANGUAGE_VERSIONS } from "./languages";

/**
 * Add a template: write one file exporting a TemplateDef, list it here.
 * Order = order in the picker (traditional weddings first, then functions in
 * the order they happen, then modern / global styles).
 * DESIGNS: the designs themselves, for every list and count ("23 designs").
 */
export const DESIGNS: TemplateDef[] = [
  sandhyaMahal,
  kalyanaGopuram,
  noorENikah,
  shaadiYatra,
  anandUtsav,
  chapelBells,
  bouBari,
  paithaniWada,
  kayalKalyanam,
  sagaiChandni,
  royalMandala,
  rajwadaPalace,
  hindiShubhVivah,
  tamilThirumanam,
  teluguPelli,
  kannadaMaduve,
  punjabiViah,
  haldiAangan,
  mehendiBagh,
  sangeetManch,
  sheeshMahal,
  floralRangoli,
  blushBotanical,
  lavenderGarden,
  cinematicReel,
  polaroidMemories,
  auroraModern,
  newYearWishes,
  newYearParty,
  newYearResolutions,
  // Replaced by an illustrated design (REPLACED, below), so last.
  shaadiUtsav,
  southKalyanam,
  nikahMubarak,
  haldiMarigold,
  mehendiPaisley,
  sangeetNight,
  keralaVivaham,
  shubhMangal,
  shubhoBibaho,
  anandKaraj,
  holyMatrimony,
  sagaiRings,
  receptionGala,
];

/** Older designs with an illustrated successor. They stay in the gallery, at its end, and sent invites and language
    versions still use them; the home hero and /watch leave them out. */
export const REPLACED = new Set(["shaadi-utsav", "south-kalyanam", "nikah-mubarak", "haldi-marigold", "mehendi-paisley", "sangeet-night", "kerala-vivaham", "shubh-mangal", "shubho-bibaho", "anand-karaj", "holy-matrimony", "sagai-rings", "reception-gala"]);

/** Every template that can be opened: the designs, then their language versions (languages.tsx), which are listed
    only on their state's page (lib/regions.ts) and in the studio's language switch. Look ids up here; list DESIGNS. */
export const TEMPLATES: TemplateDef[] = [...DESIGNS, ...LANGUAGE_VERSIONS];

export const getTemplate = (id: string): TemplateDef => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
