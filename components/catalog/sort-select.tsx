'use client';

import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCatalogNavigation } from '@/lib/catalog/use-catalog-navigation';
import { SORT_OPTIONS, type CatalogParams, type SortOption } from '@/lib/catalog/filters';

export function SortSelect({ params }: { params: CatalogParams }) {
  const t = useTranslations('catalog');
  const { apply } = useCatalogNavigation();
  const value = params.saralash ?? 'ommabop';

  return (
    <Select
      value={value}
      onValueChange={(next) =>
        apply({ ...params, saralash: next as SortOption, sahifa: undefined })
      }
    >
      <SelectTrigger aria-label={t('sort')} className="min-w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option} value={option}>
            {t(`sortOptions.${option}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
