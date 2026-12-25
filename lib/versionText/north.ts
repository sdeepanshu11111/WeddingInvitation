/* Reading text of the Hindi and Punjabi versions (/templates/<design>-hindi, /templates/<design>-punjabi): the ritual's
   word, what it means, and what to put on the invite. Same rules as lib/guides.ts: nothing invented, customs as "many
   families", no prices, no phone numbers. Native script is copied from lib/templates/languages.tsx, lib/wording.ts and
   lib/functionText.ts, NOT reviewed by a native speaker: a correction there must be repeated here. */

import type { VersionText } from "../versionText";

export const NORTH: Record<string, VersionText> = {
  "haldi-marigold-hindi": {
    description: "Haldi written in Hindi is हल्दी. See what the word means, how North Indian families hold the ceremony, and sample wording for your haldi invite.",
    h: "Haldi in Hindi (हल्दी): how to write it and what to say on the invite",
    intro: [
      "Haldi is written हल्दी in Hindi. The word simply means turmeric, and it is also the name of the wedding ceremony where relatives put turmeric paste on the bride or groom. On a card you may also see हल्दी रस्म, which means \"haldi ritual\".",
    ],
    sections: [
      {
        h: "How do North Indian families hold the haldi?",
        blocks: [
          "Many families in Uttar Pradesh, Bihar, Rajasthan and Haryana hold two, one at the bride's home and one at the groom's. The paste is often called ubtan and may have gram flour and mustard oil in it. In a lot of homes, married women of the family apply it first, sometimes with blades of green grass, while others sing.",
          "Older relatives may use another name. In Haryana and parts of Rajasthan you may hear batna for the paste and baan for the ritual. If your elders say it that way, put their word in the second title.",
        ],
      },
      {
        h: "Haldi invitation wording to copy",
        blocks: [
          { label: "From the bride's parents, in English", sample: "Haldi Ceremony\n\nSmt. Kiran and Shri Anil Tripathi\ninvite you to the haldi of their daughter\nNeha\nbefore her wedding to Saurabh\n\n(date), 9:30 am\n(venue)\n\nThe ladies will begin the songs at 10. Lunch will follow.\nPlease wear something that can take a yellow stain.\n\nDetails and directions: (link)" },
          { label: "One line in Hindi", sample: "हल्दी की रस्म में आप सादर आमंत्रित हैं।" },
          "The Hindi line says \"You are cordially invited to the haldi ceremony\". Is the henna later that day? The [Hindi mehendi design](/templates/mehendi-paisley-hindi) makes a matching second invite.",
        ],
      },
      {
        h: "Which words are in Hindi on this design?",
        blocks: [
          "Strings of marigolds sway over a turmeric yellow page. The scenes show the title, the couple in a marigold ring, the date, the venue with a dress code, and three diyas at the end. These lines start in Hindi:",
          { list: [
            "आप सादर आमंत्रित हैं: you are cordially invited",
            "हल्दी: haldi, the large title",
            "हल्दी, हँसी और ढेर सारा प्यार: haldi, laughter and lots of love",
          ] },
          "You can retype each one. The date and small labels such as \"Dress code\" are in English, so relatives who do not read Hindi can follow the invite too.",
        ],
      },
    ],
    faqs: [
      { q: "What is haldi called in English?", a: "Turmeric. There is no common English name for the ceremony, so most English invitations say \"Haldi\" or \"Haldi Ceremony\"." },
      { q: "Is it haldi or pithi?", a: "Pithi is the name many Gujarati and some Rajasthani families use for a similar ceremony. Write the one your own relatives say." },
      { q: "Can the bride's name be in Hindi on the invite?", a: "Yes. The name boxes accept Hindi as well as English letters. Check the spelling with the family before you share the link." },
    ],
  },

  "mehendi-paisley-hindi": {
    description: "Mehendi in Hindi is मेहंदी. Read what the word means, how the evening goes in North Indian homes, and copy wording for a Hindi mehendi invitation.",
    h: "Mehendi in Hindi (मेहंदी): meaning and invitation wording",
    intro: [
      "The Hindi spelling is मेहंदी. It means henna, both the paste and the pattern it leaves on the skin.",
      "At a wedding, the same word names the function where the bride's hands and feet are decorated. A fuller title is मेहंदी की रस्म, \"the mehendi ceremony\".",
    ],
    sections: [
      {
        h: "What happens at a mehendi in the north?",
        blocks: [
          "The bride sits for hours, so the function is built around keeping her company. In Rajasthan and nearby areas, women often sing banna-banni songs, folk songs about the groom and the bride. Many artists hide the groom's name or initials in the pattern, and he is asked to find it later.",
          "In many homes the groom has a small mehendi too, sometimes only a dot or a simple design on the palm. Some families join this function with the [sangeet](/invitations/sangeet), others give it an afternoon of its own.",
        ],
      },
      {
        h: "A sample for the mehendi card",
        blocks: [
          { label: "English sample, afternoon at home", sample: "Mehendi ki Rasm\n\nPlease join the Rathore family\nas we put mehendi on Pooja's hands\nahead of her wedding to Vivek\n\n(date), 3 pm to 7 pm\n(venue)\n\nBanna-banni songs from 4 pm, chai and kachori all afternoon.\nTwo artists will be there for guests.\n\nFind the way here: (link)" },
          { tip: "Remove the line about artists if only the bride's hands will be done. Guests plan their afternoon around it." },
        ],
      },
      {
        h: "The Hindi lines in the paisley design",
        blocks: [
          "Four henna paisleys draw themselves around the title. Your photo, or your initials if you leave it out, then appears inside a henna ring, followed by the date with the venue, and a closing page. It opens in green, and there are rust, mint and fuchsia versions.",
          { list: [
            "Opening line: आप सादर आमंत्रित हैं, \"you are respectfully invited\"",
            "Title: मेहंदी",
            "Closing line: मेहंदी, गीत और ढेर सारी खुशियाँ, \"mehendi, songs and lots of happiness\"",
          ] },
          "The note at the end starts as \"Mehendi artists for every guest\", so change it to match your own plan. For the other functions, see all [North India designs](/wedding-invitations/north-india).",
        ],
      },
    ],
    faqs: [
      { q: "Why is mehendi spelled in more than one way in Hindi?", a: "More than one spelling is in use in Hindi, and people in different areas also say the word differently. This design uses मेहंदी, and you can type your family's spelling over it." },
      { q: "Does the mehendi come before or after the haldi?", a: "Both orders are common, and some families do them on the same day. Your invitation only needs the right date and hours for the part guests are joining." },
      { q: "Can the groom's family use this invitation?", a: "Yes. Put his name first in your message, change the title if you like, and give the address of his home or the hall." },
    ],
  },

  "sangeet-night-hindi": {
    description: "Sangeet Sandhya (संगीत संध्या) means an evening of music. Copy a sangeet invitation sample and see the Hindi lines on this party-night design.",
    h: "Sangeet Sandhya (संगीत संध्या): meaning and invitation text",
    intro: [
      "संगीत is sangeet, the Hindi word for music. संगीत संध्या, or Sangeet Sandhya, means \"an evening of music\", and it is the formal title many Hindi wedding cards use for the sangeet night.",
    ],
    sections: [
      {
        h: "From ladies' songs to a stage show",
        blocks: [
          "For a long time this was a gathering of the women of the house. Someone played the dholak, someone else kept the beat with a spoon, and the aunts sang teasing songs about the other side. Some families did this over several evenings, not one.",
          "Many North Indian families now book a hall, invite both sides and rehearse dances. Others keep both: a small ladies' sangeet at home, then a big night. If you are holding two, give them different names on the invites, so each guest knows which evening to come to.",
        ],
      },
      {
        h: "What to write for a Sangeet Sandhya",
        blocks: [
          { label: "Sample from both families", sample: "Sangeet Sandhya\n\nThe Chauhan and Mathur families\ninvite you to sing, clap and dance with\nDivya and Mohit\n\n(date)\n(venue)\n\n6:30 pm: chaat and welcome drinks\n7:30 pm: Dadi's dholak songs\n8 pm: family performances\n9:30 pm: dinner, then DJ\n\nTell us you are coming: (link)" },
          "Listing the dholak songs separately is a kind touch. Elders often come for that hour and leave before the DJ.",
        ],
      },
      {
        h: "What guests see on this design",
        blocks: [
          "Spotlights sweep across a dark stage and the title glows like a neon sign. A line-up page has room for five items, with a moving equaliser under it. Confetti falls on the last page.",
          { list: [
            "चलो नाचें! is the first thing on screen: \"Let's dance!\"",
            "संगीत संध्या is the title, with \"Sangeet Night\" as the second title",
            "नाचने के लिए तैयार रहिए! ends the invite: \"Be ready to dance!\"",
          ] },
          "All three can be reworded. Change the sample line-up and dress code to your own, in Hindi or English. A Punjabi family may prefer the [Jaago version](/templates/sangeet-night-punjabi), and our guide explains [how to collect RSVPs](/guides/how-to-collect-rsvps) for dinner.",
        ],
      },
    ],
    faqs: [
      { q: "What is the difference between sangeet and Sangeet Sandhya?", a: "They are the same function. Sangeet is the everyday word, and Sangeet Sandhya is a more formal way to write it on an invitation." },
      { q: "What does ladies sangeet mean?", a: "It is the older form of the function, where women of the family and neighbourhood sing wedding songs together. Many families still hold it at home, sometimes along with a larger party." },
      { q: "Will the invitation play our song?", a: "You can add music in the studio. On a guest's phone the sound may start only after a tap on the screen, because browsers work that way." },
    ],
  },

  "reception-gala-hindi": {
    description: "Pritibhoj (प्रीतिभोज) means a feast given with affection. See how it differs from a reception, with wording for a Pritibhoj invitation card in Hindi.",
    h: "Pritibhoj (प्रीतिभोज): meaning in English and invitation card wording",
    intro: [
      "Pritibhoj is written प्रीतिभोज in Hindi. Priti means affection and bhoj means feast, so it is a meal that a family gives with love.",
      "On a wedding card it usually marks the dinner for relatives and friends. English cards would say \"reception\" or \"wedding dinner\".",
    ],
    sections: [
      {
        h: "Is a Pritibhoj the same as a reception?",
        blocks: [
          "Nearly, but the stress is different. A reception suggests a stage, photos and meeting the couple. Pritibhoj puts the meal first, and the word is also used for dinners at other happy events, such as a housewarming.",
          "In many North Indian families, the groom's side gives this dinner after the bride has come home. But a bride's family may also print Pritibhoj beside the dinner on the wedding night. So the card should make two things plain: who is hosting, and which day it is.",
        ],
      },
      {
        h: "Pritibhoj card: a sample in English and a line in Hindi",
        blocks: [
          { label: "From the groom's family", sample: "Pritibhoj\n\nTo celebrate the marriage of our son\nAnkit with Shikha\n\nSmt. Usha and Shri Ramesh Srivastava\nrequest you to join us, with your family, for dinner\n\n(date)\nDinner from 7:30 pm\n(venue)\n\nAwaiting you: the whole Srivastava family\n(link)" },
          { label: "Hindi line to add", sample: "विवाह उपरांत प्रीतिभोज में आपकी उपस्थिति प्रार्थनीय है।" },
          "In English: \"Your presence is requested at the Pritibhoj after the wedding.\" More messages, including ones for colleagues, are on the [reception page](/invitations/reception).",
        ],
      },
      {
        h: "What this evening design includes",
        blocks: [
          "Fairy lights hang over a navy page with gold fans in the lower corners. The couple's photo sits in a double gold frame, and the programme gets a page of its own.",
          { list: [
            "आप सादर आमंत्रित हैं: \"you are cordially invited\", above the title",
            "प्रीतिभोज: the title, which you can change to Reception or Ashirwad Samaroh",
          ] },
          "The names, venue, programme and dress code are yours to fill in, in either script. Change the sample programme to your own evening, for example the welcome, the blessings and the dinner hour. The last page always signs off in English with \"Dinner, Drinks, Dancing\", above both names.",
        ],
      },
    ],
    faqs: [
      { q: "How do you say reception in Hindi?", a: "Many people simply say reception, written रिसेप्शन. On a formal Hindi card, प्रीतिभोज is a common choice for the wedding dinner." },
      { q: "Who hosts the Pritibhoj?", a: "Often the groom's family, after the wedding. It can also be the bride's family or both together, so the invitation should name the hosts." },
      { q: "Is it spelled Pritibhoj, Preetibhoj or Priti Bhoj?", a: "All of these are English spellings of one Hindi word. In Hindi it is normally written as a single word, प्रीतिभोज." },
    ],
  },

  "sagai-rings-hindi": {
    description: "Sagai (सगाई) is the Hindi word for engagement. Learn how it differs from a roka or tilak, and copy a sagai invitation sample with both families named.",
    h: "Sagai (सगाई) in English: meaning and what to write on the card",
    intro: [
      "सगाई is read \"sagai\" and means engagement. It is the function where two families confirm the match in front of guests, and today the couple usually exchange rings. A formal card may say सगाई समारोह, \"engagement ceremony\".",
    ],
    sections: [
      {
        h: "Sagai, roka or tilak?",
        blocks: [
          "Families in the north use these words in different ways, so ask before you choose the title.",
          { list: [
            "Roka: a first, small yes between the two families. Many hold it at home.",
            "Sagai: the engagement itself, often with rings, gifts, sweets and a meal.",
            "Tilak: in Bihar and eastern Uttar Pradesh, often a separate function for the groom, with the bride's relatives as visitors. It is not a ring ceremony.",
          ] },
          "The sagai may be held months ahead, or a day or two before the wedding when relatives have already travelled.",
        ],
      },
      {
        h: "Sample sagai invitation",
        blocks: [
          { label: "Both families inviting", sample: "Sagai\n\nWith the blessings of our elders\n\nSmt. Asha and Shri Dinesh Pandey\nand\nSmt. Meena and Shri Suresh Dixit\n\ninvite you to the engagement of\nGarima and Deepak\n\n(date), 11:30 am\nRings at 12:15 pm, followed by lunch\n(venue)\n\nMap and details: (link)" },
          "Name both sets of parents, whichever side is hosting. Our guide on [what to write on an invitation](/guides/what-to-write-on-a-wedding-invitation) covers the order of names.",
        ],
      },
      {
        h: "How the Hindi appears on the rings design",
        blocks: [
          "Two rings spin in and lock together on a rose gold page. After that come your photo, the date and venue, and the rings once more. Champagne, ruby and lavender are the other colours.",
          { list: [
            "दो दिल, एक वादा: \"two hearts, one promise\"",
            "सगाई: \"engagement\"",
            "अंगूठी की रस्म में ज़रूर पधारें: \"do come to the ring ceremony\"",
          ] },
          "If yours is a roka without rings, change that last line. You can compare other [engagement designs](/invitations/engagement) before you decide.",
        ],
      },
    ],
    faqs: [
      { q: "Is sagai the same as a ring ceremony?", a: "In most families today, yes. Some older customs have gifts and a tilak but no rings, so a family may use the word sagai without a ring exchange." },
      { q: "Whose name comes first on a sagai card?", a: "There is no single rule. The family sending the invite often puts its own child first, and a shared invite can use the order both sides agree on." },
      { q: "Can we send a sagai invite without a wedding date?", a: "Yes. This invite carries only the engagement's date. Some relatives will still ask, so agree on an answer with the other family first." },
    ],
  },

  "haldi-marigold-punjabi": {
    description: "Maiyan (ਮਾਈਆਂ) is the Punjabi ritual with vatna, the turmeric paste. See what it means, how it differs from haldi, and what to write on the invite.",
    h: "Maiyan (ਮਾਈਆਂ) meaning: the Punjabi haldi and its invitation",
    intro: [
      "Maiyan is written ਮਾਈਆਂ in Gurmukhi and said roughly \"maa-ee-aan\". It is the set of home rituals in the days before a Punjabi wedding. The best known part is the vatna, when family members rub a paste of turmeric, flour and mustard oil on the bride or groom.",
    ],
    sections: [
      {
        h: "Is Maiyan just another word for haldi?",
        blocks: [
          "Not quite. Vatna is the part that matches a haldi. Maiyan is wider, and depending on the family it can also take in songs, a thread called gaana tied on the wrist, and other small rites.",
          "Often the bride or groom sits on a low wooden seat while relatives hold a phulkari, an embroidered cloth, over their head. Diyas may be lit in front. Sikh and Hindu Punjabi families both keep the custom, each home in its own way, and some repeat the vatna over more than one day.",
        ],
      },
      {
        h: "What should a Maiyan invite say?",
        blocks: [
          { label: "Sample for relatives and neighbours", sample: "Maiyan · Vatna\n\nSardarni Paramjit Kaur and Sardar Kulwant Singh Dhillon\ninvite you home for the Maiyan of their daughter\nGurleen Kaur\n\n(date), 5 pm\n(venue)\n\nVatna first, then tea, pakore and singing.\nBring your loudest voice and an old suit.\n\nAll the details: (link)" },
          { label: "In Gurmukhi", sample: "ਮਾਈਆਂ ਦੀ ਰਸਮ ਤੇ ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ।" },
          "That line means \"A warm invitation to you for the Maiyan ritual.\" If the vatna is on two days, say which one guests should come to.",
        ],
      },
      {
        h: "Gurmukhi lines on the marigold design",
        blocks: [
          "The page is bright yellow, with garlands that move gently at the top. You can switch it to orange, leaf green or a pale cream.",
          { list: [
            "ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ, \"a warm invitation to you\"",
            "ਮਾਈਆਂ, \"Maiyan\", with \"Maiyan · Vatna\" in English letters below",
            "ਵਟਣਾ, ਹਾਸੇ ਤੇ ਢੇਰ ਸਾਰਾ ਪਿਆਰ, \"vatna, laughter and lots of love\"",
          ] },
          "Every line has its own box, so you can write Haldi in place of Maiyan. Dancing the night before the wedding? Send the [Jaago invite](/templates/sangeet-night-punjabi) separately. The [Punjab page](/wedding-invitations/punjab) has wording for the wedding day.",
        ],
      },
    ],
    faqs: [
      { q: "What is vatna made of?", a: "Recipes differ from home to home. A common one is turmeric and flour mixed with mustard oil into a soft dough." },
      { q: "When is the Maiyan held?", a: "Usually in the last few days before the wedding, at the parental home. The bride's and groom's families normally hold their own." },
      { q: "Should we write Maiyan or Mayian in English?", a: "Both spellings are common for ਮਾਈਆਂ. Pick one and use it in the invite and in your WhatsApp message." },
    ],
  },

  "mehendi-paisley-punjabi": {
    description: "Mehndi in Punjabi is ਮਹਿੰਦੀ. Copy wording for a Punjabi mehndi night with boliyan, and see which Gurmukhi lines are on this henna design.",
    h: "Mehndi in Punjabi (ਮਹਿੰਦੀ): writing it on your invitation",
    intro: [
      "In Gurmukhi, mehndi is ਮਹਿੰਦੀ. It is the Punjabi word for henna and for the evening when it is put on the bride's hands. Punjabi families mostly spell it \"mehndi\" in English, without the second e.",
    ],
    sections: [
      {
        h: "What is a Punjabi mehndi night like?",
        blocks: [
          "Lively, in many homes. While the bride sits still, her cousins and aunts sing boliyan, short rhyming verses that one person calls out and the rest answer with claps and giddha. The groom's family is a favourite subject for the teasing.",
          "In some families the mother-in-law sends decorated henna for the bride, along with gifts. The evening may stand alone, or be one part of the Maiyan or the ladies' sangeet, so say on the invite what guests are coming for.",
        ],
      },
      {
        h: "Mehndi night wording you can use",
        blocks: [
          { label: "A sample in the cousins' voice", sample: "Navneet di Mehndi!\n\nThe bride will sit still for once.\nThe rest of us will not.\n\nCome and sing boliyan with the Grewal family\n(date), 6 pm onwards\n(venue)\n\nHenna till 9 pm, dinner at 8:30.\nNavneet marries Jaskaran on (wedding date).\n\nSee the invite: (link)" },
          "For a card that goes to elders, drop the joke and begin with the parents' names. If you are giving giddha its own slot, write the time, so the dholki player and the singers arrive together.",
        ],
      },
      {
        h: "What is written in Gurmukhi here?",
        blocks: [
          { list: [
            "First line, ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ: \"you have our warm invitation\"",
            "Main title, ਮਹਿੰਦੀ, over the words \"Mehndi Night\"",
            "Last line, ਮਹਿੰਦੀ, ਬੋਲੀਆਂ ਤੇ ਖੁਸ਼ੀਆਂ: \"mehndi, boliyan and happiness\"",
          ] },
          "Around them, paisleys appear stroke by stroke as if an artist were drawing. The photo sits in a round henna frame, with both names beside or below it. You can rewrite any of these lines or switch one to English.",
          "Fuchsia is worth trying if green feels too quiet. For a design about the songs and dancing, look at our [sangeet invitations](/invitations/sangeet), and keep the [Maiyan invite](/templates/haldi-marigold-punjabi) for the vatna.",
        ],
      },
    ],
    faqs: [
      { q: "What are boliyan?", a: "Boliyan are short Punjabi folk verses, often funny, sung by turns in a group. At weddings they usually go with giddha, the women's clapping dance." },
      { q: "Is the mehndi the same night as the Jaago?", a: "In some families, yes, and in others they are on different days. If you combine them, put both names and both times on the invitation." },
      { q: "Do Sikh families hold a mehndi?", a: "Many do, as a Punjabi family custom and not as part of the Anand Karaj. Some keep it very simple or leave it out." },
    ],
  },

  "sangeet-night-punjabi": {
    description: "Jaago (ਜਾਗੋ) means \"wake up\": the lamp-lit Punjabi procession before a wedding. See how it differs from a sangeet and copy a Jaago invite.",
    h: "Jaago (ਜਾਗੋ): meaning, and how to invite people to the night",
    intro: [
      "Jaago is ਜਾਗੋ in Gurmukhi, and it means \"wake up\" or \"stay awake\". It is the Punjabi wedding night when relatives sing and dance through the lanes with a decorated pot of lamps, waking the neighbourhood with the good news.",
    ],
    sections: [
      {
        h: "Jaago and sangeet are not the same thing",
        blocks: [
          "A sangeet usually stays in one place, with songs, dances or performances. A Jaago moves. It is traditionally led by the mother's side of the family, the nanke, and often an aunt carries the lit pot on her head while the others dance around her.",
          "It is commonly on the eve of the wedding, after the Maiyan rites, and it can happen at the bride's home, the groom's home or both. Many families today hold it inside a hall with a DJ, and light the pot for the entry.",
        ],
      },
      {
        h: "A Jaago invitation to copy",
        blocks: [
          { label: "English sample with the plan", sample: "Jaago Aayi Aa!\n\nThe Brar family and Kirandeep's nanke\ninvite you to her Jaago\n\n(date)\n(venue)\n\n7 pm: dinner\n8:30 pm: the pot is lit, and we set off through the lane\n10 pm: back home for giddha and dhol\n\nFlat shoes, please.\nKirandeep weds Gagandeep on (wedding date)\n\nRoute and timings: (link)" },
          "Give the hour the procession sets off. People who come late to a sangeet miss a song, but at a Jaago they find an empty house. A line in Gurmukhi for your message: ਜਾਗੋ ਦੀ ਰਾਤ ਨੱਚਣ ਲਈ ਤਿਆਰ ਰਹਿਣਾ! (\"Be ready to dance on the Jaago night!\")",
        ],
      },
      {
        h: "What the design says in Punjabi",
        blocks: [
          "It has the energy of a party night: moving beams of light, glowing letters, music notes and confetti.",
          { list: [
            "ਬੱਲੇ ਬੱਲੇ! bursts in first. It is a cheer, close to \"hurray\".",
            "ਜਾਗੋ is the title, next to \"Jaago Night\".",
            "ਨੱਚਣ ਲਈ ਤਿਆਰ ਰਹਿਣਾ! closes it: \"be ready to dance\".",
          ] },
          "The sample line-up lists a Jaago procession, boliyan and giddha, live dhol, and dinner and drinks. Change it to your own plan for the night. For a plain sangeet, type that as the title or use the [Hindi sangeet design](/templates/sangeet-night-hindi).",
        ],
      },
    ],
    faqs: [
      { q: "What is the pot in a Jaago called?", a: "Many people call it a gaggar, and some call the decorated pot itself the jaago. It is dressed with lamps, sometimes small electric ones." },
      { q: "Is it spelled Jaago or Jago?", a: "Both are used in English, and you will also see Jaggo. The Gurmukhi spelling on this design is ਜਾਗੋ." },
      { q: "Do guests need to bring anything to a Jaago?", a: "Usually not. If your procession goes outdoors, tell guests how far they will walk and what time you expect to be back." },
    ],
  },

  "reception-gala-punjabi": {
    description: "A reception invitation in Punjabi (ਰਿਸੈਪਸ਼ਨ): how to word the party after an Anand Karaj, with a sample and the Gurmukhi lines explained.",
    h: "Reception invitation in Punjabi (ਰਿਸੈਪਸ਼ਨ): what to write",
    intro: [
      "ਰਿਸੈਪਸ਼ਨ is the English word \"reception\" written in Gurmukhi, and that is how most Punjabi families say it. There is no separate ritual behind the name. It is the party, usually in a hall, where the families celebrate the couple after the wedding.",
    ],
    sections: [
      {
        h: "How does it follow the wedding in Punjabi families?",
        blocks: [
          "After a morning Anand Karaj, guests often eat langar at the gurdwara, and the party is somewhere else. Some families go straight to a hall for lunch. Others hold a dinner that evening, the next day, or later in another city.",
          "The mood changes too. The ceremony is prayerful, and the party is the time for speeches, photos and dancing. The couple often enter to dhol, and in many families bhangra fills the floor for the rest of the evening.",
        ],
      },
      {
        h: "Reception wording after an Anand Karaj",
        blocks: [
          { label: "Sample from the groom's parents", sample: "Reception\n\nSardarni Harjit Kaur and Sardar Avtar Singh Sidhu\nask for the pleasure of your company\nat a dinner for the newly married couple\n\nArshdeep Singh and Jasleen Kaur\n\n(date), 7 pm\n(venue)\n\nCouple's entry: 8 pm\nDinner: 8:30 pm\nBhangra: till we are tired\n\nHall location: (link)" },
          { tip: "If guests are coming to both places on one day, write the gap between them. Three free hours in a strange city are easier when people know about them." },
          "The guide on [when to send invitations](/guides/when-to-send-wedding-invitations) helps if relatives are flying in.",
        ],
      },
      {
        h: "Punjabi and English on the gala design",
        blocks: [
          "Gold fans open in the lower corners under strings of small lights. Black, wine red and ivory are there if navy is not your colour. The Punjabi is short:",
          { list: [
            "ਆਪ ਜੀ ਨੂੰ ਨਿੱਘਾ ਸੱਦਾ: \"warmly inviting you\"",
            "ਰਿਸੈਪਸ਼ਨ: \"reception\"",
          ] },
          "Both can be edited. The rest starts in English, and you can change the sample programme to your own. The final page always carries the words \"Dinner, Drinks, Dancing\", with your dress code and names under them. For the gurdwara ceremony, choose from the [Punjabi wedding designs](/wedding-invitations/punjab).",
        ],
      },
    ],
    faqs: [
      { q: "Can the reception and the Anand Karaj be on the same invite?", a: "Yes, for people who are invited to both: make the invitation with a Punjabi wedding design and add the reception to the wedding page under it, with its own time and hall. Keep this design for guests who come only to the reception." },
      { q: "Do guests have to cover their heads at the reception?", a: "Not usually, when it is in a hall. The head covering is for the gurdwara, so mention it only on the invitation to the ceremony." },
      { q: "Can we add ੴ to the reception invitation?", a: "Some families prefer to keep it for the wedding card, away from a party page. Ask your elders before you type it into the opening line." },
    ],
  },

  "sagai-rings-punjabi": {
    description: "Mangni (ਮੰਗਣੀ) is the Punjabi word for engagement. See how it relates to roka, kurmai and chunni, with a sample Mangni invitation to copy.",
    h: "Mangni (ਮੰਗਣੀ): Punjabi engagement meaning and invite wording",
    intro: [
      "Mangni, ਮੰਗਣੀ in Gurmukhi, is an engagement: the day two families make the match public.",
      "You may also hear kurmai, a word many Sikh families use for the formal engagement, and shagun, the gifts that are given with it.",
    ],
    sections: [
      {
        h: "Which word fits your function?",
        blocks: [
          { list: [
            "Roka is the early promise, normally with close family only.",
            "Chunni is when women of the groom's family cover the bride's head with a chunni and welcome her.",
            "Kurmai may be held in the gurdwara or at the groom's home. It often includes prayers such as ardas, and the bride's side may give the groom a kara, a steel bangle.",
            "Mangni is the general word, and today it usually means rings, food and photos.",
          ] },
          "Plenty of families do two of these on one day. If so, name both on the invitation, because the first part may be meant for relatives only.",
        ],
      },
      {
        h: "Mangni invitation sample",
        blocks: [
          { label: "Prayer first, then the party", sample: "Mangni\n\nWith Waheguru's grace, our children\nMehak Kaur and Karanveer Singh\nare getting engaged\n\nThe Bajwa and Randhawa families\nwould love to have you with us\n\n(date)\nArdas: 10:30 am\nRing ceremony: 12 noon\nLunch: 1 pm\n(venue)\n\nOpen the invitation: (link)" },
          "Is the ardas in a gurdwara and the lunch in a hall? Put the hall on the invite and add the gurdwara's address to your message.",
        ],
      },
      {
        h: "Reading the Gurmukhi on this invite",
        blocks: [
          "The first page opens with the two rings coming together. The Punjabi lines follow in this order:",
          { list: [
            "ਦੋ ਦਿਲ, ਇੱਕ ਵਾਅਦਾ, which says \"two hearts, one promise\"",
            "ਮੰਗਣੀ, with \"Engagement Ceremony\" under it",
            "ਮੁੰਦਰੀ ਦੀ ਰਸਮ ਵਿੱਚ ਜ਼ਰੂਰ ਪਹੁੰਚਣਾ, on the last page: \"do come to the ring ceremony\"",
          ] },
          "Type over ਮੰਗਣੀ if you want Kurmai or Roka. If one side of the family reads Hindi, the [Hindi sagai version](/templates/sagai-rings-hindi) has the same scenes. The guide to [each wedding function](/guides/haldi-mehendi-sangeet-invitations) shows what comes next.",
        ],
      },
    ],
    faqs: [
      { q: "Is kurmai the same as mangni?", a: "Both mean engagement. Kurmai usually points to the more formal Sikh ceremony, often with prayers, while mangni can be any engagement function." },
      { q: "What is the difference between mangni and sagai?", a: "Mainly the word. Sagai is the usual Hindi term, and Punjabi families use both." },
      { q: "Can guests reply to a Mangni invitation?", a: "Yes, if you set up RSVP on WhatsApp in the studio. Guests then send their answer straight to the family." },
    ],
  },
};
