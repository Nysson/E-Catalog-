'use client';

import { useLocale, useTranslations } from 'next-intl';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { FilterOption } from './filter-option';
import { ColorOption } from './color-option';
import { PriceFilter } from './price-filter';
import { useCatalogNavigation } from '@/lib/catalog/use-catalog-navigation';
import {
  BOOL_KEYS,
  COLOR_SWATCHES,
  FILTER_VALUES,
  POPULAR_SIZES,
  clearAllFilters,
  countActiveFilters,
  setBoolFilter,
  toggleMultiValue,
  type BoolKey,
  type CatalogParams,
  type MultiKey,
} from '@/lib/catalog/filters';
import type { CatalogFacets, FacetEntry } from '@/lib/catalog/queries';
import { pickLocalized, type ColorGroup } from '@/lib/catalog/schema';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

type Props = {
  params: CatalogParams;
  facets: CatalogFacets;
  /** Mobil bottom-sheet ichida boshqacha joylashuv kerak. */
  variant?: 'sidebar' | 'sheet';
  onApplied?: () => void;
};

function countOf(entries: FacetEntry[], value: string): number {
  return entries.find((entry) => entry.value === value)?.count ?? 0;
}

export function FilterPanel({ params, facets, variant = 'sidebar', onApplied }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('catalog');
  const tRooms = useTranslations('rooms');
  const tCategory = useTranslations('category');
  const tSurface = useTranslations('surface');
  const tPattern = useTranslations('pattern');
  const tColor = useTranslations('color');
  const { apply, isPending } = useCatalogNavigation();

  const activeCount = countActiveFilters(params);

  function toggle(key: MultiKey, value: string) {
    apply(toggleMultiValue(params, key, value));
    onApplied?.();
  }

  function setFlag(key: BoolKey, value: boolean) {
    apply(setBoolFilter(params, key, value));
  }

  // Oʻlchamlar: avval ommabop formatlar, keyin fasetdagi qolganlari.
  const facetSizes = facets.sizes.map((entry) => entry.value);
  const sizes = [
    ...POPULAR_SIZES.filter((size) => facetSizes.includes(size)),
    ...facetSizes.filter(
      (size) => !POPULAR_SIZES.includes(size as (typeof POPULAR_SIZES)[number]),
    ),
  ];

  const priceMin = Math.floor(facets.price.min / 1000) * 1000;
  const priceMax = Math.ceil(facets.price.max / 1000) * 1000;
  const priceValue: [number, number] = [
    params.narx_min ?? priceMin,
    params.narx_max ?? priceMax,
  ];

  const sections = [
    { key: 'room', defaultOpen: true },
    { key: 'category', defaultOpen: true },
    { key: 'size', defaultOpen: true },
    { key: 'color', defaultOpen: true },
    { key: 'surface', defaultOpen: false },
    { key: 'pattern', defaultOpen: false },
    { key: 'brand', defaultOpen: false },
    { key: 'country', defaultOpen: false },
    { key: 'collection', defaultOpen: false },
    { key: 'price', defaultOpen: false },
    { key: 'extra', defaultOpen: false },
  ] as const;

  return (
    <div className={cn('flex flex-col', isPending && 'opacity-70 transition-opacity')}>
      {activeCount > 0 ? (
        <div
          className={cn(
            'border-border flex items-center justify-between gap-3 border-b pb-3',
            variant === 'sheet' && 'px-5 pt-4',
          )}
        >
          <span className="text-ink-muted text-sm">
            {t('activeCount', { count: activeCount })}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              apply(clearAllFilters(params));
              onApplied?.();
            }}
          >
            {t('clearAll')}
          </Button>
        </div>
      ) : null}

      <Accordion
        type="multiple"
        defaultValue={sections.filter((section) => section.defaultOpen).map((s) => s.key)}
        className={cn('divide-border divide-y', variant === 'sheet' && 'px-5')}
      >
        <AccordionItem value="room">
          <AccordionTrigger>{t('groups.room')}</AccordionTrigger>
          <AccordionContent>
            <ul className="flex flex-wrap gap-2">
              {FILTER_VALUES.rooms.map((room) => {
                const count = countOf(facets.rooms, room);
                const checked = params.xona?.includes(room) ?? false;
                return (
                  <li key={room}>
                    <button
                      type="button"
                      onClick={() => toggle('xona', room)}
                      disabled={count === 0 && !checked}
                      aria-pressed={checked}
                      className={cn(
                        'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors',
                        checked
                          ? 'border-accent bg-accent-soft text-accent-deep'
                          : 'border-border text-ink hover:border-border-strong',
                        count === 0 && !checked && 'cursor-not-allowed opacity-40',
                      )}
                    >
                      {tRooms(room)}
                      <span className="text-ink-muted text-xs tabular-nums">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="category">
          <AccordionTrigger>{t('groups.category')}</AccordionTrigger>
          <AccordionContent>
            {FILTER_VALUES.categories.map((category) => (
              <FilterOption
                key={category}
                id={`f-category-${category}`}
                label={tCategory(category)}
                count={countOf(facets.categories, category)}
                checked={params.kategoriya?.includes(category) ?? false}
                onToggle={() => toggle('kategoriya', category)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="size">
          <AccordionTrigger>{t('groups.size')}</AccordionTrigger>
          <AccordionContent>
            {sizes.map((size) => (
              <FilterOption
                key={size}
                id={`f-size-${size}`}
                label={size.replace('x', '×')}
                count={countOf(facets.sizes, size)}
                checked={params.olcham?.includes(size) ?? false}
                onToggle={() => toggle('olcham', size)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="color">
          <AccordionTrigger>{t('groups.color')}</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-5 gap-1">
              {FILTER_VALUES.colors.map((color) => (
                <ColorOption
                  key={color}
                  label={tColor(color)}
                  color={COLOR_SWATCHES[color as ColorGroup]}
                  count={countOf(facets.colors, color)}
                  checked={params.rang?.includes(color) ?? false}
                  onToggle={() => toggle('rang', color)}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="surface">
          <AccordionTrigger>{t('groups.surface')}</AccordionTrigger>
          <AccordionContent>
            {FILTER_VALUES.surfaces.map((surface) => (
              <FilterOption
                key={surface}
                id={`f-surface-${surface}`}
                label={tSurface(surface)}
                count={countOf(facets.surfaces, surface)}
                checked={params.sirt?.includes(surface) ?? false}
                onToggle={() => toggle('sirt', surface)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="pattern">
          <AccordionTrigger>{t('groups.pattern')}</AccordionTrigger>
          <AccordionContent>
            {FILTER_VALUES.patterns.map((pattern) => (
              <FilterOption
                key={pattern}
                id={`f-pattern-${pattern}`}
                label={tPattern(pattern)}
                count={countOf(facets.patterns, pattern)}
                checked={params.naqsh?.includes(pattern) ?? false}
                onToggle={() => toggle('naqsh', pattern)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="brand">
          <AccordionTrigger>{t('groups.brand')}</AccordionTrigger>
          <AccordionContent>
            {facets.brands.map((brand) => (
              <FilterOption
                key={brand.value}
                id={`f-brand-${brand.value}`}
                label={typeof brand.label === 'string' ? brand.label : brand.value}
                count={brand.count}
                checked={params.brend?.includes(brand.value) ?? false}
                onToggle={() => toggle('brend', brand.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="country">
          <AccordionTrigger>{t('groups.country')}</AccordionTrigger>
          <AccordionContent>
            {facets.countries.map((country) => (
              <FilterOption
                key={country.value}
                id={`f-country-${country.value}`}
                label={country.value}
                count={country.count}
                checked={params.davlat?.includes(country.value) ?? false}
                onToggle={() => toggle('davlat', country.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="collection">
          <AccordionTrigger>{t('groups.collection')}</AccordionTrigger>
          <AccordionContent>
            {facets.collections.map((collection) => (
              <FilterOption
                key={collection.value}
                id={`f-collection-${collection.value}`}
                label={pickLocalized(collection.label, locale) || collection.value}
                count={collection.count}
                checked={params.kolleksiya?.includes(collection.value) ?? false}
                onToggle={() => toggle('kolleksiya', collection.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger>{t('groups.price')}</AccordionTrigger>
          <AccordionContent>
            <PriceFilter
              min={priceMin}
              max={priceMax}
              value={priceValue}
              onCommit={([min, max]) =>
                apply({
                  ...params,
                  narx_min: min > priceMin ? min : undefined,
                  narx_max: max < priceMax ? max : undefined,
                  sahifa: undefined,
                })
              }
            />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="extra">
          <AccordionTrigger>{t('groups.extra')}</AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-1">
              {BOOL_KEYS.map((key) => (
                <li key={key} className="flex min-h-11 items-center justify-between gap-3">
                  <label htmlFor={`f-${key}`} className="text-ink text-sm">
                    {t(`flags.${key}`)}
                    <span className="text-ink-muted ml-2 text-xs tabular-nums">
                      {flagCount(facets, key)}
                    </span>
                  </label>
                  <Switch
                    id={`f-${key}`}
                    checked={params[key] ?? false}
                    onCheckedChange={(checked) => setFlag(key, checked)}
                  />
                </li>
              ))}
              <li className="flex min-h-11 items-center justify-between gap-3">
                <label htmlFor="f-pei" className="text-ink text-sm">
                  {t('flags.pei')}
                </label>
                <select
                  id="f-pei"
                  value={params.pei ?? ''}
                  onChange={(event) =>
                    apply({
                      ...params,
                      pei: event.target.value ? Number(event.target.value) : undefined,
                      sahifa: undefined,
                    })
                  }
                  className="rounded-button border-border bg-surface h-10 border px-2 text-sm"
                >
                  <option value="">—</option>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      PEI {value}
                    </option>
                  ))}
                </select>
              </li>
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function flagCount(facets: CatalogFacets, key: BoolKey): number {
  switch (key) {
    case 'sovuq':
      return facets.flags.frost;
    case 'rektifikat':
      return facets.flags.rectified;
    case 'antislip':
      return facets.flags.antislip;
    case 'mavjud':
      return facets.flags.in_stock;
  }
}
