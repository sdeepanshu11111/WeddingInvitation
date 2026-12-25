import { NextResponse } from "next/server";
import { webhookSignatureValid } from "@/lib/server/razorpay";
import { settlePayment } from "@/lib/server/settlePayment";
import { orderBelongsTo } from "@/lib/server/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Razorpay webhook (event: order.paid). Backup for when the buyer closes the
 * tab before Checkout's callback reaches /api/pay/verify, and the only report of a
 * payment that turns good hours later. Set it up in the
 * Razorpay Dashboard → Webhooks with URL <site>/api/pay/webhook and the same
 * secret as RAZORPAY_WEBHOOK_SECRET.
 * A storage error is left to throw: Razorpay sends the event again after a 500.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!webhookSignatureValid(raw, req.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  const event = JSON.parse(raw);
  if (event?.event !== "order.paid") return NextResponse.json({ ignored: event?.event ?? null });
  const order = event.payload?.order?.entity;
  const payment = event.payload?.payment?.entity;
  const name = order?.notes?.share;
  if (typeof name !== "string" || !(await orderBelongsTo(name, order.id))) return NextResponse.json({ ignored: "unknown order" });
  await settlePayment(name, { orderId: order.id, paymentId: payment?.id ?? "", amount: order.amount_paid ?? 0, contact: payment?.contact, email: payment?.email }, "webhook");
  return NextResponse.json({ ok: true });
}
