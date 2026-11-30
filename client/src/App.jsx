import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import DoctorScreen from './screens/DoctorScreen.jsx';
import PatientScreen from './screens/PatientScreen.jsx';
import PharmacistScreen from './screens/PharmacistScreen.jsx';

export default function App() {
  const [lang, setLang] = useState('ta-IN');
  const [role, setRole] = useState('home');
  const [initialCode, setInitialCode] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code && /^\d{6}$/.test(code)) {
      setInitialCode(code);
      setRole('patient');
    }

    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (!data.aiConfigured && data.notice) {
          setAiNotice(data.notice);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        showHome={role !== 'home'}
        onGoHome={() => {
          setRole('home');
          setInitialCode('');
        }}
        aiNotice={aiNotice}
      />

      <main className="main-content">
        {role === 'home' && (
          <HomeScreen
            lang={lang}
            onChangeLang={setLang}
            onSelectRole={(r) => setRole(r)}
          />
        )}
        {role === 'doctor' && (
          <DoctorScreen lang={lang} onAiNotice={setAiNotice} />
        )}
        {role === 'patient' && (
          <PatientScreen lang={lang} initialCode={initialCode} />
        )}
        {role === 'pharmacist' && <PharmacistScreen lang={lang} />}
      </main>

      <Footer lang={lang} />
    </div>
  );
}
