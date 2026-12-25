import type { GuideBlock } from "./guides";
import { KANNADA_MALAYALAM } from "./versionText/kannada-malayalam";
import { MARATHI_BENGALI } from "./versionText/marathi-bengali";
import { NORTH } from "./versionText/north";
import { TAMIL_TELUGU } from "./versionText/tamil-telugu";

/* The reading text of each language version's page (/templates/haldi-marigold-bengali = the Gaye Holud invitation):
   how the ritual's name is written and what it means, what to write on its invite, what this design says. Added
   2026-12-24: Search Console showed the 40 pages at about position 8 with one click in three months, for searches like
   "aratakshate in english" and "gaye holud bengali writing", while 80% of their text was the same.

   Rules as in lib/guides.ts and lib/stateText.ts: customs as "many families", nothing invented, no prices, no phone
   numbers, never "video". Native script only as it stands in lib/templates/languages.tsx (or the state's text), so a
   correction there must be repeated here. NOT reviewed by native speakers. Read on the server only (the design page's
   page.tsx, sitemap, llms.txt): don't import it from a client component, it would add ~100 KB to the page. */

export type VersionText = {
  /** Meta description, 120-155 characters. */
  description: string;
  h: string;
  intro: string[];
  sections: { h: string; blocks: GuideBlock[] }[];
  faqs: { q: string; a: string }[];
};

export const VERSION_TEXT: Record<string, VersionText> = { ...NORTH, ...MARATHI_BENGALI, ...TAMIL_TELUGU, ...KANNADA_MALAYALAM };

/** Page titles: the ritual, how it is written, the function and the language, in the words people search. A ritual that
    is not the same thing as the function (Nalangu, Jaago, Bou Bhat, Ashirbad) is not called one. The brand follows. */
export const VERSION_TITLE: Record<string, string> = {
  "haldi-marigold-hindi": "Haldi (हल्दी) invitation card in Hindi",
  "mehendi-paisley-hindi": "Mehendi (मेहंदी) invitation card in Hindi",
  "sangeet-night-hindi": "Sangeet Sandhya (संगीत संध्या) invitation in Hindi",
  "reception-gala-hindi": "Pritibhoj (प्रीतिभोज) invitation card in Hindi",
  "sagai-rings-hindi": "Sagai (सगाई) invitation card in Hindi",
  "haldi-marigold-punjabi": "Maiyan (ਮਾਈਆਂ) invitation card in Punjabi",
  "mehendi-paisley-punjabi": "Mehndi (ਮਹਿੰਦੀ) invitation card in Punjabi",
  "sangeet-night-punjabi": "Jaago (ਜਾਗੋ) night invitation card in Punjabi",
  "reception-gala-punjabi": "Reception (ਰਿਸੈਪਸ਼ਨ) invitation card in Punjabi",
  "sagai-rings-punjabi": "Mangni (ਮੰਗਣੀ): engagement invitation in Punjabi",
  "haldi-marigold-marathi": "Halad (हळद) invitation card in Marathi",
  "mehendi-paisley-marathi": "Mehendi (मेहंदी) invitation card in Marathi",
  "sangeet-night-marathi": "Sangeet Sandhya (संगीत संध्या) invitation in Marathi",
  "reception-gala-marathi": "Swagat Samarambh (स्वागत समारंभ): Marathi reception invitation",
  "sagai-rings-marathi": "Sakharpuda (साखरपुडा) invitation card in Marathi",
  "haldi-marigold-bengali": "Gaye Holud (গায়ে হলুদ) invitation card in Bengali",
  "mehendi-paisley-bengali": "Mehendi (মেহেন্দি) invitation card in Bengali",
  "sangeet-night-bengali": "Sangeet (সঙ্গীত) invitation card in Bengali",
  "reception-gala-bengali": "Bou Bhat (বৌভাত) invitation card in Bengali",
  "sagai-rings-bengali": "Ashirbad (আশীর্বাদ) invitation card in Bengali",
  "haldi-marigold-tamil": "Nalangu (நலங்கு) invitation card in Tamil",
  "mehendi-paisley-tamil": "Mehendi (மெஹந்தி) invitation card in Tamil",
  "sangeet-night-tamil": "Sangeet (சங்கீத்) invitation card in Tamil",
  "reception-gala-tamil": "Varaverppu (வரவேற்பு): reception invitation in Tamil",
  "sagai-rings-tamil": "Nichayathartham (நிச்சயதார்த்தம்) invitation in Tamil",
  "haldi-marigold-telugu": "Pasupu (పసుపు): haldi invitation card in Telugu",
  "mehendi-paisley-telugu": "Gorintaku (గోరింటాకు): mehendi invitation in Telugu",
  "sangeet-night-telugu": "Sangeet (సంగీత్) invitation card in Telugu",
  "reception-gala-telugu": "Vindu (విందు): reception invitation in Telugu",
  "sagai-rings-telugu": "Nischitartham (నిశ్చితార్థం) invitation in Telugu",
  "haldi-marigold-kannada": "Arishina Shastra (ಅರಿಶಿನ ಶಾಸ್ತ್ರ): Kannada haldi invitation",
  "mehendi-paisley-kannada": "Madarangi (ಮದರಂಗಿ): mehendi invitation in Kannada",
  "sangeet-night-kannada": "Sangeet (ಸಂಗೀತ್) invitation card in Kannada",
  "reception-gala-kannada": "Aratakshate (ಆರತಕ್ಷತೆ): Kannada reception invitation",
  "sagai-rings-kannada": "Nishchitartha (ನಿಶ್ಚಿತಾರ್ಥ): Kannada engagement invitation",
  "haldi-marigold-malayalam": "Haldi (ഹൽദി) invitation card in Malayalam",
  "mehendi-paisley-malayalam": "Mylanchi (മൈലാഞ്ചി): mehendi invitation in Malayalam",
  "sangeet-night-malayalam": "Sangeet (സംഗീത്) invitation card in Malayalam",
  "reception-gala-malayalam": "Salkkaram (സൽക്കാരം): Malayalam reception invitation",
  "sagai-rings-malayalam": "Vivaha Nischayam (വിവാഹ നിശ്ചയം) invitation in Malayalam",
};
