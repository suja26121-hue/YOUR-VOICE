import React, { useState, useEffect } from 'react';
import { t, formatMedicineLine, formatPrescriptionSpeech } from '../i18n/translations.js';
import { listen, speak, stop, isRecognitionSupported } from '../voice/engine.js';

export default function PatientScreen({ lang, initialCode }) {
  const [codeInput, setCodeInput] = useState(initialCode || '');
  const [rx, setRx] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showQa, setShowQa] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [unclearCount, setUnclearCount] = useState(0);
  const [listeningQa, setListeningQa] = useState(false);

  const [adherence, setAdherence] = useState([]);
  const [timerActive, setTimerActive] = useState(false);

  const activeLang = rx?.patientLang || lang;
  const micSupported = isRecognitionSupported();

  const fetchRx = async (targetCode) => {
    const clean = String(targetCode || codeInput).trim();
    if (!/^\d{6}$/.test(clean)) {
      setError('Please enter a 6-digit code (e.g. 123456)');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const resp = await fetch(`/api/prescriptions/${clean}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Not found');
      setRx(data);
      setAdherence(data.adherence || []);
      const speechLang = data.patientLang || lang;
      speak(formatPrescriptionSpeech(data, speechLang), speechLang, { rate: 0.85 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode && /^\d{6}$/.test(initialCode)) {
      fetchRx(initialCode);
    }
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCode]);

  const handleDigit = (d) => {
    if (codeInput.length < 6) setCodeInput((prev) => prev + d);
  };

  const handleBackspace = () => {
    setCodeInput((prev) => prev.slice(0, -1));
  };

  const askServer = async (qText) => {
    const cleanQ = (qText || question).trim();
    if (!cleanQ || !rx) return;
    try {
      const resp = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: rx.code, question: cleanQ, lang: activeLang }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed');

      if (data.unclear) {
        setUnclearCount((c) => c + 1);
        const repeatMsg = `"${cleanQ}"? ${t(activeLang, 'unclearRepeat')}`;
        setAnswer(repeatMsg);
        speak(repeatMsg, activeLang, { rate: 0.85 });
      } else {
        setUnclearCount(0);
        setAnswer(data.answer);
        speak(data.answer, activeLang, { rate: 0.85 });
      }
    } catch (err) {
      setAnswer(err.message);
    }
  };

  const handleVoiceQuestion = () => {
    if (listeningQa) {
      stop();
      setListeningQa(false);
      return;
    }
    setListeningQa(true);
    listen(activeLang, {
      onResult: (txt) => {
        setListeningQa(false);
        setQuestion(txt);
        askServer(txt);
      },
      onLowConfidence: () => setListeningQa(false),
      onSilenceTimeout: () => setListeningQa(false),
      onError: () => setListeningQa(false),
      onEnd: () => setListeningQa(false),
    });
  };

  const markTaken = async (doseId = 'morning_dose') => {
    if (!rx) return;
    try {
      const resp = await fetch('/api/adherence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: rx.code, doseId, status: 'taken' }),
      });
      const data = await resp.json();
      if (resp.ok && data.adherence) {
        setAdherence(data.adherence);
      }
    } catch {
      // ignore
    }
  };

  const simulateReminder = () => {
    const msg = t(activeLang, 'reminderSpeech');
    speak(msg, activeLang, {
      rate: 0.85,
      onEnd: () => {
        if (micSupported) {
          listen(activeLang, {
            onResult: (txt) => {
              if (/(?:taken|சாப்பிட்டேன்|ले\s*ली|yes|ஆம்)/i.test(txt)) {
                markTaken('morning_dose');
              }
            },
          });
        }
      },
    });
  };

  const startRealTimer = () => {
    setTimerActive(true);
    setTimeout(() => {
      setTimerActive(false);
      simulateReminder();
    }, 10000);
  };

  if (!rx) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t(lang, 'patientTitle')}</h2>
        <div style={{ marginBottom: 8, fontWeight: 700 }}>{t(lang, 'enterCode')}</div>
        <div className="code-display" aria-label="Entered prescription code">
          {codeInput.padEnd(6, '_')}
        </div>

        <div className="keypad" role="group" aria-label="Number pad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((key) => (
            <button
              key={key}
              type="button"
              className="keypad-btn"
              onClick={() => {
                if (key === 'C') setCodeInput('');
                else if (key === '⌫') handleBackspace();
                else handleDigit(key);
              }}
            >
              {key}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || codeInput.length !== 6}
          onClick={() => fetchRx(codeInput)}
        >
          {t(lang, 'loadRxBtn')}
        </button>

        <div style={{ marginTop: 12, fontSize: '0.85rem', color: '#475569', textAlign: 'center' }}>
          Demo codes: 123456 (தமிழ்), 234567 (हिन्दी), 345678 (English)
        </div>

        {error && (
          <div className="notice-banner" style={{ marginTop: 12, background: '#fef2f2', borderColor: '#b91c1c', color: '#991b1b' }}>
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <strong>{rx.patient?.name} {rx.patient?.age ? `(${rx.patient.age})` : ''}</strong>
          <span style={{ fontWeight: 800 }}>#{rx.code}</span>
        </div>

        {(rx.medicines || []).map((med, idx) => (
          <div
            key={med.id || idx}
            style={{
              padding: 12,
              borderRadius: 12,
              border: '2px solid #cbd5e1',
              marginBottom: 10,
              background: '#f8fafc',
            }}
          >
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              {med.name} {med.strength}
              {med.colour ? ` (${med.colour})` : ''}
            </div>
            <div>{formatMedicineLine(med, activeLang)}</div>
            {med.instructions && (
              <div style={{ fontSize: '0.9rem', color: '#475569' }}>{med.instructions}</div>
            )}
          </div>
        ))}

        <div className="field-row field-row-2" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => speak(formatPrescriptionSpeech(rx, activeLang), activeLang, { rate: 0.85 })}
          >
            🔊 {t(activeLang, 'listenAgainBtn')}
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={() => setShowQa((s) => !s)}
          >
            ❓ {t(activeLang, 'askQuestionBtn')}
          </button>
        </div>
      </div>

      {showQa && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{t(activeLang, 'askQuestionBtn')}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {(rx.medicines || []).map((m) => (
              <button
                key={m.id || m.name}
                type="button"
                className={`btn btn-sm ${unclearCount >= 2 ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => askServer(m.name)}
              >
                💊 {m.name}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => askServer(t(activeLang, 'quickWhen'))}
            >
              {t(activeLang, 'quickWhen')}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => askServer(t(activeLang, 'quickDays'))}
            >
              {t(activeLang, 'quickDays')}
            </button>
          </div>

          {micSupported && (
            <button
              type="button"
              className={`btn ${listeningQa ? 'btn-danger' : 'btn-primary'}`}
              style={{ marginBottom: 10 }}
              onClick={handleVoiceQuestion}
            >
              🎙️ {listeningQa ? t(activeLang, 'stopListeningBtn') : t(activeLang, 'speakBtn')}
            </button>
          )}

          <div className="field-row field-row-2">
            <input
              type="text"
              className="input-lg"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t(activeLang, 'askPlaceholder')}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => askServer()}
            >
              {t(activeLang, 'sendQuestionBtn')}
            </button>
          </div>

          {answer && (
            <div
              role="status"
              style={{
                marginTop: 12,
                padding: 14,
                borderRadius: 12,
                background: '#eff6ff',
                border: '2px solid #1d4ed8',
                fontWeight: 700,
              }}
            >
              {answer}
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>{t(activeLang, 'remindersTitle')}</h3>
        <div className="field-row field-row-2" style={{ marginBottom: 10 }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={simulateReminder}
          >
            🔔 {t(activeLang, 'simulateReminderBtn')}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={timerActive}
            onClick={startRealTimer}
          >
            ⏱️ {timerActive ? '10s...' : t(activeLang, 'startTimerBtn')}
          </button>
        </div>
        <button
          type="button"
          className="btn btn-success"
          onClick={() => markTaken('morning_dose')}
        >
          ✅ {t(activeLang, 'takenBtn')}
        </button>

        {adherence.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <strong>{t(activeLang, 'adherenceLogTitle')}:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              {adherence.slice(-5).map((entry) => (
                <li key={entry.id}>
                  {entry.doseId} — {entry.status} ({new Date(entry.timestamp).toLocaleTimeString()})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
