/* The WhatsApp message guide (/guides/wedding-invitation-message-for-whatsapp): messages to copy, by who they go to and
   what they are for. Same rules as lib/guides.ts (read its header). How to send (calling first, timing, etiquette) stays
   in "how-to-invite-guests-on-whatsapp" and the lines for the card itself in "wedding-invitation-wording-samples":
   link to them, don't repeat them here.

   One made-up couple runs through every message: Nidhi Mehta and Rohan Saxena, Indore. The days match the 2027 calendar
   (wedding Saturday 20 February), so move day and date together. "(your link)" marks the place of the invitation link.
   No phone numbers. The Hindi and Hinglish have not been reviewed by a second native reader. */

import type { Guide } from "./guides";

export const WHATSAPP_MESSAGES: Guide = {
  slug: "wedding-invitation-message-for-whatsapp",
  title: "Wedding invitation messages for WhatsApp: copy, paste, send",
  description:
    "Ready-to-copy WhatsApp messages in English, Hinglish and Hindi for elders, friends, office and neighbours, for each function, and for reminders, changes and thank-yous.",
  updated: "24 December 2026",
  minutes: 11,
  answer:
    "Copy this and change the details: \"Namaste! With the blessings of both families, Nidhi and Rohan are getting married on Saturday, 20 February, in Indore. Please join us with your family. Timings and directions are in the invitation: (your link)\". Add the guest's name at the start when you send it to one person. Below are versions in English, Hinglish and Hindi for elders, friends, colleagues, neighbours and each function, and for reminders, RSVPs, changes, late invitations and thank-yous.",
  intro: [
    "The invitation is ready, WhatsApp is open, and now you need two or three lines to go with it. Find the person or the situation below, copy the message and change the details.",
    "Nidhi, Rohan, their families, the dates and the venues are all made up. Put your own in their place, and paste your invitation link where it says (your link).",
  ],
  sections: [
    {
      h: "Which message works for almost everyone?",
      blocks: [
        "This one is polite enough for an uncle and simple enough for a classmate. Use it when you are not sure which tone to choose, and change \"Namaste\" to the greeting your family uses, such as Assalamu alaikum, Sat Sri Akal or Vanakkam.",
        { sample: "Namaste!\nWith the blessings of both families, Nidhi and Rohan are getting married on Saturday, 20 February, in Indore. Please join us with your family.\nTimings and directions are in the invitation:\n(your link)", label: "For anyone · English" },
        { tip: "Change the first line for each person, even if the rest stays the same. \"Namaste Joshi uncle, how is your knee now?\" takes ten seconds to type and shows that the message was meant for him." },
      ],
    },
    {
      h: "What should I write to elders and relatives?",
      blocks: [
        "Use the name you call them by at home, keep the sentences complete, and say clearly that you want them there.",
        { sample: "Respected Uncle and Aunty, pranam.\nNidhi and I are getting married on Saturday, 20 February, in Indore. You have known me since I was a child, and I would like to have your blessings in person.\nThe invitation is here: (your link)\nIf it does not open on your phone, tell me and I will give you all the details on a call.\nRohan", label: "Elders · English" },
        { sample: "आदरणीय मौसाजी एवं मौसीजी,\nसादर प्रणाम।\nमेरा विवाह शनिवार, 20 फ़रवरी को इंदौर में निधि के साथ तय हुआ है। आप दोनों के बिना यह खुशी अधूरी रहेगी, इसलिए सपरिवार अवश्य पधारें।\nनिमंत्रण यहाँ देखें: (your link)\nआपका, रोहन", label: "Elders · Hindi" },
        { sample: "Namaste Chacha ji, Chachi ji.\nShaadi ki date pakki ho gayi hai: Shanivaar, 20 February, Indore. Aap dono ko do din pehle aana hai, mehendi se hi saath rahiye.\nPoora program is link mein hai: (your link)\nTicket ho jaye toh bata dijiyega, station par hum lene aa jayenge.\nAapki Nidhi", label: "Close relatives · Hinglish" },
      ],
    },
    {
      h: "How do I invite friends?",
      blocks: [
        { sample: "Hi Sana! It's official: Rohan and I are getting married on Saturday, 20 February, in Indore, and I can't imagine the day without you.\nAll the functions are in here: (your link)\nTell me which ones you can come for, and whether you're bringing someone.\nNidhi", label: "A close friend · English" },
        { sample: "Bhai, finally ho rahi hai shaadi! 20 February, Shanivaar, Indore.\nLeave abhi se daal de, koi bahana nahi chalega.\nInvite yeh raha: (your link)\nKis din pahunch raha hai bata dena, rehne ka intezaam main kar dunga.\nRohan", label: "A close friend · Hinglish" },
        { sample: "Hi Farah, it has been far too long! I have happy news: I am getting married on 20 February in Indore, to Rohan. I still think of our hostel days often, and it would be lovely to see you there.\nHere is the invitation: (your link)\nI know it is a long way to travel, so please don't feel any pressure. I wanted you to hear it from me.\nNidhi", label: "A friend you lost touch with · English" },
      ],
    },
    {
      h: "What do I send to my boss and office colleagues?",
      blocks: [
        "Send your manager a separate message before you post in the team group. Both messages below invite the office to the reception only; if you want colleagues at the wedding too, add its day and time.",
        { sample: "Good morning Ma'am,\nI am happy to share that I am getting married this February. It would be an honour to have you and your family at our reception on Sunday, 21 February, at 7:30 pm in Indore.\nThe invitation, with the venue and directions: (your link)\nThank you,\nRohan Saxena", label: "Your boss · English" },
        { sample: "Hello everyone, some personal news: I'm getting married!\nYou are all invited to the reception on Sunday, 21 February, from 7:30 pm at Utsav Garden, Indore.\nDetails and map: (your link)\nNo need to reply in the group. A message to me by 10 February will help us with the dinner count.\nNidhi", label: "The team group · English" },
        { tip: "Ask for leave in a separate message or email. When the invitation and the leave request come together, your manager has to answer both at once." },
      ],
    },
    {
      h: "What should I write to neighbours and the society group?",
      blocks: [
        { sample: "Namaste Sharma ji,\nHamari beti Nidhi ki shaadi 20 February ko hai. Itne saalon se aap log hamare liye padosi kam, parivaar zyada hain, isliye sab saath mein zaroor aaiye.\nSamay aur jagah is invitation mein hai: (your link)\nHum shaam ko aapke ghar bhi aayenge.\nMehta parivaar, Flat 302", label: "One family next door · Hinglish" },
        { sample: "Dear neighbours,\nOur son Rohan is getting married, and all of you are invited to the reception on Sunday, 21 February, at 7:30 pm at Utsav Garden.\nInvitation and directions: (your link)\nThe haldi is at our home on Friday, 19 February, from 10 am to 1 pm, so there will be some music and a few extra cars. Thank you for bearing with us.\nSaxena family, B-204", label: "The society group · English" },
        "Say \"all of you\" in a group only if you mean every flat. If you are inviting a few families, message each of them separately.",
      ],
    },
    {
      h: "How do parents invite guests in their own name?",
      blocks: [
        "When the message goes from a parent's phone, let it sound like the parent. Name both sets of parents for guests who do not know the other family.",
        { sample: "Dear Mr and Mrs Iyer,\nIt gives us great joy to invite you to the wedding of our daughter Nidhi with Rohan, son of Smt. Alka and Shri Vinod Saxena, on Saturday, 20 February, at Utsav Garden, Indore.\nPlease come with your family and bless the couple.\nInvitation: (your link)\nWarm regards,\nSunita and Mahesh Mehta", label: "From the bride's parents · English" },
        { sample: "सस्नेह नमस्कार,\nईश्वर की कृपा से हमारे सुपुत्र रोहन का शुभ विवाह शनिवार, 20 फ़रवरी को निधि के साथ होने जा रहा है। इस मंगल अवसर पर आप सपरिवार सादर आमंत्रित हैं।\nनिमंत्रण-पत्र: (your link)\nविनीत,\nअलका एवं विनोद सक्सेना", label: "From the groom's parents · Hindi" },
        { sample: "Arre Gupta, jis din ka intezaar tha woh aa gaya. Nidhi bitiya ki shaadi hai, 20 February, Indore mein.\nBaraat ke swagat mein tumhe mere saath khade rehna hai. Bhabhi ji aur bachchon ko bhi laana.\nInvitation is link mein hai: (your link)\nMahesh", label: "A father to his old friend · Hinglish" },
        "For more lines in a formal style, see our wording pages in [Hindi](/wording/hindi) and [English](/wording/english).",
      ],
    },
    {
      h: "What is a good message for each function?",
      blocks: [
        "Send these only to the people invited to that function. Each one gives the day, the time and one thing guests should know before they come.",
        { sample: "Rohan and I are getting engaged!\nPlease join both our families for the ring ceremony on Sunday, 10 January, at 12 noon. Lunch will follow.\nAddress and map: (your link)\nNidhi", label: "Engagement · English" },
        { sample: "Nidhi's mehendi is at our place on Thursday, 18 February, from 4 pm.\nThere will be henna artists for guests too, so come early if you want your hands done before dinner.\nDetails: (your link)", label: "Mehendi · English" },
        { sample: "Nidhi ki haldi hai, Shukravaar, 19 February, subah 10 baje, hamare ghar par.\nPeela pehniye, par aise kapde jin par daag lag jaye toh dukh na ho.\nGhar ka rasta: (your link)", label: "Haldi · Hinglish" },
        { sample: "Shukravaar, 19 February, shaam 7 baje: sangeet!\nDJ ready hai, stage khula hai, aur aapka ek dance toh banta hai. Perform karna ho toh apna gaana 10 February tak bhej dijiye.\nVenue aur map: (your link)", label: "Sangeet · Hinglish" },
        { sample: "निधि और रोहन के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।\nशनिवार, 20 फ़रवरी\nबारात का स्वागत: शाम 7 बजे\nउत्सव गार्डन, इंदौर\nपूरा कार्यक्रम और रास्ता: (your link)", label: "Wedding · Hindi" },
        { sample: "Please join us for dinner as we welcome Nidhi to our family.\nReception: Sunday, 21 February, 7:30 pm onwards\nUtsav Garden, Indore\nInvitation: (your link)\nAlka and Vinod Saxena", label: "Reception · English" },
        "You can also see designs made for one function, such as [haldi](/invitations/haldi), [mehendi](/invitations/mehendi), [sangeet](/invitations/sangeet) and [reception](/invitations/reception).",
      ],
    },
    {
      h: "Should I paste the message in a broadcast list or a group?",
      blocks: [
        "The same words do not suit both, so change them a little.",
        { list: [
          "One person: use their name, and ask a question they can answer.",
          "Broadcast list: it arrives like a private message, so write to one family (\"you and your family\"), never \"Dear all\". Make separate lists for people invited to different functions.",
          "Existing group: say who is invited and where to reply, or the group will fill with congratulations and hide the details.",
        ] },
        "Who should get a call first, and why a broadcast does not reach everyone, is in our guide to [inviting guests on WhatsApp](/guides/how-to-invite-guests-on-whatsapp).",
      ],
    },
    {
      h: "What do I write in a save-the-date message?",
      blocks: [
        "Only the names, the day and the city are needed now.",
        { sample: "Please keep Saturday, 20 February free. Nidhi and Rohan are getting married in Indore!\nSave the date: (your link)\nThe full invitation will reach you in January.", label: "Save the date · English" },
        { sample: "Ek date note kar lijiye: 20 February, Shanivaar. Nidhi aur Rohan ki shaadi, Indore mein.\nAap door se aa rahe hain, isliye pehle se bata rahe hain, taaki ticket aaram se mil jaye.\n(your link)\nPoora invitation baad mein bhejenge.", label: "Save the date for outstation guests · Hinglish" },
      ],
    },
    {
      h: "How do I remind guests a few days before?",
      blocks: [
        { sample: "Hello! Three days to go until Nidhi and Rohan's wedding.\nWe will see you on Saturday, 20 February. The baraat arrives at 7 pm at Utsav Garden, Indore.\nThe map is in the invitation: (your link)\nIf you need help on the way, please call Nidhi's brother Amit.", label: "Three days before · English" },
        { sample: "नमस्ते, बस याद दिलाना था कि कल, शुक्रवार को सुबह 10 बजे हमारे घर पर निधि की हल्दी है। थोड़ा जल्दी आइए, नाश्ता साथ में करेंगे।\nघर का पता और रास्ता: (your link)", label: "The day before · Hindi" },
      ],
    },
    {
      h: "How do I politely ask guests who have not replied?",
      blocks: [
        "Tell them why you are asking, and make it easy to say no.",
        { sample: "Hello Mr Khan, we are giving the caterer our numbers for 20 February. Could you tell us by Wednesday, 10 February, whether you can come, and how many of you?\nHere is the invitation again: (your link)\nIf you can't make it, we will understand completely.\nMahesh Mehta", label: "RSVP follow-up · English" },
        { sample: "Namaste Bua ji, khaane aur kamron ki ginti kar rahe hain. Aap kitne log aa rahe hain aur kis din pahunchenge?\nBas itna likh dijiye: \"4 log, 18 tareekh\".\nInvitation dobara bhej rahi hoon: (your link)\nNidhi", label: "RSVP follow-up · Hinglish" },
        "What to ask and how to count the \"maybe\" replies is in our [RSVP guide](/guides/how-to-collect-rsvps).",
      ],
    },
    {
      h: "How do I tell guests that the date or venue has changed?",
      blocks: [
        "Put the change in the first line, and give the old detail next to the new one so nobody wonders which message is right.",
        { sample: "Please note: the date of our wedding has changed.\nNew date: Saturday, 27 February (it was 20 February)\nThe venue and the timings are the same.\nWe are sorry for the trouble. If you have already booked tickets, please call us and we will help in any way we can.\nUpdated invitation: (your link)\nNidhi and Rohan", label: "Change of date · English" },
        { sample: "ज़रूरी सूचना: रिसेप्शन का स्थान बदल गया है।\nनया स्थान: शांति पैलेस, इंदौर (पहले उत्सव गार्डन था)\nदिन और समय वही हैं: रविवार, 21 फ़रवरी, शाम 7:30 बजे।\nनया पता और रास्ता: (your link)\nकृपया पढ़कर \"ठीक है\" लिख दें, ताकि हमें पता रहे कि संदेश आप तक पहुँच गया।", label: "Change of venue · Hindi" },
        "Correct the invitation before you send this. An image or PDF has to be made and sent again. With a FutureProof invitation, you edit it on the phone or computer you made it on and press Get wedding link again. The link your guests already have then shows the new details.",
        { tip: "A guest who saved the old date in their phone calendar still has the old date there. Ask them to delete it and add the function again." },
      ],
    },
    {
      h: "How do I say \"blessings only, no gifts\"?",
      blocks: [
        { sample: "Nidhi and Rohan's wedding is on Saturday, 20 February, in Indore, and we hope you will come.\nOne request: we are not accepting gifts or envelopes from anyone. Please bring only your good wishes.\nInvitation: (your link)\nThe Mehta and Saxena families", label: "No gifts · English" },
        { sample: "आपका आशीर्वाद ही हमारे लिए सबसे बड़ा उपहार है। कृपया कोई भेंट या लिफ़ाफ़ा न लाएँ, बस सपरिवार पधारें और हमारी खुशी में शामिल हों।\nनिमंत्रण: (your link)\nमेहता एवं सक्सेना परिवार", label: "No gifts · Hindi" },
        "Some elders may bring shagun anyway, because for them it is part of the blessing. Decide at home what you will do, so that nobody has to refuse them at the door.",
      ],
    },
    {
      h: "How do I invite someone only to the reception?",
      blocks: [
        "Invite them warmly to the reception and explain in one line. A long apology makes it feel worse than it is.",
        { sample: "Dear Kavita,\nWe are keeping the wedding ceremony to close family, and we would love to celebrate with you the next evening. Please come to our reception on Sunday, 21 February, at 7:30 pm at Utsav Garden, Indore.\nInvitation: (your link)\nNidhi and Rohan", label: "Reception only · English" },
        { sample: "Namaste Verma ji,\nShaadi ki rasmein hum ghar ke logon ke beech kar rahe hain, par reception aapke bina nahi hoga. Ravivaar, 21 February, shaam 7:30 baje, Utsav Garden. Bhabhi ji aur bachchon ke saath aaiye.\nInvitation: (your link)\nVinod Saxena", label: "Reception only · Hinglish" },
        { tip: "Write \"close family only\" only if it is true. They may see the photos later. If the ceremony is large, leave that line out and simply invite them to the reception." },
      ],
    },
    {
      h: "What should I not forward?",
      blocks: [
        { list: [
          "An invitation that lists every function, to someone invited to one. Send a link that has only their function.",
          "A link made for another guest. Some invitation links greet one guest by name, and the Verma family will notice if theirs opens with \"Dear Sharma ji\".",
          "A message with WhatsApp's \"Forwarded\" label on it. Copy the text and paste it as a new message.",
          "The old image or PDF after a correction. Ask your family to delete it from their phones, so that it does not go out again.",
          "Lists with guests' room numbers, travel details or phone numbers. Send each guest only their own.",
        ] },
      ],
    },
    {
      h: "How do I apologise for a late invitation?",
      blocks: [
        "Say sorry once, do not blame the guest list or the printer, and call the same day if you can.",
        { sample: "Dear Suresh uncle,\nI am sorry that this is reaching you so late. We should have invited you weeks ago, and the mistake is ours.\nNidhi's wedding is this Saturday, 20 February, in Indore. If you can still come, it would make all of us very happy.\nInvitation: (your link)\nI will call you this evening.\nAmit", label: "Late invitation · English" },
        { sample: "Didi, sabse pehle sorry. Mujhe laga Mummy ne aapko bata diya hai, aur Mummy ko laga maine.\nShaadi 20 February, Shanivaar ko hai, aur aapko aana hi hai.\nInvitation: (your link)\nAbhi call karun?\nNidhi", label: "Late invitation to a cousin · Hinglish" },
      ],
    },
    {
      h: "What do I write to thank guests after the wedding?",
      blocks: [
        "Send it within a week or so, while the wedding is still fresh. Mention one thing that person did, such as a long journey, a dance or help in the kitchen. These messages need no link.",
        { sample: "Dear Sana,\nThank you for coming all the way to Indore. You kept the whole dance floor going, and we are still laughing about it.\nIf you took any photos, please send them to us!\nLove,\nNidhi and Rohan", label: "Thank-you to a friend · English" },
        { sample: "आदरणीय मामाजी एवं मामीजी,\nविवाह में पधारकर आपने हमारा मान बढ़ाया। आपके स्नेह और सहयोग के लिए हम हृदय से आभारी हैं। यदि हमारी ओर से कोई कमी रह गई हो, तो क्षमा करें।\nसक्सेना परिवार", label: "Thank-you to elders · Hindi" },
      ],
    },
    {
      h: "Where does \"(your link)\" come from?",
      blocks: [
        "It is the web address of your invitation. If you already have an image or a PDF, attach that and delete the line with (your link).",
        "If you would like a link, you can make one here: choose a [design](/templates), type your names, date and venue, and you get an animated invitation on its own web page. Guests open it in their phone's browser, with no app, and can add the functions to their calendar, open directions and send an RSVP if you ask for one. Making it is free, with a watermark on it; one small payment removes the watermark ([pricing](/#pricing)).",
        "The words on the invitation itself are a separate job from the message around it. For those, see our [English wording samples](/guides/wedding-invitation-wording-samples).",
        { steps: [
          "Paste the message into your own chat first and tap the link to check that it opens.",
          "Read the day and the date together against a calendar.",
          "Look for any name left over from this page.",
          "Send it to one person at home, then to everyone else.",
        ] },
      ],
    },
  ],
  related: ["how-to-invite-guests-on-whatsapp", "wedding-invitation-wording-samples", "how-to-collect-rsvps"],
};
