'use client';

import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { loadMoreProducts } from '@/app/actions/catalog';
import { PAGE_SIZE } from '@/lib/catalog/filters';
import { cn } from '@/lib/utils/cn';

type Props = {
  /** Serverda render qilingan birinchi sahifa kartochkalari. */
  children: ReactNode;
  shown: number;
  total: number;
  columns: number;
  /** Joriy filtrlarning query satri. */
  query: string;
  page: number;
};

const COLUMN_CLASS: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
};

/**
 * Mahsulotlar toʻri.
 *
 * Kartochkalarning oʻzi server komponenti — bu yerga `children` sifatida
 * keladi. "Yana yuklash" keyingi partiyani server action orqali oladi va u
 * ham serverda render qilingan holda qaytadi. Natijada roʻyxatning oʻzi
 * brauzerda gidratatsiya qilinmaydi, faqat shu tugma tirik qoladi.
 */
export function ProductGrid({ children, shown, total, columns, query, page }: Props) {
  const t = useTranslations('catalog');
  const [extra, setExtra] = useState<ReactNode[]>([]);
  const [loadedCount, setLoadedCount] = useState(shown);
  const [nextPage, setNextPage] = useState(page);
  const [isPending, startTransition] = useTransition();

  // Filtrlar oʻzgarsa, qoʻshimcha sahifalar bekor qilinadi.
  useEffect(() => {
    setExtra([]);
    setLoadedCount(shown);
    setNextPage(page);
  }, [query, page, shown]);

  const remaining = total - (page - 1) * PAGE_SIZE - loadedCount;

  function loadMore() {
    startTransition(async () => {
      const result = await loadMoreProducts({
        query,
        page: nextPage + 1,
        columns,
      });

      if (!result) return;

      setExtra((current) => [...current, result.nodes]);
      setLoadedCount((current) => current + result.count);
      setNextPage((current) => current + 1);
    });
  }

  return (
    <div>
      <ul className={cn('grid gap-x-4 gap-y-8', COLUMN_CLASS[columns] ?? COLUMN_CLASS[3])}>
        {children}
        {extra}
      </ul>

      {remaining > 0 ? (
        <div className="mt-10 flex justify-center">
          <Button variant="outline" size="lg" onClick={loadMore} disabled={isPending}>
            {isPending ? (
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
