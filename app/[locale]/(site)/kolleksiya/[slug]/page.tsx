import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SmartImage } from '@/components/ui/smart-image';
import { ProductCardView } from '@/components/catalog/product-card';
import { LeadDialog } from '@/components/product/lead-dialog';
import { Button } from '@/components/ui/button';
import { assertLocale } from '@/lib/i18n-guard';
import { getCollectionDetail, getCollectionSlugs } from '@/lib/catalog/collections';
import { pickLocalized } from '@/lib/catalog/schema';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';
import { breadcrumbJsonLd, jsonLdScript } from '@/lib/seo/json-ld';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const slugs = await getCollectionSlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  const detail = await getCollectionDetail(slug);

  if (!detail) return {};

  const name = pickLocalized(detail.collection.name, locale);
  const description = pickLocalized(detail.collection.description, locale).slice(0, 300);

  return {
    title: name,
    description,
    alternates: {
      canonical: `/${locale}${routes.collection(slug)}`,
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}${routes.collection(slug)}`]),
      ),
    },
    openGraph: {
      title: name,
      description,
      images: detail.collection.cover_image
        ? [{ url: detail.collection.cover_image }]
        : undefined,
    },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = assertLocale(rawLocale);
  setRequestLocale(locale);

  const detail = await getCollectionDetail(slug);
  if (!detail) notFound();

  const [t, tCategory, tCollections] = await Promise.all([
    getTranslations('productPage.collectionMatch'),
    getTranslations('category'),
    getTranslations('collections'),
  ]);

  const name = pickLocalized(detail.collection.name, locale);
  const description = pickLocalized(detail.collection.description, locale);

  const groups = new Map<string, typeof detail.items>();
  for (const item of detail.items) {
    const list = groups.get(item.category) ?? [];
    list.push(item);
    groups.set(item.category, list);
  }

  return (
    <div>
      <script
        {...jsonLdScript(
          breadcrumbJsonLd([
            { name: tCollections('title'), path: `/${locale}${routes.collections}` },
            { name, path: `/${locale}${routes.collection(slug)}` },
          ]),
        )}
      />

      <section className="relative isolate overflow-hidden">
        {detail.collection.cover_image ? (
          <SmartImage
            src={detail.collection.cover_image}
            alt=""
            aria-hidden
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/45 to-black/20"
        />

        <div className="container-page flex min-h-[46svh] flex-col justify-end py-12 text-white sm:min-h-[54svh]">
          <nav
            aria-label="breadcrumb"
            className="mb-4 flex items-center gap-1 text-xs text-white/70"
          >
            <Link href={routes.collections} className="hover:text-white">
              {tCollections('title')}
            </Link>
            <ChevronRight aria-hidden className="size-3" />
            <span className="text-white">{name}</span>
          </nav>

          <h1 className="max-w-2xl text-3xl font-extrabold sm:text-5xl">{name}</h1>

          <p className="mt-3 text-sm text-white/80">
            {detail.brand ? `${detail.brand.name} · ` : ''}
            {detail.collection.country} ·{' '}
            {tCollections('items', { count: detail.items.length })}
          </p>

          {detail.palette.length > 0 ? (
            <ul aria-label={tCollections('palette')} className="mt-5 flex gap-2">
              {detail.palette.map((color) => (
                <li
                  key={color}
                  style={{ backgroundColor: color }}
                  className="size-7 rounded-full ring-2 ring-white/40"
                  title={color}
                />
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        {description ? (
          <p className="text-ink-muted max-w-3xl text-base leading-relaxed">{description}</p>
        ) : null}

        <div className="mt-10 space-y-12">
          {[...groups.entries()].map(([category, products]) => (
            <section key={category}>
              <h2 className="text-ink-muted mb-4 text-xs font-semibold tracking-[0.12em] uppercase">
                {tCategory(category as 'pol')}
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
                {products.map((product) => (
                  <li key={product.id}>
                    <ProductCardView product={product} columns={4} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="rounded-card border-border bg-accent-soft mt-14 flex flex-col items-start gap-4 border px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-accent-deep text-xl font-bold">{t('title')}</h2>
            <p className="text-ink mt-1.5 max-w-xl text-sm">{t('subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LeadDialog productName={name} />
            <Button variant="outline" asChild>
              <Link href={`${routes.catalog}?kolleksiya=${slug}`}>
                {tCollections('viewAll')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
