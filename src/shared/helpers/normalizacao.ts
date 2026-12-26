import { padLeft, sanitizeXmlChars, stripAccents, UF_CODES } from '@brasil-fiscal/core';

export function onlyDigits(value: string | number | undefined | null): string {
  return String(value ?? '').replace(/\D/g, '');
}

export function cleanText(value: string | number | undefined | null, maxLen = 0): string {
  const cleaned = stripAccents(sanitizeXmlChars(String(value ?? ''))).trim();
  return maxLen > 0 ? cleaned.slice(0, maxLen) : cleaned;
}

export function normalizePlaca(value: string | undefined | null): string {
  return String(value ?? '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 7);
}

export function normalizeCep8(value: string | number | undefined | null): string {
  let digits = onlyDigits(value).slice(0, 8);
  if (digits.length === 7) {
    digits = `0${digits}`;
  }
  return digits;
}

/**
 * Schema XSD MDF-e v3.00 exige RNTRC com exatamente 8 digitos ([0-9]{8}).
 * Se possuir mais de 8 digitos (padrao ANTT 9 digitos), utiliza os ultimos 8;
 * se possuir de 1 a 7 digitos, completa com zeros a esquerda.
 */
export function normalizeRntrc(value: string | number | undefined | null): string {
  const digits = onlyDigits(value);
  if (!digits) return '';
  if (digits.length > 8) return digits.slice(digits.length - 8);
  if (digits.length < 8) return padLeft(digits, 8);
  return digits;
}

export function normalizeTpRod(value: string | number | undefined | null): string {
  const digits = onlyDigits(value);
  if (!digits) return '01';
  const n = Number.parseInt(digits, 10);
  if (n >= 1 && n <= 6) return padLeft(n, 2);
  return '01';
}

export function normalizeTpCar(value: string | number | undefined | null): string {
  const digits = onlyDigits(value);
  if (!digits) return '00';
  const n = Number.parseInt(digits, 10);
  if (n >= 0 && n <= 5) return padLeft(n, 2);
  return '00';
}

export function resolveUfCode(uf: string | undefined | null): string {
  const sigla = String(uf ?? '')
    .trim()
    .toUpperCase();
  const code = UF_CODES[sigla];
  return code !== undefined ? padLeft(code, 2) : '';
}
