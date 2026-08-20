'use server';

import type { ReactNode } from 'react';
import { z } from 'zod';
import { ProductCardView } from '@/components/catalog/product-card';
import { parseCatalogParams } from '@/lib/catalog/filters';
import { searchCatalog } from '@/lib/catalog/queries';

const inputSchema = z.object({
  query: z.string().max(2000),
  page: z.coerce.number().int().min(1).max(500),
  columns: z.coerce.number().int().min(2).max(4),
});

/**
 * "Yana yuklash" uchun keyingi partiya.
 *
 * Server action tayyor JSX qaytaradi — mahsulot kartochkalari server
 * komponenti boʻlib qoladi va brauzerda gidratatsiya qilinmaydi. Aks holda
 * har bir kartochka mijoz kodiga aylanib, sahifaning eng ogʻir joyi boʻlardi
 * (24 ta kartochka LCP ni ~1 soniyaga cho'zgan edi).
 */
export async function loadMoreProducts(input: unknown): Promise<{
  nodes: ReactNode;
  count: number;
} | null> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return null;

  const params = parseCatalogParams(Object.fromEntries(new URLSearchParams(parsed.data.query)));

  const result = await searchCatalog({ ...params, sahifa: parsed.data.page });

  return {
    count: result.items.length,
    nodes: result.items.map((product) => (
      <li key={product.id}>
        <ProductCardView product={product} columns={parsed.data.columns} />
      </li>
    )),
  };
}
