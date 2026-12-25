/* Home page, "For your guests": the three things a guest can do on every invitation and its wedding page, in words. It was a phone the
   visitor played with (flowers, a quiz, an RSVP form) until 2026-12-25, when the owner had the flowers and blessings
   switched off for every invite. What is left is buttons that open a calendar, a map and WhatsApp: a demo of them could
   only pretend, so this says them plainly. Nothing here looks like a button, because nothing here can be tapped.
   Keep it true to SceneActions (app/e/[slug]/Interactive.tsx), components/wedding/WeddingPage.tsx and lib/rsvp.ts. */

const ICON = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const POINTS = [
  {
    title: "Save the date",
    text: "Add to calendar puts the day, time and place of each function in their phone.",
    icon: (
      <svg {...ICON} aria-hidden>
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    title: "Find the venue",
    text: "Directions opens each place in Google Maps, so nobody has to call and ask the way.",
    icon: (
      <svg {...ICON} aria-hidden>
        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: "Say they're coming",
    text: "Add your mobile number and the RSVP button opens WhatsApp with their reply ready to send.",
    icon: (
      <svg {...ICON} aria-hidden>
        <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z" />
        <path d="M8.5 12l2.4 2.4 4.6-4.8" />
      </svg>
    ),
  },
];

export function GuestPoints() {
  return (
    <>
      <ul className="gpoints">
        {POINTS.map((p) => (
          <li key={p.title}>
            <span className="gpoints-i">{p.icon}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ul>
      <p className="gpoints-more">All of it stays on the wedding page under your invitation: guests open the same link again and find the time and the place. If you like, you can also ask your guests one question about the two of you. They tap an answer and see if they got it right.</p>
    </>
  );
}
