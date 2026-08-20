import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { updateAdminSession } from './lib/supabase/middleware';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  // Admin panel til prefiksisiz ishlaydi, ammo sessiyani yangilashi kerak.
  if (request.nextUrl.pathname.startsWith('/admin')) {
    return updateAdminSession(request);
  }

  return intlMiddleware(request);
}

export const config = {
  /**
   * Til prefiksi barcha sahifa marshrutlarida ishlaydi.
   * /api, /_next, /_vercel va statik fayllar chetlab oʻtiladi; /admin esa
   * yuqoridagi shartda alohida ishlanadi.
   */
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
