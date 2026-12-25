import type { VersionText } from "../versionText";

/* The reading text of the Kannada and Malayalam versions (/templates/<design>-kannada, /templates/<design>-malayalam).
   Same rules as lib/guides.ts: our own words, customs as "many families", nothing invented, no prices, no phone numbers.
   Native script is copied from lib/templates/languages.tsx, so a correction there must be repeated here.
   NOT yet reviewed by a native speaker. Links work in `sections` only. */

export const KANNADA_MALAYALAM: Record<string, VersionText> = {
  /* ---------------------------------------------------------------- Kannada */

  "haldi-marigold-kannada": {
    description:
      "Arishina Shastra (ಅರಿಶಿನ ಶಾಸ್ತ್ರ) in English: what the Kannada haldi is, how families hold it, and an invitation text to copy with your own details.",
    h: "Arishina Shastra (ಅರಿಶಿನ ಶಾಸ್ತ್ರ): meaning in English and invitation wording",
    intro: [
      "Arishina Shastra is written ಅರಿಶಿನ ಶಾಸ್ತ್ರ in Kannada. Arishina is turmeric and shastra here means a customary rite, so in English you can say \"turmeric ceremony\". It is the Kannada counterpart of a haldi.",
    ],
    sections: [
      {
        h: "How do Kannada families hold it?",
        blocks: [
          "Many families hold it twice: once at the bride's home and once at the groom's, each with its own relatives. Elders and married women often go first, putting turmeric paste on the face, arms and feet. The mangala snana, a ritual bath, commonly follows.",
          "Some homes also keep the arishina kuttuva shastra, when women pound whole turmeric in a stone mortar with a long wooden pestle called an onake. If yours does, give it its own time, because close relatives may want to take part.",
        ],
      },
      {
        h: "An Arishina Shastra invitation to copy",
        blocks: [
          "Name one side clearly. A guest who knows both families must be able to tell whose house to go to.",
          { label: "From the bride's parents", sample: "With love, we invite you to the Arishina Shastra of our daughter Kavya.\n\n(date), 9:30 am\nAt home: (venue)\n\nPlease come and bless her with arishina, and stay for lunch.\n\nSudha and Manjunath Gowda\nDirections: (link)" },
          "If you are planning a yellow theme, the [haldi invitation page](/invitations/haldi) has dress-code lines.",
        ],
      },
      {
        h: "Which words on this design are in Kannada?",
        blocks: [
          { list: [
            "ಆತ್ಮೀಯ ಆಹ್ವಾನ: \"a warm invitation\", the opening line.",
            "ಅರಿಶಿನ ಶಾಸ್ತ್ರ: the large title, with \"Haldi Ceremony\" in English below it.",
            "ಅರಿಶಿನ, ನಗು ಮತ್ತು ತುಂಬಾ ಪ್ರೀತಿ: \"turmeric, laughter and lots of love\", the closing line.",
          ] },
          "You can retype all of these. Marigold strings sway at the top, your photo sits in a marigold ring, and three diyas light up at the end. The date and small labels such as \"Celebrating\" are in English. There are four colour sets: Turmeric, Marigold, Mango Leaf and Pastel Sun.",
          "Inviting people to the henna as well? See the [Madarangi version](/templates/mehendi-paisley-kannada).",
        ],
      },
    ],
    faqs: [
      { q: "What is Arishina Shastra called in English?", a: "\"Turmeric ceremony\" is the plain translation. Most guests from outside Karnataka will also understand \"haldi\", so you can write both." },
      { q: "Is Arishina Shastra the same as haldi?", a: "The central act is the same: relatives apply turmeric paste to the bride or groom. The songs, the order and the rites around it follow the family's own Kannada custom." },
      { q: "Is it spelt Arishina or Arshina?", a: "Both are seen in English letters, because people write it the way they say it. In Kannada script this design uses ಅರಿಶಿನ." },
    ],
  },

  "mehendi-paisley-kannada": {
    description:
      "Madarangi (ಮದರಂಗಿ) is the Kannada word for mehendi. See what the function means in Karnataka and copy a clear Madarangi invitation in English.",
    h: "Madarangi (ಮದರಂಗಿ): the Kannada word for mehendi, and what to write",
    intro: [
      "Mehendi in Kannada is ಮದರಂಗಿ, said \"ma-da-ran-gi\". The word means henna, and families also use it as the name of the function where the bride's hands are decorated.",
      "On an English invite, \"Madarangi (Mehendi)\" is clear to everyone.",
    ],
    sections: [
      {
        h: "From a few dots to a full evening",
        blocks: [
          "In many Kannada homes this used to be a small matter: a dot of henna on the bride's palms and colour on her fingertips, done by the women of the house. It still is in some. Among Bunt families on the coast, some hold a Madarangi in each home, often on the day before the wedding.",
          "The long evening with artists, music and dinner is a newer form, shaped by North Indian weddings and films. Your invitation only has to say which one guests are coming to.",
        ],
      },
      {
        h: "What should a Madarangi invitation say?",
        blocks: [
          { list: [
            "Small and at home: \"ladies of the family\", or whoever you mean, and a start time.",
            "Large and in a hall: whether guests get henna too, and when dinner begins.",
          ] },
          { label: "Madarangi at the bride's home", sample: "Dear all,\n\nOur Shravya's Madarangi is on (date), from 4 pm to 8 pm, at (venue).\n\nTwo artists will be there for our guests. Come early for a longer design, and please have dinner with us.\n\nWith love,\nRekha and Dinesh Shetty\n(link)" },
          "For other tones, look at the [mehendi messages](/invitations/mehendi).",
        ],
      },
      {
        h: "What the page shows, line by line",
        blocks: [
          { list: [
            "First, ಆತ್ಮೀಯ ಆಹ್ವಾನ, an affectionate way to say \"you are invited\".",
            "Then the title ಮದರಂಗಿ, and \"Mehendi Ceremony\" as a second title.",
            "Last, ಕೈ ತುಂಬ ಮದರಂಗಿ, ಮನ ತುಂಬ ಸಂಭ್ರಮ: \"hands full of henna, hearts full of celebration\".",
          ] },
          "Change any line to your family's own words. Paisleys draw themselves like fresh henna and a henna ring frames the couple's photo. The note about henna artists for guests is a sample line, so change it to your own plan or clear it. It comes in Henna Green, Henna Rust, Mint & Henna or Fuchsia.",
        ],
      },
    ],
    faqs: [
      { q: "How do you write mehendi in Kannada?", a: "Write ಮದರಂಗಿ, which is Madarangi in English letters. Many people in Karnataka also say mehendi when they speak." },
      { q: "Is Madarangi a traditional Kannada wedding function?", a: "Henna for the bride is an old custom in many families, but it was often brief and private. A big party for all guests is more recent, and some families skip it." },
      { q: "Can Madarangi and Arishina be on one invitation?", a: "Yes, if the same people are invited to both. Give each name its own time, since turmeric is often in the morning and henna later in the day." },
    ],
  },

  "sangeet-night-kannada": {
    description:
      "Planning a sangeet at a Kannada wedding? See how ಸಂಗೀತ್ is written, how it differs from sobane songs, and copy a sangeet invitation for your guests.",
    h: "Sangeet in Kannada (ಸಂಗೀತ್): what it means and how to invite guests",
    intro: [
      "The function is written ಸಂಗೀತ್ on this design. It is the North Indian name for an evening of songs and dance before the wedding, spelt in Kannada letters. The everyday Kannada word for music, sangeetha, is close to it, so older relatives may expect a concert unless you explain.",
    ],
    sections: [
      {
        h: "Is a sangeet part of a Kannada wedding?",
        blocks: [
          "Not by tradition in most Kannada families. It has come in from the north, through films, friends and marriages between communities.",
          "Karnataka has wedding music of its own. Sobane songs are sung by women at weddings and other family occasions, usually as part of a rite and not on a stage. Some couples bring the two together: an aunt opens with a sobane song, then the cousins dance.",
          "Another choice is to skip a separate night and have a singer at the [Aratakshate](/templates/reception-gala-kannada).",
        ],
      },
      {
        h: "Sangeet invitation text for Kannada and other guests",
        blocks: [
          "One line about the songs tells people more than the word sangeet alone.",
          { label: "For two families meeting", sample: "Hello! Before the muhurtha, we sing.\n\nJoin the Hegde and Kulkarni families for a sangeet for Ananth and Sneha.\n\n(date) at (venue)\nDoors open 6:30 pm, songs from 7 pm, dinner at 9 pm\n\nExpect Kannada classics, a few sobane songs from our aunts and a dance floor for everybody.\n\n(link)" },
          "Asking relatives to perform needs a separate, earlier message; our [guide to haldi, mehendi and sangeet invites](/guides/haldi-mehendi-sangeet-invitations) explains why.",
        ],
      },
      {
        h: "What is in the design, and what is in Kannada?",
        blocks: [
          "It looks like a stage at night: moving spotlights, glowing letters, an equaliser under the line-up and confetti at the close.",
          { list: [
            "Title: ಸಂಗೀತ್, shown with \"Sangeet Night\".",
            "Closing words: ಹಾಡಿ ಕುಣಿದು ಸಂಭ್ರಮಿಸೋಣ!, or \"let us sing, dance and celebrate!\"",
          ] },
          "The first words, \"Let's Dance!\", and the sample line-up are in English. Type over them in Kannada if you like, with up to five items in the line-up. Pick Neon Night, Bollywood Gold, Disco Pink or Sunset Party for the colours.",
        ],
      },
    ],
    faqs: [
      { q: "What do you call sangeet in Kannada?", a: "Most people simply say sangeet, written ಸಂಗೀತ್ here. There is no single older Kannada name for this kind of party." },
      { q: "What are sobane songs?", a: "They are Kannada folk songs sung by women at weddings and other family ceremonies. They usually go with a ritual, while a sangeet is a social evening of its own." },
      { q: "When would a sangeet fit into a two-day Kannada wedding?", a: "If the reception is on the eve, that evening is already full. Couples who want both often hold the sangeet one night earlier, or add a short set of songs to the reception." },
    ],
  },

  "reception-gala-kannada": {
    description:
      "Aratakshate in English means the wedding reception. See how ಆರತಕ್ಷತೆ is written, where the word comes from, and copy an Aratakshate invitation.",
    h: "Aratakshate (ಆರತಕ್ಷತೆ): meaning in English and what to write",
    intro: [
      "Aratakshate, written ಆರತಕ್ಷತೆ, is the Kannada word for a wedding reception: the gathering where guests meet the couple and give them their good wishes.",
      "The word is often explained as arati, the waving of a lamp, joined with akshate, the rice used in blessings. So the Kannada name speaks of blessing, where the English one speaks of receiving guests.",
    ],
    sections: [
      {
        h: "What happens at an Aratakshate?",
        blocks: [
          "The couple stand on a decorated stage, families come up in turn to wish them and take a photo, and dinner is served alongside. There is usually no long rite, so guests can come and leave within the hours given.",
          "Around Bengaluru and Mysuru many families hold it the night before the muhurtha. A guest from another state may be surprised to be at a \"reception\" before the marriage, so the invitation should state both dates.",
          "The beegara oota is something else: a separate feast that many families give for the in-laws and relatives after the wedding.",
        ],
      },
      {
        h: "Aratakshate invitation wording in English",
        blocks: [
          { label: "Reception on the eve", sample: "Smt. Shobha and Sri Prakash Bhat\nask for the pleasure of your company at the\n\nAratakshate (Reception)\nof their son Karthik\nwith Divya\n\n(date), 6:30 pm to 9:30 pm\nDinner from 7:30 pm\n(venue)\n\nThe muhurtha is the next morning, (date), at the same hall.\n\nDirections and reply: (link)" },
          "Inviting someone to the evening only? Leave out the last lines about the muhurtha. The [Kannada wedding invitation page](/wedding-invitations/karnataka) shows a card that carries both days.",
        ],
      },
      {
        h: "The Kannada words and scenes on this invite",
        blocks: [
          { list: [
            "ಆತ್ಮೀಯ ಆಹ್ವಾನ, \"cordial invitation\", in small letters.",
            "ಆರತಕ್ಷತೆ, the title, under strings of fairy lights.",
          ] },
          "Both are text boxes you can edit. After the title come a framed photo, the date and hall, and a programme you fill in, such as music or dinner times. Gold fans open in the lower corners.",
          { tip: "\"In honour of the newlyweds\" with the photo and \"Dinner, Drinks, Dancing\" at the close are drawn in English. They suit an Aratakshate held after the wedding. If yours is on the eve, watch the preview first to see how they read." },
          "Colour sets: Navy & Gold, Black Champagne, Wine, Ivory.",
        ],
      },
    ],
    faqs: [
      { q: "What is the meaning of Aratakshate in English?", a: "It means the wedding reception, where guests bless and congratulate the couple. \"Reception\" is the word to use on an English card." },
      { q: "How is Aratakshate written in Kannada?", a: "It is written ಆರತಕ್ಷತೆ. In English letters you will also see Arathakshathe and Aarathakshate." },
      { q: "How long should an Aratakshate invitation say the event lasts?", a: "Give a start and an end, for example 6:30 pm to 9:30 pm, and the time dinner opens. Guests who travel across the city can then plan when to come." },
    ],
  },

  "sagai-rings-kannada": {
    description:
      "Nishchitartha (ನಿಶ್ಚಿತಾರ್ಥ) is the Kannada engagement. Read what the word means, what families do that day, and copy an engagement invitation text.",
    h: "Nishchitartha (ನಿಶ್ಚಿತಾರ್ಥ): the Kannada engagement and its invitation",
    intro: [
      "A Kannada engagement is called Nishchitartha, in script ನಿಶ್ಚಿತಾರ್ಥ. The first part, nishchita, means \"decided\". That is the heart of the day: two families say before their elders that the marriage is settled.",
    ],
    sections: [
      {
        h: "Is it a ring ceremony?",
        blocks: [
          "Partly. In many families the older core is the exchange of tamboola, a plate of betel leaves and areca nuts, between the two sets of parents, along with coconut, fruit, sweets and often a sari for the bride. Rings are a later addition that many couples now enjoy.",
          "In some homes the priest also reads out or writes the lagna patrike, the note that sets down the wedding details. Which side hosts depends on the family, so do not leave guests to guess.",
        ],
      },
      {
        h: "What to write for a Nishchitartha",
        blocks: [
          { steps: [
            "Start with the parents of both sides.",
            "Give the hour of the ceremony and the hour of the meal.",
            "Add the wedding month only if it is already fixed.",
          ] },
          { label: "Both families together", sample: "Two families, one happy day\n\nSmt. Usha and Sri Venkatesh Murthy\nand\nSmt. Jayanthi and Sri Raghu Patil\n\ninvite you to the Nishchitartha of\nNisarga and Rohan\n\n(date)\nTamboola at 11 am, rings at 11:30 am\nLunch follows\n(venue)\n\n(link)" },
          "Shorter messages for friends and colleagues are on the [engagement page](/invitations/engagement).",
        ],
      },
      {
        h: "How this ring design reads in Kannada",
        blocks: [
          "Two rings turn, meet and lock together, and under them appears ಎರಡು ಮನಸ್ಸು, ಒಂದು ಮಾತು, \"two hearts, one word\". The ceremony's name ನಿಶ್ಚಿತಾರ್ಥ follows, with \"Engagement Ceremony\" as a smaller second title.",
          "The invite ends with ಉಂಗುರ ಬದಲಾಯಿಸುವ ಶುಭ ಸಮಾರಂಭಕ್ಕೆ ಬನ್ನಿ, \"come to the auspicious occasion of the exchange of rings\". No rings in your family's ceremony? Rewrite that line, and let the two linked rings stand for the promise between you.",
          "Every one of these lines can be changed. You also choose between Rose Gold, Champagne, Ruby Night and Lavender. For the wedding card later, start from the [Karnataka designs](/wedding-invitations/karnataka).",
        ],
      },
    ],
    faqs: [
      { q: "What is engagement called in Kannada?", a: "It is Nishchitartha, written ನಿಶ್ಚಿತಾರ್ಥ. English spellings vary: Nischitartha and Nishchitartham are common too." },
      { q: "What is tamboola in an engagement?", a: "It is a plate with betel leaves and areca nuts, often with coconut and fruit, that the two families give each other. For many families this exchange marks the promise between them." },
      { q: "Should the lagna patrike go out with the engagement invitation?", a: "They are two different things. The engagement invitation asks guests to this one day, and the wedding invitation goes out later, once the muhurtha and the hall are confirmed." },
    ],
  },

  /* -------------------------------------------------------------- Malayalam */

  "haldi-marigold-malayalam": {
    description:
      "Haldi in Malayalam is written ഹൽദി. Learn how Kerala families treat this newer function, what Manjal Kalyanam is, and copy a haldi invitation.",
    h: "Haldi in Malayalam (ഹൽദി): what it means and a sample invite",
    intro: [
      "ഹൽദി is simply the Hindi word haldi in Malayalam letters. Turmeric itself is manjal in Malayalam. People in Kerala mostly keep the Hindi name for the function, so that is the title on this invite.",
    ],
    sections: [
      {
        h: "Do Malayali families have a haldi?",
        blocks: [
          "Many do now, though it is a recent arrival in most of Kerala. It spread from North Indian weddings and is usually a relaxed gathering of cousins and friends in yellow, a day or two before the wedding, without a fixed set of rites.",
          "In parts of Malabar you may hear the name Manjal Kalyanam, \"turmeric wedding\", for a similar event. And if your grandmother remembers an oil and turmeric custom from her own wedding, ask her what it was called. That name may suit your invitation better than haldi.",
        ],
      },
      {
        h: "What should the invite tell people?",
        blocks: [
          "A haldi is still new to many Kerala families, so some guests may not know what to expect. Say how long it lasts, what to wear and whether elders should come too.",
          { label: "For cousins and friends", sample: "Yellow alert!\n\nNandana's haldi is on (date), 10 am to 1 pm, in the courtyard at (venue).\n\nWear something yellow that you can wash. We have turmeric, flowers, songs and a Kerala lunch ready.\n\nAmmamma has promised to put the first manjal.\n\nMap: (link)" },
          "The eve of the wedding is a busy day in a Kerala home, so check your timing against [when to send each invitation](/guides/when-to-send-wedding-invitations).",
        ],
      },
      {
        h: "Malayalam lines on the marigold design",
        blocks: [
          { list: [
            "സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു means \"we invite you with love\". It opens the invite.",
            "ഹൽദി is the big title. \"Haldi Ceremony\" stands beneath it.",
            "മഞ്ഞളും ചിരിയും ഒരുപാട് സ്നേഹവും means \"turmeric, laughter and a lot of love\". It closes the invite.",
          ] },
          "Swap any of them for your own Malayalam or English. The page is yellow with garlands hanging from above, and the dress code appears under four yellow and orange dots. The Mango Leaf set has a green background instead.",
          "Having a henna evening too? The [Mylanchi invite](/templates/mehendi-paisley-malayalam) is its companion in Malayalam.",
        ],
      },
    ],
    faqs: [
      { q: "What is haldi called in Malayalam?", a: "The function is usually just called haldi, written ഹൽദി. The turmeric used in it is manjal." },
      { q: "Is haldi a Kerala tradition?", a: "For most Malayali families it is a new addition and not an inherited rite. Some communities and households do have older customs with turmeric, so it is worth asking your elders." },
      { q: "Who comes to a haldi in Kerala?", a: "Often it is a small group: cousins, close friends and the immediate family. The wider list of relatives and neighbours is normally invited to the wedding and the sadya." },
    ],
  },

  "mehendi-paisley-malayalam": {
    description:
      "Mylanchi (മൈലാഞ്ചി) is the Malayalam word for mehendi. What it means for Muslim, Christian and Hindu families in Kerala, with an invite to copy.",
    h: "Mylanchi (മൈലാഞ്ചി): Malayalam for mehendi, with invitation wording",
    intro: [
      "Mehendi is മൈലാഞ്ചി in Malayalam, usually spelt Mylanchi or Mailanchi in English. It is the name of the henna plant and paste, and by extension of the evening when the bride wears it.",
    ],
    sections: [
      {
        h: "One word, three kinds of evening",
        blocks: [
          { list: [
            "Mappila Muslim families: for many, this is a main event before the nikah. Women gather around the bride, and oppana, a clapping dance to Mappila songs, may be performed with her seated in the middle.",
            "Knanaya Christian families: Mylanchi is a rite on the eve of the wedding at the bride's home. Henna is put on her palms and feet, and a sweet called ichappad is given afterwards.",
            "Hindu families: henna at home was often a quiet thing. A Mylanchi party with guests is mostly a newer choice.",
          ] },
          "Because the word means different things to different guests, add a few words about what will happen.",
        ],
      },
      {
        h: "Copy this Mylanchi invitation",
        blocks: [
          { label: "A Mylanchi night with oppana", sample: "Mylanchi Night\n\nFathima's hands are waiting for henna, and we are waiting for you.\n\n(date), 6 pm onwards\n(venue)\n\nOppana at 7:30 pm, dinner after that.\nThis evening is for the ladies of both families and her friends.\n\nWith love,\nRasheeda and Abdul Kareem\n(link)" },
          "For a Christian or Hindu home, replace the oppana line with your own plan, such as prayer, songs or tea. Is everyone welcome? Then drop the line about ladies. The [Kerala wedding page](/wedding-invitations/kerala) shows how the main card changes with each community.",
        ],
      },
      {
        h: "What guests see on the screen",
        blocks: [
          "Fine paisleys grow in the corners as if someone were drawing them. In the middle is മൈലാഞ്ചി, with \"Mehendi Night\" below and the greeting സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു, \"inviting you with love\", above.",
          "The last screen says കൈ നിറയെ മൈലാഞ്ചി, മനം നിറയെ സന്തോഷം. In English: \"hands full of henna, a heart full of joy\". Type your own words over these if your family says it differently.",
          "The design carries no religious symbol, which is why it can serve all three kinds of evening. It opens in Henna Green, with three other colour sets.",
        ],
      },
    ],
    faqs: [
      { q: "What is mehendi called in Malayalam?", a: "It is called Mylanchi, written മൈലാഞ്ചി. The same word covers the plant, the paste and the function." },
      { q: "What is oppana?", a: "Oppana is a Mappila Muslim performance from Kerala in which a group sings and claps around the seated bride. It is closely linked with weddings, and there is a men's form for the groom as well." },
      { q: "Is Mylanchi only for Muslim weddings?", a: "No. It is an old wedding rite among Knanaya Christians too, and many Hindu families now hold a henna evening. What happens at each one differs." },
    ],
  },

  "sangeet-night-malayalam": {
    description:
      "How to write sangeet in Malayalam (സംഗീത്), whether Kerala weddings have one, and a sangeet night invitation to copy for Malayali and other guests.",
    h: "Sangeet in Malayalam (സംഗീത്): a newer night at Kerala weddings",
    intro: [
      "In Malayalam letters, sangeet is സംഗീത്. It names a night of singing and dancing before the wedding. The ordinary Malayalam word for music is close to it: sangeetham.",
    ],
    sections: [
      {
        h: "Where does it fit in Kerala?",
        blocks: [
          "Older Malayali weddings, Hindu or Christian, did not usually have a night by this name. The eve belonged to neighbours, relatives and the cooking for the next day. Today some couples add a sangeet, often when one partner's family is from another state or when friends fly in.",
          "You do not have to borrow every step. Kerala has group dances that suit the stage: Thiruvathirakali, Margamkali in Syrian Christian circles, and oppana among Mappila Muslims.",
        ],
      },
      {
        h: "A sangeet message for a Kerala wedding",
        blocks: [
          "Older relatives may ask if they are expected. Answer that in the text.",
          { label: "From the couple", sample: "We are getting married in the morning light, so the night before that is for music.\n\nSangeet of Gayathri and Vivek\n(date), 7 pm, (venue)\n\nThiruvathirakali by the aunties, film songs by the uncles, then a DJ until (time).\n\nDinner is open all evening, and there are quiet seats at the back for grandparents.\n\nTell us if you are coming: (link)" },
          "To plan food you will want numbers; here is [how to ask for RSVPs](/guides/how-to-collect-rsvps). More wording is under [sangeet invitations](/invitations/sangeet).",
        ],
      },
      {
        h: "What is Malayalam here, and what stays English?",
        blocks: [
          { list: [
            "In Malayalam: the title സംഗീത്, and the last line ആടിപ്പാടി ആഘോഷിക്കാം!, which says \"let's dance, sing and celebrate!\"",
            "In English: the opening \"Let's Dance!\", the list of performances, the dress code and \"Sangeet Night\".",
          ] },
          "All of that is text you can rewrite in either language. Only small headings such as \"Tonight's line-up\" are fixed.",
          "The look is a lively party at night, with beams of light and floating music notes. Add a photo if you like: it sits inside a neon ring. For a calmer, more formal evening, see the [Vivaha Salkkaram design](/templates/reception-gala-malayalam).",
        ],
      },
    ],
    faqs: [
      { q: "Do Malayali weddings have a sangeet?", a: "Some do, mostly as a modern addition. Many Kerala families still go without one and keep the eve for relatives, neighbours and food." },
      { q: "How do you write sangeet in Malayalam?", a: "This invite uses സംഗീത്. If elders are not used to the word, add a short English or Malayalam line saying it is an evening of songs and dance." },
      { q: "What can we perform at a sangeet in Kerala?", a: "Families often mix film songs with a dance they already know, such as Thiruvathirakali, Margamkali or oppana. Choose what your own community is comfortable with." },
    ],
  },

  "reception-gala-malayalam": {
    description:
      "Vivaha Salkkaram (വിവാഹ സൽക്കാരം) means a wedding reception in Malayalam. See what guests expect in Kerala and copy a reception invitation.",
    h: "Vivaha Salkkaram (വിവാഹ സൽക്കാരം): wedding reception in Malayalam",
    intro: [
      "A wedding reception in Malayalam is വിവാഹ സൽക്കാരം, Vivaha Salkkaram. Vivaha is marriage. Salkkaram is hospitality, the act of receiving guests and feeding them well.",
    ],
    sections: [
      {
        h: "Who hosts it, and what is served?",
        blocks: [
          { list: [
            "Many Hindu families serve the sadya right after the muhurtham. A separate evening Salkkaram is then often given by the groom's side, in their own town.",
            "Many Christian families go from the church to a hall, where the couple cut a cake and lunch or dinner follows.",
            "Among Muslims in Malabar, salkkaram is also used for the meals to which relatives invite the new groom or the couple after the wedding. Write \"Vivaha Salkkaram\" or \"reception\" if you mean the one large event.",
          ] },
        ],
      },
      {
        h: "Reception wording to send",
        blocks: [
          { label: "Hosted by the groom's family", sample: "Dear friends,\n\nOur son Nikhil and Aparna were married on (date).\n\nWe would be glad to have you with us for their Vivaha Salkkaram on (date), from 6 pm to 9 pm, at (venue).\n\nDinner is served from 6:30 pm.\n\nWith warm regards,\nBindu and Rajeev Kurup\nMadathil House\n\nMap and calendar: (link)" },
          "The house name at the foot helps relatives place you. If the reception is on the wedding day itself, change the second line to give the wedding time. Other tones, from office to neighbours, are among the [reception messages](/invitations/reception).",
        ],
      },
      {
        h: "The design and its Malayalam title",
        blocks: [
          "Small lights hang across a deep blue evening sky, with gold fans in the lower corners. The invite greets guests with സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു, \"with love, we invite you\", and then names the event, വിവാഹ സൽക്കാരം. You can alter both, for example to \"Reception\" for an English-speaking list.",
          "Change the sample programme to your own order of the evening: entry, cake, music, dinner. Clear the box and the programme screen disappears.",
          { tip: "The last screen says \"Dinner, Drinks, Dancing\" in English as part of the artwork. For a more traditional mood, look through the other designs on the [Kerala page](/wedding-invitations/kerala)." },
        ],
      },
    ],
    faqs: [
      { q: "What is a wedding reception called in Malayalam?", a: "It is called Vivaha Salkkaram, written വിവാഹ സൽക്കാരം. The English word reception is widely understood as well." },
      { q: "Is Salkkaram the same as the sadya?", a: "No. The sadya is the feast on a banana leaf, usually vegetarian and served at lunch after a Hindu wedding. A Salkkaram is the wider idea of hosting guests, and the food can be anything the family chooses." },
      { q: "Can we use this for guests who were not at the wedding?", a: "Yes, that is a common reason for an evening reception. Mention that the couple are already married, so that nobody arrives expecting the ceremony." },
    ],
  },

  "sagai-rings-malayalam": {
    description:
      "Vivaha Nischayam (വിവാഹ നിശ്ചയം) is the Kerala engagement. Its meaning, how it differs from a ring ceremony, and an invitation sample to copy.",
    h: "Vivaha Nischayam (വിവാഹ നിശ്ചയം): meaning and engagement invite",
    intro: [
      "വിവാഹ നിശ്ചയം is read \"Vivaha Nischayam\". Nischayam means a decision or something made certain, so the phrase says \"the fixing of the marriage\". Families shorten it to നിശ്ചയം, Nischayam, and in English it is the engagement.",
    ],
    sections: [
      {
        h: "What takes place at a Nischayam?",
        blocks: [
          "In many Hindu families it is a calm gathering. Elders of both houses sit together, the match and the wedding date are announced, and everyone eats. Often it is at the bride's home or a hall near it.",
          "Exchanging rings, called mothiram maaral, is common now but not required in every family. For many Syrian Christians the betrothal is a church service with a priest and a blessing, which is a different thing from a ring party. If yours is in church, name the church and the time of the service first.",
        ],
      },
      {
        h: "Sample text for a Kerala engagement",
        blocks: [
          "Mention the meal, and say whether it is before or after the ceremony.",
          { label: "From the bride's family", sample: "We are happy to tell you that the marriage of our daughter Sruthi has been arranged with Hari, son of Smt. Geethu and Sri Balakrishnan, Palakkad.\n\nPlease be with us for the Vivaha Nischayam\n(date), 11 am\n(venue)\n\nMothiram maaral at 11:30 am, lunch from 12:15 pm.\n\nSmt. Omana and Sri Vijayan Pillai\nKizhakkethil House, Kollam\n\n(link)" },
          "When the wedding card is due, this [checklist of details](/guides/wedding-invitation-details-checklist) will help you catch mistakes before it goes out.",
        ],
      },
      {
        h: "The Malayalam on the rings design",
        blocks: [
          { list: [
            "രണ്ടു മനസ്സുകൾ, ഒരു വാക്ക് (\"two hearts, one promise\"; vaakku is literally \"word\")",
            "വിവാഹ നിശ്ചയം (the title)",
            "മോതിരം മാറൽ ചടങ്ങിലേക്ക് സ്വാഗതം (\"welcome to the ring exchange ceremony\")",
          ] },
          "The last one suits a function with rings; put in another closing line if yours has none. \"Engagement Ceremony\" appears in English under the title and can be left blank.",
          "The picture is soft: two metal rings joining, light sparkles, then your photo in a ring-shaped frame. Rose Gold is the first colour set. For a card that asks people to the wedding itself, see the [Kerala wedding invitations](/wedding-invitations/kerala).",
        ],
      },
    ],
    faqs: [
      { q: "What is the Malayalam word for engagement?", a: "It is Vivaha Nischayam, written വിവാഹ നിശ്ചയം, or Nischayam for short. Kalyana Nischayam is another way people say it." },
      { q: "Does a Nischayam always include rings?", a: "No. In some families the elders' announcement and the meal are the whole event. Others add an exchange of rings, so say on the invite if there will be one." },
      { q: "Whose names go first on a Nischayam invitation?", a: "Usually the hosts' names, which is often the bride's parents. Add the house name and place for both sides, because relatives may be hearing about the other family for the first time." },
    ],
  },
};
