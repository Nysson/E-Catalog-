import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireStaff } from '@/lib/admin/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { LeadsTable, type AdminLeadRow } from '@/components/admin/leads-table';
import { Button } from '@/components/ui/button';
import { adminText } from '@/lib/admin/strings';
import { leadStatusSchema } from '@/lib/catalog/schema';

export const dynamic = 'force-dynamic';
export const metadata = { title: adminText.leads.title };

type Props = { searchParams: Promise<{ holat?: string }> };

export default async function AdminLeadsPage({ searchParams }: Props) {
  const profile = await requireStaff();

  if (!isSupabaseConfigured()) {
    return (
      <AdminShell profile={profile} title={adminText.leads.title}>
        <NotConfigured />
      </AdminShell>
    );
  }

  const statusParam = (await searchParams).holat;
  const status = leadStatusSchema.safeParse(statusParam);

  const supabase = await createServerSupabase();
  let request = supabase
    .from('leads')
    .select(
      'id, name, phone, message, status, source, locale, admin_note, created_at, products(sku)',
    )
    .order('created_at', { ascending: false })
    .limit(200);

  if (status.success) request = request.eq('status', status.data);

  const { data } = await request;

  type LeadJoin = {
    id: string;
    name: string;
    phone: string;
    message: string | null;
    status: AdminLeadRow['status'];
    source: string;
    locale: string;
    admin_note: string | null;
    created_at: string;
    products: { sku: string } | null;
  };

  const rows: AdminLeadRow[] = ((data ?? []) as unknown as LeadJoin[]).map((lead) => ({
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    message: lead.message,
    status: lead.status,
    source: lead.source,
    locale: lead.locale,
    admin_note: lead.admin_note,
    created_at: lead.created_at,
    product_sku: lead.products?.sku ?? null,
  }));

  const filters = [
    { value: '', label: adminText.leads.filterAll },
    { value: 'yangi', label: adminText.leads.statuses.yangi },
    { value: 'aloqada', label: adminText.leads.statuses.aloqada },
    { value: 'yopilgan', label: adminText.leads.statuses.yopilgan },
  ];

  return (
    <AdminShell
      profile={profile}
      title={adminText.leads.title}
      actions={
        <Button variant="outline" size="sm" asChild>
          <a href="/admin/arizalar/eksport" download>
            <Download aria-hidden />
            {adminText.leads.export}
          </a>
        </Button>
      }
    >
      <nav className="mb-6 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = (statusParam ?? '') === filter.value;
          return (
            <Link
              key={filter.value || 'all'}
              href={filter.value ? `/admin/arizalar?holat=${filter.value}` : '/admin/arizalar'}
              className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-colors ${
                active
                  ? 'border-accent bg-accent-soft text-accent-deep'
                  : 'border-border hover:border-border-strong'
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      <LeadsTable rows={rows} />
    </AdminShell>
  );
}
