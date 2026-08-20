import { z } from 'zod';
import {
  colorGroupSchema,
  patternSchema,
  productCategorySchema,
  surfaceSchema,
} from '@/lib/catalog/schema';
import { ROOM_TYPES } from '@/lib/catalog/rooms';
import type { ImportKind } from './columns';

/** Excel'dan oʻqilgan bitta qator: sarlavha → qiymat. */
export type RawRow = Record<string, string | number | boolean | null>;

export type RowError = {
  /** Excel'dagi qator raqami (sarlavha 1-qator). */
  row: number;
  column: string;
  message: string;
  value: string;
};

export type ValidatedImport = {
  rows: Array<Record<string, unknown>>;
  errors: RowError[];
  /** Xatosiz qatorlarning artikullari — oldindan koʻrishda kerak. */
  skus: string[];
};

const TRUE_WORDS = new Set(['ha', 'да', 'yes', 'true', '1', '+', 'bor', 'y']);
const FALSE_WORDS = new Set(['yoq', 'yoʻq', "yo'q", 'нет', 'no', 'false', '0', '-', '']);

/** "ha"/"да"/"1" → true. Admin turli koʻrinishda yozishi mumkin. */
export function parseBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined) return undefined;

  const text = String(value).trim().toLowerCase();
  if (text === '') return undefined;
  if (TRUE_WORDS.has(text)) return true;
  if (FALSE_WORDS.has(text)) return false;
  return undefined;
}

/**
 * "1 234,5" yoki "1 234.5" → 1234.5.
 * Excel'dan matn sifatida kelgan raqamlarni ham qabul qiladi.
 */
export function parseNumber(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (value === null || value === undefined) return undefined;

  const text = String(value).replace(/ /g, '').replace(/\s/g, '').replace(',', '.').trim();

  if (text === '') return undefined;

  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** "oq, kulrang" → ["oq", "kulrang"] */
export function parseList(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  return String(value)
    .split(/[,;]/)
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 0);
}

function text(value: unknown): string {
  return value === null || value === undefined ? '' : String(value).trim();
}

const ROOM_SET = new Set<string>(ROOM_TYPES);
const COLOR_SET = new Set<string>(colorGroupSchema.options);

/**
 * Qatorlarni tekshiradi va bazaga yoziladigan koʻrinishga oʻgiradi.
 *
 * Xato qator butun importni toʻxtatmaydi: u xatolar roʻyxatiga tushadi,
 * qolgan qatorlar esa yoziladi. Admin xatolarni alohida fayl qilib yuklab
 * olishi va tuzatib qayta yuborishi mumkin.
 */
export function validateRows(kind: ImportKind, raw: RawRow[]): ValidatedImport {
  return kind === 'products' ? validateProducts(raw) : validateStock(raw);
}

function validateProducts(raw: RawRow[]): ValidatedImport {
  const rows: Array<Record<string, unknown>> = [];
  const errors: RowError[] = [];
  const skus: string[] = [];
  const seen = new Set<string>();

  raw.forEach((row, index) => {
    // Excel'da 1-qator — sarlavha, shuning uchun +2.
    const rowNumber = index + 2;
    const get = (header: string) => row[header] ?? null;
    const rowErrors: RowError[] = [];

    const fail = (column: string, message: string, value: unknown) => {
      rowErrors.push({ row: rowNumber, column, message, value: text(value) });
    };

    const sku = text(get('Artikul (SKU)'));
    if (sku.length === 0) {
      fail('Artikul (SKU)', 'Artikul boʻsh', '');
    } else if (seen.has(sku)) {
      fail('Artikul (SKU)', 'Bu artikul faylda takrorlangan', sku);
    }
    seen.add(sku);

    const nameUz = text(get('Nomi (uz)'));
    if (nameUz.length === 0) fail('Nomi (uz)', 'Nom boʻsh', '');

    const category = text(get('Kategoriya')).toLowerCase();
    if (!productCategorySchema.safeParse(category).success) {
      fail('Kategoriya', 'Notoʻgʻri kategoriya', category);
    }

    const surface = text(get('Sirt')).toLowerCase();
    if (!surfaceSchema.safeParse(surface).success) {
      fail('Sirt', 'Notoʻgʻri sirt turi', surface);
    }

    const width = parseNumber(get('Eni, sm'));
    if (width === undefined || width <= 0) fail('Eni, sm', 'Eni notoʻgʻri', get('Eni, sm'));

    const height = parseNumber(get('Boʻyi, sm'));
    if (height === undefined || height <= 0)
      fail('Boʻyi, sm', 'Boʻyi notoʻgʻri', get('Boʻyi, sm'));

    const sqmPerBox = parseNumber(get('Qutidagi m²'));
    if (sqmPerBox === undefined || sqmPerBox <= 0) {
      fail('Qutidagi m²', 'Qutidagi m² boʻsh yoki notoʻgʻri', get('Qutidagi m²'));
    }

    const colorHex = text(get('Rang kodi'));
    if (colorHex.length > 0 && !/^#[0-9A-Fa-f]{6}$/.test(colorHex)) {
      fail('Rang kodi', 'Rang #RRGGBB koʻrinishida boʻlishi kerak', colorHex);
    }

    const pattern = text(get('Naqsh')).toLowerCase();
    if (pattern.length > 0 && !patternSchema.safeParse(pattern).success) {
      fail('Naqsh', 'Notoʻgʻri naqsh', pattern);
    }

    const pei = parseNumber(get('PEI klass'));
    if (pei !== undefined && (pei < 1 || pei > 5)) {
      fail('PEI klass', 'PEI 1 dan 5 gacha boʻlishi kerak', pei);
    }

    const rooms = parseList(get('Xonalar')).filter((room) => {
      if (ROOM_SET.has(room)) return true;
      fail('Xonalar', 'Notoʻgʻri xona turi', room);
      return false;
    });

    const colors = parseList(get('Ranglar')).filter((color) => {
      if (COLOR_SET.has(color)) return true;
      fail('Ranglar', 'Notoʻgʻri rang', color);
      return false;
    });

    const isSale = parseBoolean(get('Chegirmada'));
    const oldPrice = parseNumber(get('Eski narx, m²'));
    if (isSale === true && oldPrice === undefined) {
      fail('Eski narx, m²', 'Chegirma uchun eski narx toʻldirilishi shart', '');
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      return;
    }

    const name: Record<string, string> = { uz: nameUz };
    const nameRu = text(get('Nomi (ru)'));
    const nameEn = text(get('Nomi (en)'));
    if (nameRu) name.ru = nameRu;
    if (nameEn) name.en = nameEn;

    const description: Record<string, string> = {};
    for (const [header, key] of [
      ['Tavsif (uz)', 'uz'],
      ['Tavsif (ru)', 'ru'],
      ['Tavsif (en)', 'en'],
    ] as const) {
      const value = text(get(header));
      if (value) description[key] = value;
    }

    const record: Record<string, unknown> = {
      sku,
      name,
      category,
      surface,
      width_cm: width as number,
      height_cm: height as number,
      sqm_per_box: sqmPerBox as number,
    };

    if (Object.keys(description).length > 0) record.description = description;
    if (rooms.length > 0) record.room_types = rooms;
    if (colors.length > 0) record.color_group = colors;
    if (colorHex) record.color_hex = colorHex;
    if (pattern) record.pattern = pattern;

    const optionalNumbers: Array<[string, string]> = [
      ['Qalinligi, mm', 'thickness_mm'],
      ['PEI klass', 'pei_class'],
      ['Qutidagi dona', 'pcs_per_box'],
      ['Quti ogʻirligi, kg', 'weight_per_box_kg'],
      ['Narx, m² (soʻm)', 'price_per_sqm'],
      ['Narx, quti (soʻm)', 'price_per_box'],
      ['Eski narx, m²', 'old_price_per_sqm'],
    ];

    for (const [header, key] of optionalNumbers) {
      const value = parseNumber(get(header));
      if (value !== undefined) record[key] = value;
    }

    const optionalTexts: Array<[string, string]> = [
      ['Kolleksiya kodi', 'collection_slug'],
      ['Brend kodi', 'brand_slug'],
      ['Antislip klass', 'antislip_class'],
    ];

    for (const [header, key] of optionalTexts) {
      const value = text(get(header));
      if (value) record[key] = value;
    }

    const optionalBooleans: Array<[string, string]> = [
      ['Sovuqqa chidamli', 'frost_resistant'],
      ['Rektifikatsiya', 'rectified'],
      ['Narx koʻrinsin', 'price_visible'],
      ['Faol', 'is_active'],
      ['Yangi', 'is_new'],
      ['Chegirmada', 'is_sale'],
    ];

    for (const [header, key] of optionalBooleans) {
      const value = parseBoolean(get(header));
      if (value !== undefined) record[key] = value;
    }

    // Quti narxi koʻrsatilmagan boʻlsa, m² narxidan hisoblaymiz.
    if (record.price_per_sqm !== undefined && record.price_per_box === undefined) {
      record.price_per_box = Math.round(
        (record.price_per_sqm as number) * (sqmPerBox as number),
      );
    }

    rows.push(record);
    skus.push(sku);
  });

  return { rows, errors, skus };
}

const stockRowSchema = z.object({
  sku: z.string().min(1),
  store_slug: z.string().min(1),
  qty_sqm: z.number().min(0),
  low_threshold: z.number().min(0).optional(),
  is_order_only: z.boolean().optional(),
});

function validateStock(raw: RawRow[]): ValidatedImport {
  const rows: Array<Record<string, unknown>> = [];
  const errors: RowError[] = [];
  const skus: string[] = [];

  raw.forEach((row, index) => {
    const rowNumber = index + 2;
    const get = (header: string) => row[header] ?? null;

    const candidate = {
      sku: text(get('Artikul (SKU)')),
      store_slug: text(get('Doʻkon kodi')).toLowerCase(),
      qty_sqm: parseNumber(get('Qoldiq, m²')),
      low_threshold: parseNumber(get('Kam qolgan chegara')),
      is_order_only: parseBoolean(get('Buyurtmaga')),
    };

    const parsed = stockRowSchema.safeParse(candidate);

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        const header =
          key === 'sku'
            ? 'Artikul (SKU)'
            : key === 'store_slug'
              ? 'Doʻkon kodi'
              : key === 'qty_sqm'
                ? 'Qoldiq, m²'
                : key;

        errors.push({
          row: rowNumber,
          column: header,
          message: key === 'qty_sqm' ? 'Qoldiq notoʻgʻri' : 'Maydon boʻsh yoki notoʻgʻri',
          value: text(candidate[key as keyof typeof candidate]),
        });
      }
      return;
    }

    rows.push(parsed.data);
    skus.push(parsed.data.sku);
  });

  return { rows, errors, skus };
}
