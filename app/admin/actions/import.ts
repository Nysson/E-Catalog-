'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import type { Json } from '@/lib/supabase/database.types';
import { requireAdmin, requireStaff } from '@/lib/admin/auth';
import { parseWorkbook, MAX_FILE_SIZE } from '@/lib/import/workbook';
import { validateRows, type RowError } from '@/lib/import/validate';
import type { ImportKind } from '@/lib/import/columns';

export type ImportPreview = {
  ok: true;
  kind: ImportKind;
  fileName: string;
  rowsTotal: number;
  willCreate: number;
  willUpdate: number;
  errors: RowError[];
  unknownHeaders: string[];
  /** Bazaga yoziladigan tayyor qatorlar — tasdiqlashda qaytariladi. */
  rows: Array<Record<string, unknown>>;
};

export type ImportFailure = { ok: false; reason: string };

const kindSchema = z.enum(['products', 'stock']);

/**
 * 1-bosqich: faylni oʻqish, tekshirish va nima oʻzgarishini koʻrsatish.
 * Bazaga hech narsa yozilmaydi — admin avval natijani koʻradi.
 */
export async function analyzeImportAction(
  formData: FormData,
): Promise<ImportPreview | ImportFailure> {
  await requireStaff();

  const file = formData.get('file');
  const kindResult = kindSchema.safeParse(formData.get('kind'));

  if (!(file instanceof File) || !kindResult.success) {
    return { ok: false, reason: 'Fayl yoki turi notoʻgʻri' };
  }

  if (file.size === 0) {
    return { ok: false, reason: 'Fayl boʻsh' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, reason: 'Fayl 20 MB dan katta' };
  }

  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    return { ok: false, reason: 'Faqat .xlsx fayl qabul qilinadi' };
  }

  const kind = kindResult.data;

  let parsed;
  try {
    parsed = await parseWorkbook(await file.arrayBuffer(), kind);
  } catch {
    return { ok: false, reason: 'Faylni oʻqib boʻlmadi — u haqiqiy .xlsx ekanini tekshiring' };
  }

  const validated = validateRows(kind, parsed.rows);

  // Qaysi artikullar bazada bor — "yangi" va "yangilanadi" ni ajratish uchun.
  const supabase = await createServerSupabase();
  const existing = new Set<string>();

  if (validated.skus.length > 0) {
    const { data } = await supabase
      .from('products')
      .select('sku')
      .in('sku', validated.skus.slice(0, 1000));

    for (const row of data ?? []) existing.add(row.sku);
  }

  let willCreate = 0;
  let willUpdate = 0;

  if (kind === 'products') {
    for (const sku of validated.skus) {
      if (existing.has(sku)) willUpdate += 1;
      else willCreate += 1;
    }
  } else {
    // Qoldiqda "yangi" — bazada bunday mahsulot-doʻkon juftligi boʻlmagani.
    willUpdate = validated.skus.filter((sku) => existing.has(sku)).length;
    willCreate = validated.skus.length - willUpdate;
  }

  return {
    ok: true,
    kind,
    fileName: file.name,
    rowsTotal: parsed.rows.length,
    willCreate,
    willUpdate,
    errors: validated.errors,
    unknownHeaders: parsed.unknownHeaders,
    rows: validated.rows,
  };
}

const commitSchema = z.object({
  kind: kindSchema,
  fileName: z.string().min(1).max(255),
  rows: z.array(z.record(z.string(), z.unknown())).max(5000),
  errors: z
    .array(
      z.object({
        row: z.number(),
        column: z.string(),
        message: z.string(),
        value: z.string(),
      }),
    )
    .max(5000),
});

export type CommitResult =
  { ok: true; created: number; updated: number; logId: string } | { ok: false; reason: string };

/**
 * 2-bosqich: tasdiqlangandan keyin bazaga yozish.
 * Butun import bitta funksiya ichida — yarim yozilgan holat boʻlmaydi.
 */
export async function commitImportAction(payload: unknown): Promise<CommitResult> {
  await requireAdmin();

  const parsed = commitSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, reason: 'Maʼlumot notoʻgʻri' };
  }

  const { kind, fileName, rows, errors } = parsed.data;
  const supabase = await createServerSupabase();

  const { data, error } = await supabase.rpc(
    kind === 'products' ? 'import_products' : 'import_stock',
    // Zod tekshiruvidan oʻtgan oddiy obyektlar — jsonb sifatida uzatiladi.
    { p_rows: rows as Json, p_file_name: fileName, p_errors: errors as Json },
  );

  if (error) {
    return { ok: false, reason: error.message };
  }

  const result = data as { ok?: boolean; created?: number; updated?: number; log_id?: string };

  if (!result?.ok) {
    return { ok: false, reason: 'Import bajarilmadi' };
  }

  revalidatePath('/admin/import');
  revalidatePath('/admin/mahsulotlar');
  revalidatePath('/admin/qoldiq');

  return {
    ok: true,
    created: result.created ?? 0,
    updated: result.updated ?? 0,
    logId: result.log_id ?? '',
  };
}

export type RollbackResult = { ok: boolean; reason?: string };

/** Importni qaytarish: yangi qatorlar oʻchadi, yangilanganlar tiklanadi. */
export async function rollbackImportAction(logId: string): Promise<RollbackResult> {
  await requireAdmin();

  const parsed = z.string().uuid().safeParse(logId);
  if (!parsed.success) return { ok: false, reason: 'Notoʻgʻri identifikator' };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc('rollback_import', { p_log_id: parsed.data });

  if (error) return { ok: false, reason: error.message };

  const result = data as { ok?: boolean; reason?: string };
  revalidatePath('/admin/import');
  revalidatePath('/admin/mahsulotlar');

  return { ok: Boolean(result?.ok), reason: result?.reason };
}
