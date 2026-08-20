'use client';

import { useTranslations } from 'next-intl';
import { Columns2, Columns3, Columns4 } from 'lucide-react';
import { useCatalogNavigation } from '@/lib/catalog/use-catalog-navigation';
import { DENSITY_OPTIONS, type CatalogParams, type Density } from '@/lib/catalog/filters';
import { cn } from '@/lib/utils/cn';

const ICONS = { 2: Columns2, 3: Columns3, 4: Columns4 } as const;

/** Grid zichligi — sotuvchi planshetda kattaroq, mijoz kompyuterda zichroq koʻradi. */
export function DensityToggle({
  params,
  current,
}: {
  params: CatalogParams;
  current: Density;
}) {
  const t = useTranslations('catalog');
  const { apply } = useCatalogNavigation();

  return (
    <div
      role="group"
      aria-label={t('density')}
      className="rounded-button border-border bg-surface hidden items-center gap-0.5 border p-0.5 lg:flex"
    >
      {DENSITY_OPTIONS.map((option) => {
        const Icon = ICONS[option];
        const active = current === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            aria-label={`${t('density')}: ${option}`}
            onClick={() => apply({ ...params, zichlik: option })}
            className={cn(
              'inline-flex size-9 items-center justify-center rounded-[6px] transition-colors',
              active ? 'bg-accent-soft text-accent-deep' : 'text-ink-muted hover:text-ink',
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
