import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { ProductCardView } from '@/components/catalog/product-card';
import { Button } from '@/components/ui/button';
import { assertLocale } from '@/lib/i18n-guard';
import { getBrandDetail, getBrandSlugs } from '@/lib/catalog/collections';
import { pickLocalized } from '@/lib/catalog/schema';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';
import { breadcrumbJsonLd, jsonLdScript } from '@/lib/seo/json-ld';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const slugs = await getBrandSlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  const detail = await getBrandDetail(slug);

  if (!detail) return {};

  const description = pickLocalized(detail.brand.description, locale).slice(0, 300);

  return {
    title: detail.brand.name,
    description,
    alternates: {
      canonical: `/${locale}${routes.brand(slug)}`,
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}${routes.brand(slug)}`]),
      ),
    },
  };
}

export default async function BrandPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  setRequestLocale(locale);

  const detail = await getBrandDetail(slug);
  if (!detail) notFound();

  const [t, tCollections] = await Promise.all([
    getTranslations('brands'),
    getTranslations('collections'),
  ]);

  return (
    <div className="container-page py-8 lg:py-12">
      <script
        {...jsonLdScript(
          breadcrumbJsonLd([
            { name: t('title'), path: `/${locale}${routes.brands}` },
            { name: detail.brand.name, path: `/${locale}${routes.brand(slug)}` },
          ]),
        )}
      />

      <nav
        aria-label="breadcrumb"
        className="text-ink-muted mb-6 flex items-center gap-1 text-xs"
      >
        <Link href={routes.brands} className="hover:text-accent-deep">
          {t('title')}
        </Link>
        <ChevronRight aria-hidden className="size-3" />
        <span className="text-ink">{detail.brand.name}</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{detail.brand.name}</h1>
        <p className="text-accent-deep mt-2 text-xs font-semibold tracking-[0.12em] uppercase">
          {detail.brand.country}
        </p>
        <p className="text-ink-muted mt-4 text-base leading-relaxed">
          {pickLocalized(detail.brand.description, locale)}
        </p>
        <Button asChild className="mt-6">
          <Link href={`${routes.catalog}?brend=${slug}`}>
            {t('allProducts')} · {detail.product_count}
          </Link>
        </Button>
      </header>

      {detail.collections.length > 0 ? (
        <section className="mt-14">
          <h2 className="mb-6 text-xl font-bold sm:text-2xl">{tCollections('title')}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {detail.collections.map((collection) => (
              <li key={collection.slug}>
                <Link href={routes.collection(collection.slug)} className="group block">
                  <div className="rounded-card bg-surface-alt relative aspect-4/3 overflow-hidden">
                    {collection.cover_image ? (
                      <SmartImage
                        src={withGeneratedSize(collection.cover_image, 800)}
                        alt={pickLocalized(collection.name, locale)}
                        fill
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : null}
                  </div>
                  <h3 className="group-hover:text-accent-deep mt-3 font-semibold">
                    {pickLocalized(collection.name, locale)}
                  </h3>
                  <p className="text-ink-muted text-xs">
                    {tCollections('items', { count: collection.product_count })}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {detail.items.length > 0 ? (
        <section className="mt-14">
          <h2 className="mb-6 text-xl font-bold sm:text-2xl">{t('popular')}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {detail.items.map((product) => (
              <li key={product.id}>
                <ProductCardView product={product} columns={4} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
