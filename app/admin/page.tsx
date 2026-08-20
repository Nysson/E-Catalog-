import Link from 'next/link';
import { ArrowRight, ClipboardList, Eye, Package, TriangleAlert } from 'lucide-react';
import { requireStaff } from '@/lib/admin/auth';
import { getDashboardData } from '@/lib/admin/queries';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { Badge } from '@/components/ui/badge';
import { adminText } from '@/lib/admin/strings';
import { isSupabaseConfigured } from '@/lib/env';
import { formatDateTime, formatNumber } from '@/lib/utils/format';
import { routes } from '@/lib/routes';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const profile = await requireStaff();

  if (!isSupabaseConfigured()) {
    return (
      <AdminShell profile={profile} title={adminText.dashboard.title}>
        <NotConfigured />
      </AdminShell>
    );
  }

  const data = await getDashboardData();

  return (
    <AdminShell profile={profile} title={adminText.dashboard.title}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={adminText.dashboard.todayLeads}
          value={formatNumber(data.leadsToday, 'uz')}
          Icon={ClipboardList}
        />
        <StatCard
          label={adminText.dashboard.newLeads}
          value={formatNumber(data.leadsNew, 'uz')}
          Icon={ClipboardList}
          tone="accent"
        />
        <StatCard
          label={adminText.dashboard.totalProducts}
          value={formatNumber(data.productsActive, 'uz')}
          Icon={Package}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border-border bg-surface border">
          <header className="border-border flex items-center justify-between gap-4 border-b px-5 py-3">
            <h2 className="text-sm font-semibold">{adminText.leads.title}</h2>
            <Link
              href="/admin/arizalar"
              className="text-accent-deep inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              {adminText.dashboard.openLeads}
              <ArrowRight aria-hidden className="size-3" />
            </Link>
          </header>

          {data.recentLeads.length === 0 ? (
            <p className="text-ink-muted px-5 py-8 text-center text-sm">
              {adminText.dashboard.noLeads}
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {data.recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{lead.name}</p>
                    <p className="text-ink-muted text-xs">{lead.phone}</p>
                  </div>
                  <span className="text-ink-muted text-xs">
                    {formatDateTime(lead.created_at, 'uz')}
                  </span>
                  <Badge tone={lead.status === 'yangi' ? 'accent' : 'neutral'}>
                    {adminText.leads.statuses[lead.status as 'yangi']}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-card border-border bg-surface border">
          <header className="border-border border-b px-5 py-3">
            <h2 className="text-sm font-semibold">{adminText.dashboard.topProducts}</h2>
          </header>
          <ul className="divide-border divide-y">
            {data.topProducts.map((product) => (
              <li key={product.sku} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/uz${routes.product(product.slug)}`}
                    className="hover:text-accent-deep truncate text-sm font-medium"
                  >
                    {product.name}
                  </Link>
                  <p className="text-ink-muted text-xs">{product.sku}</p>
                </div>
                <span className="text-ink-muted flex items-center gap-1 text-xs">
                  <Eye aria-hidden className="size-3.5" />
                  {formatNumber(product.views, 'uz')}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border-border bg-surface border lg:col-span-2">
          <header className="border-border flex items-center gap-2 border-b px-5 py-3">
            <TriangleAlert aria-hidden className="text-warn size-4" />
            <h2 className="text-sm font-semibold">{adminText.dashboard.lowStock}</h2>
          </header>

          {data.lowStock.length === 0 ? (
            <p className="text-ink-muted px-5 py-8 text-center text-sm">
              {adminText.dashboard.noLowStock}
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {data.lowStock.map((row, index) => (
                <li key={`${row.sku}-${index}`} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{row.name}</p>
                    <p className="text-ink-muted text-xs">
                      {row.sku} · {row.store}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatNumber(row.qty, 'uz', 1)} m²
                  </span>
                  <Badge tone={row.status === 'yoq' ? 'danger' : 'warn'}>
                    {row.status === 'yoq' ? 'Yoʻq' : 'Kam'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}

function StatCard({
  label,
  value,
  Icon,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  tone?: 'neutral' | 'accent';
}) {
  return (
    <div className="rounded-card border-border bg-surface border p-5">
      <div className="text-ink-muted flex items-center gap-2">
        <Icon aria-hidden className="size-4" />
        <span className="text-xs font-semibold tracking-[0.08em] uppercase">{label}</span>
      </div>
      <p
        className={`mt-3 text-3xl font-extrabold tabular-nums ${tone === 'accent' ? 'text-accent-deep' : ''}`}
      >
        {value}
      </p>
    </div>
  );
}
