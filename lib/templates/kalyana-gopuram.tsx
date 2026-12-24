import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/kalyana-gopuram.tsx, downloaded when the design is shown (see art.ts). */

export const kalyanaGopuram = drawnLater({
  id: "kalyana-gopuram",
  name: "Kalyana Gopuram",
  tagline: "A temple tower at first light: its lamps come on tier by tier, a kolam draws itself and the sun rises with your muhurtham in it",
  tags: ["South Indian", "Temple", "Illustrated"],
  categories: ["wedding"],
  communities: ["south-indian", "hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-cinzel)", script: "var(--f-cinzel)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "vaigarai", name: "Teal Dawn", ink: "#FFF8E8", soft: "#D8E8DD", accent: "#FFD680", bg: "#0A4A56", bg2: "#032029", line: "#EDBB62" },
    { id: "kumkumam", name: "Kumkum Evening", ink: "#FFF5E2", soft: "#FBD9BE", accent: "#FFD27A", bg: "#7A1222", bg2: "#2C0611", line: "#F0B255" },
    { id: "vaazhai", name: "Banana Leaf", ink: "#FFFBEA", soft: "#DCE9C6", accent: "#FFE08A", bg: "#17552F", bg2: "#06240F", line: "#E8C462" },
    { id: "kaalai", name: "Bright Morning", ink: "#43161F", soft: "#6E3A38", accent: "#A3172F", bg: "#D6EEEC", bg2: "#FFE7BE", line: "#B0662A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 62%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="54" height="54" viewBox="0 0 100 100" fill={p.accent}><path d="M34 20Q32 10 40 8H60Q68 10 66 20Z M32 23H68L70 34H30Z M28 37H72L75 50H25Z M23 53H77L80 68H20Z M16 71H84V92H58V78H42V92H16Z M42 7L44 1L46 7Z M54 7L56 1L58 7Z M48 7L50 0L52 7Z" /></svg>
    </div>
  ),
  groups: [
    { title: "Heading", fields: [
      { key: "language", type: "select", label: "Heading language", options: [
        { value: "tamil", label: "Tamil · சுப முகூர்த்தம்" },
        { value: "telugu", label: "Telugu · శుభ వివాహం" },
        { value: "kannada", label: "Kannada · ಶುಭ ವಿವಾಹ" },
        { value: "malayalam", label: "Malayalam · ശുഭ വിവാഹം" },
        { value: "english", label: "English · Subha Muhurtham" },
      ] },
      { key: "headerText", type: "text", label: "Your own heading (optional)", placeholder: "Replaces the heading above", max: 30 },
      { key: "kicker", type: "text", label: "Opening line", placeholder: "With the blessings of our elders", max: 40 },
    ] },
    { title: "The couple", fields: [
      { key: "brideName", type: "text", label: "Bride", placeholder: "Nithya", max: 22 },
      { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Smt. Vasantha & Shri. Mohan", max: 60 },
      { key: "groomName", type: "text", label: "Groom", placeholder: "Aravind", max: 22 },
      { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Smt. Geetha & Shri. Natarajan", max: 60 },
      { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, on an oonjal (the wedding swing)." },
      { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to their wedding", max: 60 },
    ] },
    { title: "Muhurtham", fields: [
      { key: "weddingDate", type: "date", label: "Date" },
      { key: "muhurthamStart", type: "time", label: "Muhurtham from" },
      { key: "muhurthamEnd", type: "time", label: "Muhurtham to" },
      { key: "venueName", type: "text", label: "Kalyana mandapam", placeholder: "Sri Meenakshi Mahal", max: 40 },
      { key: "venueAddress", type: "textarea", label: "Address", placeholder: "West Masi Street\nMadurai", max: 100 },
    ] },
    { title: "Reception", fields: [
      { key: "showReception", type: "toggle", label: "Include reception" },
      { key: "receptionDate", type: "date", label: "Reception date" },
      { key: "receptionTime", type: "time", label: "Reception time" },
      { key: "receptionVenue", type: "text", label: "Reception venue", placeholder: "Same mandapam", max: 40 },
    ] },
    { title: "Sign-off", fields: [
      { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come, bless us with your presence", max: 48 },
      { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
    ] },
  ],
  defaults: {
    language: "tamil",
    headerText: "",
    kicker: "With the blessings of our elders",
    brideName: "Nithya",
    brideParents: "Daughter of Smt. Vasantha & Shri. Mohan",
    groomName: "Aravind",
    groomParents: "Son of Smt. Geetha & Shri. Natarajan",
    photo: null,
    inviteLine: "invite you to their wedding",
    weddingDate: "2028-02-04",
    muhurthamStart: "07:30",
    muhurthamEnd: "09:00",
    venueName: "Sri Meenakshi Mahal",
    venueAddress: "West Masi Street\nMadurai",
    showReception: true,
    receptionDate: "2028-02-03",
    receptionTime: "18:30",
    receptionVenue: "Sri Meenakshi Mahal",
    closingLine: "Come, bless us with your presence",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/kalyana-gopuram").then((m) => m.art));
