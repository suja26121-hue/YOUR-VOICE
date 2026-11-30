import React from 'react';
import { LANGUAGES } from '../i18n/translations.js';
import { speak } from '../voice/engine.js';

export default function LanguageSelector({ value, onChange, label }) {
  const handleSelect = (langObj) => {
    onChange(langObj.code);
    speak(langObj.speakName, langObj.code);
  };

  return (
    <div>
      {label && <h2 style={{ fontSize: '1.15rem', margin: '0 0 10px' }}>{label}</h2>}
      <div className="lang-grid" role="group" aria-label={label || 'Language selection'}>
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            className={`lang-btn ${value === l.code ? 'active' : ''}`}
            onClick={() => handleSelect(l)}
            aria-pressed={value === l.code}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
