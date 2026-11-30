import React, { useState } from 'react';
import { t, LANGUAGES, formatMedicineLine } from '../i18n/translations.js';
import { listen, speak, stop, isRecognitionSupported, hasVoiceForLang } from '../voice/engine.js';
import MedicineCard from '../components/MedicineCard.jsx';

export default function DoctorScreen({ lang, onAiNotice }) {
  const [inputText, setInputText] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [patient, setPatient] = useState({ name: '', age: '' });
  const [patientLang, setPatientLang] = useState(lang);
  const [medicines, setMedicines] = useState([]);
  const [correctionText, setCorrectionText] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const micSupported = isRecognitionSupported();
  const voiceNotice = !hasVoiceForLang(lang);

  const speakMissingPrompt = (meds) => {
    for (const m of meds) {
      if (m.missingFields?.includes('durationDays')) {
        speak(t(lang, 'askMissingDays'), lang);
        return;
      }
      if (m.missingFields?.includes('timing')) {
        speak(t(lang, 'askMissingTiming'), lang);
        return;
      }
      if (m.missingFields?.includes('strength')) {
        speak(t(lang, 'askMissingStrength'), lang);
        return;
      }
      if (m.missingFields?.includes('frequency')) {
        speak(t(lang, 'askMissingFreq'), lang);
        return;
      }
    }
    const summary = meds.map((m) => formatMedicineLine(m, lang)).join('. ');
    speak(`${summary}. ${t(lang, 'readBackPrompt')}`, lang);
  };

  const runExtraction = async (textToExtract) => {
    if (!textToExtract.trim()) return;
    setLoading(true);
    setError('');
    try {
      const resp = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToExtract, lang }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Extraction failed');

      if (data.notice) onAiNotice(data.notice);
      if (data.patient) {
        setPatient({
          name: data.patient.name || '',
          age: data.patient.age ?? '',
        });
      }
      setMedicines(data.medicines || []);
      if (data.medicines?.length > 0) {
        speakMissingPrompt(data.medicines);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMic = () => {
    if (listening) {
      stop();
      setListening(false);
      return;
    }
    setListening(true);
    setInterim('');
    listen(lang, {
      onInterim: (txt) => setInterim(txt),
      onResult: (finalTxt) => {
        setListening(false);
        setInterim('');
        setInputText(finalTxt);
        runExtraction(finalTxt);
      },
      onLowConfidence: () => {
        setListening(false);
        setInterim('');
      },
      onSilenceTimeout: () => {
        setListening(false);
        setInterim('');
      },
      onError: () => {
        setListening(false);
        setInterim('');
      },
      onEnd: () => setListening(false),
    });
  };

  const handleApplyCorrection = (rawCorr) => {
    const cmd = (rawCorr || correctionText).trim();
    if (!cmd) return;

    if (/(?:உறுதி|confirm|கன்ஃபர்ம்|कन्फर्म)/i.test(cmd)) {
      handleConfirm();
      return;
    }

    // Parse "change days to 15" or "நாட்களை 15 ஆக மாற்று" or "दिन 15 कर दो"
    const daysMatch = cmd.match(/(\d+)/);
    if (daysMatch && /(?:days|day|நாள்|நாட்கள்|दिन)/i.test(cmd) && medicines.length > 0) {
      const newDays = parseInt(daysMatch[1], 10);
      const updated = medicines.map((m, i) =>
        i === medicines.length - 1
          ? {
              ...m,
              durationDays: newDays,
              missingFields: (m.missingFields || []).filter((f) => f !== 'durationDays'),
            }
          : m
      );
      setMedicines(updated);
      setCorrectionText('');
      speak(`${newDays} ${t(lang, 'days')}`, lang);
      return;
    }

    if (/(?:before\s*food|முன்|पहले)/i.test(cmd) && medicines.length > 0) {
      const updated = medicines.map((m, i) =>
        i === medicines.length - 1
          ? { ...m, timing: 'before_food', missingFields: (m.missingFields || []).filter((f) => f !== 'timing') }
          : m
      );
      setMedicines(updated);
      setCorrectionText('');
      return;
    }

    if (/(?:after\s*food|பிறகு|बाद)/i.test(cmd) && medicines.length > 0) {
      const updated = medicines.map((m, i) =>
        i === medicines.length - 1
          ? { ...m, timing: 'after_food', missingFields: (m.missingFields || []).filter((f) => f !== 'timing') }
          : m
      );
      setMedicines(updated);
      setCorrectionText('');
    }
  };

  const handleConfirm = async () => {
    if (medicines.length === 0) return;
    setError('');
    for (const m of medicines) {
      if (!m.name || !m.name.trim()) {
        setError(t(lang, 'pickSuggestion'));
        return;
      }
    }
    setLoading(true);
    try {
      const resp = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient: {
            name: patient.name || 'Patient',
            age: patient.age ? Number(patient.age) : null,
          },
          doctorLang: lang,
          patientLang,
          medicines,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Save failed');
      setConfirmed(data);
      speak(`${t(lang, 'confirmedTitle')} ${data.code.split('').join(' ')}`, lang);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setConfirmed(null);
    setMedicines([]);
    setInputText('');
    setPatient({ name: '', age: '' });
    setCorrectionText('');
    setError('');
  };

  if (confirmed) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2 style={{ color: '#15803d', marginTop: 0 }}>{t(lang, 'confirmedTitle')}</h2>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{t(lang, 'shareCodeLabel')}</div>
        <div className="code-display" aria-label="Prescription code">
          {confirmed.code}
        </div>
        {confirmed.qr && (
          <div style={{ margin: '16px 0' }}>
            <img
              src={confirmed.qr}
              alt={`QR code for prescription ${confirmed.code}`}
              style={{ width: 220, height: 220, border: '2px solid #0f172a', borderRadius: 12 }}
            />
          </div>
        )}
        <button type="button" className="btn btn-primary" onClick={resetAll}>
          {t(lang, 'newRxBtn')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t(lang, 'doctorTitle')}</h2>
        {voiceNotice && (
          <div className="notice-banner">{t(lang, 'noSynthesisVoice')}</div>
        )}
        {!micSupported && (
          <div className="notice-banner">{t(lang, 'voiceNotSupported')}</div>
        )}

        <label className="field-label" htmlFor="rx-input">
          {t(lang, 'speakOrTypeLabel')}
        </label>

        <div className="field-row" style={{ marginBottom: 12 }}>
          {micSupported && (
            <button
              type="button"
              className={`btn ${listening ? 'btn-danger' : 'btn-primary'}`}
              onClick={handleMic}
            >
              🎙️ {listening ? t(lang, 'stopListeningBtn') : t(lang, 'speakBtn')}
            </button>
          )}
          {listening && (
            <div style={{ padding: 10, background: '#eff6ff', borderRadius: 10, fontWeight: 700 }}>
              {t(lang, 'listeningNow')} {interim}
            </div>
          )}
          <textarea
            id="rx-input"
            className="textarea-lg"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Metformin 500, காலைல ஒண்ணு, night ஒண்ணு, after food, முப்பது நாட்கள்"
          />
          <button
            type="button"
            className="btn btn-success"
            disabled={loading || !inputText.trim()}
            onClick={() => runExtraction(inputText)}
          >
            {t(lang, 'extractBtn')}
          </button>
        </div>

        {error && (
          <div className="notice-banner" style={{ background: '#fef2f2', borderColor: '#b91c1c', color: '#991b1b' }}>
            {error}
          </div>
        )}
      </div>

      {medicines.length > 0 && (
        <>
          <div className="card">
            <div className="field-row field-row-3">
              <div>
                <label className="field-label">{t(lang, 'patientName')}</label>
                <input
                  type="text"
                  className="input-lg"
                  value={patient.name}
                  onChange={(e) => setPatient({ ...patient, name: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">{t(lang, 'patientAge')}</label>
                <input
                  type="number"
                  className="input-lg"
                  value={patient.age}
                  onChange={(e) => setPatient({ ...patient, age: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">{t(lang, 'patientLangLabel')}</label>
                <select
                  className="select-lg"
                  value={patientLang}
                  onChange={(e) => setPatientLang(e.target.value)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {medicines.map((med, idx) => (
            <MedicineCard
              key={med.id || idx}
              med={med}
              index={idx}
              lang={lang}
              onChange={(i, updated) => {
                const copy = [...medicines];
                copy[i] = updated;
                setMedicines(copy);
              }}
              onRemove={(i) => setMedicines(medicines.filter((_, idx2) => idx2 !== i))}
            />
          ))}

          <div className="card">
            <label className="field-label">{t(lang, 'readBackPrompt')}</label>
            <div className="field-row field-row-2" style={{ marginBottom: 12 }}>
              <input
                type="text"
                className="input-lg"
                value={correctionText}
                onChange={(e) => setCorrectionText(e.target.value)}
                placeholder={t(lang, 'correctionPlaceholder')}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleApplyCorrection()}
              >
                {t(lang, 'applyCorrectionBtn')}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-success"
              disabled={loading}
              onClick={handleConfirm}
            >
              ✅ {t(lang, 'confirmBtn')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
