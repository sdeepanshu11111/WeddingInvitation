import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/paithani-wada.tsx, downloaded when the design is shown (see art.ts). */

export const paithaniWada = drawnLater({
  id: "paithani-wada",
  name: "Paithani Wada",
  tagline: "A Marathi lagna in the courtyard of an old wada: the antarpat comes down, akshata rains and the date is woven in Paithani silk",
  tags: ["Marathi", "Illustrated", "Paithani"],
  categories: ["wedding"],
  communities: ["hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-rozha)", script: "var(--f-rozha)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "morpankh", name: "Peacock Silk", ink: "#FFF6E0", soft: "#DCEBD2", accent: "#FFD166", bg: "#0C4A3C", bg2: "#2A1040", line: "#E3AE45" },
    { id: "vangi", name: "Brinjal", ink: "#FFF4E6", soft: "#F3D8E0", accent: "#FFCF70", bg: "#4B1660", bg2: "#1E062B", line: "#E3A84E" },
    { id: "rani", name: "Rani & Yellow", ink: "#FFF8EA", soft: "#FFE0DE", accent: "#FFDF6B", bg: "#A01158", bg2: "#560630", line: "#FFC94D" },
    { id: "halad", name: "Turmeric Morning", ink: "#46182E", soft: "#6E3442", accent: "#8E1C5C", bg: "#FFF3D6", bg2: "#F7D48C", line: "#A8661A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg + "," + p.bg2 + ")", display: "grid", placeItems: "center" }}>
      <svg width="54" height="54" viewBox="0 0 100 100" fill={p.accent}>
        <path d="M6 30L50 8L94 30V38H6Z M12 42H22V92H12Z M78 42H88V92H78Z M34 46H66V84H34Z" />
        <path d="M34 54H66V58H34Z M34 74L40 66L46 74L52 66L58 74L66 66V84H34Z" fill={p.bg2} opacity={0.55} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "Header",
      fields: [
        { key: "invocation", type: "text", label: "Invocation", placeholder: "॥ श्री गणेशाय नमः ॥", max: 36, hint: "Your family deity works too, e.g. ॥ श्री कुलस्वामिनी प्रसन्न ॥. Leave blank to hide." },
        { key: "title", type: "text", label: "Title", placeholder: "शुभविवाह", max: 16 },
        { key: "subTitle", type: "text", label: "Below the title", placeholder: "॥ शुभमंगल सावधान ॥", max: 30 },
      ],
    },
    {
      title: "The couple",
      fields: [
        { key: "honorifics", type: "toggle", label: "Use चि. / चि. सौ. कां." },
        { key: "groomName", type: "text", label: "Groom's name", placeholder: "Soham", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Shri. Ajit & Sau. Vaishali Jagtap", max: 56 },
        { key: "brideName", type: "text", label: "Bride's name", placeholder: "Mrunal", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Shri. Nitin & Sau. Aparna Sathe", max: 56 },
        { key: "hosts", type: "textarea", label: "With the blessings of", placeholder: "Shri. Vasant & Smt. Kamal Jagtap", max: 140, hint: "Grandparents or elders, one line each. Optional." },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to the wedding of their children", max: 60 },
        { key: "photo", type: "image", label: "Couple photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, behind the shutters of a teak window." },
      ],
    },
    {
      title: "Muhurt & venue",
      fields: [
        { key: "muhurtLabel", type: "text", label: "Heading", placeholder: "शुभ मुहूर्त", max: 20, hint: "e.g. गोरज मुहूर्त for an evening wedding" },
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Muhurt time" },
        { key: "venueName", type: "text", label: "Venue (कार्यालय)", placeholder: "Chintamani Mangal Karyalay", max: 48 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Sadashiv Peth\nPune", max: 100 },
      ],
    },
    {
      title: "Reception (स्वागत समारंभ)",
      fields: [
        { key: "showReception", type: "toggle", label: "Include reception" },
        { key: "receptionDate", type: "date", label: "Date" },
        { key: "receptionTime", type: "time", label: "Time" },
        { key: "receptionVenue", type: "text", label: "Venue", placeholder: "Same venue", max: 48 },
      ],
    },
    {
      title: "Sign-off",
      fields: [
        { key: "inviters", type: "textarea", label: "आग्रहाचे निमंत्रण (with warm invitation from)", placeholder: "Jagtap & Sathe families", max: 100 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Your presence and blessings are requested", max: 56 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    invocation: "॥ श्री गणेशाय नमः ॥",
    title: "शुभविवाह",
    subTitle: "॥ शुभमंगल सावधान ॥",
    honorifics: true,
    groomName: "Soham",
    groomParents: "Son of Shri. Ajit & Sau. Vaishali Jagtap",
    brideName: "Mrunal",
    brideParents: "Daughter of Shri. Nitin & Sau. Aparna Sathe",
    hosts: "",
    inviteLine: "invite you to the wedding of their children",
    photo: null,
    muhurtLabel: "शुभ मुहूर्त",
    weddingDate: "2027-12-12",
    weddingTime: "11:42",
    venueName: "Chintamani Mangal Karyalay",
    venueAddress: "Sadashiv Peth\nPune",
    showReception: true,
    receptionDate: "2027-12-12",
    receptionTime: "19:00",
    receptionVenue: "Chintamani Mangal Karyalay",
    inviters: "Jagtap & Sathe families",
    closingLine: "Your presence and blessings are requested",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/paithani-wada").then((m) => m.art));
