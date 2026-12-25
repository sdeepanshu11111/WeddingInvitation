import { NextResponse } from "next/server";
import { PAYMENTS } from "@/lib/features";
import { checkoutSignatureValid, confirmPayment } from "@/lib/server/razorpay";
import { settlePayment } from "@/lib/server/settlePayment";
import { orderBelongsTo } from "@/lib/server/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * POST { name, orderId, paymentId, signature } from Checkout's success callback.
 * Checks the signature, that the order was made for this link, and with
 * Razorpay that the money was captured; then the watermark is removed.
 */
export async function POST(req: Request) {
  if (!PAYMENTS) return NextResponse.json({ error: "Payments are not set up" }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as Record<string, string>;
  const { name, orderId, paymentId, signature } = b;
  if (!checkoutSignatureValid(orderId, paymentId, signature)) return NextResponse.json({ error: "Payment signature is invalid" }, { status: 400 });
  let due = 0;
  try {
    // Inside the try: if storage cannot be asked right now, answer 502 so the browser retries (a 4xx is final).
    if (!(await orderBelongsTo(name, orderId))) return NextResponse.json({ error: "That payment is for a different link" }, { status: 400 });
    const p = await confirmPayment(orderId, paymentId);
    due = await settlePayment(name, { orderId, paymentId, amount: p.amount, contact: p.contact, email: p.email }, "checkout");
  } catch (e: any) {
    return NextResponse.json({ error: "Could not confirm the payment: " + (e?.message || e) }, { status: 502 });
  }
  return NextResponse.json({ ok: true, due }); // due: still open on the link (see /api/pay/status)
}
