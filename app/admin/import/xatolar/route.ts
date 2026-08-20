import { z } from 'zod';
import { requireStaff } from '@/lib/admin/auth';
import { buildErrorsWorkbook, XLSX_MIME } from '@/lib/import/workbook';

const bodySchema = z.object({
  errors: z
    .array(
      z.object({
        row: z.number(),
        column: z.string().max(120),
        message: z.string().max(300),
        value: z.string().max(300),
      }),
    )
    .max(5000),
});

/** Tekshiruvda topilgan xatolarni .xlsx qilib qaytaradi. */
export async function POST(request: Request): Promise<Response> {
  await requireStaff();

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return new Response('Notoʻgʻri maʼlumot', { status: 400 });
  }

  const buffer = await buildErrorsWorkbook(parsed.data.errors);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': XLSX_MIME,
      'Content-Disposition': 'attachment; filename="import-xatolari.xlsx"',
      'Cache-Control': 'no-store',
    },
  });
}
