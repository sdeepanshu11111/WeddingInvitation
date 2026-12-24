import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/sagai-chandni.tsx, downloaded when the design is shown (see art.ts). */

export const sagaiChandni = drawnLater({
  id: "sagai-chandni",
  name: "Sagai Chandni",
  tagline: "A ring box opens onto a moonlit rooftop: two hands meet, the ring goes on, and fireworks light the city below",
  tags: ["Engagement", "Roka", "Illustrated"],
  categories: ["engagement"],
  communities: ["hindu", "south-indian", "muslim", "sikh", "christian", "modern"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-bodoni)", script: "var(--f-vibes)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "chandni", name: "Ink Blue & Rose Gold", ink: "#FFF7F1", soft: "#F3D3C6", accent: "#F9CDB4", bg: "#1B2760", bg2: "#070B22", line: "#E3A48C" },
    { id: "panna", name: "Emerald Night", ink: "#FFFDF0", soft: "#DCE9D6", accent: "#F5DB98", bg: "#0F4938", bg2: "#02110D", line: "#D9B45E" },
    { id: "gulabi", name: "Blush Evening", ink: "#FFFAF4", soft: "#FFDCD6", accent: "#FFE0AE", bg: "#8A3260", bg2: "#3B1236", line: "#FFC79A" },
    { id: "champagne", name: "Champagne Morning", ink: "#45291F", soft: "#7A5442", accent: "#A2492F", bg: "#FBF0DE", bg2: "#EBD2B0", line: "#B9853A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="46" height="58" viewBox="-50 -70 100 126">
        <circle cy={14} r={34} fill="none" stroke={p.accent} strokeWidth={8} />
        <path d="M-20 -48L-11 -60H11L20 -48L0 -24Z" fill={p.ink} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride-to-be", placeholder: "Rhea", max: 22 },
        { key: "brideParents", type: "text", label: "Her parents", placeholder: "Daughter of Anita & Rajiv Malhotra", max: 60 },
        { key: "groomName", type: "text", label: "Groom-to-be", placeholder: "Nikhil", max: 22 },
        { key: "groomParents", type: "text", label: "His parents", placeholder: "Son of Leela & Suresh Menon", max: 60 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in an oval frame on a ribbon." },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Chandni Terrace", max: 48 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Civil Lines, Jaipur", max: 100 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "hostLine", type: "text", label: "Opening line", placeholder: "Together with our families", max: 40 },
        { key: "title", type: "text", label: "Title", placeholder: "Engagement", max: 20, hint: "Engagement, Sagai, Roka, Ring Ceremony..." },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to their ring ceremony", max: 60 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "She said yes. Now say you will come.", max: 60 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Rhea",
    brideParents: "Daughter of Anita & Rajiv Malhotra",
    groomName: "Nikhil",
    groomParents: "Son of Leela & Suresh Menon",
    photo: null,
    weddingDate: "2027-11-13",
    weddingTime: "19:30",
    venueName: "Chandni Terrace",
    venueAddress: "Civil Lines, Jaipur",
    hostLine: "Together with our families",
    title: "Engagement",
    inviteLine: "invite you to their ring ceremony",
    closingLine: "She said yes. Now say you will come.",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/sagai-chandni").then((m) => m.art));
