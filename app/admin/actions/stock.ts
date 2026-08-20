'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/admin/auth';
import type { ActionResult } from './products';

const stockSchema = z.object({
  productId: z.string().uuid(),
  storeId: z.string().uuid(),
  qtySqm: z.number().min(0).max(1_000_000),
  lowThreshold: z.number().min(0).max(1_000_000).optional(),
  isOrderOnly: z.boolean().optional(),
});

/**
 * Qoldiqni qoʻlda yangilash.
 * Holat (bor/kam/yoʻq) bazada avtomatik hisoblanadi — bu yerda faqat miqdor.
 */
export async function updateStockAction(input: unknown): Promise<ActionResult> {
  await requireStaff();

  const parsed = stockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'Notoʻgʻri maʼlumot' };

  const supabase = await createServerSupabase();
  const { error } = await supabase.from('stock').upsert(
    {
      product_id: parsed.data.productId,
      store_id: parsed.data.storeId,
      qty_sqm: parsed.data.qtySqm,
      low_threshold: parsed.data.lowThreshold ?? 20,
      is_order_only: parsed.data.isOrderOnly ?? false,
    },
    { onConflict: 'product_id,store_id' },
  );

  if (error) return { ok: false, reason: error.message };

  revalidatePath('/admin/qoldiq');
  return { ok: true };
}
