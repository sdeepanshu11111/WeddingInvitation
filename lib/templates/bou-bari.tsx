import React from "react";
import { drawnLater } from "./art";

/** Half of a prajapati butterfly, for the thumbnail (the same shape as in the drawing). */
const WING = "M0 -4C-8 -34 -44 -56 -58 -38C-66 -22 -44 0 0 2Z", WING2 = "M0 2C-22 4 -44 16 -36 36C-26 50 -6 30 0 6Z";

/* The drawing is in art/bou-bari.tsx, downloaded when the design is shown (see art.ts). */

export const bouBari = drawnLater({
  id: "bou-bari",
  name: "Bou Bari",
  tagline: "A Bengali wedding in an old Kolkata mansion: shutters open, an alpana paints itself and the bride lowers her betel leaves",
  tags: ["Bengali", "Illustrated", "Rajbari"],
  categories: ["wedding"],
  communities: ["hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-playfair)", script: "var(--f-playfair)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sindur", name: "Sindur Dusk", ink: "#FFF6E6", soft: "#FFDCC2", accent: "#FFD47C", bg: "#7A1420", bg2: "#2E0711", line: "#F0B45A" },
    { id: "sabuj", name: "Green Shutters", ink: "#FFFBEA", soft: "#DCE8C8", accent: "#FFDC86", bg: "#12483A", bg2: "#04211A", line: "#DDB45C" },
    { id: "nishi", name: "Midnight", ink: "#FBF7EE", soft: "#D3DAEE", accent: "#FFDB90", bg: "#173064", bg2: "#060E28", line: "#D8B26A" },
    { id: "sakal", name: "Lal Paar Morning", ink: "#4E0C14", soft: "#7C3434", accent: "#B3121F", bg: "#FFF6E8", bg2: "#FCE2CC", line: "#C08A3A" },
  ],
  thumb: (p) => (<div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 75%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="54" height="54" viewBox="-66 -64 132 124" fill={p.accent}><path d={WING + WING2} /><path d={WING + WING2} transform="scale(-1 1)" /></svg>
    </div>),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride's name", placeholder: "Ishita", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Shri Partha & Smt. Rupa Chatterjee", max: 60 },
        { key: "groomName", type: "text", label: "Groom's name", placeholder: "Arnab", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Shri Subrata & Smt. Mitali Banerjee", max: 60 },
        { key: "honorifics", type: "toggle", label: "Use শ্রীমান / কল্যাণীয়া" },
        { key: "photo", type: "image", label: "Couple photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a shuttered window." },
      ],
    },
    {
      title: "The wedding",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Lagna (time)" },
        { key: "bengaliDate", type: "text", label: "Bengali date (optional)", placeholder: "e.g. ১৪ মাঘ ১৪৩৩", max: 30 },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Rajbari Banquets", max: 46 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Salt Lake, Sector V\nKolkata", max: 100 },
      ],
    },
    {
      title: "Bou Bhaat (reception)",
      fields: [
        { key: "showReception", type: "toggle", label: "Include Bou Bhaat" },
        { key: "receptionLabel", type: "text", label: "Name", placeholder: "Bou Bhaat", max: 24 },
        { key: "receptionDate", type: "date", label: "Date" },
        { key: "receptionTime", type: "time", label: "Time" },
        { key: "receptionVenue", type: "text", label: "Venue", placeholder: "Banerjee Bhavan, Behala", max: 40 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "invocation", type: "text", label: "Invocation", placeholder: "শ্রী শ্রী প্রজাপতয়ে নমঃ", max: 36, hint: "Leave blank to hide" },
        { key: "title", type: "text", label: "Title", placeholder: "শুভ বিবাহ", max: 16 },
        { key: "hosts", type: "textarea", label: "With the blessings of (optional)", placeholder: "Shri Subrata & Smt. Mitali Banerjee\nShri Partha & Smt. Rupa Chatterjee", max: 100 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to their wedding", max: 60 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Your presence is earnestly requested", max: 56 },
        { key: "inviters", type: "textarea", label: "বিনীত (humbly, from)", placeholder: "Banerjee & Chatterjee families", max: 80 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Sreemoyee",
    brideParents: "Daughter of Smt. Rupa & Shri Partha Ghosh",
    groomName: "Anirban",
    groomParents: "Son of Smt. Mitali & Shri Subrata Dutta",
    honorifics: true,
    photo: null,
    weddingDate: "2028-01-30",
    weddingTime: "20:15",
    bengaliDate: "",
    venueName: "Ghosh Rajbari",
    venueAddress: "Bhowanipore\nKolkata",
    showReception: true,
    receptionLabel: "Bou Bhaat",
    receptionDate: "2028-02-01",
    receptionTime: "19:30",
    receptionVenue: "Dutta Bhavan, Behala",
    invocation: "শ্রী শ্রী প্রজাপতয়ে নমঃ",
    title: "শুভ বিবাহ",
    hosts: "",
    inviteLine: "invite you to their wedding",
    closingLine: "Your presence is earnestly requested",
    inviters: "The Ghosh & Dutta families",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/bou-bari").then((m) => m.art));
