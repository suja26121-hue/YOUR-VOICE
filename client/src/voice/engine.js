import { t } from '../i18n/translations.js';

let activeRecognition = null;
let silenceTimer = null;

function getRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isRecognitionSupported() {
  return Boolean(getRecognitionCtor());
}

export function hasVoiceForLang(lang) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return true; // voices may load asynchronously
  const prefix = (lang || 'en-IN').split('-')[0].toLowerCase();
  return voices.some((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function speak(text, lang = 'ta-IN', { rate = 0.9, onEnd } = {}) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) {
    if (onEnd) onEnd();
    return { hasVoice: false };
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang.split('-')[0].toLowerCase();
  const matched =
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matched) utter.voice = matched;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
  return { hasVoice: Boolean(matched) || voices.length === 0 };
}

export function stop() {
  if (silenceTimer) {
    clearTimeout(silenceTimer);
    silenceTimer = null;
  }
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // ignore
    }
    activeRecognition = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Listen for speech in `lang`.
 * Enforces 8s silence timeout (prompts once then stops) and <0.6 confidence retry.
 */
export function listen(
  lang = 'ta-IN',
  { onInterim, onResult, onLowConfidence, onSilenceTimeout, onError, onEnd } = {}
) {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    if (onError) onError('SpeechRecognition not supported');
    return;
  }

  stop();

  const rec = new Ctor();
  activeRecognition = rec;
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  let gotFinal = false;

  const resetSilenceTimer = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      if (!gotFinal) {
        speak(t(lang, 'stillTherePrompt'), lang);
        stop();
        if (onSilenceTimeout) onSilenceTimeout();
      }
    }, 8000);
  };

  resetSilenceTimer();

  rec.onresult = (event) => {
    resetSilenceTimer();
    let interimText = '';
    let finalText = '';
    let finalConf = 1;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalText += res[0].transcript;
        finalConf = typeof res[0].confidence === 'number' && res[0].confidence > 0 ? res[0].confidence : 0.85;
      } else {
        interimText += res[0].transcript;
      }
    }

    if (interimText && onInterim) {
      onInterim(interimText);
    }

    if (finalText) {
      gotFinal = true;
      if (silenceTimer) {
        clearTimeout(silenceTimer);
        silenceTimer = null;
      }
      if (!finalText.trim() || finalConf < 0.6) {
        speak(t(lang, 'didNotHear'), lang);
        if (onLowConfidence) onLowConfidence(finalText, finalConf);
      } else if (onResult) {
        onResult(finalText.trim(), finalConf);
      }
    }
  };

  rec.onerror = (e) => {
    if (silenceTimer) clearTimeout(silenceTimer);
    if (e.error === 'no-speech') {
      speak(t(lang, 'didNotHear'), lang);
      if (onLowConfidence) onLowConfidence('', 0);
    } else if (onError) {
      onError(e.error);
    }
  };

  rec.onend = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    activeRecognition = null;
    if (onEnd) onEnd();
  };

  rec.start();
}
