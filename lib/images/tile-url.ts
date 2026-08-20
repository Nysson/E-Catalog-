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

/**
 * Generatsiya qilinadigan rasm oʻlchamini koʻrsatiladigan hajmga moslaydi.
 *
 * Bazadagi havolalar toʻliq oʻlchamda (masalan 1200×2400) saqlanadi — ular
 * mahsulot sahifasidagi katta galereya uchun. Katalog kartochkasida esa rasm
 * ~180 px joy egallaydi va shuncha katta SVG ni rasterizatsiya qilish sekin
 * protsessorda LCP ni sezilarli choʻzadi. Bu funksiya nisbatni saqlagan holda
 * kerakli kenglikni qoʻyadi; tashqi (Storage) havolalar oʻzgarishsiz qoladi.
 */
export function withGeneratedSize(url: string, maxWidth: number): string {
  if (!isGeneratedImage(url)) return url;

  const [path, query = ''] = url.split('?');
  const search = new URLSearchParams(query);
  const width = Number(search.get('w') ?? 0);
  const height = Number(search.get('h') ?? 0);

  if (!Number.isFinite(width) || width <= maxWidth) return url;

  const ratio = height > 0 ? height / width : 1;
  search.set('w', String(maxWidth));
  search.set('h', String(Math.max(64, Math.round(maxWidth * ratio))));

  return `${path}?${search.toString()}`;
}
