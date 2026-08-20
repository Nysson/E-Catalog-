'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/admin/auth';
import type { TablesUpdate } from '@/lib/supabase/database.types';

export type ActionResult = { ok: boolean; reason?: string };

const patchSchema = z.object({
  id: z.string().uuid(),
  price_per_sqm: z.number().min(0).max(1_000_000_000).nullable().optional(),
  price_visible: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

/** Jadvaldagi tez tahrir: narx, faollik va narx koʻrinishi. */
export async function updateProductAction(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = patchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'Notoʻgʻri maʼlumot' };

  const { id, ...patch } = parsed.data;
  if (Object.keys(patch).length === 0) return { ok: true };

  const supabase = await createServerSupabase();

  // Narx oʻzgarsa, quti narxini ham qayta hisoblaymiz — ular bir-biriga bogʻliq.
  const update: TablesUpdate<'products'> = { ...patch };

  if (patch.price_per_sqm !== undefined && patch.price_per_sqm !== null) {
    const { data: product } = await supabase
      .from('products')
      .select('sqm_per_box')
      .eq('id', id)
      .maybeSingle();

    if (product?.sqm_per_box) {
      update.price_per_box = Math.round(patch.price_per_sqm * product.sqm_per_box);
    }
  }

  const { error } = await supabase.from('products').update(update).eq('id', id);

  if (error) return { ok: false, reason: error.message };

  revalidatePath('/admin/mahsulotlar');
  return { ok: true };
}

const bulkSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(500),
  action: z.enum(['activate', 'deactivate', 'showPrice', 'hidePrice']),
});

/** Belgilangan mahsulotlar bilan ommaviy amal. */
export async function bulkProductAction(input: unknown): Promise<ActionResult> {
  await requireAdmin();

  const parsed = bulkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'Notoʻgʻri maʼlumot' };

  const patches: Record<typeof parsed.data.action, TablesUpdate<'products'>> = {
    activate: { is_active: true },
    deactivate: { is_active: false },
    showPrice: { price_visible: true },
    hidePrice: { price_visible: false },
  };
  const patch = patches[parsed.data.action];

  const supabase = await createServerSupabase();
  const { error } = await supabase.from('products').update(patch).in('id', parsed.data.ids);

  if (error) return { ok: false, reason: error.message };

  revalidatePath('/admin/mahsulotlar');
  return { ok: true };
}
