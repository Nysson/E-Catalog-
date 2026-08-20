import { z } from 'zod';
import { ROOM_TYPES } from './rooms';
import {
  colorGroupSchema,
  patternSchema,
  productCategorySchema,
  surfaceSchema,
  type ColorGroup,
} from './schema';

/**
 * Katalog filtrlarining yagona manbasi.
 *
 * Har bir filtr URL query-paramda aks etadi: havolani ulashish mumkin,
 * orqaga/oldinga tugmalari ishlaydi va sahifa SEO uchun indekslanadi.
 * Param nomlari oʻzbekcha — marshrut nomlari bilan bir uslubda.
 */
export const SORT_OPTIONS = ['ommabop', 'yangi', 'arzon', 'qimmat'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const DENSITY_OPTIONS = [2, 3, 4] as const;
export type Density = (typeof DENSITY_OPTIONS)[number];

export const PAGE_SIZE = 24;

/** Filtr paneli uchun statik roʻyxatlar (fasetlar faqat sonini beradi). */
export const FILTER_VALUES = {
  rooms: ROOM_TYPES,
  categories: productCategorySchema.options,
  surfaces: surfaceSchema.options,
  colors: colorGroupSchema.options,
  patterns: patternSchema.options,
} as const;

/** Rang filtri matn emas, vizual doiralar bilan koʻrsatiladi. */
export const COLOR_SWATCHES: Record<ColorGroup, string> = {
  oq: '#F7F6F3',
  sut: '#EFE6D8',
  bej: '#E3D6C2',
  kulrang: '#C0BEBA',
  qora: '#33343A',
  jigarrang: '#8A6440',
  terrakota: '#B8763E',
  kok: '#5E7C93',
  yashil: '#6E8A6B',
};

/** Eng ommabop formatlar — fasetda boʻlmasa ham roʻyxat boshida turadi. */
export const POPULAR_SIZES = [
  '60x120',
  '60x60',
  '30x60',
  '20x120',
  '120x240',
  '20x20',
] as const;

const csv = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0),
  )
  .pipe(z.array(z.string()).max(24));

const optionalCsv = <T extends z.ZodTypeAny>(item: T) =>
  csv
    .transform((values) => values.filter((value) => item.safeParse(value).success))
    .transform((values) => (values.length > 0 ? (values as z.infer<T>[]) : undefined))
    .optional()
    .catch(undefined);

const boolFlag = z
  .enum(['1', '0', 'true', 'false'])
  .transform((value) => value === '1' || value === 'true')
  .optional()
  .catch(undefined);

const positiveNumber = z.coerce
  .number()
  .positive()
  .max(1_000_000_000)
  .optional()
  .catch(undefined);

/** URL query-paramlar sxemasi. Har bir nomaʼlum yoki notoʻgʻri qiymat tashlab yuboriladi. */
export const catalogParamsSchema = z.object({
  q: z.string().trim().min(1).max(120).optional().catch(undefined),
  xona: optionalCsv(z.enum(ROOM_TYPES)),
  kategoriya: optionalCsv(productCategorySchema),
  olcham: optionalCsv(z.string().regex(/^\d{1,3}x\d{1,3}$/)),
  rang: optionalCsv(colorGroupSchema),
  sirt: optionalCsv(surfaceSchema),
  naqsh: optionalCsv(patternSchema),
  brend: optionalCsv(z.string().regex(/^[a-z0-9-]{1,60}$/)),
  davlat: optionalCsv(z.string().min(2).max(40)),
  kolleksiya: optionalCsv(z.string().regex(/^[a-z0-9-]{1,60}$/)),
  narx_min: positiveNumber,
  narx_max: positiveNumber,
  sovuq: boolFlag,
  rektifikat: boolFlag,
  antislip: boolFlag,
  pei: z.coerce.number().int().min(1).max(5).optional().catch(undefined),
  mavjud: boolFlag,
  saralash: z.enum(SORT_OPTIONS).optional().catch(undefined),
  sahifa: z.coerce.number().int().min(1).max(500).optional().catch(undefined),
  zichlik: z.coerce
    .number()
    .int()
    .refine((value): value is Density => DENSITY_OPTIONS.includes(value as Density))
    .optional()
    .catch(undefined),
});

export type CatalogParams = z.infer<typeof catalogParamsSchema>;

/** Ko‘p qiymatli filtrlarning param nomlari — chip va tozalash uchun. */
export const MULTI_KEYS = [
  'xona',
  'kategoriya',
  'olcham',
  'rang',
  'sirt',
  'naqsh',
  'brend',
  'davlat',
  'kolleksiya',
] as const;

export type MultiKey = (typeof MULTI_KEYS)[number];

export const BOOL_KEYS = ['sovuq', 'rektifikat', 'antislip', 'mavjud'] as const;
export type BoolKey = (typeof BOOL_KEYS)[number];

export function parseCatalogParams(
  input: Record<string, string | string[] | undefined>,
): CatalogParams {
  const normalized: Record<string, string> = {};

  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    normalized[key] = Array.isArray(value) ? value.join(',') : value;
  }

  return catalogParamsSchema.parse(normalized);
}

/** Filtrlardan URL query satrini yigʻadi (boʻsh qiymatlar tushib qoladi). */
export function buildCatalogQuery(params: CatalogParams): string {
  const search = new URLSearchParams();

  const set = (key: string, value: string | undefined) => {
    if (value && value.length > 0) search.set(key, value);
  };

  set('q', params.q);
  for (const key of MULTI_KEYS) {
    const values = params[key];
    if (values && values.length > 0) search.set(key, values.join(','));
  }
  for (const key of BOOL_KEYS) {
    if (params[key] === true) search.set(key, '1');
  }
  if (params.narx_min !== undefined) set('narx_min', String(params.narx_min));
  if (params.narx_max !== undefined) set('narx_max', String(params.narx_max));
  if (params.pei !== undefined) set('pei', String(params.pei));
  if (params.saralash && params.saralash !== 'ommabop') set('saralash', params.saralash);
  if (params.zichlik !== undefined) set('zichlik', String(params.zichlik));
  if (params.sahifa !== undefined && params.sahifa > 1) set('sahifa', String(params.sahifa));

  const query = search.toString();
  return query.length > 0 ? `?${query}` : '';
}

/** Koʻp qiymatli filtrda bitta qiymatni qoʻshadi/olib tashlaydi va sahifani 1 ga qaytaradi. */
export function toggleMultiValue(
  params: CatalogParams,
  key: MultiKey,
  value: string,
): CatalogParams {
  const current = params[key] ?? [];
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];

  return {
    ...params,
    [key]: next.length > 0 ? next : undefined,
    sahifa: undefined,
  };
}

export function setBoolFilter(
  params: CatalogParams,
  key: BoolKey,
  value: boolean,
): CatalogParams {
  return { ...params, [key]: value ? true : undefined, sahifa: undefined };
}

export function clearAllFilters(params: CatalogParams): CatalogParams {
  return {
    q: params.q,
    saralash: params.saralash,
    zichlik: params.zichlik,
  };
}

/** Nechta filtr faol — mobil tugmadagi raqam uchun. */
export function countActiveFilters(params: CatalogParams): number {
  let count = 0;

  for (const key of MULTI_KEYS) count += params[key]?.length ?? 0;
  for (const key of BOOL_KEYS) if (params[key]) count += 1;
  if (params.narx_min !== undefined || params.narx_max !== undefined) count += 1;
  if (params.pei !== undefined) count += 1;

  return count;
}

export function hasActiveFilters(params: CatalogParams): boolean {
  return countActiveFilters(params) > 0;
}
