import React from 'react';
import { t, LANGUAGES } from '../i18n/translations.js';

export default function Header({ lang, showHome, onGoHome, aiNotice }) {
  const langObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  return (
    <header className="no-print">
      <div className="app-header">
        <div>
          <div className="brand">{t(lang, 'appTitle')}</div>
          <div style={{ fontSize: '0.85rem', color: '#475569' }}>
            {langObj.label} ({langObj.code})
          </div>
        </div>
        {showHome && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onGoHome}
            aria-label={t(lang, 'homeBtn')}
          >
            ← {t(lang, 'homeBtn')}
          </button>
        )}
      </div>
      {aiNotice && (
        <div className="notice-banner" role="status">
          {t(lang, 'aiFallbackNotice')} ({aiNotice})
        </div>
      )}
    </header>
  );
}
