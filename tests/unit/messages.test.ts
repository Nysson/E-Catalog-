import { describe, expect, it } from 'vitest';
import uz from '@/messages/uz.json';
import ru from '@/messages/ru.json';
import en from '@/messages/en.json';
import { locales } from '@/i18n/routing';

type Json = { [key: string]: string | Json };

function flatten(obj: Json, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : flatten(value, path);
  });
}

const bundles: Record<string, Json> = { uz: uz as Json, ru: ru as Json, en: en as Json };

describe('tarjima fayllari', () => {
  it('har bir til uchun bundle mavjud', () => {
    for (const locale of locales) {
      expect(bundles[locale], `${locale}.json topilmadi`).toBeDefined();
    }
  });

  it('kalitlar barcha tillarda bir xil', () => {
    const reference = flatten(uz as Json).sort();

    for (const locale of ['ru', 'en'] as const) {
      const keys = flatten(bundles[locale] as Json).sort();
      const missing = reference.filter((key) => !keys.includes(key));
      const extra = keys.filter((key) => !reference.includes(key));

      expect(missing, `${locale}.json da yetishmayotgan kalitlar`).toEqual([]);
      expect(extra, `${locale}.json da ortiqcha kalitlar`).toEqual([]);
    }
  });

  it('boʼsh qiymat yoʼq', () => {
    for (const [locale, bundle] of Object.entries(bundles)) {
      const walk = (obj: Json, prefix = ''): void => {
        for (const [key, value] of Object.entries(obj)) {
          const path = prefix ? `${prefix}.${key}` : key;
          if (typeof value === 'string') {
            expect(value.trim(), `${locale}: ${path} boʼsh`).not.toBe('');
          } else {
            walk(value, path);
          }
        }
      };
      walk(bundle);
    }
  });
});
