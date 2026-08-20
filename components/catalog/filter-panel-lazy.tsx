'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { CatalogParams } from '@/lib/catalog/filters';
import type { CatalogFacets } from '@/lib/catalog/queries';

const FilterPanel = dynamic(
  () => import('./filter-panel').then((module) => module.FilterPanel),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-11 w-full" />
        ))}
      </div>
    ),
  },
);

/**
 * Yon paneldagi filtrlar faqat katta ekranda koʻrinadi, ammo `hidden lg:block`
 * bilan yashirilgan komponent baribir gidratatsiya qilinadi — mobil qurilmada
 * bu bekorga sarflangan JavaScript. Shuning uchun panel faqat ekran kengligi
 * yetarli boʻlganda yuklanadi. Mobil foydalanuvchi filtrlarni pastdan
 * chiqadigan oynadan ochadi va u ham talab boʻyicha yuklanadi.
 */
export function FilterPanelLazy({
  params,
  facets,
}: {
  params: CatalogParams;
  facets: CatalogFacets;
}) {
  const [isDesktop, setDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(query.matches);

    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  if (!isDesktop) return null;

  return <FilterPanel params={params} facets={facets} />;
}
