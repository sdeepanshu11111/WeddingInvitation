/* The reading part of the function pages (/invitations/<function>): what to write on that function's invite, when to
   send it, dress-code lines, and messages to copy ("haldi invitation message"). Dependency-free, types only.

   Same rules as lib/guides.ts: our own words, no invented numbers, quotes or reviews, customs as "many families", never
   a phone number. Never type a price here, and never promise a video file: the product is a web page behind one link.
   Dates, places and links in the messages stay as (date), (venue), (link), so a copied message cannot carry a wrong
   one. Links ([text](/path)) work only inside `sections`; `intro` and `faqs` are plain text. The Hindi has NOT been
   reviewed by a native speaker. Timings agree with the guide "when-to-send-wedding-invitations". */

import type { GuideBlock } from "./guides";
import type { CategoryId } from "./types";

export type FunctionText = {
  title: string;
  description: string;
  h: string;
  intro: string[];
  sections: { h: string; blocks: GuideBlock[] }[];
  faqs: { q: string; a: string }[];
};

export const FUNCTION_TEXT: Partial<Record<CategoryId, FunctionText>> = {
  wedding: {
    title: "Wedding invitation message for WhatsApp, family and friends",
    description:
      "Wedding invitation messages to copy: formal, from the parents, for friends and colleagues, funny, in English, Hinglish and Hindi. Plus what to write and when to send it.",
    h: "What to write in a wedding invitation message",
    intro: [
      "Say who is getting married, the day and date, the time, the venue and who is inviting. Two or three sentences are enough, because the invitation itself carries the rest. The messages below are ready to copy: put your own details where you see brackets.",
    ],
    sections: [
      {
        h: "What should a wedding invitation include?",
        blocks: [
          { list: [
            "Both names, with the parents' names if elders will read it.",
            "The day of the week with the date.",
            "The muhurat, nikah or ceremony time, and separately when guests should arrive.",
            "The venue's full address, with a landmark.",
            "When dinner or lunch is served.",
            "One person to call, and a date to reply by.",
          ] },
          "The guide to [what to write on a wedding invitation](/guides/what-to-write-on-a-wedding-invitation) goes through each part in order.",
        ],
      },
      {
        h: "When should you send it, and to whom?",
        blocks: [
          "Four to six weeks before the wedding suits most families. Phone grandparents and close elders first, then send the message. Friends and colleagues can get it directly.",
        ],
      },
      {
        h: "Wedding invitation messages to copy",
        blocks: [
          { label: "From the bride's parents", sample: "Our daughter Nidhi is getting married to Rohan on (day, date) at (venue). The muhurat is at (time) and dinner is from (time). Please come with your family and bless them.\nSunita and Mahesh Agarwal" },
          { label: "From the groom's parents, to elders", sample: "Respected Bhai sahab and Bhabhi ji, with your blessings our son Rohan's wedding with Nidhi is fixed for (date) in (city). Your presence means a great deal to us. The invitation is here: (link)" },
          { label: "Formal, in Hindi", sample: "हमारी सुपुत्री निधि के शुभ विवाह के अवसर पर आप सपरिवार सादर आमंत्रित हैं। विवाह (तारीख) को (स्थान) में है। कृपया पधारकर वर-वधू को आशीर्वाद दें।\nनिवेदक: समस्त अग्रवाल परिवार" },
          { label: "To an uncle and aunt, in Hindi", sample: "नमस्ते चाचा जी, निधि की शादी (तारीख) को है। आपको और चाची जी को ज़रूर आना है। निमंत्रण का लिंक भेज रहे हैं: (लिंक)" },
          { label: "To friends", sample: "It's official: Rohan and I are getting married on (date) in (city), and I can't imagine the day without you. All the details are here: (link)" },
          { label: "To colleagues", sample: "Hi everyone, I'm getting married on (date) at (venue). I would be very happy if you could join us for dinner from (time). Please let me know by (date) if you can come." },
          { label: "Hinglish", sample: "Shaadi pakki, date bhi pakki! (date) ko (city) mein milte hain. Poori family ke saath aana, koi bahana nahi chalega. Details yahan hain: (link)" },
          { label: "Funny", sample: "For years you asked, \"Beta, shaadi kab hai?\" The answer is (date), (time), (venue). Please come and see it with your own eyes." },
          { label: "Short, for WhatsApp", sample: "Nidhi weds Rohan · (date) · (venue). Please join us with your family: (link)" },
        ],
      },
      {
        h: "How do you write the dress code?",
        blocks: [
          { list: [
            "Dress code: Indian festive.",
            "Please keep your head covered during the ceremony; scarves will be available.",
          ] },
          "Use the second line only if your ceremony needs it. For longer card wording, see the [English samples](/wording/english) and [Hindi samples](/wording/hindi).",
        ],
      },
    ],
    faqs: [
      { q: "Is it all right to invite someone to a wedding only on WhatsApp?", a: "For friends and colleagues, usually yes. Many elders still expect a call or a visit, so speak to them first and let the message carry the details." },
      { q: "Should the message come from the parents or the couple?", a: "Whoever the guest knows best. Parents usually write to relatives and family friends, and the couple write to their own friends and colleagues." },
      { q: "What if the time or venue changes after I send the invitation?", a: "Send one clear correction with the old and new detail. If you made the invitation here, you can also edit it on the phone or computer you used to make it and press Get wedding link again: the link your guests already have will show the new detail." },
    ],
  },

  "multi-event": {
    title: "One invitation for all wedding functions: message samples",
    description:
      "How to invite guests to haldi, mehendi, sangeet, wedding and reception in one message: what to list, how to handle different guest lists, and samples in English and Hindi.",
    h: "How to invite guests to every function in one message",
    intro: [
      "List the functions in the order they happen, one line each: name, day, time, place. Then say clearly which ones this guest is invited to. Without that last line, people have to guess.",
    ],
    sections: [
      {
        h: "What should each function's line say?",
        blocks: [
          { list: [
            "The function's name, in the word your family uses.",
            "Day, date and start time, with \"morning\" or \"evening\".",
            "The venue, repeated even when it is the same place.",
            "Clothes in two or three words, such as \"yellow\" or \"Indian formal\".",
          ] },
          { label: "A programme to copy", sample: "Haldi · (day, date) · 10 am · at home · yellow\nMehendi · (day, date) · 4 pm · at home · green\nSangeet · (day, date) · 7 pm · (venue) · party wear\nWedding · (day, date) · 7 pm · (venue) · Indian formal" },
        ],
      },
      {
        h: "What if some guests are invited to only one function?",
        blocks: [
          "Do not send them the full programme. Give the complete list to close family and outstation guests, and a [separate haldi](/invitations/haldi) or [reception invitation](/invitations/reception) to people who are coming for that alone. Everyone who opens an all-functions link sees the same list.",
        ],
      },
      {
        h: "When should you send the full programme?",
        blocks: [
          "Four to six weeks ahead, so that travelling guests can decide which day to arrive. Repeat only the next function's time and place a day or two before it.",
        ],
      },
      {
        h: "Messages to send with the programme",
        blocks: [
          { label: "To close family", sample: "Dear Mausi and Mausa ji, Kavya's wedding functions are from (date) to (date) in (city), and we want you with us for all of them. The full programme is here: (link)" },
          { label: "From the parents", sample: "With great happiness we invite you to the wedding celebrations of our son Manav with Kavya. Please find each function's date and venue here: (link). Do join us with your family.\nAlka and Dinesh Joshi" },
          { label: "To outstation guests", sample: "The first function is on (date) at (time) and the last ends on (date) at night. Please send us your train or flight times by (date), so that we can arrange your pick-up and room." },
          { label: "To friends", sample: "Three days, four functions, zero diet plans. Kavya and Manav are getting married and you're invited to all of it: (link)" },
          { label: "For selected functions", sample: "Dear Mrs Thomas, we would love to have you at the sangeet on (date) and the wedding on (date). Both are at (venue), from 7 pm." },
          { label: "In Hindi", sample: "काव्या और मानव के विवाह के सभी कार्यक्रमों में आप सपरिवार सादर आमंत्रित हैं। हल्दी, मेहंदी, संगीत और विवाह का समय और स्थान यहाँ देखें: (लिंक)" },
          { label: "Hinglish", sample: "Haldi se lekar vidaai tak, har function mein aapka hona zaroori hai! Kab aur kahan, sab is link mein hai: (link)" },
          { label: "Funny", sample: "Please plan your outfits, your sleep and your leave application. The full wedding schedule is here: (link)" },
          { label: "Reminder for the next function", sample: "See you at the mehendi tomorrow from 4 pm at (venue). The sangeet is the evening after, at the same place." },
        ],
      },
    ],
    faqs: [
      { q: "Can one link show different dates and venues for each function?", a: "Yes. In our all-functions designs each function you add gets its own scene, with its own date, time and place. With any other wedding design you add them on the wedding page under the invitation. Either way, guests can put each one in their calendar and open directions to it." },
      { q: "In what order should the functions be listed?", a: "By date and time, not by importance. A guest reading on a phone wants to know what comes next, so an engagement or puja held first goes at the top." },
      { q: "How do I ask which functions a guest will attend?", a: "Name them in the question: \"Will you join us for the sangeet, the wedding or both, and how many of you?\" Asking only \"Are you coming?\" leaves you guessing the numbers for every meal." },
    ],
  },

  engagement: {
    title: "Engagement invitation message: sagai, roka, ring ceremony",
    description:
      "Engagement invitation messages for WhatsApp in English, Hinglish and Hindi, from the parents or the couple, with what to write for a sagai, roka or ring ceremony.",
    h: "What to write in an engagement invitation message",
    intro: [
      "Name the couple, the ceremony (sagai, roka or ring ceremony), the date, the time guests should come and the place. Mention lunch or dinner, since an engagement is often built around a meal. If the wedding date is not fixed yet, leave it out.",
    ],
    sections: [
      {
        h: "What goes on an engagement invite?",
        blocks: [
          { list: [
            "The name your family uses: Sagai or Mangni, Sakharpuda in Maharashtra, Nichayathartham in Tamil Nadu.",
            "Both families' names, because many guests will know only one side.",
            "The ring exchange time, if it is later than the arrival time.",
            "Whether children and the wider family are included, when space is limited.",
          ] },
        ],
      },
      {
        h: "When should you send it, and who comes?",
        blocks: [
          "Two to three weeks before is comfortable for local guests; tell relatives who travel as soon as the date is fixed. Many families keep the guest list to close relatives and a few friends. Let grandparents, uncles and aunts hear the news by phone before any link reaches a family group.",
        ],
      },
      {
        h: "Engagement messages to copy",
        blocks: [
          { label: "From the parents, formal", sample: "We are happy to share that our daughter Shreya is getting engaged to Varun. Please join both families for the ring ceremony on (day, date) at (time), at (venue), followed by dinner.\nReena and Ashok Malhotra" },
          { label: "To elders", sample: "Namaste Dadaji, Varun and Shreya's sagai is on (date) at (venue). We would like the rings to be exchanged in your presence, with your blessings. We will send a car for you at (time)." },
          { label: "Formal, in Hindi", sample: "हमारे सुपुत्र वरुण की श्रेया के साथ सगाई के शुभ अवसर पर आप सपरिवार सादर आमंत्रित हैं। (तारीख) को (समय) बजे (स्थान) पर पधारकर दोनों को अपना आशीर्वाद दें।\nनिवेदक: समस्त खन्ना परिवार" },
          { label: "Simple Hindi", sample: "श्रेया और वरुण की सगाई (तारीख) को है। छोटा सा कार्यक्रम है, पर आपका आना बहुत ज़रूरी है। समय और पता यहाँ है: (लिंक)" },
          { label: "From the couple, to friends", sample: "We said yes! Come and watch us exchange rings on (date), (time), at (venue). Dinner, music and many photos to follow." },
          { label: "For a small roka at home", sample: "We are having a small roka for Varun and Shreya at home on (date) at (time). Only close family, so please do come. Lunch will be with us." },
          { label: "Hinglish", sample: "Rishta pakka ho gaya hai, ab bas ring pehnani hai! (date) ko sagai mein zaroor aana: (link)" },
          { label: "Funny", sample: "Varun has finally found someone who laughs at his jokes. Please come to the engagement on (date) and help us thank her." },
          { label: "Short, for WhatsApp", sample: "Shreya and Varun are getting engaged! (date) · (time) · (venue). Do join us: (link)" },
        ],
      },
      {
        h: "What can you say about clothes?",
        blocks: [
          { list: [
            "Dress code: pastels, Indian or western.",
            "Come in your festive best; the photographer starts at (time).",
          ] },
          "Avoid asking guests to keep off the couple's exact colour unless you tell them what it is. Sending the wedding date soon after? See the [save-the-date messages](/invitations/save-the-date).",
        ],
      },
    ],
    faqs: [
      { q: "What is the difference between a roka and a sagai?", a: "In many North Indian families, the roka is the first small ceremony where both sides agree to the match, and the sagai is when rings are exchanged. Some families hold them together, so use the word your elders use." },
      { q: "Should an engagement invitation mention the wedding date?", a: "Only if it is final. Otherwise write \"wedding date to follow\", or say nothing and send a separate message later." },
      { q: "How do I say that we do not want gifts?", a: "Add one gentle line at the end: \"Your blessings are all we wish for, please no gifts.\" Close relatives may still follow their own custom, so it is best not to insist." },
    ],
  },

  haldi: {
    title: "Haldi invitation message: English, Hinglish and Hindi",
    description:
      "Haldi ceremony invitation messages to copy for WhatsApp: for elders, friends and family, funny and short ones, in Hindi too, with dress-code lines and when to send them.",
    h: "What to write in a haldi invitation message",
    intro: [
      "Give the name of the bride or groom, the day, the morning start time, the address and one line about clothes. That is all a haldi invite needs. Keep it light: this is the function where nobody stays clean.",
    ],
    sections: [
      {
        h: "What should a haldi invitation say?",
        blocks: [
          { list: [
            "Whose haldi it is. The two sides often hold separate ones.",
            "The exact start time, since the ritual can be over by lunch.",
            "The house number and floor, if it is at home, and where to park.",
            "Whether breakfast or lunch will be served.",
            "Phoolon ki holi, a pool or colours, so guests can bring a change of clothes.",
          ] },
        ],
      },
      {
        h: "Dress-code lines for a haldi",
        blocks: [
          { list: [
            "Wear yellow, and wear something you will not miss.",
            "Shades of yellow, orange or white. Haldi stains, so leave the silk at home.",
            "पीले कपड़ों में आइए, हल्दी हम लगा देंगे!",
          ] },
        ],
      },
      {
        h: "How early do you invite people, and whom?",
        blocks: [
          "Two to three weeks before is enough, with a reminder the evening before because it starts early. Many families invite only close relatives, neighbours and the couple's best friends. If a relative on the wedding list is not invited to the haldi, do not post the invite in a common group.",
        ],
      },
      {
        h: "Haldi messages to copy",
        blocks: [
          { label: "For elders", sample: "Namaste Tauji and Taiji, Aditi's haldi is at home on (day, date) at 10 am. We would love you to put haldi on her and give her your blessings. Please have lunch with us afterwards." },
          { label: "From the parents", sample: "Please join us for the haldi ceremony of our son Kunal on (date), from (time), at our home. Your blessings and your company will make the morning special.\nNeeta and Sanjay Rawat" },
          { label: "In Hindi", sample: "हमारी बेटी अदिति की हल्दी की रस्म (तारीख) को सुबह (समय) बजे हमारे घर पर है। आप सपरिवार पधारें और उसे अपना आशीर्वाद दें।" },
          { label: "In Hindi, for cousins", sample: "(तारीख) को सुबह (समय) बजे अदिति की हल्दी है! पीले कपड़े पहनकर आना और साफ़-सुथरे घर लौटने की उम्मीद मत रखना।" },
          { label: "For friends", sample: "Your job on (date): arrive by 10, wear yellow, put haldi on Aditi before she can run. Address: (venue)" },
          { label: "Hinglish", sample: "Haldi lagegi, dhol bajega, aur koi nahi bachega! (date) ko subah 10 baje pahunch jaana. Yellow pehenna mat bhoolna." },
          { label: "Funny", sample: "Kunal has avoided skincare all his life. On (date) at (time) his whole family will fix that in public. Please come and help." },
          { label: "Short, for WhatsApp", sample: "Aditi's haldi · (date) · 10 am · at home. Wear yellow, come hungry: (link)" },
          { label: "Reminder, the evening before", sample: "Haldi tomorrow at 10 am sharp! Parking is at (place). Bring a spare set of clothes if you are going out afterwards." },
        ],
      },
      {
        h: "Is the mehendi on the same day?",
        blocks: [
          "Then send one message with both times, haldi in the morning and mehendi later, and say if guests can stay in between. The [mehendi messages](/invitations/mehendi) have lines you can add.",
        ],
      },
    ],
    faqs: [
      { q: "What is haldi called in other parts of India?", a: "It is Gaye Holud in Bengali weddings, Halad in Maharashtrian ones and Maiyan in many Punjabi families. The rituals differ too, so use your own family's name for it on the invite." },
      { q: "Do guests have to wear yellow to a haldi?", a: "No, it is a popular choice and not a rule. If you want a yellow theme for the photos, say so in the invitation, and expect a few guests in other colours." },
      { q: "Can the bride's and groom's families share one haldi invitation?", a: "Yes, if both sides celebrate at the same place and time. If each family holds its own haldi at home, send two invitations, each with one name and one address." },
      { q: "Does the haldi need an invitation of its own?", a: "Only if its guests are different from the wedding's. If the same people are coming, add the haldi to the wedding page under your wedding invitation, with its own time, place and a line about clothes, and send one link." },
    ],
  },

  mehendi: {
    title: "Mehendi invitation message for WhatsApp, with Hindi lines",
    description:
      "Mehendi ceremony invitation messages for family and friends in English, Hinglish and Hindi, what to say about henna artists and timing, and dress-code lines to copy.",
    h: "What to write in a mehendi invitation message",
    intro: [
      "Tell guests whose mehendi it is, the date, the place and the hours, for example 3 pm to 8 pm. People come and go at a mehendi, so an end time helps. Also say if guests can have henna put on, because many will want to know.",
    ],
    sections: [
      {
        h: "What do guests need to know?",
        blocks: [
          { list: [
            "Opening hours, not only a start time.",
            "Whether there are henna artists for guests, and until when.",
            "Whether men and children are invited, if your families do it differently.",
            "Tea, snacks or dinner. Wet henna and a full plate do not go together, so mention finger food if you have it.",
          ] },
        ],
      },
      {
        h: "When should you send it?",
        blocks: [
          "Two to three weeks ahead. Ask for replies a week before if you are booking artists, because they need to know how many hands to expect. In many homes this began as an afternoon for the women of the family; plenty of couples now invite everybody.",
        ],
      },
      {
        h: "Dress-code lines for a mehendi",
        blocks: [
          { list: [
            "Think green: mint, bottle, olive or parrot.",
            "Bright colours and short or loose sleeves, so the henna has room.",
            "हरे रंग में रंग जाइए!",
          ] },
        ],
      },
      {
        h: "Mehendi messages to copy",
        blocks: [
          { label: "From the bride's mother", sample: "My daughter Ritika's mehendi is on (day, date) at our home, from 3 pm. Please come with your daughters and daughters-in-law. There will be henna for everyone, and tea.\nManju Saxena" },
          { label: "For elders", sample: "Namaste Nani, we are putting mehendi on Ritika's hands on (date), and she wants you beside her, singing the old songs. Bhaiya will bring you at (time)." },
          { label: "In Hindi", sample: "रितिका की मेहंदी (तारीख) को दोपहर (समय) बजे से (स्थान) पर है। मेहंदी भी लगेगी और गाना-बजाना भी होगा। आप सब ज़रूर आइएगा।" },
          { label: "In Hindi, for friends", sample: "मेहंदी रितिका की है, पर रचेगी हम सबके हाथों में! (तारीख) को (समय) बजे तक आ जाना।" },
          { label: "For friends", sample: "Henna, chaat and four hours of gossip. Ritika's mehendi is on (date) from 3 pm at (venue). Come early if you want a full design!" },
          { label: "Hinglish", sample: "Mehendi ka rang tabhi gehra hoga jab tum sab aaoge! (date), shaam 4 baje, (venue). Green pehen ke aana." },
          { label: "Funny", sample: "The bride cannot use her hands or her phone for the evening. Volunteers needed to feed her golgappas: (date), (time), (venue)." },
          { label: "Short, for WhatsApp", sample: "Ritika's mehendi · (date) · 3 to 8 pm · (venue). Drop in any time: (link)" },
          { label: "Asking for a reply", sample: "Would you like mehendi too? Please reply with the number of hands by (date), so that we can book enough artists." },
        ],
      },
      {
        h: "Is there music in the evening?",
        blocks: [
          "If the mehendi turns into a sangeet, give the second start time as well. Guests who come only for the dancing will thank you. You will find lines for that part in the [sangeet messages](/invitations/sangeet).",
        ],
      },
    ],
    faqs: [
      { q: "Is it mehendi, mehndi or mehandi?", a: "All three spellings are used in English, for the same Hindi word मेहंदी. Choose one and keep it the same in the invitation and the messages." },
      { q: "Are men invited to the mehendi?", a: "It depends on the family. Some keep it for women, others invite everyone and add food and music. Write \"with your family\" or \"ladies only\", so that nobody has to ask." },
      { q: "How long should we say the mehendi will last?", a: "Ask your artist how long the bride's design will take and how many guests can be done in an hour. Then give a start and an end time that cover both." },
    ],
  },

  sangeet: {
    title: "Sangeet invitation message: for family, friends, performers",
    description:
      "Sangeet night invitation messages in English, Hinglish and Hindi: for guests, elders and the cousins who will dance, with dress-code lines and when to tell performers.",
    h: "What to write in a sangeet invitation message",
    intro: [
      "Write the couple's names, the date, the venue and two times: when guests should arrive and when the performances begin. Then add dinner and the dress code. If you want someone to dance, ask them separately and much earlier.",
    ],
    sections: [
      {
        h: "When do you invite guests, and when performers?",
        blocks: [
          { list: [
            "Performers: six to eight weeks before, with the song, the names in their group and whom to send the music file to.",
            "Guests: two to four weeks before, or with the main invitation.",
            "Everyone: a short reminder one day before, with the show time.",
          ] },
          "The list is usually wider than for the haldi or mehendi, and friends are a big part of it. Check the venue's music closing time before you write \"till late\".",
        ],
      },
      {
        h: "What else belongs on the invite?",
        blocks: [
          { list: [
            "The hosts: one family or both sides together.",
            "What the night includes: family dances, a singer, a DJ, antakshari.",
            "Whether guests can join in: an open dance floor, or whom to tell if they would like to sing.",
          ] },
        ],
      },
      {
        h: "Sangeet messages to copy",
        blocks: [
          { label: "From both families", sample: "The Bansal and Pillai families invite you to an evening of music and dance for Tanvi and Nikhil, on (day, date) at (venue). Please arrive by 7 pm; the performances begin at 8, with dinner alongside." },
          { label: "For elders", sample: "Namaste Mamaji and Mamiji, the sangeet is on (date) at (venue). We have kept seats for you in front, away from the speakers. The family's songs come first, so please try to be there by 7." },
          { label: "In Hindi", sample: "तन्वी और निखिल की संगीत संध्या में आप सपरिवार सादर आमंत्रित हैं। (तारीख) को शाम (समय) बजे, (स्थान) पर। आइए, मिलकर नाचें, गाएँ और खुशियाँ मनाएँ।" },
          { label: "In Hindi, short", sample: "ढोल बजेगा, सब नाचेंगे! तन्वी और निखिल का संगीत, (तारीख), शाम (समय) बजे। ज़रूर आइएगा।" },
          { label: "For friends", sample: "Warm up your shoulders. Tanvi and Nikhil's sangeet is on (date), 7 pm, at (venue). The dance floor opens straight after the performances: (link)" },
          { label: "To ask someone to perform", sample: "Hi Megha, will you dance with us at Tanvi's sangeet on (date)? It's a three-minute group song, and practice is on Sunday evenings. Tell me by (date) and I'll send the steps." },
          { label: "Hinglish", sample: "DJ ready hai, stage ready hai, bas tumhari kami hai! (date) ko sangeet hai, 7 baje tak pahunch jaana." },
          { label: "Funny", sample: "Papa has been practising one step for a month. Please come on (date) at 8 pm and clap loudly, whatever happens." },
          { label: "Short, for WhatsApp", sample: "Sangeet night for Tanvi and Nikhil · (date) · 7 pm · (venue). Dress to dance: (link)" },
        ],
      },
      {
        h: "Dress-code lines for a sangeet",
        blocks: [
          { list: [
            "Glitter, mirror work and comfortable shoes.",
            "Indo-western or party wear, in anything but black.",
            "Dancing on grass, so block heels are safer than stilettos.",
          ] },
          "For how the sangeet differs from the other functions, read [what each function is and how to invite for it](/guides/haldi-mehendi-sangeet-invitations).",
        ],
      },
    ],
    faqs: [
      { q: "What time should a sangeet invitation give?", a: "Give both the arrival time and the show time, for example 7 pm and 8 pm. With one time alone, guests who come a little late can miss the first dances." },
      { q: "Do both families send one sangeet invitation?", a: "If the evening is shared, one invitation with both family names is simplest. If each side holds its own, name the host family clearly so that guests go to the right venue." },
      { q: "What if we want songs but no big performances?", a: "Say it in the invitation: \"an evening of songs with family, no stage and no pressure\". Guests then know it is a relaxed night, and people who enjoy singing can bring their dholak." },
      { q: "Where do we put the dress code for the sangeet?", a: "Next to the sangeet itself, not at the top of the whole invitation, or guests will dance at the pheras in sequins. On an invitation made here, every function you add to the wedding page has its own line for clothes." },
    ],
  },

  reception: {
    title: "Reception invitation message: formal, friendly and Hindi",
    description:
      "Wedding reception invitation messages to copy for relatives, office colleagues, neighbours and friends, in English, Hinglish and Hindi, with timing and dress-code lines.",
    h: "What to write in a wedding reception invitation message",
    intro: [
      "Say who is hosting, whose reception it is, the date, the hours, the venue and that dinner will be served. Many of these guests will not have seen the wedding invitation, so the message must make sense by itself.",
    ],
    sections: [
      {
        h: "What is different about a reception invite?",
        blocks: [
          { list: [
            "Hosts come first. Often these are the groom's parents, though either family or the couple can host.",
            "Give a window, such as \"7:30 pm onwards\", and say when dinner opens.",
            "Mention that the couple is already married if the reception is days later or in another city.",
            "For a Walima or Bou Bhat, use that name instead of \"reception\".",
          ] },
        ],
      },
      {
        h: "Who gets one, and when?",
        blocks: [
          "This is usually the longest list: office colleagues, neighbours, parents' friends, business contacts. Send it with the wedding invitation or soon after, and at least two weeks before. If someone is invited only to the reception, write only about the reception.",
        ],
      },
      {
        h: "Reception messages to copy",
        blocks: [
          { label: "Formal, from the groom's parents", sample: "Mr and Mrs Prakash Shetty request the pleasure of your company at the wedding reception of their son Akash and daughter-in-law Pallavi, on (day, date) at (venue), from 7:30 pm. Dinner will be served from 8 pm." },
          { label: "For elders, sent after the wedding", sample: "Respected Sir and Madam, Akash and Pallavi were married on (date) with the blessings of our elders. We request you to join us for dinner on (date) at (venue) and bless them in person." },
          { label: "Formal, in Hindi", sample: "हमारे सुपुत्र आकाश और पुत्रवधू पल्लवी के विवाह के उपलक्ष्य में आयोजित प्रीतिभोज में आप सपरिवार सादर आमंत्रित हैं। (तारीख), शाम (समय) बजे से, (स्थान)।" },
          { label: "To neighbours, in Hindi", sample: "नमस्ते, आकाश की शादी की खुशी में (तारीख) को रिसेप्शन रखा है। आप सब ज़रूर आइएगा, रात का खाना हमारे साथ ही खाइएगा। पता यहाँ है: (लिंक)" },
          { label: "To office colleagues", sample: "Dear team, my wedding reception is on (date) at (venue), 7:30 pm onwards. You and your spouse are warmly invited. Please reply by (date) so that we can plan dinner." },
          { label: "For friends", sample: "The rituals will be over, the shoes returned after heavy bargaining, and then we party. Reception on (date), 8 pm, (venue). Come hungry." },
          { label: "Hinglish", sample: "Shaadi mein nahi aa paoge? Koi baat nahi, reception mein pakka milna hai! (date), (time), (venue). Khana aur photo dono zaroori hain." },
          { label: "Funny", sample: "You are invited to stand in a long queue, smile for one photo and then eat as much as you like. (date), from 7:30 pm, (venue)." },
          { label: "Short, for WhatsApp", sample: "Dinner to celebrate Akash and Pallavi · (date) · 7:30 pm onwards · (venue). Directions and details: (link)" },
        ],
      },
      {
        h: "Dress-code lines for a reception",
        blocks: [
          { list: [
            "Formal evening wear, Indian or western.",
            "Suits, sarees and your best smile.",
            "It is an open lawn and evenings are cool, so please carry a shawl.",
          ] },
          "Need a headcount for the caterer? The guide to [collecting RSVPs](/guides/how-to-collect-rsvps) has gentle ways to ask.",
        ],
      },
    ],
    faqs: [
      { q: "How do I invite someone only to the reception without hurting them?", a: "Keep the message warm and complete: \"We are celebrating with dinner on (date) and would love to have you there.\" Do not explain the wedding list unless they ask. If they do, a simple \"the ceremony was kept to close family\" is enough." },
      { q: "What time should guests be asked to come?", a: "Choose the time the couple will truly be on stage and food will be ready. If elders or families with small children are coming, tell them dinner opens early so they need not wait." },
      { q: "How can reception guests confirm that they are coming?", a: "Ask for the number of people, by a fixed date, to one person. On an invitation made here, you can add a family number, and guests reply to it on WhatsApp, directly or through a short form." },
      { q: "Should the reception be on the wedding invitation or separate?", a: "Put it on the wedding invitation for guests who are invited to both; made here, it can stand on the wedding page with its own date and hall. Make a separate reception invitation for colleagues and neighbours who come only that evening, so they do not read about functions they are not invited to." },
    ],
  },

  "save-the-date": {
    title: "Save the date message for a wedding: samples to copy",
    description:
      "Save the date messages for an Indian wedding in English, Hinglish and Hindi: for elders, friends and guests who travel, what to leave out and how early to send them.",
    h: "What to write in a save the date message",
    intro: [
      "Only four things: both names, the date or dates, the city, and \"invitation to follow\". Leave the rest for the real invitation. The aim is simply that people keep those days free and book their travel.",
    ],
    sections: [
      {
        h: "How early should it go out?",
        blocks: [
          { list: [
            "Destination wedding, or guests from abroad: four to six months before.",
            "Mostly local guests: about three months before, or skip it.",
            "Festival or school holiday dates: as soon as the date is final, because trains and flights fill early.",
          ] },
          { tip: "Wait until the venue has confirmed your booking. A changed date after tickets are bought is hard to repair." },
        ],
      },
      {
        h: "Who should get one?",
        blocks: [
          "Send it only to people you are certain to invite, since everybody who gets one will expect the invitation. Outstation relatives and friends who need leave come first. Grandparents and senior relatives should already have heard the date from you or your parents.",
        ],
      },
      {
        h: "Save the date messages to copy",
        blocks: [
          { label: "Simple", sample: "Save the date! Isha and Arnav are getting married on (day, date) in (city). Invitation to follow." },
          { label: "From the parents", sample: "Dear family and friends, our daughter Isha's wedding with Arnav is fixed for (date) in (city). Kindly keep the date free. We will send the full invitation nearer the time.\nVandana and Suresh Kulkarni" },
          { label: "For elders", sample: "Namaste Bua ji, as Papa told you on the phone, Isha's wedding is on (date) in (city). Please do not plan anything else that week. Tell us when you would like to travel and we will help with the tickets." },
          { label: "For guests who travel", sample: "We're getting married in (city) from (date) to (date)! The nearest airport is (airport). Please hold off on hotels: we are arranging rooms and will write to you by (date)." },
          { label: "For friends", sample: "Block (date). Apply for leave. Start on your dance steps. Isha and I are getting married in (city), and the rest is coming soon." },
          { label: "In Hindi", sample: "ईशा और अर्णव का विवाह (तारीख) को (शहर) में होना तय हुआ है। कृपया यह तारीख अभी से हमारे लिए खाली रखें। निमंत्रण जल्द ही भेजेंगे।" },
          { label: "In Hindi, for close family", sample: "तारीख पक्की हो गई है! (तारीख) को ईशा की शादी है। छुट्टी और टिकट का इंतज़ाम अभी से कर लीजिए।" },
          { label: "Hinglish", sample: "Calendar nikalo aur (date) pe bada sa circle bana do. Hum shaadi kar rahe hain! Card baad mein aayega, chhutti abhi le lo." },
          { label: "Funny", sample: "Two people, one date, no escape. Isha and Arnav, (date), (city). You have been warned early so that \"I had a meeting\" will not work." },
          { label: "Short, for WhatsApp Status", sample: "(date) · Isha weds Arnav · Keep it free!" },
        ],
      },
      {
        h: "Should it mention clothes or functions?",
        blocks: [
          "Usually not. The exception is a wedding where guests must shop or pack for it: \"Three days by the beach, so think light cottons. Dress details with the invitation.\" If there are functions on several days, give the first and last date so nobody books a flight for the wedding day alone.",
          "Next comes the [wedding invitation message](/invitations/wedding). The [invitation timeline](/guides/when-to-send-wedding-invitations) shows how the two fit together.",
        ],
      },
    ],
    faqs: [
      { q: "Is a save the date the same as an invitation?", a: "No. It asks people to keep a date free and does not replace the invitation. Everyone who received one should also get the full invitation, with the time and venue, about four to six weeks before the wedding." },
      { q: "Can we send a save the date before the venue is booked?", a: "It is safer to wait, because the hall's free dates often decide the wedding date. If relatives abroad are pressing you, tell them the likely month and ask them not to book yet." },
      { q: "Do guests need to reply to a save the date?", a: "No, though you can ask outstation guests for a rough yes or no to plan rooms. Keep the proper RSVP, with numbers and functions, for the invitation." },
    ],
  },
};
