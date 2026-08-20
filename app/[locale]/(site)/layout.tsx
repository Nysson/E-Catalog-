import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { MobileNav } from '@/components/layout/mobile-nav';

/**
 * Ommaviy saytning karkasi: sarlavha, pastki menyu va futer.
 *
 * Telegram Mini App (`/tg`) bu guruhga kirmaydi — u Telegram ichida ochiladi
 * va oʻz navigatsiyasiga ega, sayt menyusi u yerda faqat joy egallaydi.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('common');

  return (
    <>
      <a
        href="#main"
        className="focus:rounded-button focus:bg-surface focus:shadow-raised sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:text-sm"
      >
        {t('skipToContent')}
      </a>

      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="pb-mobile-nav flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>

      <MobileNav />
    </>
  );
}
