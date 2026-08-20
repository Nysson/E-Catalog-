import { NextResponse } from 'next/server';
import { parseCatalogParams } from '@/lib/catalog/filters';
import { searchCatalog } from '@/lib/catalog/queries';

/**
 * "Yana yuklash" tugmasi uchun. Sahifa qayta yuklanmasdan keyingi partiya
 * mahsulotlar qaytadi. Filtrlar bir xil Zod sxemasi bilan tekshiriladi —
 * ya'ni bu marshrut orqali ham hech qanday tekshirilmagan qiymat oʻtmaydi.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const params = parseCatalogParams(Object.fromEntries(url.searchParams));

  try {
    const result = await searchCatalog(params);
    return NextResponse.json(
      { items: result.items, total: result.total },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
    );
  } catch {
    return NextResponse.json({ error: 'Katalogni yuklab boʻlmadi' }, { status: 502 });
  }
}
