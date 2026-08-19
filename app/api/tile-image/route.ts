import { z } from 'zod';
import { renderTileSvg, TILE_PATTERNS, TILE_VARIANTS } from '@/lib/images/tile-svg';

const hex = z
  .string()
  .regex(/^[0-9a-fA-F]{6}$/, 'Rang #RRGGBB koʻrinishida boʻlishi kerak')
  .transform((value) => `#${value}`);

const querySchema = z.object({
  p: z.enum(TILE_PATTERNS).default('bir_rangli'),
  c: hex.catch('#EDEAE4'),
  a: hex.catch('#B8763E'),
  v: z.enum(TILE_VARIANTS).default('tekstura'),
  s: z.string().min(1).max(120).default('stroy-dom'),
  w: z.coerce.number().int().min(64).max(2400).default(1200),
  h: z.coerce.number().int().min(64).max(2400).default(1200),
  r: z.coerce.number().min(0.1).max(5).default(1),
});

/**
 * Plitka teksturasi/interyer rasmini deterministik SVG sifatida qaytaradi.
 * Bir xil parametrlar — bir xil natija, shuning uchun cheksiz keshlanadi.
 */
export function GET(request: Request): Response {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return new Response('Notoʻgʻri parametrlar', { status: 400 });
  }

  const { p, c, a, v, s, w, h, r } = parsed.data;

  const svg = renderTileSvg({
    pattern: p,
    color: c,
    accent: a,
    variant: v,
    seed: s,
    width: w,
    height: h,
    ratio: r,
  });

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
