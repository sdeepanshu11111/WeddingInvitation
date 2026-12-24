/* The longer wording lists for /wording/english and /wording/hindi: the parts of a card in the order they are printed,
   then two complete cards. lib/wording.ts keeps the five short lines every language has; nothing is repeated here.

   NOT YET REVIEWED by a native speaker, like lib/wording.ts: when someone corrects a line, fix it here.
   Rules: sample names are made up; days, dates, times, places and numbers are [brackets] for the family to fill in (so
   nothing goes out of date and no stranger's number is ever copied); customs are "many families", never the only way;
   scripture only when it is short, very common on cards and certain to the letter. `text` may hold line breaks (\n), so
   show it with white-space: pre-line. `meaning` is the English meaning for Hindi, and when to use the line for English.
   Dependency-free. */

export type WordingGroup = { h: string; note?: string; lines: { label: string; text: string; meaning?: string }[] };

export const WORDING_MORE: Record<"english" | "hindi", WordingGroup[]> = {
  english: [
    {
      h: "What do you write at the top of a wedding card?",
      note: "Many families open with one short line of blessing before any name. Choose the one that belongs to your family, or start directly with the hosts.",
      lines: [
        { label: "Hindu", text: "|| Shree Ganeshaya Namah ||", meaning: "\"Salutations to Lord Ganesha\", in English letters for a card that is otherwise in English." },
        { label: "Muslim", text: "In the name of Allah, the Most Gracious, the Most Merciful", meaning: "The meaning of Bismillah. Many families place it under the Arabic." },
        { label: "Sikh", text: "With the grace of Waheguru", meaning: "A simple opening for an Anand Karaj invitation." },
        { label: "Christian", text: "\"Love is patient, love is kind.\"\n1 Corinthians 13:4", meaning: "A short verse often chosen for church weddings." },
        { label: "Any faith", text: "With grateful hearts and the love of our parents and grandparents", meaning: "Works for an interfaith wedding, or when you prefer no religious line." },
      ],
    },
    {
      h: "How do the bride's parents invite guests?",
      note: "Many families put the bride's name first when her side is inviting. Smt. and Shri can be replaced with Mrs and Mr; use one style through the whole card.",
      lines: [
        { label: "Formal", text: "Smt. Sunita and Shri Rajesh Agarwal\nsolicit your gracious presence with family\non the auspicious occasion of the marriage of their daughter\nKavya\nwith\nNikhil\nson of Smt. Anjali and Shri Mahesh Mishra", meaning: "The traditional printed-card style, with both sets of parents named." },
        { label: "Warm", text: "Our daughter Kavya is getting married, and the day will not feel right without you. Please come and bless her as she begins her new life with Nikhil.", meaning: "For close relatives and old family friends." },
        { label: "When a parent has passed away", text: "Smt. Sunita Agarwal\ninvites you and your family to the wedding of\nKavya\n(daughter of the late Shri Rajesh Agarwal)\nwith Nikhil", meaning: "The living parent invites, and the other is remembered by name." },
      ],
    },
    {
      h: "How does the groom's family word the invitation?",
      note: "On the groom's card his name usually comes first. If only some guests are joining the baraat, send them the baraat line separately.",
      lines: [
        { label: "Formal", text: "Smt. Anjali and Shri Mahesh Mishra\ntake great pleasure in inviting you and your family\nto the marriage of their son\nNikhil\nwith\nKavya\ndaughter of Smt. Sunita and Shri Rajesh Agarwal", meaning: "The same form as the bride's card, with the families changed over." },
        { label: "Baraat", text: "Walk, dance and celebrate with us in Nikhil's baraat. We gather at [meeting place] at [time] and leave for the venue at [time].", meaning: "Give both times, so nobody reaches after the baraat has left." },
      ],
    },
    {
      h: "What can the couple write in their own names?",
      lines: [
        { label: "Simple", text: "We, Kavya and Nikhil, are getting married. You have been part of our story, and we would love you beside us on the day it changes.", meaning: "For friends and colleagues." },
        { label: "Light", text: "Seven steps, two nervous people and one very loud dhol. Come and see us get married!\nKavya and Nikhil", meaning: "For friends who know your humour. Elders may prefer the simple version." },
      ],
    },
    {
      h: "How do both families invite together?",
      lines: [
        { label: "Formal", text: "The Agarwal and Mishra families request the honour of your company as their children, Kavya and Nikhil, are united in marriage.", meaning: "Neither family is placed above the other. Useful when the wedding is hosted jointly." },
        { label: "Warm", text: "Two homes are becoming one family. Come and share our joy as Kavya and Nikhil begin their life together.", meaning: "Suits a small wedding where most guests know both sides." },
      ],
    },
    {
      h: "How do you write the muhurat, date and venue?",
      note: "Write the day with the date, and say morning or evening. Fill in the parts in square brackets.",
      lines: [
        { label: "Muhurat and arrival", text: "Muhurat: [day, date], at [time] in the evening\nGuests are requested to be seated by [time]", meaning: "Two times, because guests need to arrive before the muhurat." },
        { label: "Order of the evening", text: "Baraat arrives: [time]\nVarmala: [time]\nDinner: [time] onwards\nPheras: [time]", meaning: "Helps guests who can stay for only part of the evening." },
        { label: "Venue", text: "Venue: [name of the venue], [full address]\nLandmark: opposite [a place every driver knows]\nParking: [gate or street]", meaning: "A landmark is often what gets guests there." },
        { label: "Guests from other cities", text: "Rooms have been arranged at [hotel name] for guests from outside the city. Please tell [name] when you arrive and when you leave.", meaning: "Add this only to invitations for guests you are hosting." },
      ],
    },
    {
      h: "What do you write for the haldi, mehendi, sangeet, engagement and reception?",
      lines: [
        { label: "Haldi", text: "Turmeric, marigolds and a lot of laughter. Help us make Kavya glow at her haldi on [day], from [time]. Wear something you don't mind staining!", meaning: "The last sentence is a kind warning, as turmeric stains clothes." },
        { label: "Mehendi", text: "The henna cones are ready and so is the chai. Spend the afternoon with us at Kavya's mehendi. There will be mehendi for guests too.", meaning: "Remove the last sentence if the artist is only for the bride." },
        { label: "Sangeet", text: "Two families, one dance floor. Join us for the sangeet of Kavya and Nikhil, with performances from [time] and dinner after.", meaning: "Tells guests when to be there for the performances." },
        { label: "Engagement", text: "The rings are chosen and both families have said yes. Please be with us as Kavya and Nikhil get engaged on [day, date] at [venue].", meaning: "If your family says sagai or ring ceremony, write that instead of \"get engaged\"." },
        { label: "Reception", text: "Kavya and Nikhil are married! Smt. Anjali and Shri Mahesh Mishra invite you to meet the newly-weds and stay for dinner on [day, date], from [time].", meaning: "For guests who were not at the wedding itself." },
      ],
    },
    {
      h: "How do you ask for an RSVP and close the invitation?",
      lines: [
        { label: "RSVP", text: "Please tell us by [date] whether you are coming, how many of you there will be, and for which functions.\nRSVP: [name], [mobile number]", meaning: "One reply gives you the head count for every function." },
        { label: "No gifts", text: "Please come with your good wishes only. We request no gifts.", meaning: "Clear, without sounding stiff." },
        { label: "From the children", text: "Our aunty is getting married and we are in charge of the fun. Please come!\nLove, Aarohi and Vivaan", meaning: "The little ones' invitation, usually near the end of the card. Use the names of the children in your family." },
        { label: "Closing", text: "We look forward to welcoming you.\nWarm regards from all of us in the Agarwal family", meaning: "A plain ending that suits almost any card." },
      ],
    },
    {
      h: "What does a complete wedding card in English look like?",
      note: "Two full cards to copy. Change the names, fill in the brackets, and ask someone in each family to check the spellings before you send it.",
      lines: [
        {
          label: "Complete card, formal",
          text: "|| Shree Ganeshaya Namah ||\n\nWith the blessings of\nSmt. Kamla and Shri Ramprasad Agarwal\n\nSmt. Sunita and Shri Rajesh Agarwal\ncordially invite you and your family\nto the wedding ceremony of their daughter\n\nKAVYA\nwith\nNIKHIL\n(son of Smt. Anjali and Shri Mahesh Mishra)\n\nOn [day, date]\nBaraat: [time] in the evening\nMuhurat: [time] at night\nDinner: from [time]\n\nAt [name of the venue]\n[full address]\n\nPlease grace the occasion and bless the couple.\n\nRSVP\n[name], [mobile number]\n\nWith best compliments from\nall relatives and friends of the Agarwal family",
          meaning: "From the bride's parents, with the grandparents named first. For the groom's card, change the two families over.",
        },
        {
          label: "Complete card, modern",
          text: "Kavya & Nikhil\nare getting married!\n\nIt began with a shared cab and a wrong turn.\nIt continues with a wedding, and we want you there.\n\nMehendi: [day], [time], [place]\nSangeet: [day], [time], [place]\nWedding: [day, date], [time], [place]\n\nWear: something you can dance in\nBring: your appetite\n\nTell us by [date] if you can make it.\nMessage [name] on [mobile number].\n\nSee you there,\nKavya, Nikhil and two very excited families",
          meaning: "From the couple. Replace the cab story with one true line about how you met.",
        },
      ],
    },
  ],

  hindi: [
    {
      h: "शादी के कार्ड में सबसे ऊपर क्या लिखें? (Opening lines)",
      note: "Many Hindu families begin with Lord Ganesha's name, then remember the family deity and the elders. One line is enough.",
      lines: [
        { label: "Ganesh vandana", text: "॥ श्री गणेशाय नमः ॥", meaning: "Salutations to Lord Ganesha." },
        { label: "Shloka", text: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥", meaning: "O Lord with the curved trunk and mighty form, bright as ten million suns, keep all my work free of obstacles, always. (Sanskrit, a prayer to Lord Ganesha.)" },
        { label: "Family deity and elders", text: "कुलदेवी माँ की असीम कृपा एवं बड़ों के आशीर्वाद से", meaning: "With the boundless grace of our family goddess and the blessings of our elders." },
      ],
    },
    {
      h: "लड़की की शादी के कार्ड में क्या लिखें? (From the bride's side)",
      note: "Many families write सौ.कां. (सौभाग्यकांक्षिणी) before the bride's name and चि. (चिरंजीव) before the groom's. Parents take श्रीमती and श्री. सुपौत्री is a son's daughter; a daughter's daughter is दौहित्री.",
      lines: [
        { label: "Formal, from the parents", text: "श्रीमती सुनीता एवं श्री राजेश अग्रवाल\nअपनी सुपुत्री\nसौ.कां. काव्या\nसंग\nचि. निखिल\n(सुपुत्र श्रीमती अंजलि एवं श्री महेश मिश्रा)\nके शुभ विवाह में आपको सपरिवार सादर आमंत्रित करते हैं।", meaning: "Smt. Sunita and Shri Rajesh Agarwal respectfully invite you and your family to the wedding of their daughter Kavya with Nikhil, son of Smt. Anjali and Shri Mahesh Mishra." },
        { label: "From the grandparents", text: "श्रीमती कमला एवं श्री रामप्रसाद अग्रवाल अपनी सुपौत्री सौ.कां. काव्या के विवाह में पधारने का आपसे सविनय आग्रह करते हैं।", meaning: "Smt. Kamla and Shri Ramprasad Agarwal humbly request you to come to the wedding of their granddaughter Kavya." },
        { label: "Warm", text: "हमारी लाडली बिटिया काव्या की शादी है। आइए, उसे अपने स्नेह और आशीर्वाद के साथ विदा कीजिए।", meaning: "Our darling daughter Kavya is getting married. Come and send her off with your love and blessings." },
      ],
    },
    {
      h: "लड़के की शादी के कार्ड में क्या लिखें? (From the groom's side)",
      note: "For a parent or grandparent who has passed away, add स्व. (short for स्वर्गीय, \"the late\") before the name: स्व. श्री for a man, स्व. श्रीमती for a woman.",
      lines: [
        { label: "Formal, from the parents", text: "श्रीमती अंजलि एवं श्री महेश मिश्रा के सुपुत्र चि. निखिल एवं सौ.कां. काव्या के मंगल परिणय की शुभ बेला पर आप सपरिवार पधारकर वर-वधू को आशीर्वाद दें।", meaning: "At the auspicious hour of the marriage of Nikhil, son of Smt. Anjali and Shri Mahesh Mishra, and Kavya, please come with your family and bless the couple." },
        { label: "Baraat", text: "चि. निखिल की बारात में सम्मिलित होकर हमारी खुशियाँ बढ़ाइए।\nबारात प्रस्थान: [स्थान] से, सायं [समय] बजे", meaning: "Join Nikhil's baraat and add to our happiness. The baraat leaves from [place] at [time] in the evening." },
      ],
    },
    {
      h: "दूल्हा-दुल्हन या दोनों परिवार मिलकर क्या लिखें? (From the couple or both families)",
      lines: [
        { label: "From the couple", text: "माता-पिता के आशीर्वाद से हम, काव्या और निखिल, जीवन का नया सफ़र शुरू कर रहे हैं। इस दिन आप हमारे साथ हों, यही हमारी इच्छा है।", meaning: "With our parents' blessings we, Kavya and Nikhil, are beginning a new journey in life. Our wish is to have you with us on this day." },
        { label: "From the couple, light", text: "सात फेरे, सात वचन और आप सबका साथ।\nहमारी शादी में ज़रूर आइए!\nकाव्या और निखिल", meaning: "Seven pheras, seven vows and all of you beside us. Do come to our wedding! Kavya and Nikhil." },
        { label: "From both families", text: "अग्रवाल एवं मिश्रा परिवार अपने बच्चों काव्या और निखिल के विवाह की खुशी में आपको सस्नेह निमंत्रण देते हैं।", meaning: "The Agarwal and Mishra families, in the joy of their children Kavya and Nikhil's wedding, invite you with affection." },
        { label: "From both families, formal", text: "दो परिवारों के इस मंगल मिलन के आप साक्षी बनें, यही हमारा विनम्र अनुरोध है।", meaning: "It is our humble request that you be a witness to this happy union of two families." },
      ],
    },
    {
      h: "शुभ मुहूर्त, तारीख और विवाह स्थल कैसे लिखें? (Muhurat, date and venue)",
      note: "प्रातः is morning, दोपहर is afternoon, सायं is evening and रात्रि is night. Fill in the parts in square brackets.",
      lines: [
        { label: "Muhurat", text: "शुभ विवाह: [दिन], दिनांक [तारीख]\nपाणिग्रहण संस्कार का शुभ मुहूर्त: रात्रि [समय] बजे", meaning: "Wedding: [day], [date]. The auspicious time for the marriage rites: [time] at night." },
        { label: "Hindu calendar date", text: "तिथि: [मास] [शुक्ल/कृष्ण] पक्ष [तिथि], विक्रम संवत् [वर्ष]", meaning: "Tithi: [month], [bright/dark] fortnight, [lunar day], Vikram Samvat [year]. Ask your family's priest, or copy it from a panchang." },
        { label: "Order of the evening", text: "मांगलिक कार्यक्रम\nबारात आगमन: सायं [समय] बजे\nजयमाला: रात्रि [समय] बजे\nप्रीतिभोज: रात्रि [समय] बजे से\nफेरे: रात्रि [समय] बजे\nविदाई: प्रातः [समय] बजे", meaning: "Programme. Baraat arrives in the evening, jaimala (garlands), dinner, pheras at night, vidaai in the morning, each with its time." },
        { label: "Venue", text: "विवाह स्थल: [स्थान का नाम], [पूरा पता]\n[पहचान की जगह] के पास", meaning: "Wedding venue: [name], [full address], near [landmark]." },
      ],
    },
    {
      h: "हल्दी, मेहंदी, संगीत, सगाई और रिसेप्शन के लिए क्या लिखें? (Each function)",
      lines: [
        { label: "Haldi", text: "पीले रंग में सजकर आइए, काव्या को हल्दी लगाइए और हमारे साथ शगुन के गीत गाइए।", meaning: "Come dressed in yellow, put haldi on Kavya and sing the shagun songs with us." },
        { label: "Mehendi", text: "मेहंदी की खुशबू, ढोलक की थाप और अपनों का साथ।\nकाव्या की मेहंदी में आपका इंतज़ार रहेगा।", meaning: "The scent of henna, the beat of the dholak and the company of our own people. We will be waiting for you at Kavya's mehendi." },
        { label: "Sangeet", text: "गीत होंगे, नाच होगा, बस आपकी कमी न रहे।\nसंगीत संध्या में ज़रूर पधारें।", meaning: "There will be songs and there will be dancing; only you should not be missing. Do come to the sangeet evening." },
        { label: "Engagement", text: "चि. निखिल एवं सौ.कां. काव्या की सगाई के शुभ अवसर पर पधारकर दोनों को अपना स्नेहाशीष दें।", meaning: "Please come on the happy occasion of Nikhil and Kavya's engagement and give them both your loving blessings." },
        { label: "Reception", text: "नवयुगल के स्वागत में आयोजित आशीर्वाद समारोह में पधारें और हमारे साथ रात्रिभोज करें।", meaning: "Please come to the reception held to welcome the newly-weds, and have dinner with us." },
      ],
    },
    {
      h: "बाल मनुहार में क्या लिखें? (Children's lines)",
      note: "बाल मनुहार is the little ones' own request, usually near the end of the card with the children's names below it. Change बुआ, मामा or दीदी to whatever the children call the bride or groom.",
      lines: [
        { label: "In a child's voice", text: "मेरी बुआ की शादी में ज़लूल-ज़लूल आना!", meaning: "Do, do come to my bua's (father's sister's) wedding! ज़लूल is ज़रूर, \"surely\", the way a small child says it." },
        { label: "Rhyme", text: "हल्दी है, चंदन है, रिश्तों का बंधन है,\nहमारे मामा की शादी में आपका अभिनंदन है।", meaning: "There is haldi, there is sandalwood, there is the bond of family; you are welcome at our mama's (mother's brother's) wedding." },
        { label: "Rhyme for a sister's wedding", text: "ढोल बजेगा, नाचेंगे हम, खाएँगे खूब मिठाई,\nजल्दी आना, देर न करना, दीदी की शादी आई!", meaning: "The dhol will play, we will dance and eat lots of sweets; come early, don't be late, didi's wedding is here!" },
      ],
    },
    {
      h: "कार्ड के अंत में क्या लिखें? (RSVP and closing lines)",
      note: "उत्तरापेक्षी is the Hindi for RSVP. विनीत goes above the hosts' names, and स्वागतोत्सुक above the relatives who will welcome the guests.",
      lines: [
        { label: "RSVP", text: "उत्तरापेक्षी: [नाम], [मोबाइल नंबर]\nकृपया [तारीख] तक बताएँ कि आप कितने लोग पधार रहे हैं।", meaning: "RSVP: [name], [mobile number]. Please tell us by [date] how many of you are coming." },
        { label: "A couplet many cards carry", text: "भेज रहे हैं स्नेह निमंत्रण, प्रियवर तुम्हें बुलाने को,\nहे मानस के राजहंस, तुम भूल न जाना आने को।", meaning: "We send this loving invitation to call you, dear one; O royal swan of Lake Manas, do not forget to come. The wording changes a little from card to card." },
        { label: "No gifts", text: "कृपया कोई उपहार न लाएँ। आप आएँ और हमारे साथ खुशियाँ मनाएँ, यही बहुत है।", meaning: "Please do not bring any gift. That you come and celebrate with us is more than enough." },
        { label: "Names at the end", text: "विनीत: सुनीता एवं राजेश अग्रवाल\nस्वागतोत्सुक: रोहित, पूजा एवं समस्त अग्रवाल परिवार", meaning: "Humbly yours: Sunita and Rajesh Agarwal. Eager to welcome you: Rohit, Pooja and the whole Agarwal family." },
      ],
    },
    {
      h: "शादी के निमंत्रण का पूरा मैटर (Two complete wedding cards in Hindi)",
      note: "The first is from the bride's parents; for the groom's card, change the two families over. The second is from the couple. Many names can be spelled in more than one way in Hindi, so ask each family how they write theirs.",
      lines: [
        {
          label: "Complete card, formal",
          text: "॥ श्री गणेशाय नमः ॥\n\nपरमपिता परमेश्वर की असीम अनुकंपा से\n\nसौ.कां. काव्या\n(सुपौत्री श्रीमती कमला एवं श्री रामप्रसाद अग्रवाल)\n(सुपुत्री श्रीमती सुनीता एवं श्री राजेश अग्रवाल)\n\nसंग\n\nचि. निखिल\n(सुपौत्र श्रीमती शारदा एवं श्री हरिनारायण मिश्रा)\n(सुपुत्र श्रीमती अंजलि एवं श्री महेश मिश्रा)\n\nके शुभ विवाह के मांगलिक अवसर पर\nआप सपरिवार पधारकर\nनवयुगल को अपना शुभाशीष प्रदान करें।\n\nशुभ विवाह: [दिन], दिनांक [तारीख]\nबारात आगमन: सायं [समय] बजे\nप्रीतिभोज: रात्रि [समय] बजे से\nपाणिग्रहण संस्कार: रात्रि [समय] बजे\n\nविवाह स्थल\n[स्थान का नाम]\n[पूरा पता]\n\nविनीत\nसुनीता एवं राजेश अग्रवाल\n\nउत्तरापेक्षी\n[नाम], [मोबाइल नंबर]\n\nस्वागतोत्सुक\nसमस्त अग्रवाल परिवार एवं मित्रगण",
          meaning: "Salutations to Lord Ganesha. By the boundless grace of God, on the auspicious occasion of the wedding of Kavya (granddaughter of Smt. Kamla and Shri Ramprasad Agarwal, daughter of Smt. Sunita and Shri Rajesh Agarwal) with Nikhil (grandson of Smt. Sharda and Shri Harinarayan Mishra, son of Smt. Anjali and Shri Mahesh Mishra), please come with your family and give the couple your blessings. Then the date, the baraat, dinner and marriage rites with their times, the venue, the hosts, the RSVP contact, and the family and friends who will welcome you.",
        },
        {
          label: "Complete card, modern",
          text: "हम शादी कर रहे हैं!\n\nकाव्या और निखिल\n\nपहली मुलाकात से सात फेरों तक का यह सफ़र\nआपके बिना अधूरा है।\n\nहल्दी: [दिन], सुबह [समय] बजे, [स्थान]\nसंगीत: [दिन], शाम [समय] बजे, [स्थान]\nशादी: [दिन], [तारीख], शाम [समय] बजे, [स्थान]\n\nआ रहे हैं न?\n[तारीख] तक [नाम] को बता दीजिए: [मोबाइल नंबर]\n\nमुस्कान साथ लाइए, बाकी इंतज़ाम हमारा।\n\nप्यार सहित,\nकाव्या, निखिल और दोनों परिवार",
          meaning: "We are getting married! Kavya and Nikhil. This journey from our first meeting to the seven pheras is incomplete without you. Haldi, sangeet and wedding, each with its day, time and place. You are coming, aren't you? Tell [name] by [date]. Bring your smile; we will arrange the rest. With love, Kavya, Nikhil and both families.",
        },
      ],
    },
  ],
};
