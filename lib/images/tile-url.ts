import type { TilePattern, TileVariant } from './tile-svg';

export type TileImageParams = {
  pattern: TilePattern;
  color: string;
  accent: string;
  variant: TileVariant;
  seed: string;
  width?: number;
  height?: number;
  ratio?: number;
};

/**
 * Generatsiya qilinadigan plitka rasmiga havola.
 * Bu havolalar `product_images.url` da saqlanadi; zavod fotosurati yuklangach
 * shunchaki boshqa URL bilan almashtiriladi — ilova kodiga tegilmaydi.
 */
export function tileImageUrl(params: TileImageParams): string {
  const search = new URLSearchParams({
    p: params.pattern,
    c: params.color.replace('#', ''),
    a: params.accent.replace('#', ''),
    v: params.variant,
    s: params.seed,
  });

  if (params.width) search.set('w', String(params.width));
  if (params.height) search.set('h', String(params.height));
  if (params.ratio) search.set('r', params.ratio.toFixed(3));

  return `/api/tile-image?${search.toString()}`;
}

/** Generatsiya qilingan rasmmi yoki tashqi (Storage) rasmmi. */
export function isGeneratedImage(url: string): boolean {
  return url.startsWith('/api/tile-image');
}
