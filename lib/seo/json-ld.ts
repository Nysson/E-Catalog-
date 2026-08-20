import { siteConfig } from '@/lib/site-config';
import { pickLocalized } from '@/lib/catalog/schema';
import type { ProductDetail } from '@/lib/catalog/product';
import type { Locale } from '@/i18n/routing';

type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/$/, '');
  return path.startsWith('http') ? path : `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Product schema.
 * ⚠️ `price_visible = false` boʻlsa `offers` umuman qoʻshilmaydi — aks holda
 * narx sahifada koʻrinmasa ham qidiruv natijasida chiqib qolardi.
 */
export function productJsonLd(detail: ProductDetail, locale: Locale, path: string): JsonLd {
  const { product, brand, collection, images, stock } = detail;
  const name = pickLocalized(product.name, locale);
  const description = pickLocalized(product.description, locale);

  const available = stock.some((row) => row.status === 'bor' || row.status === 'kam');

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    sku: product.sku,
    url: absoluteUrl(path),
    image: images.slice(0, 4).map((image) => absoluteUrl(image.url)),
    category: collection ? pickLocalized(collection.name, locale) : undefined,
    color: product.color_hex ?? undefined,
    material: 'Ceramic',
    width: {
      '@type': 'QuantitativeValue',
      value: product.width_cm,
      unitCode: 'CMT',
    },
    height: {
      '@type': 'QuantitativeValue',
      value: product.height_cm,
      unitCode: 'CMT',
    },
  };

  if (brand) {
    schema.brand = { '@type': 'Brand', name: brand.name };
    schema.countryOfOrigin = brand.country;
  }

  if (product.price_visible && product.price_per_sqm !== null) {
    schema.offers = {
      '@type': 'Offer',
      price: product.price_per_sqm,
      priceCurrency: 'UZS',
      availability: available ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
      itemCondition: 'https://schema.org/NewCondition',
      url: absoluteUrl(path),
      seller: { '@type': 'Organization', name: siteConfig.name },
    };
  }

  return schema;
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organizationJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    logo: absoluteUrl('/icon.svg'),
    email: siteConfig.email,
    telephone: siteConfig.phones,
    sameAs: [siteConfig.telegram, siteConfig.instagram],
    foundingDate: String(siteConfig.foundedYear),
  };
}

/** Sahifaga JSON-LD skriptini qoʻyish uchun tayyor prop. */
export function jsonLdScript(schema: JsonLd | JsonLd[]) {
  return {
    type: 'application/ld+json',
    // JSON.stringify HTML belgilarini qochirmaydi — `<` ni qoʻlda yopamiz.
    dangerouslySetInnerHTML: {
      __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
    },
  } as const;
}
