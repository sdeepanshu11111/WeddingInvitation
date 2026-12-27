import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { PAYMENTS } from "@/lib/features";
import { priceForLink } from "@/lib/pricing";
import { amountDue, getLiveProject, getShare } from "@/lib/server/share";
import { SITE_URL } from "@/lib/site";
import { LiveInvite } from "./LiveInvite";
import { BRAND } from "@/lib/brand";
import { ShareButtons } from "./ShareButtons";
import { occasionOf } from "@/lib/occasion";

/* Public page for a shared invitation. Server-rendered, so the Open Graph tags
   are in the HTML and WhatsApp/Telegram show a preview card.
   Live shares play the animation in the browser; video shares play the MP4.

   A share changes only when its owner republishes it or pays (both revalidate
   this path), so each page is rendered on its
   first visit and then served from the cache (on-demand ISR): the other few
   hundred guests get it from the CDN without running any server code.
   Nothing here may read headers/cookies, or the page turns dynamic again.
   Names are guessable, so POST /api/share calls revalidatePath("/e/" + name)
   in case someone opened it before it existed (a cached 404). */

export const revalidate = false;
export function generateStaticParams() {
  return []; // none at build time; each one renders on first visit
}

/** Great Vibes and Cinzel, latin, as app/fonts.css names them (after `node scripts/fetch-fonts.mjs`, look here too). */
const COVER_FONTS = ["/fonts/great-vibes-8b85738c0d80.woff2", "/fonts/cinzel-46932d16807a.woff2"];
const DESCRIPTION = "You're invited! Tap to open the invitation.";
/** Preview cards need absolute URLs: SITE_URL when set, else the site the share was made on (the host in the
    link the couple sent; a production domain that is not live yet would break the card), else the default. */
const absFor = (s: { origin?: string }) => (p: string) => (process.env.SITE_URL ? SITE_URL : s.origin ?? SITE_URL) + p;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const s = await getShare(params.slug);
  if (!s) return { title: "Invitation not found" };
  const project = s.kind === "live" ? await getLiveProject(s.token) : null;
  const about = (project && occasionOf(project.templateId)?.about) ?? DESCRIPTION;
  const base = { title: s.title, description: about, robots: { index: false, follow: false } };
  const abs = absFor(s.kind === "live" ? s : {});
  if (s.kind === "live") {
    // Versioned, so the card can never be a copy cached before this share existed (see ./card/route.tsx).
    const images = [{ url: abs("/e/" + s.token + "/card?v=" + (s.updatedAt ?? s.createdAt)), width: 1200, height: 630, alt: s.title }];
    return { ...base, openGraph: { title: s.title, description: about, type: "website", images }, twitter: { card: "summary_large_image", images } };
  }
  const video = abs("/api/share/" + s.token + "/video");
  return { ...base, openGraph: { title: s.title, description: DESCRIPTION, type: "video.other", videos: [{ url: video, type: "video/mp4" }] } };
}

export default async function WatchPage({ params }: { params: { slug: string } }) {
  const s = await getShare(params.slug);
  if (!s) notFound();

  if (s.kind === "live") {
    // A storage error throws (an error page that is not cached); only a missing project is "not found".
    const project = await getLiveProject(s.token);
    if (!project) notFound();
    // Free links carry a watermark while paid links are on; paying revalidates this page (api/pay/verify).
    // What is still due is the design's price (lib/pricing.ts) minus what was paid; free designs never have one.
    // priceForLink: a link made while its design was free stays free (lib/pricing.ts, FREE_UNTIL).
    const price = priceForLink(project.templateId, s);
    const due = PAYMENTS ? await amountDue(s.token, price, s.flat) : 0;
    // The cover's two faces come with the page, so the names never change letters under the guest's eyes.
    for (const f of COVER_FONTS) preload(f, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    // The invitation's own dark from the first paint: the site's cream showed for a moment before the cover did.
    const ground = /^#[0-9a-f]{3,8}$/i.test(s.card?.bg2 ?? "") ? s.card.bg2 : "#16080d";
    return (
      <>
        <style>{"html, body { background: " + ground + "; }"}</style>
        <LiveInvite project={project} title={s.title} name={s.token} watermark={due > 0} price={due} free={PAYMENTS && price === 0} />
      </>
    );
  }

  const video = "/api/share/" + s.token + "/video";
  return (
    <main
      className="guest-ui"
      style={{
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        padding: "28px 16px 36px",
        background: "radial-gradient(ellipse at 50% 0%, #2a1d22 0%, var(--bg) 70%)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 11, letterSpacing: "0.32em", textTransform: "uppercase", color: "var(--gold)" }}>You&apos;re invited</div>
        <h1 style={{ fontFamily: "var(--f-vibes)", fontWeight: 400, fontSize: 46, margin: "6px 0 0", color: "var(--gold-2)", lineHeight: 1.15 }}>{s.title}</h1>
      </div>
      <video
        src={video}
        controls
        autoPlay
        playsInline
        preload="metadata"
        style={{
          width: s.vertical ? "min(100%, 420px, calc((100vh - 230px) * 9 / 16))" : "min(100%, 960px)",
          aspectRatio: s.vertical ? "9 / 16" : "16 / 9",
          minWidth: s.vertical ? 240 : undefined,
          borderRadius: 14,
          background: "#000",
          boxShadow: "0 24px 60px rgba(0,0,0,.55)",
        }}
      />
      <ShareButtons title={s.title} videoPath={video} fileName={s.file} />
      <div style={{ fontSize: 11, color: "var(--muted)" }}>Made with {BRAND}</div>
    </main>
  );
}
