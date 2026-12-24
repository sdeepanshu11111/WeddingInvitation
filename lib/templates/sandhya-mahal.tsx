import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/sandhya-mahal.tsx, downloaded when the design is shown (see art.ts). */

export const sandhyaMahal = drawnLater({
  id: "sandhya-mahal",
  name: "Sandhya Mahal",
  tagline: "A palace at dusk: its windows light up one by one, diyas float on the lake and the two of you watch from the terrace",
  tags: ["Palace", "Illustrated", "Royal"],
  categories: ["wedding", "save-the-date"],
  communities: ["hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-rozha)", script: "var(--f-rozha)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sandhya", name: "Dusk", ink: "#FFF6E8", soft: "#F6D9D2", accent: "#FFD27D", bg: "#5A2560", bg2: "#1B1240", line: "#F2B56B" },
    { id: "chandni", name: "Moonlight", ink: "#F4F8FA", soft: "#C9DAE2", accent: "#F4D793", bg: "#1B4063", bg2: "#071228", line: "#C9B27A" },
    { id: "gulabi", name: "Rani Pink", ink: "#FFF7EF", soft: "#FFD9DC", accent: "#FFE09A", bg: "#A41C57", bg2: "#4A0B36", line: "#FFC58F" },
    { id: "subah", name: "Morning", ink: "#4B1A28", soft: "#7C4147", accent: "#A5213F", bg: "#FFF3E2", bg2: "#F9CDB0", line: "#B4583F" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 70%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="52" height="52" viewBox="0 0 100 100" fill={p.accent}>
        <path d="M50 8C64 24 72 30 70 46H30C28 30 36 24 50 8Z M28 50H72V92H60V72Q50 58 40 72V92H28Z M10 62Q18 52 24 62V92H10Z M76 62Q82 52 90 62V92H76Z" />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride", placeholder: "Meera", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Mrs & Mr Shekhawat", max: 60 },
        { key: "groomName", type: "text", label: "Groom", placeholder: "Vikram", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Mrs & Mr Rathore", max: 60 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in an arch window." },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Lake Palace", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Udaipur, Rajasthan", max: 100 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "kicker", type: "text", label: "Opening line", placeholder: "With the blessings of our elders", max: 40 },
        { key: "title", type: "text", label: "Title", placeholder: "शुभ विवाह", max: 24 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to their wedding", max: 60 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come, light a lamp with us", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Meera",
    brideParents: "Daughter of Mrs & Mr Shekhawat",
    groomName: "Vikram",
    groomParents: "Son of Mrs & Mr Rathore",
    photo: null,
    weddingDate: "2027-12-08",
    weddingTime: "19:00",
    venueName: "Lake Palace",
    venueAddress: "Udaipur, Rajasthan",
    kicker: "With the blessings of our elders",
    title: "शुभ विवाह",
    inviteLine: "invite you to their wedding",
    closingLine: "Come, light a lamp with us",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/sandhya-mahal").then((m) => m.art));
