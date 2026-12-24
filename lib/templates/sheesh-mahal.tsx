import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/sheesh-mahal.tsx, downloaded when the design is shown (see art.ts). */

export const sheeshMahal = drawnLater({
  id: "sheesh-mahal",
  name: "Sheesh Mahal",
  tagline: "A hall of mirrors: one candle lights hundreds of them, the chandeliers come on and the two of you walk to the stage",
  tags: ["Reception", "Palace", "Illustrated"],
  categories: ["reception"],
  communities: ["hindu", "muslim", "sikh", "christian", "modern"],
  isNew: true, poster: "names",
  fonts: { display: "var(--f-cinzel)", script: "var(--f-vibes)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "wine", name: "Wine & Gold", ink: "#FFF6E9", soft: "#F3D3C8", accent: "#FFD583", bg: "#54122A", bg2: "#22050F", line: "#E3B25E" },
    { id: "neelam", name: "Midnight Sapphire", ink: "#F6F9FF", soft: "#CAD7F0", accent: "#F7DB9B", bg: "#16306A", bg2: "#050B20", line: "#D8BC7A" },
    { id: "panna", name: "Emerald", ink: "#FBFFF6", soft: "#CDE6D8", accent: "#F8DA8E", bg: "#0D4536", bg2: "#03150F", line: "#D9B866" },
    { id: "gulab", name: "Ivory & Rose", ink: "#4A1A2A", soft: "#7A4350", accent: "#A8254C", bg: "#FFF7EE", bg2: "#F3CFC2", line: "#B9824A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "radial-gradient(circle at 50% 80%," + p.line + "," + p.bg + " 45%," + p.bg2 + ")", display: "grid", placeItems: "center" }}>
      <svg width="54" height="54" viewBox="-50 -50 100 100" fill={p.accent}>{Array.from({ length: 12 }, (_, i) => (<path key={i} transform={"rotate(" + i * 30 + ")"} d="M0 -46L6 -36L0 -26L-6 -36Z M0 -22L3 -17L0 -12L-3 -17Z" />))}</svg>
    </div>
  ),
  groups: [
    { title: "Titles", fields: [ { key: "title", type: "text", label: "Title", placeholder: "Reception", max: 24 }, { key: "hostLine", type: "text", label: "Opening line", placeholder: "Together with their families", max: 60 }], },
    { title: "The couple", fields: [
      { key: "brideName", type: "text", label: "Bride", placeholder: "Rhea", max: 22 },
      { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Mrs & Mr Bajaj", max: 60 },
      { key: "groomName", type: "text", label: "Groom", placeholder: "Nikhil", max: 22 },
      { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Mrs & Mr Menon", max: 60, hint: "Optional. Fill in the parents to add a scene for both families." },
      { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a tall mirror frame." },
      { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to celebrate with them", max: 60 },
    ] },
    { title: "When & where", fields: [
      { key: "weddingDate", type: "date", label: "Date" },
      { key: "weddingTime", type: "time", label: "Time" },
      { key: "venueName", type: "text", label: "Venue", placeholder: "The Grand Ballroom", max: 48 },
      { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Residency Road\nBengaluru", max: 120 },
    ] },
    { title: "Programme & sign-off", fields: [
      { key: "schedule", type: "textarea", label: "The evening", placeholder: "Welcome drinks — 7:00 PM\nCouple's entry — 7:45 PM\nCake cutting — 8:15 PM\nDinner — 8:30 PM", max: 220, hint: 'Optional. One per line as "Item — time"' },
      { key: "dressCode", type: "text", label: "Dress code", placeholder: "Indian formal", max: 34 },
      { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come, light up the evening with us", max: 48 },
      { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
    ] },
  ],
  defaults: {
    title: "Reception", hostLine: "Together with their families", brideName: "Rhea", brideParents: "", groomName: "Nikhil", groomParents: "", photo: null,
    inviteLine: "invite you to celebrate with them", weddingDate: "2028-01-22", weddingTime: "19:00", venueName: "The Grand Ballroom", venueAddress: "Residency Road\nBengaluru",
    schedule: "Welcome drinks — 7:00 PM\nCouple's entry — 7:45 PM\nCake cutting — 8:15 PM\nDinner — 8:30 PM", dressCode: "", closingLine: "Come, light up the evening with us",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/sheesh-mahal").then((m) => m.art));
