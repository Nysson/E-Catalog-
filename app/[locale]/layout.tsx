import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { htmlLang, routing } from '@/i18n/routing';
import { assertLocale } from '@/lib/i18n-guard';
import { inter, manrope } from '@/lib/fonts';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { MobileNav } from '@/components/layout/mobile-nav';
import { TooltipProvider } from '@/components/ui/tooltip';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAFAF8' },
    { media: '(prefers-color-scheme: dark)', color: '#131211' },
  ],
  width: 'device-width',
  initialScale: 1,
};

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    title: {
      default: t('home.title'),
      template: `%s — ${t('siteName')}`,
    },
    description: t('home.description'),
    applicationName: t('siteName'),
    formatDetection: { telephone: true },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'common' });

  return (
    <html
      lang={htmlLang[locale]}
      className={`${inter.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-bg text-ink min-h-dvh antialiased">
        <NextIntlClientProvider>
          <TooltipProvider delayDuration={200}>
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
          </TooltipProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
