import React from 'react';
import { t } from '../i18n/translations.js';

export default function MedicineCard({ med, index, lang, onChange, onRemove }) {
  const missing = med.missingFields || [];
  const isMissing = (field) => missing.includes(field);

  const updateField = (field, value) => {
    const next = { ...med, [field]: value };
    next.missingFields = computeMissing(next);
    onChange(index, next);
  };

  const updateFreq = (slot, val) => {
    const nextFreq = { ...med.frequency, [slot]: Math.max(0, Number(val) || 0) };
    const next = { ...med, frequency: nextFreq };
    next.missingFields = computeMissing(next);
    onChange(index, next);
  };

  const pickSuggestion = (drugName) => {
    const next = { ...med, name: drugName, suggestions: [] };
    next.missingFields = computeMissing(next);
    onChange(index, next);
  };

  return (
    <div className={`card ${missing.length > 0 ? 'card-missing' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <strong>#{index + 1} {med.name || med.rawName || t(lang, 'medName')}</strong>
        {onRemove && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onRemove(index)}
            aria-label={`Remove medicine ${index + 1}`}
          >
            ✕
          </button>
        )}
      </div>

      {!med.name && med.suggestions && med.suggestions.length > 0 && (
        <div style={{ marginBottom: 12, padding: 10, background: '#fffbeb', borderRadius: 10, border: '2px solid #d97706' }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            {t(lang, 'pickSuggestion')} ({med.rawName})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {med.suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => pickSuggestion(sug)}
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="field-row field-row-2">
        <div>
          <label className="field-label">
            {t(lang, 'medName')}
            {isMissing('name') && <span className="missing-tag">{t(lang, 'missingFieldTag')}</span>}
          </label>
          <input
            type="text"
            className={`input-lg ${isMissing('name') ? 'input-missing' : ''}`}
            value={med.name || ''}
            onChange={(e) => updateField('name', e.target.value)}
            aria-label={t(lang, 'medName')}
          />
        </div>
        <div>
          <label className="field-label">
            {t(lang, 'strength')}
            {isMissing('strength') && <span className="missing-tag">{t(lang, 'missingFieldTag')}</span>}
          </label>
          <input
            type="text"
            className={`input-lg ${isMissing('strength') ? 'input-missing' : ''}`}
            value={med.strength || ''}
            placeholder="e.g. 500mg"
            onChange={(e) => updateField('strength', e.target.value)}
            aria-label={t(lang, 'strength')}
          />
        </div>
      </div>

      <div className="field-row field-row-3">
        <div>
          <label className="field-label">
            {t(lang, 'morning')}
            {isMissing('frequency') && <span className="missing-tag">{t(lang, 'missingFieldTag')}</span>}
          </label>
          <input
            type="number"
            min="0"
            max="5"
            className={`input-lg ${isMissing('frequency') ? 'input-missing' : ''}`}
            value={med.frequency?.morning ?? 0}
            onChange={(e) => updateFreq('morning', e.target.value)}
            aria-label={t(lang, 'morning')}
          />
        </div>
        <div>
          <label className="field-label">{t(lang, 'afternoon')}</label>
          <input
            type="number"
            min="0"
            max="5"
            className={`input-lg ${isMissing('frequency') ? 'input-missing' : ''}`}
            value={med.frequency?.afternoon ?? 0}
            onChange={(e) => updateFreq('afternoon', e.target.value)}
            aria-label={t(lang, 'afternoon')}
          />
        </div>
        <div>
          <label className="field-label">{t(lang, 'night')}</label>
          <input
            type="number"
            min="0"
            max="5"
            className={`input-lg ${isMissing('frequency') ? 'input-missing' : ''}`}
            value={med.frequency?.night ?? 0}
            onChange={(e) => updateFreq('night', e.target.value)}
            aria-label={t(lang, 'night')}
          />
        </div>
      </div>

      <div className="field-row field-row-2">
        <div>
          <label className="field-label">
            {t(lang, 'timing')}
            {isMissing('timing') && <span className="missing-tag">{t(lang, 'missingFieldTag')}</span>}
          </label>
          <select
            className={`select-lg ${isMissing('timing') ? 'input-missing' : ''}`}
            value={med.timing || ''}
            onChange={(e) => updateField('timing', e.target.value)}
            aria-label={t(lang, 'timing')}
          >
            <option value="">--</option>
            <option value="after_food">{t(lang, 'afterFood')}</option>
            <option value="before_food">{t(lang, 'beforeFood')}</option>
          </select>
        </div>
        <div>
          <label className="field-label">
            {t(lang, 'days')}
            {isMissing('durationDays') && <span className="missing-tag">{t(lang, 'missingFieldTag')}</span>}
          </label>
          <input
            type="number"
            min="1"
            max="365"
            className={`input-lg ${isMissing('durationDays') ? 'input-missing' : ''}`}
            value={med.durationDays ?? ''}
            onChange={(e) => updateField('durationDays', e.target.value ? Number(e.target.value) : null)}
            aria-label={t(lang, 'days')}
          />
        </div>
      </div>

      <div className="field-row field-row-2">
        <div>
          <label className="field-label">{t(lang, 'colour')}</label>
          <select
            className="select-lg"
            value={med.colour || ''}
            onChange={(e) => updateField('colour', e.target.value)}
            aria-label={t(lang, 'colour')}
          >
            <option value="">--</option>
            <option value="white">White / வெள்ளை</option>
            <option value="yellow">Yellow / மஞ்சள்</option>
            <option value="blue">Blue / நீலம்</option>
            <option value="red">Red / சிவப்பு</option>
            <option value="pink">Pink / இளஞ்சிவப்பு</option>
            <option value="green">Green / பச்சை</option>
          </select>
        </div>
        <div>
          <label className="field-label">{t(lang, 'instructions')}</label>
          <input
            type="text"
            className="input-lg"
            value={med.instructions || ''}
            onChange={(e) => updateField('instructions', e.target.value)}
            aria-label={t(lang, 'instructions')}
          />
        </div>
      </div>
    </div>
  );
}

function computeMissing(med) {
  const missing = [];
  if (!med.name || !med.name.trim()) missing.push('name');
  if (!med.strength || !med.strength.trim()) missing.push('strength');
  const freqSum = (med.frequency?.morning || 0) + (med.frequency?.afternoon || 0) + (med.frequency?.night || 0);
  if (freqSum === 0) missing.push('frequency');
  if (!med.timing) missing.push('timing');
  if (!med.durationDays) missing.push('durationDays');
  return missing;
}
