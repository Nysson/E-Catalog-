import { z } from 'zod';
import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { productCardSchema } from './queries';

const localized = z.record(z.string(), z.string()).nullable().default({});

const collectionListItemSchema = z.object({
  slug: z.string(),
  name: localized,
  description: localized,
  cover_image: z.string().nullable(),
  country: z.string().nullable(),
  style: z.array(z.string()).default([]),
  is_featured: z.boolean(),
  brand_name: z.string().nullable(),
  brand_slug: z.string().nullable(),
  product_count: z.number(),
  palette: z.array(z.string()).default([]),
  min_price: z.number().nullable(),
});

export type CollectionListItem = z.infer<typeof collectionListItemSchema>;

const collectionDetailSchema = z.object({
  collection: z.object({
    slug: z.string(),
    name: localized,
    description: localized,
    cover_image: z.string().nullable(),
    country: z.string().nullable(),
    style: z.array(z.string()).default([]),
  }),
  brand: z.object({ slug: z.string(), name: z.string(), country: z.string() }).nullable(),
  palette: z.array(z.string()).default([]),
  items: z.array(productCardSchema).default([]),
});

export type CollectionDetail = z.infer<typeof collectionDetailSchema>;

const brandListItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  country: z.string(),
  logo_url: z.string().nullable(),
  description: localized,
  product_count: z.number(),
  collection_count: z.number(),
});

export type BrandListItem = z.infer<typeof brandListItemSchema>;

const brandDetailSchema = z.object({
  brand: z.object({
    slug: z.string(),
    name: z.string(),
    country: z.string(),
    logo_url: z.string().nullable(),
    description: localized,
  }),
  collections: z.array(
    z.object({
      slug: z.string(),
      name: localized,
      cover_image: z.string().nullable(),
      product_count: z.number(),
    }),
  ),
  items: z.array(productCardSchema).default([]),
  product_count: z.number(),
});

export type BrandDetail = z.infer<typeof brandDetailSchema>;

export async function getCollections(): Promise<CollectionListItem[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createStaticSupabase().rpc('collections_list');
  if (error) return [];

  return z.array(collectionListItemSchema).parse(data);
}

export async function getCollectionDetail(slug: string): Promise<CollectionDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await createStaticSupabase().rpc('collection_detail', {
    p_slug: slug,
  });
  if (error || data === null) return null;

  return collectionDetailSchema.parse(data);
}

export async function getBrands(): Promise<BrandListItem[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createStaticSupabase().rpc('brands_list');
  if (error) return [];

  return z.array(brandListItemSchema).parse(data);
}

export async function getBrandDetail(slug: string): Promise<BrandDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const { data, error } = await createStaticSupabase().rpc('brand_detail', { p_slug: slug });
  if (error || data === null) return null;

  return brandDetailSchema.parse(data);
}

export async function getCollectionSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createStaticSupabase().rpc('all_collection_slugs');
  if (error) return [];

  return z
    .array(z.object({ slug: z.string() }))
    .parse(data)
    .map((row) => row.slug);
}

export async function getBrandSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createStaticSupabase().rpc('all_brand_slugs');
  if (error) return [];

  return z
    .array(z.object({ slug: z.string() }))
    .parse(data)
    .map((row) => row.slug);
}
