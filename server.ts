import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildBrainSystemPrompt } from './supabase/functions/brain/systemPrompt.ts';
import type { BrainAppState } from './supabase/functions/brain/systemPrompt.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_LANGUAGES = new Set([
  'hi-IN',
  'en-IN',
  'kn-IN',
  'ta-IN',
  'te-IN',
  'bn-IN',
  'mr-IN',
]);

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

app.use(express.json({ limit: '14mb' }));

// CORS + OPTIONS for all /api routes
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, x-client-info, apikey'
  );
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

function splitTtsChunks(text: string, maxLen = 440): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?।\n])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current + (current ? ' ' : '') + sentence).length <= maxLen) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) {
        chunks.push(current);
        current = '';
      }
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Split very long sentence on commas or spaces
        const words = sentence.split(' ');
        let piece = '';
        for (const word of words) {
          if ((piece + (piece ? ' ' : '') + word).length <= maxLen) {
            piece = piece ? `${piece} ${word}` : word;
          } else {
            if (piece) chunks.push(piece);
            piece = word.slice(0, maxLen);
          }
        }
        if (piece) current = piece;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

// 1. Speech-to-Text (Sarvam AI)
app.post('/api/stt', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const sarvamKey = process.env.SARVAM_API_KEY?.trim();
    if (!sarvamKey) {
      res.status(503).json({
        error: 'SARVAM_API_KEY is not configured. Please add it in Secrets.',
      });
      return;
    }

    const file = req.file;
    if (!file || !file.buffer || file.buffer.length === 0) {
      res.status(400).json({ error: 'Audio file is required.' });
      return;
    }

    const rawLang = typeof req.body?.language_code === 'string' ? req.body.language_code.trim() : 'unknown';
    const languageCode = ALLOWED_LANGUAGES.has(rawLang) || rawLang === 'unknown' ? rawLang : 'unknown';

    const sendToSarvam = async (
      modelName: string,
      includeLangCode: boolean,
      mode?: 'codemix' | 'transcribe'
    ) => {
      const form = new FormData();
      const rawMime = (file.mimetype || 'audio/wav').split(';')[0].trim();
      const ext = rawMime.includes('wav')
        ? 'wav'
        : rawMime.includes('mp4')
        ? 'mp4'
        : rawMime.includes('ogg')
        ? 'ogg'
        : 'webm';
      const blob = new Blob([new Uint8Array(file.buffer)], { type: rawMime });
      form.append('file', blob, `speech.${ext}`);
      form.append('model', modelName);
      if (mode) {
        form.append('mode', mode);
      }
      if (includeLangCode && languageCode !== 'unknown') {
        form.append('language_code', languageCode);
      }

      return fetch('https://api.sarvam.ai/speech-to-text', {
        method: 'POST',
        headers: {
          'api-subscription-key': sarvamKey,
        },
        body: form,
      });
    };

    // Use saaras:v3 with mode=codemix first so Kanglish/Hinglish/code-mixed speech
    // (e.g. English product/form words inside Kannada) transcribes naturally.
    // Omit language_code when unknown so English onboarding names are not forced into Devanagari.
    let response = await sendToSarvam('saaras:v3', languageCode !== 'unknown', 'codemix');
    if (!response.ok) {
      response = await sendToSarvam('saaras:v4', languageCode !== 'unknown', 'codemix');
    }
    if (!response.ok) {
      response = await sendToSarvam('saarika:v2.5', languageCode !== 'unknown');
    }
    if (!response.ok && languageCode !== 'unknown') {
      response = await sendToSarvam('saarika:v2.5', false);
    }

    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { error: rawText };
    }

    if (!response.ok) {
      const errDetail =
        (typeof parsed.error === 'string' && parsed.error) ||
        (typeof parsed.message === 'string' && parsed.message) ||
        `Sarvam STT error (${response.status})`;
      console.error('[STT error]', response.status, errDetail);
      res.status(response.status).json({ error: errDetail });
      return;
    }

    const transcript = typeof parsed.transcript === 'string' ? parsed.transcript.trim() : '';
    const detectedLang =
      typeof parsed.language_code === 'string' && ALLOWED_LANGUAGES.has(parsed.language_code)
        ? parsed.language_code
        : languageCode;

    res.json({
      transcript,
      language_code: detectedLang,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'STT processing failed';
    console.error('[STT exception]', message);
    res.status(500).json({ error: message });
  }
});

// 2. Text-to-Speech (Sarvam AI)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const sarvamKey = process.env.SARVAM_API_KEY?.trim();
    if (!sarvamKey) {
      res.status(503).json({
        error: 'SARVAM_API_KEY is not configured. Please add it in Secrets.',
      });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      res.status(400).json({ error: 'Text is required for TTS.' });
      return;
    }

    const rawLang = typeof req.body?.language_code === 'string' ? req.body.language_code.trim() : 'en-IN';
    const targetLanguageCode = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'en-IN';

    const sanitizedText = text.replace(/[·•]/g, ', ').replace(/\s+/g, ' ').trim();
    const chunks = splitTtsChunks(sanitizedText, 380);
    const audios: string[] = [];

    for (const chunk of chunks) {
      if (!chunk.trim()) continue;
      const callSarvamTts = (model: string, speaker: string) =>
        fetch('https://api.sarvam.ai/text-to-speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-subscription-key': sarvamKey,
          },
          body: JSON.stringify({
            text: chunk,
            target_language_code: targetLanguageCode,
            speaker,
            model,
          }),
        });

      let response = await callSarvamTts('bulbul:v2', 'anushka');
      if (!response.ok) {
        response = await callSarvamTts('bulbul:v3', 'kavya');
      }
      if (!response.ok) {
        response = await callSarvamTts('bulbul:v1', 'anushka');
      }
      if (!response.ok) {
        response = await callSarvamTts('bulbula', 'anushka');
      }

      const rawText = await response.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { error: rawText };
      }

      if (!response.ok) {
        const errDetail =
          (typeof parsed.error === 'string' && parsed.error) ||
          (typeof parsed.message === 'string' && parsed.message) ||
          `Sarvam TTS error (${response.status})`;
        console.error('[TTS error]', response.status, errDetail);
        // Fall back to empty audio list rather than failing the whole order placement response
        continue;
      }

      if (Array.isArray(parsed.audios) && typeof parsed.audios[0] === 'string') {
        audios.push(parsed.audios[0]);
      }
    }

    res.json({ audios });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS processing failed';
    res.status(500).json({ error: message });
  }
});

// 3. Brain (OpenRouter openai/gpt-4o-mini)
app.post('/api/brain', async (req: Request, res: Response) => {
  try {
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!openRouterKey) {
      res.status(503).json({
        error: 'OPENROUTER_API_KEY is not configured. Please add it in Secrets.',
      });
      return;
    }

    const body = req.body ?? {};
    const appState: BrainAppState = body.appState;
    const rawHistory = Array.isArray(body.history) ? body.history : [];

    if (!appState || typeof appState !== 'object') {
      res.status(400).json({ error: 'appState is required.' });
      return;
    }

    const last12: Array<{ role: 'user' | 'assistant'; text: string }> = rawHistory
      .slice(-12)
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
          typeof (m as { text?: string }).text === 'string'
      );

    const systemPrompt = buildBrainSystemPrompt(appState);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...last12.map((m) => ({
        role: m.role,
        content: m.text,
      })),
    ];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openRouterKey}`,
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'SwaraSaathi',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.3,
      }),
    });

    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { error: rawText };
    }

    if (!response.ok) {
      const errObj = parsed.error as { message?: string } | string | undefined;
      const errMsg =
        typeof errObj === 'string'
          ? errObj
          : typeof errObj?.message === 'string'
          ? errObj.message
          : `OpenRouter error (${response.status})`;
      res.status(response.status).json({ error: errMsg });
      return;
    }

    const choices = Array.isArray(parsed.choices) ? parsed.choices : [];
    const content =
      (choices[0] as { message?: { content?: string } } | undefined)?.message?.content ?? '';

    try {
      const cleanJson = stripJsonFences(content);
      const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
      const brainOut = JSON.parse(jsonMatch ? jsonMatch[0] : cleanJson) as {
        speech?: unknown;
        actions?: unknown;
      };
      const speech = typeof brainOut.speech === 'string' ? brainOut.speech : '';
      const actions = Array.isArray(brainOut.actions) ? brainOut.actions : [];
      res.json({ speech, actions });
    } catch {
      console.error('[Brain JSON parse error]', content);
      res.status(502).json({ error: 'Model returned invalid JSON.' });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Brain processing failed';
    res.status(500).json({ error: message });
  }
});

// 4. Vision (OpenRouter openai/gpt-4o-mini)
app.post('/api/vision', async (req: Request, res: Response) => {
  try {
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!openRouterKey) {
      res.status(503).json({
        error: 'OPENROUTER_API_KEY is not configured. Please add it in Secrets.',
      });
      return;
    }

    const { mode, fileName, mimeType, dataBase64, language } = req.body ?? {};

    if (mode !== 'form' && mode !== 'document') {
      res.status(400).json({ error: 'Invalid vision mode.' });
      return;
    }
    if (typeof mimeType !== 'string' || typeof dataBase64 !== 'string' || !dataBase64) {
      res.status(400).json({ error: 'mimeType and dataBase64 are required.' });
      return;
    }

    const isImage = mimeType.startsWith('image/');
    const isPdf = mimeType === 'application/pdf';
    if (!isImage && !isPdf) {
      res.status(400).json({ error: 'Only images and PDF files are supported.' });
      return;
    }

    const byteLength = Buffer.byteLength(dataBase64, 'base64');
    if (byteLength > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: 'File exceeds the 8 MB limit.' });
      return;
    }

    const targetLang =
      typeof language === 'string' && ALLOWED_LANGUAGES.has(language) ? language : 'en-IN';

    const promptText =
      mode === 'form'
        ? `You are reading an uploaded form photo or PDF for a blind user. Extract every visible fillable field, label, or blank line. Return ONLY a valid JSON object (no markdown fences).
Only if the file is completely blank, corrupted, or totally illegible noise, return {"error":"unreadable"}.
Otherwise ALWAYS return:
{
  "title": "short form title in ${targetLang}",
  "purpose": "1 sentence plain-language explanation of the form in ${targetLang}",
  "fields": [
    { "id": "camelCaseId", "label": "human label in ${targetLang}", "type": "text" | "phone" | "email" | "date" | "number", "sensitive": boolean }
  ]
}
Maximum 12 fields. Mark any password, OTP, PIN, CVV, card number, or full 12-digit Aadhaar field as "sensitive": true.
Write title, purpose, and all field labels in ${targetLang} (using native script whenever ${targetLang} is not en-IN).`
        : `You are reading an uploaded bill, letter, notice, receipt, form, or document for a blind user. Extract and summarize all readable content. Return ONLY a valid JSON object (no markdown fences).
Only if the file is completely blank, corrupted, or totally illegible noise, return {"error":"unreadable"}.
Otherwise ALWAYS return:
{
  "docType": "e.g. Electricity Bill, Bank Notice, Hospital Receipt, Application Form",
  "summary": "2 short sentences in simple words written in ${targetLang} (native script)",
  "keyFacts": [ { "label": "fact label in ${targetLang}", "value": "fact value" } ],
  "amounts": [ { "label": "amount description in ${targetLang}", "value": "amount with ₹ if applicable" } ],
  "deadlines": [ { "label": "deadline description in ${targetLang}", "date": "date string" } ],
  "actionsNeeded": [ "short action step in ${targetLang}" ],
  "fullText": "complete extracted text from the document"
}`;

    const attachmentPart = isPdf
      ? {
          type: 'file',
          file: {
            filename: typeof fileName === 'string' && fileName ? fileName : 'document.pdf',
            file_data: `data:application/pdf;base64,${dataBase64}`,
          },
        }
      : {
          type: 'image_url',
          image_url: {
            url: `data:${mimeType};base64,${dataBase64}`,
          },
        };

    const callOpenRouterVision = async (pdfEngine?: 'pdf-text' | 'mistral-ocr') => {
      const payload: Record<string, unknown> = {
        model: 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [{ type: 'text', text: promptText }, attachmentPart],
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      };
      if (isPdf && pdfEngine) {
        payload.plugins = [{ id: 'file-parser', pdf: { engine: pdfEngine } }];
      }

      return fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openRouterKey}`,
          'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
          'X-Title': 'SwaraSaathi',
        },
        body: JSON.stringify(payload),
      });
    };

    const parseVisionPayload = async (resp: globalThis.Response) => {
      const rawText = await resp.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { error: rawText };
      }

      if (!resp.ok) {
        const errObj = parsed.error as { message?: string } | string | undefined;
        const errMsg =
          typeof errObj === 'string'
            ? errObj
            : typeof errObj?.message === 'string'
            ? errObj.message
            : `OpenRouter Vision error (${resp.status})`;
        return { ok: false as const, status: resp.status, errMsg };
      }

      const choices = Array.isArray(parsed.choices) ? parsed.choices : [];
      const content =
        (choices[0] as { message?: { content?: string } } | undefined)?.message?.content ?? '';

      try {
        const cleanJson = stripJsonFences(content);
        const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
        const result = JSON.parse(jsonMatch ? jsonMatch[0] : cleanJson) as Record<string, unknown>;
        return { ok: true as const, result };
      } catch {
        console.error('[Vision JSON parse error]', content);
        return { ok: true as const, result: { error: 'unreadable' } as Record<string, unknown> };
      }
    };

    let attempt = await parseVisionPayload(
      await callOpenRouterVision(isPdf ? 'pdf-text' : undefined)
    );
    if (
      isPdf &&
      (!attempt.ok || attempt.result.error === 'unreadable')
    ) {
      attempt = await parseVisionPayload(await callOpenRouterVision('mistral-ocr'));
    }
    if (!attempt.ok && isPdf) {
      attempt = await parseVisionPayload(await callOpenRouterVision(undefined));
    }

    if (!attempt.ok) {
      console.error('[Vision error]', attempt.status, attempt.errMsg);
      res.status(attempt.status).json({ error: attempt.errMsg });
      return;
    }

    const result = attempt.result;
    if (result.error === 'unreadable') {
      res.json({ error: 'unreadable' });
      return;
    }

    if (mode === 'form') {
      const allowedTypes = new Set(['text', 'phone', 'email', 'date', 'number']);
      const rawFields = Array.isArray(result.fields) ? result.fields.slice(0, 12) : [];
      const fields = rawFields
        .map((item, idx) => {
          const f = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          const rawLabel = typeof f.label === 'string' ? f.label.trim() : '';
          if (!rawLabel) return null;
          const rawId = typeof f.id === 'string' ? f.id.trim() : '';
          const safeId = rawId.replace(/[^a-zA-Z0-9_]/g, '') || `field${idx + 1}`;
          const rawType = typeof f.type === 'string' ? f.type.trim().toLowerCase() : 'text';
          const safeType = allowedTypes.has(rawType) ? rawType : 'text';
          return {
            id: safeId,
            label: rawLabel,
            type: safeType,
            sensitive: Boolean(f.sensitive),
          };
        })
        .filter((x): x is { id: string; label: string; type: string; sensitive: boolean } =>
          Boolean(x)
        );

      if (fields.length === 0) {
        res.json({ error: 'unreadable' });
        return;
      }

      res.json({
        title: typeof result.title === 'string' && result.title.trim() ? result.title.trim() : 'Scanned Form',
        purpose:
          typeof result.purpose === 'string' && result.purpose.trim()
            ? result.purpose.trim()
            : 'Fill out the extracted fields.',
        fields,
      });
    } else {
      res.json({
        docType: typeof result.docType === 'string' && result.docType.trim() ? result.docType.trim() : 'Document',
        summary: typeof result.summary === 'string' ? result.summary : '',
        keyFacts: Array.isArray(result.keyFacts) ? result.keyFacts : [],
        amounts: Array.isArray(result.amounts) ? result.amounts : [],
        deadlines: Array.isArray(result.deadlines) ? result.deadlines : [],
        actionsNeeded: Array.isArray(result.actionsNeeded) ? result.actionsNeeded : [],
        fullText: typeof result.fullText === 'string' ? result.fullText : '',
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Vision processing failed';
    console.error('[Vision exception]', message);
    res.status(500).json({ error: message });
  }
});

// JSON error handler for Multer / body size errors
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object' && 'message' in err) {
    res.status(400).json({ error: String((err as { message: unknown }).message) });
    return;
  }
  next();
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (transformed?.code) {
          const code = transformed.code
            .replace('console.debug("[vite] connecting...");', '')
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled in preview */'
            );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.send(code);
          return;
        }
      } catch {
        // Fall through to Vite middleware
      }
      next();
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SwaraSaathi server running on http://localhost:${port}`);
  });
}

startServer();
