import { Inter, Manrope } from 'next/font/google';

/**
 * Shriftlar oʻzgaruvchan (variable) koʻrinishda yuklanadi.
 *
 * Alohida ogʻirliklar (400/500/600) har biri uchun alohida fayl demak:
 * ikki shrift × uch ogʻirlik × ikki subset = oltita soʻrov va ~200 KB.
 * Oʻzgaruvchan variantda subset boshiga bitta fayl yetadi va u barcha
 * ogʻirliklarni qamrab oladi — mobil internetda sezilarli farq.
 *
 * Subsetlar: `latin` (oʻzbek lotin belgilari — ʻ, ʼ — shu subsetda) va
 * `cyrillic` (rus tili). `latin-ext` va `cyrillic-ext` bu loyihada ishlatilmaydi.
 */
export const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
});

export const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  display: 'swap',
  // Sarlavha shrifti — asosiy matndan keyin yuklansa ham boʻladi.
  preload: false,
  fallback: ['system-ui', 'sans-serif'],
});
