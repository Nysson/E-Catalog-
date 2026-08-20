import { requireStaff } from '@/lib/admin/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { ImportPanel } from '@/components/admin/import-panel';
import { ImportHistory, type ImportLogRow } from '@/components/admin/import-history';
import { adminText } from '@/lib/admin/strings';

export const dynamic = 'force-dynamic';
export const metadata = { title: adminText.imports.title };

export default async function AdminImportPage() {
  const profile = await requireStaff();

  if (!isSupabaseConfigured()) {
    return (
      <AdminShell profile={profile} title={adminText.imports.title}>
        <NotConfigured />
      </AdminShell>
    );
  }

  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from('import_logs')
    .select('id, file_name, kind, rows_total, rows_ok, rows_failed, rolled_back, created_at')
    .order('created_at', { ascending: false })
    .limit(20);

  return (
    <AdminShell profile={profile} title={adminText.imports.title}>
      <p className="text-ink-muted mb-6 max-w-2xl text-sm">{adminText.imports.subtitle}</p>

      <ImportPanel />

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-bold">{adminText.imports.history}</h2>
        <ImportHistory logs={(data ?? []) as ImportLogRow[]} />
      </section>
    </AdminShell>
  );
}
