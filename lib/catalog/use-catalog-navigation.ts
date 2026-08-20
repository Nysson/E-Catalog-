'use client';

import { useCallback, useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { routes } from '@/lib/routes';
import { buildCatalogQuery, type CatalogParams } from './filters';

/**
 * Filtr oʻzgarganda URL ni yangilaydi va sahifani qayta yuklamasdan
 * server komponentini qayta chizadi. `isPending` — yumshoq yuklanish holati.
 */
export function useCatalogNavigation() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const apply = useCallback(
    (next: CatalogParams) => {
      startTransition(() => {
        router.replace(`${routes.catalog}${buildCatalogQuery(next)}`, { scroll: false });
      });
    },
    [router],
  );

  return { apply, isPending };
}
