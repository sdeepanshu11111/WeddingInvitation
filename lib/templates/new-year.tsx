import React from "react";
import { f1 } from "../draw";
import { drawnLater } from "./art";

/* The drawing is in art/new-year.tsx, downloaded when the design is shown (see art.ts). */

const BODONI = "var(--f-bodoni)";
/* The palettes of the two night designs. */
const NIGHTS = [
  { id: "midnight", name: "Midnight", ink: "#FFFFFF", soft: "#D9D6F5", accent: "#FFD166", bg: "#27246B", bg2: "#070A28", line: "#E9B65C" },
  { id: "gold", name: "Black & Gold", ink: "#FFF8EA", soft: "#E9D3AE", accent: "#FFD98A", bg: "#4A2D14", bg2: "#0C0704", line: "#D9A24E" },
  { id: "rose", name: "Pink Party", ink: "#FFF7F4", soft: "#FFD3DC", accent: "#FFE08A", bg: "#7C1D6D", bg2: "#1B0430", line: "#FFB38A" },
  { id: "teal", name: "Teal", ink: "#F7FFFB", soft: "#CBE6DC", accent: "#FFE08A", bg: "#0C4A52", bg2: "#02141A", line: "#D9C37A" },
];
const thumbYear = (p: { bg: string; bg2: string; accent: string }) => (
  <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
    <svg width="54" height="54" viewBox="-50 -50 100 100" stroke={p.accent} strokeWidth={5} strokeLinecap="round">
      <path d={Array.from({ length: 12 }, (_, i) => "M" + f1(Math.cos((i * Math.PI) / 6) * 16) + " " + f1(Math.sin((i * Math.PI) / 6) * 16) + "L" + f1(Math.cos((i * Math.PI) / 6) * 42) + " " + f1(Math.sin((i * Math.PI) / 6) * 42)).join("")} />
    </svg>
  </div>
);

export const newYearWishes = drawnLater({
  id: "new-year-wishes",
  name: "Midnight Wishes",
  tagline: "3, 2, 1: the year rolls over, fireworks light the bay and your family sends its New Year wishes",
  tags: ["New Year", "Wishes", "Fireworks"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: BODONI, body: "var(--f-marcellus)" },
  palettes: NIGHTS,
  thumb: thumbYear,
  groups: [
    {
      title: "From",
      fields: [
        { key: "nameA", type: "text", label: "Your name or family", placeholder: "The Mehta Family", max: 30 },
        { key: "photo", type: "image", label: "A photo from this year", ratio: "3 / 4", hint: "Optional. It gets a scene of its own." },
        { key: "caption", type: "text", label: "Under the photo", placeholder: "Thank you for this year", max: 32 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "year", type: "text", label: "New year", placeholder: "2027", max: 4 },
        { key: "title", type: "text", label: "Greeting", placeholder: "Happy New Year", max: 28 },
        { key: "local", type: "text", label: "In your language", placeholder: "नए साल की शुभकामनाएँ", max: 40, hint: "Leave it empty to skip this line." },
        { key: "message", type: "textarea", label: "Your wishes, one per line", placeholder: "More slow mornings\nMore chai with old friends", max: 200, hint: "Up to 5 short lines." },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "See you on the other side", max: 48 },
      ],
    },
  ],
  defaults: {
    nameA: "The Mehta Family",
    photo: null,
    caption: "Thank you for this year",
    year: "2027",
    title: "Happy New Year",
    local: "नए साल की शुभकामनाएँ",
    message: "More slow mornings.\nMore chai with old friends.\nMore calls home.\nAnd whatever you are waiting for.",
    closingLine: "With love, until we meet",
  },
}, () => import("./art/new-year").then((m) => m.newYearWishes));

export const newYearParty = drawnLater({
  id: "new-year-party",
  name: "Rooftop Countdown",
  tagline: "A New Year's Eve party invite: string lights, friends dancing over the city and a clock that strikes midnight",
  tags: ["New Year", "Party", "Invite"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: BODONI, body: "var(--f-marcellus)" },
  palettes: [NIGHTS[2], NIGHTS[1], NIGHTS[0], NIGHTS[3]],
  thumb: thumbYear,
  groups: [
    {
      title: "The party",
      fields: [
        { key: "title", type: "text", label: "Party name", placeholder: "New Year's Eve", max: 28 },
        { key: "kicker", type: "text", label: "Line above it", placeholder: "You're invited to our", max: 40 },
        { key: "nameA", type: "text", label: "Hosted by", placeholder: "Riya & Kabir", max: 30 },
        { key: "photo", type: "image", label: "Photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own." },
        { key: "caption", type: "text", label: "Under the photo", placeholder: "Same people, new year", max: 32 },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Starts at" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "Our rooftop", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "14 Carter Road, Bandra West\nMumbai", max: 100 },
      ],
    },
    {
      title: "Good to know",
      fields: [
        { key: "details", type: "textarea", label: "Details, one per line", placeholder: "Dress code: something that shines\nDinner from 9", max: 180, hint: "Up to 4 short lines." },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Don't let us count alone", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    title: "New Year's Eve",
    kicker: "You're invited to our",
    nameA: "Riya & Kabir",
    photo: null,
    caption: "Same people, new year",
    weddingDate: "2026-12-31", // the real date of every such party, so it is not treated as a sample (lib/inviteDetails.ts)
    weddingTime: "20:30",
    venueName: "Our rooftop",
    venueAddress: "Carter Road, Bandra West\nMumbai",
    details: "Dress code: something that shines\nDinner from 9, dancing till late\nCountdown on the roof at 11:59",
    closingLine: "Don't let us count alone",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/new-year").then((m) => m.newYearParty));

export const newYearResolutions = drawnLater({
  id: "new-year-resolutions",
  name: "My Resolutions",
  tagline: "Your New Year resolutions write themselves in a diary at sunrise, then comes the honest version",
  tags: ["New Year", "Resolutions", "Fun"],
  categories: ["new-year"],
  communities: ["modern"],
  isNew: true,
  poster: "names",
  fonts: { display: BODONI, script: "var(--f-caveat)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sunrise", name: "Sunrise", ink: "#2B2350", soft: "#51477A", accent: "#A82F3C", bg: "#FFD9B0", bg2: "#F2B7AE", line: "#A82F3C" },
    { id: "mint", name: "Fresh Mint", ink: "#163F3A", soft: "#3A6660", accent: "#1F6F66", bg: "#E7F1D2", bg2: "#B7DFD0", line: "#1F6F66" },
    { id: "lilac", name: "Lilac Sky", ink: "#2F1B5C", soft: "#5A4488", accent: "#5A2F9A", bg: "#FFD5C4", bg2: "#D9A3CC", line: "#5A2F9A" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + ")", display: "grid", placeItems: "center" }}>
      <svg width="46" height="54" viewBox="0 0 92 108" fill="none" stroke={p.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 8H82V100H10Z M24 34L31 41L42 26 M52 35H70 M24 62L31 69L42 54 M52 63H70" />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "Yours",
      fields: [
        { key: "nameA", type: "text", label: "Your name", placeholder: "Riya", max: 24 },
        { key: "year", type: "text", label: "Year", placeholder: "2027", max: 4 },
        { key: "list", type: "textarea", label: "Resolutions, one per line", placeholder: "Read 12 books\nCall Maa every Sunday", max: 220, hint: "Up to 6. Short ones look best." },
      ],
    },
    {
      title: "The honest version",
      fields: [
        { key: "honestTitle", type: "text", label: "Title", placeholder: "What will really happen", max: 28 },
        { key: "honest", type: "textarea", label: "One per line", placeholder: "Buy 12 books", max: 220, hint: "Leave it empty to skip this page." },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "title", type: "text", label: "Opening line", placeholder: "This year, I mean it", max: 36 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Ask me again in December", max: 40 },
      ],
    },
  ],
  defaults: {
    nameA: "Riya",
    year: "2027",
    list: "Read 12 books\nWake up at 6\nCall Maa every Sunday\nSave before I spend\nLess phone, more people",
    honestTitle: "What will really happen",
    honest: "Buy 12 books\nWake up at 6, once\nMaa will call first\nSale on shoes\nPost this list online",
    title: "This year, I mean it",
    closingLine: "Ask me again in December",
  },
}, () => import("./art/new-year").then((m) => m.newYearResolutions));
