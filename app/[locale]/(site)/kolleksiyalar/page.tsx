import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { assertLocale } from '@/lib/i18n-guard';
import { getCollections } from '@/lib/catalog/collections';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'collections' });
  return { title: t('title'), description: t('description') };
}

export default async function CollectionsPage({ params }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const [t, tCommon] = await Promise.all([
    getTranslations('collections'),
    getTranslations('common'),
  ]);
  const items = await getCollections();

  return (
    <div className="container-page py-8 lg:py-12">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          {t('description')}
        </p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
          {t('empty')}
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((collection, index) => (
            <li key={collection.slug}>
              <Link href={routes.collection(collection.slug)} className="group block">
                <div className="rounded-card bg-surface-alt relative aspect-4/3 overflow-hidden">
                  {collection.cover_image ? (
                    <SmartImage
                      src={withGeneratedSize(collection.cover_image, 800)}
                      alt={pickLocalized(collection.name, locale)}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      loading={index < 3 ? 'eager' : 'lazy'}
                      className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>

                <div className="mt-4">
                  <h2 className="group-hover:text-accent-deep text-lg font-bold">
                    {pickLocalized(collection.name, locale)}
                  </h2>
                  <p className="text-ink-muted mt-1 text-sm">
                    {collection.brand_name ? `${collection.brand_name} · ` : ''}
                    {collection.country}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-4">
                    <ul aria-label={t('palette')} className="flex -space-x-1.5">
                      {collection.palette.slice(0, 5).map((color) => (
                        <li
                          key={color}
                          style={{ backgroundColor: color }}
                          className="border-surface ring-border size-5 rounded-full border ring-1"
                        />
                      ))}
                    </ul>
                    <p className="text-ink-muted text-xs">
                      {t('items', { count: collection.product_count })}
                    </p>
                  </div>

                  {collection.min_price !== null ? (
                    <p className="mt-2 text-sm font-semibold">
                      {t('from')} {formatPrice(collection.min_price, locale)}{' '}
                      <span className="text-ink-muted text-xs font-medium">
                        {tCommon('sum')}/{tCommon('sqm')}
                      </span>
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
