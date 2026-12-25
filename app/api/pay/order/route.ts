import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PAYMENTS } from "@/lib/features";
import { PACK_PRICE_INR, packCovers, priceForLink } from "@/lib/pricing";
import { createOrder, fetchOrder, publicKeyId } from "@/lib/server/razorpay";
import { within } from "@/lib/server/afterPayment";
import { settleOrders } from "@/lib/server/settlePayment";
import { recordCheckout } from "@/lib/server/links";
import { amountDue, getLiveProject, getShare, recentOrders, recordOrder } from "@/lib/server/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** POST { name, device?, pack?, anyway?, look? } -> Razorpay order for what is still due on that link (its design's price,
    lib/pricing.ts; never an amount from the browser): { orderId, amount, currency, keyId }, or { paid: true } when nothing
    is due, or { pending: true } when somebody's payment for this link is still with their bank.
    The link's own recent orders are looked at first, whoever made them: a payment started in ChatGPT's browser must be
    known in Chrome and on a parent's phone. An unpaid one is used again, since Razorpay takes money for an order only
    once: trying again, on any device, cannot charge twice.
    anyway: go on although a payment is pending. look: only look, never make an order ({ pending } or { paid }).
    pack: the wedding pack instead (PACK_PRICE_INR), offered only on a watermarked invite whose design it covers.
    device: the buyer's anonymous Mixpanel id, kept with the checkout record so the server's `payment_confirmed`
    lands on the same person (lib/server/mixpanel.ts). */
export async function POST(req: Request) {
  if (!PAYMENTS) return NextResponse.json({ error: "Payments are not set up" }, { status: 404 });
  const { name, device, pack, anyway, look } = (await req.json().catch(() => ({}))) as { name?: string; device?: string; pack?: boolean; anyway?: boolean; look?: boolean };
  try {
    // Inside the try: a storage error is "try again" (502), not "no such link".
    const share = typeof name === "string" ? await getShare(name) : null;
    if (share?.kind !== "live") return NextResponse.json({ error: "No such invite link" }, { status: 404 });
    const project = await getLiveProject(share.token);
    if (!project) return NextResponse.json({ error: "No such invite link" }, { status: 404 });
    const price = priceForLink(project.templateId, share); // a link made while its design was free costs 0
    let due = await amountDue(share.token, price, share.flat);
    if (due <= 0) {
      // Nothing to pay (paid, or a free design), yet someone still sees the watermark: refresh the cached page.
      revalidatePath("/e/" + share.token);
      return NextResponse.json({ paid: true });
    }
    if (pack === true && !packCovers(price)) return NextResponse.json({ error: "The wedding pack doesn't cover this design" }, { status: 400 });

    const recent = await recentOrders(share.token);
    const states = await settleOrders(share.token, recent.map((o) => o.orderId));
    if (states.includes("paid")) {
      due = await amountDue(share.token, price, share.flat);
      if (due <= 0) return NextResponse.json({ paid: true });
    }
    const pending = states.includes("pending");
    if (look === true || (pending && anyway !== true)) return NextResponse.json({ pending });

    const amount = pack === true ? PACK_PRICE_INR : due;
    const again = recent.filter((o, i) => (states[i] === "none" || states[i] === "pending") && (o.pack === true) === (pack === true));
    for (const o of again) {
      if ((o.amountInr ?? (await fetchOrder(o.orderId)).amount / 100) !== amount) continue;
      return NextResponse.json({ orderId: o.orderId, amount: amount * 100, currency: "INR", keyId: publicKeyId(), name: share.token });
    }
    const order = await createOrder(share.token, amount * 100, pack === true);
    await recordOrder(share.token, order.id, amount, pack === true);
    // The checkout attempt on the link's record: an order with no payment after it is someone who tried to pay.
    await within(3000, recordCheckout(share.token, { orderId: order.id, amountInr: amount, device: typeof device === "string" ? device.slice(0, 80) : null })).catch((e) =>
      console.error("Checkout not recorded:", e?.message),
    );
    return NextResponse.json({ orderId: order.id, amount: amount * 100, currency: "INR", keyId: publicKeyId(), name: share.token });
  } catch (e: any) {
    return NextResponse.json({ error: "Could not start the payment: " + (e?.message || e) }, { status: 502 });
  }
}
