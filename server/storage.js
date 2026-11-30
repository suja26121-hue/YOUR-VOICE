import fs from 'fs';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'prescriptions.json');

const SEED_PRESCRIPTIONS = [
  {
    code: '123456',
    patient: { name: 'முருகன் (Murugan)', age: 68 },
    doctorLang: 'ta-IN',
    patientLang: 'ta-IN',
    medicines: [
      {
        id: 'seed_ta_1',
        name: 'Metformin',
        strength: '500mg',
        dose: '1 tablet',
        frequency: { morning: 1, afternoon: 0, night: 1 },
        timing: 'after_food',
        durationDays: 30,
        colour: 'white',
        instructions: 'With water after meals',
      },
      {
        id: 'seed_ta_2',
        name: 'Amlodipine',
        strength: '5mg',
        dose: '1 tablet',
        frequency: { morning: 1, afternoon: 0, night: 0 },
        timing: 'after_food',
        durationDays: 30,
        colour: 'yellow',
        instructions: '',
      },
    ],
    adherence: [],
    createdAt: '2026-01-01T09:00:00.000Z',
    isSample: true,
  },
  {
    code: '234567',
    patient: { name: 'रमेश (Ramesh)', age: 64 },
    doctorLang: 'hi-IN',
    patientLang: 'hi-IN',
    medicines: [
      {
        id: 'seed_hi_1',
        name: 'Telmisartan',
        strength: '40mg',
        dose: '1 tablet',
        frequency: { morning: 1, afternoon: 0, night: 0 },
        timing: 'before_food',
        durationDays: 30,
        colour: 'white',
        instructions: '',
      },
      {
        id: 'seed_hi_2',
        name: 'Atorvastatin',
        strength: '10mg',
        dose: '1 tablet',
        frequency: { morning: 0, afternoon: 0, night: 1 },
        timing: 'after_food',
        durationDays: 30,
        colour: 'pink',
        instructions: '',
      },
    ],
    adherence: [],
    createdAt: '2026-01-01T09:05:00.000Z',
    isSample: true,
  },
  {
    code: '345678',
    patient: { name: 'Lakshmi', age: 62 },
    doctorLang: 'en-IN',
    patientLang: 'en-IN',
    medicines: [
      {
        id: 'seed_en_1',
        name: 'Paracetamol',
        strength: '500mg',
        dose: '1 tablet',
        frequency: { morning: 1, afternoon: 1, night: 1 },
        timing: 'after_food',
        durationDays: 5,
        colour: 'white',
        instructions: 'Take only if fever or pain',
      },
      {
        id: 'seed_en_2',
        name: 'Pantoprazole',
        strength: '40mg',
        dose: '1 tablet',
        frequency: { morning: 1, afternoon: 0, night: 0 },
        timing: 'before_food',
        durationDays: 15,
        colour: 'yellow',
        instructions: '',
      },
    ],
    adherence: [],
    createdAt: '2026-01-01T09:10:00.000Z',
    isSample: true,
  },
];

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {};
    for (const p of SEED_PRESCRIPTIONS) {
      initial[p.code] = p;
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function generateUniqueCode(db) {
  for (let i = 0; i < 100; i++) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    if (!db[code]) return code;
  }
  throw new Error('Failed to generate unique prescription code');
}

export function savePrescription({ patient, doctorLang, patientLang, medicines }) {
  const db = readDb();
  const code = generateUniqueCode(db);
  const record = {
    code,
    patient: {
      name: patient?.name || 'Patient',
      age: patient?.age ?? null,
    },
    doctorLang: doctorLang || 'ta-IN',
    patientLang: patientLang || 'ta-IN',
    medicines: medicines.map((m, idx) => ({
      id: m.id || `med_${code}_${idx + 1}`,
      name: String(m.name || '').trim(),
      strength: String(m.strength || '').trim(),
      dose: String(m.dose || '1 tablet').trim(),
      frequency: {
        morning: Number(m.frequency?.morning || 0),
        afternoon: Number(m.frequency?.afternoon || 0),
        night: Number(m.frequency?.night || 0),
      },
      timing: m.timing || 'after_food',
      durationDays: Number(m.durationDays || 1),
      colour: String(m.colour || '').trim().toLowerCase(),
      instructions: String(m.instructions || '').trim(),
    })),
    adherence: [],
    createdAt: new Date().toISOString(),
    isSample: false,
  };
  db[code] = record;
  writeDb(db);
  return record;
}

export function getPrescription(code) {
  const db = readDb();
  return db[String(code).trim()] || null;
}

export function logAdherence(code, doseId, status) {
  const db = readDb();
  const rx = db[String(code).trim()];
  if (!rx) return null;
  if (!Array.isArray(rx.adherence)) rx.adherence = [];
  const entry = {
    id: `adh_${Date.now()}`,
    doseId: String(doseId || 'dose'),
    status: String(status || 'taken'),
    timestamp: new Date().toISOString(),
  };
  rx.adherence.push(entry);
  writeDb(db);
  return { entry, adherence: rx.adherence };
}

export function initStorage() {
  ensureDb();
}
