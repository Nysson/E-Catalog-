'use client';

import { useLocale, useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { useCatalogNavigation } from '@/lib/catalog/use-catalog-navigation';
import {
  BOOL_KEYS,
  MULTI_KEYS,
  clearAllFilters,
  setBoolFilter,
  toggleMultiValue,
  type CatalogParams,
  type MultiKey,
} from '@/lib/catalog/filters';
import type { CatalogFacets } from '@/lib/catalog/queries';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import type { Locale } from '@/i18n/routing';

/** Tanlangan filtrlar — olib tashlash mumkin boʻlgan chiplar. */
export function ActiveFilters({
  params,
  facets,
}: {
  params: CatalogParams;
  facets: CatalogFacets;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('catalog');
  const tRooms = useTranslations('rooms');
  const tCategory = useTranslations('category');
  const tSurface = useTranslations('surface');
  const tPattern = useTranslations('pattern');
  const tColor = useTranslations('color');
  const tCommon = useTranslations('common');
  const { apply } = useCatalogNavigation();

  const chips: Array<{ key: string; label: string; remove: () => void }> = [];

  const labelFor = (key: MultiKey, value: string): string => {
    switch (key) {
      case 'xona':
        return tRooms(value as 'hammom');
      case 'kategoriya':
        return tCategory(value as 'pol');
      case 'sirt':
        return tSurface(value as 'mat');
      case 'naqsh':
        return tPattern(value as 'marmar');
      case 'rang':
        return tColor(value as 'oq');
      case 'olcham':
        return value.replace('x', '×');
      case 'brend': {
        const entry = facets.brands.find((item) => item.value === value);
        return typeof entry?.label === 'string' ? entry.label : value;
      }
      case 'kolleksiya': {
        const entry = facets.collections.find((item) => item.value === value);
        return pickLocalized(entry?.label, locale) || value;
      }
      case 'davlat':
        return value;
    }
  };

  for (const key of MULTI_KEYS) {
    for (const value of params[key] ?? []) {
      chips.push({
        key: `${key}:${value}`,
        label: labelFor(key, value),
        remove: () => apply(toggleMultiValue(params, key, value)),
      });
    }
  }

  for (const key of BOOL_KEYS) {
    if (params[key]) {
      chips.push({
        key,
        label: t(`flags.${key}`),
        remove: () => apply(setBoolFilter(params, key, false)),
      });
    }
  }

  if (params.narx_min !== undefined || params.narx_max !== undefined) {
    const from = params.narx_min
      ? `${t('priceFrom')} ${formatPrice(params.narx_min, locale)}`
      : '';
    const to = params.narx_max ? `${t('priceTo')} ${formatPrice(params.narx_max, locale)}` : '';
    chips.push({
      key: 'price',
      label: `${[from, to].filter(Boolean).join(' ')} ${tCommon('sum')}`,
      remove: () =>
        apply({ ...params, narx_min: undefined, narx_max: undefined, sahifa: undefined }),
    });
  }

  if (params.pei !== undefined) {
    chips.push({
      key: 'pei',
      label: `PEI ≥ ${params.pei}`,
      remove: () => apply({ ...params, pei: undefined, sahifa: undefined }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={chip.remove}
            className="bg-surface-alt text-ink hover:bg-border inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm transition-colors"
          >
            {chip.label}
            <X aria-hidden className="text-ink-muted size-3.5" />
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => apply(clearAllFilters(params))}
          className="text-accent-deep min-h-9 px-2 text-sm font-semibold underline-offset-4 hover:underline"
        >
          {t('clearAll')}
        </button>
      </li>
    </ul>
  );
}
