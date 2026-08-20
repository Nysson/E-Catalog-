'use client';

import { useTranslations } from 'next-intl';
import { ProductCardView } from '@/components/catalog/product-card';
import type { ProductCard } from '@/lib/catalog/queries';

/**
 * Gorizontal roʻyxat: kolleksiyaning qolgan pozitsiyalari va oʻxshash
 * mahsulotlar. Mobilda surib koʻriladi, desktopda toʻr boʻlib yotadi.
 */
export function ProductCarousel({
  items,
  title,
  subtitle,
}: {
  items: ProductCard[];
  title: string;
  subtitle?: string;
}) {
  useTranslations('common');
  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      {subtitle ? <p className="text-ink-muted mt-1.5 text-sm">{subtitle}</p> : null}

      <ul className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {items.map((product) => (
          <li key={product.id} className="w-[46vw] shrink-0 snap-start sm:w-[30vw] lg:w-auto">
            <ProductCardView product={product} columns={4} />
          </li>
        ))}
      </ul>
    </section>
  );
}
