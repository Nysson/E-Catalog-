'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SlidersHorizontal } from 'lucide-react';
import { Sheet, SheetContent, SheetFooter, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { FilterPanel } from './filter-panel';
import { useCatalogNavigation } from '@/lib/catalog/use-catalog-navigation';
import { clearAllFilters, countActiveFilters, type CatalogParams } from '@/lib/catalog/filters';
import type { CatalogFacets } from '@/lib/catalog/queries';

/**
 * Mobil filtr: pastdan chiqadigan sheet. Tugma ekranda doim koʻrinib turadi
 * va nechta filtr faolligini koʻrsatadi.
 */
export function FilterSheet({
  params,
  facets,
  total,
}: {
  params: CatalogParams;
  facets: CatalogFacets;
  total: number;
}) {
  const t = useTranslations('catalog');
  const [open, setOpen] = useState(false);
  const { apply } = useCatalogNavigation();
  const activeCount = countActiveFilters(params);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <SlidersHorizontal aria-hidden />
          {t('filters')}
          {activeCount > 0 ? (
            <span className="bg-accent ml-0.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold text-white">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="bottom" title={t('filters')} className="lg:hidden">
        <FilterPanel params={params} facets={facets} variant="sheet" />

        <SheetFooter>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => apply(clearAllFilters(params))}
            disabled={activeCount === 0}
          >
            {t('reset')}
          </Button>
          <Button className="flex-[2]" onClick={() => setOpen(false)}>
            {t('apply')} · {total}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
