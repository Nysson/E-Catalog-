import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

const bodySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,120}$/),
});

/** Mahsulot koʻrishlar sonini oshiradi (ommaboplik boʻyicha saralash uchun). */
export async function POST(request: Request): Promise<Response> {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 204 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = createStaticSupabase();
  const { error } = await supabase.rpc('increment_product_view', { p_slug: parsed.data.slug });

  return NextResponse.json({ ok: !error }, { status: error ? 502 : 200 });
}
