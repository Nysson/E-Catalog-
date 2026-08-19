import { z } from 'zod';
import { ROOM_TYPES } from './rooms';

/**
 * Baza enumlarining Zod ekvivalentlari.
 * URL query-paramlar, formalar va API javoblari shu yerda tekshiriladi —
 * hech qanday ma'lumot tekshiruvsiz ilovaga kirmaydi.
 */
export const productCategorySchema = z.enum([
  'pol',
  'devor',
  'pol_devor',
  'dekor',
  'bordyur',
  'stupeni',
  'kerakli_mahsulot',
]);

export const surfaceSchema = z.enum([
  'mat',
  'glyans',
  'satin',
  'strukturali',
  'lappato',
  'antislip',
]);

export const imageTypeSchema = z.enum(['studiya', 'interyer', 'tekstura', 'video']);
export const stockStatusSchema = z.enum(['bor', 'kam', 'yoq', 'buyurtmaga']);
export const roomTypeSchema = z.enum(ROOM_TYPES);
export const leadSourceSchema = z.enum(['web', 'telegram', 'calculator']);
export const leadStatusSchema = z.enum(['yangi', 'aloqada', 'yopilgan']);
export const localeSchema = z.enum(['uz', 'ru', 'en']);

export const colorGroupSchema = z.enum([
  'oq',
  'sut',
  'bej',
  'kulrang',
  'qora',
  'jigarrang',
  'terrakota',
  'kok',
  'yashil',
]);

export const patternSchema = z.enum([
  'marmar',
  'beton',
  'yogoch',
  'gisht',
  'geometrik',
  'tosh',
  'gazlama',
  'bir_rangli',
]);

export type ProductCategory = z.infer<typeof productCategorySchema>;
export type Surface = z.infer<typeof surfaceSchema>;
export type ImageType = z.infer<typeof imageTypeSchema>;
export type StockStatus = z.infer<typeof stockStatusSchema>;
export type ColorGroup = z.infer<typeof colorGroupSchema>;
export type Pattern = z.infer<typeof patternSchema>;
export type LeadSource = z.infer<typeof leadSourceSchema>;
export type LeadStatus = z.infer<typeof leadStatusSchema>;

/** Koʻp tilli jsonb maydon. `uz` majburiy — bazadagi CHECK bilan bir xil. */
export const localizedTextSchema = z.object({
  uz: z.string(),
  ru: z.string().optional(),
  en: z.string().optional(),
});

export type LocalizedText = z.infer<typeof localizedTextSchema>;

/**
 * Bazadan kelgan `jsonb` qiymatidan tanlangan tildagi matnni oladi.
 * Tarjima boʻlmasa oʻzbekchaga, u ham boʻlmasa boʻsh satrga tushadi.
 */
export function pickLocalized(value: unknown, locale: string): string {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';

  const record = value as Record<string, unknown>;
  const candidates = [record[locale], record.uz, record.ru, record.en];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.length > 0) return candidate;
  }

  return '';
}

/** Plitka oʻlchamini "60×120" koʻrinishida yozadi. */
export function formatSize(width: number, height: number): string {
  const format = (value: number) =>
    Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
  return `${format(width)}×${format(height)}`;
}
