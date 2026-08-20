import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { assertLocale } from '@/lib/i18n-guard';
import { getBrands } from '@/lib/catalog/collections';
import { pickLocalized } from '@/lib/catalog/schema';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'brands' });
  return { title: t('title'), description: t('description') };
}

export default async function BrandsPage({ params }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('brands');
  const brands = await getBrands();

  return (
    <div className="container-page py-8 lg:py-12">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          {t('description')}
        </p>
      </header>

      {brands.length === 0 ? (
        <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
          {t('empty')}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <li key={brand.slug}>
              <Link
                href={routes.brand(brand.slug)}
                className="rounded-card border-border bg-surface hover:border-accent flex h-full flex-col border p-5 transition-colors"
              >
                <h2 className="text-lg font-bold">{brand.name}</h2>
                <p className="text-accent-deep mt-1 text-xs font-semibold tracking-[0.1em] uppercase">
                  {brand.country}
                </p>
                <p className="text-ink-muted mt-3 line-clamp-3 flex-1 text-sm leading-relaxed">
                  {pickLocalized(brand.description, locale)}
                </p>
                <p className="text-ink-muted mt-4 text-xs">
                  {t('products', { count: brand.product_count })} ·{' '}
                  {t('collections', { count: brand.collection_count })}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
