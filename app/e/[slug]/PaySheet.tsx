"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgreeNote, LockIcon, TrustRow } from "@/components/PayTrust";
import { Confetti } from "@/components/Celebrate";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { inviteId, track } from "@/lib/analytics";
import { askPayment, chromeUrl, countPayment, followPayment, forgetPayment, inAppBrowser, notePayment, payToRemoveWatermark, payUrl, pendingPayment, warmCheckout, watchForPayment, whoPaid } from "@/lib/pay";

/* Paying to remove the watermark, on the invite page: what happens around Razorpay Checkout (usePayment), the part of a
   sheet that asks for the money (PayPanel, also in the couple's OwnerSheet), and the sheet for everybody without the owner
   key (PaySheet): the couple on another phone, or a parent who got a ?pay=1 link. */

/** opening: before Checkout is on screen. checking: Checkout is gone and we ask whether the money came. slow: asked for a
    while, still no answer. none: Razorpay knows of no payment (we go on asking for a minute). received: Razorpay told this
    browser the money is taken, our server has not confirmed it; late: still not, after a while. elsewhere: a payment for
    this link, perhaps from another phone, is with a bank. part: paid, but a dearer design left something due.
    paid: by this browser. cleared: somebody else had paid. clean: paid, we could not find out by whom. */
type PayState = "idle" | "opening" | "open" | "checking" | "slow" | "none" | "received" | "late" | "elsewhere" | "part" | "paid" | "cleared" | "clean" | { error: string };
/** price: what is still due. pay(true): go on although a payment is pending. seen: the good news was read (its sheet is
    closed), so opening the sheet again doesn't celebrate again. */
export type Payment = { state: PayState; price: number; pay: (anyway?: boolean) => void; check: () => void; seen: () => void };

/**
 * One payment for the page, kept above the sheets so it survives closing them. It also finds a payment whose tab was
 * lost: on Android, switching to the UPI app can kill the page, and Checkout's callback never runs.
 * due: the watermark is still to be paid for. onShow: open the sheet, there is something to tell. onPaid: it is clean.
 */
export function usePayment({ name, title, price, due, onPaid, onShow }: { name?: string; title: string; price: number; due: boolean; onPaid: () => void; onShow: () => void }): Payment {
  const [state, setState] = useState<PayState>("idle");
  const [rest, setRest] = useState<number | null>(null); // rupees left after a payment that did not cover everything
  const asking = useRef<AbortController | null>(null);
  const checkout = useRef<AbortController | null>(null); // set while Checkout is opening or open
  const clean = useRef(false); // told them it is paid: nothing that answers later may say otherwise
  const askedAt = useRef(0);
  const cb = useRef({ onPaid, onShow });
  cb.current = { onPaid, onShow };

  const tell = useCallback((how: "paid" | "cleared" | "clean", left = 0) => {
    if (clean.current) return;
    asking.current?.abort();
    checkout.current?.abort(); // Checkout may be open again: they tapped Pay once more before the answer came
    if (left > 0) {
      setRest(left);
      setState("part");
    } else {
      clean.current = true;
      setState(how);
      cb.current.onPaid();
    }
    cb.current.onShow();
  }, []);

  const follow = useCallback(
    async (trigger: "load" | "return" | "dismiss" | "received") => {
      const p = name ? pendingPayment(name) : null;
      if (!name || !p || clean.current) return;
      asking.current?.abort();
      const ctl = (asking.current = new AbortController());
      askedAt.current = Date.now();
      // Asked again each time: Checkout's callback can still come after it was closed.
      const received = () => !!p.received || !!pendingPayment(name)?.received;
      const say = (s: PayState) => !ctl.signal.aborted && setState(s);
      // Checkout closed and nothing found back then: look again, but say something only if the money did come.
      const quiet = !!p.closed && !received();
      if (!quiet) say(received() ? "received" : "checking");
      const a = quiet
        ? await askPayment(name, p.orderId)
        : await followPayment(name, p.orderId, ctl.signal, (s, nones) => {
            if (received()) say("received");
            else if (s === "none" && nones > 1) say("none");
            else if (s === "pending") say("checking");
          });
      if (a.status === "paid") {
        // Even if this round was called off meanwhile (they tapped Pay again): the money is there.
        countPayment(name, p.orderId, received() ? "received" : trigger);
        tell("paid", a.due);
      } else if (!quiet && !ctl.signal.aborted) {
        if (received()) return say("late");
        if (a.status === "none") notePayment(name, p.orderId, { closed: true });
        say(a.status === "none" ? "none" : "slow");
      }
    },
    [name, tell],
  );

  const pay = async (anyway = false) => {
    if (!name || checkout.current || clean.current) return;
    if (pendingPayment(name)?.received) return follow("received"); // taken already: never a second time
    asking.current?.abort();
    const ctl = (checkout.current = new AbortController());
    setState("opening");
    try {
      const r = await payToRemoveWatermark(name, title, rest ?? price, { anyway, signal: ctl.signal, onStep: setState });
      checkout.current = null;
      if (clean.current) return;
      if (r.is === "paid") tell("paid", r.due);
      else if (r.is === "cleared" || r.is === "clean") tell(r.is);
      else if (r.is === "cancelled") follow("dismiss");
      else if (r.is === "received") follow("received");
      else if (r.is === "elsewhere") {
        setState("elsewhere");
        const watch = (asking.current = new AbortController());
        const s = await watchForPayment(name, watch.signal);
        if (s === "paid") {
          const w = await whoPaid(name, "retry");
          tell(w.is);
        } else if (!watch.signal.aborted) setState("idle"); // tapping Pay looks again
      }
    } catch (e: any) {
      checkout.current = null;
      if (!clean.current) setState({ error: e?.message || String(e) });
    }
  };

  // The page opens with a payment left over from a lost tab.
  useEffect(() => {
    const p = name ? pendingPayment(name) : null;
    if (!name || !p) return;
    if (due) {
      if (!p.closed) cb.current.onShow();
      follow("load");
      return;
    }
    // Clean already: the webhook was faster than us, or somebody else paid. If they were in the middle of paying, they
    // want to hear which.
    whoPaid(name, "load").then((w) => (w.is === "paid" || !p.closed) && tell(w.is));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  // Back from the UPI app after Checkout was closed. (With Checkout open, lib/pay.ts asks.)
  useEffect(() => {
    const back = () => {
      if (document.hidden || checkout.current || Date.now() - askedAt.current < 5000) return;
      follow("return");
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [follow]);

  // Only now, with the news on screen: a tab that dies earlier asks again next time.
  useEffect(() => {
    if (!name) return;
    if (state === "paid" || state === "part") forgetPayment(name);
    // Told, but not whose payment it was: ask again on the next visit, without opening the sheet every time.
    const p = state === "clean" ? pendingPayment(name) : null;
    if (p) notePayment(name, p.orderId, { closed: true });
  }, [name, state]);

  useEffect(() => () => asking.current?.abort(), []);

  return { state, price: rest ?? price, pay, check: () => follow("return"), seen: () => setState((s) => (s === "paid" || s === "cleared" || s === "clean" ? "idle" : s)) };
}

/** WhatsApp with the pay link: parents often pay, and a couple on a laptop pays on their phone. */
function SendPayLink({ name, title, price }: { name: string; title: string; price: number }) {
  const [sent, setSent] = useState(false);
  const [href, setHref] = useState("");
  useEffect(() => setHref("https://wa.me/?text=" + encodeURIComponent("Please pay ₹" + price + " for our invite (" + title + "), with any UPI app or card:\n" + payUrl(name))), [name, title, price]);
  return (
    <div className="ps-other">
      <a
        className="btn ps-wa"
        href={href}
        target="_blank"
        rel="noopener"
        onClick={() => {
          track("pay_link_sent", { invite_id: inviteId(name) });
          setSent(true);
        }}
      >
        <WhatsAppIcon size={20} /> Send a payment link
      </a>
      <small>{sent ? "Once it is paid, reload this page: the watermark is gone." : "If someone else is paying, or to pay on your phone"}</small>
    </div>
  );
}

/** The states in which nobody should be shown a price: a payment is under way, or taken. pay: the way on for somebody who
    did not pay; never there once Razorpay has the money. */
const WAITING: { [s: string]: { title: string; text: string; spin?: boolean; check?: boolean; pay?: string; help?: boolean } } = {
  checking: { title: "Checking your payment…", text: "If you approved it, this page updates by itself. Please don't pay again.", spin: true, pay: "I didn't pay. Try again" },
  slow: {
    title: "No confirmation yet",
    text: "If money left your account, please don't pay again. The watermark goes once the payment arrives. If it fails, your bank usually returns the money within 5 to 7 business days.",
    check: true,
    pay: "I didn't pay. Try again",
  },
  received: { title: "Payment received", text: "We are updating your invite. There is nothing more to pay.", spin: true },
  late: {
    title: "Payment received",
    text: "Updating your invite is taking longer than usual. There is nothing more to pay. If the watermark is still there in 30 minutes, write to us and we fix it or refund you.",
    check: true,
    help: true,
  },
  elsewhere: {
    title: "A payment is being processed",
    text: "Someone started paying for this invite and their bank has not answered yet. If that was you, don't pay again: this page updates by itself.",
    spin: true,
    pay: "It wasn't me. Pay now",
  },
};

/**
 * The money part of a sheet: one button, and what we know about a payment under way.
 * sendable: offer the pay link (not to somebody who came from one).
 */
export function PayPanel({ payment, name, title, kicker, heading, sub, sendable = true, children }: { payment: Payment; name: string; title: string; kicker: string; heading: string; sub: string; sendable?: boolean; children?: React.ReactNode }) {
  const { state, price, pay, check } = payment;
  const [inApp, setInApp] = useState<"android" | "ios" | null>(null);
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    warmCheckout();
    setDesktop(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    const app = inAppBrowser();
    setInApp(app);
    if (!app) return;
    // The app's own "open in browser" menu takes the address as it is: let it land on the pay sheet there.
    setPayParam(true);
    return () => setPayParam(false);
  }, []);
  const failed = typeof state === "object";
  const busy = state === "opening" || state === "open";

  const wait = typeof state === "string" ? WAITING[state] : undefined;
  if (wait)
    return (
      <section className="os-pay simple" role="status">
        {wait.spin ? <span className="spin ps-spin" aria-hidden /> : null}
        <h3>{wait.title}</h3>
        <p className="os-sub">{wait.text}</p>
        {wait.check ? (
          <button className="btn primary os-cta big" onClick={check}>
            Check again
          </button>
        ) : null}
        {wait.pay ? (
          <button className="btn ps-second" onClick={() => pay(true)}>
            {wait.pay}
          </button>
        ) : null}
        {wait.help ? (
          <a className="btn ps-second" href="/contact" target="_blank" rel="noopener">
            Write to us
          </a>
        ) : null}
      </section>
    );

  return (
    <section className="os-pay simple">
      <span className="os-kicker">{kicker}</span>
      <h3>{heading}</h3>
      <p className="os-sub">{sub}</p>
      {inApp ? (
        <div className="ps-inapp">
          <span>UPI apps may not open from inside this app.</span>
          {inApp === "android" ? (
            <a className="btn" href={chromeUrl(name)} onClick={() => track("pay_in_chrome_clicked", { invite_id: inviteId(name) })}>
              Open in Chrome
            </a>
          ) : null}
          <small>{inApp === "android" ? "Or open this page in your browser from the app's menu." : "If yours doesn't, open this page in Safari from the app's menu."}</small>
        </div>
      ) : null}
      {failed || state === "none" || state === "part" ? (
        <p className="ps-msg" role="alert">
          {failed ? state.error : state === "part" ? "Your payment was received. This design costs ₹" + price + " more." : "We haven't seen a payment yet. If money left your account, don't pay again."}
        </p>
      ) : null}
      <button className="btn primary os-cta big" onClick={() => pay()} disabled={busy}>
        {busy ? (
          <>
            <span className="spin" aria-hidden /> {state === "opening" ? "Opening…" : "Waiting for your payment…"}
          </>
        ) : (
          <>
            <LockIcon /> {failed || state === "none" ? "Try again: pay" : "Pay"} ₹{price} with UPI
          </>
        )}
      </button>
      <p className="ps-ways">{desktop ? "Scan the QR code with any UPI app, or pay by card" : "Google Pay, PhonePe, Paytm, any UPI app, or card"}</p>
      <TrustRow />
      <p className="ps-fine">Once you pay, the watermark goes by itself. If it doesn&rsquo;t and we can&rsquo;t fix it, you get a full refund.</p>
      {sendable ? <SendPayLink name={name} title={title} price={price} /> : null}
      <AgreeNote paying />
      {children}
    </section>
  );
}

/** ?pay=1 on or off in the address, everything else (?to=) kept. */
export function setPayParam(on: boolean) {
  const url = new URL(window.location.href);
  on ? url.searchParams.set("pay", "1") : url.searchParams.delete("pay");
  window.history.replaceState(window.history.state, "", url);
}

/** The pay sheet for anybody without the owner key. Nothing of the couple's tools in it. */
export function PaySheet({ payment, name, title, fromLink, doneLabel, onClose }: { payment: Payment; name: string; title: string; fromLink: boolean; doneLabel?: string; onClose: () => void }) {
  const paid = payment.state === "paid";
  const cleared = payment.state === "cleared"; // somebody else paid: no thanks to give, and perhaps a refund
  const clean = payment.state === "clean";
  return (
    <div className="owner-back" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => sheetKeys(e, onClose)}>
      {paid ? <Confetti y={30} /> : null}
      <div className="owner-sheet" ref={focusSheet} tabIndex={-1} role="dialog" aria-modal="true" aria-label={paid ? "Payment received" : cleared || clean ? "Already paid" : "Remove the watermark"}>
        <button className="os-x" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {paid || cleared || clean ? (
          <section className="os-pay simple" role="status">
            <h3>{paid ? "Watermark removed 🎉" : "This invite is already paid"}</h3>
            {paid ? (
              <p className="os-sub">Payment received, thank you. Every guest now sees the clean invite, on the same link.</p>
            ) : clean ? (
              <p className="os-sub">
                The watermark is gone for every guest, and there is nothing more to pay. If it was paid twice,{" "}
                <a href="/refunds" target="_blank" rel="noopener">
                  we refund one
                </a>
                .
              </p>
            ) : (
              <p className="os-sub">
                Every guest sees it without the watermark. If you were charged too,{" "}
                <a href="/refunds" target="_blank" rel="noopener">
                  we refund it
                </a>
                .
              </p>
            )}
            <button className="btn primary os-cta big" onClick={onClose}>
              {doneLabel ?? "Watch the invite"}
            </button>
          </section>
        ) : (
          <PayPanel payment={payment} name={name} title={title} kicker={title} heading="Remove the watermark" sub="One payment for everything on this link. Every guest sees it clean." sendable={!fromLink}>
            <button className="os-later" onClick={onClose}>
              Not now
            </button>
          </PayPanel>
        )}
      </div>
    </div>
  );
}

/** Ref of a sheet: takes the focus when it opens, or keys would still go to the invite behind it. Outside the components,
    so it runs once per opening and never steals the focus from a box in the sheet. */
export const focusSheet = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

/** Keys typed in a sheet stay there: the invite behind it takes Space and the arrows (and Space presses buttons). */
export function sheetKeys(e: React.KeyboardEvent, onClose: () => void) {
  e.stopPropagation();
  if (e.key === "Escape") onClose();
}
