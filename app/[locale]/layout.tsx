import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { htmlLang, routing } from '@/i18n/routing';
import { assertLocale } from '@/lib/i18n-guard';
import { inter, manrope } from '@/lib/fonts';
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

  return (
    <html
      lang={htmlLang[locale]}
      className={`${inter.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-bg text-ink min-h-dvh antialiased">
        <NextIntlClientProvider>
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
