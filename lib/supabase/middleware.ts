import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { publicEnv } from '@/lib/env';
import type { Database } from './database.types';

/**
 * Admin marshrutlarida Supabase sessiyasini yangilaydi.
 *
 * Middleware'da cookie yangilanmasa, access token muddati tugagach admin
 * kutilmaganda tizimdan chiqib ketadi. Bu yerda esa har bir soʻrovda
 * yangilanadi va javob cookie'lari bilan qaytariladi.
 */
export async function updateAdminSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const url = publicEnv.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Supabase sozlanmagan boʻlsa, sahifaning oʻzi tushunarli xabar koʻrsatadi.
  if (!url || !anonKey) return response;

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  await supabase.auth.getUser();

  return response;
}
