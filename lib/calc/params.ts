import { z } from 'zod';
import { WASTE_OPTIONS, type WastePercent } from './tile-calculator';

/**
 * Kalkulyator holati URL da saqlanadi: hisobni havola sifatida ulashish
 * mumkin (Telegram'ga tashlash, sotuvchiga yuborish) va orqaga tugmasi ishlaydi.
 */
export const ROOM_SHAPES = ['tugri', 'l', 'qismlar'] as const;
export type RoomShape = (typeof ROOM_SHAPES)[number];

const decimal = z.coerce.number().min(0).max(1000).catch(0);

export const calcParamsSchema = z.object({
  shakl: z.enum(ROOM_SHAPES).catch('tugri'),
  /** Toʻgʻri toʻrtburchak: uzunlik va kenglik, metrda. */
  u: decimal.default(4),
  k: decimal.default(3),
  /** L-shakl uchun kesilgan burchak. */
  lu: decimal.default(0),
  lk: decimal.default(0),
  /** "Qismlar" rejimi: "4x3;2x1.5" koʻrinishida. */
  qismlar: z.string().max(200).optional().catch(undefined),
  /** Devorni ham hisoblaymizmi. */
  devor: z
    .enum(['0', '1'])
    .transform((value) => value === '1')
    .catch(false),
  /** Devor balandligi, metrda. */
  b: decimal.default(2.7),
  /** Eshiklar soni (standart 0.9 × 2.1 m). */
  eshik: z.coerce.number().int().min(0).max(20).catch(0),
  /** Derazalar soni (standart 1.4 × 1.5 m). */
  deraza: z.coerce.number().int().min(0).max(20).catch(0),
  zaxira: z.coerce
    .number()
    .refine((value): value is WastePercent => WASTE_OPTIONS.includes(value as WastePercent))
    .catch(10),
  /** Tanlangan plitka slug'i — quti va narx hisoblash uchun. */
  plitka: z
    .string()
    .regex(/^[a-z0-9-]{1,120}$/)
    .optional()
    .catch(undefined),
});

export type CalcParams = z.infer<typeof calcParamsSchema>;

export const DEFAULT_CALC_PARAMS: CalcParams = {
  shakl: 'tugri',
  u: 4,
  k: 3,
  lu: 0,
  lk: 0,
  qismlar: undefined,
  devor: false,
  b: 2.7,
  eshik: 0,
  deraza: 0,
  zaxira: 10,
  plitka: undefined,
};

/** Standart eshik va deraza oʻlchamlari (Oʻzbekistondagi tipik qiymatlar). */
export const DOOR_SIZE = { width: 0.9, height: 2.1 } as const;
export const WINDOW_SIZE = { width: 1.4, height: 1.5 } as const;

export function parseCalcParams(
  input: Record<string, string | string[] | undefined>,
): CalcParams {
  const normalized: Record<string, string> = {};

  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    normalized[key] = Array.isArray(value) ? (value[0] ?? '') : value;
  }

  return calcParamsSchema.parse(normalized);
}

/** Faqat standartdan farq qiladigan qiymatlar URL ga tushadi. */
export function buildCalcQuery(params: CalcParams): string {
  const search = new URLSearchParams();

  if (params.shakl !== 'tugri') search.set('shakl', params.shakl);
  if (params.u !== DEFAULT_CALC_PARAMS.u) search.set('u', String(params.u));
  if (params.k !== DEFAULT_CALC_PARAMS.k) search.set('k', String(params.k));
  if (params.shakl === 'l') {
    if (params.lu > 0) search.set('lu', String(params.lu));
    if (params.lk > 0) search.set('lk', String(params.lk));
  }
  if (params.shakl === 'qismlar' && params.qismlar) search.set('qismlar', params.qismlar);
  if (params.devor) {
    search.set('devor', '1');
    if (params.b !== DEFAULT_CALC_PARAMS.b) search.set('b', String(params.b));
    if (params.eshik > 0) search.set('eshik', String(params.eshik));
    if (params.deraza > 0) search.set('deraza', String(params.deraza));
  }
  if (params.zaxira !== DEFAULT_CALC_PARAMS.zaxira) search.set('zaxira', String(params.zaxira));
  if (params.plitka) search.set('plitka', params.plitka);

  const query = search.toString();
  return query.length > 0 ? `?${query}` : '';
}

/** "4x3;2x1.5" → [{length: 4, width: 3}, {length: 2, width: 1.5}] */
export function parseParts(
  value: string | undefined,
): Array<{ length: number; width: number }> {
  if (!value) return [];

  return value
    .split(';')
    .map((part) => part.split('x'))
    .map(([length, width]) => ({
      length: Number.parseFloat(length ?? '0') || 0,
      width: Number.parseFloat(width ?? '0') || 0,
    }))
    .filter((part) => part.length > 0 && part.width > 0)
    .slice(0, 10);
}

export function serializeParts(
  parts: ReadonlyArray<{ length: number; width: number }>,
): string {
  return parts
    .filter((part) => part.length > 0 && part.width > 0)
    .map((part) => `${part.length}x${part.width}`)
    .join(';');
}
