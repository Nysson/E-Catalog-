import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, SearchX } from 'lucide-react';
import { z } from 'zod';
import { Link } from '@/i18n/navigation';
import { assertLocale } from '@/lib/i18n-guard';
import { searchAll } from '@/lib/search/queries';
import { SearchResults } from '@/components/search/search-results';
import { SearchOverlay } from '@/components/search/search-overlay';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const POPULAR = ['60x120', 'Carrara', 'keramogranit', 'metro', 'travertin', 'beton'];

const querySchema = z.string().trim().min(1).max(120).catch('');

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'search' });
  const raw = (await searchParams).q;
  const query = querySchema.parse(Array.isArray(raw) ? raw[0] : raw);

  return {
    title: query ? `${t('title')}: ${query}` : t('title'),
    description: t('hint'),
    // Qidiruv natijalari sahifasi indekslanmaydi — cheksiz koʻp
    // kombinatsiya qidiruv tizimida "yupqa kontent" sifatida qaraladi.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('search');
  const tCatalog = await getTranslations('catalog');
  const raw = (await searchParams).q;
  const query = querySchema.parse(Array.isArray(raw) ? raw[0] : raw);
  const result = query ? await searchAll(query, 20) : null;

  const hasResults =
    result !== null &&
    (result.products.length > 0 || result.collections.length > 0 || result.brands.length > 0);

  return (
    <div className="container-page py-8 lg:py-12">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        {query ? (
          <p className="text-ink-muted mt-2 text-sm">
            {tCatalog('searchFor', { query })} · {result?.total ?? 0}
          </p>
        ) : (
          <p className="text-ink-muted mt-3 text-sm">{t('hint')}</p>
        )}
        <div className="mt-5">
          <SearchOverlay className="w-full max-w-md" />
        </div>
      </header>

      {hasResults && result ? (
        <>
          <SearchResults result={result} />
          <Link
            href={`${routes.catalog}?q=${encodeURIComponent(query)}`}
            className="rounded-button bg-accent-strong hover:bg-accent-deep mt-8 inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
          >
            {tCatalog('title')} · {result.total}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </>
      ) : query ? (
        <div className="rounded-card border-border border border-dashed py-16 text-center">
          <SearchX aria-hidden className="text-ink-muted mx-auto size-10" strokeWidth={1.5} />
          <h2 className="mt-4 text-lg font-semibold">{t('empty')}</h2>
          <p className="text-ink-muted mt-2 text-sm">{t('emptyHint')}</p>

          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {POPULAR.map((item) => (
              <li key={item}>
                <Link
                  href={`${routes.search}?q=${encodeURIComponent(item)}`}
                  className="border-border hover:border-accent hover:text-accent-deep inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-colors"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <p className="text-ink-muted mb-3 text-xs font-semibold tracking-[0.12em] uppercase">
            {t('popular')}
          </p>
          <ul className="flex flex-wrap gap-2">
            {POPULAR.map((item) => (
              <li key={item}>
                <Link
                  href={`${routes.search}?q=${encodeURIComponent(item)}`}
                  className="border-border hover:border-accent hover:text-accent-deep inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-colors"
                >
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
