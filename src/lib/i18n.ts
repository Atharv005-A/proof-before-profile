// Built-in translations for the candidate test. Swap for live Bhashini translation once a key exists.
import type { Language } from "./skillproof.schemas";

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
  ta: "தமிழ்",
};
export const SPEECH_LOCALES: Record<Language, string> = { en: "en-IN", hi: "hi-IN", mr: "mr-IN", ta: "ta-IN" };

export type Strings = {
  introTitle: string;
  introBody: string;
  name: string;
  college: string;
  tier: string;
  tiers: [string, string, string];
  email: string;
  sealedNote: string;
  start: string;
  taskTitle: string;
  taskBrief: string;
  rules: string[];
  example: string;
  listen: string;
  stop: string;
  yourCode: string;
  runTests: string;
  testsPassed: (p: number, t: number) => string;
  explain: string;
  explainHint: string;
  submit: string;
  submitting: string;
  watchTitle: string;
  watchBody: string;
  keystrokes: string;
  corrections: string;
  pastes: string;
  leftWindow: string;
  doneTitle: string;
  doneBody: string;
  viewProof: string;
  myRecords: string;
  copyLink: string;
  copied: string;
};

export const STRINGS: Record<Language, Strings> = {
  en: {
    introTitle: "Show what you can do",
    introBody: "One practical task, about 20 minutes. Employers see your work first and your name last.",
    name: "Full name",
    college: "College",
    tier: "Type of college",
    tiers: ["National institute (IIT, NIT, IIIT, BITS…)", "State or well-known private college", "Local or other college"],
    email: "Email (optional)",
    sealedNote: "These details are sealed. Reviewers and employers see only an anonymous ID until your work is shortlisted.",
    start: "Seal my details and start",
    taskTitle: "Summarise a shop's orders",
    taskBrief:
      "A small shop exports its orders as a list. Write the function summarizeOrders(orders) that returns one entry per customer with their total spend and number of orders.",
    rules: [
      "Each order has a customer, an amount and a status.",
      "Ignore orders whose status is \"cancelled\".",
      "Ignore amounts that are not positive numbers. Numbers written as text, like \"120.50\", still count.",
      "Round each total to 2 decimals.",
      "Sort by highest total first. If totals are equal, sort by customer name A to Z.",
    ],
    example: "Example result",
    listen: "Listen",
    stop: "Stop",
    yourCode: "Your code",
    runTests: "Run tests",
    testsPassed: (p, t) => `${p} of ${t} tests passed`,
    explain: "Explain your approach",
    explainHint: "One or two sentences, in any language.",
    submit: "Submit my work",
    submitting: "Scoring your work…",
    watchTitle: "What we record",
    watchBody: "Typing, pastes and window activity are tracked. Next, review camera, microphone and screen permissions before choosing to start.",
    keystrokes: "Keystrokes",
    corrections: "Corrections",
    pastes: "Pastes",
    leftWindow: "Left window",
    doneTitle: "Your work is in",
    doneBody: "This is your proof-of-work record. Share the link with anyone; it never shows your name or college.",
    viewProof: "Open my proof record",
    myRecords: "All my records",
    copyLink: "Copy link",
    copied: "Link copied",
  },
  hi: {
    introTitle: "दिखाइए कि आप क्या कर सकते हैं",
    introBody: "एक व्यावहारिक काम, लगभग 20 मिनट। कंपनी पहले आपका काम देखती है, नाम सबसे बाद में।",
    name: "पूरा नाम",
    college: "कॉलेज",
    tier: "कॉलेज का प्रकार",
    tiers: ["राष्ट्रीय संस्थान (IIT, NIT, IIIT, BITS…)", "राज्य स्तरीय या प्रसिद्ध निजी कॉलेज", "स्थानीय या अन्य कॉलेज"],
    email: "ईमेल (वैकल्पिक)",
    sealedNote: "ये जानकारी सील रहती है। जब तक आपका काम शॉर्टलिस्ट नहीं होता, समीक्षक और कंपनी केवल एक गुमनाम आईडी देखते हैं।",
    start: "जानकारी सील करें और शुरू करें",
    taskTitle: "दुकान के ऑर्डर का सारांश बनाइए",
    taskBrief:
      "एक छोटी दुकान अपने ऑर्डर एक सूची में देती है। summarizeOrders(orders) फ़ंक्शन लिखिए जो हर ग्राहक के लिए एक प्रविष्टि लौटाए: कुल खर्च और ऑर्डर की संख्या।",
    rules: [
      "हर ऑर्डर में customer, amount और status होता है।",
      "जिन ऑर्डर का status \"cancelled\" है, उन्हें छोड़ दें।",
      "जो amount धनात्मक संख्या नहीं है उसे छोड़ दें। \"120.50\" जैसी टेक्स्ट में लिखी संख्या गिनी जाएगी।",
      "हर कुल राशि को 2 दशमलव तक राउंड करें।",
      "सबसे ज़्यादा कुल राशि पहले रखें। राशि बराबर हो तो ग्राहक के नाम से A से Z क्रम में रखें।",
    ],
    example: "उदाहरण परिणाम",
    listen: "सुनें",
    stop: "रोकें",
    yourCode: "आपका कोड",
    runTests: "टेस्ट चलाएँ",
    testsPassed: (p, t) => `${t} में से ${p} टेस्ट पास`,
    explain: "अपना तरीका समझाइए",
    explainHint: "एक-दो वाक्य, किसी भी भाषा में।",
    submit: "मेरा काम जमा करें",
    submitting: "आपके काम का मूल्यांकन हो रहा है…",
    watchTitle: "हम क्या दर्ज करते हैं",
    watchBody: "टाइपिंग, पेस्ट और विंडो गतिविधि दर्ज होती है। शुरू करने से पहले कैमरा, माइक और स्क्रीन की अनुमतियाँ देखें।",
    keystrokes: "कीस्ट्रोक",
    corrections: "सुधार",
    pastes: "पेस्ट",
    leftWindow: "विंडो छोड़ी",
    doneTitle: "आपका काम जमा हो गया",
    doneBody: "यह आपके काम का प्रमाण है। लिंक किसी से भी साझा करें; इसमें आपका नाम या कॉलेज कभी नहीं दिखता।",
    viewProof: "मेरा प्रमाण खोलें",
    myRecords: "मेरे सभी प्रमाण",
    copyLink: "लिंक कॉपी करें",
    copied: "लिंक कॉपी हो गया",
  },
  mr: {
    introTitle: "तुम्ही काय करू शकता ते दाखवा",
    introBody: "एक प्रत्यक्ष काम, साधारण 20 मिनिटे. कंपनी आधी तुमचे काम पाहते, नाव सर्वात शेवटी.",
    name: "पूर्ण नाव",
    college: "कॉलेज",
    tier: "कॉलेजचा प्रकार",
    tiers: ["राष्ट्रीय संस्था (IIT, NIT, IIIT, BITS…)", "राज्यस्तरीय किंवा नामांकित खाजगी कॉलेज", "स्थानिक किंवा इतर कॉलेज"],
    email: "ईमेल (ऐच्छिक)",
    sealedNote: "ही माहिती सीलबंद राहते. तुमचे काम शॉर्टलिस्ट होईपर्यंत परीक्षक आणि कंपनीला फक्त एक निनावी आयडी दिसतो.",
    start: "माहिती सील करा आणि सुरू करा",
    taskTitle: "दुकानाच्या ऑर्डरचा सारांश तयार करा",
    taskBrief:
      "एक छोटे दुकान आपल्या ऑर्डर यादीच्या स्वरूपात देते. summarizeOrders(orders) हे फंक्शन लिहा, जे प्रत्येक ग्राहकासाठी एक नोंद देईल: एकूण खर्च आणि ऑर्डरची संख्या.",
    rules: [
      "प्रत्येक ऑर्डरमध्ये customer, amount आणि status असते.",
      "ज्या ऑर्डरचा status \"cancelled\" आहे त्या वगळा.",
      "जी amount धन संख्या नाही ती वगळा. \"120.50\" सारखी मजकुरात लिहिलेली संख्या मोजली जाते.",
      "प्रत्येक एकूण रक्कम 2 दशांश स्थानांपर्यंत राउंड करा.",
      "सर्वात जास्त एकूण रक्कम आधी ठेवा. रक्कम समान असल्यास ग्राहकाच्या नावानुसार A ते Z क्रम लावा.",
    ],
    example: "उदाहरण निकाल",
    listen: "ऐका",
    stop: "थांबवा",
    yourCode: "तुमचा कोड",
    runTests: "टेस्ट चालवा",
    testsPassed: (p, t) => `${t} पैकी ${p} टेस्ट पास`,
    explain: "तुमची पद्धत समजावून सांगा",
    explainHint: "एक-दोन वाक्ये, कोणत्याही भाषेत.",
    submit: "माझे काम सादर करा",
    submitting: "तुमच्या कामाचे मूल्यांकन सुरू आहे…",
    watchTitle: "आम्ही काय नोंदवतो",
    watchBody: "टायपिंग, पेस्ट आणि विंडोतील हालचाल नोंदवली जाते. सुरू करण्यापूर्वी कॅमेरा, माइक आणि स्क्रीनच्या परवानग्या तपासा.",
    keystrokes: "कीस्ट्रोक",
    corrections: "दुरुस्त्या",
    pastes: "पेस्ट",
    leftWindow: "विंडो सोडली",
    doneTitle: "तुमचे काम जमा झाले",
    doneBody: "हा तुमच्या कामाचा पुरावा आहे. लिंक कोणाशीही शेअर करा; यात तुमचे नाव किंवा कॉलेज कधीच दिसत नाही.",
    viewProof: "माझा पुरावा उघडा",
    myRecords: "माझे सर्व पुरावे",
    copyLink: "लिंक कॉपी करा",
    copied: "लिंक कॉपी झाली",
  },
  ta: {
    introTitle: "உங்களால் என்ன முடியும் என்று காட்டுங்கள்",
    introBody: "ஒரு நடைமுறைப் பணி, சுமார் 20 நிமிடங்கள். நிறுவனம் முதலில் உங்கள் வேலையைப் பார்க்கும்; பெயர் கடைசியில்தான்.",
    name: "முழுப் பெயர்",
    college: "கல்லூரி",
    tier: "கல்லூரியின் வகை",
    tiers: ["தேசிய நிறுவனம் (IIT, NIT, IIIT, BITS…)", "மாநில அல்லது பிரபல தனியார் கல்லூரி", "உள்ளூர் அல்லது பிற கல்லூரி"],
    email: "மின்னஞ்சல் (விருப்பம்)",
    sealedNote: "இந்த விவரங்கள் முத்திரையிடப்படும். உங்கள் வேலை தேர்வுப் பட்டியலில் சேரும் வரை மதிப்பீட்டாளரும் நிறுவனமும் ஒரு அடையாளமற்ற எண்ணை மட்டுமே பார்ப்பார்கள்.",
    start: "விவரங்களை முத்திரையிட்டுத் தொடங்கு",
    taskTitle: "கடையின் ஆர்டர்களைச் சுருக்குங்கள்",
    taskBrief:
      "ஒரு சிறிய கடை தன் ஆர்டர்களை ஒரு பட்டியலாகத் தருகிறது. summarizeOrders(orders) என்ற செயல்பாட்டை எழுதுங்கள்; அது ஒவ்வொரு வாடிக்கையாளருக்கும் மொத்தச் செலவு மற்றும் ஆர்டர் எண்ணிக்கையுடன் ஒரு பதிவைத் தர வேண்டும்.",
    rules: [
      "ஒவ்வொரு ஆர்டரிலும் customer, amount, status உள்ளன.",
      "status \"cancelled\" ஆக உள்ள ஆர்டர்களைத் தவிர்க்கவும்.",
      "நேர்மறை எண் அல்லாத amount-ஐத் தவிர்க்கவும். \"120.50\" போல உரையாக எழுதப்பட்ட எண்கள் கணக்கில் வரும்.",
      "ஒவ்வொரு மொத்தத்தையும் 2 தசம இடங்களுக்கு முழுமைப்படுத்தவும்.",
      "அதிக மொத்தம் முதலில் வர வேண்டும். மொத்தம் சமமானால் வாடிக்கையாளர் பெயரின்படி A முதல் Z வரை வரிசைப்படுத்தவும்.",
    ],
    example: "எடுத்துக்காட்டு முடிவு",
    listen: "கேளுங்கள்",
    stop: "நிறுத்து",
    yourCode: "உங்கள் குறியீடு",
    runTests: "சோதனைகளை இயக்கு",
    testsPassed: (p, t) => `${t} சோதனைகளில் ${p} தேர்ச்சி`,
    explain: "உங்கள் அணுகுமுறையை விளக்குங்கள்",
    explainHint: "ஒன்று அல்லது இரண்டு வாக்கியங்கள், எந்த மொழியிலும்.",
    submit: "என் வேலையைச் சமர்ப்பி",
    submitting: "உங்கள் வேலை மதிப்பிடப்படுகிறது…",
    watchTitle: "நாங்கள் பதிவு செய்வது",
    watchBody: "தட்டச்சு, ஒட்டுதல் மற்றும் சாளரச் செயல்பாடு பதிவு செய்யப்படும். தொடங்கும் முன் கேமரா, மைக்ரோஃபோன் மற்றும் திரை அனுமதிகளைப் பார்க்கவும்.",
    keystrokes: "விசை அழுத்தங்கள்",
    corrections: "திருத்தங்கள்",
    pastes: "ஒட்டுதல்கள்",
    leftWindow: "சாளரத்தை விட்டது",
    doneTitle: "உங்கள் வேலை சமர்ப்பிக்கப்பட்டது",
    doneBody: "இது உங்கள் வேலைக்கான சான்று. இணைப்பை யாருடனும் பகிரலாம்; இதில் உங்கள் பெயரோ கல்லூரியோ ஒருபோதும் தெரியாது.",
    viewProof: "என் சான்றைத் திற",
    myRecords: "என் சான்றுகள் அனைத்தும்",
    copyLink: "இணைப்பை நகலெடு",
    copied: "இணைப்பு நகலெடுக்கப்பட்டது",
  },
};
