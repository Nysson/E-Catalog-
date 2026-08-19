import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { requireSupabasePublicEnv } from '@/lib/env';
import { requireServiceRoleKey } from './server-env';
import type { Database } from './database.types';

/**
 * Foydalanuvchi sessiyasi bilan ishlaydigan server klienti.
 * Anon kalitdan foydalanadi — barcha soʻrovlar RLS orqali oʻtadi.
 */
export async function createServerSupabase() {
  const { url, anonKey } = requireSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component ichida cookie yozib boʻlmaydi — sessiyani
          // middleware yangilaydi, shuning uchun bu holat xato emas.
        }
      },
    },
  });
}

/**
 * Sessiyasiz, faqat oʻqish uchun klient: statik generatsiya (SSG/ISR) da
 * `cookies()` ni chaqirish sahifani dinamik qilib qoʻyadi, buni oldini oladi.
 */
export function createStaticSupabase() {
  const { url, anonKey } = requireSupabasePublicEnv();

  return createSupabaseClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * ⚠️ Service role klienti — RLS ni butunlay chetlab oʻtadi.
 * Faqat admin importi, qoldiq sinxronizatsiyasi va Telegram webhook uchun.
 * Hech qachon foydalanuvchi kiritmasiga ishonib ishlatilmaydi.
 */
export function createAdminSupabase() {
  const { url } = requireSupabasePublicEnv();

  return createSupabaseClient<Database>(url, requireServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
