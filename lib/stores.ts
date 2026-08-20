import { z } from 'zod';
import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

const localized = z.record(z.string(), z.string()).nullable().default({});

/** Ish vaqti: {"mon": ["09:00","19:00"], …}. Null — dam olish kuni. */
const workHoursSchema = z
  .record(z.string(), z.union([z.tuple([z.string(), z.string()]), z.null()]))
  .nullable()
  .default({});

const storeSchema = z.object({
  slug: z.string(),
  name: localized,
  address: localized,
  phone: z.array(z.string()).default([]),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  work_hours: workHoursSchema,
  telegram_url: z.string().nullable(),
  instagram_url: z.string().nullable(),
  yandex_map_url: z.string().nullable(),
  cover_image: z.string().nullable(),
});

export type Store = z.infer<typeof storeSchema>;

export const WEEK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];

export async function getStores(): Promise<Store[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createStaticSupabase()
    .from('stores')
    .select(
      'slug, name, address, phone, lat, lng, work_hours, telegram_url, instagram_url, yandex_map_url, cover_image',
    )
    .eq('is_active', true)
    .order('sort_order');

  if (error || !data) return [];

  return z.array(storeSchema).parse(data);
}

/**
 * Yandex xarita vidjeti uchun havola.
 * Vidjet API kaliti talab qilmaydi — shuning uchun xarita kalitsiz ham ishlaydi
 * (DECISIONS.md, 19-band).
 */
export function yandexWidgetSrc(store: Store): string | null {
  if (store.lat === null || store.lng === null) return null;

  const params = new URLSearchParams({
    ll: `${store.lng},${store.lat}`,
    z: '16',
    pt: `${store.lng},${store.lat},pm2rdm`,
    lang: 'ru_RU',
  });

  return `https://yandex.uz/map-widget/v1/?${params.toString()}`;
}

/** Yoʻnalish qurish havolasi (mobil ilovada ochiladi). */
export function routeHref(store: Store): string | null {
  if (store.yandex_map_url) return store.yandex_map_url;
  if (store.lat === null || store.lng === null) return null;

  return `https://yandex.uz/maps/?rtext=~${store.lat},${store.lng}&rtt=auto`;
}

/** Bugun ochiqmi va nechagacha ishlaydi. */
export function todayHours(store: Store): { open: string; close: string } | null {
  const day = WEEK_DAYS[(new Date().getDay() + 6) % 7];
  const hours = store.work_hours?.[day as string];

  if (!hours) return null;
  return { open: hours[0], close: hours[1] };
}
