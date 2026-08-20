import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PackageSearch, SearchX } from 'lucide-react';
import { assertLocale } from '@/lib/i18n-guard';
import { buildCatalogQuery, parseCatalogParams, type Density } from '@/lib/catalog/filters';
import { locales } from '@/i18n/routing';
import { routes } from '@/lib/routes';
import { searchCatalog, totalPages } from '@/lib/catalog/queries';
import { FilterPanelLazy } from '@/components/catalog/filter-panel-lazy';
import { FilterSheet } from '@/components/catalog/filter-sheet';
import { ProductGrid } from '@/components/catalog/product-grid';
import { ProductCardView } from '@/components/catalog/product-card';
import { SortSelect } from '@/components/catalog/sort-select';
import { DensityToggle } from '@/components/catalog/density-toggle';
import { ActiveFilters } from '@/components/catalog/active-filters';
import { Pagination } from '@/components/catalog/pagination';

type SearchParams = Record<string, string | string[] | undefined>;

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'catalog' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}${routes.catalog}`,
      languages: Object.fromEntries(locales.map((item) => [item, `/${item}${routes.catalog}`])),
    },
  };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('catalog');
  const filters = parseCatalogParams(await searchParams);
  const page = filters.sahifa ?? 1;
  const columns: Density = filters.zichlik ?? 3;

  const result = await searchCatalog(filters);
  const pages = totalPages(result.total);
  const query = buildCatalogQuery({ ...filters, sahifa: undefined });

  return (
    <div className="container-page py-8 lg:py-12">
      <header className="mb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        {filters.q ? (
          <p className="text-ink-muted mt-2 text-sm">{t('searchFor', { query: filters.q })}</p>
        ) : (
          <p className="text-ink-muted mt-2 max-w-2xl text-sm">{t('description')}</p>
        )}
      </header>

      <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100svh-8rem)] overflow-y-auto pr-2 pb-8">
            {/* Sarlavhalar ketma-ketligi uzilmasligi uchun: akkordeon
                sarlavhalari h3, ular ustida h2 turishi kerak. */}
            <h2 className="sr-only">{t('filters')}</h2>
            <FilterPanelLazy params={filters} facets={result.facets} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink-muted text-sm font-medium">
              {t('found', { count: result.total })}
            </p>
            <div className="flex items-center gap-2">
              <FilterSheet params={filters} facets={result.facets} total={result.total} />
              <DensityToggle params={filters} current={columns} />
              <SortSelect params={filters} />
            </div>
          </div>

          <div className="mb-6">
            <ActiveFilters params={filters} facets={result.facets} />
          </div>

          {!result.configured ? (
            <EmptyState
              icon="package"
              title={t('notConfigured')}
              hint={t('notConfiguredHint')}
            />
          ) : result.items.length === 0 ? (
            <EmptyState icon="search" title={t('empty')} hint={t('emptyHint')} />
          ) : (
            <>
              <ProductGrid
                shown={result.items.length}
                total={result.total}
                columns={columns}
                query={query}
                page={page}
              >
                {result.items.map((product, index) => (
                  <li key={product.id}>
                    <ProductCardView product={product} columns={columns} priority={index < 4} />
                  </li>
                ))}
              </ProductGrid>
              <Pagination params={filters} page={page} pages={pages} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  hint,
}: {
  icon: 'search' | 'package';
  title: string;
  hint: string;
}) {
  const Icon = icon === 'search' ? SearchX : PackageSearch;

  return (
    <div className="rounded-card border-border flex flex-col items-center justify-center border border-dashed py-20 text-center">
      <Icon aria-hidden className="text-ink-muted size-10" strokeWidth={1.5} />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="text-ink-muted mt-2 max-w-sm text-sm">{hint}</p>
    </div>
  );
}

export const revalidate = 300;
