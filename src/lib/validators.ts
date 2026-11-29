import type { LocalizedStrings } from '../data/strings';

export interface ValidationResult {
  valid: boolean;
  normalized: string;
  errorKey?: keyof LocalizedStrings;
}

const INDIC_ZERO_CODES = [
  0x0966, // Devanagari ०-९
  0x0ce6, // Kannada ೦-೯
  0x0be6, // Tamil ௦-௯
  0x0c66, // Telugu ౦-౯
  0x09e6, // Bengali ০-৯
];

export function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const code = ch.charCodeAt(0);
    let replaced = ch;
    for (const base of INDIC_ZERO_CODES) {
      if (code >= base && code <= base + 9) {
        replaced = String(code - base);
        break;
      }
    }
    out += replaced;
  }
  return out;
}

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function validatePhone(raw: string): ValidationResult {
  let cleaned = normalizeDigits(raw).replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }

  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }
  return { valid: false, normalized: raw, errorKey: 'invalidPhone' };
}

export function validateEmail(raw: string): ValidationResult {
  const cleaned = normalizeDigits(raw)
    .trim()
    .toLowerCase()
    .replace(/\s+at\s+/g, '@')
    .replace(/\s+dot\s+/g, '.')
    .replace(/\s+/g, '');

  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }
  return { valid: false, normalized: raw, errorKey: 'invalidEmail' };
}

export function validateDob(raw: string): ValidationResult {
  const normalized = normalizeDigits(raw).trim();
  let day = 0;
  let month = 0;
  let year = 0;

  // Match DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, DD MM YYYY
  const dmy = /^(\d{1,2})[/\-.\s]+(\d{1,2})[/\-.\s]+(\d{4})$/.exec(normalized);
  // Match YYYY-MM-DD or YYYY/MM/DD
  const ymd = /^(\d{4})[/\-.\s]+(\d{1,2})[/\-.\s]+(\d{1,2})$/.exec(normalized);
  // Match "15 August 1955" or "15th Aug 1955"
  const dMonY = /^(\d{1,2})(?:st|nd|rd|th)?[\s,/-]+([a-zA-Z]+)[\s,/-]+(\d{4})$/.exec(normalized);
  // Match "August 15, 1955"
  const monDY = /^([a-zA-Z]+)[\s,/-]+(\d{1,2})(?:st|nd|rd|th)?[\s,/-]+(\d{4})$/.exec(normalized);

  if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
    year = Number(dmy[3]);
  } else if (ymd) {
    year = Number(ymd[1]);
    month = Number(ymd[2]);
    day = Number(ymd[3]);
  } else if (dMonY) {
    day = Number(dMonY[1]);
    month = MONTHS[dMonY[2].toLowerCase()] || 0;
    year = Number(dMonY[3]);
  } else if (monDY) {
    month = MONTHS[monDY[1].toLowerCase()] || 0;
    day = Number(monDY[2]);
    year = Number(monDY[3]);
  } else {
    return { valid: false, normalized: raw, errorKey: 'invalidDob' };
  }

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return { valid: false, normalized: raw, errorKey: 'invalidDob' };
  }

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return { valid: false, normalized: raw, errorKey: 'invalidDob' };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (candidate >= today) {
    return { valid: false, normalized: raw, errorKey: 'invalidDob' };
  }

  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return { valid: true, normalized: `${dd}/${mm}/${year}` };
}

export function validateLast4(raw: string): ValidationResult {
  const digits = normalizeDigits(raw).replace(/\D/g, '');
  if (/^\d{4}$/.test(digits)) {
    return { valid: true, normalized: digits };
  }
  return { valid: false, normalized: raw, errorKey: 'invalidLast4' };
}

export function validateField(
  fieldId: string,
  fieldType: 'text' | 'phone' | 'email' | 'date' | 'number',
  value: string
): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', errorKey: 'invalidRequired' };
  }

  if (fieldId === 'phone' || fieldType === 'phone') {
    return validatePhone(trimmed);
  }
  if (fieldId === 'email' || fieldType === 'email') {
    return validateEmail(trimmed);
  }
  if (fieldId === 'dob' || fieldType === 'date') {
    return validateDob(trimmed);
  }
  if (fieldId === 'aadhaarLast4' || fieldId === 'bankAccountLast4') {
    return validateLast4(trimmed);
  }
  if (fieldType === 'number') {
    const numeric = normalizeDigits(trimmed).replace(/[\s,]/g, '');
    if (/^\d+(\.\d+)?$/.test(numeric)) {
      return { valid: true, normalized: numeric };
    }
    return { valid: false, normalized: trimmed, errorKey: 'invalidNumber' };
  }

  return { valid: true, normalized: trimmed };
}

export function scrubDigitsForOtp(text: string): string {
  return normalizeDigits(text).replace(/\d{4,}/g, '[number]');
}

export function hasHeavyDigits(text: string): boolean {
  return /\d{4,}/.test(normalizeDigits(text));
}
