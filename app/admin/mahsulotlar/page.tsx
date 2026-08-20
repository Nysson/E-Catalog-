import { requireStaff } from '@/lib/admin/auth';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { ProductsTable, type AdminProductRow } from '@/components/admin/products-table';
import { AdminSearchField } from '@/components/admin/search-field';
import { adminText } from '@/lib/admin/strings';

export const dynamic = 'force-dynamic';
export const metadata = { title: adminText.products.title };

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

export default async function AdminProductsPage({ searchParams }: Props) {
  const profile = await requireStaff();

  if (!isSupabaseConfigured()) {
    return (
      <AdminShell profile={profile} title={adminText.products.title}>
        <NotConfigured />
      </AdminShell>
    );
  }

  const query = (await searchParams).q?.trim() ?? '';
  const supabase = await createServerSupabase();

  let request = supabase
    .from('products')
    .select('id, sku, slug, name, price_per_sqm, price_visible, is_active', { count: 'exact' })
    .order('sku')
    .limit(100);

  if (query.length > 0) {
    // Kod boʻyicha aniq, nom boʻyicha esa qidiruv matni orqali.
    request = request.or(`sku.ilike.%${query}%,search_text.ilike.%${query.toLowerCase()}%`);
  }

  const { data, count } = await request;
  const products = data ?? [];

  // Qoldiqni bitta soʻrovda olamiz — har bir qator uchun alohida emas (N+1 yoʻq).
  const ids = products.map((product) => product.id);
  const stockByProduct = new Map<string, number>();

  if (ids.length > 0) {
    const { data: stockRows } = await supabase
      .from('stock')
      .select('product_id, qty_sqm')
      .in('product_id', ids);

    for (const row of stockRows ?? []) {
      stockByProduct.set(
        row.product_id,
        (stockByProduct.get(row.product_id) ?? 0) + row.qty_sqm,
      );
    }
  }

  const rows: AdminProductRow[] = products.map((product) => ({
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    name: pickUz(product.name),
    price_per_sqm: product.price_per_sqm,
    price_visible: product.price_visible,
    is_active: product.is_active,
    stock_total: stockByProduct.get(product.id) ?? 0,
  }));

  return (
    <AdminShell
      profile={profile}
      title={adminText.products.title}
      actions={
        <AdminSearchField defaultValue={query} placeholder={adminText.products.search} />
      }
    >
      {rows.length === 0 ? (
        <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
          {adminText.products.empty}
        </p>
      ) : (
        <ProductsTable rows={rows} total={count ?? rows.length} />
      )}
    </AdminShell>
  );
}
