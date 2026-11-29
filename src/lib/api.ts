import type { LanguageCode } from '../data/strings';
import type { BrainAppState } from '../../supabase/functions/brain/systemPrompt';

export interface BrainAction {
  type: string;
  [key: string]: unknown;
}

export interface BrainResponse {
  speech: string;
  actions: BrainAction[];
}

export interface ScannedFormField {
  id: string;
  label: string;
  type: 'text' | 'phone' | 'email' | 'date' | 'number';
  sensitive: boolean;
}

export interface VisionFormResult {
  title: string;
  purpose: string;
  fields: ScannedFormField[];
  error?: string;
}

export interface VisionDocumentResult {
  docType: string;
  summary: string;
  keyFacts: Array<{ label: string; value: string }>;
  amounts: Array<{ label: string; value: string }>;
  deadlines: Array<{ label: string; date: string }>;
  actionsNeeded: string[];
  fullText: string;
  error?: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options?: { maxRetries?: number; onRetry?: (attempt: number) => void }
): Promise<Response> {
  const maxRetries = options?.maxRetries ?? 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.status >= 500 && attempt < maxRetries) {
        if (attempt >= 2) {
          options?.onRetry?.(attempt);
        }
        await new Promise((r) => setTimeout(r, 400 * attempt));
        continue;
      }
      return response;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        if (attempt >= 2) {
          options?.onRetry?.(attempt);
        }
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Network error');
}

async function parseJsonSafe<T>(response: Response): Promise<T> {
  const text = await response.text();
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(cleaned);
  } catch {
    throw new ApiError(text || `Invalid response (${response.status})`, response.status);
  }

  if (!response.ok) {
    const msg =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new ApiError(msg, response.status);
  }

  return data as T;
}

export async function callStt(
  audioBlob: Blob,
  languageCode: LanguageCode | 'unknown',
  onRetry?: (attempt: number) => void
): Promise<{ transcript: string; language_code: string }> {
  const form = new FormData();
  const ext = audioBlob.type.includes('wav')
    ? 'wav'
    : audioBlob.type.includes('mp4')
    ? 'mp4'
    : 'webm';
  form.append('file', audioBlob, `utterance.${ext}`);
  form.append('language_code', languageCode);

  const response = await fetchWithRetry(
    '/api/stt',
    {
      method: 'POST',
      body: form,
    },
    { maxRetries: 3, onRetry }
  );

  return parseJsonSafe<{ transcript: string; language_code: string }>(response);
}

export async function callTts(
  text: string,
  languageCode: LanguageCode,
  onRetry?: (attempt: number) => void
): Promise<{ audios: string[] }> {
  const response = await fetchWithRetry(
    '/api/tts',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        language_code: languageCode,
      }),
    },
    { maxRetries: 3, onRetry }
  );

  return parseJsonSafe<{ audios: string[] }>(response);
}

export async function callBrain(
  payload: {
    language: LanguageCode | 'unknown';
    history: Array<{ role: 'user' | 'assistant'; text: string }>;
    appState: BrainAppState;
  },
  onRetry?: (attempt: number) => void
): Promise<BrainResponse> {
  const response = await fetchWithRetry(
    '/api/brain',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: payload.language,
        history: payload.history.slice(-12),
        appState: payload.appState,
      }),
    },
    { maxRetries: 3, onRetry }
  );

  const data = await parseJsonSafe<{ speech?: unknown; actions?: unknown }>(response);
  return {
    speech: typeof data.speech === 'string' ? data.speech : '',
    actions: Array.isArray(data.actions) ? (data.actions as BrainAction[]) : [],
  };
}

export async function callVision(
  payload: {
    mode: 'form' | 'document';
    fileName: string;
    mimeType: string;
    dataBase64: string;
    language: LanguageCode | 'unknown';
  },
  onRetry?: (attempt: number) => void
): Promise<VisionFormResult | VisionDocumentResult> {
  const response = await fetchWithRetry(
    '/api/vision',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    { maxRetries: 2, onRetry }
  );

  return parseJsonSafe<VisionFormResult | VisionDocumentResult>(response);
}
