import { Inter, Manrope } from 'next/font/google';

/**
 * Ikkala shrift ham lotin + kirill subsetlarini oʻz ichiga oladi:
 * oʻzbek lotin (oʻ, gʻ, ʻ, ʼ) va rus kirill belgilari toʻgʻri koʻrsatilishi shart.
 */
export const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const manrope = Manrope({
  subsets: ['latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-manrope',
  display: 'swap',
  weight: ['600', '700', '800'],
});
