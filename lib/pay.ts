/* Browser side of paid links: Razorpay Checkout for removing a link's watermark.
   The server creates the order and verifies the payment (app/api/pay/*).
   A payment can outlive this tab: on Android, switching to the UPI app may kill it. So the order is remembered on the
   device before Checkout opens (fp.paying), and the page asks the server about it later (askPayment, followPayment). */

import { BRAND } from "./brand";
import { deviceId, inviteId, track } from "./analytics";
import { savedEmail, savedPhone } from "./contact";

let checkoutScript: Promise<void> | null = null;

/** Razorpay's checkout.js, loaded on first use only. */
function loadCheckout(): Promise<void> {
  if ((window as any).Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => {
      checkoutScript = null;
      reject(new Error("The payment page did not load. Check your internet and try again."));
    };
    document.head.appendChild(s);
  });
  return checkoutScript;
}

/** Starts loading Checkout when a pay sheet opens, so the tap on Pay is quick. Creates no order: an order means
    "tried to pay" in our records. */
export const warmCheckout = () => void loadCheckout().catch(() => {});

/* ---- the payment this device started ---- */

const PAYING = "fp.paying"; // link name → its last order
const FRESH_MS = 24 * 3600_000; // older than this, only the server still looks (webhook, /api/pay/order)
/** amount: rupees. received: Razorpay told this browser the money is taken, so it is never again "not paid" here.
    closed: Checkout was closed and Razorpay knew of no payment; still asked about, but quietly.
    counted: its payment_completed is sent (another tab reads the same record). */
type Pending = { orderId: string; at: number; amount: number; received?: boolean; closed?: boolean; counted?: boolean };
let memory: Record<string, Pending> = {}; // for this tab, where storage is blocked

function readPaying(): Record<string, Pending> {
  let all: Record<string, Pending> = memory;
  try {
    all = JSON.parse(localStorage.getItem(PAYING) || "null") ?? {};
  } catch {}
  return Object.fromEntries(Object.entries(all).filter(([, p]) => typeof p?.orderId === "string" && Date.now() - p.at < FRESH_MS));
}
function writePaying(name: string, p: Pending | null) {
  const all = readPaying();
  delete all[name];
  if (p) all[name] = p;
  memory = all;
  try {
    if (Object.keys(all).length) localStorage.setItem(PAYING, JSON.stringify(all));
    else localStorage.removeItem(PAYING);
  } catch {}
}
export const pendingPayment = (name: string): Pending | null => readPaying()[name] ?? null;
/** Only for the order it is about: another tab may have started a new one since. */
export function notePayment(name: string, orderId: string, more: Partial<Pending>) {
  const p = pendingPayment(name);
  if (p?.orderId === orderId) writePaying(name, { ...p, ...more });
}
/** Once the page has said "paid" (or it turned out not to be ours). Not before: a tab that dies in between must ask again. */
export function forgetPayment(name: string, orderId?: string) {
  if (!orderId || pendingPayment(name)?.orderId === orderId) writePaying(name, null);
}

/** "unknown": could not ask (offline, server or Razorpay down). Never shown as "not paid". */
export type PayStatus = "paid" | "pending" | "none" | "unknown";
/** due: rupees still open on the link after a paid order (an old link moved to a dearer design). */
export type Answer = { status: PayStatus; due: number };

/** fetch that gives up: a request stuck on a dead connection would keep the sheet waiting for ever. */
async function post(path: string, body: unknown, ms = 20_000): Promise<Response | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const text = await res.text(); // inside the time limit too
    return new Response(text, { status: res.status });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Asks the server once what became of this order; "paid" = recorded on the link already. */
export async function askPayment(name: string, orderId: string): Promise<Answer> {
  const res = await post("/api/pay/status", { name, orderId });
  if (res?.status === 400) return { status: "none", due: 0 }; // not an order of this link
  const r = res?.ok ? await res.json().catch(() => null) : null;
  return r?.status === "paid" || r?.status === "pending" || r?.status === "none" ? { status: r.status, due: Number(r.due) || 0 } : { status: "unknown", due: 0 };
}

const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const id = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(id), resolve()), { once: true });
  });

/** Asks about one order with growing pauses, a little over a minute in all. onAnswer: after each answer, with how many
    were "none" so far. An answer that was on its way when the signal came still counts: "paid" is never dropped. */
export async function followPayment(name: string, orderId: string, signal: AbortSignal, onAnswer?: (s: PayStatus, nones: number) => void, gaps = [0, 3000, 5000, 8000, 12_000, 20_000, 25_000]): Promise<Answer> {
  let last: Answer = { status: "unknown", due: 0 };
  let nones = 0;
  for (const ms of gaps) {
    await pause(ms, signal);
    if (signal.aborted) return last;
    last = await askPayment(name, orderId);
    if (last.status === "none") nones++;
    if (last.status === "paid" || signal.aborted) return last;
    onAnswer?.(last.status, nones);
  }
  return last;
}

/** Whether somebody's payment for this link is still with their bank, on whatever device. Creates no order. */
export async function lookForPayment(name: string): Promise<PayStatus> {
  const res = await post("/api/pay/order", { name, look: true }, 30_000);
  const r = res?.ok ? await res.json().catch(() => null) : null;
  return !r ? "unknown" : r.paid ? "paid" : r.pending ? "pending" : "none";
}

/** Looks until no payment is pending any more, for about five minutes (Razorpay gives a payment ten). */
export async function watchForPayment(name: string, signal: AbortSignal): Promise<PayStatus> {
  let last: PayStatus = "pending";
  for (const ms of [4000, 6000, 10_000, 15_000, 20_000, ...Array(8).fill(30_000)]) {
    await pause(ms, signal);
    if (signal.aborted) return last;
    last = await lookForPayment(name);
    if (last === "paid" || last === "none") return last;
  }
  return last;
}

/** Nothing is due any more: was that this browser's earlier payment, or somebody else's? */
export async function whoPaid(name: string, trigger: "load" | "retry"): Promise<{ is: "paid"; orderId: string; due: number } | { is: "cleared" }> {
  const mine = pendingPayment(name);
  if (!mine) return { is: "cleared" };
  const { status } = await askPayment(name, mine.orderId);
  if (status === "paid" || mine.received) {
    countPayment(name, mine.orderId, trigger);
    return { is: "paid", orderId: mine.orderId, due: 0 };
  }
  if (status === "none") forgetPayment(name, mine.orderId);
  return { is: "cleared" };
}

/** Counts this browser's own payment, once: tabs share the record, and another device's payment is not counted here.
    recovered: this tab never got Checkout's answer, it was found by asking. */
export function countPayment(name: string, orderId: string, recovered?: "checkout" | "load" | "return" | "dismiss" | "received" | "retry") {
  const p = pendingPayment(name);
  if (p?.orderId !== orderId || p.counted) return;
  notePayment(name, orderId, { counted: true });
  const invite_id = inviteId(name);
  if (recovered) track("payment_recovered", { invite_id, trigger: recovered });
  track("payment_completed", { invite_id, amount_inr: p.amount });
}

/* ---- apps that open links in a browser of their own ---- */

/** A page inside ChatGPT, Instagram, Facebook...: a UPI app often cannot be opened from there. Null in a real browser. */
export function inAppBrowser(): "android" | "ios" | null {
  const ua = navigator.userAgent;
  const named = /FBAN|FBAV|FB_IAB|Instagram|ChatGPT|Snapchat|LinkedInApp|Line\//i.test(ua);
  if (/Android/i.test(ua)) return named || /; wv\)/.test(ua) ? "android" : null;
  // An iPad calls itself a Mac. Every real iOS browser says "Safari/"; an app's own web view doesn't.
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios && (named || !/Safari\//.test(ua)) ? "ios" : null;
}

/** The invite's address with ?pay=1: opens a pay sheet for anybody, on any phone (PaySheet.tsx). */
export const payUrl = (name: string) => window.location.origin + "/e/" + name + "?pay=1";

/** Android: the same page in Chrome (an intent link). Without Chrome it falls back to the plain address. */
export function chromeUrl(name: string) {
  const url = payUrl(name);
  return "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=" + window.location.protocol.replace(":", "") + ";package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(url) + ";end";
}

/* ---- paying ---- */

/**
 * paid: this browser's payment, confirmed by the server. cleared: nothing was due any more, somebody else had paid.
 * cancelled: Checkout was closed (a UPI payment may still arrive: followPayment). received: Razorpay took the money but
 * our server has not confirmed it. elsewhere: a payment for this link, from any device, is still with a bank.
 * stopped: the page called it off.
 */
export type PayResult = { is: "paid"; orderId: string; due: number } | { is: "cancelled" | "received"; orderId: string } | { is: "cleared" | "elsewhere" | "stopped" };

type PayOptions = {
  pack?: boolean;
  /** Go on although somebody's payment is pending. */
  anyway?: boolean;
  /** Closes Checkout: the payment was found some other way. */
  signal?: AbortSignal;
  onStep?: (step: "open" | "received") => void;
};

/** Opens Checkout for removing the watermark from /e/<name>. */
export async function payToRemoveWatermark(name: string, title: string, priceInr: number, opts: PayOptions = {}): Promise<PayResult> {
  const invite_id = inviteId(name);
  // priceInr is what the page showed; the amount actually charged is the server's (app/api/pay/order).
  // pack: the wedding pack (lib/pricing.ts): this invite now, the couple's others from it (lib/pack.ts).
  track("payment_started", { invite_id, amount_inr: priceInr, is_in_app: !!inAppBrowser() });
  try {
    const r = await checkout(name, title, opts);
    if (r.is === "cancelled") track("payment_cancelled", { invite_id });
    return r;
  } catch (e) {
    track("payment_failed", { invite_id });
    throw e;
  }
}

async function checkout(name: string, title: string, { pack = false, anyway, signal, onStep }: PayOptions): Promise<PayResult> {
  // device: this browser's anonymous analytics id, so the server's own "payment_confirmed" lands on the same visitor
  // even if this tab is gone by then (a UPI app switch can close it). Null when analytics is off or blocked.
  const device = await deviceId();
  const res = await post("/api/pay/order", { name, device, pack, anyway }, 30_000);
  const order = await res?.json().catch(() => null);
  if (!res || !order || res.status >= 500) throw new Error("The payment could not start. Check your internet and try again.");
  if (!res.ok) throw new Error(order.error || "The payment could not start. Please try again.");
  // Nothing due: this link is clean already. For a pack that means nothing was bought, so say so instead of "paid".
  if (order.paid && pack) throw new Error("This invite is already paid. Get the pack from one of your other invites.");
  if (order.paid) return whoPaid(name, "retry");
  if (order.pending) return { is: "elsewhere" };
  await loadCheckout();
  if (signal?.aborted) return { is: "stopped" };
  const orderId: string = order.orderId;
  const amount: number = order.amount / 100; // Razorpay amounts are in paise
  const asking = new AbortController();
  return new Promise<PayResult>((resolve) => {
    let over = false;
    let received = false;
    const end = (r: PayResult) => {
      if (over) return;
      over = true;
      asking.abort();
      document.removeEventListener("visibilitychange", back);
      resolve(r);
    };
    const rzp = new (window as any).Razorpay({
      key: order.keyId,
      order_id: orderId,
      amount: order.amount,
      currency: order.currency,
      name: BRAND,
      description: (pack ? "Wedding pack (every invite, no watermark): " : "Premium invite link (no watermark): ") + title,
      theme: { color: "#a01d38" },
      retry: { enabled: true },
      // UPI first, on its own. No `flows` or `apps`: Razorpay then shows what the account and the phone support (UPI apps
      // on a phone, a QR code on a computer), and typing a UPI ID (collect) is going away since February 2026.
      config: {
        display: {
          blocks: { upi: { name: "Pay with any UPI app", instruments: [{ method: "upi" }] } },
          sequence: ["block.upi", "card", "netbanking", "wallet"],
          preferences: { show_default_blocks: true },
        },
      },
      // What they gave in the Share step on this device: less to type.
      prefill: { contact: savedPhone() || undefined, email: savedEmail() || undefined },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        // The money is taken. Written down before anything can fail, also when we had stopped waiting for this Checkout.
        received = true;
        notePayment(name, orderId, { received: true, closed: false });
        if (over) return;
        onStep?.("received");
        const due = await verify({ name, orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        if (due === null) return end({ is: "received", orderId });
        countPayment(name, orderId);
        end({ is: "paid", orderId, due });
      },
      // A failed attempt keeps Checkout open so the buyer can retry; closing it ends the flow.
      modal: { ondismiss: () => received || end({ is: "cancelled", orderId }) },
    });
    // Back from the UPI app with Checkout still open: it normally notices the payment itself. If it doesn't (its own
    // connection died in the background), ask our server and close it.
    const back = async () => {
      if (document.hidden || over || received) return;
      const a = await followPayment(name, orderId, asking.signal, undefined, [5000, 8000, 15_000]);
      if (a.status !== "paid" || over || received) return;
      countPayment(name, orderId, "checkout");
      end({ is: "paid", orderId, due: a.due });
      rzp.close?.();
    };
    document.addEventListener("visibilitychange", back);
    signal?.addEventListener("abort", () => {
      if (over || received) return;
      end({ is: "stopped" });
      rzp.close?.();
    });
    writePaying(name, { orderId, at: Date.now(), amount }); // before Checkout: after the switch may be too late
    rzp.open();
    onStep?.("open");
    track("checkout_opened", { invite_id: inviteId(name), amount_inr: amount });
  });
}

/**
 * Asks the server to confirm the payment and remove the watermark; returns the rupees still due (0). Retried when the
 * network or the server fails (confirming twice is harmless). Null = no confirmation: the money is taken all the same,
 * so the caller goes on asking /api/pay/status, which needs no signature, and never says "try again".
 */
async function verify(body: { name: string; orderId: string; paymentId: string; signature: string }): Promise<number | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await new Promise((r) => setTimeout(r, attempt * 1500));
    const v = await post("/api/pay/verify", body);
    if (v?.ok) return Number((await v.json().catch(() => null))?.due) || 0;
    if (v?.status === 400) break;
  }
  return null;
}
