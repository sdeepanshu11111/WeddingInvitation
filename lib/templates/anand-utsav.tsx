import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/anand-utsav.tsx, downloaded when the design is shown (see art.ts). */

export const anandUtsav = drawnLater({
  id: "anand-utsav",
  name: "Anand Utsav",
  tagline: "A marble gurdwara at dawn: lamps glow across the sarovar, the sun turns the marble gold and your date is embroidered in phulkari",
  tags: ["Sikh", "Phulkari", "Illustrated"],
  categories: ["wedding"],
  communities: ["sikh"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-fraunces)", script: "var(--f-fraunces)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "amritvela", name: "Dawn Blue", ink: "#FFFAEE", soft: "#D5E0EE", accent: "#FFD67A", bg: "#1D467C", bg2: "#081736", line: "#EDBD5C" },
    { id: "kesari", name: "Saffron Morning", ink: "#FFF9EA", soft: "#FFE2C0", accent: "#FFE08A", bg: "#B4481A", bg2: "#4A1420", line: "#FFC964" },
    { id: "deeva", name: "Emerald Evening", ink: "#FFFBEA", soft: "#D3E6CF", accent: "#FFD87E", bg: "#0F4A3C", bg2: "#031A16", line: "#E3BC58" },
    { id: "basant", name: "White & Mustard", ink: "#1B2F5E", soft: "#43547C", accent: "#B24A0B", bg: "#E4F0F6", bg2: "#FFE9A8", line: "#C98A1B" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 62%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="52" height="52" viewBox="0 0 100 100" fill={p.accent}><path d="M50 4L52 18C70 30 78 38 72 52H28C22 38 30 30 48 18Z M22 56H78V92H60V76Q50 62 40 76V92H22Z M6 70Q12 60 18 70V92H6Z M82 70Q88 60 94 70V92H82Z" /></svg>
    </div>
  ),
  groups: [
    { title: "The couple", fields: [
      { key: "groomName", type: "text", label: "Groom's name", placeholder: "Arjan Singh", max: 26 },
      { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "S/o S. Kulwant Singh & Sdn. Paramjit Kaur", max: 60 },
      { key: "brideName", type: "text", label: "Bride's name", placeholder: "Jasleen Kaur", max: 26 },
      { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "D/o S. Balbir Singh & Sdn. Navneet Kaur", max: 60 },
      { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a phulkari between marble pillars." },
    ] },
    { title: "Opening", fields: [
      { key: "showOnkar", type: "toggle", label: "Show ੴ (Ik Onkar)" },
      { key: "localTitle", type: "text", label: "Gurmukhi title", placeholder: "ਸ਼ੁਭ ਵਿਆਹ", max: 24 },
      { key: "hosts", type: "textarea", label: "Families", placeholder: "The Sandhu & Grewal families", max: 120 },
      { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "request your gracious presence at the Anand Karaj of", max: 80 },
    ] },
    { title: "Anand Karaj", fields: [
      { key: "weddingDate", type: "date", label: "Date" },
      { key: "weddingTime", type: "time", label: "Time of the Anand Karaj" },
      { key: "schedule", type: "textarea", label: "Schedule", placeholder: "Milni — 8:30 AM\nAnand Karaj — 10:00 AM\nLangar — 12:30 PM", max: 200, hint: 'One per line as "Item — time"' },
      { key: "venueName", type: "text", label: "Gurdwara", placeholder: "Gurdwara Singh Sabha", max: 44 },
      { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Model Town\nLudhiana", max: 100 },
    ] },
    { title: "Reception", fields: [
      { key: "showReception", type: "toggle", label: "Include reception" },
      { key: "receptionDate", type: "date", label: "Reception date" },
      { key: "receptionTime", type: "time", label: "Reception time" },
      { key: "receptionVenue", type: "text", label: "Reception venue", placeholder: "Sutlej Greens, Ludhiana", max: 44 },
    ] },
    { title: "Sign-off", fields: [
      { key: "showFateh", type: "toggle", label: "Close with Waheguru Ji Ka Khalsa" },
      { key: "closingLine", type: "text", label: "Closing line", placeholder: "Your presence will be our joy", max: 48 },
      { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
    ] },
  ],
  defaults: {
    groomName: "Arjan Singh",
    groomParents: "S/o S. Kulwant Singh & Sdn. Paramjit Kaur",
    brideName: "Jasleen Kaur",
    brideParents: "D/o S. Balbir Singh & Sdn. Navneet Kaur",
    photo: null,
    showOnkar: true,
    localTitle: "ਸ਼ੁਭ ਵਿਆਹ",
    hosts: "The Sandhu & Grewal families",
    inviteLine: "request your gracious presence at the Anand Karaj of",
    weddingDate: "2028-02-13",
    weddingTime: "10:00",
    schedule: "Milni — 8:30 AM\nAnand Karaj — 10:00 AM\nLangar — 12:30 PM",
    venueName: "Gurdwara Singh Sabha",
    venueAddress: "Model Town\nLudhiana",
    showReception: true,
    receptionDate: "2028-02-13",
    receptionTime: "19:30",
    receptionVenue: "Sutlej Greens, Ludhiana",
    showFateh: true,
    closingLine: "Your presence will be our joy",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/anand-utsav").then((m) => m.art));
