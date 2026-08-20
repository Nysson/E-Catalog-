import { z } from 'zod';
import { createStaticSupabase } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/database.types';
import { isSupabaseConfigured } from '@/lib/env';
import { imageTypeSchema, stockStatusSchema } from './schema';
import { PAGE_SIZE, type CatalogParams } from './filters';

const localized = z.record(z.string(), z.string()).nullable().default({});

const imageSchema = z.object({
  url: z.string(),
  alt: localized,
  type: imageTypeSchema,
  blur: z.string().nullable().default(null),
});

export const productCardSchema = z.object({
  id: z.string(),
  sku: z.string(),
  slug: z.string(),
  name: localized,
  category: z.string(),
  size: z.string(),
  width_cm: z.number(),
  height_cm: z.number(),
  surface: z.string(),
  color_hex: z.string().nullable(),
  pattern: z.string().nullable(),
  price_per_sqm: z.number().nullable(),
  price_per_box: z.number().nullable(),
  old_price_per_sqm: z.number().nullable(),
  price_visible: z.boolean(),
  is_new: z.boolean(),
  is_sale: z.boolean(),
  brand_slug: z.string().nullable(),
  brand_name: z.string().nullable(),
  collection_slug: z.string().nullable(),
  collection_name: localized,
  stock_status: stockStatusSchema,
  stock_qty: z.number(),
  sqm_per_box: z.number().nullable(),
  weight_per_box_kg: z.number().nullable().default(null),
  images: z.array(imageSchema).default([]),
});

export type ProductCard = z.infer<typeof productCardSchema>;

const facetEntrySchema = z.object({
  value: z.string(),
  // Brend yorligʻi — oddiy matn, kolleksiyaniki — koʻp tilli jsonb obyekt.
  label: z
    .union([z.string(), z.record(z.string(), z.string())])
    .nullable()
    .optional(),
  count: z.number(),
});

export type FacetEntry = z.infer<typeof facetEntrySchema>;

const facetsSchema = z.object({
  rooms: z.array(facetEntrySchema).default([]),
  categories: z.array(facetEntrySchema).default([]),
  sizes: z.array(facetEntrySchema).default([]),
  colors: z.array(facetEntrySchema).default([]),
  surfaces: z.array(facetEntrySchema).default([]),
  patterns: z.array(facetEntrySchema).default([]),
  brands: z.array(facetEntrySchema).default([]),
  countries: z.array(facetEntrySchema).default([]),
  collections: z.array(facetEntrySchema).default([]),
  flags: z.object({
    frost: z.number().default(0),
    rectified: z.number().default(0),
    antislip: z.number().default(0),
    in_stock: z.number().default(0),
  }),
  price: z.object({ min: z.number().default(0), max: z.number().default(0) }),
});

export type CatalogFacets = z.infer<typeof facetsSchema>;

const catalogResultSchema = z.object({
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  items: z.array(productCardSchema),
  facets: facetsSchema,
});

export type CatalogResult = z.infer<typeof catalogResultSchema> & { configured: boolean };

const EMPTY_RESULT: CatalogResult = {
  total: 0,
  limit: PAGE_SIZE,
  offset: 0,
  items: [],
  configured: false,
  facets: {
    rooms: [],
    categories: [],
    sizes: [],
    colors: [],
    surfaces: [],
    patterns: [],
    brands: [],
    countries: [],
    collections: [],
    flags: { frost: 0, rectified: 0, antislip: 0, in_stock: 0 },
    price: { min: 0, max: 0 },
  },
};

type CatalogRpcArgs = Database['public']['Functions']['catalog_search']['Args'];

/** Filtrlarni RPC argumentlariga oʻgiradi. */
function toRpcArgs(params: CatalogParams, limit: number, offset: number): CatalogRpcArgs {
  return {
    p_query: params.q ?? undefined,
    p_rooms: params.xona ?? undefined,
    p_categories: params.kategoriya ?? undefined,
    p_sizes: params.olcham ?? undefined,
    p_colors: params.rang ?? undefined,
    p_surfaces: params.sirt ?? undefined,
    p_patterns: params.naqsh ?? undefined,
    p_brands: params.brend ?? undefined,
    p_countries: params.davlat ?? undefined,
    p_collections: params.kolleksiya ?? undefined,
    p_price_min: params.narx_min ?? undefined,
    p_price_max: params.narx_max ?? undefined,
    p_frost: params.sovuq ?? undefined,
    p_rectified: params.rektifikat ?? undefined,
    p_antislip: params.antislip ?? undefined,
    p_pei_min: params.pei ?? undefined,
    p_in_stock: params.mavjud ?? false,
    p_sort: params.saralash ?? 'ommabop',
    p_limit: limit,
    p_offset: offset,
  };
}

/**
 * Katalog qidiruvi. Bitta RPC chaqiruvida mahsulotlar, jami soni va fasetlar
 * qaytadi — filtr paneli uchun qoʻshimcha soʻrov yuborilmaydi (N+1 yoʻq).
 */
export async function searchCatalog(
  params: CatalogParams,
  options: { pageSize?: number } = {},
): Promise<CatalogResult> {
  if (!isSupabaseConfigured()) {
    return EMPTY_RESULT;
  }

  const pageSize = options.pageSize ?? PAGE_SIZE;
  const page = params.sahifa ?? 1;
  const supabase = createStaticSupabase();

  const { data, error } = await supabase.rpc(
    'catalog_search',
    toRpcArgs(params, pageSize, (page - 1) * pageSize),
  );

  if (error) {
    throw new Error(`Katalog soʻrovi bajarilmadi: ${error.message}`);
  }

  const parsed = catalogResultSchema.parse(data);
  return { ...parsed, configured: true };
}

export function totalPages(total: number, pageSize: number = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
