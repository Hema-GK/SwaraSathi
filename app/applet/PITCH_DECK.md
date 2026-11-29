# SwaraSaathi – Pitch Deck (Text-Based & Structured for Hackathon Evaluation)

## Slide 1: Title & Executive Summary
- **Product Name**: SwaraSaathi ("Your Voice. Your Independence.")
- **Mission**: To provide a 100% voice-first, multilingual accessibility assistant for blind and low-vision citizens across India, enabling independence in digital form filling, grocery shopping, and document reading.
- **Core Innovation**: Seamless code-mixed speech recognition (Kanglish, Hinglish, Tanglish) combined with native script AI dialogue and strict privacy safeguards (keeping sensitive data strictly on-device).

---

## Slide 2: Problem & Solution
- **The Problem**: 
  - Over 15 million visually impaired citizens in India face severe digital exclusion.
  - Standard apps and websites rely heavily on visual tapping, complex UI layouts, keyboard entry, and English text.
  - Filling government pension/welfare forms, reading official letters/bills, and buying groceries online independently are nearly impossible without sighted assistance.
- **The Solution (SwaraSaathi)**:
  - **Voice-First Interaction**: Continuous hands-free listening with automated VAD (Voice Activity Detection), barge-in support, and natural 7-language code-switching.
  - **Guided Form Assistance**: Step-by-step form navigation that announces fields one by one, reads back answers, and handles private OTP verification securely on-device.
  - **Smart Grocery Store**: Voice product search tailored to Indian essentials (milk, rice, atta, eggs) with unit-price comparison and cart order management.
  - **Document Reader**: Instant AI-powered summaries of bills, notices, and PDFs highlighting amounts and due dates.

---

## Slide 3: Target Audience & Market Size
- **Who It Is For**:
  - **Primary Users**: Blind and low-vision individuals in India, elderly citizens with low digital literacy or difficulty reading small screens.
  - **Secondary Users**: Caregivers, NGOs, and community support workers assisting visually impaired individuals.
- **Market Size**:
  - According to WHO and Census estimates, India is home to over **15–20 million** blind and low-vision individuals.
  - In addition, India has over **140 million** senior citizens who face barriers with complex touch-screen smartphone apps.
  - Total Addressable Market (TAM): Over **150 million** Indians who benefit immensely from a voice-first, vernacular assistant.

---

## Slide 4: Technical Stack, Dependencies & Risk Mitigation
- **Key Dependencies & Services**:
  - **Speech-to-Text (STT) & Text-to-Speech (TTS)**: Sarvam AI (`saaras:v3` with `mode=codemix`, `bulbul` models) optimized for Indian languages.
  - **LLM Brain & Vision OCR**: OpenRouter (`openai/gpt-4o-mini`) for intent dispatch and document/form layout extraction.
  - **Frontend & Backend**: React 19, Vite, Tailwind CSS, Node.js & Express.
- **What Happens If Services Get Costly or Stop Working?**:
  - **Local Fallbacks**: Built-in graceful degradation. If Sarvam TTS fails, the app falls back to browser-native `speechSynthesis`. If network latency occurs, transient retries prevent jarring interruptions.
  - **Zero-Key Out-of-the-Box**: Deployed via Docker with `.env.example`, allowing local execution and testing without mandatory paid keys.
  - **Privacy Architecture**: Sensitive fields (like Aadhaar, bank account last 4 digits, passwords, and OTPs) are strictly processed and verified on-device and never stored or sent to LLMs.

---

## Slide 5: Launch & Growth Plan
- **Phase 1: Community Partnerships & Pilot (Months 1–3)**:
  - Partner with prominent Indian NGOs and blind welfare associations (e.g., National Association for the Blind - NAB, local blindness rehabilitation centers) for initial user testing and feedback.
- **Phase 2: Vernacular Digital Campaign & Word-of-Mouth (Months 4–6)**:
  - Launch audio-first promotional campaigns across accessibility forums, WhatsApp community groups, and regional radio/podcasts in Hindi, Kannada, Tamil, Telugu, Bengali, and Marathi.
- **Phase 3: Ecosystem Expansion (Months 6–12)**:
  - Expand integration support to additional government welfare forms, public utility bill payment portals, and local kirana delivery networks to fulfill the vision of complete digital independence.
