'use client';

import { useEffect, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { ProductCardView } from './product-card';
import { Button } from '@/components/ui/button';
import { PAGE_SIZE } from '@/lib/catalog/filters';
import type { ProductCard } from '@/lib/catalog/queries';
import { cn } from '@/lib/utils/cn';

type Props = {
  items: ProductCard[];
  total: number;
  columns: number;
  /** Joriy filtrlarning query satri — "Yana yuklash" uchun. */
  query: string;
  page: number;
};

const COLUMN_CLASS: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
};

/**
 * Mahsulotlar toʻri. "Yana yuklash" keyingi sahifani API orqali olib,
 * mavjud roʻyxatga qoʻshadi — sahifa qayta yuklanmaydi. Sahifalash havolalari
 * esa alohida turadi va qidiruv tizimlari uchun barcha sahifani ochib beradi.
 */
export function ProductGrid({ items, total, columns, query, page }: Props) {
  const t = useTranslations('catalog');
  const [loaded, setLoaded] = useState<ProductCard[]>(items);
  const [nextPage, setNextPage] = useState(page);
  const [isPending, startTransition] = useTransition();
  const [isLoading, setLoading] = useState(false);

  // Filtr yoki sahifa oʻzgarsa, serverdan kelgan roʻyxatga qaytamiz.
  useEffect(() => {
    setLoaded(items);
    setNextPage(page);
  }, [items, page]);

  const shownAll = loaded.length >= total - (page - 1) * PAGE_SIZE;

  async function loadMore() {
    setLoading(true);
    try {
      const search = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
      search.set('sahifa', String(nextPage + 1));
      const response = await fetch(`/api/katalog?${search.toString()}`);
      if (!response.ok) throw new Error('Katalogni yuklab boʻlmadi');

      const data = (await response.json()) as { items: ProductCard[] };
      startTransition(() => {
        setLoaded((current) => [...current, ...data.items]);
        setNextPage((current) => current + 1);
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <ul className={cn('grid gap-x-4 gap-y-8', COLUMN_CLASS[columns] ?? COLUMN_CLASS[3])}>
        {loaded.map((product, index) => (
          <li key={product.id}>
            <ProductCardView product={product} columns={columns} priority={index < 4} />
          </li>
        ))}
      </ul>

      {!shownAll ? (
        <div className="mt-10 flex justify-center">
          <Button
            variant="outline"
            size="lg"
            onClick={loadMore}
            disabled={isLoading || isPending}
          >
            {isLoading || isPending ? (
              <>
                <Loader2 aria-hidden className="animate-spin" />
                {t('loading')}
              </>
            ) : (
              t('loadMore')
            )}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
