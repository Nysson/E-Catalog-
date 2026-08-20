import ExcelJS from 'exceljs';
import { requireStaff } from '@/lib/admin/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { XLSX_MIME } from '@/lib/import/workbook';
import { formatDateTime } from '@/lib/utils/format';
import { adminText } from '@/lib/admin/strings';

/** Arizalarni Excel'ga eksport qilish. */
export async function GET(): Promise<Response> {
  await requireStaff();

  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('leads')
    .select(
      'name, phone, message, status, source, locale, admin_note, created_at, products(sku)',
    )
    .order('created_at', { ascending: false })
    .limit(5000);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(adminText.leads.title);

  sheet.columns = [
    { header: 'Sana', key: 'created_at', width: 20 },
    { header: adminText.leads.name, key: 'name', width: 24 },
    { header: adminText.leads.phone, key: 'phone', width: 20 },
    { header: adminText.leads.product, key: 'sku', width: 20 },
    { header: adminText.leads.message, key: 'message', width: 46 },
    { header: adminText.leads.source, key: 'source', width: 14 },
    { header: 'Til', key: 'locale', width: 8 },
    { header: adminText.leads.status, key: 'status', width: 14 },
    { header: adminText.leads.note, key: 'admin_note', width: 40 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  type LeadExport = {
    name: string;
    phone: string;
    message: string | null;
    status: string;
    source: string;
    locale: string;
    admin_note: string | null;
    created_at: string;
    products: { sku: string } | null;
  };

  for (const lead of (data ?? []) as unknown as LeadExport[]) {
    sheet.addRow({
      created_at: formatDateTime(lead.created_at, 'uz'),
      name: lead.name,
      phone: lead.phone,
      sku: lead.products?.sku ?? '',
      message: lead.message ?? '',
      source: lead.source,
      locale: lead.locale,
      status: adminText.leads.statuses[lead.status as 'yangi'] ?? lead.status,
      admin_note: lead.admin_note ?? '',
    });
  }

  const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': XLSX_MIME,
      'Content-Disposition': `attachment; filename="arizalar-${stamp}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
