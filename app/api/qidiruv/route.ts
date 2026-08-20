import { NextResponse } from 'next/server';
import { z } from 'zod';
import { EMPTY_SEARCH, searchAll } from '@/lib/search/queries';

const querySchema = z.object({
  q: z.string().trim().min(1).max(120),
  limit: z.coerce.number().int().min(1).max(20).default(6),
});

/** Sarlavhadagi qidiruv maydonining tezkor natijalari. */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return NextResponse.json(EMPTY_SEARCH);
  }

  try {
    const result = await searchAll(parsed.data.q, parsed.data.limit);
    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' },
    });
  } catch {
    return NextResponse.json(EMPTY_SEARCH, { status: 502 });
  }
}
