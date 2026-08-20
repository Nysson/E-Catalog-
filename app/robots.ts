import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/site-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          // Qidiruv natijalari va Mini App indekslanmaydi: ular cheksiz koʻp
          // kombinatsiya beradi va "yupqa kontent" sifatida qaraladi.
          '/*/qidiruv',
          '/*/tg',
        ],
      },
    ],
    sitemap: `${siteConfig.url.replace(/\/$/, '')}/sitemap.xml`,
    host: siteConfig.url.replace(/\/$/, ''),
  };
}
