import { z } from 'zod';
import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { imageTypeSchema, stockStatusSchema } from './schema';
import { productCardSchema } from './queries';

const localized = z.record(z.string(), z.string()).nullable().default({});

const detailImageSchema = z.object({
  url: z.string(),
  alt: localized,
  type: imageTypeSchema,
  width: z.number().nullable(),
  height: z.number().nullable(),
  blur: z.string().nullable(),
});

export type ProductImage = z.infer<typeof detailImageSchema>;

const storeStockSchema = z.object({
  store_slug: z.string(),
  store_name: localized,
  address: localized,
  phone: z.array(z.string()).default([]),
  qty_sqm: z.number(),
  status: stockStatusSchema,
});

export type StoreStock = z.infer<typeof storeStockSchema>;

const productDetailSchema = z.object({
  product: z.object({
    id: z.string(),
    sku: z.string(),
    slug: z.string(),
    name: localized,
    description: localized,
    category: z.string(),
    room_types: z.array(z.string()).default([]),
    size: z.string(),
    width_cm: z.number(),
    height_cm: z.number(),
    thickness_mm: z.number().nullable(),
    surface: z.string(),
    color_group: z.array(z.string()).default([]),
    color_hex: z.string().nullable(),
    pattern: z.string().nullable(),
    pei_class: z.number().nullable(),
    frost_resistant: z.boolean(),
    rectified: z.boolean(),
    antislip_class: z.string().nullable(),
    pcs_per_box: z.number().nullable(),
    sqm_per_box: z.number().nullable(),
    weight_per_box_kg: z.number().nullable(),
    price_per_sqm: z.number().nullable(),
    price_per_box: z.number().nullable(),
    old_price_per_sqm: z.number().nullable(),
    price_visible: z.boolean(),
    is_new: z.boolean(),
    is_sale: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
  }),
  brand: z
    .object({
      slug: z.string(),
      name: z.string(),
      country: z.string(),
      logo_url: z.string().nullable(),
      description: localized,
    })
    .nullable(),
  collection: z
    .object({
      slug: z.string(),
      name: localized,
      description: localized,
      cover_image: z.string().nullable(),
      style: z.array(z.string()).default([]),
      country: z.string().nullable(),
    })
    .nullable(),
  images: z.array(detailImageSchema).default([]),
  stock: z.array(storeStockSchema).default([]),
  collection_items: z.array(productCardSchema).default([]),
  similar: z.array(productCardSchema).default([]),
});

export type ProductDetail = z.infer<typeof productDetailSchema>;
export type ProductInfo = ProductDetail['product'];

/** Mahsulot sahifasi uchun toʻliq maʼlumot. Topilmasa — null. */
export async function getProductDetail(slug: string): Promise<ProductDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = createStaticSupabase();
  const { data, error } = await supabase.rpc('product_detail', { p_slug: slug });

  if (error) {
    throw new Error(`Mahsulot soʻrovi bajarilmadi: ${error.message}`);
  }
  if (data === null) return null;

  return productDetailSchema.parse(data);
}

/** Statik generatsiya uchun barcha faol mahsulot slug'lari. */
export async function getAllProductSlugs(): Promise<
  Array<{ slug: string; updatedAt: string }>
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = createStaticSupabase();
  const { data, error } = await supabase.rpc('all_product_slugs');

  if (error) return [];

  const rows = z.array(z.object({ slug: z.string(), updated_at: z.string() })).safeParse(data);

  return rows.success
    ? rows.data.map((row) => ({ slug: row.slug, updatedAt: row.updated_at }))
    : [];
}

/** Rasm turlari boʻyicha tartib: tekstura → interyer → studiya. */
export function sortImages(images: ProductImage[]): ProductImage[] {
  const weight: Record<string, number> = { tekstura: 0, studiya: 1, interyer: 2, video: 3 };
  return [...images].sort((a, b) => (weight[a.type] ?? 9) - (weight[b.type] ?? 9));
}
