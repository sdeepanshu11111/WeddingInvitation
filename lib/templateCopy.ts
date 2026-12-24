/* What each design is, in plain sentences, for its own page (/templates/<id>). Rendered on the server, so search
   engines and AI assistants can read what the page offers without running the animated preview: before this, the 17
   template pages shared almost all their text. Keep every claim true to the template's code (fields, scripts, scenes);
   a new template gets an entry here. `for`: who it suits; `has`: what is on the invite; `ask`: questions people type. */

export type TemplateCopy = { for: string; has: string; ask: string[] };

export const TEMPLATE_COPY: Record<string, TemplateCopy> = {
  "new-year-wishes": {
    for: "New Year wishes from you or your whole family, to send on WhatsApp at midnight instead of a forwarded picture.",
    has: "It counts down 3, 2, 1, the year rolls over and fireworks go up over a city by the sea. Then come your wishes, a photo from the year if you add one, and a family watching the sky above your name, with a line in Hindi or any language you type.",
    ask: ["New Year 2027 wishes with name for WhatsApp", "animated happy new year greeting with family name", "नए साल की शुभकामनाएँ with photo and name"],
  },
  "new-year-party": {
    for: "A New Year's Eve party invitation for friends, a housing society or an office: at home, on a rooftop or at a club.",
    has: "Friends dance under string lights above the city, a clock runs to midnight with the date and start time, and there is room for the venue, the dress code and dinner details. Guests can add it to their calendar, open directions and RSVP on WhatsApp if you add a number.",
    ask: ["New Year's Eve party invitation for WhatsApp", "31st December party invite with date and venue", "society New Year party invitation online"],
  },
  "new-year-resolutions": {
    for: "Sharing your New Year resolutions with friends, seriously or for a laugh.",
    has: "A diary opens at sunrise and up to six resolutions write themselves in and get ticked. A second page then shows what will really happen; leave it empty to skip it.",
    ask: ["New Year resolutions 2027 list to share", "funny new year resolution card with name", "new year goals animated post for WhatsApp status"],
  },
  "sandhya-mahal": {
    for: "A palace wedding, or any Hindu wedding that should feel like one: an illustrated Rajasthani-style palace on a lake at dusk, with the bride in a red lehenga and the groom in a sherwani and safa watching it from the terrace.",
    has: "The invite opens through a dark arch, the palace windows light up one by one and diyas float on the water. Then come the couple's names, your photo in an arch window if you add one, both sets of parents, the date inside a rising moon, the venue, and sky lanterns over the closing line. Four colours: dusk, moonlight, rani pink and morning.",
    ask: ["royal palace wedding invitation", "Rajasthani wedding invitation for WhatsApp", "illustrated Hindu wedding e-invite with couple"],
  },
  "sagai-chandni": {
    for: "For couples of any community inviting guests to an engagement, sagai, roka or ring ceremony: a ring box opens onto a marble rooftop terrace above an old city under a full moon, and two hands meet as the ring goes on.",
    has: "It opens with a velvet ring box and your title, then both names above the ring being put on, your photo in an oval frame if you add one, and both sets of parents. The date and time sit inside a large gold ring, followed by the venue and address, and a closing line with the couple on the terrace. Four colours: ink blue and rose gold, emerald night, blush evening, and a light champagne morning.",
    ask: ["engagement invitation online", "ring ceremony invitation card for WhatsApp", "roka ceremony invitation"],
  },
  "bou-bari": {
    for: "For a Bengali wedding: the courtyard of an old Kolkata mansion at dusk, where shutters open, lamps come on, an alpana paints itself on the red floor and the bride lowers her betel leaves before the groom.",
    has: "It opens with the Bengali title, then your names over the first look, your photo in a shuttered window, both families, the date inside a shankha and a pola bangle, the venue as guests arrive, Bou Bhaat with a feast on a banana leaf, and a closing with conch shells and puffed rice in the air. The photo, families and Bou Bhaat scenes appear only when you fill them in. It comes in four colours: Sindur Dusk (vermilion and gold), Green Shutters, Midnight blue and Lal Paar Morning (a light white and red).",
    ask: ["Bengali wedding invitation online", "biye invitation card for WhatsApp", "bou bhaat invitation with Bengali wording"],
  },
  "sheesh-mahal": {
    for: "For couples hosting a wedding reception: a palace hall of mirrors where one candle lights hundreds of small mirrors, the chandeliers come on, and the two of you walk to the stage between flowers and guests.",
    has: "It opens with the title, then your names, your photo in a tall mirror frame, both families if you add the parents, the date and time inside a round mirror, the venue, the evening's programme, and a closing where the guests raise their glasses. The photo, families, programme, dress code and RSVP are optional. It comes in Wine & Gold, Midnight Sapphire, Emerald, and Ivory & Rose.",
    ask: ["wedding reception invitation with name and photo", "reception invitation card for WhatsApp", "royal palace theme reception invitation"],
  },
  "paithani-wada": {
    for: "For a Marathi wedding: a drawn courtyard of an old Pune wada where the antarpat is lowered between the bride and groom as akshata rains on them.",
    has: "It opens with the invocation and शुभविवाह, then shows both names with चि. and चि. सौ. कां., your photo in a teak window, the parents, the muhurt and date woven in Paithani silk, the venue, an optional reception and a closing with the families' names. The four colours are Peacock Silk (deep green with purple silk), Brinjal purple, Rani pink with yellow, and a light Turmeric Morning.",
    ask: ["Marathi wedding invitation online", "Marathi lagna patrika for WhatsApp", "Paithani wedding invitation card"],
  },
  "anand-utsav": {
    for: "For Sikh couples inviting family to their Anand Karaj: a white marble gurdwara across its sarovar turns from blue to gold as the sun rises, and the couple stand before it, seen from behind, joined by his palla.",
    has: "It opens with ੴ and the Gurmukhi title, then the families, both names with parents, your photo in a phulkari frame, and the date embroidered into a round phulkari. After that come the schedule (Milni, Anand Karaj, Langar), the gurdwara's address, an optional reception, and a mustard-field ending with Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh. It comes in four colours: Dawn Blue, Saffron Morning, Emerald Evening, and White & Mustard.",
    ask: ["Anand Karaj invitation online", "Sikh wedding invitation card for WhatsApp", "Punjabi wedding invitation with phulkari"],
  },
  "kayal-kalyanam": {
    for: "For a Kerala Hindu wedding: a painted backwater scene with a tiled nalukettu house, coconut palms and a houseboat gliding past, where rain clears and the couple arrive in a flower-decked canoe.",
    has: "It opens with the Malayalam title and a brass lamp being lit, then your names, your photo in a kasavu border (if you add one), both sets of parents, the muhurtham inside a flower pookalam, the venue with two decorated elephants, and a closing evening with lamps along the house and on the water. The Malayalam lines are filled in for you and every line can be changed. It comes in four colours: Fresh Rain green, Sunset Coral, Night Lamps blue and Kasavu Morning cream.",
    ask: ["Kerala wedding invitation in Malayalam", "Malayalam wedding invitation card online", "Kerala backwater theme wedding invitation"],
  },
  "chapel-bells": {
    for: "For a Christian church wedding anywhere in India: an old whitewashed church on a green hill by the sea, with two swinging bells, a rose window, palms and boats, and the couple walking up a flower-lined path to its open doors.",
    has: "The bells ring and the church doors open, then come both names with their parents, a verse from 1 Corinthians 13 (you can change or hide it), your photo in a church-window arch of white roses if you add one, and the date inside the rose window as its panes light up. After that come the church and its address, the reception under string lights by the sea (you can switch it off), and a closing with rice and petals in the air. It comes in four colours: Sea Morning, Dusk Rose, Candle Night, and White & Sage.",
    ask: ["Christian wedding invitation online", "church wedding invitation card with bells", "holy matrimony invitation for WhatsApp"],
  },
  "kalyana-gopuram": {
    for: "A South Indian temple wedding: carved doors open on a gopuram before dawn, its lamps come on tier by tier, and the sun rises from behind it with your muhurtham inside.",
    has: "It opens with a heading in Tamil, Telugu, Kannada, Malayalam or English. Then come your names over the two of you seen from behind in a silk saree and veshti, your photo on an oonjal, both families, the muhurtham date and time, the venue, the reception if you have one, and a closing line with floating lamps. Four colours: teal dawn, kumkum evening, banana leaf and bright morning.",
    ask: ["South Indian wedding invitation", "Tamil muhurtham invitation online", "temple wedding invitation with gopuram"],
  },
  "shaadi-yatra": {
    for: "Couples who want every function in one invite: a baraat walks down one long old-city street, from sunrise to a night of fireworks, and stops at a different building for each function.",
    has: "It opens at the city gate, then shows your names on a banner across the street, your families, your photo on a haveli wall, and one scene for each function (up to 8) with its date, time and venue. A map of all the functions comes next, and it ends at a lit palace with fireworks. Guests can add each function to their calendar. Four colours: Jaipur pink, Jodhpur blue, green and gold, and cream morning.",
    ask: ["all functions wedding invitation in one link", "haldi mehendi sangeet wedding reception invite", "baraat wedding invitation"],
  },
  "haldi-aangan": {
    for: "A Haldi at home or at a haveli: a sunny courtyard with a marigold-covered swing, where the couple (or only the bride or groom) sit with their backs to us while hands with bangles put turmeric on them.",
    has: "It opens with your family's line and हल्दी, then the names on the swing, your photo in a window whose shutters open, the parents' names on two dupattas, the date in a brass bowl of petals, the venue with a dress code, and a closing where everyone throws petals until the screen turns yellow. It works with one name or two. Four colours: marigold and turquoise, pink city, green courtyard, and lime and white.",
    ask: ["haldi invitation with name and photo", "haldi ceremony invitation card for WhatsApp", "funny haldi invitation with yellow dress code"],
  },
  "mehendi-bagh": {
    for: "A Mehendi evening: two open hands on which the henna draws itself, in a garden where the light goes from gold to dusk and the lanterns in an old tree come on one by one.",
    has: "It opens through leaves with the hosts' line and the title in Hindi and English. Then come the names above the hands with your initials in the henna, your photo in a frame of leaves, the date inside a flower mandala, the venue with a dress code, and a closing line. It also works with one name only. Four colours: garden and marigold, plum dusk, teal and coral, and mint and rose.",
    ask: ["mehndi invitation with names", "mehendi ceremony invitation card online", "mehndi function invitation for WhatsApp"],
  },
  "sangeet-manch": {
    for: "Families hosting a Sangeet: a theatre curtain opens on a lit stage on a palace lawn, your names light up on a marquee sign and the family dances underneath, on the beat.",
    has: "It opens with the curtain and the title in bulbs, then your names with the dancers, your photo in a frame of lights, a line-up of family performances act by act, the date on an ADMIT ALL ticket, the venue with a dress code, and confetti at the end. The photo and line-up appear only if you fill them in. Four colours: midnight, emerald, theatre red and mela sunset.",
    ask: ["sangeet invitation with names", "sangeet night invitation with dance theme", "funny sangeet invite with family performance list"],
  },
  "royal-mandala": {
    for: "A traditional Hindu wedding invitation in the style of a classic printed card: deep maroon or emerald, gold filigree corners and a mandala that draws itself behind the couple's names.",
    has: "A Devanagari blessing at the top, both families' names, the wedding date and time, the venue with its address, and a closing line. It plays as a short film and ends on a card with Add to calendar and Directions buttons for your guests.",
    ask: ["Hindu wedding invitation with names", "traditional Indian wedding e-invite for WhatsApp", "shaadi card with mandala design online"],
  },
  "shaadi-utsav": {
    for: "Families who want every function in one invitation: Haldi, Mehendi, Sangeet, the wedding and the reception, each with its own date, time and venue.",
    has: "You add the functions as a list. Each one gets its own scene with an icon chosen from its name, and an overview scene shows the whole programme. Guests can add each function to their calendar separately and open directions to each venue.",
    ask: ["wedding invitation with all functions in one link", "multi event wedding invite haldi mehendi sangeet reception", "wedding itinerary invitation for WhatsApp"],
  },
  "south-kalyanam": {
    for: "A South Indian wedding invitation with a temple border, a brass lamp, bells, kolam and banana leaves, in Tamil, Telugu, Malayalam or Kannada.",
    has: "Choose the language of the header, add Chi. and Sow. before the names, and give the Muhurtham as a time window. The invite shows both families, the venue and a line of compliments at the end.",
    ask: ["Tamil wedding invitation online", "Telugu wedding e-invite with muhurtham time", "South Indian kalyanam invitation for WhatsApp", "Malayalam and Kannada wedding invitation maker"],
  },
  "tamil-thirumanam": {
    for: "A Tamil wedding invitation written in Tamil: a mango-leaf thoranam across the top, a kolam that draws itself and brass lamps.",
    has: "The title, the honorifics before the names, the muhurtham heading, the venue heading and the invitation line are all in Tamil, and you can reword each one. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Tamil wedding invitation in Tamil language online", "திருமண அழைப்பிதழ் for WhatsApp", "Tamil kalyanam e-invite with muhurtham"],
  },
  "telugu-pelli": {
    for: "A Telugu wedding invitation written in Telugu: marigold garlands along the top and a kalash on a sunburst.",
    has: "The title, the honorifics, the sumuhurtham heading, the venue heading and the invitation line are in Telugu, and each can be reworded. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Telugu wedding invitation in Telugu online", "పెళ్లి ఆహ్వానం for WhatsApp", "Telugu pelli e-invite with sumuhurtham"],
  },
  "kerala-vivaham": {
    for: "A Kerala wedding invitation written in Malayalam, in kasavu ivory and gold, with a nilavilakku lamp between banana leaves.",
    has: "The title, the muhurtham heading, the venue heading and the invitation line are in Malayalam, and each can be reworded. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Kerala wedding invitation in Malayalam online", "വിവാഹ ക്ഷണക്കത്ത് for WhatsApp", "Malayalam wedding e-invite with muhurtham"],
  },
  "kannada-maduve": {
    for: "A Kannada wedding invitation written in Kannada: temple borders, a pair of brass bells and a lit diya.",
    has: "The title, the honorifics, the muhurtha heading, the venue heading and the invitation line are in Kannada, and each can be reworded. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Kannada wedding invitation in Kannada online", "ಮದುವೆ ಆಮಂತ್ರಣ for WhatsApp", "Kannada maduve e-invite with muhurtha"],
  },
  "hindi-shubh-vivah": {
    for: "A North Indian wedding invitation written in Hindi, in the style of a traditional card: a slowly turning mandala, gold corner filigree and a kalash.",
    has: "It opens with श्री गणेशाय नमः. The title, the honorifics before the names, the shubh muhurat heading, the venue heading and the invitation line are in Hindi, and each can be reworded. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Hindi wedding invitation in Hindi", "शादी का निमंत्रण कार्ड online WhatsApp", "shubh vivah e-invite with names in Hindi"],
  },
  "punjabi-viah": {
    for: "A Punjabi wedding invitation written in Punjabi (Gurmukhi), with phulkari embroidery bands, a sunburst and a lit diya. It suits any Punjabi family; for the Sikh ceremony itself there is the Anand Karaj design.",
    has: "The title, the date and venue headings and the invitation line are in Punjabi, and each can be reworded. It shows both sets of parents, the date and time, and the venue with its address.",
    ask: ["Punjabi wedding invitation in Punjabi online", "ਵਿਆਹ ਦਾ ਸੱਦਾ ਪੱਤਰ for WhatsApp", "Punjabi viah e-invite with phulkari design"],
  },
  "rajwada-palace": {
    for: "A Rajasthani palace wedding invitation: a palace skyline with domes and chhatris draws itself, and each scene sits inside a jharokha arch window, with lanterns glowing above.",
    has: "The couple's photo in the central arch, both families, the date and time, the venue with its address, and a closing line (Padharo mhare des by default). Pink, lake blue, ivory and desert gold palettes.",
    ask: ["Rajasthani wedding invitation", "royal palace wedding e-invite for WhatsApp", "destination wedding invitation Udaipur Jaipur"],
  },
  "floral-rangoli": {
    for: "An invitation for any function, framed by a rangoli of petals that draws itself ring by ring from the centre.",
    has: "The function's name is yours to write (Haldi, Mehendi, Engagement, Wedding, Griha Pravesh...), with one or two names, the hosts, the date, the venue and an optional dress code.",
    ask: ["rangoli invitation", "haldi mehendi invitation with rangoli design", "griha pravesh invitation for WhatsApp"],
  },
  "lavender-garden": {
    for: "A modern pastel invitation: flowering vines climb the sides of the frame, a short love note types itself out and your photo sits in an oval.",
    has: "Your names, a note in your own words, a photo, the date and time, the venue and city, and a closing line. It suits a save-the-date, an engagement or a light wedding invitation of any community.",
    ask: ["pastel save the date", "modern floral wedding invitation", "lavender wedding e-invite for WhatsApp"],
  },
  "noor-e-nikah": {
    for: "A Nikah invitation set in an illustrated Mughal garden by moonlight: a marble pavilion at the end of a long pool, cypress trees, garden lamps and hanging lanterns.",
    has: "It opens with the Bismillah in Arabic as the camera comes down from the night sky, then both families, the couple under an arch of flowers, your photo in a mehrab if you add one, the Nikah date inside a glowing lantern, the venue, an optional Walima and the wedding dua at the end. The couple are drawn from behind with the bride fully covered, and you can switch the figures off. Four colours: emerald night, midnight blue, rose dusk and ivory morning.",
    ask: ["Nikah invitation for WhatsApp", "Muslim wedding invitation with Bismillah online", "Nikah and Walima e-invite with names"],
  },
  "nikah-mubarak": {
    for: "A Muslim wedding invitation that opens with Bismillah in Arabic and the wedding dua, with a mehrab arch, a star lattice and hanging lanterns.",
    has: "The couple's photo sits inside the arch. The Nikah date, time and venue come first, and an optional Walima scene carries its own date and venue, so one link covers both.",
    ask: ["Nikah invitation with Bismillah", "Muslim wedding e-invite with Walima", "Islamic wedding invitation link for WhatsApp"],
  },
  "anand-karaj": {
    for: "A Sikh wedding invitation with a glowing Ik Onkar, Gurmukhi titles and a phulkari embroidery band.",
    has: "A schedule for Milni, Laavan and Langar, the Gurdwara or venue with its address, both families, and a Fateh greeting to close.",
    ask: ["Sikh wedding invitation Anand Karaj", "Punjabi wedding e-invite with Gurmukhi", "Anand Karaj invitation for WhatsApp with Milni and Laavan timings"],
  },
  "sagai-rings": {
    for: "An engagement, Roka or Sagai invitation: two rings spin in and lock together in rose gold.",
    has: "The couple's names, the date and time, the venue and an RSVP line. It is short, so it works well as a quick announcement on WhatsApp Status.",
    ask: ["engagement invitation with names", "Roka ceremony e-invite", "Sagai invitation for WhatsApp free"],
  },
  "haldi-marigold": {
    for: "A Haldi ceremony invitation in turmeric yellow with swaying marigold garlands and bold Hindi titles.",
    has: "The bride or groom's name, the date and time, the home or venue address, and a dress-code line if you want one.",
    ask: ["Haldi invitation for WhatsApp", "Haldi ceremony e-invite with marigold", "haldi function invitation card online"],
  },
  "mehendi-paisley": {
    for: "A Mehendi invitation with henna paisleys that draw themselves and a scalloped henna frame, with handwritten Hindi.",
    has: "Names, date, time and venue, in henna green, rust, mint or fuchsia.",
    ask: ["Mehendi invitation with names", "Mehndi ceremony e-invite for WhatsApp", "mehendi function card online"],
  },
  "sangeet-night": {
    for: "A Sangeet invitation with a party feel: sweeping spotlights, neon titles, an equaliser and confetti.",
    has: "The couple's names, date, time and venue, and a line-up of who is performing.",
    ask: ["Sangeet invitation Bollywood style", "sangeet night e-invite with performances list", "sangeet ceremony invitation for WhatsApp"],
  },
  "reception-gala": {
    for: "A wedding reception invitation for an evening event: fairy lights, gold art-deco fans, and navy, black or wine backgrounds.",
    has: "The couple's names, date, time and venue with a short programme of the night.",
    ask: ["wedding reception invitation", "reception party e-invite for WhatsApp", "elegant reception invitation card online"],
  },
  "holy-matrimony": {
    for: "A Christian wedding invitation for a church ceremony: wedding bells on a bow, a cathedral rose window and your photo in a church-window arch.",
    has: "The ceremony at the church and the reception that follows, each with its time and place, and a verse from 1 Corinthians 13 that you can switch off.",
    ask: ["Christian wedding invitation", "church wedding e-invite with Bible verse", "Holy Matrimony invitation for WhatsApp"],
  },
  "shubh-mangal": {
    for: "A Marathi wedding invitation in Paithani silk: a zari border, peacock feathers and a kalash, written in Marathi.",
    has: "The Marathi honorifics before the names, the shubh muhurta, a swagat samarambh (reception) scene and the traditional closing lines requesting your guests' presence.",
    ask: ["Marathi wedding invitation", "Marathi lagna patrika online for WhatsApp", "Shubh Mangal e-invite with muhurta"],
  },
  "shubho-bibaho": {
    for: "A Bengali wedding invitation with a lal-paar border, a prajapati butterfly, alpana patterns and a shankha-pola ring, written in Bengali.",
    has: "Bengali honorifics for the couple, the wedding date and venue, a Bou Bhaat scene with its own date, and a traditional closing in Bengali.",
    ask: ["Bengali wedding invitation", "Shubho Bibaho e-invite for WhatsApp", "Bengali biye card online with Bou Bhaat"],
  },
  "blush-botanical": {
    for: "A light, floral save-the-date or wedding invitation: hand-drawn sprigs, falling petals and the names in script.",
    has: "Names, date, venue and an RSVP line, with room for two photos. It suits any community.",
    ask: ["floral wedding invitation free", "save the date with names", "minimal wedding e-invite for WhatsApp"],
  },
  "cinematic-reel": {
    for: "An invitation that plays like a film trailer, built around your own video clip with letterbox bars, film grain and titles that type on.",
    has: "Your clip with a start point you choose, a montage of photos, the date and venue as title cards, and a small-print line at the end.",
    ask: ["wedding invitation video with our own clip", "cinematic save the date trailer", "wedding teaser invitation for WhatsApp"],
  },
  "polaroid-memories": {
    for: "A playful invitation made of your photos: polaroids taped to a scrapbook page with handwritten captions.",
    has: "A gallery of your pictures, the names, the date and the venue. It suits a save-the-date, an anniversary or a relaxed wedding invitation.",
    ask: ["photo collage wedding invitation", "save the date with photos online", "polaroid style invitation for WhatsApp"],
  },
  "aurora-modern": {
    for: "A modern, minimal invitation: slow drifting colour and very large moving type, with no traditional motifs.",
    has: "Names, date, city and a short RSVP line. It suits a save-the-date or a contemporary wedding of any community.",
    ask: ["modern minimal wedding invitation", "save the date animation with names", "contemporary wedding e-invite"],
  },
};

/** Page titles in the words people search for ("Telugu wedding invitation in Telugu"), not the design's own name ("Pelli").
    Under about 50 characters: the brand follows. Say "invitation", never "video": it is a web page (lib/features.ts). */
const DESIGN_TITLE: Record<string, string> = {
  "new-year-wishes": "New Year 2027 wishes with your name",
  "new-year-party": "New Year party invitation for WhatsApp",
  "new-year-resolutions": "New Year resolutions card with your name",
  "bou-bari": "Bengali wedding invitation, Biye and Bou Bhaat",
  "sheesh-mahal": "Royal reception invitation with name and photo",
  "paithani-wada": "Marathi wedding invitation, Paithani design",
  "anand-utsav": "Sikh wedding invitation, Anand Karaj",
  "kayal-kalyanam": "Kerala wedding invitation, backwater design",
  "chapel-bells": "Church wedding invitation with bells",
  "sagai-chandni": "Ring ceremony and engagement invitation",
  "sandhya-mahal": "Palace wedding invitation, animated",
  "kalyana-gopuram": "South Indian wedding invitation with temple design",
  "shaadi-yatra": "All-functions wedding invitation in one link",
  "haldi-aangan": "Haldi invitation online with your name",
  "mehendi-bagh": "Mehendi invitation online with your names",
  "sangeet-manch": "Sangeet night invitation online",
  "royal-mandala": "Hindu wedding invitation with mandala design",
  "shaadi-utsav": "Haldi, mehendi, sangeet and wedding in one invitation",
  "south-kalyanam": "South Indian kalyanam invitation in 4 languages",
  "tamil-thirumanam": "Tamil wedding invitation in Tamil",
  "telugu-pelli": "Telugu wedding invitation in Telugu",
  "kerala-vivaham": "Kerala wedding invitation in Malayalam",
  "kannada-maduve": "Kannada wedding invitation in Kannada",
  "hindi-shubh-vivah": "Shubh Vivah wedding invitation in Hindi",
  "punjabi-viah": "Punjabi wedding invitation in Punjabi",
  "rajwada-palace": "Rajasthani royal wedding invitation",
  "floral-rangoli": "Rangoli invitation for any function",
  "lavender-garden": "Floral save the date invitation",
  "noor-e-nikah": "Nikah invitation with Bismillah, animated",
  "nikah-mubarak": "Nikah and Walima invitation online",
  "anand-karaj": "Anand Karaj invitation for a Sikh wedding",
  "sagai-rings": "Engagement and Sagai invitation online",
  "haldi-marigold": "Haldi ceremony invitation with marigolds",
  "mehendi-paisley": "Mehndi ceremony invitation with henna design",
  "sangeet-night": "Sangeet invitation with performance line-up",
  "reception-gala": "Wedding reception invitation online",
  "holy-matrimony": "Christian church wedding invitation",
  "shubh-mangal": "Marathi lagna patrika online",
  "shubho-bibaho": "Bengali wedding invitation, Shubho Bibaho",
  "blush-botanical": "Minimal floral wedding invitation",
  "cinematic-reel": "Movie trailer style save the date",
  "polaroid-memories": "Photo collage wedding invitation",
  "aurora-modern": "Modern minimal wedding invitation",
};

export const designTitle = (t: { id: string; name: string }) => (DESIGN_TITLE[t.id] ? DESIGN_TITLE[t.id] + " · " + t.name : t.name + " invitation");
