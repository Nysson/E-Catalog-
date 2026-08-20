import { describe, expect, it } from 'vitest';
import { renderTileSvg, TILE_PATTERNS, TILE_VARIANTS } from '@/lib/images/tile-svg';
import { createRandom, luminance, shade } from '@/lib/images/prng';
import { isGeneratedImage, tileImageUrl } from '@/lib/images/tile-url';

describe('plitka rasm generatori', () => {
  it('bir xil urugʻ har doim bir xil natija beradi', () => {
    const options = {
      pattern: 'marmar',
      color: '#F2F0EC',
      accent: '#A9AEB6',
      variant: 'tekstura',
      seed: 'carrara-white-60x120-mat',
      width: 600,
      height: 600,
    } as const;

    expect(renderTileSvg(options)).toBe(renderTileSvg(options));
  });

  it('turli urugʻlar turli natija beradi', () => {
    const base = {
      pattern: 'beton',
      color: '#C9C7C3',
      accent: '#8E8C88',
      variant: 'tekstura',
      width: 400,
      height: 400,
    } as const;

    expect(renderTileSvg({ ...base, seed: 'a' })).not.toBe(
      renderTileSvg({ ...base, seed: 'b' }),
    );
  });

  it('barcha naqsh va variant kombinatsiyalari yaroqli SVG beradi', () => {
    for (const pattern of TILE_PATTERNS) {
      for (const variant of TILE_VARIANTS) {
        const svg = renderTileSvg({
          pattern,
          variant,
          color: '#B8763E',
          accent: '#8A5528',
          seed: `${pattern}-${variant}`,
          width: 300,
          height: 300,
          ratio: 0.5,
        });

        expect(svg.startsWith('<svg')).toBe(true);
        expect(svg.endsWith('</svg>')).toBe(true);
        expect(svg).not.toContain('NaN');
        expect(svg).not.toContain('undefined');
      }
    }
  });

  it('URL generatori parametrlarni toʻgʻri kodlaydi', () => {
    const url = tileImageUrl({
      pattern: 'yogoch',
      color: '#B98D5E',
      accent: '#7A5836',
      variant: 'interyer',
      seed: 'dub-natural-20x120',
      width: 1600,
      height: 1100,
      ratio: 0.1667,
    });

    expect(url).toContain('p=yogoch');
    expect(url).toContain('c=B98D5E');
    expect(url).toContain('v=interyer');
    expect(url).toContain('w=1600');
    expect(isGeneratedImage(url)).toBe(true);
    expect(isGeneratedImage('https://cdn.example.com/a.jpg')).toBe(false);
  });
});

describe('rang yordamchilari', () => {
  it('shade yoritadi va qoraytiradi', () => {
    expect(shade('#808080', 1)).toBe('#ffffff');
    expect(shade('#808080', -1)).toBe('#000000');
    expect(shade('#808080', 0)).toBe('#808080');
  });

  it('luminance oq va qora uchun chegaraviy qiymat beradi', () => {
    expect(luminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(luminance('#000000')).toBeCloseTo(0, 5);
  });

  it('PRNG deterministik va [0,1) oraligʻida', () => {
    const a = createRandom('seed');
    const b = createRandom('seed');

    for (let i = 0; i < 50; i += 1) {
      const value = a();
      expect(value).toBe(b());
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
