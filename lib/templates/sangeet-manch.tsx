import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/sangeet-manch.tsx, downloaded when the design is shown (see art.ts). */

export const sangeetManch = drawnLater({
  id: "sangeet-manch",
  name: "Sangeet Manch",
  tagline: "The curtain opens on your sangeet: names in lights, the family dancing on the beat and a ticket that admits everyone",
  tags: ["Sangeet", "Illustrated", "Dance"],
  categories: ["sangeet"],
  communities: ["hindu", "sikh", "muslim"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-yatra)", script: "var(--f-yatra)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "aadhi", name: "Midnight", ink: "#FFF8EC", soft: "#E3D8FF", accent: "#FFCB52", bg: "#17124F", bg2: "#050A2B", line: "#F7559E" },
    { id: "panna", name: "Emerald", ink: "#FFF9EA", soft: "#CDEBDD", accent: "#FFD25E", bg: "#0B5647", bg2: "#021A1C", line: "#3CC79C" },
    { id: "natak", name: "Theatre Red", ink: "#FFF6E6", soft: "#FFD9C4", accent: "#FFC64A", bg: "#7E1B2B", bg2: "#17060F", line: "#FF9A4E" },
    { id: "mela", name: "Mela Sunset", ink: "#4A1433", soft: "#7A3B52", accent: "#D22F5D", bg: "#FFE9CC", bg2: "#FFBE8E", line: "#1B8886" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="56" height="56" viewBox="0 0 100 100">
        <path d="M6 8H94V20H6Z" fill={p.accent} />
        <path d="M6 20H48C46 52 30 74 6 82ZM94 20H52C54 52 70 74 94 82Z" fill={p.line} />
        <path d="M50 44L53 54H63L55 60L58 70L50 64L42 70L45 60L37 54H47Z" fill={p.accent} />
        <path d="M4 86H96V94H4Z" fill={p.accent} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride", placeholder: "Naina", max: 22 },
        { key: "groomName", type: "text", label: "Groom", placeholder: "Kabir", max: 22, hint: "One name is fine too: leave the other empty." },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It comes down onto the stage in a frame of lights." },
      ],
    },
    {
      title: "The show",
      fields: [
        { key: "hostLine", type: "text", label: "Presented by", placeholder: "The Suri and Anand families present", max: 48 },
        { key: "title", type: "text", label: "Title", placeholder: "Sangeet Night", max: 24 },
        { key: "lineup", type: "textarea", label: "The line-up", placeholder: "Bride's side: 14 cousins, no rehearsal\nGroom's side: one uncle, all the moves", max: 300, hint: "One performance per line, up to 5. Words before a colon are drawn big. Leave empty to skip." },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Gulmohar Lawns", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Sector 9, Chandigarh", max: 100 },
        { key: "dressCode", type: "text", label: "Dress code", placeholder: "Anything you can spin in", max: 32 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "want you on the dance floor", max: 44 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come warm up those dancing shoes", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Naina",
    groomName: "Kabir",
    photo: null,
    hostLine: "The Suri and Anand families present",
    title: "Sangeet Night",
    lineup: "Bride's side: 14 cousins, no rehearsal\nGroom's side: one uncle, all the moves\nBoth mothers: the song they swore was secret",
    weddingDate: "2027-12-10",
    weddingTime: "19:30",
    venueName: "Gulmohar Lawns",
    venueAddress: "Sector 9, Chandigarh",
    dressCode: "Anything you can spin in",
    inviteLine: "want you on the dance floor",
    closingLine: "Come warm up those dancing shoes",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/sangeet-manch").then((m) => m.art));
