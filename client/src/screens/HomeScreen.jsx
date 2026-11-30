import React from 'react';
import LanguageSelector from '../components/LanguageSelector.jsx';
import { t } from '../i18n/translations.js';

export default function HomeScreen({ lang, onChangeLang, onSelectRole }) {
  return (
    <div>
      <div className="card">
        <LanguageSelector
          value={lang}
          onChange={onChangeLang}
          label={t(lang, 'chooseLang')}
        />
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 12px' }}>
          {t(lang, 'chooseRole')}
        </h2>
        <div className="role-grid">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectRole('doctor')}
          >
            🩺 {t(lang, 'roleDoctor')}
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={() => onSelectRole('patient')}
          >
            💊 {t(lang, 'rolePatient')}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onSelectRole('pharmacist')}
          >
            🏥 {t(lang, 'rolePharmacist')}
          </button>
        </div>
      </div>
    </div>
  );
}
