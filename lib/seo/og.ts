import type { TilePattern } from '@/lib/images/tile-svg';
import { isTilePattern } from '@/lib/images/tile-svg';

type OgParams = {
  title: string;
  subtitle?: string;
  price?: string;
  pattern?: string | null;
  color?: string | null;
  accent?: string | null;
};

/** Dinamik Open Graph rasmiga havola. */
export function ogImageUrl(params: OgParams): string {
  const search = new URLSearchParams({ title: params.title.slice(0, 120) });

  if (params.subtitle) search.set('subtitle', params.subtitle.slice(0, 120));
  if (params.price) search.set('price', params.price.slice(0, 60));

  const pattern: TilePattern =
    params.pattern && isTilePattern(params.pattern) ? params.pattern : 'marmar';
  search.set('p', pattern);

  if (params.color) search.set('c', params.color.replace('#', ''));
  if (params.accent) search.set('a', params.accent.replace('#', ''));

  return `/api/og?${search.toString()}`;
}
