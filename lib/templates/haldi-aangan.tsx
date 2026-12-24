import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/haldi-aangan.tsx, downloaded when the design is shown (see art.ts). */

export const haldiAangan = drawnLater({
  id: "haldi-aangan",
  name: "Haldi Aangan",
  tagline: "A Haldi morning in a haveli courtyard: marigold strings drop in, the two of you sit on the swing and the aunties arrive with turmeric",
  tags: ["Haldi", "Illustrated", "Marigold"],
  categories: ["haldi"],
  communities: ["hindu", "sikh"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-yatra)", script: "var(--f-yatra)", body: "var(--f-kalam)" },
  palettes: [
    { id: "aangan", name: "Marigold & Turquoise", ink: "#FFF9E8", soft: "#DDF3E6", accent: "#FFD23E", bg: "#0F6F78", bg2: "#07424F", line: "#F9B233" },
    { id: "gulabi", name: "Pink City", ink: "#5E0F3C", soft: "#7C2C50", accent: "#B4124F", bg: "#FFD15C", bg2: "#F39A7E", line: "#B4124F" },
    { id: "hara", name: "Green Courtyard", ink: "#FFFBE6", soft: "#E2F0CE", accent: "#FFD84A", bg: "#175B41", bg2: "#0C3A2C", line: "#E8B93E" },
    { id: "nimbu", name: "Lime & White", ink: "#24421B", soft: "#4A6636", accent: "#C81E68", bg: "#F3F8C4", bg2: "#DCE89A", line: "#7FA32B" },
  ],
  thumb: (p, label) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 62%," + p.line + ")", display: "grid", placeItems: "center", position: "relative" }}>
      <svg width="100%" height="34" viewBox="0 0 100 34" preserveAspectRatio="none" style={{ position: "absolute", top: 0 }}>
        {[10, 30, 50, 70, 90].map((x, i) => [0, 1, 2, 3, 4].slice(0, i % 2 ? 3 : 5).map((k) => <circle key={x + "" + k} cx={x} cy={3 + k * 6} r={3.4} fill={k % 2 ? "#FFC628" : "#F47A1C"} />))}
      </svg>
      <span style={{ fontFamily: label?.font ?? "var(--f-yatra)", color: p.accent, fontSize: label ? 15 : 22, marginTop: 20, textAlign: "center", lineHeight: 1.4 }}>{label?.text ?? "हल्दी"}</span>
    </div>
  ),
  groups: [
    {
      title: "Who is turning yellow",
      fields: [
        { key: "brideName", type: "text", label: "Bride", placeholder: "Tanvi", max: 22, hint: "Only one Haldi? Leave the other name empty." },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Neelam & Rajesh Sharma", max: 60 },
        { key: "groomName", type: "text", label: "Groom", placeholder: "Kabir", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Harleen & Manish Mehra", max: 60 },
        { key: "showCouple", type: "toggle", label: "Both on the swing", hint: "Off: only the bride sits on the swing. Drawn from behind, no faces." },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a window whose shutters open." },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Haldi date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Sharma Haveli", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Hawa Mahal Road\nJaipur", max: 100 },
        { key: "dressCode", type: "text", label: "Dress code", placeholder: "Wear something yellow, and nothing you love", max: 60 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "hostLine", type: "text", label: "Opening line", placeholder: "The Sharma family invites you", max: 40 },
        { key: "localTitle", type: "text", label: "Title in Hindi", placeholder: "हल्दी", max: 14, hint: "Any language works. Leave blank to hide." },
        { key: "title", type: "text", label: "Title", placeholder: "Haldi", max: 18 },
        { key: "inviteLine", type: "text", label: "Line under the names", placeholder: "Turmeric first. Wedding later.", max: 48 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come clean. Leave yellow.", max: 40 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Tanvi",
    brideParents: "Daughter of Neelam & Rajesh Sharma",
    groomName: "Kabir",
    groomParents: "Son of Harleen & Manish Mehra",
    showCouple: true,
    photo: null,
    weddingDate: "2027-11-26",
    weddingTime: "10:30",
    venueName: "Sharma Haveli",
    venueAddress: "Hawa Mahal Road\nJaipur",
    dressCode: "Wear something yellow, and nothing you love",
    hostLine: "The Sharma family invites you",
    localTitle: "हल्दी",
    title: "Haldi",
    inviteLine: "Turmeric first. Wedding later.",
    closingLine: "Come clean. Leave yellow.",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/haldi-aangan").then((m) => m.art));
