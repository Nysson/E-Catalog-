import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const supabaseHost = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Metadata barcha soʻrovlarda <head> ichida, oqimdan tashqari yuboriladi.
   *
   * Standart holatda Next metadata'ni oqim bilan joʻnatadi va u brauzerda
   * gidratatsiyadan keyin <head> ga koʻchadi. JavaScript ishlatmaydigan
   * kraulerlar va ijtimoiy tarmoq skraperlari uchun bu tavsif va OG rasmni
   * yoʻqotish demak. Bu yerdagi qoʻshimcha kechikish juda kichik (metadata
   * sahifaning oʻz soʻrovlaridan qoʻshimcha soʻrov talab qilmaydi), foydasi
   * esa aniq: har bir bot toʻliq meta maʼlumotni oladi.
   */
  htmlLimitedBots: /.*/,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      ...(supabaseHost ? ([{ protocol: 'https', hostname: supabaseHost }] as const) : []),
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
    serverActions: {
      // Excel importda 500 tagacha qator server action orqali qaytariladi.
      bodySizeLimit: '4mb',
    },
  },
};

export default withNextIntl(nextConfig);
