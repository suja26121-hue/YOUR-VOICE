// Grounded Q&A engine: answers ONLY from the confirmed prescription.
// Never gives medical advice. Out-of-scope questions are referred to the doctor.

const OUT_OF_SCOPE_PATTERNS = [
  /side\s*effect/i, /பக்க\s*விளைவு/i, /साइड\s*इफेक्ट/i, /दुष्प्रभाव/i,
  /can\s*i\s*stop/i, /stop\s*taking/i, /நிறுத்த/i, /நிறுத்தலாமா/i, /बंद\s*कर/i,
  /change\s*dose/i, /increase|decrease/i, /அளவை\s*மாற்ற/i, /கூட்டலாமா|குறைக்கலாமா/i,
  /new\s*medicine/i, /another\s*medicine/i, /புதிய\s*மருந்து/i, /வேறு\s*மருந்து/i, /दूसरी\s*दवा/i,
  /allergy|dizzy|vomit|rash|pregnant|alcohol/i,
  /மயக்கம்|வாந்தி|அலர்ஜி/i,
];

const OUT_OF_SCOPE_MSG = {
  'ta-IN': 'இதற்கு உங்கள் மருத்துவரிடம் கேளுங்கள்.',
  'hi-IN': 'कृपया इसके लिए अपने डॉक्टर से पूछें।',
  'te-IN': 'దయచేసి దీని కోసం మీ డాక్టర్‌ను అడగండి.',
  'bn-IN': 'দয়া করে এর জন্য আপনার ডাক্তারকে জিজ্ঞাসা করুন।',
  'en-IN': 'Please ask your doctor about this.',
};

const COLOUR_ALIASES = {
  white: ['white', 'வெள்ளை', 'सफेद', 'తెలుపు', 'সাদা'],
  yellow: ['yellow', 'மஞ்சள்', 'पीली', 'पीला', 'పసుపు', 'হলুদ'],
  blue: ['blue', 'நீலம்', 'நீல', 'नीली', 'नीला', 'నీలం', 'নীল'],
  red: ['red', 'சிவப்பு', 'लाल', 'ఎరుపు', 'লাল'],
  green: ['green', 'பச்சை', 'हरी', 'हरा', 'ఆకుపచ్చ', 'সবুজ'],
  pink: ['pink', 'இளஞ்சிவப்பு', 'ரோஸ்', 'गुलाबी', 'గులాబీ', 'গোলাপি'],
  orange: ['orange', 'ஆரஞ்சு', 'नारंगी', 'నారింజ', 'কমলা'],
};

const PHRASES = {
  'ta-IN': {
    morning: 'காலை',
    afternoon: 'மதியம்',
    night: 'இரவு',
    after_food: 'சாப்பிட்ட பிறகு',
    before_food: 'சாப்பாட்டுக்கு முன்',
    days: (n) => `${n} நாட்கள்`,
    take: 'சாப்பிட வேண்டும்',
    unclear: 'மன்னிக்கவும், கேள்வி தெளிவாக இல்லை. மீண்டும் கேளுங்கள் அல்லது கீழே உள்ள மருந்தைத் தட்டவும்.',
    notFoundColour: 'இந்த நிறத்தில் எந்த மருந்தும் மருந்துச்சீட்டில் இல்லை.',
  },
  'hi-IN': {
    morning: 'सुबह',
    afternoon: 'दोपहर',
    night: 'रात',
    after_food: 'खाने के बाद',
    before_food: 'खाने से पहले',
    days: (n) => `${n} दिन`,
    take: 'लेना है',
    unclear: 'माफ कीजिए, सवाल स्पष्ट नहीं है। कृपया दोबारा पूछें या नीचे दी गई दवा चुनें।',
    notFoundColour: 'इस रंग की कोई दवा पर्चे में नहीं है।',
  },
  'te-IN': {
    morning: 'ఉదయం',
    afternoon: 'మధ్యాహ్నం',
    night: 'రాత్రి',
    after_food: 'భోజనం తర్వాత',
    before_food: 'భోజనానికి ముందు',
    days: (n) => `${n} రోజులు`,
    take: 'వేసుకోవాలి',
    unclear: 'క్షమించండి, ప్రశ్న స్పష్టంగా లేదు. దయచేసి మళ్లీ అడగండి.',
    notFoundColour: 'ఈ రంగు మందు ప్రిస్క్రిప్షన్‌లో లేదు.',
  },
  'bn-IN': {
    morning: 'সকালে',
    afternoon: 'দুপুরে',
    night: 'রাতে',
    after_food: 'খাওয়ার পরে',
    before_food: 'খাওয়ার আগে',
    days: (n) => `${n} দিন`,
    take: 'খেতে হবে',
    unclear: 'দুঃখিত, প্রশ্নটি স্পষ্ট নয়। অনুগ্রহ করে আবার জিজ্ঞাসা করুন।',
    notFoundColour: 'এই রঙের কোনো ওষুধ প্রেসক্রিপশনে নেই।',
  },
  'en-IN': {
    morning: 'morning',
    afternoon: 'afternoon',
    night: 'night',
    after_food: 'after food',
    before_food: 'before food',
    days: (n) => `${n} days`,
    take: 'to be taken',
    unclear: 'Sorry, I did not understand the question. Please ask again or tap a medicine button.',
    notFoundColour: 'No medicine of that colour is in this prescription.',
  },
};

function getPhrasePack(lang) {
  return PHRASES[lang] || PHRASES['en-IN'];
}

function formatMedicineAnswer(med, intent, lang) {
  const p = getPhrasePack(lang);
  const times = [];
  if (med.frequency?.morning > 0) times.push(`${p.morning} (${med.frequency.morning})`);
  if (med.frequency?.afternoon > 0) times.push(`${p.afternoon} (${med.frequency.afternoon})`);
  if (med.frequency?.night > 0) times.push(`${p.night} (${med.frequency.night})`);
  const timeStr = times.join(', ');
  const foodStr = med.timing === 'before_food' ? p.before_food : p.after_food;
  const daysStr = med.durationDays ? p.days(med.durationDays) : '';
  const header = `${med.name} ${med.strength || ''}`.trim();

  if (intent === 'days') {
    return `${header}: ${daysStr}.`;
  }
  if (intent === 'food') {
    return `${header}: ${foodStr}.`;
  }
  if (intent === 'when') {
    return `${header}: ${timeStr}, ${foodStr}${daysStr ? `, ${daysStr}` : ''}.`;
  }
  return `${header} (${med.dose || '1 tablet'}): ${timeStr}, ${foodStr}${daysStr ? `, ${daysStr}` : ''}.`;
}

export function answerQuestion(prescription, question, lang = 'ta-IN') {
  const q = (question || '').trim();
  const p = getPhrasePack(lang);

  if (!q) {
    return { outOfScope: false, unclear: true, answer: p.unclear };
  }

  // 1. Out-of-scope check
  if (OUT_OF_SCOPE_PATTERNS.some((re) => re.test(q))) {
    return {
      outOfScope: true,
      unclear: false,
      answer: OUT_OF_SCOPE_MSG[lang] || OUT_OF_SCOPE_MSG['en-IN'],
    };
  }

  const qLower = q.toLowerCase();

  // 2. Detect intent
  let intent = 'general';
  if (/(?:எத்தனை\s*நாள்|எத்தனை\s*நாட்கள்|how\s*many\s*days|days|duration|कितने\s*दिन)/i.test(qLower)) {
    intent = 'days';
  } else if (/(?:சாப்பாட்டுக்கு|சாப்பிட்ட|before\s*food|after\s*food|with\s*food|empty\s*stomach|खाने)/i.test(qLower)) {
    intent = 'food';
  } else if (/(?:எப்போ|எப்போது|எந்த\s*நேரம்|when|what\s*time|morning|night|कब|समय)/i.test(qLower)) {
    intent = 'when';
  } else if (/(?:எந்த\s*மாத்திரை|which\s*medicine|what\s*medicine|कौन\s*सी\s*दवा)/i.test(qLower)) {
    intent = 'which';
  }

  // 3. Match medicine by name
  let matchedMeds = prescription.medicines.filter((m) =>
    qLower.includes(m.name.toLowerCase()) ||
    qLower.includes(m.name.toLowerCase().split(' ')[0])
  );

  // 4. Match medicine by colour
  let askedColour = null;
  for (const [colourKey, tokens] of Object.entries(COLOUR_ALIASES)) {
    if (tokens.some((t) => qLower.includes(t.toLowerCase()))) {
      askedColour = colourKey;
      break;
    }
  }

  if (matchedMeds.length === 0 && askedColour) {
    matchedMeds = prescription.medicines.filter(
      (m) => (m.colour || '').toLowerCase() === askedColour
    );
    if (matchedMeds.length === 0) {
      return { outOfScope: false, unclear: false, answer: p.notFoundColour };
    }
  }

  // 5. If no specific medicine mentioned, but intent is clear (when/days/food/which)
  if (matchedMeds.length === 0) {
    if (intent === 'general') {
      return { outOfScope: false, unclear: true, answer: p.unclear };
    }
    matchedMeds = prescription.medicines;
  }

  const lines = matchedMeds.map((m) => formatMedicineAnswer(m, intent, lang));
  return {
    outOfScope: false,
    unclear: false,
    answer: lines.join(' '),
    matchedMedicines: matchedMeds.map((m) => m.name),
  };
}
