import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  /**
   * Til prefiksi barcha sahifa marshrutlarida ishlaydi.
   * /api, /admin, /_next, /_vercel va statik fayllar chetlab o'tiladi.
   */
  matcher: ['/((?!api|admin|_next|_vercel|.*\\..*).*)'],
};
