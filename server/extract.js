import { INDIAN_DRUGS, matchDrugName, transliterateToLatin } from './drugs.js';

const NUMBER_WORDS = {
  // Tamil
  'ஒண்ணு': 1, 'ஒன்று': 1, 'ஒரு': 1, 'ஒன்னு': 1,
  'இரண்டு': 2, 'ரெண்டு': 2, 'இரு': 2,
  'மூன்று': 3, 'மூணு': 3,
  'நான்கு': 4, 'நாலு': 4,
  'ஐந்து': 5, 'அஞ்சு': 5,
  'ஆறு': 6,
  'ஏழு': 7,
  'எட்டு': 8,
  'ஒன்பது': 9,
  'பத்து': 10,
  'பதினைந்து': 15, 'பதினஞ்சு': 15,
  'இருபது': 20,
  'முப்பது': 30,
  'நாற்பது': 40,
  'நாற்பத்தைந்து': 45,
  'ஐம்பது': 50,
  'அறுபது': 60,
  'தொண்ணூறு': 90,
  'அரை': 0.5,
  // Hindi
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
  'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'पंद्रह': 15, 'बीस': 20, 'तीस': 30, 'साठ': 60,
  // English
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'fifteen': 15, 'twenty': 20, 'thirty': 30, 'sixty': 60,
  'half': 0.5,
};

const COLOUR_MAP = [
  { key: 'white', tokens: ['white', 'வெள்ளை', 'सफेद'] },
  { key: 'yellow', tokens: ['yellow', 'மஞ்சள்', 'पीली', 'पीला'] },
  { key: 'blue', tokens: ['blue', 'நீலம்', 'नीली', 'नीला'] },
  { key: 'red', tokens: ['red', 'சிவப்பு', 'लाल'] },
  { key: 'green', tokens: ['green', 'பச்சை', 'हरी', 'हरा'] },
  { key: 'pink', tokens: ['pink', 'இளஞ்சிவப்பு', 'गुलाबी'] },
  { key: 'orange', tokens: ['orange', 'ஆரஞ்சு', 'नारंगी'] },
];

export function replaceNumberWords(text) {
  let out = text;
  const entries = Object.entries(NUMBER_WORDS).sort((a, b) => b[0].length - a[0].length);
  for (const [word, num] of entries) {
    // Match whole word or Tamil/Hindi space-delimited token
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[\\s,;.])${escaped}(?=$|[\\s,;.])`, 'gi');
    out = out.replace(re, `$1${num}`);
  }
  return out;
}

export function extractPatientInfo(text) {
  const normalized = replaceNumberWords(text);
  let name = '';
  let age = null;

  // Tamil: நோயாளி பெயர் முருகன் / பெயர் முருகன்
  const taName = text.match(/(?:நோயாளி\s*)?பெயர்\s*[:\-]?\s*([^\s,.;\d]+)/i);
  const enName = text.match(/(?:patient\s*name|patient|name)\s*[:\-]?\s*([A-Za-z][A-Za-z\s]{1,25}?)(?=\s*(?:,|age|வயது|उम्र|\d|$))/i);
  const hiName = text.match(/(?:मरीज\s*(?:का)?\s*नाम|नाम)\s*[:\-]?\s*([^\s,.;\d]+)/i);

  if (taName) name = taName[1].trim();
  else if (hiName) name = hiName[1].trim();
  else if (enName) name = enName[1].trim();

  const ageMatch = normalized.match(/(?:வயது|age|उम्र)\s*[:\-]?\s*(\d{1,3})/i)
    || normalized.match(/(\d{1,3})\s*(?:years|yrs|வயது|साल)/i);
  if (ageMatch) {
    const parsed = parseInt(ageMatch[1], 10);
    if (parsed > 0 && parsed <= 120) age = parsed;
  }

  return { name, age };
}

function stripPatientClause(text) {
  return text
    .replace(/(?:நோயாளி\s*)?பெயர்\s*[:\-]?\s*[^\s,.;\d]+(?:\s*,?\s*வயது\s*[:\-]?\s*\d{1,3})?/gi, ' ')
    .replace(/(?:patient\s*name|patient|name)\s*[:\-]?\s*[A-Za-z][A-Za-z\s]{1,25}?(?:\s*,?\s*(?:age)?\s*\d{1,3}\s*(?:years|yrs)?)?(?=[,;.\n]|$)/gi, ' ')
    .replace(/(?:मरीज\s*(?:का)?\s*नाम|नाम)\s*[:\-]?\s*[^\s,.;\d]+(?:\s*,?\s*उम्र\s*[:\-]?\s*\d{1,3})?/gi, ' ')
    .replace(/(?:வயது|age|उम्र)\s*[:\-]?\s*\d{1,3}/gi, ' ')
    .trim();
}

function splitMedicines(text) {
  // First split on explicit connectors: அடுத்து, next, and, ;
  const rawParts = text.split(/(?:\s+(?:அடுத்து|next|and)\s+|;\s*|\n+)/i);
  const segments = [];

  const drugNamesLower = INDIAN_DRUGS.map((d) => d.name.toLowerCase());

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    // Check if multiple known drug names appear in the same comma-separated chunk
    const tokens = trimmed.split(/\s+/);
    let splitIndices = [];
    for (let i = 1; i < tokens.length; i++) {
      const cleanTok = tokens[i].replace(/[,.;:]/g, '').toLowerCase();
      if (cleanTok.length >= 4 && drugNamesLower.includes(cleanTok)) {
        splitIndices.push(i);
      }
    }

    if (splitIndices.length === 0) {
      segments.push(trimmed);
    } else {
      let prev = 0;
      for (const idx of splitIndices) {
        const chunk = tokens.slice(prev, idx).join(' ').trim();
        if (chunk) segments.push(chunk);
        prev = idx;
      }
      const last = tokens.slice(prev).join(' ').trim();
      if (last) segments.push(last);
    }
  }
  return segments;
}

function parseSingleMedicine(segment) {
  const norm = replaceNumberWords(segment);
  const lower = norm.toLowerCase();

  // 1. Identify candidate drug name (first 1-2 non-numeric words before strength or comma)
  const firstClause = segment.split(',')[0].trim();
  const clauseWords = firstClause.split(/\s+/).filter(Boolean);

  let drugMatch = { exact: false, name: null, defaultStrength: null, suggestions: [] };
  let rawCandidate = '';

  // Try 2-word combo first (e.g., "Dolo 650", "Vitamin D3", "Folic Acid")
  if (clauseWords.length >= 2) {
    const twoWord = `${clauseWords[0]} ${clauseWords[1]}`.replace(/[,.;:]/g, '');
    const m2 = matchDrugName(twoWord);
    if (m2.exact) {
      drugMatch = m2;
      rawCandidate = twoWord;
    }
  }

  if (!drugMatch.exact && clauseWords.length >= 1) {
    const oneWord = clauseWords[0].replace(/[,.;:]/g, '');
    rawCandidate = oneWord;
    drugMatch = matchDrugName(oneWord);
  }

  // 2. Strength: e.g. 500mg, 40 mg, 50mcg, 10ml, or bare number right after drug name (e.g. "Metformin 500")
  let strength = '';
  const unitMatch = norm.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|ml|g|iu|%)/i);
  if (unitMatch) {
    strength = `${unitMatch[1]}${unitMatch[2].toLowerCase()}`;
  } else {
    // Look for a bare number in the first clause (not followed by days/நாட்கள்/week)
    const firstNorm = replaceNumberWords(firstClause);
    const bareMatch = firstNorm.match(/(?:^|\s)(\d{2,4})(?=\s|$|,)/);
    if (bareMatch) {
      strength = `${bareMatch[1]}mg`;
    }
  }

  // 3. Frequency (morning / afternoon / night)
  const frequency = { morning: 0, afternoon: 0, night: 0 };

  const morningMatch = norm.match(/(?:காலைல|காலை|morning|सुबह)\s*(\d+(?:\.\d+)?)?/i);
  if (morningMatch) {
    frequency.morning = morningMatch[1] ? Number(morningMatch[1]) : 1;
  }
  const afternoonMatch = norm.match(/(?:மதியம்|மதிய|afternoon|noon|दोपहर)\s*(\d+(?:\.\d+)?)?/i);
  if (afternoonMatch) {
    frequency.afternoon = afternoonMatch[1] ? Number(afternoonMatch[1]) : 1;
  }
  const nightMatch = norm.match(/(?:இரவு|ராத்திரி|night|bedtime|रात)\s*(\d+(?:\.\d+)?)?/i);
  if (nightMatch) {
    frequency.night = nightMatch[1] ? Number(nightMatch[1]) : 1;
  }

  // Shorthand like 1-0-1 or 1-1-1
  const dashFreq = norm.match(/\b([0-2])\s*-\s*([0-2])\s*-\s*([0-2])\b/);
  if (dashFreq) {
    frequency.morning = Number(dashFreq[1]);
    frequency.afternoon = Number(dashFreq[2]);
    frequency.night = Number(dashFreq[3]);
  }

  if (/\b(?:once\s*a\s*day|once\s*daily|od)\b/i.test(lower) && frequency.morning + frequency.afternoon + frequency.night === 0) {
    frequency.morning = 1;
  } else if (/\b(?:twice\s*a\s*day|twice\s*daily|bd)\b/i.test(lower) && frequency.morning + frequency.afternoon + frequency.night === 0) {
    frequency.morning = 1;
    frequency.night = 1;
  } else if (/\b(?:thrice\s*a\s*day|three\s*times|tds)\b/i.test(lower) && frequency.morning + frequency.afternoon + frequency.night === 0) {
    frequency.morning = 1;
    frequency.afternoon = 1;
    frequency.night = 1;
  }

  // 4. Dose (tablets per intake)
  let dose = '';
  const doseMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:tablet|tablets|tab|tabs|மாத்திரை|गोलियां|गोली)/i);
  if (doseMatch) {
    dose = `${doseMatch[1]} tablet${Number(doseMatch[1]) === 1 ? '' : 's'}`;
  } else if (frequency.morning || frequency.afternoon || frequency.night) {
    const firstNonZero = frequency.morning || frequency.afternoon || frequency.night;
    dose = `${firstNonZero} tablet${firstNonZero === 1 ? '' : 's'}`;
  }

  // 5. Timing (before_food / after_food)
  let timing = '';
  if (/(?:சாப்பிட்ட\s*பிறகு|சாப்பாட்டுக்கு\s*பிறகு|உணவுக்குப்\s*பிறகு|after\s*food|after\s*meal|after\s*meals|खाने\s*के\s*बाद|\bpc\b)/i.test(lower)) {
    timing = 'after_food';
  } else if (/(?:சாப்பாட்டுக்கு\s*முன்|சாப்பிடுவதற்கு\s*முன்|வெறும்\s*வயிற்றில்|before\s*food|before\s*meal|empty\s*stomach|खाली\s*पेट|खाने\s*से\s*पहले|\bac\b)/i.test(lower)) {
    timing = 'before_food';
  }

  // 6. Duration in days
  let durationDays = null;
  const daysMatch = norm.match(/(\d+)\s*(?:நாட்கள்|நாள்|days|day|दिन)/i);
  const weeksMatch = norm.match(/(\d+)\s*(?:வாரம்|வாரங்கள்|weeks|week|सप्ताह|हफ्ते)/i);
  const monthsMatch = norm.match(/(\d+)\s*(?:மாதம்|மாதங்கள்|months|month|महीने|महीना)/i);

  if (daysMatch) {
    durationDays = parseInt(daysMatch[1], 10);
  } else if (weeksMatch) {
    durationDays = parseInt(weeksMatch[1], 10) * 7;
  } else if (monthsMatch) {
    durationDays = parseInt(monthsMatch[1], 10) * 30;
  }

  // 7. Colour
  let colour = '';
  for (const c of COLOUR_MAP) {
    if (c.tokens.some((t) => lower.includes(t.toLowerCase()))) {
      colour = c.key;
      break;
    }
  }

  // 8. Instructions
  const instructions = [];
  if (/(?:வெதுவெதுப்பான\s*நீ(?:ர்|ரில்|ருடன்)|warm\s*water|गुनगुने\s*पानी)/i.test(lower)) {
    instructions.push('With warm water');
  }
  if (/(?:நிறைய\s*தண்ணீர்|plenty\s*of\s*water)/i.test(lower)) {
    instructions.push('Drink plenty of water');
  }

  // 9. Missing fields
  const missingFields = [];
  if (!drugMatch.exact) missingFields.push('name');
  if (!strength) missingFields.push('strength');
  if (frequency.morning + frequency.afternoon + frequency.night === 0) missingFields.push('frequency');
  if (!timing) missingFields.push('timing');
  if (!durationDays) missingFields.push('durationDays');

  return {
    id: `med_${Math.random().toString(36).slice(2, 8)}`,
    name: drugMatch.exact ? drugMatch.name : '',
    rawName: rawCandidate,
    suggestions: drugMatch.exact ? [] : drugMatch.suggestions,
    strength,
    dose,
    frequency,
    timing,
    durationDays,
    colour,
    instructions: instructions.join('; '),
    missingFields,
  };
}

export function extractRuleBased(text, lang = 'ta-IN') {
  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      patient: { name: '', age: null },
      medicines: [],
      mode: 'rule-based',
      aiUsed: false,
      notice: 'AI key not set, using basic extraction',
      lang,
    };
  }

  const patient = extractPatientInfo(text);
  const body = stripPatientClause(text);
  const segments = splitMedicines(body);
  const medicines = segments
    .map(parseSingleMedicine)
    .filter((m) => m.name || m.rawName || m.strength || m.durationDays || m.timing);

  return {
    patient,
    medicines,
    mode: 'rule-based',
    aiUsed: false,
    notice: process.env.LLM_API_KEY ? '' : 'AI key not set, using basic extraction',
    lang,
  };
}

/**
 * Hallucination guard: ensures every drug name and every number returned by an LLM
 * is actually present in the original spoken/typed text.
 */
export function validateLLMOutput(llmData, originalText) {
  if (!llmData || !Array.isArray(llmData.medicines)) {
    return { valid: false, reason: 'Invalid medicines array' };
  }

  const normText = replaceNumberWords(originalText).toLowerCase();
  const translitText = transliterateToLatin(originalText).toLowerCase();
  const combinedText = `${normText} ${translitText}`;

  for (const med of llmData.medicines) {
    if (med.name) {
      const nameLower = med.name.toLowerCase();
      const firstWord = nameLower.split(/\s+/)[0];
      const drugEntry = INDIAN_DRUGS.find((d) => d.name.toLowerCase() === nameLower);
      const aliasFound = drugEntry?.aliases.some((a) => originalText.toLowerCase().includes(a.toLowerCase()));
      if (!combinedText.includes(firstWord) && !aliasFound) {
        return { valid: false, reason: `Hallucinated drug not in input: ${med.name}` };
      }
    }

    // Check numbers (strength digits, durationDays, frequency values)
    const numsToCheck = [];
    if (med.strength) {
      const m = String(med.strength).match(/\d+/);
      if (m) numsToCheck.push(m[0]);
    }
    if (med.durationDays !== null && med.durationDays !== undefined) {
      numsToCheck.push(String(med.durationDays));
    }
    if (med.frequency) {
      for (const k of ['morning', 'afternoon', 'night']) {
        const val = Number(med.frequency[k] || 0);
        if (val > 0) numsToCheck.push(String(val));
      }
    }

    for (const numStr of numsToCheck) {
      // Allow 7 for "1 week" or 30 for "1 month" if week/month appears
      if (numStr === '7' && /week|வாரம்|सप्ताह/i.test(originalText)) continue;
      if (numStr === '30' && /month|மாதம்|महीना/i.test(originalText)) continue;
      if (!normText.includes(numStr)) {
        // Also allow default 1 when morning/afternoon/night token was spoken without a number
        if (numStr === '1' && /(?:காலை|மதியம்|இரவு|morning|afternoon|night|सुबह|दोपहर|रात)/i.test(originalText)) {
          continue;
        }
        return { valid: false, reason: `Hallucinated number not in input: ${numStr}` };
      }
    }
  }

  return { valid: true };
}

export async function extractPrescription(text, lang = 'ta-IN') {
  const apiKey = process.env.LLM_API_KEY?.trim();
  const provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();

  if (!apiKey) {
    return extractRuleBased(text, lang);
  }

  const prompt = `You are a strict medical transcription structurer.
ONLY structure what was explicitly spoken in the input text. NEVER invent, guess, or add medicines, strengths, doses, frequencies, or durations that are not in the input.
Return strict JSON only (no markdown):
{
  "patient": { "name": "", "age": null },
  "medicines": [
    {
      "name": "",
      "strength": "",
      "dose": "",
      "frequency": { "morning": 0, "afternoon": 0, "night": 0 },
      "timing": "after_food" | "before_food" | "",
      "durationDays": null,
      "colour": "",
      "instructions": ""
    }
  ]
}
Input (${lang}): ${text}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let rawJsonText = '';

    if (provider === 'anthropic') {
      const model = process.env.LLM_MODEL || 'claude-3-5-haiku-latest';
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 800,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) throw new Error(`Anthropic HTTP ${resp.status}`);
      const data = await resp.json();
      rawJsonText = data?.content?.[0]?.text || '';
    } else {
      const model = process.env.LLM_MODEL || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
      const data = await resp.json();
      rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }

    const cleaned = rawJsonText.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    const guard = validateLLMOutput(parsed, text);
    if (!guard.valid) {
      const fallback = extractRuleBased(text, lang);
      fallback.notice = `AI output rejected (${guard.reason}), using basic extraction`;
      return fallback;
    }

    const medicines = (parsed.medicines || []).map((m) => {
      const match = matchDrugName(m.name || '');
      const missingFields = [];
      if (!match.exact) missingFields.push('name');
      if (!m.strength) missingFields.push('strength');
      const freq = m.frequency || { morning: 0, afternoon: 0, night: 0 };
      if ((freq.morning || 0) + (freq.afternoon || 0) + (freq.night || 0) === 0) missingFields.push('frequency');
      if (!m.timing) missingFields.push('timing');
      if (!m.durationDays) missingFields.push('durationDays');

      return {
        id: `med_${Math.random().toString(36).slice(2, 8)}`,
        name: match.exact ? match.name : '',
        rawName: m.name || '',
        suggestions: match.exact ? [] : match.suggestions,
        strength: m.strength || '',
        dose: m.dose || '',
        frequency: freq,
        timing: m.timing || '',
        durationDays: m.durationDays || null,
        colour: m.colour || '',
        instructions: m.instructions || '',
        missingFields,
      };
    });

    return {
      patient: parsed.patient || { name: '', age: null },
      medicines,
      mode: 'llm',
      aiUsed: true,
      notice: '',
      lang,
    };
  } catch {
    const fallback = extractRuleBased(text, lang);
    fallback.notice = 'AI extraction unavailable, using basic extraction';
    return fallback;
  }
}
