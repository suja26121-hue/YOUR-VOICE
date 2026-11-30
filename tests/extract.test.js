import test from 'node:test';
import assert from 'node:assert/strict';
import { extractRuleBased, validateLLMOutput } from '../server/extract.js';
import { answerQuestion } from '../server/qa.js';

test('1. Tanglish Metformin sentence with Tamil number words', () => {
  const res = extractRuleBased('Metformin 500, காலைல ஒண்ணு, night ஒண்ணு, after food, முப்பது நாட்கள்');
  assert.equal(res.medicines.length, 1);
  const m = res.medicines[0];
  assert.equal(m.name, 'Metformin');
  assert.equal(m.strength, '500mg');
  assert.equal(m.frequency.morning, 1);
  assert.equal(m.frequency.night, 1);
  assert.equal(m.timing, 'after_food');
  assert.equal(m.durationDays, 30);
  assert.deepEqual(m.missingFields, []);
});

test('2. Patient name and age extraction in Tamil', () => {
  const res = extractRuleBased('நோயாளி பெயர் முருகன், வயது 68. Amlodipine 5mg, காலை ஒண்ணு, after food, 30 நாட்கள்');
  assert.equal(res.patient.name, 'முருகன்');
  assert.equal(res.patient.age, 68);
  assert.equal(res.medicines[0].name, 'Amlodipine');
  assert.equal(res.medicines[0].strength, '5mg');
});

test('3. Multi-medicine utterance split on அடுத்து', () => {
  const res = extractRuleBased(
    'Paracetamol 500mg, காலை ஒண்ணு, இரவு ஒண்ணு, after food, 5 நாட்கள் அடுத்து Pantoprazole 40mg, காலை ஒண்ணு, before food, 15 நாட்கள்'
  );
  assert.equal(res.medicines.length, 2);
  assert.equal(res.medicines[0].name, 'Paracetamol');
  assert.equal(res.medicines[0].durationDays, 5);
  assert.equal(res.medicines[1].name, 'Pantoprazole');
  assert.equal(res.medicines[1].timing, 'before_food');
  assert.equal(res.medicines[1].durationDays, 15);
});

test('4. Tamil script drug name transliteration/alias match', () => {
  const res = extractRuleBased('மெட்ஃபார்மின் 500mg, காலை 1, சாப்பிட்ட பிறகு, 30 நாட்கள்');
  assert.equal(res.medicines[0].name, 'Metformin');
  assert.equal(res.medicines[0].timing, 'after_food');
});

test('5. English before food and weeks duration', () => {
  const res = extractRuleBased('Levothyroxine 50mcg, morning one, before food, 2 weeks');
  assert.equal(res.medicines[0].name, 'Levothyroxine');
  assert.equal(res.medicines[0].strength, '50mcg');
  assert.equal(res.medicines[0].frequency.morning, 1);
  assert.equal(res.medicines[0].timing, 'before_food');
  assert.equal(res.medicines[0].durationDays, 14);
});

test('6. Dash frequency shorthand 1-0-1', () => {
  const res = extractRuleBased('Atorvastatin 10mg, 0-0-1, after food, 1 month');
  assert.equal(res.medicines[0].name, 'Atorvastatin');
  assert.equal(res.medicines[0].frequency.morning, 0);
  assert.equal(res.medicines[0].frequency.night, 1);
  assert.equal(res.medicines[0].durationDays, 30);
});

test('7. Two-word drug name Dolo 650', () => {
  const res = extractRuleBased('Dolo 650, morning 1, afternoon 1, night 1, after food, 3 days');
  assert.equal(res.medicines[0].name, 'Dolo 650');
  assert.equal(res.medicines[0].frequency.afternoon, 1);
  assert.equal(res.medicines[0].durationDays, 3);
});

test('8. Hindi prescription basics', () => {
  const res = extractRuleBased('Telmisartan 40mg, सुबह एक, खाने के बाद, 30 दिन', 'hi-IN');
  assert.equal(res.medicines[0].name, 'Telmisartan');
  assert.equal(res.medicines[0].frequency.morning, 1);
  assert.equal(res.medicines[0].timing, 'after_food');
  assert.equal(res.medicines[0].durationDays, 30);
});

test('9. Colour and warm water instruction extraction', () => {
  const res = extractRuleBased('Azithromycin 500mg, white, காலை ஒண்ணு, after food, 5 நாட்கள், வெதுவெதுப்பான நீரில்');
  assert.equal(res.medicines[0].name, 'Azithromycin');
  assert.equal(res.medicines[0].colour, 'white');
  assert.match(res.medicines[0].instructions, /warm water/i);
});

test('10. Twice a day English shorthand', () => {
  const res = extractRuleBased('Cetirizine 10mg, twice a day, after food, 7 days');
  assert.equal(res.medicines[0].name, 'Cetirizine');
  assert.equal(res.medicines[0].frequency.morning, 1);
  assert.equal(res.medicines[0].frequency.night, 1);
  assert.equal(res.medicines[0].durationDays, 7);
});

test('11. Missing-field detection', () => {
  const res = extractRuleBased('Metformin 500, காலைல ஒண்ணு');
  assert.equal(res.medicines[0].name, 'Metformin');
  assert.ok(res.medicines[0].missingFields.includes('timing'));
  assert.ok(res.medicines[0].missingFields.includes('durationDays'));
});

test('12. Fuzzy-drug case returns top 3 suggestions and does NOT auto-select', () => {
  const res = extractRuleBased('Metformn 500, morning 1, after food, 10 days');
  const m = res.medicines[0];
  assert.equal(m.name, '');
  assert.equal(m.suggestions.length, 3);
  assert.ok(m.suggestions.includes('Metformin'));
  assert.ok(m.missingFields.includes('name'));
});

test('13. Hallucination-guard rejects invented drug or number', () => {
  const original = 'Metformin 500, morning 1, after food, 30 days';
  const badDrug = {
    medicines: [{ name: 'Amlodipine', strength: '500mg', frequency: { morning: 1, afternoon: 0, night: 0 }, durationDays: 30 }],
  };
  const badNum = {
    medicines: [{ name: 'Metformin', strength: '500mg', frequency: { morning: 1, afternoon: 0, night: 0 }, durationDays: 90 }],
  };
  assert.equal(validateLLMOutput(badDrug, original).valid, false);
  assert.equal(validateLLMOutput(badNum, original).valid, false);
});

test('14. Grounded Q&A by colour and out-of-scope referral', () => {
  const rx = {
    code: '123456',
    medicines: [
      { name: 'Metformin', strength: '500mg', dose: '1 tablet', frequency: { morning: 1, afternoon: 0, night: 1 }, timing: 'after_food', durationDays: 30, colour: 'white' },
    ],
  };
  const ans = answerQuestion(rx, 'வெள்ளை மாத்திரையை எப்போ சாப்பிடணும்?', 'ta-IN');
  assert.equal(ans.outOfScope, false);
  assert.match(ans.answer, /Metformin/);
  assert.match(ans.answer, /காலை/);

  const oos = answerQuestion(rx, 'Can I stop this medicine if I feel dizzy?', 'ta-IN');
  assert.equal(oos.outOfScope, true);
  assert.match(oos.answer, /மருத்துவரிடம் கேளுங்கள்/);
});
