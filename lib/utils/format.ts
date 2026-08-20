import type { Locale } from '@/i18n/routing';

/**
 * ⚠️ Bu yerda ataylab `Intl.NumberFormat` ishlatilmaydi.
 *
 * Node va brauzerdagi ICU maʼlumotlari bir xil emas: `uz-UZ` uchun Node
 * "114 500" (U+00A0), Chromium esa "114,500" qaytaradi. Server va mijoz turli
 * matn chiqargani uchun React gidratatsiya xatosi (#418) yuzaga keladi va
 * narx bir zumda "sakrab" oʻzgaradi. Shuning uchun formatlash qoidalari
 * loyihaning oʻzida, aniq belgilangan.
 */
type NumberFormatRules = {
  group: string;
  decimal: string;
};

const RULES: Record<Locale, NumberFormatRules> = {
  // Oʻzbek va rus tillarida razryadlar uzilmaydigan probel bilan ajratiladi.
  uz: { group: ' ', decimal: ',' },
  ru: { group: ' ', decimal: ',' },
  en: { group: ',', decimal: '.' },
};

function groupDigits(digits: string, separator: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

function format(value: number, locale: Locale, fractionDigits: number): string {
  if (!Number.isFinite(value)) return '0';

  const rules = RULES[locale];
  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(fractionDigits);
  const [wholePart = '0', fractionPart] = fixed.split('.');

  // Ortiqcha nollarni olib tashlaymiz: 12.50 → 12,5; 12.00 → 12.
  const trimmed = fractionPart?.replace(/0+$/, '') ?? '';
  const whole = groupDigits(wholePart, rules.group);
  const result = trimmed.length > 0 ? `${whole}${rules.decimal}${trimmed}` : whole;

  return negative ? `-${result}` : result;
}

/** Narx: 245000 → "245 000". Valyuta belgisi alohida (tarjimadan) qoʻshiladi. */
export function formatPrice(value: number, locale: Locale): string {
  return format(Math.round(value), locale, 0);
}

/** Maydon: 12.456 → "12,46" (uz/ru) yoki "12.46" (en). */
export function formatArea(value: number, locale: Locale, digits = 2): string {
  return format(value, locale, digits);
}

export function formatNumber(value: number, locale: Locale, digits = 0): string {
  return format(value, locale, digits);
}

const MONTHS: Record<Locale, readonly string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Toshkent vaqti — UZ da yozgi vaqt oʻzgarishi yoʻq, doimiy UTC+5. */
const TASHKENT_OFFSET_MINUTES = 5 * 60;

/** Sana va vaqt: "20 avg 2026, 14:30" (arizalar va import tarixi uchun). */
export function formatDateTime(value: string | Date, locale: Locale): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';

  const local = new Date(date.getTime() + TASHKENT_OFFSET_MINUTES * 60_000);
  const day = local.getUTCDate();
  const month = MONTHS[locale][local.getUTCMonth()] ?? '';
  const year = local.getUTCFullYear();
  const hours = String(local.getUTCHours()).padStart(2, '0');
  const minutes = String(local.getUTCMinutes()).padStart(2, '0');

  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

/** Faqat sana: "20 avg 2026". */
export function formatDate(value: string | Date, locale: Locale): string {
  return formatDateTime(value, locale).split(',')[0] ?? '';
}
