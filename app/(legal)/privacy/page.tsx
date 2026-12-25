import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/seo";
import { LEADS, META_PIXEL_ID } from "@/lib/features";
import { LEGAL, OPERATOR } from "@/lib/legal";

export const metadata: Metadata = pageMeta("Privacy Policy · " + BRAND, `How ${BRAND} collects, uses and protects your information.`, "/privacy");

/* Keep this in step with what the app really does: Blob storage for share links (lib/server/share.ts),
   Razorpay (lib/server/razorpay.ts), Mixpanel (lib/analytics.ts, AGENTS.md), local autosave (lib/project.ts).
   Google Analytics (lib/analytics.ts, AGENTS.md), Google AdSense (components/AdSense.tsx, AGENTS.md), Vercel Web
   Analytics (components/VercelAnalytics.tsx). The Meta Pixel paragraphs show only while the pixel is on
   (META_PIXEL=1; off since 2026-11-14, no Meta ads run). WhatsApp numbers and payers' contacts (lib/server/leads.ts) only
   while LEADS is on. The wedding page: what a link publishes is forLink (lib/carry.ts); its map comes from Google on a tap.
   Section 5 names every key we keep in the browser (fp.*). Adding a tracker or a new processor means updating sections 2, 4 and 5. */
export default function Privacy() {
  const mail = <a href={"mailto:" + LEGAL.email}>{LEGAL.email}</a>;
  return (
    <article>
      <h1>Privacy Policy</h1>
      <p className="legal-meta">Last updated: {LEGAL.updated}</p>

      <p>
        {OPERATOR} (&ldquo;{BRAND}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) lets you design animated wedding and function invitations and share
        them with your guests as a link. This policy explains what information we collect when you use our website, why, who we share it with, and the
        choices you have. It is written to meet India&rsquo;s Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000 and its
        rules. By using {BRAND} you agree to this policy.
      </p>

      <h2>1. Information you give us</h2>
      <ul>
        <li>
          <b>Invitation content</b>: the names, dates, times, venues, event schedules, messages, photos, videos and music you add to an invitation, and what you
          write for its wedding page: a welcome note, more functions, the dress code, your story, photos and notes for guests. While
          you are editing, this stays in your own browser (saved automatically on your device) and is not sent to us.
        </li>
        <li>
          <b>Shared invitations</b>: when you tap &ldquo;Get wedding link&rdquo; and create a link, we upload that invitation&rsquo;s content and media to our
          servers so your guests can open it. That includes the wedding page unless you switched it off: its words and photos are published with the link
          (the photos are made smaller on your device first). The link name (for example <i>/e/1-aarav-ananya</i>) is part of the web address.
          {LEADS
            ? " We also keep a private record of each link: its address, the design, when it was made and changed, the kind of device it was made on, the site that brought you to us (for example a search engine), and its payment status."
            : ""}
        </li>
        {LEADS ? (
          <li>
            <b>Your WhatsApp number or email</b>: after you create a link, your invitation page (on the device you made it on) lets you leave a WhatsApp
            number or an email address. It is optional: the link works without it. A number you already gave on that device is kept with the new links
            you make there too. If you give one, we keep it
            privately with the name of that link (it is never part of the invitation your guests see) and use it only to contact you about that
            invitation, for example to help you or to remind you while it still has the watermark. We never sell it or share it for anyone else&rsquo;s
            use. Reply STOP at any time and we will not contact you again.
          </li>
        ) : null}
        <li>
          <b>Payments</b>: if you buy the Premium plan, payment is handled by Razorpay. You enter your card, UPI, net-banking or wallet details, phone
          number and email on Razorpay&rsquo;s secure checkout, not on our site.{" "}
          {LEADS
            ? "We receive and keep the order ID, payment ID, amount, time, the invitation the payment was for, and the phone number and email you gave Razorpay, so we can help you with your purchase."
            : "We receive and keep only the order ID, payment ID, amount, time and the invitation the payment was for."}{" "}
          We never see or store your full card or bank details.
        </li>
        {LEADS ? (
          <li>
            <b>Reviews</b>: your invitation page (on the device you made it on) lets you rate your invitation. It is optional. If you do, we keep
            your rating, what you wrote, the name and city you typed and which invitation it is about. We show the rating, the words, that name
            and city on our website only if you tick the box to allow it, and only after we have read it; never the invitation&rsquo;s link.
            Ask us at any time and we will take it down or delete it. If a customer sends us feedback by message, we show it only with their
            permission.
          </li>
        ) : null}
        <li>
          <b>Messages to us</b>: if you email us, we keep your email address and what you write so we can reply.
        </li>
      </ul>

      <h2>2. Information collected automatically</h2>
      <ul>
        <li>
          <b>Usage analytics</b>: we use Mixpanel to understand how the product is used, for example which templates are chosen and whether links are
          created. It records events with an anonymous device ID stored in your browser, your browser and device type, and an approximate location
          (city or region) derived from your IP address. We do not send names, photos, venues, link names or any other invitation content to Mixpanel,
          and we do not record your screen. When a payment is confirmed, our server sends Mixpanel one event with the amount and the
          anonymous device ID, so sales are counted correctly.
        </li>
        {LEADS ? (
          <li>
            <b>Invitation opens</b>: we count how many times each invitation is opened and watched to the end, to see how far it travelled.
            It is a number only: nothing about the guest is stored with it. Invitations used to have a &ldquo;Send
            blessings&rdquo; button too: we no longer count those taps, but the totals from before are still kept with the invitation.
          </li>
        ) : null}
        <li>
          <b>RSVPs and the couple&apos;s quiz</b>: a guest&apos;s RSVP (their name, how many are coming, which functions, food, a message) is written
          into WhatsApp on their own phone and goes from there to the family; it never reaches our servers.
          {LEADS
            ? " We only add one to the invitation's counts (attending, maybe, can't come, and how many people), which the couple sees on their invite, and one to its quiz score (answered, answered right). Your device remembers that it replied, so a changed answer moves the count instead of adding one."
            : ""}{" "}
          The RSVP numbers on an invitation are the ones the couple chose to show their guests.
        </li>
        <li>
          <b>Website analytics</b>: we use Google Analytics on our website pages and in the editor to count visits and to see which pages are viewed
          and where visitors come from. It uses cookies and records the page address, your browser and device type and an approximate location
          derived from your IP address. It never receives the names, photos or other content of your invitation, and it is never used on your
          guests&rsquo; invitation pages.
        </li>
        {META_PIXEL_ID ? (
          <li>
            <b>Advertising measurement</b>: we advertise on Meta platforms (Facebook and Instagram) and use the Meta Pixel on our website pages to
            measure how well our ads work, for example whether someone who saw an ad later viewed a template, created an invitation or bought the
            Premium plan. It receives the page address, the template chosen and the amount paid, never the names, photos or other content of your
            invitation. We may also send the same events from our servers through Meta&rsquo;s Conversions API.
            Meta and other third parties may use cookies, web beacons and similar technologies to collect or receive information from our website and
            elsewhere on the internet, and use it to provide measurement services and to show ads. These tools are never used on your guests&rsquo;
            invitation pages. See section 5 for how to opt out.
          </li>
        ) : null}
        <li>
          <b>Advertisements on our website</b>: we use Google AdSense, which may show advertisements on our website pages (the home page, the
          template pages and these policy pages). Third-party vendors, including Google, use cookies and similar technologies to show ads based on
          your earlier visits to this and other websites, and to measure them. Advertisements are never shown on invitation pages, and Google never
          receives the content of your invitation. See section 5 for how to opt out.
        </li>
        <li>
          <b>Visit counts</b>: our hosting provider&rsquo;s Web Analytics (Vercel) counts page views on our website pages and in the editor. It
          sets no cookies and records the page address, the referring site, your browser and device type and your country. It is not used on
          invitation pages.
        </li>
        <li>
          <b>Designs for your state</b>: to show designs written in your language first, our website pages use the approximate Indian state your
          connection comes from (our hosting provider, Vercel, works it out from your IP address) and your phone&rsquo;s language setting. Only the
          state code is kept, in a cookie on your device for a week, and the state you pick on the designs page is remembered in your browser. We
          do not store either on our side. The guessed state only changes which designs are shown first.
        </li>
        <li>
          <b>Server logs</b>: our hosting provider keeps standard technical logs (IP address, browser, pages requested, time) for security and to keep
          the service running.
        </li>
      </ul>

      <h2>3. How we use your information</h2>
      <ul>
        <li>To build, save and show your invitation, and to publish it at the link you create.</li>
        <li>To process payments, remove the watermark from paid invitations, issue refunds and keep records required by law.</li>
        <li>To answer your questions, support requests and complaints.</li>
        {LEADS ? (
          <li>To contact you on WhatsApp or by email about your invitation, using what you gave us (help, and a reminder while it has the watermark).</li>
        ) : null}
        <li>To understand usage, fix problems, prevent fraud and abuse, and improve the product.</li>
        {META_PIXEL_ID ? <li>To measure and improve our advertising.</li> : null}
        <li>To show advertisements on our website pages.</li>
      </ul>
      <p>
        We process your information on the basis of your consent, which you give by using the service and creating a link, and where needed to provide
        the service you asked for or to comply with the law. You can withdraw consent at any time (see section 7); this does not affect what was done
        before.
      </p>

      <h2>4. Who we share it with</h2>
      <p>We do not sell your personal information. We share it only with:</p>
      <ul>
        <li>
          <b>Anyone who has your invitation link.</b> A shared invitation and its wedding page are visible to everyone who opens the link, and guests may
          forward it. There is no password: your story, photos, notes, all the functions with their places, and the mobile numbers you gave for RSVPs can
          be read by anyone who has it. Links
          are not listed anywhere and we ask search engines not to index them, but link names can be guessed, so please do not put information in an
          invitation that you would not want a stranger to see.
        </li>
        <li>
          <b>Google and WhatsApp, when a guest taps</b>: Directions and the map open the venue in Google Maps, Add to calendar opens the function in Google
          Calendar (or as a calendar file), and an RSVP opens WhatsApp. They then get that detail and what any website learns from a visitor (such as
          the IP address), under their own privacy policies. Nothing goes to them before the tap.
        </li>
        <li>
          <b>Service providers</b> who process data for us under their own privacy and security terms: Vercel Inc. (website hosting, file storage and
          visit counts, servers in the United States), Razorpay Software Pvt. Ltd. (payments, India), Mixpanel Inc. (analytics, United States)
          {LEADS === "mongo" ? ", MongoDB, Inc. (the private database for link records and contact details, servers in India)" : ""}
          {META_PIXEL_ID ? ", Meta Platforms, Inc. (advertising measurement)" : ""} and Google LLC (website analytics and the advertisements on our website, United States).
          {LEADS ? " When we contact you, WhatsApp or our email provider (Google) carries the message." : ""}
        </li>
        <li>
          <b>Authorities</b>, when Indian law, a court order or a lawful government request requires it, or to protect the rights and safety of our
          users or the public.
        </li>
      </ul>
      <p>Some of these providers store data outside India. We use providers that protect data to a standard comparable to Indian law.</p>

      <h2>5. Cookies and your choices</h2>
      <p>
        We keep these things in your browser&rsquo;s storage, on your device:
      </p>
      <ul>
        <li>the invitation you are editing, with its photos and music, and the names you typed on our website before you opened the editor;</li>
        <li>
          the invitation links you made on that device (each with a random key, so your invitation page shows you its owner options), which of them hold
          a wedding pack, how much of the watermark-free preview you have used and, by a kind of fingerprint, which photos and music you have uploaded
          already, so they are not sent twice;
        </li>
        <li>the state you picked, the designs you saved and small notes such as hints you have already seen;</li>
        <li>
          the anonymous analytics ID and the site that brought you to us
          {LEADS ? <>, and the WhatsApp number or email you last entered, so you don&rsquo;t have to type it again (it also fills in the payment form)</> : null};
        </li>
        <li>
          if you are a guest: which wedding pages you have opened, so the same link opens on the page next time, and which invitations you answered (RSVP
          or quiz);
        </li>
        <li>if you start a payment: its order number, the amount and how far it got, so the page can check for a day whether the payment went through.</li>
      </ul>
      <p>
        A cookie holds the approximate state your connection comes from (see section 2). Google Analytics, and
        advertising tools such as {META_PIXEL_ID ? "the Meta Pixel and " : ""}Google AdSense, may set cookies. You can clear or block cookies and site data in your browser settings at any time; the editor still works, but
        an unsaved draft on that device will be lost. You can control{" "}
        {META_PIXEL_ID ? (
          <>
            how Meta uses information for ads in your{" "}
            <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noopener noreferrer">
              Facebook ad preferences
            </a>
            ,{" "}
          </>
        ) : null}
        how Google personalises ads in your{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          Google Ads Settings
        </a>{" "}
        (see also{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          how Google uses information from sites that use its services
        </a>
        ), turn off Google Analytics with its{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
          opt-out browser add-on
        </a>
        , and opt out of interest-based advertising from participating companies at{" "}
        <a href="https://optout.aboutads.info" target="_blank" rel="noopener noreferrer">
          aboutads.info
        </a>{" "}
        or{" "}
        <a href="https://www.youronlinechoices.eu" target="_blank" rel="noopener noreferrer">
          youronlinechoices.eu
        </a>
        .
      </p>

      <h2>6. How long we keep it</h2>
      <ul>
        <li>Drafts stay in your browser until you clear them; we never receive them.</li>
        <li>Shared invitations and their media are kept for as long as the link is live, so it keeps working for your guests, or until you ask us to delete them. If you
          change an invitation or switch its wedding page off and get the link again, guests see the new version; a photo you took out is no longer shown,
          but its file stays in our storage until you ask us to delete it.</li>
        {LEADS ? (
          <li>
            Your WhatsApp number or email, and the phone and email from a payment, are kept with your invitation until you ask us to delete them. If
            you reply STOP, we stop contacting you.
          </li>
        ) : null}
        <li>Payment records are kept for 8 years, as Indian tax and accounting laws require, even if the invitation is deleted.</li>
        <li>Analytics events are kept for up to 2 years and emails for as long as needed to resolve your request.</li>
      </ul>

      <h2 id="delete">7. Your rights and deleting your data</h2>
      <p>
        You can ask us to access, correct or delete your personal information, to withdraw your consent, or to nominate someone to act for you. To delete
        a shared invitation and its wedding page, with all their photos, videos and music{LEADS ? ", and the contact details we keep with it" : ""}, email {mail} from any
        address with the full link (the address ending in
        <i> /e/your-link-name</i>) and, if you paid, the Razorpay payment ID from your receipt so we can confirm it is yours. We delete
        it within 7 days and confirm by email. To delete a draft, clear this site&rsquo;s data in your browser.
      </p>

      <h2>8. Security</h2>
      <p>
        All traffic to {BRAND} is encrypted with HTTPS, payment details are handled only by Razorpay (PCI-DSS compliant), and access to our systems is
        limited to the people who run the service. No method of storing or sending data is completely secure, but we work to protect your information
        and will notify you and the authorities of a breach as the law requires.
      </p>

      <h2>9. Children</h2>
      <p>
        {BRAND} is meant for adults (18 and over) planning their own or their family&rsquo;s functions. We do not knowingly collect personal information
        from children. If you add photos of children to an invitation or its wedding page, please make sure you have their parent&rsquo;s or guardian&rsquo;s permission.
      </p>

      <h2>10. Changes to this policy</h2>
      <p>
        We may update this policy as the product changes. We will change the date at the top and, for significant changes, show a notice on the website.
      </p>

      <h2>11. Grievance Officer and contact</h2>
      <p>
        For any question, request or complaint about your information, contact our Grievance Officer
        {LEGAL.grievanceName ? ", " + LEGAL.grievanceName + "," : ""} at {mail}
        {LEGAL.phone ? <> or {LEGAL.phone}</> : null}
        {LEGAL.address ? <>, {LEGAL.address}</> : null}. We acknowledge complaints within 24 hours and resolve them within 15 days. If you are not
        satisfied, you may complain to the Data Protection Board of India. See also our <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/refunds">Refund Policy</Link>.
      </p>
    </article>
  );
}
