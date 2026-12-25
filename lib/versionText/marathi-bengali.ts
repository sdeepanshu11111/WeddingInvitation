/* Page text for the Marathi and Bengali versions of the five function designs (/templates/<design>-<language>).
   Rules as in lib/guides.ts: our own words, customs as "many families", nothing invented, no phone numbers. The script
   lines are copied from lib/templates/languages.tsx and lib/wording.ts and are NOT reviewed by a native speaker: when a
   line changes there, change it here too. */

import type { VersionText } from "../versionText";

export const MARATHI_BENGALI: Record<string, VersionText> = {
  "haldi-marigold-marathi": {
    description: "Halad in Marathi is हळद, and invitations often say हळदी. What happens at a Maharashtrian Halad, plus a sample invite in English to copy.",
    h: "Haldi in Marathi (हळद, हळदी): meaning and invitation wording",
    intro: [
      "Haldi is written हळद in Marathi and said \"halad\". It means turmeric, and it is also the everyday name of the ceremony. On invitations you will often see the form हळदी, as in हळदी समारंभ, the haldi function.",
    ],
    sections: [
      {
        h: "What happens at a Maharashtrian Halad?",
        blocks: [
          "Many families call the ritual halad chadavane, the applying of turmeric. Married women of the house dip mango leaves in the paste and touch them to the feet, knees, shoulders and forehead. It is usually the day before the wedding or that same morning. The groom's turn often comes first, and what is left of his turmeric, the ushti halad, goes to the bride's home for hers.",
          "In a Pune or Nashik home this may be a short morning with close relatives. In many Agri and Koli families near the coast it is a night of songs, dancing and dinner for the whole neighbourhood. The invite should say which one yours is.",
        ],
      },
      {
        h: "Halad invitation sample in English",
        blocks: [
          { label: "From the groom's home", sample: "The Patil family invites you to the Halad of\nOmkar\nson of Sau. Vaishali and Shri. Ramesh Patil\n\n(day, date), from (time)\n(venue)\n\nTurmeric first, then songs and a meal together.\nPlease wear yellow, or anything you do not mind staining.\n\nTime and directions: (link)" },
          "Writing for the bride's side? Change the name and address, and give the hour when the turmeric is expected to arrive from the groom's home. More messages are on our [haldi invitations](/invitations/haldi) page.",
        ],
      },
      {
        h: "The Marathi words on this marigold design",
        blocks: [
          "Marigold garlands sway at the top, and the couple's photo sits in a marigold ring.",
          { list: [
            "आपणास सस्नेह निमंत्रण: \"an affectionate invitation to you\", the opening line.",
            "हळदी: the title, with \"Haldi Ceremony\" in English under it.",
            "हळद, हसू आणि खूप सारं प्रेम: \"turmeric, smiles and a whole lot of love\", the closing line.",
          ] },
          "You can retype all three. The colours are turmeric, marigold orange, mango-leaf green or a pale cream. For the wedding card, see [Marathi wedding invitations](/wedding-invitations/maharashtra).",
        ],
      },
    ],
    faqs: [
      { q: "Is it हळद or हळदी on an invitation?", a: "हळद is the plain word for turmeric and for the ceremony. हळदी is the form many invitations print as a title or before another word, as in हळदी समारंभ." },
      { q: "What is ushti halad?", a: "It is the turmeric left after the groom's ceremony, which many families carry to the bride's home and use for hers. If you follow this, plan the bride's Halad for later the same day." },
      { q: "Can I write only the groom's name on a Halad invite?", a: "Many families hold a separate Halad at each home, so it is common in a message. This design shows the couple's names together, so use the second title or the closing line to say whose Halad it is." },
    ],
  },

  "mehendi-paisley-marathi": {
    description: "Mehendi in Marathi is written मेहंदी. How it fits a Maharashtrian wedding beside the green bangles, and a ready invitation sample to copy.",
    h: "Mehendi in Marathi (मेहंदी): how to write the invitation",
    intro: [
      "The Marathi spelling is मेहंदी, the same letters as in Hindi. It means henna, and also the gathering where the bride has her hands and feet decorated.",
      "Maharashtrian families say mehendi too, so guests will know the word.",
    ],
    sections: [
      {
        h: "Henna and the green chuda",
        blocks: [
          "A big mehendi party is a fairly new addition in many Marathi homes, taken from North Indian weddings. The older custom is the chuda: a bangle seller comes to the house and fits the bride with green glass bangles, while the women around her choose their own and sing.",
          "Some families now do both on one afternoon, henna first or bangles first. Others keep the henna as a quiet hour at home with an artist and two or three cousins.",
        ],
      },
      {
        h: "Wording for a mehendi and bangles afternoon",
        blocks: [
          { label: "For the women of both families", sample: "Mehendi and Chuda for Rutuja\n\nDear Kaku, Mavshi and all the cousins,\n\nPlease spend the afternoon with us as Rutuja's hands are filled with henna and green bangles.\n\n(day, date)\nMehendi from (time)\nBangle seller from (time)\n(venue)\n\nChaha and snacks all afternoon.\n\nWith love,\nSunanda and Ashok Jadhav\n(link)" },
          { tip: "If the bangle seller is bringing sets for guests, ask for replies early so there are enough sizes." },
        ],
      },
      {
        h: "What guests see when they open it",
        blocks: [
          "Four henna paisleys draw themselves in the corners around the title. The photo appears inside a henna ring. Pick henna green, rust, mint or fuchsia.",
          { list: [
            "Top line, आपणास सस्नेह निमंत्रण: \"you are warmly invited\".",
            "Title, मेहंदी, with \"Mehendi Ceremony\" below it.",
            "Last line, मेहंदी, गाणी आणि आनंद: \"henna, songs and joy\".",
          ] },
          "The note for guests starts as \"Mehendi artists for every guest\", in English. Change it if only the bride is having henna. If the turmeric is the next morning, there is a matching [Marathi Halad invite](/templates/haldi-marigold-marathi).",
        ],
      },
    ],
    faqs: [
      { q: "Is mehendi a traditional Maharashtrian wedding function?", a: "Henna itself is common, but a separate mehendi party came to many Marathi families from North Indian weddings. The green glass bangles are the older Maharashtrian custom." },
      { q: "What are the green bangles of a Marathi bride called?", a: "They are called the hirva chuda, which simply means green bangles. They are usually glass, and many brides wear them together with gold ones." },
      { q: "Should the mehendi come before the Halad?", a: "In many families it does, often by a day, but there is no single rule. Put the two dates on separate lines so guests do not mix them up." },
    ],
  },

  "sangeet-night-marathi": {
    description: "Sangeet in Marathi: संगीत संध्या, an evening of music. Is it a Maharashtrian custom, what to write on the invite, and a sample you can copy.",
    h: "Sangeet Sandhya in Marathi (संगीत संध्या): invitation wording",
    intro: [
      "संगीत is the Marathi word for music and संध्या means evening, so संगीत संध्या is \"an evening of music\". You say it \"sangeet sandhya\".",
    ],
    sections: [
      {
        h: "Did Marathi weddings always have a sangeet?",
        blocks: [
          "Not as a function of its own. In many Maharashtrian families the singing belonged to other moments: women's songs while turmeric was ground, or the dancing at a coastal Halad. The staged sangeet with rehearsed dances arrived from North Indian weddings, and plenty of couples in Mumbai and Pune now enjoy one.",
          "Because it has no fixed form here, you can shape it. Some evenings mix a lavani or a Koli song with film hits. Others are a small mehfil of bhavgeet and natya sangeet, where older relatives sing and nobody has to dance.",
        ],
      },
      {
        h: "A sample for a mixed evening",
        blocks: [
          { label: "From the couple and their cousins", sample: "Sangeet Sandhya\nMrunal and Tejas\n\nOne evening before all the rituals begin, come and sing with us.\n\n7 pm: old Marathi songs, led by Ajoba\n8 pm: the Gokhale and Shinde cousins dance\n9 pm: dinner, and the floor is yours\n\n(day, date) · (venue)\n\nWould you like to sing? Tell Mrunal by (date).\n(link)" },
          "Name the kind of music. If the Halad is the same night, one invite can cover both, and our guide to [what each function is](/guides/haldi-mehendi-sangeet-invitations) can help you decide.",
        ],
      },
      {
        h: "Inside the design: lights, line-up and Marathi titles",
        blocks: [
          { list: [
            "चला नाचूया! (\"let us dance!\") lands first, in big glowing letters.",
            "संगीत संध्या follows with \"Sangeet Night\" above it and both names.",
            "नाचायला तयार राहा! (\"be ready to dance!\") closes the page under falling confetti.",
          ] },
          "For a sit-down music evening, replace the first and last of these, since both are about dancing. The line-up scene takes up to five lines of your own. Change the samples, such as \"Live dhol\", to your own programme. The other Marathi function designs are listed under [Maharashtra](/wedding-invitations/maharashtra).",
        ],
      },
    ],
    faqs: [
      { q: "How do you write sangeet in Marathi?", a: "It is written संगीत. For the function, many people write संगीत संध्या, which means an evening of music." },
      { q: "Can the sangeet and the Halad be on the same evening?", a: "Yes, and some families do this to save a day. Give the turmeric its own start time and mention that guests may want a change of clothes before the dancing." },
      { q: "Can we list Marathi songs on the invite?", a: "Yes. Use the line-up scene for up to five short lines, such as the name of a singer, a family dance or a style of music. You can type them in English or in Marathi." },
    ],
  },

  "reception-gala-marathi": {
    description: "Swagat Samarambh (स्वागत समारंभ) is the Marathi name for a wedding reception. See what it means, what to write and a sample invitation.",
    h: "Swagat Samarambh (स्वागत समारंभ): reception invitation in Marathi",
    intro: [
      "A wedding reception is called स्वागत समारंभ in Marathi, said \"swagat samarambh\". Swagat is welcome and samarambh is a function, so the name means a welcoming ceremony.",
      "The English word reception is just as common in speech. The Marathi name is what you mostly see on the patrika.",
    ],
    sections: [
      {
        h: "Where the reception falls in the day",
        blocks: [
          "Many Marathi weddings are held in the daytime with lunch straight after, so the evening is free. Some families hold the reception that same night in the same karyalay. Others wait a day or more, sometimes until the couple has done a Satyanarayan puja at home.",
          "The grihapravesh, when the bride enters her husband's home and gently tips over a measure of rice at the door, is a moment for the family. The reception is for the wider circle: neighbours, colleagues, friends of the parents.",
        ],
      },
      {
        h: "Swagat Samarambh wording to copy",
        blocks: [
          { label: "From the groom's parents", sample: "Swagat Samarambh\n\nSau. Anjali and Shri. Prakash Pawar\nwarmly invite you\nto a reception in honour of their son and daughter-in-law\n\nSaurabh and Ketaki\n\n(day, date)\n(time) onwards\nDinner from (time)\n(venue)\n\nPlease bring only your good wishes; we request no gifts or bouquets.\n\n(link)" },
          { tip: "If guests are invited to the wedding lunch as well, write \"lunch\" and \"evening reception\" on separate lines, each with its time." },
        ],
      },
      {
        h: "Which lines are in Marathi here?",
        blocks: [
          "Two of them: आपणास सस्नेह निमंत्रण, \"we invite you with affection\", and the title स्वागत समारंभ. Both can be reworded. If you want a firmer request, स्वागत समारंभास अवश्य यावे means \"please do come to the reception\".",
          "Fairy lights hang above gold art-deco fans, on navy, black, wine or ivory. Guests see the couple in a framed photo, the date and hall, then the programme. Change the sample programme to your own, or clear it to leave that page out. The headings \"The Evening\" and \"Dinner, Drinks, Dancing\" are part of the artwork and stay in English.",
          "See more [reception messages](/invitations/reception), or the matching [Sakharpuda invite](/templates/sagai-rings-marathi).",
        ],
      },
    ],
    faqs: [
      { q: "What is a reception called in Marathi?", a: "It is called स्वागत समारंभ (swagat samarambh). Many people simply say reception, and both are fine on an invitation." },
      { q: "Can the reception go on the same patrika as the wedding?", a: "It can, when all your guests are invited to both. For people who are coming only in the evening, a separate reception invite avoids confusion about the muhurat." },
      { q: "Is the lunch after a Marathi wedding the reception?", a: "Usually not. The lunch belongs to the wedding itself, and the Swagat Samarambh is a separate gathering, often in the evening." },
    ],
  },

  "sagai-rings-marathi": {
    description: "Sakharpuda (साखरपुडा) means a packet of sugar and is the Marathi engagement. Read what happens, what to write and a sample invitation.",
    h: "Sakharpuda (साखरपुडा): meaning and engagement invitation in Marathi",
    intro: [
      "साखरपुडा joins two Marathi words: sakhar, sugar, and puda, a packet. It is the Maharashtrian name for the engagement.",
      "Sagai is the Hindi word for the same stage of the wedding, but the sugar packet belongs to the Marathi ceremony.",
    ],
    sections: [
      {
        h: "From a packet of sugar to a pair of rings",
        blocks: [
          "The groom's family brings the bride a sari and a decorated cone or packet of sugar, and an elder woman applies kunku to her forehead. In many homes the bride changes into the new sari and returns to sit beside the groom. The bride's family honours him in turn, and everyone shares something sweet.",
          "Rings are a later addition that most couples now include. Timing differs: one family holds the Sakharpuda months ahead, another on the day before the wedding, in the same hall.",
        ],
      },
      {
        h: "Engagement wording with both families",
        blocks: [
          { label: "Short and traditional", sample: "Sakharpuda\n\nWith the blessings of our Kuldaivat,\nthe More and Joshi families\nare happy to announce the engagement of\n\nShivani\ndaughter of Sau. Rekha and Shri. Sunil More\nand\nPrathamesh\nson of Sau. Madhuri and Shri. Avinash Joshi\n\n(day, date) at (time)\n(venue)\n\nPlease join us for the ceremony and stay for a meal.\n(link)" },
          "When the wedding day is already fixed, add one line, \"Wedding on (date), invitation to follow\". You will find lighter lines for friends among the [engagement messages](/invitations/engagement).",
        ],
      },
      {
        h: "Rings on the screen, Marathi in the titles",
        blocks: [
          "Two rings spin in and lock together, and the words appear beneath them. They return at the end, after the photo, the date and the hall.",
          { list: [
            "दोन मनं, एक वचन: \"two hearts, one promise\".",
            "साखरपुडा: the name of the ceremony, over \"Engagement Ceremony\".",
            "साखरपुड्यास अवश्य उपस्थित राहावे: \"please be sure to attend the Sakharpuda\".",
          ] },
          "Each line is a box you can type in, and there is a space for an RSVP. Choose rose gold, champagne, ruby or lavender. Later, the [Marathi reception invite](/templates/reception-gala-marathi) can carry the same names.",
        ],
      },
    ],
    faqs: [
      { q: "What does Sakharpuda mean in English?", a: "Word for word it is \"sugar packet\". People use it to mean the engagement ceremony, because a packet of sugar is given to the bride." },
      { q: "Is the ring exchange part of a Sakharpuda?", a: "Usually today, yes, but the sari and the sugar are the older part. If you want guests there for the rings, give that time on the invite." },
      { q: "Do both families' names go on the Sakharpuda invitation?", a: "Most families include both, since the ceremony brings the two sides together in public. The hosting family is often written first." },
    ],
  },

  "haldi-marigold-bengali": {
    description: "Gaye Holud in Bengali writing is গায়ে হলুদ, \"turmeric on the body\". Learn the custom, the tattwa, and copy a sample invitation in English.",
    h: "Gaye Holud in Bengali writing (গায়ে হলুদ), with invitation wording",
    intro: [
      "In Bengali script, Gaye Holud is গায়ে হলুদ. The first word means \"on the body\" and the second is turmeric, or yellow. Together they name the turmeric ceremony before a Bengali wedding.",
    ],
    sections: [
      {
        h: "Two homes, one bowl of turmeric",
        blocks: [
          "In many Hindu families of West Bengal, the wedding day begins with it. The groom usually has his turmeric first, from the married women of his family. The rest of the paste then travels to the bride's house with the tattwa: trays of saris, sweets and cosmetics, and often a whole rohu fish dressed up like a bride.",
          "The bride's ceremony often waits for these trays, so her start time follows the groom's morning. Many Bangladeshi and Bengali Muslim families hold the holud on a separate day before the wedding instead, often in the evening, with a stage, music and sometimes one party for each side.",
        ],
      },
      {
        h: "What to say on a Gaye Holud invite",
        blocks: [
          { label: "From the bride's family, wedding morning", sample: "Gaye Holud\nof our daughter Moumita\n\n(day, date)\nThe tattwa from Sayan's home reaches us around (time).\nHolud begins soon after.\n\n(venue)\n\nCome in yellow, or in a white sari with a red border.\nLunch is at home with us. The wedding is the same evening, so do rest in between.\n\nSharmila and Pradip Ghosh\n(link)" },
          { tip: "Say \"around\" for the start time. Trays that cross Kolkata on a wedding morning can be late." },
        ],
      },
      {
        h: "How the marigold design says it",
        blocks: [
          "Strings of marigold hang over a yellow background, and the page opens in the phone's browser with nothing to install. You can switch it to orange, mango-leaf green or cream.",
          { list: [
            "সাদর আমন্ত্রণ, \"a cordial invitation\", opens it.",
            "গায়ে হলুদ is the large title. \"Haldi Ceremony\" sits below for friends who do not read Bengali.",
            "হলুদ, হাসি আর অনেক ভালোবাসা, \"turmeric, laughter and a lot of love\", ends it.",
          ] },
          "Rewrite any of these. For a full sentence, try গায়ে হলুদের অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ। It means \"you are cordially invited to the Gaye Holud\". For the wedding evening, see [Bengali wedding invitations](/wedding-invitations/bengal). The groom's family can use the [Bou Bhat invite](/templates/reception-gala-bengali).",
        ],
      },
    ],
    faqs: [
      { q: "How do you write Gaye Holud in Bengali?", a: "It is written গায়ে হলুদ, in two words. In English letters people spell it Gaye Holud, Gaye Halud or simply Holud." },
      { q: "Is Gaye Holud the same as haldi?", a: "Both use turmeric, but the Bengali ceremony has its own steps, such as sending the turmeric and the tattwa from the groom's home to the bride's. It is also often on the wedding day itself." },
      { q: "Why is a fish sent on the day of the Gaye Holud?", a: "Fish is seen as a sign of good fortune and plenty in Bengal. Many families decorate a rohu with a small sari and send it with the other gifts from the groom's side." },
    ],
  },

  "mehendi-paisley-bengali": {
    description: "Mehendi in Bengali is মেহেন্দি. Why many Bengali brides wear alta instead, when families add a mehendi, and an invitation sample to copy.",
    h: "Mehendi in Bengali (মেহেন্দি): what to write on the invite",
    intro: [
      "Mehendi is written মেহেন্দি on this design. It means henna, and also the function where it is put on. Other Bengali spellings are in use too, with the same meaning.",
    ],
    sections: [
      {
        h: "Alta first, mehendi by choice",
        blocks: [
          "A mehendi function is not an old custom in most Bengali Hindu families. The bride's hands and feet are traditionally coloured with alta, a bright red dye, which goes with the red-bordered sari and the white and red shankha-pola bangles.",
          "Even so, many brides today like henna as well. Families who add it often choose the evening before the wedding, sometimes with music. Among Bengali Muslims henna is a familiar part of the wedding, often close to the holud.",
        ],
      },
      {
        h: "An easy, informal invitation",
        blocks: [
          { label: "From the bride, to friends and cousins", sample: "Alta for the wedding, mehendi for us!\n\nI am having a small mehendi evening before the biye, and I want you there.\n\n(day, date), (time) to (time)\n(venue)\n\nHenna for anyone who wants it, alta for those who prefer it.\nPhuchka, tea and too many photos.\n\nCome in green, or in whatever you wore to work.\n\nDebolina\n(link)" },
          "For kakimas and mashimas, phone first and send the page after. The time matters most to them, since the holud may start early the next day.",
        ],
      },
      {
        h: "Bengali lines inside the henna frame",
        blocks: [
          "Paisley shapes trace themselves and a ring of henna patterns circles the photo, on green, rust, mint or fuchsia.",
          { list: [
            "Opening: সাদর আমন্ত্রণ, \"you are cordially invited\".",
            "Name of the function: মেহেন্দি, then \"Mehendi Ceremony\".",
            "Farewell: মেহেন্দি, গান আর আনন্দ, \"henna, songs and happiness\".",
          ] },
          "These are only a start, so type over them freely. The small note about henna artists starts in English, and you can reword or remove it. If the turmeric is the main event for you, begin with the [Gaye Holud version](/templates/haldi-marigold-bengali).",
        ],
      },
    ],
    faqs: [
      { q: "Do Bengali brides wear mehendi?", a: "Many do now, by choice. In Bengali Hindu weddings the traditional colour for the hands and feet is alta, a red dye, and some brides wear both." },
      { q: "When is the mehendi held in a Bengali wedding?", a: "If a family has one, it is often the evening before the wedding, because the next morning may begin with the Gaye Holud. Check that the bride has time for the henna to dry." },
      { q: "Can we hold the mehendi and sangeet together?", a: "Yes. Neither has a fixed place in most Bengali Hindu weddings, so one relaxed evening for both is a common choice. Write when the henna starts and when the music starts." },
    ],
  },

  "sangeet-night-bengali": {
    description: "Sangeet in Bengali is সঙ্গীত সন্ধ্যা, an evening of music. How it differs from the bashor night, what to write, and a sample invitation to copy.",
    h: "Sangeet in Bengali (সঙ্গীত সন্ধ্যা): an invitation for a musical evening",
    intro: [
      "Sangeet is spelled সঙ্গীত in Bengali and usually pronounced \"shongeet\". With সন্ধ্যা, evening, it becomes সঙ্গীত সন্ধ্যা, the title on this design.",
      "The phrase is also used for ordinary music programmes, so mention the wedding or the couple's names in the message you send with it.",
    ],
    sections: [
      {
        h: "The bashor came first",
        blocks: [
          "Bengali weddings have long had a night of songs, but it comes after the ceremony, not before. In the bashor ghor, the couple sits up with cousins and friends who sing, joke and tease them until late.",
          "A separate sangeet before the wedding is a newer idea from North India. Couples who want one often give it a Bengali flavour: Rabindrasangeet from an aunt, a band song from college days, then film music for dancing. It suits mixed families too, where one side expects a sangeet and the other has never been to one.",
        ],
      },
      {
        h: "Sample for a Bengali sangeet",
        blocks: [
          { label: "For guests from both sides", sample: "Srijita and Dipayan\nwould love your company at a sangeet\n\nPart one: Rabindrasangeet and adda, from (time)\nPart two: family dances, from (time)\nPart three: dinner, and open floor\n\n(day, date)\n(venue)\n\nNew to a sangeet? Just sit back, clap and eat well.\n\nThe Sengupta and Das families\n(link)" },
        ],
      },
      {
        h: "What the Bengali lines mean",
        blocks: [
          "Beams of light cross a dark stage, notes float up and an equaliser moves under the line-up. The script appears in three places:",
          { list: [
            "চলো নাচি! means \"come, let's dance!\"",
            "সঙ্গীত সন্ধ্যা means \"musical evening\" and has \"Sangeet Night\" with it.",
            "নাচের জন্য তৈরি থাকুন! means \"be ready to dance!\" in the polite form.",
          ] },
          "If your evening is about singing, put a line of your own in place of the dancing ones. Dress code, venue and the list of performers are separate boxes. Guests can save the date in their calendar and open directions from the same page. You can also compare other [sangeet invitations](/invitations/sangeet).",
        ],
      },
    ],
    faqs: [
      { q: "Do Bengali weddings have a sangeet?", a: "Traditionally not as a separate function. The singing happens in the bashor ghor on the wedding night, though many couples now add a sangeet a day or two before." },
      { q: "What is bashor ghor?", a: "It is the room, and the gathering, where the couple spends the wedding night awake with cousins and friends, with songs and jokes. It is informal and nobody rehearses for it." },
      { q: "What songs suit a Bengali sangeet?", a: "Anything your family enjoys singing. Many evenings start with Rabindrasangeet or old film songs while elders are present and move to dance music after dinner." },
    ],
  },

  "reception-gala-bengali": {
    description: "Bou Bhat (বৌভাত) means \"bride's rice\". What happens in the day and at the evening feast, how it differs from a reception, and a sample invite.",
    h: "Bou Bhat (বৌভাত): meaning and invitation wording",
    intro: [
      "Bou is the Bengali word for a bride or wife, and bhat is cooked rice. বৌভাত is the feast at which the groom's family welcomes the new bride.",
    ],
    sections: [
      {
        h: "Rice at noon, guests in the evening",
        blocks: [
          "The name comes from the daytime part. In many families the husband first hands his wife a plate of food and a new sari, the bhat kapor, as a promise to provide for her. She then serves rice with ghee to his relatives, who eat a meal from her hands for the first time.",
          "The evening is the public part: lights, a seated bride greeting visitors, and a full dinner. A reception can be hosted by anyone and held on any date. A Bou Bhat belongs to the groom's side and comes soon after the wedding, so the two words are close but not equal.",
        ],
      },
      {
        h: "Bou Bhat invitation from the groom's parents",
        blocks: [
          { label: "For friends, neighbours and colleagues", sample: "Bou Bhat\n\nOur son Anirban has married Poulomi.\nPlease come and bless them, and share a meal with our family.\n\n(day, date)\nFrom (time); dinner is served until (time)\n(venue)\n\nWith warm regards,\nSutapa and Kaushik Mukherjee\n\nDirections: (link)" },
          "Keep the noon ceremony off this invite unless the guest is a relative who is expected for it. For a single party given by both families together, wording from the [reception page](/invitations/reception) will fit better.",
        ],
      },
      {
        h: "Making this evening design your own",
        blocks: [
          "Strings of fairy lights and gold fans frame the page, in navy, black, wine or ivory. The Bengali on it is সাদর আমন্ত্রণ, \"a warm and respectful invitation\", and the title বৌভাত.",
          "For a more formal line, there is বৌভাতের প্রীতিভোজে আপনার উপস্থিতি প্রার্থনীয়। In English: \"your presence is requested at the Bou Bhat feast\".",
          { tip: "Change the sample programme to your own. It can be as short as \"Guests arrive\" and \"Dinner\". The closing page always reads \"Dinner, Drinks, Dancing\" in English, so look at the preview with your family first." },
        ],
      },
    ],
    faqs: [
      { q: "Is Bou Bhat the same as a wedding reception?", a: "The evening is very similar, with guests, photos and dinner. The difference is that Bou Bhat is given by the groom's family and also has a home ceremony where the bride serves rice." },
      { q: "How many days after the wedding is the Bou Bhat?", a: "Often two days after the wedding, though families differ and some hold it the very next day or later. Always print the date and the weekday." },
      { q: "How is Bou Bhat spelled in English and Bengali?", a: "In Bengali it is বৌভাত, one word. In English letters you will see Bou Bhat, Boubhat and Bou Bhaat, and any of them is fine if you keep to one." },
    ],
  },

  "sagai-rings-bengali": {
    description: "Ashirbad (আশীর্বাদ) means blessing. How this Bengali ceremony differs from a ring engagement, what to write on the invite, and a sample.",
    h: "Ashirbad (আশীর্বাদ): the Bengali engagement and its invitation",
    intro: [
      "আশীর্বাদ is the ordinary Bengali word for a blessing. As a wedding function, Ashirbad is the day elders bless the bride or groom and the match becomes settled in the eyes of both families.",
      "It is often translated as engagement, which is close but not exact: the older ceremony centres on the elders' blessings and does not need a ring exchange.",
    ],
    sections: [
      {
        h: "Dhan, durba and a gift of gold",
        blocks: [
          "Dhan is unhusked rice and durba is a soft grass. In many families elders touch a little of each to the person's head, one after another, and give a piece of jewellery, clothes or sweets. Often the groom's elders go to bless the bride, and the bride's elders bless the groom on a separate visit. Others do both on one day, or on the wedding day itself.",
          "Couples now often add rings, either in the same gathering or at a party of their own. If you do both, give a time for each.",
        ],
      },
      {
        h: "Wording for an Ashirbad with rings",
        blocks: [
          { label: "To relatives of both families", sample: "Ashirbad and Ring Ceremony\n\nTanushree\ndaughter of Mitali and Swapan Dutta\nand\nRiddhiman\nson of Kakoli and Amit Basu\n\nElders' blessings: (time)\nExchange of rings: (time)\nLunch to follow\n\n(day, date)\n(venue)\n\nWe look forward to having you beside them.\n(link)" },
          "Only blessings and no rings? Take out the second line of the programme and shorten the title. For a lighter tone, see these [engagement messages](/invitations/engagement).",
        ],
      },
      {
        h: "The Bengali lines on the rings design",
        blocks: [
          "Two rings turn and join on the first page, a good match for a day that includes a ring exchange. The words that come with them are:",
          { list: [
            "দুটি মন, একটি অঙ্গীকার, or \"two hearts, one pledge\", as the first line.",
            "আশীর্বাদ in large letters, then \"Engagement Ceremony\".",
            "আংটি বদলের অনুষ্ঠানে অবশ্যই আসবেন, or \"do come to the exchange of rings\", at the close.",
          ] },
          "For a ceremony of blessings alone, write your own closing line and change the second title to suit. Rose gold, champagne, ruby and lavender are the colour choices.",
        ],
      },
    ],
    faqs: [
      { q: "What is Ashirbad in English?", a: "It means blessing. In a Bengali wedding it is the ceremony where elders bless the bride and the groom, usually before the wedding day." },
      { q: "Are rings exchanged at an Ashirbad?", a: "Not in the older form, where elders bless with rice and grass and give a gift. Many couples today add a ring exchange, so say on the invitation if you are having one." },
      { q: "Who should be invited to the Ashirbad?", a: "Mostly close relatives, especially the elders who will give the blessings. If friends are coming for the rings, give them that time." },
    ],
  },
};
