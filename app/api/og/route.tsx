import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { z } from 'zod';
import { renderTileSvg, TILE_PATTERNS } from '@/lib/images/tile-svg';
import { siteConfig } from '@/lib/site-config';

export const runtime = 'nodejs';

const hex = z
  .string()
  .regex(/^[0-9a-fA-F]{6}$/)
  .transform((value) => `#${value}`);

const querySchema = z.object({
  title: z.string().min(1).max(120).default(siteConfig.name),
  subtitle: z.string().max(120).default(''),
  price: z.string().max(60).default(''),
  p: z.enum(TILE_PATTERNS).default('marmar'),
  c: hex.catch('#EDEAE4'),
  a: hex.catch('#B8763E'),
});

/**
 * Ijtimoiy tarmoqlar uchun rasm (1200×630).
 *
 * Shrift repo ichida: `assets/fonts/inter-*-subset.ttf` (lotin + oʻzbek
 * maxsus belgilari + kirill). Google Fonts dan runtime'da yuklash serversiz
 * muhitda ishonchsiz — shu sabab fayl loyihada saqlanadi.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return new Response('Notoʻgʻri parametrlar', { status: 400 });
  }

  const { title, subtitle, price, p, c, a } = parsed.data;

  const [regular, bold] = await Promise.all([
    readFile(path.join(process.cwd(), 'assets/fonts/inter-400-subset.ttf')),
    readFile(path.join(process.cwd(), 'assets/fonts/inter-700-subset.ttf')),
  ]);

  const tile = renderTileSvg({
    pattern: p,
    color: c,
    accent: a,
    variant: 'tekstura',
    seed: title,
    width: 520,
    height: 630,
  });

  const tileDataUrl = `data:image/svg+xml;base64,${Buffer.from(tile).toString('base64')}`;

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        backgroundColor: '#FAFAF8',
        fontFamily: 'Inter',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          width: '680px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', width: '40px', height: '40px' }}>
            <div
              style={{
                width: '19px',
                height: '19px',
                backgroundColor: '#B8763E',
                margin: '0 2px 2px 0',
              }}
            />
            <div
              style={{
                width: '19px',
                height: '19px',
                backgroundColor: '#E4C4A6',
                margin: '0 0 2px 0',
              }}
            />
            <div
              style={{
                width: '19px',
                height: '19px',
                backgroundColor: '#E4C4A6',
                margin: '0 2px 0 0',
              }}
            />
            <div style={{ width: '19px', height: '19px', backgroundColor: '#B8763E' }} />
          </div>
          <div style={{ display: 'flex', fontSize: '28px', fontWeight: 700, color: '#1A1A1A' }}>
            Stroy<span style={{ color: '#B8763E' }}>Dom</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 46 ? '46px' : '58px',
              fontWeight: 700,
              lineHeight: 1.1,
              color: '#1A1A1A',
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>

          {subtitle ? (
            <div
              style={{ display: 'flex', marginTop: '18px', fontSize: '26px', color: '#6B6B6B' }}
            >
              {subtitle}
            </div>
          ) : null}

          {price ? (
            <div
              style={{
                display: 'flex',
                marginTop: '26px',
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#F6ECE3',
                color: '#8A5528',
                fontSize: '30px',
                fontWeight: 700,
                alignSelf: 'flex-start',
              }}
            >
              {price}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', fontSize: '22px', color: '#6B6B6B' }}>
          {siteConfig.domain}
        </div>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tileDataUrl} alt="" width={520} height={630} style={{ objectFit: 'cover' }} />
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: bold, weight: 700, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' },
    },
  );
}
