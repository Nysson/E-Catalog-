import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { routing, type Locale } from '@/i18n/routing';

/**
 * Marshrut segmentidan kelgan `locale` qiymatini tekshiradi.
 * Notoʻgʻri boʻlsa 404 qaytaradi, aks holda tipni Locale ga toraytiradi.
 */
export function assertLocale(locale: string): Locale {
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  return locale;
}
