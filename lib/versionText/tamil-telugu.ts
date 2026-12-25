import type { VersionText } from "../versionText";

/* The Tamil and Telugu versions of the five designs (/templates/<design>-<language>): what the ritual's word means, how
   it is written, and what to put on the invite. Same rules as lib/stateText.ts: customs as "many families", nothing
   invented, no prices, no phone numbers. Native script only as it already stands in lib/templates/languages.tsx or
   lib/wording.ts, so a correction there must be repeated here. NOT YET REVIEWED by native speakers. */

export const TAMIL_TELUGU: Record<string, VersionText> = {
  "haldi-marigold-tamil": {
    description: "Nalangu is written நலங்கு in Tamil. See what it means, how it differs from a haldi, and a Nalangu invitation wording you can copy.",
    h: "Nalangu (நலங்கு) invitation: meaning and what to write",
    intro: [
      "Nalangu is written நலங்கு in Tamil. It is the name of a wedding ritual with turmeric paste, songs and teasing between relatives.",
      "It is often called the Tamil haldi, but the match is not exact. In some homes the word means the turmeric rites before the wedding. In others it means the games the couple play once they are married.",
    ],
    sections: [
      {
        h: "Two kinds of Nalangu",
        blocks: [
          { list: [
            "Before the wedding: in many families the bride and the groom each have a Nalangu in their own home. Older women of the family put oil, turmeric and green gram paste on them, wave an aarti, and a bath often follows.",
            "After the muhurtham: in many Brahmin families the newly married couple sit facing each other, roll a coconut between them and break appalams over each other's heads while the women sing.",
          ] },
          "Your invitation should say which one it is. For where it falls among the other functions, see [Tamil Nadu weddings](/wedding-invitations/tamil-nadu).",
        ],
      },
      {
        h: "What to write for a Nalangu at home",
        blocks: [
          "Name the bride or the groom, not both, if each house holds its own. Add the start time and whether there is a meal.",
          { label: "Nalangu invitation in English", sample: "With love we invite you to the Nalangu of our daughter\nDivya\n\n(date), 9:30 am\n(venue)\n\nPlease come and put turmeric on her, sing with us and stay for lunch.\n\nKavitha and Senthil Kumar\nDirections: (link)" },
          { tip: "Guests from outside Tamil Nadu may not know the word. \"Nalangu, our turmeric ceremony\" explains it in one line." },
        ],
      },
      {
        h: "The Tamil lines on this design",
        blocks: [
          "Marigold strings sway across the top, your photo sits in a marigold ring, and three diyas are lit at the end. These lines are filled in for you, and you can reword each one:",
          { list: [
            "அன்புடன் அழைக்கிறோம்: \"we invite you with love\", the opening line.",
            "நலங்கு: the title, with \"Nalangu & Haldi\" in English under it.",
            "மஞ்சள், சிரிப்பு, நிறைய அன்பு: \"turmeric, laughter and plenty of love\", the closing line.",
          ] },
          "The date and small labels such as \"Dress code\" appear in English. Choose Turmeric, Marigold, Mango Leaf or Pastel Sun as the colour.",
        ],
      },
    ],
    faqs: [
      { q: "Is Nalangu the same as haldi?", a: "Not quite. Both can involve turmeric and blessings from relatives, but in many Tamil Brahmin families Nalangu is the set of games after the wedding ceremony. Ask your elders which meaning your family uses." },
      { q: "How do you write Nalangu in Tamil?", a: "It is written நலங்கு. In English letters most people spell it Nalangu, and a few write Nalungu." },
      { q: "Do the bride and groom have one Nalangu together?", a: "When it comes before the wedding, many families hold it separately in each home. When it comes after the muhurtham, the couple take part together." },
    ],
  },

  "mehendi-paisley-tamil": {
    description: "Mehendi in Tamil is மெஹந்தி, and the older word for henna is marudhani. Meaning, what families do, and a Tamil mehendi invite to copy.",
    h: "Mehendi in Tamil (மெஹந்தி): the word, its meaning and invite wording",
    intro: [
      "Mehendi is spelled மெஹந்தி in Tamil. That is the Hindi word in Tamil letters, and people mostly use it for the function.",
      "Henna itself has its own Tamil name, மருதாணி (marudhani). If a grandmother is reading, marudhani is the word she is likely to use.",
    ],
    sections: [
      {
        h: "Is a mehendi part of a Tamil wedding?",
        blocks: [
          "Henna on the bride's hands is familiar in Tamil homes. A separate party for it is newer. In many Tamil Hindu families it was not a named ritual like the Nalangu, and it came in with the influence of North Indian weddings and films.",
          "Today plenty of families enjoy it, often as a relaxed afternoon for cousins and friends while an artist works on the bride. Others simply have the henna done at home. Many Muslim families have a henna evening of their own before the nikah.",
        ],
      },
      {
        h: "What should a Tamil mehendi invite say?",
        blocks: [
          { list: [
            "That it is a mehendi, and whose.",
            "From when until when guests can drop in.",
            "If there will be cones and an artist for guests as well.",
            "What there is to eat: tiffin, filter coffee or a full dinner.",
          ] },
          { label: "Mehendi invitation, English with a Tamil touch", sample: "Marudhani, music and filter coffee!\n\nNithya is getting her hands ready for the big day.\nJoin us for her mehendi\n\n(date), 4 pm to 8 pm\n(venue)\n\nHenna for everyone who wants it, tiffin from 5 pm.\n\nWith love,\nGayathri and Balaji\n(link)" },
          "More lines, for elders and for friends, are on the [mehendi messages page](/invitations/mehendi).",
        ],
      },
      {
        h: "What appears on the screen, line by line",
        blocks: [
          "Henna paisleys draw themselves in the corners, then the couple's photo appears inside a scalloped henna ring. The words that come in Tamil are:",
          { list: [
            "அன்புடன் அழைக்கிறோம், \"with love, we invite you\".",
            "மெஹந்தி, the large title. \"Mehendi Ceremony\" stands below it in English.",
            "மருதாணி, பாட்டு, மகிழ்ச்சி, \"henna, song, happiness\", on the last scene.",
          ] },
          "All of them are text boxes, so marudhani can replace mehendi if that suits your family. A short note for guests about the henna artists starts in English. The colours are Henna Green, Henna Rust, Mint & Henna and Fuchsia.",
        ],
      },
    ],
    faqs: [
      { q: "What is mehendi called in Tamil?", a: "The function is usually called mehendi, written மெஹந்தி. The plant and the paste are called marudhani." },
      { q: "Which comes first, the Nalangu or the mehendi?", a: "There is no single order. Many families put the henna a day or two before the wedding so that the colour has time to deepen, and fit the turmeric rites around it." },
      { q: "Can the invite be in both Tamil and English?", a: "Yes. This one starts with a Tamil title, an English line under it and English date and venue, and you can change the balance by typing in either language." },
    ],
  },

  "sangeet-night-tamil": {
    description: "Sangeet in Tamil is written சங்கீத். What it means, whether it is a Tamil custom, and sangeet invitation wording for a Tamil family.",
    h: "Sangeet in Tamil (சங்கீத்): what it is and how to invite people",
    intro: [
      "In Tamil letters, sangeet is சங்கீத். The word is borrowed from Hindi and means music; at a wedding it stands for a night of songs, dances and dinner before the big day.",
    ],
    sections: [
      {
        h: "Is a sangeet part of a Tamil wedding?",
        blocks: [
          "The sangeet comes from North India and is a recent addition to Tamil weddings. Many families in Chennai and other cities now hold one, usually because the couple and their friends want a night to dance.",
          "Music itself is nothing new at a Tamil wedding. Nadaswaram and thavil play through the ceremony, and women sing at the oonjal and the [Nalangu](/templates/haldi-marigold-tamil).",
          "Check the calendar too. Many Tamil families hold the reception on the eve of the wedding, so the sangeet often has to move a day earlier.",
        ],
      },
      {
        h: "Wording that prepares every guest",
        blocks: [
          "Older relatives may wonder if this is a ritual. One friendly sentence about the evening settles it.",
          { label: "Sangeet invitation for a Tamil family", sample: "Two families, one dance floor!\n\nYamini and Vignesh invite you to their Sangeet\n(date), 6:30 pm\n(venue)\n\nWe begin with the elders' songs, then old film hits, then whatever the cousins have been hiding from us. Dinner is open from 7:30 pm.\n\nWear something you can dance in.\n(link)" },
        ],
      },
      {
        h: "What this design plays, and its Tamil words",
        blocks: [
          "Spotlights sweep across the screen and the opening words land one at a time. The title glows like a neon sign, the line-up slides in with an equaliser, and confetti falls at the end.",
          { list: [
            "Title: சங்கீத், with \"Sangeet Night\" in English above it.",
            "Closing line: ஆடிப் பாடிக் கொண்டாடுவோம்!, which means \"let us dance, sing and celebrate!\"",
          ] },
          "The opening words, the dress code and the line-up of up to five acts start in English. Type over them in Tamil or in English. Neon Night, Bollywood Gold, Disco Pink and Sunset Party are the four looks.",
        ],
      },
    ],
    faqs: [
      { q: "Do Tamil weddings have a sangeet?", a: "It is not an old Tamil custom, but many families now hold one because the couple enjoy it. Others keep to the Nalangu, the reception and the wedding itself." },
      { q: "When is a sangeet held if the reception is the evening before the wedding?", a: "Often one or two days before the wedding, so that it does not clash with the reception. Some families use the same evening and make the dances part of the reception instead." },
      { q: "What can we call it other than sangeet?", a: "Some couples write \"music night\" or \"an evening of songs\" and keep the Tamil closing line. The title is yours to type, so use the name your relatives will understand." },
    ],
  },

  "reception-gala-tamil": {
    description: "Varaverppu (வரவேற்பு) means welcome, and Thirumana Varaverppu is the wedding reception. Tamil reception invitation wording to copy.",
    h: "Thirumana Varaverppu (திருமண வரவேற்பு): reception invitation in Tamil",
    intro: [
      "A wedding reception in Tamil is திருமண வரவேற்பு, Thirumana Varaverppu. Thirumanam is marriage and வரவேற்பு, varaverppu, means welcome.",
      "By itself, varaverppu is any welcome, so invitations normally use both words together.",
    ],
    sections: [
      {
        h: "What happens at a Varaverppu",
        blocks: [
          "The couple stand or sit on a decorated stage, and guests go up in turn to bless them, hand over a gift and take a photograph. Dinner runs alongside, often in batches, and many families arrange light music or a classical concert.",
          "The day is what catches people out. In many Tamil families this takes place on the evening before the muhurtham, at the same mandapam. Others hold it after the wedding, sometimes in the groom's town. In the first case the thali has not been tied yet, so a line about \"the newly married couple\" would be too early.",
        ],
      },
      {
        h: "Reception wording for the evening before",
        blocks: [
          { steps: [
            "Open with who is inviting.",
            "Give the reception its date and weekday.",
            "Then give the muhurtham on a separate line, but only to guests who are invited to both.",
          ] },
          { label: "Thirumana Varaverppu invitation in English", sample: "Selvi and Ganesan Pillai\nwarmly invite you with your family\nto the wedding reception of their son\n\nPrakash\nwith\nMeenakshi\n\n(date), 6:30 pm onwards\nDinner from 7:30 pm\n(venue)\n\nMuhurtham: the next morning, 6:00 to 7:30 am, at the same hall\n\nYour presence will make our evening complete.\n(link)" },
          "Inviting office friends to the evening alone? Leave out the muhurtham line and see [these reception messages](/invitations/reception).",
        ],
      },
      {
        h: "The words to check on this design",
        blocks: [
          "Fairy lights hang over gold art-deco fans, followed by a framed photo, the date and hall, and a programme with a time for each part of the evening.",
          { list: [
            "Opening line, அன்புடன் அழைக்கிறோம்: \"we lovingly invite you\".",
            "Title, திருமண வரவேற்பு: \"wedding reception\".",
          ] },
          "Change the sample programme to your own, for example nadaswaram, light music and dinner, or clear it and that scene disappears. Two English phrases are part of the artwork: \"In honour of the newlyweds\" beside your names and \"Dinner, Drinks, Dancing\" at the close. They read best when the reception comes after the wedding, so play the preview once before you send it.",
          "Colours: Navy & Gold, Black Champagne, Wine and Ivory.",
        ],
      },
    ],
    faqs: [
      { q: "What is a wedding reception called in Tamil?", a: "Thirumana Varaverppu, written திருமண வரவேற்பு. In everyday speech many people just say \"reception\"." },
      { q: "Is it Varaverppu or Varaverpu?", a: "Both spellings are seen, because Tamil has no single way of being written in English letters. The Tamil spelling வரவேற்பு does not change." },
      { q: "Can guests reply to say how many are coming?", a: "Yes. If you set up RSVP with a family member's number, guests reply on WhatsApp from the invitation. That is useful when dinner is served in batches." },
    ],
  },

  "sagai-rings-tamil": {
    description: "Nichayathartham in Tamil is written நிச்சயதார்த்தம். Its meaning, what the two families do, and an engagement invitation sample to copy.",
    h: "Nichayathartham in Tamil (நிச்சயதார்த்தம்): meaning and invitation wording",
    intro: [
      "Nichayathartham is written நிச்சயதார்த்தம் in Tamil. It is the engagement: the ceremony where two families confirm the marriage in front of their elders.",
      "The first part, nichayam, means \"certain\" or \"settled\". That is the heart of it.",
    ],
    sections: [
      {
        h: "What the families do that day",
        blocks: [
          "In many homes the two sides sit facing each other and exchange plates with betel leaves, fruit, coconut and flowers. The groom's family often brings a silk saree and jewellery for the bride, who changes into the saree and returns to be blessed.",
          "Many Brahmin families also have the lagna patrikai, a written statement of the match and the wedding date, read aloud by the priest. Rings may follow.",
          "Some families hold all this months ahead. Others do it at the mandapam on the eve of the wedding, and then it needs only a line on the main card. Which side hosts also differs from one community to another.",
        ],
      },
      {
        h: "Engagement wording, with both families named",
        blocks: [
          "Because this is an agreement between families, put both sets of parents on the invite. Keep initials as your relatives know them.",
          { label: "Nichayathartham invitation in English", sample: "With our elders' blessings\n\nSmt. Uma and Sri M. Chandrasekar\nand\nSmt. Revathi and Sri T. Natarajan\n\nhappily invite you to the Nichayathartham of their children\n\nC. Aishwarya and N. Aravind\n\n(date), 10:30 am\n(venue)\n\nLunch on banana leaves will follow.\n(link)" },
          { tip: "If the wedding date will be announced at the ceremony, you may like to leave it off the invite and let everyone hear it there." },
          "Not sure how early to send it? The [timeline guide](/guides/when-to-send-wedding-invitations) covers every function.",
        ],
      },
      {
        h: "What the rings design says in Tamil",
        blocks: [
          "Two rings spin in and lock together over soft sparkles. After that come your photo and names, the date and venue, and a closing scene with the rings again.",
          { list: [
            "இரு மனங்கள், ஒரு வாக்குறுதி is the opening: \"two hearts, one promise\".",
            "நிச்சயதார்த்தம் is the title, and \"Engagement Ceremony\" is the English line beneath.",
            "மோதிரம் மாற்றும் விழாவிற்கு அன்புடன் வருக is the closing: \"a loving welcome to the ring exchange ceremony\".",
          ] },
          "No ring exchange in your ceremony? Rewrite that last line, since the text is all editable. The design comes in Rose Gold, Champagne, Ruby Night and Lavender.",
        ],
      },
    ],
    faqs: [
      { q: "What is the meaning of Nichayathartham in English?", a: "Engagement, or more exactly the ceremony of settling the marriage. It is a commitment made by both families, with or without rings." },
      { q: "How is Nichayathartham spelled in English?", a: "You will see Nichayathartham, Nischayathartham and Nichayadhartham. All are attempts at the same word, so pick one and use it throughout." },
      { q: "Do we need a separate invitation for the Nichayathartham?", a: "Only if it is on another day or has its own guest list. When it is held on the eve of the wedding for close family, many people just add its time to the wedding invitation." },
    ],
  },

  "haldi-marigold-telugu": {
    description: "Haldi in Telugu is పసుపు (Pasupu). What the turmeric function means in Andhra and Telangana homes, with a Pasupu invitation to copy.",
    h: "Haldi in Telugu: Pasupu (పసుపు) meaning and invitation wording",
    intro: [
      "The Telugu word for haldi is పసుపు, said pa-su-pu. It simply means turmeric.",
      "On an invitation, పసుపు వేడుక (pasupu veduka) is clearer. Veduka is a celebration, so together they read as \"the turmeric celebration\".",
    ],
    sections: [
      {
        h: "Which turmeric function do you mean?",
        blocks: [
          "Telugu families have more than one, and they carry their own names:",
          { list: [
            "Pasupu danchadam: women of the house pound turmeric together as the wedding work begins.",
            "Nalugu: relatives rub the bride or groom with a mix of turmeric, flour and oil.",
            "Mangala snanam: the bath that comes after it.",
            "Pellikuthuru and Pellikoduku: the day the girl is made the bride at her home and the boy the groom at his. The nalugu is often part of it.",
          ] },
          "A modern \"haldi\" with yellow decor, music and flower petals may borrow from all of these or be a party in its own right. If yours is the traditional kind, use the traditional name. Our [Andhra and Telangana page](/wedding-invitations/andhra-telangana) shows how the days fit together.",
        ],
      },
      {
        h: "Sample for a Pasupu veduka",
        blocks: [
          "Give an exact hour, because mornings start early in a wedding house.",
          { label: "Pasupu invitation in English", sample: "Our home is turning yellow!\n\nPlease join us for the Pasupu veduka of our son\nNaveen\n\n(date), 8:30 am\n(venue)\n\nCome and bless him with turmeric. Breakfast will be waiting: pesarattu, upma and coffee.\n\nSwathi and Ramana Murthy, with the whole family\n(link)" },
          { tip: "Hosting for the bride? \"Pellikuthuru function of our daughter\" tells Telugu guests more than the word haldi does." },
        ],
      },
      {
        h: "Telugu text on the marigold invite",
        blocks: [
          "It opens under hanging marigold garlands on a turmeric-yellow background. After the title come the couple's photo, the date, the place with a dress-code line, and a farewell scene with small lamps.",
          { list: [
            "సాదర ఆహ్వానం: \"a cordial invitation\".",
            "పసుపు వేడుక: \"turmeric celebration\", in large letters, and \"Haldi Ceremony\" below in English.",
            "పసుపు, నవ్వులు, బోలెడంత ప్రేమ: \"turmeric, smiles and heaps of love\".",
          ] },
          "Any of these can be changed in the studio. For a softer look there is the pale Pastel Sun, and for a green one, Mango Leaf.",
        ],
      },
    ],
    faqs: [
      { q: "What do we call haldi in Telugu?", a: "Turmeric is pasupu, so the function can be called Pasupu or Pasupu veduka, and many people simply say haldi. Traditional names for the related rites are Nalugu and Mangala snanam." },
      { q: "Is Pellikuthuru the same as a haldi?", a: "No. Turmeric is often part of it, but Pellikuthuru is the wider ceremony of making the girl a bride, with new clothes, blessings and gifts from relatives. The groom's version is called Pellikoduku." },
      { q: "Is the Pasupu held at home or at a hall?", a: "Many families keep it at home, one at the bride's and one at the groom's. If you book a hall for both sides together, say so on the invitation, since relatives may assume it is at the house." },
    ],
  },

  "mehendi-paisley-telugu": {
    description: "Mehendi in Telugu is గోరింటాకు (Gorintaku). What the word means, how brides wear it, and a Gorintaku invitation message to copy.",
    h: "Gorintaku (గోరింటాకు): mehendi in Telugu, meaning and what to write",
    intro: [
      "Gorintaku, written గోరింటాకు, is the Telugu word for henna. It joins gorinta, the henna plant, with aaku, a leaf.",
      "So the word points to fresh leaves ground at home, while \"mehendi\" makes many people think of cones and an artist. Both can be true of the same evening.",
    ],
    sections: [
      {
        h: "Gorintaku before it was a function",
        blocks: [
          "Telugu women do not wait for a wedding to wear it. In the month of Ashadham many put gorintaku on their hands and feet with sisters, cousins and neighbours, and a newly married daughter is often at her mother's house at that time.",
          "At weddings, brides have worn henna for generations, usually put on quietly at home among the family. A big mehendi party with a stage, music and guest artists is a later addition in many Hindu families, picked up from the north.",
        ],
      },
      {
        h: "How to word a Gorintaku invite",
        blocks: [
          "For a homely afternoon, say gorintaku and mention the family. For a party, say mehendi and tell people about the music and the dress code.",
          { label: "Gorintaku invitation for family and friends", sample: "Gorintaku time!\n\nHarika's hands are ready. Are yours?\n\nPlease come home on (date), any time after 3 pm.\n(venue)\n\nAmmamma's ground gorintaku for those who like it the old way, cones for the rest, and mirchi bajji for all.\n\nLove from Madhavi and Suresh Rao\n(link)" },
          { list: [
            "Ground leaves need longer on the hand than a cone, so tell guests if you plan to use them.",
            "Ask for a reply if you are booking artists.",
          ] },
          "If songs and dances follow, link them with [the sangeet in Telugu](/templates/sangeet-night-telugu).",
        ],
      },
      {
        h: "Three Telugu lines, and what they mean",
        blocks: [
          "This version of the paisley design begins with సాదర ఆహ్వానం, a warm and formal \"you are cordially invited\". The title is గోరింటాకు, with \"Mehendi Ceremony\" below for guests who do not read Telugu.",
          "It ends with చేతుల నిండా గోరింట, మనసు నిండా సంతోషం: \"hands full of henna, a heart full of joy\". Edit any line, or keep the Telugu and change only the names.",
          "In between, a henna ring draws itself around your photo, and then the date and address appear together. The background can be Henna Green, Henna Rust, Mint & Henna or Fuchsia.",
        ],
      },
    ],
    faqs: [
      { q: "What is the meaning of Gorintaku in English?", a: "Henna, or more literally henna leaf. In wedding talk it can mean both the paste and the function." },
      { q: "Should the invitation say Gorintaku or Mehendi?", a: "Use Gorintaku for a traditional gathering and Mehendi if your guests come from many states. This invite can carry both, one as the title and one as the second title." },
      { q: "Is a mehendi function compulsory in a Telugu wedding?", a: "No. Many families skip the party and simply have the bride's henna done at home a day or two before the wedding." },
    ],
  },

  "sangeet-night-telugu": {
    description: "Sangeet in Telugu is written సంగీత్. Learn what it means, how Telugu families add it to the wedding, and copy a sangeet invitation.",
    h: "Sangeet in Telugu (సంగీత్): meaning and invitation message",
    intro: [
      "Sangeet is spelled సంగీత్ in Telugu. Telugu has its own closely related word for music, sangeetam, but the short form is what people use for the party with dances, a DJ and dinner.",
      "If you want one line in English for your guests: \"a night of music and dance before the wedding\".",
    ],
    sections: [
      {
        h: "How it fits into a Telugu wedding",
        blocks: [
          "You will not find a sangeet among the old Telugu wedding rites such as the nalugu, the mangala snanam or the edurukolu. It is a North Indian custom that many families in Hyderabad and other cities now enjoy too.",
          "Timing is the tricky part. When the sumuhurtham is late at night, the wedding day is already long, so many hosts keep the dancing to a separate evening. Combining it with the mehendi is common, as it saves guests one journey.",
        ],
      },
      {
        h: "What to put on the invitation",
        blocks: [
          { list: [
            "A start time that is real. If the first dance is at 8 pm, say 8 pm.",
            "The acts: cousins, parents, the couple, an open floor.",
            "How to send in a song, if you are taking requests.",
          ] },
          { label: "For friends and cousins", sample: "Lights, speakers, babai's famous steps!\n\nKeerthi and Rohit's Sangeet\n(date), 7 pm\n(venue)\n\nBride's side versus groom's side, first dance at 8 pm sharp. Losers serve the biryani.\n\nDress code: anything that shines\nSee the full line-up: (link)" },
          "Want a calmer tone for grandparents? The [sangeet message page](/invitations/sangeet) has one.",
        ],
      },
      {
        h: "Which parts are in Telugu here?",
        blocks: [
          "Two lines are set in Telugu when you open this design. The title సంగీత్ glows in neon, and the end reads ఆడి పాడి సందడి చేద్దాం!, roughly \"let's dance, sing and make some noise!\"",
          "Everything else begins in English, including the first words on screen, the list of acts and the dress code. Each of those boxes takes either language.",
          "Behind the words are moving beams of light, music notes and confetti. A photo is optional and gets a neon ring. Pick from Neon Night, Bollywood Gold, Disco Pink or Sunset Party.",
        ],
      },
    ],
    faqs: [
      { q: "Is sangeet a Telugu tradition?", a: "It is a recent addition for most Telugu families, borrowed from North Indian weddings. Plenty of families love it, and leaving it out breaks no Telugu custom." },
      { q: "Can we hold the sangeet and mehendi on one evening?", a: "Yes, many families do. Put both names and both times on the invitation, with the henna first so that the bride's hands are dry before she dances." },
      { q: "Can guests see the list of performances on the invite?", a: "Yes. This design has a line-up scene with room for up to five acts, one per line." },
    ],
  },

  "reception-gala-telugu": {
    description: "Vindu (విందు) means feast in Telugu. How it differs from a reception, and a Vivaha Vindu wedding dinner invitation to copy and edit.",
    h: "Vindu (విందు) in Telugu: wedding feast and reception invitation",
    intro: [
      "Vindu, written విందు, means a feast. Vivaha is marriage, so వివాహ విందు (vivaha vindu) is the wedding feast.",
      "It is close to a reception but not the same word. Vindu speaks about the meal; a reception is also about meeting the couple. Many Telugu families say \"reception\" for the evening and vindu for the dinner served there.",
    ],
    sections: [
      {
        h: "Who hosts the Vindu, and when?",
        blocks: [
          "In many families the groom's side holds it after the bride has come home, close to the Satyanarayana vratam. Other families have a single reception hosted by both sides, on the evening of the wedding or a few days later.",
          "Some hosts serve a vegetarian meal at the wedding and a different menu at the Vindu, so a short note such as \"vegetarian dinner\" helps guests with strict habits.",
        ],
      },
      {
        h: "Copy this Vivaha Vindu wording",
        blocks: [
          { label: "From the groom's family, after the wedding", sample: "Our family has a new daughter!\n\nVijaya and Kolli Ravindra\nrequest you to join them with your family\nfor the Vivaha Vindu of\n\nSandeep and Mounika\n\n(date), 7 pm onwards\n(venue)\n\nMeet the couple, bless them and have dinner with us.\n\nThe Kolli family\nLocation: (link)" },
          "Say when dinner opens, give the full address of the function hall, and mention parking. The [details checklist](/guides/wedding-invitation-details-checklist) has the rest.",
          { tip: "For colleagues who do not speak Telugu, change the title to \"Wedding Reception\" and keep the first line in Telugu." },
        ],
      },
      {
        h: "What this reception design shows",
        blocks: [
          "The page is dressed for the evening, with strings of fairy lights and gold deco fans in the lower corners. A framed photo of the couple, the date and hall, and the programme follow the title.",
          { list: [
            "సాదర ఆహ్వానం stands first and means \"cordial invitation\".",
            "వివాహ విందు is the title, \"wedding feast\".",
          ] },
          "Those two lines are in Telugu to begin with, and each can be rewritten. The programme arrives with sample items, so type your own with their times, or leave it empty to skip that scene. The last scene carries the English words \"Dinner, Drinks, Dancing\" as part of the artwork, with your names below.",
          "It is offered in Navy & Gold, Black Champagne, Wine and Ivory.",
        ],
      },
    ],
    faqs: [
      { q: "What does Vindu mean in English?", a: "A feast or a banquet. On wedding invitations it refers to the wedding dinner given for relatives and friends." },
      { q: "Is Vindu the right word for a reception with a stage and photos?", a: "It is understood, but it stresses the meal. If greeting the couple on stage is the main part, many families use the English word reception instead." },
      { q: "How will guests find the function hall?", a: "The invitation has a directions button that opens the venue in a map. Enter the hall name with its area and city, because many halls have similar names." },
    ],
  },

  "sagai-rings-telugu": {
    description: "Nischitartham (నిశ్చితార్థం) is the Telugu engagement. Its meaning, the exchange of tambulam, and an engagement invitation to copy.",
    h: "Nischitartham in Telugu (నిశ్చితార్థం): meaning and engagement invite",
    intro: [
      "The Telugu word for engagement is నిశ్చితార్థం, Nischitartham. Nischitam means \"decided\", so the name tells you what the day is for: the marriage is now decided.",
      "You may also hear Nischaya Tambulalu, after the tambulam the two families give each other.",
    ],
    sections: [
      {
        h: "Tambulam first, rings second",
        blocks: [
          "The two families meet at the bride's home or a hall. In many of them the elders exchange tambulam, which is betel leaves and nuts with fruit and coconut, and with that the match is official.",
          { list: [
            "The groom's mother and relatives often give the bride a saree, jewellery and sweets.",
            "The bride's family often gives the groom new clothes.",
            "Many families fix the wedding date that day, and a priest may write the lagna patrika.",
          ] },
          "Exchanging rings is a newer step that a lot of couples now include, sometimes with a cake and photographs.",
        ],
      },
      {
        h: "Nischitartham invitation to copy",
        blocks: [
          "Telugu relatives place people by surname. Write both surnames in full and let the given names stand out.",
          { label: "Nischitartham wording from two families", sample: "The Gorantla and Paladugu families\nare delighted to invite you to the Nischitartham of\n\nBhavya\ndaughter of Sirisha and Gorantla Mohan\nand\nTeja\nson of Aruna and Paladugu Srikanth\n\n(date), 11 am\n(venue)\n\nTambulam at 11:15 am, rings after that, then lunch together.\n\nPlease come and bless them.\n(link)" },
          "Planning a small one, with only close relatives? A shorter message is enough, and there are several under [engagement invitations](/invitations/engagement).",
        ],
      },
      {
        h: "What the page says, from opening to close",
        blocks: [
          "On this design a pair of rings turns and joins while tiny sparkles drift behind. The Telugu wording follows the same idea:",
          { steps: [
            "రెండు మనసులు, ఒకే మాట: \"two hearts, one word\". Here maata, \"word\", carries the sense of a promise given.",
            "నిశ్చితార్థం: the name of the ceremony, large, with an English subtitle.",
            "ఉంగరాల మార్పిడి వేడుకకు తప్పక రండి: \"do come to the exchange of rings\".",
          ] },
          "If your day is about the tambulam only, change the third line. You can also move from Rose Gold to Champagne, Ruby Night or Lavender with one tap.",
        ],
      },
    ],
    faqs: [
      { q: "What is engagement called in Telugu?", a: "Nischitartham, written నిశ్చితార్థం. Some families say Nischaya Tambulalu or just \"tambulalu\" for the same occasion." },
      { q: "Do Telugu couples exchange rings at the Nischitartham?", a: "Many do today, though the older custom centres on the tambulam and the families' agreement. If rings are planned, mention the time so that friends do not miss it." },
      { q: "How soon after the Nischitartham is the wedding?", a: "It varies from a few days to several months, depending on the date the families choose. If the date is not final, leave it off this invitation." },
    ],
  },
};
