/* The reading text of each state page (/wedding-invitations/<id>), keyed by the region ids in lib/regions.ts. Each page
   is about its own region: its functions, how its card is built, its communities and a full sample in English.

   Rules (the same as lib/guides.ts): our own words, nothing invented (no statistics, quotes, reviews or prices), customs
   as "many families" and never the one right way, nothing astrological, medical or legal, no phone numbers, made-up
   sample names. Native script appears only where the same words already stand in lib/wording.ts,
   lib/templates/languages.tsx or the state's designs, so a correction there must be repeated here.

   Inline links [text](/path) work in `sections` only; keep `intro` and `faqs` plain (the FAQs are also structured data).
   Dependency-free. */

import type { GuideBlock } from "./guides";

export type StateText = {
  /** Page title, under 60 characters, without the brand. */
  title: string;
  description: string;
  h: string;
  intro: string[];
  sections: { h: string; blocks: GuideBlock[] }[];
  faqs: { q: string; a: string }[];
};

export const STATE_TEXT: Record<string, StateText> = {
  "north-india": {
    title: "Hindi wedding invitation: Shubh Vivah card format & sample",
    description:
      "How a Hindi Shubh Vivah card is written, from the Ganesh line to Darshanabhilashi, with the usual functions, state differences and a full English sample.",
    h: "How to write a Hindi Shubh Vivah invitation",
    intro: [
      "A Hindi wedding card usually opens with a line to Lord Ganesha, names the couple with their parents and often their grandparents, gives the shubh muhurat and the place, lists the programme, and ends with the names of the relatives who are waiting to welcome you.",
    ],
    sections: [
      {
        h: "What comes first, and what comes last?",
        blocks: [
          { steps: [
            "The invocation: ॥ श्री गणेशाय नमः ॥, \"salutations to Shri Ganesha\".",
            "The title: शुभ विवाह, \"auspicious wedding\".",
            "The groom with चि. (Chiranjeevi, a wish for long life) and the bride with सौ. कां. (Saubhagyakankshini, a wish for a happy married life). Each is followed by \"son of\" or \"daughter of\".",
            "The date, day and शुभ मुहूर्त (auspicious time), then the स्थान (venue).",
            "The programme, usually headed Manglik Karyakram.",
            "दर्शनाभिलाषी, \"looking forward to seeing you\", above the names of uncles, brothers and cousins.",
          ] },
          "Some cards add a bal manuhar, a playful line in which the small children of the house ask you to come to their uncle's or aunt's wedding. For lines to copy, see our [Hindi wording page](/wording/hindi).",
        ],
      },
      {
        h: "Which functions do families usually hold?",
        blocks: [
          "A common order is roka or sagai, then [haldi](/invitations/haldi), [mehendi](/invitations/mehendi) and sangeet, and on the wedding day the baraat, jaimala, pheras and vidai. The reception, or प्रीतिभोज, comes the same night or a day or two later.",
          "Guests mostly want two times from the card: when the baraat arrives and when dinner starts. The pheras may be close to midnight, when many people have already eaten and gone home.",
        ],
      },
      {
        h: "Is the card the same from Rajasthan to Bihar?",
        blocks: [
          { list: [
            "Bihar and eastern Uttar Pradesh: the tilak, when the bride's family visits the groom's home with gifts, often has its own line or its own card.",
            "Rajasthan: the mayra, gifts brought by the mother's brother, is a function in itself. In Haryana and western Uttar Pradesh it is called bhaat.",
            "Himachal: the dham, a traditional feast, is often what the whole village is invited to, so its time matters most.",
            "Delhi and other big cities: cards are often in English with only the Ganesh line and the title in Hindi.",
            "Muslim families across the region: the card is for the nikah and walima, so it opens with Bismillah and has no muhurat.",
          ] },
        ],
      },
      {
        h: "A full sample, from the bride's family",
        blocks: [
          { sample: "Shri Ganeshaya Namah\n\nShubh Vivah\n\nWith the blessings of\nSmt. Shanti Devi and Late Shri Ram Prasad Verma\n\nSmt. Rekha and Shri Vikas Verma\nwarmly invite you and your family to the wedding of their daughter\n\nSau. Kan. Ananya\nwith\nChi. Aarav\nson of Smt. Sunita and Shri Rajesh Sharma\n\nHaldi: Friday, 26 November 2027, 10 am, at home\nBaraat: Saturday, 27 November 2027, 7 pm\nDinner: 8 pm onwards\nPheras: 11:15 pm\n\nShubh Vatika, Kanpur Road, Lucknow\n\nDarshanabhilashi: Mohan Verma, Rohit Verma and the whole Verma family" },
        ],
      },
      {
        h: "What should you check before sending it?",
        blocks: [
          { list: [
            "A muhurat on its own does not tell guests when to arrive. Add an arrival time.",
            "\"Late\" must stand before the right elder's name, and only there. Ask both families to read their own side.",
            "If only relatives are expected at the tilak or mayra, keep it off the invitation that goes to everyone.",
          ] },
        ],
      },
    ],
    faqs: [
      { q: "Should the card be in Hindi or English?", a: "Many families do both: the invocation, title and invitation line in Hindi, and the date, time and address in English so that every guest and driver can read them." },
      { q: "Does the groom's family send a separate card?", a: "Often, yes. Each side invites its own guests, so the groom's card names his parents first and gives the time the baraat leaves, while the bride's card gives the time it is received." },
      { q: "Whose names go under Darshanabhilashi?", a: "Usually the uncles, brothers and other close relatives of the family that is inviting. If the list grows too long, name the eldest few and end with \"and the whole family\"." },
      { q: "How do we invite some guests to the wedding but not the haldi?", a: "Leave the haldi off the main invitation and make a small separate one for it. Guests then see only the functions meant for them, and nobody has to ask." },
    ],
  },

  punjab: {
    title: "Punjabi wedding invitation: Anand Karaj wording & sample",
    description:
      "Punjabi wedding card wording for Anand Karaj and Hindu Punjabi weddings: Maiyan, Jaago and Milni, what gurdwara guests need to know, and a full sample.",
    h: "Punjabi wedding invitations, from Maiyan to Anand Karaj",
    intro: [
      "A Punjabi invitation first has to make clear which ceremony guests are coming to. An Anand Karaj is held in a gurdwara, usually in the morning; a Hindu Punjabi wedding has pheras, often late in the evening. The opening line, the timings and the advice to guests all follow from that.",
    ],
    sections: [
      {
        h: "What does a Sikh wedding card say?",
        blocks: [
          "Many Sikh families open with ੴ (Ik Onkar, \"God is one\") and a title such as Anand Karaj or ਸ਼ੁਭ ਵਿਆਹ (auspicious wedding). The parents are usually named as Sardar and Sardarni.",
          "There is normally no muhurat. The heading is simply ਮਿਤੀ ਤੇ ਸਮਾਂ, \"date and time\", followed by the hour of the baraat's arrival, the Milni, the Anand Karaj and the langar. The card may close with ਜੀ ਆਇਆਂ ਨੂੰ, \"welcome\".",
          { tip: "Ask your elders before you put a line of Gurbani on a card, because printed cards get thrown away. If you use one, copy it from a source your granthi trusts." },
        ],
      },
      {
        h: "What should gurdwara guests be told?",
        blocks: [
          "Relatives know this already. Colleagues and friends from other communities will thank you for a short note:",
          { list: [
            "Cover your head and take off your shoes; scarves are usually available at the entrance.",
            "Do not bring tobacco or alcohol.",
            "Seating is on the floor, so wear something comfortable.",
            "Langar, the shared vegetarian meal, is served after the ceremony.",
          ] },
        ],
      },
      {
        h: "The days before: Mangni, Maiyan, Choora, Jaago",
        blocks: [
          "The roka and Mangni (engagement) may be months earlier. In the wedding week many families hold a path, a reading of scripture, at home. At the Maiyan, vatna, a paste with turmeric, is applied. [Mehendi](/invitations/mehendi) and a ladies' sangeet have their own evening. The choora, the red and ivory bangles, comes from the bride's mother's brother, often on the wedding morning.",
          "The night before is often the Jaago: the mother's side leads a procession with a decorated, lit pot, singing boliyan and dancing giddha. If the Jaago will go through the lane, invite the neighbours too. An evening with a stage and a DJ is closer to a [sangeet](/invitations/sangeet).",
        ],
      },
      {
        h: "Sample: a morning Anand Karaj",
        blocks: [
          { sample: "Ik Onkar\n\nWith the grace of Waheguru\n\nSardarni Jasbir Kaur and Sardar Balwinder Singh Sandhu\nrequest the honour of your presence, with family,\nat the Anand Karaj of their daughter\n\nSimran Kaur\nwith\nHarpreet Singh\nson of Sardarni Manjit Kaur and Sardar Gurdeep Singh Gill\n\nJaago: Saturday, 13 November 2027, 8 pm, at our home in Model Town\n\nSunday, 14 November 2027\nBaraat and Milni: 9:30 am\nAnand Karaj: 11 am\nLangar: 1 pm\nGurdwara Sahib, Model Town, Ludhiana\n\nPlease cover your head in the gurdwara.\n\nWith warm regards: the Sandhu family" },
        ],
      },
      {
        h: "How do Hindu Punjabi and overseas families differ?",
        blocks: [
          "Hindu Punjabi cards usually begin with a line to Lord Ganesha and carry a muhurat for the pheras, while Maiyan, choora and Jaago stay much the same. Many families, especially from the Doaba, have relatives in Canada or Britain. For them, send the date long before the card, as our [timeline](/guides/when-to-send-wedding-invitations) explains, and write the month as a word: 5/11 is 11 May in some countries.",
          "One slip to avoid is a single line saying \"Wedding, 10 am\". Guests then cannot tell whether that means the baraat, tea or the laavan, the four hymns at the centre of the ceremony.",
        ],
      },
    ],
    faqs: [
      { q: "Can one invitation cover the gurdwara and the party?", a: "Yes, if every guest is invited to both. Give each its own time and place, because the hall is often far from the gurdwara. If some guests come only to the reception, send them a separate invitation." },
      { q: "Is the bride's name written with Kaur?", a: "Many Sikh families write Kaur after the bride's name and Singh after the groom's, with or without the family name. Use the form the person uses." },
      { q: "Can the invitation be in Gurmukhi?", a: "Yes, all of it or only the title and the invitation line. Keep the timings in English if you have younger relatives abroad: many speak Punjabi but do not read Gurmukhi." },
      { q: "Do guests go to the Milni?", a: "The Milni is the formal meeting of the two families, with relatives greeted in pairs. Anyone travelling with the baraat should be there for it; other guests often come in time for the Anand Karaj." },
    ],
  },

  maharashtra: {
    title: "Marathi lagna patrika: wedding invitation format & sample",
    description:
      "How a Marathi lagna patrika is written: the family deity's line, Chi. and Chi. Sau. Kan., a muhurat given to the minute, Halad, Simant Pujan and a sample.",
    h: "Writing a Marathi lagna patrika",
    intro: [
      "The most important line on a Marathi lagna patrika is the muhurat, often given to the exact minute, because everyone present takes part in it. Around it come the family deity's name, the couple with their honorifics, both families, the karyalay and a closing आग्रहाचे निमंत्रण, \"a warm and pressing invitation\".",
    ],
    sections: [
      {
        h: "Why is the muhurat so exact?",
        blocks: [
          "The couple stand on either side of a cloth, the antarpat, while the mangalashtaka verses are sung. Guests shower akshata, coloured rice, and at the muhurat the cloth is taken away. Someone who walks in ten minutes late has missed the moment they came for.",
          "So write शुभ मुहूर्त with the exact time and add a second line asking guests to be seated half an hour before. An evening wedding may use the heading गोरज मुहूर्त, the hour around sunset.",
        ],
      },
      {
        h: "What stands above and below the names?",
        blocks: [
          { list: [
            "On top: ॥ श्री गणेशाय नमः ॥, often with the family deity, as in ॥ श्री कुलस्वामिनी प्रसन्न ॥, \"by the grace of our family goddess\".",
            "The title: शुभविवाह, sometimes with ॥ शुभमंगल सावधान ॥, words called out during the ceremony.",
            "The groom as चि. and the bride as चि. सौ. कां., with their place in the family, such as eldest son or younger daughter, and often a degree in brackets.",
            "Near the end: आपली उपस्थिती प्रार्थनीय, \"your presence is requested\".",
          ] },
          "If you do not want gifts, say it here. Many families write that your presence is itself the aher, the customary wedding gift.",
        ],
      },
      {
        h: "Sample patrika in English",
        blocks: [
          { label: "For relatives invited to both days", sample: "Shri Ganeshaya Namah\nShri Kulaswamini Prasanna\n\nShubh Vivah\n\nWe request you to come with your whole family\nand bless the couple at the wedding of\n\nChi. Aditya\neldest son of Sau. Smita and Shri. Vijay Deshpande, Pune\nand\nChi. Sau. Kan. Sayali\nyounger daughter of Sau. Medha and Shri. Anil Kulkarni, Satara\n\nSimant Pujan: Saturday, 4 December 2027, 7 pm\n\nShubh Muhurat: Sunday, 5 December 2027, 12:32 pm\nPlease be seated by 12 noon\nLunch after the ceremony\n\nShubhamangal Karyalay, Sadashiv Peth, Pune\n\nYour presence is our aher.\n\nWith a warm and pressing invitation:\nthe Deshpande and Kulkarni families" },
        ],
      },
      {
        h: "From Sakharpuda to Swagat Samarambh",
        blocks: [
          "The साखरपुडा (Sakharpuda) is the [engagement](/invitations/engagement), when the bride is given a packet of sugar, usually with a sari, and rings are exchanged. As the day nears, relatives invite the bride or groom home for a kelvan, a festive meal. Then come mehendi and the हळदी (Halad); in many families the turmeric is applied to the groom first and some of it is then taken to the bride.",
          "The Simant Pujan, usually the evening before, is the bride's family's welcome to the groom's. After the wedding there may be a Satyanarayan puja at home and a स्वागत समारंभ, the [reception](/invitations/reception).",
        ],
      },
      {
        h: "Not every Maharashtrian card looks like this",
        blocks: [
          "Many Buddhist families open the card with the Buddha and Dr Ambedkar, without a Ganesh line. Some families hold a gondhal, a night of devotional song for the goddess. Among Agri and Koli families around Mumbai and Raigad, the Halad is a big evening, so it needs a proper time and place on the card.",
        ],
      },
    ],
    faqs: [
      { q: "What is the difference between Chi. and Chi. Sau. Kan.?", a: "Chi. is short for Chiranjeevi, a wish for long life, and is written before the groom's name. Chi. Sau. Kan. is written before the bride's and adds Saubhagyakankshini, a wish for a happy married life." },
      { q: "Should we list the Simant Pujan on everyone's invitation?", a: "Only if everyone is expected. It is mainly for the two families and close relatives, so many people mention it only on the invitation those guests receive." },
      { q: "Where does the first patrika go?", a: "Many families offer it to Ganapati and then to the family deity before inviting anyone else. A printed card is handy for this even when most guests get a link." },
      { q: "What if the muhurat changes after we have sent the invitation?", a: "Tell guests in a fresh message; do not rely on them to look again. If your invitation is one of our web pages, correct it on the phone or computer you made it on and press Get wedding link again: the same link then shows the new time." },
    ],
  },

  bengal: {
    title: "Bengali wedding invitation: Biye and Bou Bhat card wording",
    description:
      "Bengali biyer card wording: the Prajapati line, Sriman and Kalyaniya, lagna and Bengali date, who invites for the Biye and the Bou Bhat, with a sample.",
    h: "Bengali wedding invitations for the Biye and the Bou Bhat",
    intro: [
      "A Bengali wedding usually needs two invitations, not one. The bride's family invites guests to the biye, the wedding evening, and the groom's family invites its own guests to the Bou Bhat, commonly two days later. Decide whose invitation you are writing before you choose a single word.",
    ],
    sections: [
      {
        h: "Who invites whom?",
        blocks: [
          { list: [
            "The bride's side: the biye, at their home or a rented house. The date, the lagna and dinner are the main facts.",
            "The groom's side: the বৌভাত (Bou Bhat), when the new bride is welcomed with a feast. Friends and colleagues of the groom may come only to this.",
            "The bor jatri, who travel with the groom, need one more thing: when and where the car or bus leaves.",
          ] },
          "Couples who hold one joint [reception](/invitations/reception) can put both families' names on it.",
        ],
      },
      {
        h: "A card that reads like a letter",
        blocks: [
          "Red, white and gold are the usual colours, with a butterfly, the prajapati. The top line is often শ্রী শ্রী প্রজাপতয়ে নমঃ, a salutation to Prajapati, the deity linked with marriage, and the title is শুভ বিবাহ, \"auspicious wedding\".",
          "What follows is a letter. An elder greets the reader, explains that a son or daughter is to be married, and asks them to come with family and bless the couple. The groom is শ্রীমান (Sriman) and the bride কল্যাণীয়া (Kalyaniya, \"blessed one\"). The elder signs under বিনীত, \"humbly yours\", and many letters end by asking pardon for inviting by post and not in person.",
        ],
      },
      {
        h: "Which date and which time?",
        blocks: [
          "Many cards give the Bengali date first, such as a day in Magh or Falgun, and the English date beside it. Copy it from the almanac your family uses rather than from memory.",
          "The lagna is the time fixed for the rites, and it may be at dusk or well past midnight. Dinner does not wait for it. Write both, or half your guests will arrive for a ceremony that is hours away.",
        ],
      },
      {
        h: "Sample letter from the bride's father",
        blocks: [
          { sample: "Sri Sri Prajapataye Namah\n\nShubho Bibaho\n\nDear friends,\n\nWith the blessings of our elders, my daughter\nKalyaniya Ishita\nwill be married to\nSriman Arnab\nson of Smt. Rina and Shri Subrata Banerjee of Ballygunge, Kolkata\n\non Sunday, 21 February 2027\n(Bengali date from your almanac)\nLagna: 9:10 pm\nDinner: 7:30 pm onwards\n\nPlease come with your family to Utsav Bhavan, Salt Lake, Kolkata, and bless the couple.\nForgive me for inviting you by message and not in person.\n\nHumbly yours,\nDebashis Chatterjee and family" },
        ],
      },
      {
        h: "What happens before and after the Biye?",
        blocks: [
          "The আশীর্বাদ (Ashirbad), when elders bless the couple, comes first. Aiburo bhat is the last festive meal before marriage. The গায়ে হলুদ (Gaye Holud) is traditionally on the morning of the wedding, with turmeric sent from the groom's home to the bride's along with the tattwa, trays of gifts. Some families now hold it a day earlier, with a [mehendi](/invitations/mehendi) or sangeet.",
          "Families with roots in East Bengal and those from the western districts keep some different small rites, so ask an elder on each side. In many Bengali Muslim families the Gaye Holud is followed by the nikah and a walima, which may also be called Bou Bhat; their cards open with Bismillah, not the Prajapati line.",
        ],
      },
    ],
    faqs: [
      { q: "Can the Biye and the Bou Bhat go on the same invitation?", a: "Yes, for relatives who are invited to both. For everyone else, two separate invitations are clearer, because the hosts, the dates and usually the venues are different." },
      { q: "Do we need to write the Bengali date?", a: "It is a custom, not a need. Elders like to see it, while most guests plan by the English date, so never give the Bengali date alone." },
      { q: "What do guests look for on a Bou Bhat card?", a: "The groom's family name, the evening and the hour dinner starts, and the address. There are no rites guests must be in time for, so one clear arrival time is enough." },
    ],
  },

  "tamil-nadu": {
    title: "Tamil wedding invitation: Thirumana Azhaippithazh sample",
    description:
      "How a Tamil wedding invitation is written: the pillaiyar suzhi, Selvan and Selvi, the muhurtham as a time range, the evening-before reception and a sample.",
    h: "Tamil wedding invitations, line by line",
    intro: [
      "On a Tamil invitation, guests look for the muhurtham first: a morning time range, such as 7:30 to 9:00, during which the thali is tied. The second thing they check is the reception, because in many families it is held the evening before the wedding, not after it.",
    ],
    sections: [
      {
        h: "Reception first, wedding next morning?",
        blocks: [
          "This surprises guests from other states, so spell it out. A common order is:",
          { steps: [
            "Nichayathartham (நிச்சயதார்த்தம்), the engagement, weeks before or on the eve.",
            "Pandakkal, setting up the first pole of the wedding pandal, with prayers at home.",
            "Nalangu (நலங்கு), turmeric rites with song. In many Brahmin families it is a set of playful games after the muhurtham instead.",
            "The evening before: mappillai azhaippu, the welcome of the groom, then the reception (திருமண வரவேற்பு) and dinner.",
            "The morning: the exchange of garlands, the oonjal (swing) in some families, the muhurtham and a meal on banana leaves.",
          ] },
          { tip: "Put the weekday beside both dates. \"Reception Saturday evening, muhurtham Sunday morning\" leaves no doubt." },
        ],
      },
      {
        h: "Reading the card from the top",
        blocks: [
          "The first mark is often உ, the pillaiyar suzhi, written before anything new is begun. The family deity's name may follow, then the title திருமண அழைப்பிதழ், \"wedding invitation\".",
          "Next come the grandparents and parents, who are the ones inviting. The groom is செல்வன் (Selvan) and the bride செல்வி (Selvi); many Brahmin families write Chi. and Sow. instead. People usually carry an initial taken from the father's name, so S. Karthik is the son of someone whose name starts with S. Keep the initials: they tell two Karthiks apart.",
          "The time is headed சுபமுகூர்த்தம், the auspicious hour. Traditional cards add the Tamil month and date and the star of the day. The end often names தங்கள் நல்வரவை நாடும் உற்றார் உறவினர்கள், \"relatives and friends who look forward to your arrival\".",
        ],
      },
      {
        h: "An English sample in the Tamil style",
        blocks: [
          { sample: "With the blessings of Sri Murugan\nand of our elders\nSmt. Kamala and Sri R. Venkatesan\n\nSmt. Meena and Sri V. Sundaram\ninvite you with your family and friends\nto the wedding of their son\n\nSelvan S. Karthik, B.E.\nwith\nSelvi R. Lakshmi, M.Sc.\ndaughter of Smt. Padma and Sri K. Raghavan, Madurai\n\nReception: Saturday, 6 February 2027, 6:30 pm, dinner to follow\n\nMuhurtham: Sunday, 7 February 2027, 7:30 am to 9:00 am\nBreakfast from 6:30 am\n\nSri Murugan Kalyana Mandapam, T. Nagar, Chennai\n\nWe look forward to your arrival,\nRelatives and friends" },
        ],
      },
      {
        h: "How do customs differ inside Tamil Nadu?",
        blocks: [
          { list: [
            "Chettinad: Nagarathar families often marry at the ancestral house, so the village and the route need more space than usual.",
            "Kongu region, around Coimbatore: in many families a respected elder, the arumaikkarar, leads the rites. Close relatives have parts to play, so give them those times.",
            "Self-Respect weddings: held without a priest. The card names the elder or leader who presides, and may open with a Thirukkural couplet instead of a deity.",
            "Christian and Muslim families: the church service or nikah takes the place of the muhurtham, with its own opening line.",
          ] },
        ],
      },
      {
        h: "What is easy to get wrong?",
        blocks: [
          "The English and Tamil dates not matching is the classic error; read both against one calendar. Another is naming the mandapam without its street, since similar names repeat across a city. Our [checklist](/guides/wedding-invitation-details-checklist) covers the rest, and if the engagement has its own guests, give it [its own invitation](/invitations/engagement).",
        ],
      },
    ],
    faqs: [
      { q: "Which time should guests arrive for the muhurtham?", a: "Before the range begins. The thali may be tied at any point inside it, so many families give the breakfast time as well, which quietly tells people when to come." },
      { q: "Selvan and Selvi, or Chi. and Sow.?", a: "Both are respectful. Selvan and Selvi are the Tamil forms; Chi. and Sow. come from Sanskrit and are usual in Brahmin and some other families. Follow the last wedding card in your own family." },
      { q: "Can we send Tamil and English versions?", a: "Yes. Many families send Tamil to relatives and English to colleagues. Check both against each other before sending: a time changed in one is easily missed in the other." },
      { q: "Should colleagues be invited to the reception only?", a: "That is common, as an evening is easier for them than an early morning. Send them an invitation with only the reception on it so they do not have to guess." },
    ],
  },

  "andhra-telangana": {
    title: "Telugu wedding invitation: Subhalekha format and sample",
    description:
      "How to write a Telugu subhalekha: Chi. and Chi. La. Sow., the sumuhurtham and late-night dates, Andhra and Telangana functions, and a full English sample.",
    h: "How to write a Telugu wedding subhalekha",
    intro: [
      "A Telugu wedding card, the శుభలేఖ (subhalekha, \"auspicious letter\"), is built around the sumuhurtham. That time can fall in the middle of the night, so the most useful thing you can do for guests is to show clearly which date it belongs to and when dinner is served.",
    ],
    sections: [
      {
        h: "A 2 am sumuhurtham: which date do you write?",
        blocks: [
          "Two in the morning on Saturday is still \"Friday night\" to most people. If the card says only \"Saturday, 2:14 am\", some guests may come a full day late. Name the night and the date together: \"Friday night, 2:14 am on Saturday, 20 November\".",
          "Then add the hour for dinner. Many friends come for the meal and the welcome of the groom, while close family stay for the సుముహూర్తం (sumuhurtham), when the couple place jeelakarra bellam, a paste of cumin and jaggery, on each other's heads.",
        ],
      },
      {
        h: "The parts of a traditional subhalekha",
        blocks: [
          { list: [
            "A blessing on top, such as శుభమస్తు (\"may it be auspicious\"), with the family's chosen deity, very often Sri Venkateswara. Many families touch the corners with turmeric and kumkuma.",
            "The title, for example వివాహ మహోత్సవ ఆహ్వానం, \"invitation to the wedding celebration\".",
            "The groom as చి. (Chi.) and the bride as చి.ల.సౌ. (Chi. La. Sow.), wishes for long life and for a blessed marriage.",
            "The surname, which comes before the given name in Telugu. Relatives place a family by it, so write it in full at least once.",
            "The Telugu year, month, day and star, in one long formal sentence.",
            "The వేదిక (venue) and a request to come with the whole family and bless the couple.",
          ] },
          "English readers do not need the long calendar sentence. Keep it in Telugu and give a plain date below.",
        ],
      },
      {
        h: "Which functions come before and after?",
        blocks: [
          "First the నిశ్చితార్థం (Nischitartham), when the families exchange tambulam and fix the match. In the last days come పసుపు (Pasupu), the turmeric rites, గోరింటాకు (Gorintaku), the henna, and the day each home formally makes its child the pellikuthuru (bride) or pellikoduku (groom).",
          "The groom's party is received at the edurukolu. After the wedding, where the couple pour talambralu rice over each other, come the appagintalu, the bride's farewell, and often a Satyanarayana vratam and a విందు (Vindu), the feast or [reception](/invitations/reception), hosted by the groom's family.",
        ],
      },
      {
        h: "Sample subhalekha with a night muhurtham",
        blocks: [
          { sample: "Subhamastu\nWith the blessings of Sri Venkateswara Swamy\n\nSmt. Lalitha and Sri Vemuri Prasad\ninvite you, with your family and relatives,\nto the wedding of their daughter\n\nChi. La. Sow. Vemuri Sravya\nwith\nChi. Kolluri Arjun\nson of Smt. Padmaja and Sri Kolluri Srinivas, Vijayawada\n\nFriday, 19 November 2027\nWelcome of the groom's family: 7 pm\nDinner: 8 pm onwards\n\nSumuhurtham: Friday night,\n2:14 am on Saturday, 20 November 2027\n\nSri Sai Function Hall, Kukatpally, Hyderabad\n\nPlease come and bless the couple.\nYours, the Vemuri family" },
        ],
      },
      {
        h: "Andhra and Telangana: what changes?",
        blocks: [
          "In Telangana many people call the big feast the dawat, and it can matter as much to guests as the ceremony. In coastal Andhra some families also keep the padaharu rojula panduga, a gathering on the sixteenth day. In Hyderabad's Muslim families the card is for the nikah and the walima, each with its own host.",
          "When the couple come from both states, ask each side what it calls its functions and use those names. If there are many, an [all-functions invitation](/invitations/all-functions) keeps them in order.",
        ],
      },
    ],
    faqs: [
      { q: "What does Chi. La. Sow. mean?", a: "It is short for Chiranjeevi Lakshmi Sowbhagyavathi, a blessing written before the bride's name. The groom has Chi., for Chiranjeevi, which wishes him a long life." },
      { q: "Should guests stay until a late-night sumuhurtham?", a: "It is welcome but rarely expected of everyone. Giving a dinner time and the muhurtham separately lets each guest choose without feeling rude." },
      { q: "Is the subhalekha sent to a temple first?", a: "Many families place the first one before their family deity or take it to a temple, often one of Sri Venkateswara, and then begin inviting relatives." },
      { q: "On an English card, does the surname go first or last?", a: "In Telugu it goes first. In English, write each name the way that person uses it at work, so colleagues recognise it, and keep the full surname in the parents' line for relatives." },
    ],
  },

  karnataka: {
    title: "Kannada wedding invitation: Lagna Patrike wording & sample",
    description:
      "Kannada lagna patrike wording: Dhare Muhurtha, Aratakshate, Chi. and Chi. Sow., customs from Old Mysuru to the coast and Kodagu, and a full English sample.",
    h: "Kannada wedding invitations: the lagna patrike explained",
    intro: [
      "A Kannada lagna patrike answers two questions: when is the Dhare Muhurtha, the moment the bride is given in marriage, and when is the Aratakshate, the reception. The rest of the card depends a good deal on which part of Karnataka the family comes from.",
    ],
    sections: [
      {
        h: "Which part of Karnataka is your family from?",
        blocks: [
          { list: [
            "Bengaluru and Old Mysuru: often a two-day wedding in one kalyana mantapa, with the reception in the evening and the muhurtha next morning. Some families hold a beegara oota later, a feast for the new in-laws.",
            "North Karnataka: many Lingayat families open the card with Basavanna or their guru.",
            "The coast: Tulu, Konkani and Havyaka families each have their own rites and names. Mangalorean Catholics hold the roce, a blessing with coconut milk, before the church wedding.",
            "Kodagu: Kodava weddings are led by the elders of the family, not by a priest, so the card follows the family's own order of events.",
          ] },
        ],
      },
      {
        h: "What is written on the patrike?",
        blocks: [
          "On many Hindu cards the family deity's name comes first, usually followed by \"prasanna\", meaning \"by the grace of\". Below it stands a title such as ವಿವಾಹ ಮಹೋತ್ಸವದ ಆಮಂತ್ರಣ, \"invitation to the wedding celebration\".",
          "The parents invite, and the couple appear as ಚಿ. (Chi.) and ಚಿ.ಸೌ. (Chi. Sow.). The ಶುಭ ಮುಹೂರ್ತ (auspicious time) is often a range of half an hour or so, sometimes with the lagna named. After the ಸ್ಥಳ (venue), the card may close with ತಮ್ಮ ಆತ್ಮೀಯರು, \"your dear ones\", and the names of relatives.",
          "Many families add a line saying that blessings are the only gift they want. Place it at the end, in small type; on top it reads like an instruction.",
        ],
      },
      {
        h: "What do the function names mean?",
        blocks: [
          { list: [
            "ನಿಶ್ಚಿತಾರ್ಥ (Nishchitartha): the engagement, when the match is fixed before elders.",
            "Naandi: prayers at home for the blessing of ancestors, mostly for family.",
            "ಅರಿಶಿನ ಶಾಸ್ತ್ರ (Arishina Shastra): the turmeric rite; see [haldi invitations](/invitations/haldi) for what to tell guests about clothes.",
            "ಮದರಂಗಿ (Madarangi): henna for the bride and the women of the family.",
            "Varapooja: the welcome and honouring of the groom, often on the eve.",
            "ಆರತಕ್ಷತೆ (Aratakshate): the reception, on the eve, the same evening or another day.",
          ] },
        ],
      },
      {
        h: "Sample for a two-day wedding in Mysuru",
        blocks: [
          { sample: "Sri Chamundeshwari Prasanna\n\nInvitation to the wedding celebration\n\nSmt. Geetha and Sri Ramesh Rao\nrequest you to come with your family\nand bless their son\n\nChi. Abhishek\nand\nChi. Sow. Pooja\ndaughter of Smt. Vidya and Sri Nagaraj Hegde, Shivamogga\n\nAratakshate: Saturday, 27 February 2027, 6:30 pm\nDinner from 7:30 pm\n\nDhare Muhurtha: Sunday, 28 February 2027,\n10:20 am to 11:05 am\nLunch from 12 noon\n\nBoth at Sri Krishna Kalyana Mantapa, Saraswathipuram, Mysuru\n\nYour blessings are the only gift we wish for.\n\nYour dear ones,\nthe Rao family" },
        ],
      },
      {
        h: "Common slips on a Kannada invitation",
        blocks: [
          "The first is writing only \"wedding\" for a two-day event, when a guest with one free day needs to know which half is which. The second is an English-only card for grandparents, or a Kannada-only one for a Bengaluru office where not every colleague reads Kannada. The third is saying nothing about lunch: for many people the oota on a banana leaf is part of the invitation.",
          "Once the text is ready, our guide to [inviting guests on WhatsApp](/guides/how-to-invite-guests-on-whatsapp) covers whom to call before you send it.",
        ],
      },
    ],
    faqs: [
      { q: "What is Dhare Muhurtha?", a: "It is the time of the Dhare, when the bride's parents pour water over the couple's joined hands and give her in marriage. On many Kannada invitations this is the hour printed as the wedding time." },
      { q: "Is the Aratakshate before or after the wedding?", a: "Both are usual. In Bengaluru and Mysuru it is often the evening before; other families hold it on the wedding evening or days later at the groom's town. Always print its date beside its name." },
      { q: "Does the beegara oota go on the wedding card?", a: "Usually not. It is a meal for the two families and close relatives after the wedding, so many hosts invite by phone or with a short separate message giving the day and place." },
    ],
  },

  kerala: {
    title: "Kerala wedding invitation: Malayalam & English wording",
    description:
      "Kerala wedding invitation wording for Hindu, Christian and Muslim families: house names, a short muhurtham, sadya timing, Guruvayur weddings and a sample.",
    h: "Kerala wedding invitations in Malayalam and English",
    intro: [
      "Keep a Kerala invitation simple: the parents and their house name, the couple, the date, the muhurtham and the place. The point to stress is time. Many Hindu ceremonies in Kerala are over in under an hour, and the sadya follows, so a guest who comes late may miss the wedding.",
    ],
    sections: [
      {
        h: "Why does the house name matter?",
        blocks: [
          "In Kerala, people are often placed by their house. \"Arjun, son of Suresh\" could be anyone; \"Arjun of Puthenveettil, Kottayam\" is someone relatives can place at once. Write the house name and the place under both sets of parents, and check the English spelling with the family, since the same Malayalam name can be spelt in several ways.",
          "Honorifics before the couple's names are lighter here than in neighbouring states. Many cards print the names alone, sometimes with an initial.",
        ],
      },
      {
        h: "Hindu, Christian or Muslim: what changes on the card?",
        blocks: [
          { list: [
            "Hindu families: the title വിവാഹ ക്ഷണക്കത്ത് (\"wedding invitation\"), often a lamp or Ganapathi on top, and the മുഹൂർത്തം (muhurtham), when the thali is tied and the groom gives the bride a pudava, a new set of clothes. A date in the Malayalam calendar may stand beside the English one.",
            "Christian families: usually in English, with a short Bible verse, the church, the time of the service and a separate hall for the reception. In Syrian Christian weddings the groom ties the minnu and gives the manthrakodi, a sari. The betrothal in church may have its own card.",
            "Muslim families: the card opens with Bismillah and gives the nikah. The feast, the സൽക്കാരം (salkkaram), can be at another time or on another day, so give both. In Malabar the മൈലാഞ്ചി (Mylanchi) night, with henna and oppana songs, is mainly for the women.",
          ] },
        ],
      },
      {
        h: "What else is there besides the wedding day?",
        blocks: [
          "Fewer functions than in the north, as a rule. The വിവാഹ നിശ്ചയം (Vivaha Nischayam), the engagement, may be a large lunch months before. On the eve, relatives and neighbours gather at home. A Haldi or [sangeet](/invitations/sangeet) is a newer addition, mostly for friends.",
          "A Hindu wedding is commonly hosted by the bride's side. After the sadya the couple leave for the groom's house, where the bride is welcomed with a lit lamp, and the groom's family may hold a reception that evening for its own guests.",
        ],
      },
      {
        h: "Marrying at Guruvayur or another temple?",
        blocks: [
          "On busy days one temple may hold many weddings, one after another, and only a small group can stand near the mandapam. Tell those guests a reporting time and a meeting point. Invite everyone else directly to the sadya at the hall, and say so plainly.",
        ],
      },
      {
        h: "Sample: muhurtham, sadya and evening reception",
        blocks: [
          { sample: "Smt. Latha and Sri Mohanan Nair\nThekkedath House, Ottapalam\n\nwith love and respect invite you and your family\nto the wedding of their daughter\n\nMeera\nwith\nArjun\nson of Smt. Sindhu and Sri Suresh Menon\nPuthenveettil House, Kottayam\n\nSunday, 29 August 2027\nMuhurtham: 10:40 am to 11:10 am\nPlease be seated by 10:15 am\nSadya: 11:30 am onwards\nSree Krishna Auditorium, Thrissur\n\nReception hosted by the groom's family:\nMonday, 30 August 2027, 6 pm\nLakeside Hall, Kottayam\n\nWe look forward to your presence." },
          "The Malayalam card often closes with സ്നേഹാദരങ്ങളോടെ, \"with love and respect\". Before you send it, look for two gaps: no arrival time, and two halls with only one address. The sadya also needs a headcount, so see [how to collect RSVPs](/guides/how-to-collect-rsvps).",
        ],
      },
    ],
    faqs: [
      { q: "When should guests reach a Kerala Hindu wedding?", a: "About half an hour before the muhurtham. The main rites are short, and the sadya is served in sittings soon after, so coming early also means an easier lunch." },
      { q: "Should the invitation be in Malayalam or English?", a: "Many Hindu and Muslim families use Malayalam for relatives and English for friends, and many Christian families use English for all. Whichever you choose, write the house names in both scripts if you can." },
      { q: "How do we invite relatives in the Gulf?", a: "Send the date first, as soon as it is fixed, because leave and flights take time. The full invitation can follow. A web page link reaches them the same day, and they can add the date to their calendar from it." },
    ],
  },
};
