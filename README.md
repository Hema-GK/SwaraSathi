# SwaraSaathi – Your Voice. Your Independence.

A voice-first multilingual assistant designed for blind and low-vision users in India. Supports continuous hands-free listening with barge-in across 7 Indian languages (`en-IN`, `hi-IN`, `kn-IN`, `ta-IN`, `te-IN`, `bn-IN`, `mr-IN`).

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment secrets (in AI Studio **Settings → Secrets** or a local `.env` file based on `.env.example`):
   - `SARVAM_API_KEY` — Sarvam AI API subscription key for `saarika:v2.5` speech-to-text and `bulbul:v2` text-to-speech.
   - `OPENROUTER_API_KEY` — OpenRouter API key for `openai/gpt-4o-mini` conversational brain and vision scanning.
3. Run the development server on port 3000:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Secrets List

| Secret | Used By | Purpose |
| --- | --- | --- |
| `SARVAM_API_KEY` | `server.ts` (`/api/stt`, `/api/tts`) | Multilingual Indian STT & TTS |
| `OPENROUTER_API_KEY` | `server.ts` (`/api/brain`, `/api/vision`) | Intent orchestration, form & document vision |

No API keys are ever stored in client code or committed to the repository.

## Architecture

- **Backend Proxy (`server.ts`)**: Express server with CORS and `OPTIONS` support exposing `/api/stt`, `/api/tts`, `/api/brain`, and `/api/vision`, plus Vite middleware in dev mode.
- **System Prompt (`supabase/functions/brain/systemPrompt.ts`)**: Single editable prompt enforcing native-script 2-sentence responses, read-back confirmation, and strict JSON action output.
- **Voice Engine (`src/lib/voice.ts`)**:
  - Continuous Web Audio `AnalyserNode` VAD with adaptive noise floor, 400 ms `DelayNode` pre-roll, 150 ms speech onset, 1100 ms silence cutoff, and 400 ms minimum segment filter.
  - Barge-in (`BARGE_IN_MULTIPLIER = 4`) interrupts TTS playback immediately when the user speaks.
  - Automatic fallback to browser `SpeechRecognition` and `speechSynthesis` if Sarvam fails twice consecutively.
  - 12-second silence handler (repeats question twice, then focuses typed input).
  - Voice pause/resume commands across all 7 languages.
- **Client Modules**:
  - `src/lib/api.ts`: Retry-capable API client with exponential backoff.
  - `src/lib/validators.ts`: Client-side phone, email, DOB, last-4 validation and OTP digit scrubbing.
  - `src/lib/actions.ts`: Safe action dispatcher.
  - `src/state/AppContext.tsx`: React state + `localStorage` persistence (excluding OTP & sensitive fields).
  - `src/data/catalog.ts`: 20-item Indian grocery catalog with fuzzy search and per-unit comparison.
  - `src/data/strings.ts`: Localized phrases across all 7 languages.

## Live vs Demo Features

- **Live**:
  - Sarvam AI voice input (`saarika:v2.5`) & voice output (`bulbul:v2`, speaker `anushka`)
  - OpenRouter (`openai/gpt-4o-mini`) multilingual brain & code-switching
  - OpenRouter Vision form scanner & document/bill reader (images & PDFs up to 8 MB)
- **Demo / Planned**:
  - Pension Details Update form & scanned form submissions (demo reference IDs; nothing sent to external departments)
  - Grocery shopping catalog & cart checkout (demo catalog & demo order IDs; Blinkit/ONDC integration planned)
  - Ticket/appointment bookings (coming soon)

## Safety Design

- **Confirmation Gates**: `confirm_form_submit` and `confirm_order` execute ONLY when client-side `pendingConfirmation` explicitly equals `"form"` or `"order"`.
- **OTP Isolation**: The demo OTP is generated in memory, entered only in a masked keyboard input (`type="password"`), never spoken by the assistant, never persisted to `localStorage` or chat history, and never sent to any server. During the OTP step, runs of 4+ digits in speech are scrubbed to `[number]` before reaching the brain.
- **Sensitive-Field Exclusion**: Scanned form fields marked `sensitive: true` (passwords, OTPs, PINs, CVVs, card numbers, full Aadhaar) are never asked by voice and never sent to `/api/brain`.
- **Strict Validation**: Phone numbers, emails, past dates of birth, and 4-digit suffixes are validated client-side before updating form state.
