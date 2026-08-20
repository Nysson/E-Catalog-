import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { assertLocale } from '@/lib/i18n-guard';
import { findLanding, landingParams } from '@/lib/seo/landings';
import { searchCatalog } from '@/lib/catalog/queries';
import { buildCatalogQuery } from '@/lib/catalog/filters';
import { ProductCardView } from '@/components/catalog/product-card';
import { LeadDialog } from '@/components/product/lead-dialog';
import { routes } from '@/lib/routes';
import { locales } from '@/i18n/routing';
import { breadcrumbJsonLd, jsonLdScript } from '@/lib/seo/json-ld';
import { ogImageUrl } from '@/lib/seo/og';

type Props = { params: Promise<{ locale: string; landing: string }> };

export function generateStaticParams() {
  return landingParams();
}

export const revalidate = 3600;
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, landing: slug } = await params;
  const locale = assertLocale(rawLocale);
  const landing = findLanding(locale, slug);

  if (!landing) return {};

  return {
    title: landing.title[locale],
    description: landing.intro[locale].slice(0, 300),
    alternates: {
      canonical: `/${locale}/${slug}`,
      // Har bir tilning oʻz slug'i bor — hreflang aynan shuni koʻrsatishi kerak.
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}/${landing.slug[item]}`]),
      ),
    },
    openGraph: {
      title: landing.h1[locale],
      description: landing.intro[locale].slice(0, 200),
      images: [
        { url: ogImageUrl({ title: landing.h1[locale], subtitle: landing.title[locale] }) },
      ],
    },
  };
}

export default async function LandingPage({ params }: Props) {
  const { locale: rawLocale, landing: slug } = await params;
  const locale = assertLocale(rawLocale);
  setRequestLocale(locale);

  const landing = findLanding(locale, slug);
  if (!landing) notFound();

  const [tCatalog, tCommon] = await Promise.all([
    getTranslations('catalog'),
    getTranslations('common'),
  ]);

  const result = await searchCatalog(
    { ...landing.filters, saralash: 'ommabop' },
    { pageSize: 12 },
  );
  const catalogHref = `${routes.catalog}${buildCatalogQuery(landing.filters)}`;

  const faq = landing.faq[locale];

  return (
    <div className="container-page py-8 lg:py-12">
      <script
        {...jsonLdScript([
          breadcrumbJsonLd([
            { name: tCatalog('title'), path: `/${locale}${routes.catalog}` },
            { name: landing.h1[locale], path: `/${locale}/${slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          },
        ])}
      />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{landing.h1[locale]}</h1>
        <p className="text-ink-muted mt-4 text-base leading-relaxed">{landing.intro[locale]}</p>
        <p className="mt-3 text-sm font-semibold">
          {tCatalog('found', { count: result.total })}
        </p>
      </header>

      {result.items.length > 0 ? (
        <>
          {/* Sarlavhalar ketma-ketligi: h1 → h2 → kartochkalardagi h3. */}
          <h2 className="mt-10 text-xl font-bold sm:text-2xl">{tCatalog('matchingItems')}</h2>

          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
            {result.items.map((product, index) => (
              <li key={product.id}>
                <ProductCardView product={product} columns={4} priority={index < 4} />
              </li>
            ))}
          </ul>

          <Link
            href={catalogHref}
            className="rounded-button bg-accent-strong hover:bg-accent-deep mt-10 inline-flex min-h-11 items-center gap-2 px-6 text-sm font-semibold text-white transition-colors"
          >
            {tCatalog('title')} · {result.total}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </>
      ) : (
        <p className="rounded-card border-border text-ink-muted mt-8 border border-dashed py-12 text-center text-sm">
          {tCatalog('empty')}
        </p>
      )}

      <section className="mt-16 max-w-3xl">
        <h2 className="text-xl font-bold sm:text-2xl">FAQ</h2>
        <dl className="divide-border border-border mt-6 divide-y border-y">
          {faq.map((item) => (
            <div key={item.question} className="py-5">
              <dt className="text-base font-semibold">{item.question}</dt>
              <dd className="text-ink-muted mt-2 text-sm leading-relaxed">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="rounded-card border-border bg-accent-soft mt-12 flex flex-col items-start gap-4 border px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink max-w-xl text-sm">{tCommon('searchPlaceholder')}</p>
        <LeadDialog />
      </div>
    </div>
  );
}
