"use client";
import React, { useEffect, useMemo, useState } from "react";
import type { Project } from "@/lib/types";
import { countdownText, daysUntil, googleCalendarUrl, mapsUrl, type InviteEvent } from "@/lib/inviteDetails";
import { allEvents } from "@/lib/weddingPage";
import { track } from "@/lib/analytics";
import { replyByText, rsvpSetup } from "@/lib/rsvp";
import { RsvpButtons } from "./Rsvp";

/* The card a guest sees when the invite ends: each function with "Add to calendar" and "Directions", an
   RSVP (lib/rsvp.ts: WhatsApp buttons or the RSVP form, as the couple chose), a countdown, and "Watch again".
   Everything comes from the invite's own fields (lib/inviteDetails.ts). */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function when(ev: InviteEvent) {
  const [y, m, d] = ev.date.split("-").map(Number);
  const wd = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  let s = wd + ", " + d + " " + MONTHS[m - 1];
  if (ev.time) {
    const h = +ev.time.slice(0, 2);
    s += " · " + (((h + 11) % 12) + 1) + ":" + ev.time.slice(3) + " " + (h < 12 ? "AM" : "PM");
  }
  return s;
}

const CalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);
const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export function GuestDetails({ project, title, name, onReplay, onRsvp }: { project: Project; title: string; name?: string; onReplay: () => void; onRsvp: () => void }) {
  const events = useMemo(() => allEvents(project), [project]);
  const setup = useMemo(() => rsvpSetup(project), [project]);
  const next = events.find((e) => daysUntil(e.date) >= 0);
  const rsvp = events.length && !next ? null : setup; // all over: nobody is asked to reply
  const [byText, setByText] = useState("");
  useEffect(() => setByText(replyByText(rsvp?.by)), [rsvp]);
  const [ios, setIos] = useState(false);
  const [link, setLink] = useState("");
  const [small, setSmall] = useState(false); // tucked away, so the last scene can be read
  useEffect(() => {
    // iPhones add an .ics straight into Apple Calendar; everyone else gets Google Calendar.
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));
    setLink(window.location.origin + "/e/" + (name ?? ""));
  }, [name]);

  const countdown = next ? countdownText(daysUntil(next.date)) : "";
  const calHref = (i: number) => (ios && name ? "/e/" + name + "/calendar.ics" : googleCalendarUrl(events[i], title, link));

  // Tucked away: the details pill, and Watch again beside it (owner, 2026-11-23: with the card closed there was no
  // way to replay the invite).
  if (small)
    return (
      <div className="gd-mini" onClick={(e) => e.stopPropagation()}>
        <button className="gd-pill" onClick={() => setSmall(false)}>
          <CalIcon /> {events.length || rsvp ? "Event details" + (rsvp ? " & RSVP" : "") : "Show card"}
        </button>
        <button className="gd-pill" onClick={onReplay}>
          ↻ Watch again
        </button>
      </div>
    );
  return (
    <div className="gd" onClick={(e) => e.stopPropagation()}>
      <div className="gd-head">
        <b>{title}</b>
        {countdown ? <span className="gd-count">{countdown}</span> : null}
        <button className="gd-x" onClick={() => setSmall(true)} aria-label="Hide details">
          ✕
        </button>
      </div>
      {events.length ? (
        <div className="gd-list">
          {events.map((ev, i) => (
            <div className="gd-ev" key={i}>
              <div className="gd-when">
                <b>{ev.name}</b>
                <span>{when(ev)}</span>
                {ev.venue ? <span className="gd-venue">{ev.venue}</span> : null}
              </div>
              <div className="gd-acts">
                {daysUntil(ev.date) < 0 ? null : (
                  <a className="gd-btn" href={calHref(i)} target="_blank" rel="noopener" onClick={() => track("guest_action_clicked", { action: "calendar" })} aria-label={"Add " + ev.name + " to calendar"}>
                    <CalIcon />
                    <span>Calendar</span>
                  </a>
                )}
                {ev.venue || ev.address ? (
                  <a className="gd-btn" href={mapsUrl(ev)} target="_blank" rel="noopener" onClick={() => track("guest_action_clicked", { action: "directions" })} aria-label={"Directions to " + (ev.venue ?? ev.name)}>
                    <PinIcon />
                    <span>Directions</span>
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {byText ? <div className="gd-by">{byText}</div> : null}
      <div className="gd-foot">
        {rsvp ? <RsvpButtons setup={rsvp} name={name} next={next} when={next ? when(next).split(" · ")[0] : undefined} onForm={onRsvp} /> : null}
        <button className="btn gd-replay" onClick={onReplay}>
          ↻ Watch again
        </button>
      </div>
    </div>
  );
}
