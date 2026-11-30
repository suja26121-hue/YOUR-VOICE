// Built-in catalog of ~80 common Indian medicines with Tamil/Hindi transliterations
// and Levenshtein fuzzy matching.

export const INDIAN_DRUGS = [
  { name: 'Metformin', defaultStrength: '500mg', aliases: ['மெட்ஃபார்மின்', 'மெட்பார்மின்', 'मेटफॉर्मिन', 'metformine'] },
  { name: 'Amlodipine', defaultStrength: '5mg', aliases: ['அம்லோடிபின்', 'ஆம்லோடிபைன்', 'एम्लोडिपिन'] },
  { name: 'Atorvastatin', defaultStrength: '10mg', aliases: ['அடோர்வாஸ்டாடின்', 'अटोरवास्टेटिन'] },
  { name: 'Telmisartan', defaultStrength: '40mg', aliases: ['டெல்மிசார்டன்', 'टेल्मिसार्टन'] },
  { name: 'Paracetamol', defaultStrength: '500mg', aliases: ['பாராசிட்டமால்', 'பாரசிட்டமால்', 'पेरासिटामोल', 'पैरासिटामोल', 'pcm', 'crocin'] },
  { name: 'Dolo 650', defaultStrength: '650mg', aliases: ['டோலோ 650', 'டோலோ', 'डोलो 650', 'डोलो', 'dolo'] },
  { name: 'Pantoprazole', defaultStrength: '40mg', aliases: ['பான்டோப்ரஸோல்', 'பேன்டோப்ரசோல்', 'पैंटोप्राजोल', 'pan 40', 'pan-40', 'pantocid'] },
  { name: 'Aspirin', defaultStrength: '75mg', aliases: ['ஆஸ்பிரின்', 'एस्पिरिन', 'ecosprin'] },
  { name: 'Losartan', defaultStrength: '50mg', aliases: ['லோசார்டன்', 'लोसार्टन'] },
  { name: 'Glimepiride', defaultStrength: '2mg', aliases: ['கிளிமெபிரைடு', 'ग्लिमेपिराइड', 'amaryl'] },
  { name: 'Levothyroxine', defaultStrength: '50mcg', aliases: ['லெவோதைராக்ஸின்', 'लेवोथायरोक्सिन', 'thyronorm', 'eltroxin'] },
  { name: 'Azithromycin', defaultStrength: '500mg', aliases: ['அசித்ரோமைசின்', 'एज़िथ्रोमाइसिन', 'azithral', 'azee'] },
  { name: 'Cetirizine', defaultStrength: '10mg', aliases: ['செட்டிரிசின்', 'सेटिरिज़िन', 'okacet', 'cetzine'] },
  { name: 'Amoxicillin', defaultStrength: '500mg', aliases: ['அமாக்சிசிலின்', 'एमोक्सिसिलिन', 'mox'] },
  { name: 'Omeprazole', defaultStrength: '20mg', aliases: ['ஒமேப்ரஸோல்', 'ओमेप्राजोल', 'omez'] },
  { name: 'Rabeprazole', defaultStrength: '20mg', aliases: ['ராபெப்ரஸோல்', 'रैबेप्राजोल', 'razo'] },
  { name: 'Esomeprazole', defaultStrength: '40mg', aliases: ['எசோமெப்ரஸோல்', 'एसोमेप्राजोल'] },
  { name: 'Domperidone', defaultStrength: '10mg', aliases: ['டோம்பெரிடோன்', 'डोमपेरिडोन', 'domstal'] },
  { name: 'Ondansetron', defaultStrength: '4mg', aliases: ['ஒன்டான்செட்ரான்', 'ऑनडैनसेट्रॉन', 'emeset'] },
  { name: 'Metoprolol', defaultStrength: '25mg', aliases: ['மெட்டோப்ரோலால்', 'मेटोप्रोलोल'] },
  { name: 'Atenolol', defaultStrength: '50mg', aliases: ['அடெனோலால்', 'एटेनोलोल'] },
  { name: 'Bisoprolol', defaultStrength: '5mg', aliases: ['பிசோப்ரோலால்', 'बिसोप्रोलोल'] },
  { name: 'Ramipril', defaultStrength: '5mg', aliases: ['ராமிப்ரில்', 'रैमीप्रिल'] },
  { name: 'Enalapril', defaultStrength: '5mg', aliases: ['எனலாப்ரில்', 'एनालाप्रिल'] },
  { name: 'Furosemide', defaultStrength: '40mg', aliases: ['ஃபியூரோசெமைடு', 'फ्यूरोसेमाइड', 'lasix'] },
  { name: 'Spironolactone', defaultStrength: '25mg', aliases: ['ஸ்பைரோனோலாக்டோன்', 'स्पिरोनोलैक्टोन'] },
  { name: 'Clopidogrel', defaultStrength: '75mg', aliases: ['குளோபிடோக்ரெல்', 'क्लोपिडोग्रेल', 'plavix'] },
  { name: 'Rosuvastatin', defaultStrength: '10mg', aliases: ['ரோசுவாஸ்டாடின்', 'रोसुवास्टेटिन'] },
  { name: 'Sitagliptin', defaultStrength: '100mg', aliases: ['சிட்டாகிளிப்டின்', 'सिटाग्लिप्टिन'] },
  { name: 'Vildagliptin', defaultStrength: '50mg', aliases: ['வில்டாகிளிப்டின்', 'विल्डाग्लिप्टिन'] },
  { name: 'Teneligliptin', defaultStrength: '20mg', aliases: ['டெனெலிகிளிப்டின்', 'टेनेलिग्लिप्टिन'] },
  { name: 'Empagliflozin', defaultStrength: '10mg', aliases: ['எம்பாகிளிஃப்ளோசின்', 'एम्पाग्लिफ्लोज़िन'] },
  { name: 'Dapagliflozin', defaultStrength: '10mg', aliases: ['டபாகிளிஃப்ளோசின்', 'डापाग्लिफ्लोज़िन'] },
  { name: 'Gliclazide', defaultStrength: '80mg', aliases: ['கிளிக்லசைடு', 'ग्लिक्लाजाइड'] },
  { name: 'Voglibose', defaultStrength: '0.2mg', aliases: ['வோக்லிபோஸ்', 'वोग्लिबोस'] },
  { name: 'Insulin Glargine', defaultStrength: '100IU', aliases: ['இன்சுலின்', 'इंसुलिन', 'lantus'] },
  { name: 'Montelukast', defaultStrength: '10mg', aliases: ['மான்டெலுகாஸ்ட்', 'मोंटेलुकास्ट', 'montair'] },
  { name: 'Levocetirizine', defaultStrength: '5mg', aliases: ['லெவோசெட்டிரிசின்', 'लेवोसेटिरिज़िन'] },
  { name: 'Fexofenadine', defaultStrength: '120mg', aliases: ['ஃபெக்ஸோஃபெனாடின்', 'फेक्सोफेनाडाइन', 'allegra'] },
  { name: 'Salbutamol', defaultStrength: '4mg', aliases: ['சால்புட்டமால்', 'साल्बुटामोल', 'asthalin'] },
  { name: 'Budesonide', defaultStrength: '200mcg', aliases: ['புடெசோனைடு', 'बुडेसोनाइड'] },
  { name: 'Ambroxol', defaultStrength: '30mg', aliases: ['ஆம்ப்ராக்ஸால்', 'एम्ब्रॉक्सोल'] },
  { name: 'Guaifenesin', defaultStrength: '100mg', aliases: ['குவைஃபெனெசின்'] },
  { name: 'Dextromethorphan', defaultStrength: '10mg', aliases: ['டெக்ஸ்ட்ரோமெதார்பன்'] },
  { name: 'Ibuprofen', defaultStrength: '400mg', aliases: ['ஐபுப்ரோஃபென்', 'इबुप्रोफेन', 'brufen'] },
  { name: 'Diclofenac', defaultStrength: '50mg', aliases: ['டைக்ளோஃபெனாக்', 'डाइक्लोफेनाक', 'voveran'] },
  { name: 'Aceclofenac', defaultStrength: '100mg', aliases: ['அசெக்ளோஃபெனாக்', 'एसिक्लोफेनाक', 'zerodol'] },
  { name: 'Naproxen', defaultStrength: '500mg', aliases: ['நாப்ராக்ஸென்', 'नेप्रोक्सन'] },
  { name: 'Tramadol', defaultStrength: '50mg', aliases: ['ட்ரமடோல்', 'ट्रामाडोल'] },
  { name: 'Gabapentin', defaultStrength: '300mg', aliases: ['காபாபென்டின்', 'गैबापेंटिन'] },
  { name: 'Pregabalin', defaultStrength: '75mg', aliases: ['பிரிகாபாலின்', 'प्रीगैबलिन'] },
  { name: 'Methylcobalamin', defaultStrength: '1500mcg', aliases: ['மெதில்கோபாலமின்', 'मेथिलकोबालामिन'] },
  { name: 'Vitamin D3', defaultStrength: '60000IU', aliases: ['வைட்டமின் டி3', 'विटामिन डी3', 'cholecalciferol'] },
  { name: 'Calcium Carbonate', defaultStrength: '500mg', aliases: ['கால்சியம்', 'कैल्शियम', 'shelcal'] },
  { name: 'Ferrous Sulfate', defaultStrength: '200mg', aliases: ['இரும்புச்சத்து', 'आयरन', 'iron'] },
  { name: 'Folic Acid', defaultStrength: '5mg', aliases: ['ஃபோலிக் ஆசிட்', 'फोलिक एसिड'] },
  { name: 'B-Complex', defaultStrength: '1tab', aliases: ['பி காம்ப்ளக்ஸ்', 'becosules'] },
  { name: 'Cefixime', defaultStrength: '200mg', aliases: ['செஃபிக்ஸிம்', 'सेफिक्सिम', 'taxim'] },
  { name: 'Ciprofloxacin', defaultStrength: '500mg', aliases: ['சிப்ரோஃப்ளோக்சசின்', 'सिप्रोफ्लोक्सासिन', 'ciplox'] },
  { name: 'Levofloxacin', defaultStrength: '500mg', aliases: ['லெவோஃப்ளோக்சசின்', 'लेवोफ्लोक्सासिन'] },
  { name: 'Ofloxacin', defaultStrength: '200mg', aliases: ['ஓஃப்ளோக்சசின்', 'ओफ्लोक्सासिन'] },
  { name: 'Metronidazole', defaultStrength: '400mg', aliases: ['மெட்ரோனிடஸோல்', 'मेट्रोनिडाज़ोल', 'flagyl'] },
  { name: 'Albendazole', defaultStrength: '400mg', aliases: ['அல்பெண்டஸோல்', 'एल्बेंडाजोल'] },
  { name: 'Fluconazole', defaultStrength: '150mg', aliases: ['ஃப்ளூகோனஸோல்', 'फ्लुकोनाज़ोल'] },
  { name: 'Acyclovir', defaultStrength: '400mg', aliases: ['அசைக்ளோவிர்', 'एसाइक्लोविर'] },
  { name: 'Prednisolone', defaultStrength: '10mg', aliases: ['பிரெட்னிசோலோன்', 'प्रेडनिसोलोन', 'wysolone'] },
  { name: 'Deflazacort', defaultStrength: '6mg', aliases: ['டெஃப்லாஸாகார்ட்'] },
  { name: 'Hydroxychloroquine', defaultStrength: '200mg', aliases: ['ஹைட்ராக்சிகுளோரோகுயின்'] },
  { name: 'Allopurinol', defaultStrength: '100mg', aliases: ['அலோபியூரினால்', 'एलोप्यूरिनॉल'] },
  { name: 'Tamsulosin', defaultStrength: '0.4mg', aliases: ['டாம்சுலோசின்', 'टैमसुलोसिन'] },
  { name: 'Finasteride', defaultStrength: '5mg', aliases: ['ஃபினாஸ்டெரைடு'] },
  { name: 'Sertraline', defaultStrength: '50mg', aliases: ['செர்ட்ராலைன்', 'सर्ट्रालाइन'] },
  { name: 'Escitalopram', defaultStrength: '10mg', aliases: ['எஸ்சிட்டலோபிராம்', 'एस्सिटालोप्राम'] },
  { name: 'Alprazolam', defaultStrength: '0.5mg', aliases: ['அல்ப்ராசோலம்', 'अल्प्राजोलम'] },
  { name: 'Clonazepam', defaultStrength: '0.5mg', aliases: ['குளோனாஸெபம்', 'क्लोनाज़ेपम'] },
  { name: 'Zolpidem', defaultStrength: '10mg', aliases: ['ஸோல்பிடெம்'] },
  { name: 'Ranitidine', defaultStrength: '150mg', aliases: ['ரானிடிடின்', 'रैनिटिडिन'] },
  { name: 'Sucralfate', defaultStrength: '1000mg', aliases: ['சுக்ரால்ஃபேட்'] },
  { name: 'ORS', defaultStrength: '1 sachet', aliases: ['ஓஆர்எஸ்', 'ओआरएस', 'electral'] },
  { name: 'Azelaic Acid', defaultStrength: '10%', aliases: [] },
  { name: 'Calcitriol', defaultStrength: '0.25mcg', aliases: ['கால்சிட்ரியால்'] },
];

// Basic Tamil & Devanagari to Latin phonetic transliteration for unknown spellings
const TAMIL_TRANSLIT = {
  'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ee', 'உ': 'u', 'ஊ': 'oo',
  'எ': 'e', 'ஏ': 'e', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'o', 'ஔ': 'au',
  'க': 'k', 'ங': 'ng', 'ச': 's', 'ஜ': 'j', 'ஞ': 'nj', 'ட': 't',
  'ண': 'n', 'த': 't', 'ந': 'n', 'ன': 'n', 'ப': 'p', 'ம': 'm',
  'ய': 'y', 'ர': 'r', 'ற': 'r', 'ல': 'l', 'ள': 'l', 'ழ': 'zh',
  'வ': 'v', 'ஷ': 'sh', 'ஸ': 's', 'ஹ': 'h', 'ஃப': 'f',
  'ா': 'a', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo',
  'ெ': 'e', 'ே': 'e', 'ை': 'ai', 'ொ': 'o', 'ோ': 'o', 'ௌ': 'au',
  '்': '',
};

const HINDI_TRANSLIT = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'च': 'ch', 'छ': 'chh',
  'ज': 'j', 'झ': 'jh', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh',
  'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y',
  'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', '्': '', 'ं': 'n',
};

export function transliterateToLatin(input) {
  if (!input) return '';
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const two = input.slice(i, i + 2);
    if (TAMIL_TRANSLIT[two] !== undefined) {
      out += TAMIL_TRANSLIT[two];
      i++;
      continue;
    }
    const ch = input[i];
    if (TAMIL_TRANSLIT[ch] !== undefined) {
      out += TAMIL_TRANSLIT[ch];
    } else if (HINDI_TRANSLIT[ch] !== undefined) {
      out += HINDI_TRANSLIT[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

export function levenshtein(a, b) {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Match a candidate drug string against INDIAN_DRUGS.
 * Exact match (or exact alias/transliteration) -> { exact: true, name, defaultStrength, suggestions: [] }.
 * Fuzzy match -> { exact: false, name: null, suggestions: [top 3] }.
 */
export function matchDrugName(rawCandidate) {
  if (!rawCandidate || typeof rawCandidate !== 'string') {
    return { exact: false, name: null, defaultStrength: null, suggestions: [] };
  }
  const cleaned = rawCandidate.trim();
  if (!cleaned) {
    return { exact: false, name: null, defaultStrength: null, suggestions: [] };
  }
  const lower = cleaned.toLowerCase();
  const translit = transliterateToLatin(cleaned).toLowerCase();

  // 1. Exact name or alias check
  for (const drug of INDIAN_DRUGS) {
    if (drug.name.toLowerCase() === lower) {
      return { exact: true, name: drug.name, defaultStrength: drug.defaultStrength, suggestions: [] };
    }
    for (const alias of drug.aliases) {
      if (alias.toLowerCase() === lower) {
        return { exact: true, name: drug.name, defaultStrength: drug.defaultStrength, suggestions: [] };
      }
    }
  }

  // 2. Fuzzy score across all drugs (compare both raw & transliterated)
  const scored = INDIAN_DRUGS.map((drug) => {
    const target = drug.name.toLowerCase();
    const d1 = levenshtein(lower, target);
    const d2 = translit ? levenshtein(translit, target) : d1;
    let bestDist = Math.min(d1, d2);
    for (const alias of drug.aliases) {
      const da = levenshtein(lower, alias.toLowerCase());
      if (da < bestDist) bestDist = da;
    }
    const maxLen = Math.max(lower.length, target.length, 1);
    const similarity = 1 - bestDist / maxLen;
    return { drug, bestDist, similarity };
  });

  scored.sort((a, b) => a.bestDist - b.bestDist || b.similarity - a.similarity);

  const top3 = scored.slice(0, 3).map((s) => s.drug.name);
  return {
    exact: false,
    name: null,
    defaultStrength: null,
    suggestions: top3,
    bestSimilarity: scored[0]?.similarity ?? 0,
  };
}
