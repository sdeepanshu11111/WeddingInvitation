import React from "react";
import { drawnLater } from "./art";

const ML = "var(--f-malayalam)";
/** The Malayalam lines, the same words as Kerala Vivaham (kerala-vivaham.tsx). */
const W_ = { title: "വിവാഹ ക്ഷണക്കത്ത്", muhurtham: "മുഹൂർത്തം", venue: "വേദി", invite: "താങ്കളുടെ സാന്നിധ്യം\nസാദരം പ്രതീക്ഷിക്കുന്നു", closing: "സ്വാഗതം" };

/* The drawing is in art/kayal-kalyanam.tsx, downloaded when the design is shown (see art.ts). */

export const kayalKalyanam = drawnLater({
  id: "kayal-kalyanam",
  name: "Kayal Kalyanam",
  tagline: "A Kerala wedding on the backwaters: rain clears over a nalukettu house, you arrive by canoe, the date is laid in flowers",
  tags: ["Kerala", "Malayalam", "Illustrated"],
  categories: ["wedding"],
  communities: ["south-indian", "hindu"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-fraunces), var(--f-malayalam)", script: ML, body: "var(--f-marcellus), var(--f-malayalam)" },
  palettes: [
    { id: "mazha", name: "Fresh Rain", ink: "#FFFBEA", soft: "#E8F0CC", accent: "#FFDF8C", bg: "#17694A", bg2: "#0A3F30", line: "#EBCB6E" },
    { id: "asthamayam", name: "Sunset Coral", ink: "#FFF7EA", soft: "#FFE0CC", accent: "#FFE29A", bg: "#B23A47", bg2: "#6B1B38", line: "#FFCB86" },
    { id: "nilavu", name: "Night Lamps", ink: "#F5F9FA", soft: "#C9DCE4", accent: "#FFD982", bg: "#0D2A54", bg2: "#061633", line: "#D6B86C" },
    { id: "kasavu", name: "Kasavu Morning", ink: "#3E2A12", soft: "#6E5230", accent: "#8E5F06", bg: "#FDF4DF", bg2: "#F3DFB2", line: "#BE932A" },
  ],
  thumb: (p, label) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 70%," + p.line + ")", display: "grid", placeItems: "center", color: p.accent, fontFamily: label?.font ?? ML, fontSize: 22, lineHeight: 1 }}>{label?.text ?? "വിവാഹം"}</div>
  ),
  groups: [
    { title: "Titles", fields: [
      { key: "headerText", type: "text", label: "Title", placeholder: W_.title, max: 30 },
      { key: "kicker", type: "text", label: "Line under the title", placeholder: "Wedding Invitation", max: 34 },
    ] },
    { title: "The couple", fields: [
      { key: "groomTitle", type: "text", label: "Before the groom's name", placeholder: "", max: 16 },
      { key: "groomName", type: "text", label: "Groom", placeholder: "Rohith", max: 22 },
      { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "S/o Sri. G. Raveendran Nair & Smt. Ambika", max: 60 },
      { key: "brideTitle", type: "text", label: "Before the bride's name", placeholder: "", max: 16 },
      { key: "brideName", type: "text", label: "Bride", placeholder: "Devika", max: 22 },
      { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "D/o Sri. K. Unnikrishnan & Smt. Shobha", max: 60 },
      { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It gets a scene of its own, framed in kasavu between two palms." },
      { key: "inviteLine", type: "textarea", label: "Invitation line", placeholder: W_.invite, max: 90 },
    ] },
    { title: "Muhurtham & venue", fields: [
      { key: "muhurthamLabel", type: "text", label: "Heading", placeholder: W_.muhurtham, max: 24 },
      { key: "weddingDate", type: "date", label: "Date" },
      { key: "weddingTime", type: "time", label: "Time" },
      { key: "venueLabel", type: "text", label: "Venue heading", placeholder: W_.venue, max: 20 },
      { key: "venueName", type: "text", label: "Venue", placeholder: "Kayalveedu Mandapam", max: 40 },
      { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Lake Road, Kumarakom\nKottayam", max: 100 },
    ] },
    { title: "Sign-off", fields: [
      { key: "closingLine", type: "text", label: "Closing word", placeholder: W_.closing, max: 30 },
      { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
    ] },
  ],
  defaults: {
    headerText: W_.title,
    kicker: "Wedding Invitation",
    groomTitle: "",
    groomName: "Rohith",
    groomParents: "S/o Sri. G. Raveendran Nair & Smt. Ambika",
    brideTitle: "",
    brideName: "Devika",
    brideParents: "D/o Sri. K. Unnikrishnan & Smt. Shobha",
    photo: null,
    inviteLine: W_.invite,
    muhurthamLabel: W_.muhurtham,
    weddingDate: "2028-01-23",
    weddingTime: "10:30",
    venueLabel: W_.venue,
    venueName: "Kayalveedu Mandapam",
    venueAddress: "Lake Road, Kumarakom\nKottayam",
    closingLine: W_.closing,
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/kayal-kalyanam").then((m) => m.art));
