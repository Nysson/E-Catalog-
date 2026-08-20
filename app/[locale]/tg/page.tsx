import type { Metadata } from 'next';
import Script from 'next/script';
import { setRequestLocale } from 'next-intl/server';
import { assertLocale } from '@/lib/i18n-guard';
import { searchCatalog } from '@/lib/catalog/queries';
import { MiniApp } from '@/components/telegram/mini-app';
import { locales } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  // Mini App Telegram ichida ochiladi — qidiruv tizimlariga kerak emas.
  robots: { index: false, follow: false },
};

export const revalidate = 300;

export default async function TelegramAppPage({ params }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const result = await searchCatalog({ saralash: 'ommabop' }, { pageSize: 12 });

  return (
    <>
      {/* Telegram SDK — Mini App tashqarisida ham sahifa ishlashda davom etadi. */}
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      <MiniApp initial={result.items} />
    </>
  );
}
