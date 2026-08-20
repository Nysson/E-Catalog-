'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/admin/auth';
import { leadStatusSchema } from '@/lib/catalog/schema';
import type { ActionResult } from './products';
import type { TablesUpdate } from '@/lib/supabase/database.types';

const leadPatchSchema = z.object({
  id: z.string().uuid(),
  status: leadStatusSchema.optional(),
  adminNote: z.string().max(2000).optional(),
});

/** Ariza holatini yoki ichki izohni yangilash. */
export async function updateLeadAction(input: unknown): Promise<ActionResult> {
  await requireStaff();

  const parsed = leadPatchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: 'Notoʻgʻri maʼlumot' };

  const patch: TablesUpdate<'leads'> = {};
  if (parsed.data.status) patch.status = parsed.data.status;
  if (parsed.data.adminNote !== undefined) patch.admin_note = parsed.data.adminNote;

  if (Object.keys(patch).length === 0) return { ok: true };

  const supabase = await createServerSupabase();
  const { error } = await supabase.from('leads').update(patch).eq('id', parsed.data.id);

  if (error) return { ok: false, reason: error.message };

  revalidatePath('/admin/arizalar');
  revalidatePath('/admin');
  return { ok: true };
}
