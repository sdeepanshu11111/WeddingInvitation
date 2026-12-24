import React from "react";
import { drawnLater } from "./art";

/* The drawing is in art/mehendi-bagh.tsx, downloaded when the design is shown (see art.ts). */

export const mehendiBagh = drawnLater({
  id: "mehendi-bagh",
  name: "Mehendi Bagh",
  tagline: "Two open hands on which the henna draws itself, in a garden at dusk where the lanterns come on one by one",
  tags: ["Mehendi", "Illustrated", "Garden", "Henna"],
  categories: ["mehendi"],
  communities: ["hindu", "muslim", "sikh"],
  isNew: true,
  poster: "names",
  fonts: { display: "var(--f-rozha)", script: "var(--f-vibes), var(--f-rozha)", body: "var(--f-marcellus)" },
  palettes: [
    { id: "bagh", name: "Garden & Marigold", ink: "#FFF8E6", soft: "#E5E7C6", accent: "#FFCB57", bg: "#16543D", bg2: "#07281F", line: "#E9BE5A" },
    { id: "shaam", name: "Plum Dusk", ink: "#FFF6EC", soft: "#F5D6DC", accent: "#FFC876", bg: "#5E2157", bg2: "#1C0C36", line: "#F0A56B" },
    { id: "jheel", name: "Teal & Coral", ink: "#FFF9EF", soft: "#D3E9E4", accent: "#FFBE93", bg: "#0E5F69", bg2: "#03262F", line: "#F5A383" },
    { id: "subah", name: "Mint & Rose", ink: "#1E4437", soft: "#416556", accent: "#B4265A", bg: "#E6F6EA", bg2: "#FBD9D0", line: "#C76A86" },
  ],
  thumb: (p) => (
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg," + p.bg2 + "," + p.bg + " 65%," + p.line + ")", display: "grid", placeItems: "center" }}>
      <svg width="32" height="58" viewBox="-330 -930 540 1010">
        <g fill={p.accent}>
          <path d="M-60 50C-87 49 -93 48 -100 46C-107 44 -99 49 -100 40C-100 31 -100 8 -103 -10C-106 -28 -110 -50 -117 -66C-124 -82 -134 -94 -144 -108C-153 -122 -164 -134 -174 -148C-183 -162 -198 -176 -201 -192C-204 -208 -200 -224 -194 -244C-188 -264 -172 -291 -166 -310C-160 -329 -159 -343 -157 -360C-155 -377 -155 -397 -155 -410C-155 -423 -163 -427 -157 -440C-151 -453 -133 -477 -121 -486C-109 -495 -97 -488 -84 -492C-71 -496 -55 -507 -41 -508C-27 -509 -12 -502 2 -500C16 -498 30 -500 43 -496C56 -492 70 -482 82 -474C94 -466 104 -460 114 -448C124 -436 134 -421 140 -404C146 -387 148 -369 150 -345C152 -321 152 -293 150 -262C148 -230 142 -190 136 -156C130 -122 118 -84 112 -60C107 -36 105 -27 103 -10C101 7 101 31 100 40C100 49 107 44 100 46C93 48 87 49 60 50C33 51 -33 51 -60 50Z" />
          <path d="M24 45C35 38 41 15 44 0C47 -15 44 -30 43 -45C42 -61 39 -78 38 -94C37 -110 38 -127 36 -142C34 -157 30 -171 28 -185C26 -198 26 -211 24 -221C22 -232 20 -240 17 -247C15 -254 11 -261 7 -265C3 -270 -1 -274 -5 -277C-9 -280 -13 -281 -17 -282C-20 -283 -23 -284 -26 -284C-29 -284 -31 -283 -34 -282C-37 -281 -41 -280 -44 -277C-47 -274 -51 -270 -53 -265C-55 -261 -56 -254 -57 -247C-57 -240 -57 -232 -55 -221C-54 -211 -51 -198 -50 -185C-49 -171 -50 -157 -49 -142C-48 -127 -44 -110 -44 -94C-43 -78 -45 -61 -45 -45C-45 -30 -47 -15 -44 0C-41 15 -36 38 -25 45C-14 53 12 53 24 45Z" transform="translate(-164 -214) rotate(-29)" />
          <path d="M22 59C31 49 36 20 39 0C41 -20 39 -39 39 -59C39 -80 37 -101 37 -122C37 -143 40 -165 40 -185C40 -205 39 -223 39 -240C39 -258 42 -275 42 -289C42 -302 42 -312 41 -322C41 -331 39 -339 37 -346C35 -352 31 -357 28 -361C26 -364 22 -366 20 -368C17 -369 15 -370 12 -370C9 -370 7 -369 4 -368C1 -366 -2 -364 -5 -361C-9 -357 -13 -352 -16 -346C-19 -339 -21 -331 -23 -322C-25 -312 -26 -302 -27 -289C-28 -275 -28 -258 -29 -240C-30 -223 -33 -205 -34 -185C-35 -165 -34 -143 -34 -122C-35 -101 -37 -80 -38 -59C-39 -39 -41 -20 -38 0C-36 20 -31 49 -21 59C-11 69 12 69 22 59Z" transform="translate(-121 -456) rotate(-8)" />
          <path d="M22 67C32 56 37 22 40 0C43 -22 40 -44 40 -67C39 -90 37 -114 37 -138C37 -162 39 -187 39 -209C39 -231 37 -252 36 -272C36 -291 38 -311 38 -326C38 -341 38 -353 36 -364C35 -374 33 -383 30 -391C28 -398 24 -403 21 -408C18 -412 15 -414 12 -415C9 -417 7 -418 4 -418C1 -418 -1 -417 -4 -415C-7 -414 -10 -412 -14 -408C-17 -403 -21 -398 -23 -391C-26 -383 -28 -374 -30 -364C-32 -353 -33 -341 -33 -326C-34 -311 -32 -291 -33 -272C-34 -252 -36 -231 -37 -209C-37 -187 -36 -162 -36 -138C-37 -114 -39 -90 -39 -67C-40 -44 -42 -22 -39 0C-36 22 -32 56 -22 67C-11 78 12 78 22 67Z" transform="translate(-41 -482) rotate(-2)" />
          <path d="M21 62C30 52 35 21 38 0C40 -21 38 -40 37 -62C37 -83 35 -105 34 -127C34 -149 35 -172 35 -193C34 -214 31 -233 31 -251C30 -269 31 -287 30 -301C30 -315 29 -326 27 -336C25 -346 23 -354 20 -361C18 -368 14 -373 11 -376C8 -380 4 -382 2 -384C-1 -385 -3 -386 -6 -386C-8 -386 -11 -385 -13 -384C-16 -382 -19 -380 -22 -376C-25 -373 -28 -368 -31 -361C-33 -354 -35 -346 -36 -336C-37 -326 -37 -315 -37 -301C-37 -287 -35 -269 -35 -251C-36 -233 -37 -214 -37 -193C-37 -172 -35 -149 -35 -127C-36 -105 -37 -83 -38 -62C-38 -40 -40 -21 -37 0C-35 21 -30 52 -21 62C-11 72 11 72 21 62Z" transform="translate(40 -472) rotate(4)" />
          <path d="M17 49C25 41 29 16 32 0C34 -16 32 -32 31 -49C31 -65 29 -83 28 -100C27 -117 28 -136 27 -152C26 -168 23 -183 22 -198C21 -212 21 -226 20 -237C19 -248 18 -257 16 -264C14 -272 12 -279 9 -284C7 -290 3 -293 1 -296C-2 -299 -5 -301 -7 -302C-10 -303 -12 -304 -14 -304C-16 -304 -18 -303 -20 -302C-22 -301 -25 -299 -27 -296C-29 -293 -32 -290 -34 -284C-35 -279 -36 -272 -37 -264C-38 -257 -37 -248 -37 -237C-36 -226 -34 -212 -34 -198C-33 -183 -34 -168 -34 -152C-33 -136 -31 -117 -31 -100C-30 -83 -32 -65 -32 -49C-32 -32 -34 -16 -31 0C-29 16 -26 41 -18 49C-10 57 9 57 17 49Z" transform="translate(114 -428) rotate(12)" />
        </g>
        <path d="M-7 -291Q-28 -344 -2 -382Q25 -344 3 -291M11 -289Q25 -344 69 -359Q67 -312 20 -283M25 -276Q67 -312 112 -299Q84 -262 28 -266M28 -258Q84 -262 112 -225Q67 -212 25 -248M20 -241Q67 -212 69 -165Q25 -180 11 -235M3 -232Q25 -180 -2 -142Q-28 -180 -7 -232M-15 -235Q-28 -180 -72 -165Q-71 -212 -24 -241M-28 -248Q-71 -212 -116 -225Q-88 -262 -32 -258M-32 -266Q-88 -262 -116 -299Q-71 -312 -28 -276M-24 -283Q-71 -312 -72 -359Q-28 -344 -15 -289" fill={p.bg2} />
      </svg>
    </div>
  ),
  groups: [
    {
      title: "The couple",
      fields: [
        { key: "brideName", type: "text", label: "Bride", placeholder: "Naina", max: 22, hint: "Her name and initial are drawn into the henna. One name alone works too." },
        { key: "groomName", type: "text", label: "Groom", placeholder: "Kabir", max: 22 },
        { key: "photo", type: "image", label: "Your photo", ratio: "3 / 4", hint: "Optional. It hangs from the tree in a frame of leaves." },
        { key: "brideParents", type: "text", label: "Bride's parents", placeholder: "Daughter of Mrs & Mr Malhotra", max: 60, hint: "Optional. Parents get a scene of their own." },
        { key: "groomParents", type: "text", label: "Groom's parents", placeholder: "Son of Mrs & Mr Sethi", max: 60 },
      ],
    },
    {
      title: "When & where",
      fields: [
        { key: "weddingDate", type: "date", label: "Date" },
        { key: "weddingTime", type: "time", label: "Time" },
        { key: "venueName", type: "text", label: "Venue", placeholder: "The Mango Garden", max: 40 },
        { key: "venueAddress", type: "textarea", label: "Address", placeholder: "Chhatarpur, New Delhi", max: 100 },
        { key: "dressCode", type: "text", label: "Dress code", placeholder: "Greens, yellows & flowers", max: 40 },
      ],
    },
    {
      title: "Words",
      fields: [
        { key: "hostLine", type: "text", label: "Hosts' line", placeholder: "The Malhotra family invites you to", max: 48 },
        { key: "title", type: "text", label: "Title", placeholder: "Mehendi", max: 18 },
        { key: "localTitle", type: "text", label: "Title in your script", placeholder: "मेहंदी", max: 16 },
        { key: "inviteLine", type: "text", label: "Invitation line", placeholder: "An evening of henna, songs & sweets", max: 60 },
        { key: "closingLine", type: "text", label: "Closing line", placeholder: "Come, get your hands painted", max: 48 },
        { key: "rsvp", type: "text", label: "RSVP", placeholder: "RSVP · name · mobile number", max: 60, hint: "A mobile number here becomes an \"RSVP on WhatsApp\" button for guests." },
      ],
    },
  ],
  defaults: {
    brideName: "Naina",
    groomName: "Kabir",
    photo: null,
    brideParents: "",
    groomParents: "",
    weddingDate: "2027-12-03",
    weddingTime: "17:00",
    venueName: "The Mango Garden",
    venueAddress: "Chhatarpur, New Delhi",
    dressCode: "Greens, yellows & flowers",
    hostLine: "The Malhotra family invites you to",
    title: "Mehendi",
    localTitle: "मेहंदी",
    inviteLine: "An evening of henna, songs & sweets",
    closingLine: "Come, get your hands painted",
    rsvp: "", // no sample number: a mobile here becomes a live "RSVP on WhatsApp" button for guests
  },
}, () => import("./art/mehendi-bagh").then((m) => m.art));
