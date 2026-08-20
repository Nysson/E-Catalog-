'use server';

import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { leadFormSchema, type LeadResult } from '@/lib/leads/schema';
import { notifyNewLead } from '@/lib/telegram/notify';

/**
 * Ariza qabul qilish.
 *
 * Himoya uch qatlamli:
 * 1. Honeypot maydoni — botlar toʻldiradi, odam koʻrmaydi (CAPTCHA'siz).
 * 2. Zod — server tarafda ham toʻliq validatsiya.
 * 3. Bazadagi `submit_lead` funksiyasi — IP boʻyicha 5 daqiqada 3 ta cheklov.
 *
 * IP ning oʻzi saqlanmaydi: faqat sekret bilan aralashtirilgan xesh yoziladi.
 */
export async function submitLead(input: unknown): Promise<LeadResult> {
  const parsed = leadFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, reason: 'invalid' };
  }

  const data = parsed.data;

  // Honeypot toʻldirilgan boʻlsa, botga muvaffaqiyat koʻrsatamiz va tashlab
  // yuboramiz — shunda u xatoni koʻrib, boshqa yoʻl qidirmaydi.
  if (data.website && data.website.length > 0) {
    return { ok: true, id: 'ignored' };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, reason: 'server' };
  }

  const supabase = createStaticSupabase();
  const headerList = await headers();
  const ipHash = hashIp(
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      headerList.get('x-real-ip') ??
      'unknown',
  );

  const [productId, storeId] = await Promise.all([
    data.productSlug ? resolveProductId(data.productSlug) : Promise.resolve(null),
    data.storeSlug ? resolveStoreId(data.storeSlug) : Promise.resolve(null),
  ]);

  const { data: result, error } = await supabase.rpc('submit_lead', {
    p_name: data.name,
    p_phone: data.phone,
    p_message: data.message ?? undefined,
    p_product_id: productId ?? undefined,
    p_store_id: storeId ?? undefined,
    p_source: data.source,
    p_locale: data.locale,
    p_utm: data.utm ?? {},
    p_ip_hash: ipHash,
    p_telegram_id: data.telegramId ?? undefined,
  });

  if (error || !result || typeof result !== 'object') {
    return { ok: false, reason: 'server' };
  }

  const payload = result as { ok?: boolean; id?: string; reason?: string };

  if (!payload.ok) {
    const reason = payload.reason === 'rate_limited' ? 'rate_limited' : 'invalid';
    return { ok: false, reason };
  }

  // Admin guruhiga xabar. Telegram sozlanmagan boʻlsa — jimgina oʻtkazib yuboradi.
  await notifyNewLead({
    name: data.name,
    phone: data.phone,
    message: data.message,
    productSlug: data.productSlug,
    source: data.source,
    locale: data.locale,
  });

  return { ok: true, id: payload.id ?? '' };
}

function hashIp(ip: string): string {
  const salt = process.env.TELEGRAM_WEBHOOK_SECRET ?? 'stroy-dom-lead-salt';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
}

async function resolveProductId(slug: string): Promise<string | null> {
  const supabase = createStaticSupabase();
  const { data } = await supabase.rpc('product_id_by_slug', { p_slug: slug });
  return typeof data === 'string' ? data : null;
}

async function resolveStoreId(slug: string): Promise<string | null> {
  const supabase = createStaticSupabase();
  const { data } = await supabase.from('stores').select('id').eq('slug', slug).maybeSingle();
  return data?.id ?? null;
}
