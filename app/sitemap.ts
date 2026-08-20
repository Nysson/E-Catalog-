import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/routing';
import { routes } from '@/lib/routes';
import { siteConfig } from '@/lib/site-config';
import { getAllProductSlugs } from '@/lib/catalog/product';
import { getBrandSlugs, getCollectionSlugs } from '@/lib/catalog/collections';
import { LANDINGS } from '@/lib/seo/landings';

const BASE = siteConfig.url.replace(/\/$/, '');

/**
 * Dinamik sitemap.
 *
 * Har bir yozuv `alternates.languages` bilan chiqadi — shunda Google uch
 * tilni bitta sahifaning variantlari sifatida qabul qiladi va ular
 * bir-biri bilan raqobatlashmaydi.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections, brands] = await Promise.all([
    getAllProductSlugs(),
    getCollectionSlugs(),
    getBrandSlugs(),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  const push = (
    path: (locale: (typeof locales)[number]) => string,
    options: {
      priority: number;
      changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
      lastModified?: string;
    },
  ) => {
    for (const locale of locales) {
      entries.push({
        url: `${BASE}/${locale}${path(locale)}`,
        lastModified: options.lastModified ?? new Date().toISOString(),
        changeFrequency: options.changeFrequency,
        priority: options.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((item) => [item, `${BASE}/${item}${path(item)}`]),
          ),
        },
      });
    }
  };

  push(() => '', { priority: 1, changeFrequency: 'daily' });
  push(() => routes.catalog, { priority: 0.9, changeFrequency: 'daily' });
  push(() => routes.calculator, { priority: 0.8, changeFrequency: 'monthly' });
  push(() => routes.collections, { priority: 0.8, changeFrequency: 'weekly' });
  push(() => routes.brands, { priority: 0.7, changeFrequency: 'weekly' });
  push(() => routes.stores, { priority: 0.7, changeFrequency: 'monthly' });
  push(() => routes.contacts, { priority: 0.6, changeFrequency: 'monthly' });

  for (const landing of LANDINGS) {
    push((locale) => `/${landing.slug[locale]}`, { priority: 0.8, changeFrequency: 'weekly' });
  }

  for (const collection of collections) {
    push(() => routes.collection(collection), { priority: 0.8, changeFrequency: 'weekly' });
  }

  for (const brand of brands) {
    push(() => routes.brand(brand), { priority: 0.6, changeFrequency: 'monthly' });
  }

  for (const product of products) {
    push(() => routes.product(product.slug), {
      priority: 0.7,
      changeFrequency: 'weekly',
      lastModified: product.updatedAt,
    });
  }

  return entries;
}
