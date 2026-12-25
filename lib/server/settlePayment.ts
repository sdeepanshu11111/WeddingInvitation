import { revalidatePath } from "next/cache";
import { LEADS } from "../features";
import { priceForLink } from "../pricing";
import { afterPayment, within } from "./afterPayment";
import { savePaymentLead } from "./leads";
import { confirmPayment, noSuchOrder, orderPayments } from "./razorpay";
import { amountDue, getLiveProject, getShare, markPack, markPaid, orderRecord } from "./share";

/* What a confirmed payment does to a link. One copy, because four callers report the same payment, in any order and
   more than once: Checkout's callback (/api/pay/verify), Razorpay's webhook, the browser asking again after its tab was
   lost (/api/pay/status), and the next person to tap Pay (/api/pay/order). Every step is idempotent. */

type Via = "checkout" | "webhook" | "status";

/** Removes the watermark for a payment Razorpay has confirmed (amount: paise) and returns the rupees still due on the
    link: 0, except after an old link moved to a dearer design or a greeting card became a wedding. Throws when storage fails, so the caller answers with an
    error and is asked again. */
export async function settlePayment(name: string, p: { orderId: string; paymentId: string; amount: number; contact?: string; email?: string }, via: Via): Promise<number> {
  const { orderId, paymentId } = p;
  const link = await linkPrice(name);
  // A wedding pack pays more than this one design costs on purpose: no "REFUND NEEDED" for it (markPaid).
  const order = await orderRecord(name, orderId);
  const pack = order?.pack === true;
  const fresh = await markPaid(name, { orderId, paymentId, amount: p.amount, paidAt: Date.now(), ...(order?.card ? { part: true as const } : null) }, pack ? Number.MAX_SAFE_INTEGER : link.price, !pack && link.flat);
  if (pack) await markPack(name, { orderId, paymentId }); // this link now holds the couple's pack (app/api/pay/pack)
  // Drop the cached watermarked page now, before the bookkeeping: a database that hangs must not leave a paid link marked.
  revalidatePath("/e/" + name);
  await Promise.all([
    LEADS ? within(5000, savePaymentLead(name, p)).catch((e) => console.error("Lead not saved:", e?.message)) : null,
    afterPayment(name, { paymentId, orderId, amountInr: Math.round(p.amount / 100), templateId: link.templateId, via }, fresh),
  ]);
  return amountDue(name, link.price, link.flat);
}

/** pending: the buyer's bank or UPI app has not answered yet. none: nobody paid on it so far, or every try failed; a UPI
    payment can still turn good up to 3 days later, and then the webhook reports it. refunded: paid and given back.
    gone: Razorpay has no such order for our keys (they changed since). Not "none": it cannot tell us that nobody paid. */
export type OrderState = "paid" | "pending" | "none" | "refunded" | "gone";

/**
 * Asks Razorpay what became of orders of this link (recorded on it: orderBelongsTo, recentOrders) and settles those
 * that were paid. Throws when Razorpay or storage cannot be asked: that must never look like "none" to someone whose
 * money has left.
 */
export async function settleOrders(name: string, orderIds: string[]): Promise<OrderState[]> {
  const found = await Promise.all(orderIds.map((id) => orderPayments(id).catch((e) => (noSuchOrder(e) ? null : Promise.reject(e)))));
  const states: OrderState[] = [];
  // One after the other: two payments written at the same moment would lose one of them (markPaid reads, then writes).
  for (const [i, all] of found.entries()) {
    if (!all) {
      states.push("gone");
      continue;
    }
    const good = all.find((p) => p.status === "captured") ?? all.find((p) => p.status === "authorized");
    if (good) {
      const p = await confirmPayment(orderIds[i], good.id); // captures it if the account doesn't do that by itself
      await settlePayment(name, { orderId: orderIds[i], paymentId: p.id, amount: p.amount, contact: p.contact, email: p.email }, "status");
      states.push("paid");
    } else states.push(all.some((p) => p.status === "refunded") ? "refunded" : all.some((p) => p.status === "created") ? "pending" : "none");
  }
  return states;
}

/** Rupees still due on this link. */
export async function dueOn(name: string): Promise<number> {
  const link = await linkPrice(name);
  return amountDue(name, link.price, link.flat);
}

/** What this link costs (lib/pricing.ts, priceForLink: a link never costs more than when it was made). */
async function linkPrice(name: string): Promise<{ price: number; flat?: boolean; templateId: string }> {
  const [share, project] = await Promise.all([getShare(name), getLiveProject(name)]);
  const live = share?.kind === "live" ? share : { createdAt: Date.now(), flat: true as const, price: undefined };
  const templateId = project?.templateId ?? "";
  return { price: priceForLink(templateId, live), flat: live.flat, templateId };
}
