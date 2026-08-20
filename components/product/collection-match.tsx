'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { ProductCardView } from '@/components/catalog/product-card';
import { routes } from '@/lib/routes';
import type { ProductCard } from '@/lib/catalog/queries';
import type { Locale } from '@/i18n/routing';

/**
 * "Bu seriyaga mos keladi" — kategoriya boʻyicha guruhlangan.
 * Plitka savdosida mijoz polni tanlagach devor va dekorni ham shu yerdan
 * oladi; blok savdo hajmini oshiradigan asosiy joy.
 */
export function CollectionMatch({
  items,
  collectionSlug,
}: {
  items: ProductCard[];
  collectionSlug: string | null;
}) {
  const t = useTranslations('productPage.collectionMatch');
  const tCategory = useTranslations('category');
  useLocale() as Locale;

  if (items.length === 0) return null;

  const groups = new Map<string, ProductCard[]>();
  for (const item of items) {
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{t('title')}</h2>
          <p className="text-ink-muted mt-1.5 max-w-xl text-sm">{t('subtitle')}</p>
        </div>
        {collectionSlug ? (
          <Link
            href={routes.collection(collectionSlug)}
            className="text-accent-deep inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            {t('all')}
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        ) : null}
      </div>

      <div className="mt-6 space-y-8">
        {[...groups.entries()].map(([category, products]) => (
          <div key={category}>
            <h3 className="text-ink-muted mb-3 text-xs font-semibold tracking-[0.12em] uppercase">
              {tCategory(category as 'pol')}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
              {products.map((product) => (
                <li key={product.id}>
                  <ProductCardView product={product} columns={4} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
