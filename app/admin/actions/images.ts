'use server';

import { revalidatePath } from 'next/cache';
import sharp from 'sharp';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/admin/auth';
import { imageTypeSchema } from '@/lib/catalog/schema';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const BUCKET = 'products';

export type UploadOutcome = {
  fileName: string;
  ok: boolean;
  sku?: string;
  reason?: 'tooLarge' | 'wrongType' | 'unmatched' | 'failed';
};

const optionsSchema = z.object({
  type: imageTypeSchema.default('studiya'),
});

/**
 * Rasm yuklash.
 *
 * Fayl nomi mahsulot kodiga (SKU) teng boʻlsa, rasm avtomatik biriktiriladi:
 * `CW-60120-MAT1.jpg` → oʻsha artikulli mahsulot. Har bir rasm WebP ga
 * oʻgiriladi va kengligi 2000 px gacha kichraytiriladi — zavod fotolari
 * odatda 5–10 MB boʻladi va shundayligicha saytni sekinlashtiradi.
 */
export async function uploadImagesAction(formData: FormData): Promise<UploadOutcome[]> {
  await requireAdmin();

  const options = optionsSchema.safeParse({ type: formData.get('type') });
  const imageType = options.success ? options.data.type : 'studiya';

  const files = formData.getAll('files').filter((item): item is File => item instanceof File);
  if (files.length === 0) return [];

  const supabase = await createServerSupabase();
  const results: UploadOutcome[] = [];

  for (const file of files) {
    const fileName = file.name;
    const sku = fileName.replace(/\.[^.]+$/, '').trim();

    if (file.size > MAX_IMAGE_SIZE) {
      results.push({ fileName, ok: false, reason: 'tooLarge' });
      continue;
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      results.push({ fileName, ok: false, reason: 'wrongType' });
      continue;
    }

    const { data: product } = await supabase
      .from('products')
      .select('id, sku')
      .ilike('sku', sku)
      .maybeSingle();

    if (!product) {
      results.push({ fileName, ok: false, sku, reason: 'unmatched' });
      continue;
    }

    try {
      const input = Buffer.from(await file.arrayBuffer());
      const image = sharp(input).rotate().resize({
        width: 2000,
        height: 2000,
        fit: 'inside',
        withoutEnlargement: true,
      });

      const [webp, metadata, blur] = await Promise.all([
        image.clone().webp({ quality: 82 }).toBuffer(),
        image.clone().metadata(),
        // Kichik blur placeholder — sahifa yuklanayotganda joyni egallaydi.
        image.clone().resize(12).webp({ quality: 40 }).toBuffer(),
      ]);

      const path = `${product.sku}/${imageType}-${Date.now()}.webp`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, webp, { contentType: 'image/webp', upsert: true });

      if (uploadError) {
        results.push({ fileName, ok: false, sku, reason: 'failed' });
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET).getPublicUrl(path);

      const { count } = await supabase
        .from('product_images')
        .select('id', { count: 'exact', head: true })
        .eq('product_id', product.id);

      const { error: insertError } = await supabase.from('product_images').insert({
        product_id: product.id,
        url: publicUrl,
        type: imageType,
        width: metadata.width ?? null,
        height: metadata.height ?? null,
        blur_data: `data:image/webp;base64,${blur.toString('base64')}`,
        alt: {},
        sort_order: count ?? 0,
      });

      if (insertError) {
        results.push({ fileName, ok: false, sku, reason: 'failed' });
        continue;
      }

      results.push({ fileName, ok: true, sku: product.sku });
    } catch {
      results.push({ fileName, ok: false, sku, reason: 'failed' });
    }
  }

  revalidatePath('/admin/rasmlar');
  return results;
}
