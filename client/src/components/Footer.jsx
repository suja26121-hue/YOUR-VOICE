import React from 'react';
import { t } from '../i18n/translations.js';

export default function Footer({ lang }) {
  return (
    <footer className="app-footer">
      {t(lang, 'footerDisclaimer')}
    </footer>
  );
}
