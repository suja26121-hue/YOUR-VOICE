import React, { useState } from 'react';
import { t, formatMedicineLine, formatPrescriptionSpeech } from '../i18n/translations.js';
import { speak } from '../voice/engine.js';

export default function PharmacistScreen({ lang }) {
  const [code, setCode] = useState('');
  const [rx, setRx] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadRx = async () => {
    const clean = code.trim();
    if (!/^\d{6}$/.test(clean)) {
      setError('Enter a valid 6-digit code');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const resp = await fetch(`/api/prescriptions/${clean}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Not found');
      setRx(data);
    } catch (err) {
      setError(err.message);
      setRx(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card no-print">
        <h2 style={{ marginTop: 0 }}>{t(lang, 'pharmacistTitle')}</h2>
        <div className="field-row field-row-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="input-lg"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            aria-label={t(lang, 'enterCode')}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading || code.length !== 6}
            onClick={loadRx}
          >
            {t(lang, 'loadRxBtn')}
          </button>
        </div>
        {error && (
          <div className="notice-banner" style={{ marginTop: 10, background: '#fef2f2', borderColor: '#b91c1c', color: '#991b1b' }}>
            {error}
          </div>
        )}
      </div>

      {rx && (
        <div className="card">
          <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: 10, marginBottom: 14 }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>
              Rx #{rx.code}
            </div>
            <div>
              {t(lang, 'patientName')}: <strong>{rx.patient?.name}</strong>
              {rx.patient?.age ? ` | ${t(lang, 'patientAge')}: ${rx.patient.age}` : ''}
            </div>
          </div>

          <ol style={{ paddingLeft: 24, margin: '0 0 16px' }}>
            {(rx.medicines || []).map((m, idx) => (
              <li key={m.id || idx} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>
                  {m.name} {m.strength} ({m.dose || '1 tablet'})
                </div>
                <div>{formatMedicineLine(m, lang)}</div>
                {m.colour && <div>{t(lang, 'colour')}: {m.colour}</div>}
                {m.instructions && <div>{t(lang, 'instructions')}: {m.instructions}</div>}
              </li>
            ))}
          </ol>

          <div className="field-row field-row-2 no-print">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => speak(formatPrescriptionSpeech(rx, lang), lang)}
            >
              🔊 {t(lang, 'readAloudBtn')}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => window.print()}
            >
              🖨️ {t(lang, 'printBtn')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
