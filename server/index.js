import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import { extractPrescription } from './extract.js';
import { initStorage, savePrescription, getPrescription, logAdherence } from './storage.js';
import { answerQuestion } from './qa.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '100kb' }));

// Initialize JSON data store & seed sample prescriptions
initStorage();

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'your-voice',
    aiConfigured: Boolean(process.env.LLM_API_KEY && process.env.LLM_API_KEY.trim()),
    notice: process.env.LLM_API_KEY ? '' : 'AI key not set, using basic extraction',
  });
});

app.post('/api/extract', async (req, res) => {
  try {
    const { text, lang } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Please provide spoken or typed prescription text.' });
    }
    if (text.length > 2000) {
      return res.status(400).json({ error: 'Input text is too long (max 2000 characters).' });
    }
    const result = await extractPrescription(text.trim(), lang || 'ta-IN');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to extract prescription.' });
  }
});

app.post('/api/prescriptions', async (req, res) => {
  try {
    const { patient, doctorLang, patientLang, medicines } = req.body || {};
    if (!Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({ error: 'At least one confirmed medicine is required.' });
    }
    for (const med of medicines) {
      if (!med.name || !String(med.name).trim()) {
        return res.status(400).json({ error: 'Every medicine must have a confirmed name.' });
      }
    }

    const record = savePrescription({ patient, doctorLang, patientLang, medicines });
    const host = req.get('host') || `localhost:${PORT}`;
    const protocol = req.protocol || 'http';
    const patientUrl = `${protocol}://${host}/?code=${record.code}`;
    const qr = await QRCode.toDataURL(patientUrl, { width: 260, margin: 2 });

    res.status(201).json({
      code: record.code,
      qr,
      url: patientUrl,
      prescription: record,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save prescription.' });
  }
});

app.get('/api/prescriptions/:code', (req, res) => {
  const code = String(req.params.code || '').trim();
  if (!/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'Prescription code must be 6 digits.' });
  }
  const rx = getPrescription(code);
  if (!rx) {
    return res.status(404).json({ error: 'Prescription not found.' });
  }
  res.json(rx);
});

app.post('/api/ask', (req, res) => {
  const { code, question, lang } = req.body || {};
  const cleanCode = String(code || '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return res.status(400).json({ error: 'Valid 6-digit prescription code is required.' });
  }
  if (!question || typeof question !== 'string') {
    return res.status(400).json({ error: 'Question text is required.' });
  }
  const rx = getPrescription(cleanCode);
  if (!rx) {
    return res.status(404).json({ error: 'Prescription not found.' });
  }
  const reply = answerQuestion(rx, question, lang || rx.patientLang || 'ta-IN');
  res.json(reply);
});

app.post('/api/adherence', (req, res) => {
  const { code, doseId, status } = req.body || {};
  const cleanCode = String(code || '').trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return res.status(400).json({ error: 'Valid 6-digit prescription code is required.' });
  }
  const result = logAdherence(cleanCode, doseId, status || 'taken');
  if (!result) {
    return res.status(404).json({ error: 'Prescription not found.' });
  }
  res.json(result);
});

// Serve built React frontend
const distDir = path.resolve(__dirname, '..', 'client', 'dist');
app.use(express.static(distDir));

// SPA fallback for non-API routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`YOUR VOICE server running on http://localhost:${PORT}`);
});
