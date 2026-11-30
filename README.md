# YOUR VOICE — Multilingual Voice-First Prescription Assistant

**YOUR VOICE** is a hackathon prototype for India that helps doctors dictate prescriptions in Tanglish/Tamil/Hindi/English, lets elderly patients hear their prescription slowly in their own language and ask grounded questions (by name or tablet colour), and gives pharmacists a clean printable view.

## One-Command Start

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000). No `.env` file or API keys are required.

## Demo Flow

1. **Home Screen**: Choose a language (Tamil `தமிழ்` is pre-selected; tapping any language speaks its name aloud) and select **Doctor**, **Patient**, or **Pharmacist**.
2. **Doctor Screen**:
   - Speak using the mic (or type in the input box — both run the exact same extraction pipeline).
   - Example Tanglish input: `Metformin 500, காலைல ஒண்ணு, night ஒண்ணு, after food, முப்பது நாட்கள்`
   - Review the editable medicine cards (missing fields are highlighted in red and prompted aloud; fuzzy drug matches show top 3 suggestions for manual selection).
   - Pick the patient's language, apply voice/typed corrections (e.g. `நாட்களை 15 ஆக மாற்று` or `change days to 15`), and tap **Confirm** (`உறுதி`).
   - Receive a unique 6-digit code and QR code.
3. **Patient Screen**:
   - Enter a 6-digit code on the big number pad (or scan the QR / open `/?code=123456`).
   - Pre-seeded demo codes: `123456` (Tamil), `234567` (Hindi), `345678` (English).
   - Listen to the slow read-back, ask grounded questions (e.g. `"வெள்ளை மாத்திரையை எப்போ சாப்பிடணும்?"`), or simulate dose reminders and log adherence.
4. **Pharmacist Screen**:
   - Enter the 6-digit code to view a clean, large, printable prescription and read it aloud.

## How the Fallback Works

- **No LLM key required**: When `LLM_API_KEY` is not set, the app displays *"AI key not set, using basic extraction"* and uses `server/extract.js` (rule-based Tanglish/Tamil/Hindi/English parser + ~80-drug catalog with Levenshtein fuzzy matching & Tamil/Hindi transliteration).
- **Voice layer**: `client/src/voice/engine.js` wraps browser `SpeechRecognition` (`webkitSpeechRecognition`) and `speechSynthesis` behind a clean interface (`listen(lang)`, `speak(text, lang)`, `stop()`) so an Indian-language speech service (e.g. Bhashini/AI4Bharat) can be swapped in later. If `SpeechRecognition` is unavailable, the mic hides gracefully and typed input works identically.

## Optional AI Key Setup

Copy `.env.example` to `.env` and set:

```env
LLM_PROVIDER=gemini   # or anthropic
LLM_MODEL=gemini-2.0-flash
LLM_API_KEY=your_key_here
```

Even when enabled, every LLM response is checked by a server-side hallucination guard (`validateLLMOutput`) that rejects any drug name or number not present in the original input and falls back to rule-based extraction.

## Running Unit Tests

```bash
npm test
```

## Known Limits

- Browser `SpeechRecognition` and `speechSynthesis` quality for regional Indian languages depends on the user's browser and OS voice packs (typed input and visual text always work as first-class paths).
- Data is stored in a local JSON file (`/app/data/prescriptions.json`), intended for single-container hackathon demos rather than multi-node production.
- **Disclaimer**: Demo only. Not medical advice. Sample data only.
