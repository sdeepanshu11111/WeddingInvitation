import { checkoutDevice, recordPayment } from "./links";
import { trackPaymentConfirmed } from "./mixpanel";

/** Gives up waiting after `ms` (the work itself goes on). The buyer is waiting for the answer, and a database that hangs
    must not use up the function's time. */
export const within = <T>(ms: number, work: Promise<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("no answer in " + ms + " ms")), ms);
    work.then(resolve, reject).finally(() => clearTimeout(id));
  });

/**
 * Bookkeeping once a payment is confirmed, for /api/pay/verify (the browser's callback), /api/pay/webhook (Razorpay's
 * own report) and /api/pay/status (a browser that lost the callback): the payment goes on the link's record (idempotent by payment id), and whoever recorded
 * it first (`fresh`, what markPaid() returned) sends the server's one `payment_confirmed` event to Mixpanel.
 * Never throws: by now the link is unlocked, and a bookkeeping error must not become "could not confirm the payment"
 * for the buyer or a retry storm from Razorpay.
 */
export async function afterPayment(link: string, p: { paymentId: string; orderId: string; amountInr: number; templateId: string; via: "checkout" | "webhook" | "status" }, fresh: boolean) {
  await within(5000, recordPayment(link, p)).catch((e) => console.error("Payment not recorded:", e?.message));
  if (!fresh) return;
  const device = await within(3000, checkoutDevice(link, p.orderId)).catch(() => null);
  await trackPaymentConfirmed(link, { ...p, device });
}
