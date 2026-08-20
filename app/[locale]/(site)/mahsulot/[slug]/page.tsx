import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ChevronRight, MapPin, Phone, Send } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { assertLocale } from '@/lib/i18n-guard';
import { getAllProductSlugs, getProductDetail, sortImages } from '@/lib/catalog/product';
import { pickLocalized } from '@/lib/catalog/schema';
import { routes } from '@/lib/routes';
import { siteConfig, telHref } from '@/lib/site-config';
import { locales, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, jsonLdScript, productJsonLd } from '@/lib/seo/json-ld';
import { ogImageUrl } from '@/lib/seo/og';
import { formatPrice } from '@/lib/utils/format';
import { Gallery } from '@/components/product/gallery';
import { SpecTable } from '@/components/product/spec-table';
import { StockByStore } from '@/components/product/stock-by-store';
import { ProductCalculator } from '@/components/product/product-calculator';
import { CollectionMatch } from '@/components/product/collection-match';
import { ProductCarousel } from '@/components/product/product-carousel';
import { LeadDialog } from '@/components/product/lead-dialog';
import { CopyButton } from '@/components/product/copy-button';
import { ViewTracker } from '@/components/product/view-tracker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/** Har bir mahsulot sahifasi statik generatsiya qilinadi (SEO va LCP uchun). */
export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return locales.flatMap((locale) => slugs.map(({ slug }) => ({ locale, slug })));
}

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  const detail = await getProductDetail(slug);

  if (!detail) {
    const t = await getTranslations({ locale, namespace: 'productPage' });
    return { title: t('notFound') };
  }

  const name = pickLocalized(detail.product.name, locale);
  const description = pickLocalized(detail.product.description, locale).slice(0, 300);

  // Ijtimoiy tarmoq rasmi mahsulotning oʻz rangi va naqshi bilan chiziladi.
  const ogImage = ogImageUrl({
    title: name,
    subtitle: [detail.product.sku, detail.brand?.name].filter(Boolean).join(' · '),
    price:
      detail.product.price_per_sqm !== null
        ? `${formatPrice(detail.product.price_per_sqm, locale)} soʻm/m²`
        : undefined,
    pattern: detail.product.pattern,
    color: detail.product.color_hex,
  });

  return {
    title: name,
    description,
    alternates: {
      canonical: `/${locale}${routes.product(slug)}`,
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}${routes.product(slug)}`]),
      ),
    },
    openGraph: {
      title: name,
      description,
      type: 'website',
      locale,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  setRequestLocale(locale);

  const detail = await getProductDetail(slug);
  if (!detail) notFound();

  const [t, tCommon, tCatalog, tProduct] = await Promise.all([
    getTranslations('productPage'),
    getTranslations('common'),
    getTranslations('catalog'),
    getTranslations('product'),
  ]);

  const { product, brand, collection } = detail;
  const name = pickLocalized(product.name, locale);
  const description = pickLocalized(product.description, locale);
  const images = sortImages(detail.images);
  const primaryPhone = siteConfig.phones[0];
  const path = `/${locale}${routes.product(slug)}`;

  const breadcrumbs = [
    { name: tCatalog('title'), path: `/${locale}${routes.catalog}` },
    ...(collection
      ? [
          {
            name: pickLocalized(collection.name, locale),
            path: `/${locale}${routes.collection(collection.slug)}`,
          },
        ]
      : []),
    { name, path },
  ];

  return (
    <div className="container-page py-6 lg:py-10">
      <script
        {...jsonLdScript([
          productJsonLd(detail, locale as Locale, path),
          breadcrumbJsonLd(breadcrumbs),
        ])}
      />
      <ViewTracker slug={slug} />

      <nav
        aria-label="breadcrumb"
        className="text-ink-muted mb-6 flex flex-wrap items-center gap-1 text-xs"
      >
        <Link href={routes.catalog} className="hover:text-accent-deep">
          {tCatalog('title')}
        </Link>
        {collection ? (
          <>
            <ChevronRight aria-hidden className="size-3" />
            <Link href={routes.collection(collection.slug)} className="hover:text-accent-deep">
              {pickLocalized(collection.name, locale)}
            </Link>
          </>
        ) : null}
        <ChevronRight aria-hidden className="size-3" />
        <span className="text-ink">{name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Gallery images={images} title={name} />

        <div className="space-y-6">
          <header>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {product.is_new ? <Badge tone="ink">{tProduct('new')}</Badge> : null}
              {product.is_sale ? <Badge tone="danger">{tProduct('sale')}</Badge> : null}
              {brand ? (
                <Link
                  href={routes.brand(brand.slug)}
                  className="text-ink-muted hover:text-accent-deep text-xs font-semibold tracking-[0.1em] uppercase"
                >
                  {brand.name}
                </Link>
              ) : null}
              {collection ? (
                <>
                  <span aria-hidden className="text-ink-muted">
                    ·
                  </span>
                  <Link
                    href={routes.collection(collection.slug)}
                    className="text-ink-muted hover:text-accent-deep text-xs font-semibold tracking-[0.1em] uppercase"
                  >
                    {pickLocalized(collection.name, locale)}
                  </Link>
                </>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">{name}</h1>

            <div className="text-ink-muted mt-2 flex items-center gap-1 text-sm">
              <span>
                {t('specs.sku')}: <span className="text-ink font-semibold">{product.sku}</span>
              </span>
              <CopyButton value={product.sku} label={t('specs.sku')} />
            </div>
          </header>

          <div className="rounded-card border-border bg-surface border p-5">
            {product.price_per_sqm !== null ? (
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="text-3xl font-extrabold">
                  {formatPrice(product.price_per_sqm, locale)}{' '}
                  <span className="text-ink-muted text-base font-medium">
                    {tCommon('sum')}/{tCommon('sqm')}
                  </span>
                </p>
                {product.old_price_per_sqm !== null ? (
                  <p className="text-ink-muted text-lg line-through">
                    {formatPrice(product.old_price_per_sqm, locale)}
                  </p>
                ) : null}
                {product.price_per_box !== null ? (
                  <p className="text-ink-muted w-full text-sm">
                    {formatPrice(product.price_per_box, locale)} {tCommon('sum')} /{' '}
                    {tCommon('perBox')}
                  </p>
                ) : null}
              </div>
            ) : (
              <div>
                <p className="text-accent-deep text-xl font-bold">
                  {tCommon('priceOnRequest')}
                </p>
                <p className="text-ink-muted mt-1 text-sm">{t('cta.subtitle')}</p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <LeadDialog productSlug={slug} productName={name} />
              {primaryPhone ? (
                <Button variant="outline" asChild>
                  <a href={telHref(primaryPhone)}>
                    <Phone aria-hidden />
                    {t('cta.call')}
                  </a>
                </Button>
              ) : null}
              <Button variant="ghost" asChild>
                <a href={siteConfig.telegram} target="_blank" rel="noopener noreferrer">
                  <Send aria-hidden />
                  {t('cta.telegram')}
                </a>
              </Button>
            </div>
          </div>

          <StockByStore stock={detail.stock} />

          <ProductCalculator
            sqmPerBox={product.sqm_per_box}
            pricePerSqm={product.price_per_sqm}
            pricePerBox={product.price_per_box}
            weightPerBoxKg={product.weight_per_box_kg}
            productName={name}
            sku={product.sku}
          />

          {description ? (
            <p className="text-ink-muted text-sm leading-relaxed">{description}</p>
          ) : null}

          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href={routes.stores}>
              <MapPin aria-hidden />
              {t('cta.route')}
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-16 space-y-16">
        <SpecTable detail={detail} />
        <CollectionMatch
          items={detail.collection_items}
          collectionSlug={collection?.slug ?? null}
        />
        <ProductCarousel
          items={detail.similar}
          title={t('similar.title')}
          subtitle={t('similar.subtitle')}
        />
      </div>
    </div>
  );
}
