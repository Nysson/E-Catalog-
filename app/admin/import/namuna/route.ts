import { z } from 'zod';
import { requireStaff } from '@/lib/admin/auth';
import { buildTemplate, XLSX_MIME } from '@/lib/import/workbook';

const kindSchema = z.enum(['products', 'stock']).catch('products');

/** Namuna .xlsx faylini yuklab berish. */
export async function GET(request: Request): Promise<Response> {
  await requireStaff();

  const url = new URL(request.url);
  const kind = kindSchema.parse(url.searchParams.get('kind'));
  const buffer = await buildTemplate(kind);
  const fileName = kind === 'products' ? 'mahsulotlar-namuna.xlsx' : 'qoldiq-namuna.xlsx';

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': XLSX_MIME,
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Cache-Control': 'no-store',
    },
  });
}
