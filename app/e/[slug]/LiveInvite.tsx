"use client";
import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { suspendForArt } from "@/components/Drawn";
import { Frame, Stage } from "@/components/Frame";
import { SIZES, buildTimeline, inviteDate } from "@/lib/project";
import { getTemplate } from "@/lib/templates";
import { guestOn, type Orientation, type Project } from "@/lib/types";
import { sceneForField } from "@/lib/fieldScene";
import { LEADS } from "@/lib/features";
import { claimPack, packFor } from "@/lib/pack";
import { inviteId, startAnalytics, track, isInternal } from "@/lib/analytics";
import { BRAND } from "@/lib/brand";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Confetti } from "@/components/Celebrate";
import { normalizeEmail, normalizePhone, rememberContact, savedEmail, savedPhone, typingPhone } from "@/lib/contact";
import { ownerKeyFor, takeJustCreated } from "@/lib/owner";
import { countdownText, daysUntil, googleCalendarUrl, inviteDetails, mapsUrl } from "@/lib/inviteDetails";
import { rsvpSetup, quickMessage, waLink } from "@/lib/rsvp";
import { pageName, pageOn, pageWorth } from "@/lib/weddingPage";
import type { WeddingPageProps } from "@/components/wedding/WeddingPage";
import { QUIZ_ASK, QUIZ_ID, QUIZ_REVEAL, quizOf } from "@/lib/quiz";
import { nextInvites } from "@/lib/nextInvites";
import { GuestDetails } from "./GuestDetails";
import { occasionOf } from "@/lib/occasion";
import { Envelope, OPEN_MS, PersonalLink, QuizAsk, SceneActions, ScratchCard, useCountdown, useGreeting, type SceneAction } from "./Interactive";
import { PayPanel, PaySheet, focusSheet, setPayParam, sheetKeys, usePayment, type Payment } from "./PaySheet";
import { RsvpSheet, RsvpSummary } from "./Rsvp";

/* The guest's view of a live share: the same <Frame/> as the editor, driven by
   a rAF clock. It opens on a "tap to open" cover, because browsers only allow
   music to start after a tap.

   The couple who made the link land here 3 seconds after "Get link" in the studio. Their browser holds the link's
   owner key (lib/owner.ts), so they get owner tools instead of the guest bar: a note on the cover, an owner bar,
   and a sheet (opened by the bar, and by itself when the invite ends) to remove the watermark, share the link and
   leave a WhatsApp number or email. The page itself stays the same static HTML for everyone (ISR): all of
   this is decided in the browser. */

type Phase = "cover" | "opening" | "playing" | "paused" | "ended";
/** How long the cover shows before the invite opens by itself. */
const AUTO_OPEN_MS = 3200;
/* The couple's clean look at their new invite (owner, 2026-11-23): PREVIEW_S seconds of playing time without the
   watermark, on their own device only (guests always get the watermark until it is paid), with a countdown at the top.
   At 0, or when the invite reaches its end first, the watermark comes on, the invite pauses and the pay sheet opens.
   An invite with a wedding page gets PREVIEW_PAGE_S, and its clock runs on the page too: they see all they would pay for.
   Seconds left are kept per link on this device (fp.preview), so a reload doesn't start it over. */
const PREVIEW_S = 30;
const PREVIEW_PAGE_S = 90;
const PREVIEW_KEY = "fp.preview";
function previewLeftFor(name: string, max: number): number {
  try {
    const v = (JSON.parse(localStorage.getItem(PREVIEW_KEY) || "{}") || {})[name];
    return typeof v === "number" ? Math.max(0, Math.min(max, v)) : max;
  } catch {
    return 0; // no storage (private mode): no preview, rather than a fresh one on every visit
  }
}
function savePreviewLeft(name: string, left: number) {
  try {
    const all = { ...(JSON.parse(localStorage.getItem(PREVIEW_KEY) || "{}") || {}), [name]: left };
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-100))));
  } catch {}
}
/** Guests who have reached the wedding page before (this device only): they come back for a time or an address, so the
    link opens on the page for them, with "Watch the invitation" on it. */
const SEEN_KEY = "fp.seen";
function seenPage(name: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem(SEEN_KEY) || "[]") as string[]).includes(name);
  } catch {
    return false;
  }
}
function markSeenPage(name: string) {
  try {
    const all = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]") as string[];
    if (!all.includes(name)) localStorage.setItem(SEEN_KEY, JSON.stringify([...all, name].slice(-100)));
  } catch {}
}
/** This visit opens on the page: a guest who has been there. Never the couple, whose visit is about how the invite looks. */
const comesBack = (name?: string) => !!name && !ownerKeyFor(name) && seenPage(name);
/* The cover is in the HTML, so a guest who comes back saw it flash before the page opened over it. This runs before the first
   paint and hides it (the style is switched on; ReturnGate). Switched off again once the page is open, or after 8 s if our
   code never arrives. */
const GATE = "wp-back";
const gateOff = () => document.getElementById(GATE)?.setAttribute("media", "not all");
function ReturnGate({ name }: { name: string }) {
  const js =
    "try{var n=" + JSON.stringify(name).replace(/</g, "\\u003c") + ",s=document.getElementById('" + GATE + "');" +
    "if(JSON.parse(localStorage.getItem('" + SEEN_KEY + "')||'[]').includes(n)&&!(JSON.parse(localStorage.getItem('fp.owned')||'{}')||{})[n]){" +
    "s.media='all';setTimeout(function(){s.media='not all'},8000)}}catch(e){}";
  return (
    <>
      <style id={GATE} media="not all" suppressHydrationWarning>
        {".guest-ui{background:#f8f1e4!important}.guest-cover{display:none!important}"}
      </style>
      <script dangerouslySetInnerHTML={{ __html: js }} />
    </>
  );
}
/** useLayoutEffect in the browser; a plain effect on the server, where layout effects only log a warning. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** The page's code could not draw this invite: the card at the end stands in, instead of an error for every guest. */
class PageGuard extends React.Component<{ onFail: () => void; children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}
/** Everything under an open page or sheet: no focus, no clicks, not read out. (React 18 has no `inert` prop yet.) */
const inert = (on: boolean) => (on ? ({ inert: "" } as {}) : {});
/** A box on the page has the focus, so on a phone the keyboard is up and the window's size means nothing. */
const typingNow = () => !!document.activeElement?.matches("input, textarea");
/** The scratch card is off for every invite (see scratchAt). */
const SCRATCH_OFF: boolean = true;

/** Photos decoded up front, so none appears half-loaded. */
function decodeImages(project: Project): Promise<unknown> {
  const urls: string[] = [];
  const walk = (v: any) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object" && v.kind === "image" && v.src) urls.push(v.src);
  };
  Object.values(project.data).forEach(walk);
  return Promise.all(
    urls.map((u) => {
      const im = new Image();
      im.src = u;
      return im.decode().catch(() => null);
    })
  );
}

/**
 * Lays out every scene once, invisibly, as it looks when all its text is in.
 * The browser then fetches exactly the font files (and script subsets) this
 * invite uses, instead of all ~170 faces the app ships (about 2.4 MB), and no
 * frame of the real playback shows a fallback font.
 */
function Warmup({ tl, project, o, onReady }: { tl: ReturnType<typeof buildTimeline>; project: Project; o: Orientation; onReady: () => void }) {
  useEffect(() => {
    let off = false;
    const fonts: Promise<unknown> = (document as any).fonts?.ready ?? Promise.resolve();
    // Two frames: layout has run and every needed font load has started.
    requestAnimationFrame(() => requestAnimationFrame(() => fonts.then(() => !off && onReady())));
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { W, H } = SIZES[o];
  const base = { W, H, vertical: o === "vertical", data: project.data, theme: tl.theme, deterministic: false, playing: false };
  return (
    <div aria-hidden style={{ position: "fixed", left: -4 * W, top: 0, width: W, height: H, overflow: "hidden", visibility: "hidden", pointerEvents: "none" }}>
      {tl.template.backdrop ? tl.template.backdrop({ ...base, T: tl.total / 2, total: tl.total }) : null}
      {tl.scenes.map((s) => {
        const t = Math.max(0, s.duration - (s.out?.dur ?? 0) - 1);
        return (
          <div key={s.id} style={{ position: "absolute", inset: 0 }}>
            {s.render({ ...base, t, d: s.duration, p: t / s.duration })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Free-link watermark: a faint diagonal "BRAND · PREVIEW" pattern over the whole
 * invite, a stripe across the middle and a corner badge, all always on. The soft
 * shadow keeps it visible on dark and cream templates alike; the invite stays readable.
 */
export function Watermark() {
  const mark = BRAND.toUpperCase() + " · PREVIEW";
  const shadow = "0 1px 3px rgba(0,0,0,.45)";
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: "-60%",
          transform: "rotate(-28deg)",
          display: "flex",
          flexWrap: "wrap",
          alignContent: "center",
          justifyContent: "center",
          gap: "56px 72px",
          color: "rgba(255,255,255,.2)",
          textShadow: shadow,
          fontSize: 17,
          fontWeight: 600,
          letterSpacing: "0.3em",
        }}
      >
        {Array.from({ length: 90 }, (_, i) => (
          <span key={i} style={{ whiteSpace: "nowrap" }}>
            {mark}
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          padding: "16px 12px",
          background: "rgba(0,0,0,.55)",
          color: "#fff",
          textAlign: "center",
          fontSize: 14,
          letterSpacing: "0.3em",
          whiteSpace: "nowrap",
        }}
      >
        PREVIEW · {BRAND.toUpperCase()}
      </div>
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          padding: "6px 11px",
          borderRadius: 99,
          background: "rgba(0,0,0,.55)",
          color: "#fff",
          fontSize: 11,
          letterSpacing: "0.12em",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      >
        PREVIEW · {BRAND}
      </div>
    </div>
  );
}

/** The same watermark over the wedding page: always there while they scroll, and without the stripe across the middle or
    the badge, which would lie on the menu or on the very time and address a guest came for. */
function PageMark() {
  return (
    <div className="wp-mark" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => (
        <span key={i}>{BRAND.toUpperCase()} · PREVIEW</span>
      ))}
    </div>
  );
}

/** price: rupees still due to remove the watermark (the design's price, or the difference after an upgrade).
    free: a free design (no watermark, nothing to pay): its guests get the "Make your own invitation" link. */
type InviteProps = { project: Project; title: string; name?: string; watermark?: boolean; price?: number; free?: boolean };

/** Suspends until the design's drawing is loaded (lib/templates/art.ts): the server waits for it, so the cover is in the
    HTML, and the browser keeps showing that cover until its own copy has arrived. */
export function LiveInvite(props: InviteProps) {
  const { name, project } = props;
  return (
    <>
      {name && pageOn(project) && pageWorth(project) ? <ReturnGate name={name} /> : null}
      <Suspense fallback={null}>
        <Invite {...props} />
      </Suspense>
    </>
  );
}

function Invite({ project, title, name, watermark = false, price = 0, free = false }: InviteProps) {
  suspendForArt(getTemplate(project.templateId));
  const [phase, setPhase] = useState<Phase>("cover");
  const [leaving, setLeaving] = useState(false); // the cover is fading into the invite (after the envelope opened)
  const [o, setO] = useState<Orientation>(project.orientation);
  const [T, setT] = useState(0);
  const [muted, setMuted] = useState(false);
  // Opened by itself (no tap), the music starts muted, which browsers allow, and in step with the story; the first touch
  // anywhere (or "Tap for music") turns the sound on. Browsers refuse sound before the visitor has touched the page.
  const [soundLocked, setSoundLocked] = useState(false);
  const unlockSound = () => {
    if (!soundLocked) return;
    setSoundLocked(false);
    const a = audio.current;
    if (a) {
      a.muted = muted;
      a.play().catch(() => {});
    }
  };
  const audio = useRef<HTMLAudioElement | null>(null);
  const wantMusic = useRef(false);
  const images = useRef<Promise<unknown> | null>(null);
  const [warming, setWarming] = useState(false);
  const fonts = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  if (!fonts.current) {
    let resolve = () => {};
    const promise = new Promise<void>((r) => (resolve = r));
    fonts.current = { promise, resolve };
  }

  const tl = useMemo(() => buildTimeline({ ...project, orientation: o }), [project, o]);
  const { theme, total } = tl;
  const speed = project.speed || 1;
  const music = project.music;
  const date = useMemo(() => inviteDate(project.data), [project]);
  const playing = phase === "playing";
  // Scratch card (Interactive.tsx): the clock and the music wait while the date is still under the foil.
  const [scratching, setScratching] = useState(false);
  const scratched = useRef(false);
  // The other moments that hold the story (Interactive.tsx, Rsvp.tsx): the couple's quiz
  // and the RSVP form opened from a scene.
  const [quizAsking, setQuizAsking] = useState(false);
  const quizzed = useRef(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const held = scratching || quizAsking || rsvpOpen;
  const running = playing && !held;
  const greeting = useGreeting(); // "Dear Sharma ji" from ?to= (browser only, never stored or tracked)
  // The sealed envelope is off for every invite (owner, 2026-11-23: still felt old-fashioned; the invite now opens by
  // itself, AUTO_OPEN_MS after the cover shows). The component stays in Interactive.tsx; the studio switch is gone.
  const envelope = false && guestOn(project, "envelope");
  const watched = useRef(false);
  const [paidHere, setPaidHere] = useState(false); // paid on this page: drop the watermark now, no reload needed
  const occasion = occasionOf(project.templateId); // words of its own when it is not for a wedding (lib/occasion.ts)
  const [ownerKey, setOwnerKey] = useState<string | null>(null); // set: the couple who made this link
  const [previewLeft, setPreviewLeft] = useState(0); // seconds of the couple's watermark-free preview still to run (PREVIEW_S)
  const previewing = previewLeft > 0;
  const marked = watermark && !paidHere && !previewing;
  // The wedding page (lib/weddingPage.ts): what guests scroll through once the invite has played, or at once with "Details".
  // Its code loads after the cover. If that fails (offline, a tab older than the last deploy), the card at the end stands in.
  const [page, setPage] = useState<React.ComponentType<WeddingPageProps> | null>(null);
  const [pageFailed, setPageFailed] = useState(false);
  const withPage = useMemo(() => pageOn(project) && pageWorth(project), [project]);
  const hasPage = withPage && !pageFailed;
  const [reading, setReading] = useState(false);
  const [photo, setPhoto] = useState<number | null>(null); // enlarged, over the page
  const [direct, setDirect] = useState(false); // the visit began on the page: nothing under it to go Back to
  const [shut, setShut] = useState(false); // Back from the page after the invite had ended: its last scene, two buttons
  const scroller = useRef<HTMLDivElement | null>(null);
  const failPage = useCallback(() => {
    setPageFailed(true);
    setReading(false);
    setPreviewLeft((l) => Math.min(l, PREVIEW_S));
  }, []);
  useEffect(() => {
    if (!hasPage) return;
    let off = false;
    let again: ReturnType<typeof setTimeout> | undefined;
    // Asked for twice: one lost request on a train should not cost a guest the page.
    const load = (retry: boolean) =>
      import("@/components/wedding/WeddingPage").then(
        (m) => !off && setPage(() => m.WeddingPage),
        () => {
          if (off) return;
          if (retry) again = setTimeout(() => load(false), 1500);
          else failPage();
        },
      );
    load(true);
    return () => {
      off = true;
      clearTimeout(again);
    };
  }, [hasPage, failPage]);
  useEffect(() => {
    if (!reading || page) return;
    const id = setTimeout(failPage, 12000); // no answer at all: don't leave them with a spinner
    return () => clearTimeout(id);
  }, [reading, page, failPage]);
  const previewMax = hasPage ? PREVIEW_PAGE_S : PREVIEW_S;
  const [welcome, setWelcome] = useState(false); // they just came from "Get link"
  const [sheet, setSheet] = useState(false);
  const sheetShown = useRef(false);

  // The couple's wedding pack (lib/pack.ts) covers this invite but it still has the watermark (made after the pack, or
  // the clearing failed last time): clear it now, from this phone, which holds both owner keys.
  useEffect(() => {
    if (!name || !watermark || !ownerKeyFor(name) || !packFor(name)) return;
    claimPack(name, [name]).then((c) => c.includes(name) && setPaidHere(true));
  }, [name, watermark]);

  useEffect(() => {
    const key = ownerKeyFor(name);
    const fresh = !!key && takeJustCreated(name);
    setOwnerKey(key);
    setWelcome(fresh);
    // The couple's own unpaid invite: first the watermark-free preview, if this device hasn't used it up.
    const left = key && name && watermark && price > 0 ? previewLeftFor(name, withPage ? PREVIEW_PAGE_S : PREVIEW_S) : 0;
    setPreviewLeft(left);
    // The couple coming BACK to a link that still has the watermark, preview used: show their options on the cover,
    // not only after the invite ends. (Every payment so far was started from this sheet, and half the couples never
    // reach the end.)
    const onCover = !!key && watermark && !fresh && left <= 0 && !sheetShown.current;
    if (onCover) {
      sheetShown.current = true;
      setSheet(true);
    }
    startAnalytics("guest_page", { invite_id: name && inviteId(name), template_id: project.templateId, is_watermarked: watermark, is_owner: !!key });
    if (onCover) track("owner_sheet_opened", { trigger: "cover" }); // after startAnalytics: it carries the invite's properties
  }, [name, project, watermark, price]);

  // Paying (PaySheet.tsx). `sheet` is the couple's sheet or, without the owner key, the pay sheet.
  const payment = usePayment({ name, title, price, due: watermark && !paidHere, onPaid: () => setPaidHere(true), onShow: () => setSheet(true) });
  const [payLink, setPayLink] = useState(false); // they came with ?pay=1: a parent, or the couple on another phone
  useEffect(() => {
    // Read here, not on the server: the page is the same static HTML for everyone. Taken off the address at once, so a
    // link shared from this page doesn't ask the guests to pay.
    if (!name || !new URLSearchParams(window.location.search).has("pay")) return;
    setPayParam(false);
    if (!watermark || price <= 0) return;
    const owner = !!ownerKeyFor(name);
    if (!owner) track("pay_sheet_opened", { invite_id: inviteId(name), trigger: "pay_link" });
    else if (!sheetShown.current) track("owner_sheet_opened", { trigger: "pay_link" });
    sheetShown.current = true;
    setPayLink(true);
    if (owner) savePreviewLeft(name, 0); // or it would be back after a tab lost while paying, hiding what is due
    setPreviewLeft(0);
    setSheet(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  // One more open / one more watch to the end on this link's record (/admin/links): a count, nothing about the
  // visitor. Not the couple's own views, not the owner's test devices, not automated browsers.
  const count = (kind: "open" | "watched") => {
    if (!name || ownerKey || isInternal() || navigator.webdriver) return;
    fetch("/api/share/" + name + "/seen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind }), keepalive: true }).catch(() => {});
  };
  // The preview's clock runs while the invite plays (not on the cover, not while paused or behind a sheet).
  const endPreview = (reason: "timer" | "end") => {
    if (!name) return;
    savePreviewLeft(name, 0);
    setPreviewLeft(0);
    track("free_preview_ended", { reason });
    setPhase((p) => (p === "playing" ? "paused" : p)); // the pay sheet gets their full attention; ▶ carries on after
    sheetShown.current = true;
    setSheet(true);
    track("owner_sheet_opened", { trigger: "preview_end" });
  };
  useEffect(() => {
    if (!previewing || !(playing || reading) || sheet || rsvpOpen || !name) return;
    const id = setInterval(() => {
      if (document.hidden) return; // on the page they go to the map and come back
      const left = previewLeft - 1;
      savePreviewLeft(name, left);
      if (left <= 0) endPreview("timer");
      else setPreviewLeft(left);
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewing, previewLeft, playing, reading, sheet, rsvpOpen, name]);

  useEffect(() => {
    if (phase !== "ended") return;
    // On to the wedding page, for the couple as for a guest: their preview runs on there, and no sheet lies over it.
    if (hasPage) showPage("end");
    // The invite ended inside the preview: the watermark and the pay sheet now.
    else if (previewing) endPreview("end");
    // The couple has just watched their invite: now is the moment for the owner sheet (once per visit).
    else if (ownerKey && !sheetShown.current) {
      sheetShown.current = true;
      setSheet(true);
      track("owner_sheet_opened", { trigger: "end" });
    }
    if (watched.current) return;
    watched.current = true; // "Watch again" doesn't count twice
    track("invite_watched");
    count("watched");
    // hasPage: its code can fail after the invite has ended, and then the card, the sheet and the watermark are due.
  }, [phase, ownerKey, hasPage]);

  const opened = useRef(false);
  const countOpen = () => {
    if (opened.current) return; // the page first and the invite after it is one visit
    opened.current = true;
    count("open");
  };
  const showPage = (trigger: "end" | "button" | "return") => {
    if (phase === "cover") countOpen(); // straight to the page: it counts as opening the invite
    setHolding(false);
    setPhase((p) => (p === "playing" ? "paused" : p));
    setDirect(trigger === "return");
    setShut(false);
    lastFocus.current = null;
    setReading(true);
    scroller.current?.scrollTo(0, 0);
    if (name && !ownerKey) markSeenPage(name);
    track("wedding_page_opened", { trigger });
  };
  /** Back to the invite: on from where it stopped, or from the start. */
  const watchInvite = () => {
    setReading(false);
    setShut(false);
    setSoundLocked(false); // they have touched the page by now: with sound
    if (phase === "cover") open();
    else if (phase === "paused") resume();
    else toggle();
  };
  // A guest who comes back wants a time or an address, not the opening again.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return; // once: they may be watching the invite by now
    arrived.current = true;
    if (withPage && comesBack(name)) showPage("return");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, project]);
  useIsoLayoutEffect(() => {
    if (reading) gateOff(); // the page is there now, and "Watch the invitation" needs the cover
  }, [reading]);

  /* The phone's Back button. The page opens over the invite and a form or sheet over the page, all at one address, so Back
     used to leave the site from any of them, with a half-written reply. Each layer is now a step in the history: Back closes
     the form or the enlarged photo, then the page (back to the invite), then leaves. A visit that began on the page leaves at once, as anyone
     expects of the first thing they saw. Invites without a page add no steps. */
  const steps = (reading && !direct ? 1 : 0) + (withPage && (rsvpOpen || sheet || photo != null) ? 1 : 0);
  const depth = useRef(0);
  useEffect(() => {
    for (; depth.current < steps; ) window.history.pushState({ wp: ++depth.current }, "");
    if (depth.current > steps) {
      window.history.go(steps - depth.current); // closed by its own button: take the step away again
      depth.current = steps;
    }
  }, [steps]);
  const onBack = useRef<() => void>(() => {});
  onBack.current = () => {
    if (rsvpOpen) setRsvpOpen(false);
    else if (sheet) {
      setSheet(false);
      payment.seen();
    } else if (photo != null) setPhoto(null);
    else if (reading && phase === "ended") {
      setReading(false);
      setShut(true);
    } else if (reading) watchInvite();
  };
  const sheetOpen = useRef(false);
  sheetOpen.current = sheet;
  useEffect(() => {
    if (!withPage) return;
    depth.current = window.history.state?.wp ?? 0; // reloaded on such a step
    const pop = (e: PopStateEvent) => {
      const to = e.state?.wp ?? 0, was = depth.current;
      depth.current = to;
      if (to < was) onBack.current();
      // In another app's browser the pay sheet writes ?pay=1 into the address (PaySheet.tsx), and into the step below too.
      if ((to < was || !sheetOpen.current) && new URLSearchParams(window.location.search).has("pay")) setPayParam(false);
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [withPage]);

  // The keyboard goes where the eyes are: to the page when it opens, and back to it when a form or sheet over it closes.
  const lastFocus = useRef<HTMLElement | null>(null);
  const covered = rsvpOpen || sheet;
  useEffect(() => {
    if (covered) setPhoto(null); // the photo lies in the browser's top layer: a sheet that opens by itself would be under it
  }, [covered]);
  useEffect(() => {
    if (!reading || covered) return;
    const el = lastFocus.current;
    (el?.isConnected && scroller.current?.parentElement?.contains(el) ? el : scroller.current)?.focus({ preventScroll: true });
  }, [reading, covered]);

  const warm = () => {
    if (images.current) return;
    images.current = decodeImages(project);
    setWarming(true);
  };
  // Both layouts are hand-tuned, so phones get 9:16 and laptops/TVs 16:9.
  useEffect(() => {
    const mq = window.matchMedia("(orientation: portrait)");
    // Not while a box has the keyboard open: it halves the screen, small phones then count as landscape, and the whole
    // invite behind the RSVP form switched to its 16:9 layout and back.
    const pick = () => !typingNow() && setO(mq.matches ? "vertical" : "horizontal");
    pick();
    mq.addEventListener("change", pick);
    // Start loading while the guest reads the cover. A guest who came for the page gets it when they ask to watch.
    if (!(withPage && comesBack(name))) warm();
    return () => mq.removeEventListener("change", pick);
  }, [project]);

  /* ---------- clock ---------- */
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(100, now - last)); // no jump after a stalled tab; the first frame's time can lie before `last`
      last = now;
      setT((prev) => {
        const n = prev + dt * speed;
        if (n >= total) {
          setPhase("ended");
          return total;
        }
        return n;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, speed, total]);

  useEffect(() => {
    const hide = () => document.hidden && setPhase((p) => (p === "playing" ? "paused" : p));
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  /* ---------- music ----------
     It follows `playing` (the guest's own pause: holding the screen, leaving the tab, the end), NOT `running`: while
     the quiz or the RSVP sheet holds the story, the music plays on (owner, 2026-11-23: it used to stop
     at every such moment and jump back when the story went on). It is put back in step with the story only when the
     guest resumes after a pause or skips a scene (seek). */
  useEffect(() => {
    const a = audio.current;
    if (!a || !music) return;
    wantMusic.current = playing;
    if (playing) {
      a.currentTime = (music.offset || 0) + T / speed / 1000;
      a.muted = muted || soundLocked;
      a.play().catch(() => {});
    } else a.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  useEffect(() => {
    const a = audio.current;
    if (!a || !music) return;
    a.muted = muted || soundLocked;
    const fade = Math.min(1, (total - T) / speed / 2200, T / speed / 600 + 0.0001);
    a.volume = Math.max(0, Math.min(1, music.volume * fade));
  }, [T, total, speed, music, muted]);

  /** iOS only lets audio start inside a tap handler: start it muted now, the clock unmutes it. */
  const unlockAudio = () => {
    const a = audio.current;
    if (!a) return;
    a.muted = true;
    a.play().then(() => !wantMusic.current && a.pause()).catch(() => {});
  };

  const open = async (auto = false) => {
    if (auto && music) setSoundLocked(true);
    unlockAudio();
    warm();
    track("invite_opened", { orientation: o });
    countOpen();
    setPhase("opening");
    const ready = Promise.race([Promise.all([fonts.current!.promise, images.current]), new Promise((r) => setTimeout(r, 6000))]);
    // The envelope opens (seal, flap, card), then the cover fades into the invite: the fade starts only once the
    // invite is ready too, so a slow phone keeps the opened envelope on screen instead of a frozen first frame.
    const FADE_MS = 700;
    await Promise.all([ready, envelope ? new Promise((r) => setTimeout(r, OPEN_MS - FADE_MS)) : null]);
    // The cover always dissolves into the invite (it used to cut straight to it without the envelope).
    setLeaving(true);
    await new Promise((r) => setTimeout(r, FADE_MS));
    setT(0);
    setPhase("playing");
    setLeaving(false);
  };

  // The invite opens by itself a moment after the cover shows (owner, 2026-11-23: "it should be auto"). Not while the
  // couple's sheet is open on the cover; it starts over when they close it.
  useEffect(() => {
    if (phase !== "cover" || sheet || reading) return;
    const id = setTimeout(() => open(true), AUTO_OPEN_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, sheet, reading]);

  const toggle = useCallback(() => {
    if (phase === "playing") setPhase("paused");
    else if (phase === "paused") {
      unlockAudio();
      setPhase("playing");
    } else if (phase === "ended") {
      unlockAudio();
      setT(0);
      setPhase("playing");
    }
  }, [phase]);

  /* ---------- story controls: tap right = next scene, tap left = back, hold = pause (like Instagram stories) ---------- */
  const seek = (t: number) => {
    setT(t);
    const a = audio.current;
    if (a && music && phase === "playing") a.currentTime = (music.offset || 0) + t / speed / 1000;
  };
  const sceneAt = (t: number) => tl.slots.reduce((at, s, i) => (s.start <= t + 1 ? i : at), 0);
  const nextScene = () => {
    const i = sceneAt(T);
    if (i + 1 < tl.slots.length) seek(tl.slots[i + 1].start);
    else {
      setT(total);
      setPhase("ended");
    }
  };
  const prevScene = () => {
    const i = sceneAt(T);
    seek(i === 0 || T - tl.slots[i].start > 1200 ? tl.slots[i].start : tl.slots[i - 1].start);
  };
  const press = useRef<{ x: number; held: boolean; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [holding, setHolding] = useState(false);
  const resume = () => {
    unlockAudio();
    setHolding(false);
    setPhase("playing");
  };
  const onDown = (e: React.PointerEvent) => {
    unlockSound();
    if (phase !== "playing") return;
    const p = { x: e.clientX / window.innerWidth, held: false, timer: setTimeout(() => {
      p.held = true;
      setHolding(true);
      setPhase("paused");
    }, 260) };
    press.current = p;
  };
  const onUp = () => {
    const p = press.current;
    press.current = null;
    if (!p) {
      if (phase === "paused") resume(); // paused by leaving the tab: any tap plays on
      return;
    }
    clearTimeout(p.timer);
    if (p.held) resume();
    else if (p.x < 0.3) prevScene();
    else nextScene();
  };
  const onCancel = () => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    clearTimeout(p.timer);
    if (p.held) resume();
  };
  // A one-time hint the first time it plays, so guests know they can skip ahead.
  const [hint, setHint] = useState(false);
  const hinted = useRef(false);
  useEffect(() => {
    if (phase !== "playing" || hinted.current) return;
    hinted.current = true;
    setHint(true);
    const id = setTimeout(() => setHint(false), 3400);
    return () => clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (reading || rsvpOpen) return; // the page scrolls with these keys; the form is typed in
    const k = (e: KeyboardEvent) => {
      if (e.code === "ArrowRight" && (phase === "playing" || phase === "paused")) return nextScene();
      if (e.code === "ArrowLeft" && (phase === "playing" || phase === "paused")) return prevScene();
      if (e.code !== "Space") return;
      e.preventDefault();
      if (phase === "cover") open();
      else toggle();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, toggle, T, reading, rsvpOpen]);

  // Scratch to reveal the date: once per visit, a moment into the scene that shows the date (lib/fieldScene.ts), on
  // invites that have a real date (not the template's sample) and keep the extra on.
  const scratchAt = useMemo(() => {
    // Off for every invite (owner, 2026-11-23: a full-screen foil right after the date felt unprofessional and annoying).
    // The component stays in Interactive.tsx; the studio no longer offers the switch.
    if (SCRATCH_OFF) return null;
    const i = sceneForField("weddingDate", tl.scenes);
    if (i < 0) return null;
    return { from: tl.slots[i].start + Math.min(1600, tl.scenes[i].duration * 0.35), to: tl.slots[i].start + tl.scenes[i].duration };
  }, [project, tl]);
  useEffect(() => {
    if (!scratchAt || scratched.current || phase !== "playing" || quizAsking) return;
    if (T >= scratchAt.from && T < scratchAt.to) {
      scratched.current = true;
      setScratching(true);
    }
  }, [T, phase, scratchAt, quizAsking]);

  // Nothing else stops the story: the tap-to-shower moment on the names is gone for every invite, and so are the petals of
  // "Send blessings" at the end (owner, 2026-12-25: "don't add engaging things like flowers").
  const details = useMemo(() => inviteDetails(project.templateId, project.data, project.sample), [project]);

  // The couple's quiz (lib/quiz.tsx): the story waits on the question until the guest answers (once per visit).
  const quiz = useMemo(() => quizOf(project.quiz), [project]);
  const quizAt = useMemo(() => {
    const i = tl.scenes.findIndex((s) => s.id === QUIZ_ID);
    return i < 0 ? null : { ask: tl.slots[i].start + QUIZ_ASK, reveal: tl.slots[i].start + QUIZ_REVEAL - 250, end: tl.slots[i].start + tl.scenes[i].duration };
  }, [tl]);
  useEffect(() => {
    if (!quizAt || quizzed.current || phase !== "playing") return;
    if (T >= quizAt.ask && T < quizAt.reveal) {
      quizzed.current = true;
      setQuizAsking(true);
    }
  }, [T, phase, quizAt]);

  // Buttons inside the scenes (Interactive.tsx SceneActions): calendar on the date, directions on the venue, RSVP at
  // the close. Built from the invite's own fields, skipping the template's sample date / venue (inviteDetails does).
  const rsvp = useMemo(() => rsvpSetup(project), [project]);
  const [ios, setIos] = useState(false);
  const [here, setHere] = useState("");
  useEffect(() => {
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));
    setHere(window.location.origin + "/e/" + (name ?? ""));
  }, [name]);
  const actionsByScene = useMemo(() => {
    const map = new Map<number, { actions: SceneAction[]; countdownFor?: number }>();
    if (!guestOn(project, "actions")) return map;
    const add = (i: number, a: SceneAction, countdownFor?: number) => {
      if (i < 0) return;
      const m = map.get(i) ?? { actions: [] };
      if (!m.actions.some((x) => x.key === a.key)) m.actions.push(a);
      if (countdownFor !== undefined && m.countdownFor === undefined) m.countdownFor = countdownFor;
      map.set(i, m);
    };
    const cal = (ei: number): SceneAction => ({
      key: "cal" + ei,
      label: "Add to calendar",
      icon: "📅",
      action: "calendar",
      href: ios && name ? "/e/" + name + "/calendar.ics" : googleCalendarUrl(details.events[ei], title, here),
    });
    const dir = (ei: number): SceneAction => ({ key: "dir" + ei, label: "Directions", icon: "📍", action: "directions", href: mapsUrl(details.events[ei]) });
    const evs = details.events;
    // Shaadi Utsav: one scene per function ("event-0", "event-1"...), each with its own buttons.
    // The designs leave out a function without a name, so scene N is the Nth named one. Matched by place, not by name:
    // two functions may share a name while one of them is still an example.
    const rows: number[] = Array.isArray(project.data.events) ? project.data.events.flatMap((e: any, i: number) => (e?.name ? [i] : [])) : [];
    tl.scenes.forEach((sc, i) => {
      const m = /^event-(\d+)$/.exec(sc.id);
      if (!m) return;
      const ei = evs.findIndex((e) => e.row !== undefined && e.row === rows[+m[1]]);
      if (ei < 0) return;
      add(i, cal(ei), ei);
      if (evs[ei].venue || evs[ei].address) add(i, dir(ei));
    });
    if (evs.length && !rows.length) {
      add(sceneForField("weddingDate", tl.scenes), cal(0), 0);
      if (evs[0].venue || evs[0].address) add(sceneForField("venueName", tl.scenes), dir(0));
      const r = evs.findIndex((e, k) => k > 0 && /reception|walima|bou bhat/i.test(e.name));
      if (r > 0) {
        add(sceneForField("receptionDate", tl.scenes), cal(r), r);
        if (evs[r].venue || evs[r].address) add(sceneForField("receptionVenue", tl.scenes), dir(r));
      }
    }
    if (rsvp) {
      const close = sceneForField("rsvp", tl.scenes);
      const first = rsvp.contacts[0];
      add(
        close,
        rsvp.mode === "form"
          ? { key: "rsvp", label: "RSVP", icon: "💌", action: "rsvp", onClick: () => setRsvpOpen(true) }
          : { key: "rsvp", label: "RSVP" + (first.name && rsvp.contacts.length === 1 ? " to " + first.name.split(" ")[0] : ""), icon: "💌", action: "rsvp", href: waLink(first.phone, quickMessage(evs[0])) },
      );
    }
    return map;
  }, [project, tl, details, rsvp, ios, here, name, title]);
  const sceneNow = sceneAt(Math.min(T, total));
  const slotNow = tl.slots[sceneNow];
  const showActs = !!slotNow && T >= slotNow.start + 1200 && T < slotNow.start + slotNow.duration - 400;
  const here_ = actionsByScene.get(sceneNow);
  // After the last function nobody is asked to come, or to put it in a calendar.
  const over = showActs && details.events.length > 0 && details.events.every((e) => daysUntil(e.date) < 0);
  const sceneActions = showActs ? (here_?.actions ?? []).filter((a) => !over || a.action === "directions") : [];
  const cdEvent = here_?.countdownFor !== undefined ? details.events[here_.countdownFor] : undefined;
  const liveCountdown = useCountdown(cdEvent?.date, cdEvent?.time);
  const sceneExtra = showActs && cdEvent ? liveCountdown : undefined;

  // "49 days to go" on the cover: worked out in the browser (the cover HTML is cached for everyone).
  const [countdown, setCountdown] = useState("");
  useEffect(() => {
    const ev = inviteDetails(project.templateId, project.data, project.sample).events.find((e) => daysUntil(e.date) >= 0);
    setCountdown(ev ? countdownText(daysUntil(ev.date)) : "");
  }, [project]);

  const { W, H } = SIZES[o];
  const fullH = useFullHeight(o === "vertical" ? W : 0);
  const ink = theme.ink;
  const round = (size: number): React.CSSProperties => ({
    width: size,
    height: size,
    borderRadius: "50%",
    border: "1px solid rgba(255,255,255,.25)",
    background: "rgba(0,0,0,.45)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
  });

  // Drawn again only when something in them changed: while a guest reads (or the couple's preview counts down over the page),
  // nothing under the page is drawn, and the page itself isn't either.
  const at = Math.min(T, total);
  const stage = useMemo(
    () => (
      <Stage W={W} H={fullH ?? H}>
        <Frame project={{ ...project, orientation: o }} template={tl.template} theme={theme} scenes={tl.scenes} slots={tl.slots} total={total} T={at} playing={playing} height={fullH ?? undefined} />
      </Stage>
    ),
    [W, H, fullH, project, o, tl, theme, total, at, playing],
  );
  const watch = useRef(watchInvite);
  watch.current = watchInvite;
  const form = rsvp?.mode === "form";
  const pageView = useMemo(
    () => (page ? React.createElement(page, { project, title, name, onRsvp: form ? () => setRsvpOpen(true) : undefined, onReplay: () => watch.current(), photo, onPhoto: setPhoto }) : null),
    [page, project, title, name, form, photo],
  );

  return (
    <main
      className="guest-ui"
      style={{ position: "fixed", inset: 0, overflow: "hidden", background: theme.bg2, userSelect: "none" }}
      onFocusCapture={(e) => !(e.target as HTMLElement).closest(".owner-back") && (lastFocus.current = e.target as HTMLElement)}
    >
      {music ? <audio ref={audio} src={music.src} preload="auto" /> : null}
      {warming ? (
        <Warmup
          tl={tl}
          project={project}
          o={o}
          onReady={() => {
            fonts.current!.resolve();
            setWarming(false);
          }}
        />
      ) : null}

      {phase !== "cover" ? (
        <div
          {...inert(reading)}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
          onPointerLeave={onCancel}
          onContextMenu={(e) => e.preventDefault()}
          style={{ position: "absolute", inset: 0, cursor: "pointer", touchAction: "manipulation", WebkitTouchCallout: "none" } as React.CSSProperties}
        >
          {stage}
        </div>
      ) : null}

      {/* progress: one segment per scene, like stories */}
      {phase !== "cover" && !reading ? (
        <div className="story-bar" aria-hidden>
          {tl.slots.map((s, i) => {
            const end = i + 1 < tl.slots.length ? tl.slots[i + 1].start : total;
            const f = Math.max(0, Math.min(1, (Math.min(T, total) - s.start) / Math.max(1, end - s.start)));
            return (
              <i key={i}>
                <b style={{ transform: "scaleX(" + f.toFixed(4) + ")" }} />
              </i>
            );
          })}
        </div>
      ) : null}
      {scratching ? (
        <ScratchCard
          theme={theme}
          onDone={(completed) => {
            track("date_scratched", { completed });
            setScratching(false);
          }}
        />
      ) : null}
      {quizAsking && quiz && quizAt ? (
        <QuizAsk
          name={name}
          options={quiz.options}
          answer={quiz.answer}
          counts={!ownerKey && !isInternal()}
          onDone={() => {
            setT(quizAt.reveal); // the story only: the music plays on through the quiz, it never jumps
            setQuizAsking(false);
          }}
        />
      ) : null}
      {(phase === "playing" || phase === "paused") && !reading ? <SceneActions actions={held ? [] : sceneActions} extra={held ? undefined : sceneExtra} /> : null}
      {rsvpOpen && rsvp ? <RsvpSheet setup={rsvp} title={title} name={name} greeting={greeting} counts={!ownerKey && !isInternal()} onClose={() => setRsvpOpen(false)} /> : null}
      {hint && phase === "playing" && !held ? <div className="tap-hint">Tap to skip ›&nbsp; · &nbsp;Hold to pause</div> : null}

      {marked && !reading ? <Watermark /> : null}
      {previewing && (phase !== "cover" || reading) ? (
        <div className="preview-pill" role="timer" aria-live="off">
          <span className="pp-ring" style={{ ["--pp" as any]: previewLeft / previewMax }} aria-hidden />
          No watermark for <b>{previewLeft}s</b>
        </div>
      ) : null}

      {music && !reading && (phase === "playing" || phase === "paused") ? (
        <button aria-label={muted ? "Unmute" : "Mute"} onClick={() => (soundLocked ? unlockSound() : setMuted((m) => !m))} style={{ ...round(42), position: "absolute", top: 24, right: 14, fontSize: 18 }}>
          {muted || soundLocked ? "🔇" : "🔊"}
        </button>
      ) : null}
      {/* Opened by itself: the music is playing silently until the guest touches the page (browsers' rule). */}
      {music && soundLocked && !reading && (phase === "playing" || phase === "paused") ? (
        <button className="sound-pill" onClick={unlockSound}>
          🔊 Tap for music
        </button>
      ) : null}

      {phase === "paused" && !holding && !reading ? (
        <button aria-label="Play" onClick={toggle} style={{ ...round(84), position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", fontSize: 30, paddingLeft: 6 }}>
          ▶
        </button>
      ) : null}

      {/* The way to the page for a guest in a hurry. */}
      {hasPage && page && !reading && (phase === "playing" || phase === "paused") && !held ? (
        <button className="to-page" onClick={() => showPage("button")} onKeyDown={(e) => e.code === "Space" && e.stopPropagation() /* presses the button, not the invite's pause */}>
          Details
        </button>
      ) : null}
      {reading ? (
        <div className={"wp-scroll" + (direct ? " still" : "") + (ownerKey || watermark ? " barred" : "")} ref={scroller} tabIndex={-1} role="region" aria-label="Wedding page" {...inert(covered)}>
          {pageView ? <PageGuard onFail={failPage}>{pageView}</PageGuard> : <span className="spin wp-wait" role="status" aria-label="Opening" />}
          {pageView ? (
            <div className="wp-end">
              {ownerKey ? null : marked || free ? (
                <a className="end-make" href={"/templates/" + project.templateId + "?utm_source=invite&utm_medium=guest_page"} onClick={() => track("guest_action_clicked", { action: "make_own" })}>
                  <b>Make a {pageName(project).toLowerCase()} like this</b>
                  <span>Free preview · ready in 2 minutes</span>
                </a>
              ) : null}
              {!marked && !free ? (
                <a className="end-credit" href={"/templates/" + project.templateId + "?utm_source=invite&utm_medium=guest_credit"} onClick={() => track("guest_action_clicked", { action: "make_own" })}>
                  Made with {BRAND} · Make yours
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {reading && marked ? <PageMark /> : null}
      {/* Back from the page after the invite had ended. */}
      {phase === "ended" && hasPage && shut ? (
        <div className="end-shade">
          <div className="gd-mini">
            <button className="gd-pill" onClick={() => showPage("button")}>
              Wedding details
            </button>
            <button className="gd-pill" onClick={watchInvite}>
              ↻ Watch again
            </button>
          </div>
        </div>
      ) : null}

      {phase === "ended" && !hasPage ? (
        <div className="end-shade">
          <GuestDetails project={project} title={title} name={name} onReplay={toggle} onRsvp={() => setRsvpOpen(true)} />
          {/* Unpaid links (they already carry our name) and free designs: guests planning a function of their own
              find the maker. Paid links stay clean. The utm tags attribute the visit (lib/analytics keeps them); no invite details go along. */}
          {(marked || free) && !ownerKey ? (
            <a className="end-make" href={"/templates/" + project.templateId + "?utm_source=invite&utm_medium=guest_page"} onClick={() => track("guest_action_clicked", { action: "make_own" })}>
              <b>{occasion ? "Make one like this" : "Make an invitation like this"}</b>
              <span>Free preview · ready in 2 minutes</span>
            </a>
          ) : null}
          {/* Paid links (owner, 2026-11-17): one quiet credit line after the invite has ended, never on the invite itself
              (that is what the payment removes; the Terms say so). Shown to the couple too, so their page is exactly
              what guests see. Every invite reaches hundreds of guests, some planning their own wedding. */}
          {!marked && !free ? (
            <a className="end-credit" href={"/templates/" + project.templateId + "?utm_source=invite&utm_medium=guest_credit"} onClick={() => track("guest_action_clicked", { action: "make_own" })}>
              Made with {BRAND} · Make yours
            </a>
          ) : null}
        </div>
      ) : null}

      {/* cover: rendered on the server, so the page shows instantly */}
      {(phase === "cover" && !reading) || phase === "opening" ? (
        <div
          onClick={phase === "cover" ? () => open() : undefined}
          className={"guest-cover" + (envelope && phase === "opening" ? " cover-opening" : "") + (leaving ? " cover-leaving" : "")}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            padding: "24px 16px",
            textAlign: "center",
            cursor: phase === "cover" ? "pointer" : "progress",
            color: ink,
            background: "radial-gradient(ellipse at 50% 35%, " + theme.bg + " 0%, " + theme.bg2 + " 85%)",
          }}
        >
          {greeting ? (
            <div className="cover-in cover-dear" style={{ position: "relative", fontFamily: "var(--f-cormorant)", fontStyle: "italic", fontSize: 22, color: theme.soft }}>
              Dear {greeting},
            </div>
          ) : null}
          <div className="cover-in" style={{ position: "relative", fontFamily: "var(--f-cinzel)", fontSize: 12, letterSpacing: "0.38em", color: theme.accent }}>
            {occasion?.cover ?? "YOU'RE INVITED"}
          </div>
          <h1 className="cover-in d1" style={{ position: "relative", margin: 0, fontFamily: "var(--f-vibes)", fontWeight: 400, fontSize: "clamp(44px, 13vw, 92px)", lineHeight: 1.1, color: ink }}>
            {title}
          </h1>
          {/* ornament + date, so the cover already says when */}
          <div className="cover-in d2" style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, color: theme.accent, opacity: 0.85 }}>
            <span style={{ width: 54, height: 1, background: "currentColor" }} />
            <span style={{ width: 7, height: 7, transform: "rotate(45deg)", background: "currentColor" }} />
            <span style={{ width: 54, height: 1, background: "currentColor" }} />
          </div>
          {date ? (
            <div className="cover-in d2" style={{ position: "relative", fontFamily: "var(--f-cinzel)", fontSize: 13, letterSpacing: "0.16em", color: theme.soft }}>
              {date}
            </div>
          ) : null}
          {countdown ? (
            <div className="cover-count" style={{ color: theme.accent, borderColor: theme.accent + "66" }}>
              {countdown}
            </div>
          ) : null}
          {envelope ? (
            <>
              <Envelope theme={theme} title={title} opening={phase === "opening"} />
              <div className="cover-in d3 env-cta" style={{ position: "relative", color: theme.accent }}>
                {phase === "opening" ? "Opening…" : "Tap the seal to open"}
              </div>
            </>
          ) : (
            // Opens by itself after AUTO_OPEN_MS (the fill across the button shows the time left); a tap opens it now,
            // with sound. Re-keyed when the couple's sheet closes, so the countdown starts over.
            <button
              key={sheet ? "wait" : "auto"}
              className={"btn primary open-btn cover-in d3" + (phase === "cover" && !sheet ? " counting" : "")}
              style={{ position: "relative", marginTop: 16, padding: "14px 34px", fontSize: 15, borderRadius: 99, background: theme.accent, color: theme.bg2, overflow: "hidden", ["--open-ms" as any]: AUTO_OPEN_MS + "ms" }}
              disabled={phase === "opening"}
            >
              <span className="open-fill" aria-hidden />
              <span style={{ position: "relative" }}>{phase === "opening" ? "Opening…" : occasion?.open ?? "Open invitation"}</span>
            </button>
          )}
          {music ? (
            <div className="cover-in d3" style={{ position: "relative", fontSize: 12, opacity: 0.7 }}>
              Turn your sound on 🔊
            </div>
          ) : null}
        </div>
      ) : null}

      {/* The couple's own visit: a note on the cover, their bar, their sheet. Guests get the guest bar. */}
      {ownerKey && !reading && (phase === "cover" || phase === "opening") ? (
        <div className={"owner-note" + (welcome ? " welcome" : "")}>
          {previewing ? (
            <>
              <b>{welcome ? "🎉 " + (occasion?.ready ?? "Your wedding link is ready!") : "Your invite"}</b> Watch it without the watermark for {previewLeft} seconds.
            </>
          ) : welcome ? (
            <>
              <b>🎉 Your invite is live!</b> This is exactly what your guests will see. Tap to watch it.
            </>
          ) : (
            <>
              <b>Your invite</b> · this is what your guests see
            </>
          )}
        </div>
      ) : null}
      {ownerKey && name ? (
        <>
          {/* Hidden during the preview: nothing to pay for yet, nothing in the way of watching. */}
          {previewing ? null : (
            <OwnerBar
              title={title}
              name={name}
              project={project}
              watermark={marked}
              price={payment.price}
              onOpen={() => {
                track("owner_sheet_opened", { trigger: "bar" });
                setSheet(true);
              }}
            />
          )}
          {sheet ? (
            <OwnerSheet title={title} name={name} project={project} ownerKey={ownerKey} watermark={marked} payment={payment} onClose={() => (setSheet(false), payment.seen())} />
          ) : null}
        </>
      ) : (
        <>
          <GuestBar
            title={title}
            name={name}
            project={project}
            watermark={marked}
            price={payment.price}
            onPay={() => {
              if (name) track("pay_sheet_opened", { invite_id: inviteId(name), trigger: "bar" });
              setPhase((p) => (p === "playing" ? "paused" : p));
              setSheet(true);
            }}
          />
          {sheet && name && (marked || payment.state === "paid" || payment.state === "cleared" || payment.state === "clean") ? (
            <PaySheet
              payment={payment}
              name={name}
              title={title}
              fromLink={payLink}
              doneLabel={reading ? "Back to the page" : undefined}
              onClose={() => {
                setSheet(false);
                payment.seen();
                if (payment.state !== "paid" && payment.state !== "cleared" && payment.state !== "clean") return;
                if (reading) return; // the page stays open, clean now
                if (phase === "paused") resume();
                else if (phase === "ended") toggle();
              }}
            />
          ) : null}
        </>
      )}
    </main>
  );
}

/** The link guests should get: this page's own address, without anything after it. */
const inviteUrl = (name: string) => window.location.origin + "/e/" + name;
const inviteText = (title: string, templateId: string) => occasionOf(templateId)?.invite(title) ?? title + " - you're invited!";

function shareOnWhatsApp(title: string, name: string, templateId: string) {
  track("invite_shared", { channel: "whatsapp", invite_id: inviteId(name) });
  window.open("https://wa.me/?text=" + encodeURIComponent(inviteText(title, templateId) + "\n" + inviteUrl(name)), "_blank", "noopener");
}

/** The couple's bar at the bottom: the one next step (remove the watermark, or share) and WhatsApp. Opens the sheet. */
function OwnerBar({ title, name, project, watermark, price, onOpen }: { title: string; name: string; project: Project; watermark: boolean; price: number; onOpen: () => void }) {
  return (
    <div className="guest-bar owner-bar">
      <button className="gb-pay ob-main" onClick={onOpen}>
        <span className="gb-ico" aria-hidden>
          {watermark ? "✦" : "✓"}
        </span>
        <span className="gb-text">
          <b>{watermark ? "Remove the watermark" : "Your invite is live"}</b>
          <span>{watermark ? "Before you send it · one-time" : "Send it to your guests"}</span>
        </span>
        <span className="btn primary sm">{watermark ? "₹" + price : "Share"}</span>
      </button>
      <button className="gb-wa" onClick={() => shareOnWhatsApp(title, name, project.templateId)} aria-label="Send on WhatsApp" title="Send on WhatsApp">
        <WhatsAppIcon size={26} />
      </button>
    </div>
  );
}

/**
 * The couple's sheet: remove the watermark (free links), share the link, and optionally leave a WhatsApp number or
 * email (saved with the owner key, app/api/share/contact). Paying refreshes this same link for every guest.
 */
function OwnerSheet({
  title,
  name,
  project,
  ownerKey,
  watermark,
  payment,
  onClose,
}: {
  title: string;
  name: string;
  project: Project;
  ownerKey: string;
  watermark: boolean;
  payment: Payment;
  onClose: () => void;
}) {
  const paid = payment.state === "paid";
  const [copied, setCopied] = useState(false);
  const [more, setMore] = useState(false); // "Not now": the rest of the sheet while the invite still has the watermark
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(!!navigator.share), []);
  const link = inviteUrl(name);

  // A wedding pack bought before 2026-11-23 (lib/pack.ts) still covers this couple's invites; it is no longer sold
  // (one price per invite, nothing else on the pay sheet).
  const [packed, setPacked] = useState(false);
  const cleared = 0;
  useEffect(() => setPacked(!!packFor(name)), [name]);

  const copy = async () => {
    track("invite_shared", { channel: "copy", invite_id: inviteId(name) });
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", link);
    }
  };

  return (
    <div className="owner-back" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => sheetKeys(e, onClose)}>
      {paid ? <Confetti y={30} /> : null}
      <div className="owner-sheet" ref={focusSheet} tabIndex={-1} role="dialog" aria-label="Your invite">
        <button className="os-x" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {watermark ? (
          // Paying, with nothing else in the way (owner, 2026-11-23: "simpler so they easily pay, without distraction"):
          // one message, one button, the payment logos (PayPanel). Sharing, RSVP counts, personal links, the
          // rating and the contact box wait behind "Not now" (`more`) and come back once the invite is paid.
          <PayPanel
            payment={payment}
            name={name}
            title={title}
            kicker="One payment · no subscription"
            heading="Send it without the watermark"
            sub={(pageOn(project) ? "Your invitation and your " + pageName(project).toLowerCase() + ", clean for every guest. " : "") + "Until then guests see “" + BRAND.toUpperCase() + "\u00a0·\u00a0PREVIEW” across it."}
          >
            {!more ? (
              <button className="os-later" onClick={() => setMore(true)}>
                Not now, share it with the watermark
              </button>
            ) : null}
          </PayPanel>
        ) : (
          <section className="os-done">
            <h3>{paid ? (packed ? "Wedding pack active 🎉" : "Watermark removed 🎉") : payment.state === "cleared" || payment.state === "clean" ? "This invite is already paid" : "Your invite is ready to send"}</h3>
            <p>
              {paid
                ? packed
                  ? "This invite is clean" +
                    (cleared ? ", and " + cleared + " more of your invites too" : "") +
                    "."
                  : "Every guest now sees the clean invite, on this same link."
                : "Share this link with your family and guests."}
            </p>
          </section>
        )}

        {!watermark || more ? (
        <>
        <section className="os-share">
          <span className="os-label">{watermark ? "Share it as it is" : "Your link"}</span>
          <div className={"os-link" + (copied ? " copied" : "")}>
            <span className="url" title={link}>
              {link.replace(/^https?:\/\/(www\.)?/, "")}
            </span>
            <button onClick={copy}>{copied ? "✓ Copied" : "Copy"}</button>
          </div>
          <div className="os-share-row">
            <button className="btn wa" onClick={() => shareOnWhatsApp(title, name, project.templateId)}>
              <WhatsAppIcon size={20} /> Send on WhatsApp
            </button>
            {canShare ? (
              <button
                className="btn"
                onClick={() =>
                  navigator.share({ title, text: inviteText(title, project.templateId), url: link }).then(() => track("invite_shared", { channel: "native_share", invite_id: inviteId(name) }), () => {})
                }
              >
                More apps
              </button>
            ) : null}
          </div>
        </section>

        {rsvpSetup(project)?.mode === "form" ? <RsvpSummary name={name} ownerKey={ownerKey} /> : null}
        <PersonalLink name={name} title={title} link={link} text={inviteText(title, project.templateId)} />

        {!watermark ? <OwnerNext project={project} /> : null}
        {/* Every couple, paid or not (since 2026-11-17: only clean invites could, and those were 4 of 65 links). The review
            records whether the link had paid, and the hero shows "Paid customer" or "Made their invite here" accordingly. */}
        {LEADS ? <OwnerReview name={name} ownerKey={ownerKey} title={title} /> : null}
        {LEADS ? <OwnerContact name={name} ownerKey={ownerKey} watermark={watermark} /> : null}
        </>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Their other functions (lib/nextInvites.ts), once this invite is done: each is a purchase of its own, in their
 * language and named for their state's ritual. Opens the studio on that design with their names already in (the
 * draft on this device); Get link then gives it its own link, never replacing this one.
 */
function OwnerNext({ project }: { project: Project }) {
  const list = useMemo(() => nextInvites(project.templateId, project.data), [project.templateId, project.data]);
  if (!list.length) return null;
  return (
    <section className="os-next">
      <span className="os-label">A function with its own guests?</span>
      <p className="os-next-sub">
        {pageOn(project) ? "Your " + pageName(project).toLowerCase() + " can list all your functions. For" : "For"} one with a separate guest list, make an invitation of its own{list[0].price > 0 ? " (₹" + list[0].price + ", once)" : ""}.
      </p>
      <div className="os-next-row">
        {list.map((x) => (
          <a
            key={x.id}
            className="os-next-card"
            href={"/create?template=" + x.id}
            onClick={() => track("next_invite_clicked", { template_id: x.id, from_template_id: project.templateId })}
          >
            <span className="os-next-thumb">{x.template.thumb(x.template.palettes[0])}</span>
            <b>{x.label}</b>
            <small>Make it</small>
          </a>
        ))}
      </div>
    </section>
  );
}

const REVIEWED = "fp.reviewed"; // links this device has reviewed: ask once
const reviewedHere = (name: string) => {
  try {
    return (JSON.parse(localStorage.getItem(REVIEWED) || "[]") as string[]).includes(name);
  } catch {
    return false;
  }
};

/**
 * The couple (paid or not) can rate their invite for other couples. Saved with the
 * owner key (app/api/review), so only the people who made it can; it reaches the home page only if they tick the
 * box AND the owner approves it on /admin/reviews. Never pre-ticked.
 */
function OwnerReview({ name, ownerKey, title }: { name: string; ownerKey: string; title: string }) {
  const [hidden, setHidden] = useState(true);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [who, setWho] = useState(title.slice(0, 40));
  const [city, setCity] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | { error: string }>("idle");
  useEffect(() => setHidden(reviewedHere(name)), [name]);
  if (hidden && state !== "saved") return null;

  const send = async () => {
    setState("saving");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, key: ownerKey, rating, text, displayName: who, city, consent }),
      });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error || "Could not send it");
      try {
        localStorage.setItem(REVIEWED, JSON.stringify([...(JSON.parse(localStorage.getItem(REVIEWED) || "[]") as string[]), name].slice(-50)));
      } catch {}
      track("review_submitted", { rating, has_text: !!text.trim(), is_public: consent });
      setState("saved");
    } catch (e: any) {
      setState({ error: e?.message || String(e) });
    }
  };

  if (state === "saved")
    return (
      <section className="os-review saved">
        <b>Thank you 🙏</b> {consent ? "We'll read it and put it up for other couples soon." : "It helps us make the next invite better."}
      </section>
    );
  return (
    <section className="os-review">
      <span className="os-label">
        How did your invite turn out? <em>(optional)</em>
      </span>
      <div className="os-stars" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={rating === n} aria-label={n + " star" + (n > 1 ? "s" : "")} className={n <= rating ? "on" : ""} onClick={() => setRating(n)}>
            ★
          </button>
        ))}
      </div>
      {rating ? (
        <>
          <textarea className="os-input os-area" rows={3} maxLength={300} placeholder="What did your family and guests say? (optional)" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="os-review-row">
            <input className="os-input" maxLength={40} placeholder="Name to show" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Name to show" />
            <input className="os-input" maxLength={40} placeholder="City (optional)" value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" />
          </div>
          <label className="os-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>Show my review on {BRAND}&apos;s website, with the name and city above</span>
          </label>
          <button className="btn os-save" onClick={send} disabled={state === "saving"}>
            {state === "saving" ? <span className="spin" aria-hidden /> : "Send review"}
          </button>
          <p className={"os-note" + (typeof state === "object" ? " bad" : "")}>
            {typeof state === "object" ? state.error : "We read every review before it goes up, and take it down whenever you ask."}
          </p>
        </>
      ) : null}
    </section>
  );
}

/** Optional: a WhatsApp number or an email, so we can help them finish and remind them. One field, with a toggle. */
function OwnerContact({ name, ownerKey, watermark }: { name: string; ownerKey: string; watermark: boolean }) {
  const [via, setVia] = useState<"whatsapp" | "email">("whatsapp");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | { error: string }>("idle");
  // What they gave before on this device, so saving is one tap.
  useEffect(() => {
    setPhone(typingPhone(savedPhone()));
    setEmail(savedEmail());
    if (!savedPhone() && savedEmail()) setVia("email");
  }, []);

  const save = async () => {
    const p = via === "whatsapp" ? normalizePhone(phone) : null;
    const m = via === "email" ? normalizeEmail(email) : null;
    if (!p && !m)
      return setState({ error: via === "whatsapp" ? "Enter a 10-digit mobile number. Outside India? Start with + and your country code." : "That email doesn't look right." });
    setState("saving");
    try {
      const res = await fetch("/api/share/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, key: ownerKey, phone: p ?? undefined, email: m ?? undefined }),
      });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error || "Could not save it");
      rememberContact(p, m); // also pre-fills Razorpay Checkout
      setState("saved");
    } catch (e: any) {
      setState({ error: e?.message || String(e) });
    }
  };

  if (state === "saved")
    return (
      <section className="os-contact saved">
        <b>✓ Saved.</b> We&apos;ll only message you about this invite. Reply STOP anytime.
      </section>
    );
  return (
    <section className="os-contact">
      <span className="os-label">
        {watermark ? "Not ready yet? We can remind you" : "Need help with your invite?"} <em>(optional)</em>
      </span>
      <div className="os-contact-row">
        <div className="seg" role="radiogroup" aria-label="How should we reach you?">
          <button className={via === "whatsapp" ? "on" : ""} onClick={() => setVia("whatsapp")} role="radio" aria-checked={via === "whatsapp"}>
            WhatsApp
          </button>
          <button className={via === "email" ? "on" : ""} onClick={() => setVia("email")} role="radio" aria-checked={via === "email"}>
            Email
          </button>
        </div>
        {via === "whatsapp" ? (
          <input
            key="phone"
            className="os-input"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => {
              setPhone(typingPhone(e.target.value));
              if (typeof state === "object") setState("idle");
            }}
            aria-label="Your WhatsApp number"
          />
        ) : (
          <input
            key="email"
            className="os-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (typeof state === "object") setState("idle");
            }}
            aria-label="Your email"
          />
        )}
        <button className="btn os-save" onClick={save} disabled={state === "saving"}>
          {state === "saving" ? <span className="spin" aria-hidden /> : "Save"}
        </button>
      </div>
      <p className={"os-note" + (typeof state === "object" ? " bad" : "")}>
        {typeof state === "object" ? state.error : "We only contact you about this invite and never sell or share your details."}
      </p>
    </section>
  );
}

/**
 * Always-on actions at the bottom of the invite: share on WhatsApp, and on a free
 * (watermarked) link, the way to the pay sheet. Paying refreshes this same link for everyone.
 */
function GuestBar({ title, name, project, watermark, price, onPay }: { title: string; name?: string; project: Project; watermark: boolean; price: number; onPay: () => void }) {
  const whatsapp = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.delete("pay"); // guests get the invite, not the pay sheet
    track("invite_shared", { channel: "whatsapp" });
    window.open("https://wa.me/?text=" + encodeURIComponent(inviteText(title, project.templateId) + "\n" + url), "_blank", "noopener");
  };
  return (
    <div className="guest-bar">
      {watermark && name ? (
        <div className="gb-pay">
          <span className="gb-ico" aria-hidden>
            ✦
          </span>
          <div className="gb-text">
            {/* Couples often make the invite on a laptop and open it on their phone, where this page takes them for a guest
                (no owner key there), and that is where they try to pay: say whose button it is and what it costs. */}
            <b>Your invite? Remove the watermark</b>
            <span>Once · UPI or card</span>
          </div>
          <button className="btn primary sm" onClick={onPay}>
            Pay ₹{price}
          </button>
        </div>
      ) : (
        <div style={{ flex: 1 }} />
      )}
      <button className="gb-wa" onClick={whatsapp} aria-label="Share on WhatsApp" title="Share on WhatsApp">
        <WhatsAppIcon size={26} />
      </button>
    </div>
  );
}

/**
 * The canvas height that fills this phone's screen (owner, 2026-11-18: a 9:16 invite on a taller phone left dark bands
 * above and below and looked small). A portrait screen gets a canvas of its own shape, 1920 to 2400 tall; scenes are
 * centred in it and backdrops draw to it (components/Frame.tsx, `height`). Null = the standard 1920 (landscape, or a
 * screen no taller than 9:16). The studio and the MP4 always use 1920.
 */
function useFullHeight(W: number): number | null {
  const [h, setH] = useState<number | null>(null);
  useEffect(() => {
    if (!W) return setH(null);
    const fit = () => {
      if (typingNow()) return;
      const want = Math.round((W * window.innerHeight) / Math.max(1, window.innerWidth));
      setH(want > 1940 ? Math.min(2400, want) : null);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [W]);
  return h;
}
