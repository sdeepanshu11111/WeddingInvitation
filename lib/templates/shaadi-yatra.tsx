import React from "react";
import type { EventItem } from "../types";
import { drawnLater } from "./art";
import { EVENT_PRESETS } from "./shaadi-utsav";

/* The drawing is in art/shaadi-yatra.tsx, downloaded when the design is shown (see art.ts). */

export const shaadiYatra = drawnLater({
  id: "shaadi-yatra",
  name: "Shaadi Yatra",
  tagline: "Every function in one invitation: a baraat walks down an old city street, and each function has its own building, from the morning Haldi to fireworks at night",
  tags: ["All functions", "Baraat", "Illustrated"],
  categories: ["multi-event", "wedding"],
  communities: ["hindu", "sikh"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-fraunces), var(--f-rozha)", script: "var(--f-rozha)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "jaipur", name: "Jaipur Pink", ink: "#FFF7E8", soft: "#FFE0CF", accent: "#FFD982", bg: "#A92353", bg2: "#3A0B2C", line: "#FFC36B" },
    { id: "jodhpur", name: "Jodhpur Blue", ink: "#F8FAFF", soft: "#D5DEF6", accent: "#FFD98C", bg: "#24409A", bg2: "#0A1036", line: "#F4C56E" },
    { id: "bagh", name: "Green & Gold", ink: "#FFFBEA", soft: "#DDE9CC", accent: "#FFD97A", bg: "#10574A", bg2: "#051E1C", line: "#E6BD58" },
    { id: "subah", name: "Cream Morning", ink: "#521A24", soft: "#7C3F40", accent: "#A81F45", bg: "#FFF1DC", bg2: "#FBD3B4", line: "#C0583F" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: `linear-gradient(180deg,${p.bg2},${p.bg} 60%,${p.line})`, display: "grid", placeItems: "end center" }}>
      <svg width="100%" viewBox="0 0 100 60" fill={p.accent}>
        <path d="M0 60V34H14V26Q20 16 26 26V34H36V22H40Q50 2 60 22H64V34H74V28Q80 18 86 28V34H100V60H58V44Q50 34 42 44V60Z" />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride's name", placeholder: "Aarohi", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "D/o Mrs & Mr Suresh Mathur", max: 60 },
        { key: "groomName", type: "text", label: "Groom's name", placeholder: "Kabir", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "S/o Mrs & Mr Harish Bhargava", max: 60 },
        { key: "photo", type: "image", label: "Couple photo", ratio: "3 / 4", hint: "Optional. It hangs in a gold frame on a haveli wall." },
      ],
    },
    {
      title: "Functions",
      fields: [
        { key: "events", type: "events", label: "Functions", max: 8, presets: EVENT_PRESETS, hint: "Each function gets its own building on the street, picked from its name (Haldi, Mehendi, Sangeet, Pheras, Reception...), and the sky follows its time." },
      ],
    },
    {
      title: "Header & hosts",
      fields: [
        { key: "blessing", type: "text", label: "Blessing line", placeholder: "॥ श्री गणेशाय नमः ॥", max: 30, hint: "Leave blank to hide" },
        { key: "localTitle", type: "text", label: "Title", placeholder: "शुभ विवाह", max: 20 },
        { key: "kicker", type: "text", label: "Line under the title", placeholder: "Come, walk with our baraat", max: 40 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "invite you to celebrate with them", max: 40 },
        { key: "hosts", type: "textarea", label: "With the blessings of", placeholder: "Smt. Kamla Mathur\nMathur & Bhargava families", max: 160 },
      ],
    },
    {
      title: "Sign-off",
      fields: [
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Every lamp is lit. Come, join us.", max: 48 },
        { key: "rsvp", type: "textarea", label: "RSVP contacts", placeholder: "Name · mobile number", max: 140, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Aarohi",
    brideParents: "D/o Mrs & Mr Suresh Mathur",
    groomName: "Kabir",
    groomParents: "S/o Mrs & Mr Harish Bhargava",
    photo: null,
    events: [
      { name: "Haldi", date: "2028-01-21", time: "10:00", venue: "Mathur Haveli, Jaipur", note: "Wear something yellow" },
      { name: "Mehendi", date: "2028-01-21", time: "16:00", venue: "The Garden, Mathur Haveli" },
      { name: "Sangeet", date: "2028-01-22", time: "19:00", venue: "Rang Mahal Lawns, Jaipur" },
      { name: "Wedding (Pheras)", date: "2028-01-23", time: "19:30", venue: "Chandra Bagh, Amer Road", note: "Baraat assembles at 6:00 PM" },
      { name: "Reception", date: "2028-01-24", time: "20:00", venue: "Sheesh Hall, Jaipur" },
    ] satisfies EventItem[],
    blessing: "॥ श्री गणेशाय नमः ॥",
    localTitle: "शुभ विवाह",
    kicker: "Come, walk with our baraat",
    inviteLine: "invite you to celebrate with them",
    hosts: "Smt. Kamla Mathur\nMathur & Bhargava families",
    closingLine: "Every lamp is lit. Come, join us.",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/shaadi-yatra").then((m) => m.art));
