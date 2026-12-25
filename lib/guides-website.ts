/* Two guides about the invitation as a web page: what a wedding invitation website with RSVP is
   (/guides/wedding-invitation-website-with-rsvp-india) and what a digital invitation costs in India
   (/guides/digital-wedding-invitation-cost-india). Same rules as lib/guides.ts (read its header).

   How to ask for RSVPs and chase them stays in "how-to-collect-rsvps", card against digital in
   "digital-vs-printed-wedding-invitations": link to them, don't repeat them here.
   Names, dates and venues are made up; the days match the 2027 calendar (Saturday 6 March, Monday 15 February).
   No phone numbers. {{PRICE}} is our own price; the code that shows the guides replaces it. */

import type { Guide } from "./guides";

export const GUIDES_WEBSITE: Guide[] = [
  {
    slug: "wedding-invitation-website-with-rsvp-india",
    title: "Wedding invitation website with RSVP in India: what it is and how to make one",
    description:
      "What guests see when they open an invitation web page, how RSVP works when families reply on WhatsApp, what a stranger with the link can read, and how to make one.",
    updated: "25 December 2026",
    minutes: 8,
    answer:
      "A wedding invitation website is your invitation on a web page of its own. You send one link on WhatsApp, guests open it in their phone's browser without an app, and buttons on the page let them save the date, open directions and reply. If your families already talk on WhatsApp, let the reply go there too, with two questions: how many people, and which functions. Anyone who has the link can read the page, so leave private details out, and call or give a card to elders who do not use a smartphone.",
    intro: [
      "The name sounds bigger than the thing. You do not need a domain name, a designer or any code. For most families it is one page with the couple's names, the functions, the venues and a way to reply; a story and photos are extras.",
      "We make invitations of this kind, so we are not neutral. Where a card, an image or a phone call does the job better, this guide says so.",
    ],
    sections: [
      {
        h: "Card, image, video or web page: which one do I need?",
        blocks: [
          { list: [
            "Printed card: best for elders, for rituals and for keeping. It cannot be corrected once printed, and guests reply by phone.",
            "Image or PDF: opens inside WhatsApp and can be looked at again without internet. Small text is hard to read on a phone, an image has no buttons, and a corrected version has to be sent to everyone again.",
            "Video: carries music and mood, and can go on a WhatsApp Status. A guest who only wants the address has to play it again, and a video cannot collect replies.",
            "Web page: holds the map, the calendar and the reply in one place, and a correction reaches everyone who already has the link. It needs internet, and some people hesitate to tap a link they do not recognise.",
          ] },
          "If you have one function, few guests and no need for a headcount, a clear image and a personal message are enough. A web page earns its place when there are several functions, guests from other cities, or a caterer waiting for a number.",
          "For the card question alone, see [digital or printed invitations](/guides/digital-vs-printed-wedding-invitations).",
        ],
      },
      {
        h: "What do guests see when they open the link?",
        blocks: [
          "Pages differ from one maker to another. This is what happens on the ones made here:",
          { steps: [
            "The guest taps the link in your WhatsApp message. It opens in the browser, with nothing to install and no account to create.",
            "A cover shows the couple's names and the date, then the invitation opens by itself.",
            "The scenes play like a story: names, families, date, venue. A tap moves ahead, and holding a finger on the screen pauses it. If you added music, it starts once the guest touches the screen.",
            "When it ends, or sooner with the Details button, the wedding page opens under it. The guest scrolls through the functions with their time and place, each with a calendar button and, where you gave a venue, directions.",
            "Further down is whatever else you filled in: what to wear, your story, photos, where to stay. If you gave a mobile number for replies, the RSVP button is there too.",
            "A guest who opens the link again on the same phone lands straight on that page, and can still play the invitation from it.",
          ] },
        ],
      },
      {
        h: "How does RSVP work when everyone replies on WhatsApp?",
        blocks: [
          "The guest taps a button on the invitation, and the answer reaches you as a WhatsApp message. Nobody has to create an account, and you can write back in the same chat.",
          "There are two ways to set it up here:",
          { list: [
            "WhatsApp button: one tap opens a chat with the person you chose, with a thank-you and \"We'll be there!\" already written. Guests who are not coming, or who want to say how many, change the words before sending. Good for a small guest list or a single function.",
            "Short form: the guest picks attending, maybe or can't come, then answers only the questions you switched on. The form writes the answers as a WhatsApp message, and the guest presses send. Good when you need numbers.",
          ] },
          { tip: "In both cases the guest still has to press send inside WhatsApp. If someone says \"I replied\" and you see nothing, that last step was probably missed." },
          "With the form, your invitation also shows you a count of the replies, on the device you made it on. Treat the count as a guide and the messages as the record: a guest who fills in the form but never presses send in WhatsApp is still counted, and the names are only in your chats.",
        ],
      },
      {
        h: "What should the RSVP ask?",
        blocks: [
          { list: [
            "How many people? This matters most, because one invitation often covers a whole family. \"Yes\" from Suresh uncle may mean one plate or six.",
            "Which functions? Ask only if this guest is invited to more than one. A family may come for the reception and skip the mehendi.",
            "Food? Ask only if the kitchen will do something with the answer, such as Jain or vegetarian counts.",
            "A message? Optional, and often used for useful things such as \"we land at 6, will be late\".",
          ] },
          "Leave out anything you can ask later on a call, such as train numbers and room sharing. Add a reply-by date a few days before the caterer needs the number.",
          { sample: "Namaste! Isha and Kunal are getting married on Saturday, 6 March, in Lucknow. The invitation, with timings and directions, is here: (your link)\nPlease tap RSVP and tell us how many of you are coming, by Monday, 15 February. If the link gives any trouble, just reply here.", label: "Message to send with the link" },
          "For following up and for guests who say \"maybe\", see [how to collect RSVPs](/guides/how-to-collect-rsvps).",
        ],
      },
      {
        h: "Who can see my wedding website?",
        blocks: [
          "Anyone who has the link, unless the tool offers a password. Guests forward invitations to cousins and neighbours, so think of the page as a card pinned to a notice board.",
          "Pages made here have no password. We ask search engines not to list them, but the address contains the couple's first names and could be guessed. These things are visible to anyone who opens it:",
          { list: [
            "The names, photos, dates, times and venues you typed, and your story and notes to guests if you wrote them.",
            "The RSVP contact's number, because guests need it to reply.",
            "Every function on the invitation or its page, including one this guest may not be invited to.",
          ] },
          "A guest's reply is not shown to other guests. It goes from their WhatsApp to yours, and we keep only the counts, not the names or answers.",
          { list: [
            "For a function at home, write \"at our residence\" and send the full address in a personal message.",
            "Ask before you put a relative's number or a child's photo on the page.",
            "Never add bank details, travel bookings or hotel room numbers.",
            "If guest lists differ, leave the smaller function off the page and make a separate link for it, or tell those guests in person.",
          ] },
        ],
      },
      {
        h: "When is a website not enough?",
        blocks: [
          { list: [
            "No internet, no invitation. A guest with weak signal at the venue cannot open the page, so put the venue and time in the message as well.",
            "Some elders do not use a smartphone, or feel that a link is not a proper invitation. Call them, or take a card.",
            "Some people avoid links because of fraud, and they are right to be careful. Send it from a number they know, with a line only you would write.",
            "A page depends on the company that runs it. Keep your own copy of the photos, and take screenshots if you want something to look back on.",
            "Not everyone will press the RSVP button. You will still make some calls.",
          ] },
        ],
      },
      {
        h: "What should I check before sending the link?",
        blocks: [
          { list: [
            "Open it on a phone that is not yours, on mobile data instead of Wi-Fi.",
            "Tap every directions button. Two halls in one city can have the same name.",
            "Tap the calendar button and check the day and the start time.",
            "Send a test reply and see whose WhatsApp it reaches.",
            "Ask that person if they are happy to receive messages from people they do not know.",
            "Have one elder from each side read the names aloud.",
          ] },
          "The [invitation details checklist](/guides/wedding-invitation-details-checklist) covers the wording itself.",
        ],
      },
      {
        h: "How do I make one here?",
        blocks: [
          { steps: [
            "Pick a design from [all designs](/templates). Any wedding design can list all your functions on its page. If each should also have its own scene in the animation, start with the [designs for all functions](/invitations/all-functions).",
            "Type the names, date, time and venue. Add a photo and music if you like. The preview changes as you type.",
            "Open Wedding page and add what your guests ask about: the other functions, what to wear, where to stay. All of it is optional, and an empty part is not shown.",
            "Under RSVP, choose the WhatsApp button or the form, and add up to two contacts, for example one from each side.",
            "Tap \"Get wedding link\". Making the invitation and the link is free, and guests see a watermark on it.",
            "Run the checks above, then send the link with a personal message.",
            "If you do not want the watermark, one payment removes it from the invitation and the page ([price](/#pricing)). The address stays the same.",
          ] },
          { tip: "Make the invitation on a phone or computer you will still have next month. You can correct it later in the same browser and the same link updates; from another device you would need a new link." },
        ],
      },
    ],
    related: ["how-to-collect-rsvps", "digital-wedding-invitation-cost-india", "wedding-invitation-message-for-whatsapp"],
  },

  /* Prices below: read on the seller's own page on 24 December 2026. Check these pages again before changing `updated`:
     - Weddingkart plans, credits, "one-time, per-wedding", 18% GST: https://weddingkart.co/pricing
     - Adobe Express, India, Free and Premium: https://www.adobe.com/in/express/pricing
     - King of Cards, printed card ranges (its article of 27 April 2026):
       https://kingofcards.in/blogs/ultimate-wedding-planning-checklist/how-much-do-wedding-invitation-cards-cost-in-india
     - Evite, free designs and Premium packages by guest count, in "$":
       https://support.evite.com/pricing-and-billing/pricing-questions/invitation-pricing
       https://support.evite.com/premium/what-is-premium/premium-pricing
       RSVP tracking: https://www.evite.com/invites/wedding/wedding-weekend/indian-wedding
     - VistaPrint India, minimum of 10, no rupee amount in the page text we read:
       https://www.vistaprint.in/stationery/wedding-invitations
     Prices seen only in search results, directories or marketplaces were left out on purpose. */
  {
    slug: "digital-wedding-invitation-cost-india",
    title: "What does a digital wedding invitation cost in India?",
    description:
      "From free to several thousand rupees: published prices for design tools, invitation pages, WhatsApp RSVP services and printed cards, checked in December 2026.",
    updated: "24 December 2026",
    minutes: 7,
    answer:
      "A digital wedding invitation in India can cost nothing: a free design tool makes an image, and some invitation pages are free to make and send. Among the prices we checked in December 2026, Adobe Express has a free plan and a Premium plan at ₹398.84 a month, and Weddingkart, which manages WhatsApp invitations and RSVPs, starts at ₹5,999 plus GST per wedding. An invitation page on FutureProof is free with a watermark, and removing it costs {{PRICE}}, paid once for each link, its wedding page included. For a custom video or illustration, ask the maker for a quote.",
    intro: [
      "Prices vary so much because very different things share one name. An image you make yourself, a web page with an RSVP button, a hand-drawn video and a service that messages your whole guest list are all sold as \"digital invitations\".",
      "We sell one of these, so read this with that in mind. We give a figure only where we saw it on the seller's own page. This is not a survey of every seller, and prices change, so open the page before you decide.",
    ],
    sections: [
      {
        h: "How much does each kind of invitation cost?",
        blocks: [
          { list: [
            "Image you design yourself: Adobe Express has a Free plan at ₹0 with templates, and a Premium plan at ₹398.84 a month including GST (Adobe Express India, checked December 2026).",
            "Online invitation with RSVP tracking: Evite has free designs, and Premium packages from $17.99 for up to 12 guests to $99.99 for up to 750, each for one event. Its help page shows dollars, not rupees (Evite, checked December 2026).",
            "Animated invitation with a wedding page of its own (functions, map, photos, RSVP): free to make and send with a watermark; {{PRICE}} once removes it from that link (FutureProof, our own price).",
            "WhatsApp invitations and RSVP managed for the whole guest list: Basic ₹5,999 and Standard ₹14,999 per wedding, plus 18% GST, paid once (Weddingkart, checked December 2026).",
            "Custom video, caricature or illustrated invitation: we did not find a fixed price that we could confirm on a maker's own page. Expect to ask for a quote.",
            "Printed cards, for comparison: ₹10 to ₹50 a card for budget, ₹50 to ₹200 for mid-range, ₹200 to ₹500 or more for premium, and ₹500 to ₹2,000 or more for luxury designer cards. The seller calls these rough ranges (King of Cards, checked December 2026).",
          ] },
          "These are not the same product at different prices. A service that messages guests and records their replies does far more than a single page or image, and suits a family with a long guest list and little time.",
        ],
      },
      {
        h: "Can I make a wedding invitation for free?",
        blocks: [
          "Yes, in three ways:",
          { list: [
            "Make an image in a free design tool. Look for templates marked free before you start, so you do not finish a design and then find that one part needs a paid plan.",
            "Use an invitation page with a free version. Check what \"free\" leaves on the page: a watermark, the company's name, advertisements or a limit on guests.",
            "Write a good message. For a small gathering, the names, date, time, venue and a map link in plain text are a complete invitation. Our [WhatsApp messages](/guides/wedding-invitation-message-for-whatsapp) are free to copy.",
          ] },
          "On our own invitations, the free version has the same design, wedding page, buttons and RSVP as the paid one. The differences are the watermark, which every guest sees until it is removed, and a button at the end that suggests making an invitation like yours; a paid one has only a small credit line there.",
        ],
      },
      {
        h: "Why do digital invitation prices differ so much?",
        blocks: [
          "Two sellers can quote the same number and mean different things. Find out which of these you are paying by:",
          { list: [
            "Per invitation or link: one payment covers one invitation. Five functions on five links are five payments, unless one link can hold them all.",
            "Per month: cheap if you finish in one month. Put a reminder in your phone to cancel.",
            "Per wedding: one larger payment that covers the functions.",
            "Per message or by number of guests: the total grows with your list. In Weddingkart's plans, for example, one message to an Indian number uses one credit, and the Basic plan includes 2,000 credits.",
            "Per project: a designer's quote for the drawing, animation and changes you agree on.",
          ] },
          { tip: "Compare the total for your wedding, not the starting price. Write down the number of functions and guests, then work out what each option comes to, including GST." },
        ],
      },
      {
        h: "What extra costs should I ask about?",
        blocks: [
          { list: [
            "Is GST included? On a ₹5,999 plan, 18% GST brings the total to about ₹7,079.",
            "How many rounds of changes are included, and what does one more cost?",
            "Is there a charge for another language, or for a second version for the other family?",
            "What if the venue changes after I have sent it?",
            "How long does the page stay online?",
            "Does the plan renew by itself?",
            "What will I receive: an image, a PDF, a video file or a link?",
          ] },
          "If you are hiring a designer, this message gets you a quote you can compare:",
          { sample: "Hello, we need a digital wedding invitation in English and Hindi for three functions: mehendi, wedding and reception. Please tell us the total price with tax, what files we will receive, how many corrections are included, how many days it will take, and the charge if a time or venue changes later.", label: "Asking a designer for a quote" },
        ],
      },
      {
        h: "Is a digital invitation cheaper than printed cards?",
        blocks: [
          "Usually, once the guest list is long, because each printed card costs money and a link does not. Take 200 cards from the mid-range above, ₹50 to ₹200 each: that is ₹10,000 to ₹40,000 before you deliver them. The same link can go to 200 families for no extra charge.",
          "For a short list the gap is smaller, if the printer accepts a small order. VistaPrint India lists a minimum of 10 invitations (checked December 2026). We did not see a price on the page we read, so ask for the total for your quantity.",
          "That makes a mix affordable: a few cards for elders and rituals, and a digital invitation for everyone else.",
        ],
      },
      {
        h: "Which option is the best value for my wedding?",
        blocks: [
          { list: [
            "One small function and a guest list you can call: a free image, or only a message. Paying adds little here.",
            "Mostly elders, or guests without smartphones: printed cards, even if they cost more.",
            "You want your own faces, your house or your love story drawn: a designer. A template, ours included, cannot do that.",
            "You want to post it as a Status or a Reel: a video or an image. An invitation page gives you a link, not a video file.",
            "Several functions, guests in many cities and a caterer asking for numbers: an invitation with a page for all of it and an RSVP. See [how one works](/guides/wedding-invitation-website-with-rsvp-india).",
            "Hundreds of guests with rooms, pick-ups and ID cards to collect: a guest management service, or a cousin with a spreadsheet and plenty of patience.",
          ] },
          "Whatever you choose, try the free version first and send it to two relatives. If they find the time and the venue without asking you, it works.",
        ],
      },
      {
        h: "What do you get for our price?",
        blocks: [
          "One payment of {{PRICE}} removes the watermark from one invitation link and the wedding page under it. The address stays the same, every wedding design costs the same, and there is no subscription. All your functions can go on that one page, so one payment is enough. If you also want the haldi or the reception to have an animated invitation and a link of its own, each of those links is paid for on its own.",
          "You can make the whole invitation and send it before you decide. The details are under [pricing](/#pricing).",
        ],
      },
    ],
    related: ["digital-vs-printed-wedding-invitations", "wedding-invitation-website-with-rsvp-india", "how-to-invite-guests-on-whatsapp"],
  },
];
