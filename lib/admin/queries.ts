import 'server-only';
import { createServerSupabase } from '@/lib/supabase/server';

export type DashboardData = {
  leadsToday: number;
  leadsNew: number;
  productsActive: number;
  topProducts: Array<{ slug: string; sku: string; name: string; views: number }>;
  lowStock: Array<{ sku: string; name: string; store: string; qty: number; status: string }>;
  recentLeads: Array<{
    id: string;
    name: string;
    phone: string;
    status: string;
    created_at: string;
  }>;
};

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

/**
 * Boshqaruv paneli koʻrsatkichlari.
 * Barcha soʻrovlar foydalanuvchi sessiyasi bilan bajariladi — RLS xodim
 * boʻlmagan hisobga hech narsa bermaydi.
 */
export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createServerSupabase();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [todayCount, newCount, productsCount, top, low, recent] = await Promise.all([
    supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfDay.toISOString()),
    supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'yangi'),
    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),
    supabase
      .from('products')
      .select('slug, sku, name, view_count')
      .eq('is_active', true)
      .order('view_count', { ascending: false })
      .limit(5),
    supabase
      .from('stock')
      .select('qty_sqm, status, products!inner(sku, name), stores!inner(name)')
      .in('status', ['kam', 'yoq'])
      .order('qty_sqm', { ascending: true })
      .limit(8),
    supabase
      .from('leads')
      .select('id, name, phone, status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  type LowStockRow = {
    qty_sqm: number;
    status: string;
    products: { sku: string; name: unknown } | null;
    stores: { name: unknown } | null;
  };

  return {
    leadsToday: todayCount.count ?? 0,
    leadsNew: newCount.count ?? 0,
    productsActive: productsCount.count ?? 0,
    topProducts: (top.data ?? []).map((row) => ({
      slug: row.slug,
      sku: row.sku,
      name: pickUz(row.name),
      views: row.view_count,
    })),
    lowStock: ((low.data ?? []) as unknown as LowStockRow[]).map((row) => ({
      sku: row.products?.sku ?? '',
      name: pickUz(row.products?.name),
      store: pickUz(row.stores?.name),
      qty: row.qty_sqm,
      status: row.status,
    })),
    recentLeads: (recent.data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      status: row.status,
      created_at: row.created_at,
    })),
  };
}
