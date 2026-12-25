import { NextResponse } from "next/server";
import { PAYMENTS } from "@/lib/features";
import { dueOn, settleOrders } from "@/lib/server/settlePayment";
import { orderBelongsTo } from "@/lib/server/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * POST { name, orderId } -> { status: "paid" | "pending" | "none", due? }
 * For a browser that lost Checkout's callback: on Android, switching to the UPI app can kill the tab, and the couple
 * comes back to a watermark although the money has left. Paid = the watermark is removed before this answers.
 * due: rupees still open on the link after it (0, except on an old link moved to a dearer design).
 * No signature here, so nothing is taken from the browser: the order must be recorded on this link, and Razorpay says
 * whether it was paid.
 */
export async function POST(req: Request) {
  if (!PAYMENTS) return NextResponse.json({ error: "Payments are not set up" }, { status: 404 });
  const { name, orderId } = (await req.json().catch(() => ({}))) as { name?: unknown; orderId?: unknown };
  if (typeof name !== "string" || typeof orderId !== "string") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  try {
    if (!(await orderBelongsTo(name, orderId))) return NextResponse.json({ error: "That payment is for a different link" }, { status: 400 });
    const [state] = await settleOrders(name, [orderId]);
    if (state === "paid") return NextResponse.json({ status: "paid", due: await dueOn(name) });
    if (state === "gone") throw new Error("Razorpay does not know this order");
    return NextResponse.json({ status: state === "pending" ? "pending" : "none" });
  } catch (e: any) {
    // Never "none": the browser keeps the order and asks again.
    return NextResponse.json({ error: "Could not check the payment: " + (e?.message || e) }, { status: 502 });
  }
}
