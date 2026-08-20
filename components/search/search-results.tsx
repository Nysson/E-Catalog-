'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { StockBadge } from '@/components/catalog/stock-badge';
import { routes } from '@/lib/routes';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import type { SearchResult } from '@/lib/search/types';
import type { Locale } from '@/i18n/routing';

/** Guruhlangan qidiruv natijalari: mahsulotlar, kolleksiyalar, brendlar. */
export function SearchResults({
  result,
  onNavigate,
}: {
  result: SearchResult;
  onNavigate?: () => void;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('search');
  const tCommon = useTranslations('common');

  return (
    <div className="space-y-6">
      {result.products.length > 0 ? (
        <section>
          <h3 className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.12em] uppercase">
            {t('products')}
          </h3>
          <ul className="divide-border rounded-card border-border divide-y overflow-hidden border">
            {result.products.map((product) => (
              <li key={product.slug}>
                <Link
                  href={routes.product(product.slug)}
                  onClick={onNavigate}
                  className="hover:bg-surface-alt flex items-center gap-3 p-3 transition-colors"
                >
                  <div className="rounded-image bg-surface-alt relative size-12 shrink-0 overflow-hidden">
                    {product.image ? (
                      <SmartImage
                        src={withGeneratedSize(product.image, 128)}
                        alt=""
                        aria-hidden
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {pickLocalized(product.name, locale)}
                    </p>
                    <p className="text-ink-muted truncate text-xs">
                      {product.sku} · {product.size.replace('x', '×')}
                    </p>
                  </div>

                  <div className="hidden shrink-0 text-right sm:block">
                    {product.price_per_sqm !== null ? (
                      <p className="text-sm font-semibold">
                        {formatPrice(product.price_per_sqm, locale)}{' '}
                        <span className="text-ink-muted text-xs font-normal">
                          {tCommon('sum')}/{tCommon('sqm')}
                        </span>
                      </p>
                    ) : (
                      <p className="text-accent-deep text-xs font-semibold">
                        {tCommon('priceOnRequest')}
                      </p>
                    )}
                  </div>

                  <StockBadge status={product.stock_status} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {result.collections.length > 0 ? (
        <section>
          <h3 className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.12em] uppercase">
            {t('collections')}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {result.collections.map((collection) => (
              <li key={collection.slug}>
                <Link
                  href={routes.collection(collection.slug)}
                  onClick={onNavigate}
                  className="border-border hover:border-accent hover:text-accent-deep inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors"
                >
                  {pickLocalized(collection.name, locale)}
                  <span className="text-ink-muted text-xs">{collection.product_count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {result.brands.length > 0 ? (
        <section>
          <h3 className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.12em] uppercase">
            {t('brands')}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {result.brands.map((brand) => (
              <li key={brand.slug}>
                <Link
                  href={routes.brand(brand.slug)}
                  onClick={onNavigate}
                  className="border-border hover:border-accent hover:text-accent-deep inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors"
                >
                  {brand.name}
                  <span className="text-ink-muted text-xs">{brand.product_count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
