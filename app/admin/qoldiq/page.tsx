import { requireStaff } from '@/lib/admin/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { AdminSearchField } from '@/components/admin/search-field';
import { StockTable, type StockRow, type StoreColumn } from '@/components/admin/stock-table';
import { adminText } from '@/lib/admin/strings';
import type { StockStatus } from '@/lib/catalog/schema';

export const dynamic = 'force-dynamic';
export const metadata = { title: adminText.stock.title };

type Props = { searchParams: Promise<{ q?: string }> };

function pickUz(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['uz', 'ru', 'en']) {
      if (typeof record[key] === 'string') return record[key];
    }
  }
  return '';
}

export default async function AdminStockPage({ searchParams }: Props) {
  const profile = await requireStaff();

  if (!isSupabaseConfigured()) {
    return (
      <AdminShell profile={profile} title={adminText.stock.title}>
        <NotConfigured />
      </AdminShell>
    );
  }

  const query = (await searchParams).q?.trim() ?? '';
  const supabase = await createServerSupabase();

  const { data: storeRows } = await supabase
    .from('stores')
    .select('id, name')
    .eq('is_active', true)
    .order('sort_order');

  const stores: StoreColumn[] = (storeRows ?? []).map((store) => ({
    id: store.id,
    name: pickUz(store.name),
  }));

  let request = supabase
    .from('products')
    .select('id, sku, name')
    .eq('is_active', true)
    .order('sku')
    .limit(100);

  if (query.length > 0) {
    request = request.or(`sku.ilike.%${query}%,search_text.ilike.%${query.toLowerCase()}%`);
  }

  const { data: products } = await request;
  const ids = (products ?? []).map((product) => product.id);

  const { data: stockRows } = ids.length
    ? await supabase
        .from('stock')
        .select('product_id, store_id, qty_sqm, low_threshold, is_order_only, status')
        .in('product_id', ids)
    : { data: [] };

  const byProduct = new Map<string, StockRow['cells']>();
  for (const row of stockRows ?? []) {
    const cells = byProduct.get(row.product_id) ?? {};
    cells[row.store_id] = {
      qty: row.qty_sqm,
      threshold: row.low_threshold,
      orderOnly: row.is_order_only,
      status: (row.status ?? 'yoq') as StockStatus,
    };
    byProduct.set(row.product_id, cells);
  }

  const rows: StockRow[] = (products ?? []).map((product) => ({
    productId: product.id,
    sku: product.sku,
    name: pickUz(product.name),
    cells: byProduct.get(product.id) ?? {},
  }));

  return (
    <AdminShell
      profile={profile}
      title={adminText.stock.title}
      actions={
        <AdminSearchField defaultValue={query} placeholder={adminText.products.search} />
      }
    >
      <p className="text-ink-muted mb-6 max-w-2xl text-sm">{adminText.stock.subtitle}</p>

      {rows.length === 0 ? (
        <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
          {adminText.products.empty}
        </p>
      ) : (
        <StockTable stores={stores} rows={rows} />
      )}
    </AdminShell>
  );
}
