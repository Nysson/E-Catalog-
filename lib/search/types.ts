import { z } from 'zod';
import { stockStatusSchema } from '@/lib/catalog/schema';

/**
 * Qidiruv natijalarining sxemasi va boʻsh holati.
 *
 * Alohida modul, chunki bu qiymatlar mijoz komponentlarida ham kerak;
 * `queries.ts` esa `server-only` moduliga bogʻlangan va brauzer bundle'iga
 * tushishi mumkin emas.
 */
const localized = z.record(z.string(), z.string()).nullable().default({});

export const searchProductSchema = z.object({
  sku: z.string(),
  slug: z.string(),
  name: localized,
  size: z.string(),
  price_per_sqm: z.number().nullable(),
  price_visible: z.boolean(),
  stock_status: stockStatusSchema,
  image: z.string().nullable(),
});

export const searchCollectionSchema = z.object({
  slug: z.string(),
  name: localized,
  cover_image: z.string().nullable(),
  product_count: z.number(),
});

export const searchBrandSchema = z.object({
  slug: z.string(),
  name: z.string(),
  country: z.string(),
  product_count: z.number(),
});

export const searchResultSchema = z.object({
  query: z.string(),
  products: z.array(searchProductSchema).default([]),
  collections: z.array(searchCollectionSchema).default([]),
  brands: z.array(searchBrandSchema).default([]),
  total: z.number(),
});

export type SearchResult = z.infer<typeof searchResultSchema>;
export type SearchProduct = z.infer<typeof searchProductSchema>;

export const EMPTY_SEARCH: SearchResult = {
  query: '',
  products: [],
  collections: [],
  brands: [],
  total: 0,
};
