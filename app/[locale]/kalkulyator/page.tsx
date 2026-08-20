import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { assertLocale } from '@/lib/i18n-guard';
import { parseCalcParams } from '@/lib/calc/params';
import { searchCatalog } from '@/lib/catalog/queries';
import { CalculatorForm } from '@/components/calculator/calculator-form';
import { locales } from '@/i18n/routing';
import { routes } from '@/lib/routes';
import type { ProductCard } from '@/lib/catalog/queries';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'calculator' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}${routes.calculator}`,
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}${routes.calculator}`]),
      ),
    },
  };
}

export default async function CalculatorPage({ params, searchParams }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('calculator');
  const calcParams = parseCalcParams(await searchParams);

  // Havolada plitka koʻrsatilgan boʻlsa, uni serverda topib beramiz —
  // shunda ulashilgan hisob darhol toʻliq koʻrinadi.
  let initialTile: ProductCard | null = null;
  if (calcParams.plitka) {
    const found = await searchCatalog({ q: calcParams.plitka }, { pageSize: 1 });
    initialTile = found.items[0] ?? null;
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <header className="mb-8 max-w-3xl print:mb-4">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base print:hidden">
          {t('description')}
        </p>
      </header>

      <CalculatorForm initial={calcParams} initialTile={initialTile} />
    </div>
  );
}
