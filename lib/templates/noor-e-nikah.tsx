import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/noor-e-nikah.tsx, downloaded when the design is shown (see art.ts). */

export const noorENikah = drawnLater({
  id: "noor-e-nikah",
  name: "Noor-e-Nikah",
  tagline: "A moonlit Mughal garden: lanterns glow, lamps light along the pool to a marble pavilion, with Bismillah, dua and optional Walima",
  tags: ["Nikah", "Walima", "Illustrated"],
  categories: ["wedding", "reception"],
  communities: ["muslim"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-playfair)", script: "var(--f-playfair)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "noor", name: "Emerald Night", ink: "#FFFBEF", soft: "#D9E6D4", accent: "#F2D27E", bg: "#0F463B", bg2: "#04140F", line: "#D9B45A" },
    { id: "neel", name: "Midnight Blue", ink: "#F7F9FF", soft: "#CBD5EE", accent: "#F1DCA0", bg: "#1C3060", bg2: "#060A1C", line: "#D8C48A" },
    { id: "gulab", name: "Rose Dusk", ink: "#FFF8F0", soft: "#FBDAD6", accent: "#FFDF9C", bg: "#8E3560", bg2: "#2A0A28", line: "#F0C67A" },
    { id: "subah", name: "Ivory Morning", ink: "#3A3020", soft: "#6B5C40", accent: "#0E6B50", bg: "#FBF5E8", bg2: "#F0DDBF", line: "#B5862F" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="46" height="58" viewBox="0 0 100 126">
        <path d="M10 122V56C10 34 34 26 50 4C66 26 90 34 90 56V122Z" fill="none" stroke={p.accent} strokeWidth={5} />
        <path d="M58 52A24 24 0 1 0 58 96A19 19 0 1 1 58 52Z" fill={p.accent} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "groomName", type: "text", label: "Groom", placeholder: "Ayaan", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "S/o Mr & Mrs Imran Khan", max: 60 },
        { key: "brideName", type: "text", label: "Bride", placeholder: "Zara", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "D/o Mr & Mrs Farhan Siddiqui", max: 60 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a mehrab." },
        { key: "showCouple", type: "toggle", label: "Show the couple", hint: "Drawn from behind, no faces. Switch off for an invitation without figures." },
      ],
    },
    {
      title: "Nikah",
      fields: [
        { key: "weddingDate", type: "date", label: "Nikah date" },
        { key: "weddingTime", type: "time", label: "Nikah time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Taj Falaknuma Palace", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Engine Bowli, Falaknuma\nHyderabad", max: 100 },
      ],
    },
    {
      title: "Walima",
      fields: [
        { key: "showWalima", type: "toggle", label: "Include Walima" },
        { key: "walimaDate", type: "date", label: "Walima date" },
        { key: "walimaTime", type: "time", label: "Walima time" },
        { key: "walimaVenue", type: "text", label: "Walima venue", placeholder: "Novotel HICC", max: 40 },
        { key: "walimaAddress", type: "textarea", label: "Walima address", placeholder: "HITEC City\nHyderabad", max: 100 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "showBismillah", type: "toggle", label: "Bismillah in Arabic" },
        { key: "showDua", type: "toggle", label: "Wedding dua in Arabic" },
        { key: "showTranslation", type: "toggle", label: "English translations" },
        { key: "hosts", type: "textarea", label: "Hosted by", placeholder: "Mr & Mrs Imran Khan\nMr & Mrs Farhan Siddiqui", max: 120 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "request the honour of your presence at the Nikah of", max: 80 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    groomName: "Ayaan",
    groomParents: "S/o Mr & Mrs Imran Khan",
    brideName: "Zara",
    brideParents: "D/o Mr & Mrs Farhan Siddiqui",
    photo: null,
    showCouple: true,
    weddingDate: "2027-12-10",
    weddingTime: "19:00",
    venueName: "Taj Falaknuma Palace",
    venueAddress: "Engine Bowli, Falaknuma\nHyderabad",
    showWalima: true,
    walimaDate: "2027-12-12",
    walimaTime: "20:00",
    walimaVenue: "Novotel HICC",
    walimaAddress: "HITEC City\nHyderabad",
    showBismillah: true,
    showDua: true,
    showTranslation: true,
    hosts: "Mr & Mrs Imran Khan\nMr & Mrs Farhan Siddiqui",
    inviteLine: "request the honour of your presence at the Nikah of",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/noor-e-nikah").then((m) => m.art));
