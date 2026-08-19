import { defineRouting } from 'next-intl/routing';

export const locales = ['uz', 'ru', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'uz';

/**
 * Barcha tillar URL prefiksi bilan ishlaydi: /uz, /ru, /en.
 * Sabab: hreflang va SEO uchun har bir til alohida kanonik URL'ga ega bo'lishi shart.
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  localeDetection: true,
});

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** <html lang="..."> va hreflang uchun to'liq BCP-47 kodlari. */
export const htmlLang: Record<Locale, string> = {
  uz: 'uz-UZ',
  ru: 'ru-UZ',
  en: 'en-US',
};

/** Til almashtirgichda ko'rsatiladigan nomlar (har biri o'z tilida). */
export const localeLabels: Record<Locale, string> = {
  uz: "O'zbekcha",
  ru: 'Русский',
  en: 'English',
};

export const localeShortLabels: Record<Locale, string> = {
  uz: 'UZ',
  ru: 'RU',
  en: 'EN',
};
