import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/chapel-bells.tsx, downloaded when the design is shown (see art.ts). */

export const chapelBells = drawnLater({
  id: "chapel-bells",
  name: "Chapel Bells",
  tagline: "An old white church by the sea: the bells swing, doves fly up, the doors open, and the date lights up in the rose window",
  tags: ["Church", "Christian", "Illustrated"],
  categories: ["wedding"],
  communities: ["christian"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-cormorant)", script: "var(--f-cormorant)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "sagar", name: "Sea Morning", ink: "#FFFDF4", soft: "#DDEFE6", accent: "#FFE09A", bg: "#1B6F6C", bg2: "#06323A", line: "#F0C66E" },
    { id: "gulab", name: "Dusk Rose", ink: "#FFF8F2", soft: "#FBDDD8", accent: "#FFDDA0", bg: "#8A3A58", bg2: "#3A1734", line: "#F3BE86" },
    { id: "raat", name: "Candle Night", ink: "#F8FAFF", soft: "#CDD8EE", accent: "#FFD995", bg: "#16305F", bg2: "#060B20", line: "#E0B66C" },
    { id: "sage", name: "White & Sage", ink: "#22352A", soft: "#4E6353", accent: "#7A5A1A", bg: "#F4F7EE", bg2: "#D9E6D6", line: "#A68B45" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 65%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="50" height="60" viewBox="0 0 100 120" fill={p.accent}><path d="M47 4H53V12H61V18H53V28C64 32 72 40 78 54V116H60V92A10 10 0 0 0 40 92V116H22V54C28 40 36 32 47 28V18H39V12H47ZM50 46A12 12 0 1 0 50 70A12 12 0 1 0 50 46Z" fillRule="evenodd" /></svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride's name", placeholder: "Riya", max: 22 },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Mr. & Mrs. Francis Pereira", max: 56 },
        { key: "groomName", type: "text", label: "Groom's name", placeholder: "Nathan", max: 22 },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Mr. & Mrs. Mathew Kurian", max: 56 },
        { key: "photo", type: "image", label: "Couple photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, in a church-window arch with white roses." },
      ],
    },
    {
      title: "Opening",
      fields: [
        { key: "kicker", type: "text", label: "Opening line", placeholder: "Together with their families", max: 40 },
        { key: "invitation", type: "textarea", label: "Invitation", placeholder: "request the honour of your presence\nat the Holy Matrimony of", max: 100 },
      ],
    },
    {
      title: "Verse",
      fields: [
        { key: "showVerse", type: "toggle", label: "Show a verse" },
        { key: "verse", type: "textarea", label: "Verse", placeholder: "Love is patient, love is kind.", max: 160, hint: "One line per row" },
        { key: "verseRef", type: "text", label: "Reference", placeholder: "1 Corinthians 13:4, 7", max: 36 },
      ],
    },
    {
      title: "The ceremony",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Church", placeholder: "Church of Our Lady of the Sea", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Beach Road\nGoa", max: 100 },
      ],
    },
    {
      title: "Reception",
      fields: [
        { key: "showReception", type: "toggle", label: "Include reception" },
        { key: "receptionDate", type: "date", label: "Reception date" },
        { key: "receptionTime", type: "time", label: "Reception time" },
        { key: "receptionVenue", type: "text", label: "Reception venue", placeholder: "The Palm Lawns", max: 40 },
      ],
    },
    {
      title: "Sign-off",
      fields: [
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Your presence will be our greatest blessing", max: 56 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Riya",
    brideParents: "Daughter of Mr. & Mrs. Francis Pereira",
    groomName: "Nathan",
    groomParents: "Son of Mr. & Mrs. Mathew Kurian",
    photo: null,
    kicker: "Together with their families",
    invitation: "request the honour of your presence\nat the Holy Matrimony of",
    showVerse: true,
    verse: "Love is patient, love is kind.\nIt always protects, always trusts,\nalways hopes, always perseveres.",
    verseRef: "1 Corinthians 13:4, 7",
    weddingDate: "2028-01-08",
    weddingTime: "10:30",
    venueName: "Church of Our Lady of the Sea",
    venueAddress: "Beach Road\nGoa",
    showReception: true,
    receptionDate: "2028-01-08",
    receptionTime: "19:00",
    receptionVenue: "The Palm Lawns",
    closingLine: "Your presence will be our greatest blessing",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/chapel-bells").then((m) => m.art));
