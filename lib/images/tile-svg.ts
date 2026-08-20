import { createRandom, luminance, shade } from './prng';

export const TILE_PATTERNS = [
  'marmar',
  'beton',
  'yogoch',
  'gisht',
  'geometrik',
  'tosh',
  'gazlama',
  'bir_rangli',
] as const;

export type TilePattern = (typeof TILE_PATTERNS)[number];

export const TILE_VARIANTS = ['tekstura', 'studiya', 'interyer'] as const;
export type TileVariant = (typeof TILE_VARIANTS)[number];

export type TileImageOptions = {
  pattern: TilePattern;
  /** Asosiy rang, #RRGGBB. */
  color: string;
  /** Naqsh/tomirlar rangi, #RRGGBB. */
  accent: string;
  variant: TileVariant;
  /** Deterministik urugʻ — odatda mahsulot slug'i. */
  seed: string;
  width: number;
  height: number;
  /** Plitka nisbati, masalan 60×120 → 0.5. Interyer sahnasidagi tarh uchun. */
  ratio?: number;
};

export function isTilePattern(value: string): value is TilePattern {
  return (TILE_PATTERNS as readonly string[]).includes(value);
}

export function isTileVariant(value: string): value is TileVariant {
  return (TILE_VARIANTS as readonly string[]).includes(value);
}

const round = (value: number): number => Math.round(value * 100) / 100;

/**
 * Plitka sirtini tasvirlovchi deterministik SVG qaytaradi.
 *
 * Bu — zavod fotosuratlari yuklanmaguncha ishlaydigan toʻliq funksional oʻrin
 * egallovchi: har bir mahsulot oʻz rangi va naqshi bilan ajralib turadi,
 * tashqi xostga bogʻliqlik yoʻq va fayl hajmi bir necha kilobayt.
 */
export function renderTileSvg(options: TileImageOptions): string {
  const { pattern, color, accent, variant, seed, width, height } = options;
  const random = createRandom(`${seed}:${pattern}:${variant}`);
  // Yirik rasmlarda donadorlik koʻzga tashlanmaydi, ammo rasterizatsiya
  // vaqtini sezilarli oshiradi — shuning uchun faqat kichiklarida qoʻllanadi.
  const withGrain = Math.max(width, height) <= 900;

  const body =
    variant === 'interyer'
      ? renderInterior({ ...options, random, withGrain })
      : renderSurface({ ...options, random, inset: variant === 'studiya', withGrain });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">`,
    defs(color, accent, pattern, variant, withGrain),
    body,
    '</svg>',
  ].join('');
}

function defs(
  color: string,
  accent: string,
  pattern: TilePattern,
  variant: TileVariant,
  withGrain: boolean,
): string {
  const grain = pattern === 'beton' || pattern === 'tosh' ? 0.9 : 0.45;
  return [
    '<defs>',
    `<linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0" stop-color="${shade(color, 0.1)}"/>`,
    `<stop offset="0.55" stop-color="${color}"/>`,
    `<stop offset="1" stop-color="${shade(color, -0.08)}"/>`,
    '</linearGradient>',
    `<radialGradient id="light" cx="0.3" cy="0.15" r="0.9">`,
    `<stop offset="0" stop-color="#ffffff" stop-opacity="${variant === 'interyer' ? 0.35 : 0.22}"/>`,
    '<stop offset="1" stop-color="#000000" stop-opacity="0.14"/>',
    '</radialGradient>',
    withGrain ? '<filter id="grain" x="0" y="0" width="100%" height="100%">' : '',
    // `numOctaves` har bir qatlam uchun shovqinni qaytadan hisoblaydi —
    // sekin protsessorda bu LCP ga bevosita taʼsir qiladi.
    withGrain
      ? `<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="7" result="n"/>`
      : '',
    withGrain ? `<feColorMatrix in="n" type="saturate" values="0"/>` : '',
    withGrain
      ? `<feComponentTransfer><feFuncA type="linear" slope="${grain}"/></feComponentTransfer>`
      : '',
    withGrain ? '</filter>' : '',
    `<linearGradient id="ac" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0" stop-color="${accent}" stop-opacity="0.85"/>`,
    `<stop offset="1" stop-color="${shade(accent, -0.2)}" stop-opacity="0.6"/>`,
    '</linearGradient>',
    '</defs>',
  ]
    .filter(Boolean)
    .join('');
}

type SurfaceArgs = TileImageOptions & {
  random: () => number;
  inset?: boolean;
  withGrain?: boolean;
};

function renderSurface(args: SurfaceArgs): string {
  const { width, height, color, accent, pattern, random, inset } = args;
  const pad = inset ? Math.round(Math.min(width, height) * 0.08) : 0;
  const w = width - pad * 2;
  const h = height - pad * 2;

  const layers = [
    inset ? `<rect width="${width}" height="${height}" fill="${shade(color, 0.55)}"/>` : '',
    `<g transform="translate(${pad} ${pad})">`,
    `<rect width="${w}" height="${h}" fill="url(#lg)"/>`,
    patternLayer(pattern, w, h, color, accent, random),
    `<rect width="${w}" height="${h}" fill="url(#light)"/>`,
    args.withGrain
      ? `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.07"/>`
      : '',
    inset
      ? `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${shade(color, -0.25)}" stroke-opacity="0.5"/>`
      : '',
    '</g>',
  ];

  return layers.filter(Boolean).join('');
}

function patternLayer(
  pattern: TilePattern,
  w: number,
  h: number,
  color: string,
  accent: string,
  random: () => number,
): string {
  switch (pattern) {
    case 'marmar':
      return marbleVeins(w, h, accent, random);
    case 'tosh':
      return travertineStreaks(w, h, color, random);
    case 'yogoch':
      return woodGrain(w, h, color, accent, random);
    case 'gisht':
      return brickBond(w, h, color);
    case 'geometrik':
      return geometricMotif(w, h, accent, random);
    case 'gazlama':
      return fabricWeave(w, h, color);
    case 'beton':
      return concreteBlotches(w, h, color, random);
    case 'bir_rangli':
      return `<rect width="${w}" height="${h}" fill="${color}" opacity="0.25"/>`;
  }
}

function marbleVeins(w: number, h: number, accent: string, random: () => number): string {
  const veins: string[] = [];
  const count = 5 + Math.floor(random() * 4);

  for (let i = 0; i < count; i += 1) {
    const startY = random() * h;
    const points = [`M ${-w * 0.05} ${round(startY)}`];
    let y = startY;
    const steps = 5;

    for (let s = 1; s <= steps; s += 1) {
      const x = (w * 1.1 * s) / steps - w * 0.05;
      const cx = x - w / (steps * 2);
      y += (random() - 0.5) * h * 0.22;
      points.push(
        `Q ${round(cx)} ${round(y + (random() - 0.5) * h * 0.1)} ${round(x)} ${round(y)}`,
      );
    }

    const width = 0.8 + random() * 3.2;
    veins.push(
      `<path d="${points.join(' ')}" fill="none" stroke="${accent}" stroke-opacity="${round(0.22 + random() * 0.3)}" stroke-width="${round(width)}" stroke-linecap="round"/>`,
    );
    // Har bir asosiy tomir yonida ingichka soya tomir.
    veins.push(
      `<path d="${points.join(' ')}" fill="none" stroke="${accent}" stroke-opacity="0.11" stroke-width="${round(width * 3.5)}" stroke-linecap="round"/>`,
    );
  }

  return `<g>${veins.join('')}</g>`;
}

function travertineStreaks(w: number, h: number, color: string, random: () => number): string {
  const rows: string[] = [];
  const count = 16 + Math.floor(random() * 8);

  for (let i = 0; i < count; i += 1) {
    const y = random() * h;
    const height = 1 + random() * (h * 0.02);
    const dark = random() > 0.5;
    rows.push(
      `<rect x="${round(-w * 0.02)}" y="${round(y)}" width="${round(w * 1.04)}" height="${round(height)}" fill="${shade(color, dark ? -0.18 : 0.16)}" opacity="${round(0.25 + random() * 0.3)}" rx="${round(height / 2)}"/>`,
    );
  }

  return `<g>${rows.join('')}</g>`;
}

function woodGrain(
  w: number,
  h: number,
  color: string,
  accent: string,
  random: () => number,
): string {
  const lines: string[] = [];
  const count = 22 + Math.floor(random() * 10);

  for (let i = 0; i < count; i += 1) {
    const y = (h * i) / count + (random() - 0.5) * (h / count);
    const amp = h * 0.012 * (0.4 + random());
    const path = `M 0 ${round(y)} C ${round(w * 0.3)} ${round(y - amp)}, ${round(w * 0.7)} ${round(y + amp)}, ${round(w)} ${round(y)}`;
    lines.push(
      `<path d="${path}" fill="none" stroke="${shade(color, random() > 0.6 ? -0.22 : -0.1)}" stroke-opacity="${round(0.25 + random() * 0.35)}" stroke-width="${round(0.6 + random() * 2)}"/>`,
    );
  }

  // Yogʻoch tuguni.
  const knotX = w * (0.2 + random() * 0.6);
  const knotY = h * (0.2 + random() * 0.6);
  lines.push(
    `<ellipse cx="${round(knotX)}" cy="${round(knotY)}" rx="${round(w * 0.035)}" ry="${round(h * 0.018)}" fill="${shade(accent, -0.25)}" opacity="0.35"/>`,
  );

  return `<g>${lines.join('')}</g>`;
}

function brickBond(w: number, h: number, color: string): string {
  const rows = 6;
  const cols = 3;
  const rowH = h / rows;
  const colW = w / cols;
  const bricks: string[] = [];

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c += 1) {
      const x = c * colW + offset;
      bricks.push(
        `<rect x="${round(x + 2)}" y="${round(r * rowH + 2)}" width="${round(colW - 4)}" height="${round(rowH - 4)}" rx="2" fill="${shade(color, ((r + c) % 3) * 0.04)}" stroke="${shade(color, -0.2)}" stroke-opacity="0.35"/>`,
      );
    }
  }

  return `<g>${bricks.join('')}</g>`;
}

function geometricMotif(w: number, h: number, accent: string, random: () => number): string {
  const cells = 4;
  const cw = w / cells;
  const ch = h / cells;
  const shapes: string[] = [];

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const x = c * cw;
      const y = r * ch;
      const kind = Math.floor(random() * 3);
      const opacity = round(0.18 + random() * 0.3);

      if (kind === 0) {
        shapes.push(
          `<path d="M ${round(x)} ${round(y + ch)} L ${round(x + cw)} ${round(y + ch)} L ${round(x + cw)} ${round(y)} Z" fill="url(#ac)" opacity="${opacity}"/>`,
        );
      } else if (kind === 1) {
        shapes.push(
          `<circle cx="${round(x + cw / 2)}" cy="${round(y + ch / 2)}" r="${round(Math.min(cw, ch) * 0.3)}" fill="none" stroke="${accent}" stroke-opacity="${opacity}" stroke-width="${round(Math.min(cw, ch) * 0.08)}"/>`,
        );
      } else {
        shapes.push(
          `<rect x="${round(x + cw * 0.2)}" y="${round(y + ch * 0.2)}" width="${round(cw * 0.6)}" height="${round(ch * 0.6)}" fill="${accent}" opacity="${round(opacity * 0.6)}"/>`,
        );
      }
    }
  }

  return `<g>${shapes.join('')}</g>`;
}

function fabricWeave(w: number, h: number, color: string): string {
  const step = Math.max(6, Math.round(Math.min(w, h) / 40));
  const lines: string[] = [];

  for (let x = 0; x <= w; x += step) {
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${shade(color, -0.12)}" stroke-opacity="0.3" stroke-width="1"/>`,
    );
  }
  for (let y = 0; y <= h; y += step) {
    lines.push(
      `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${shade(color, 0.14)}" stroke-opacity="0.28" stroke-width="1"/>`,
    );
  }

  return `<g>${lines.join('')}</g>`;
}

function concreteBlotches(w: number, h: number, color: string, random: () => number): string {
  const blobs: string[] = [];
  const count = 14 + Math.floor(random() * 10);

  for (let i = 0; i < count; i += 1) {
    const cx = random() * w;
    const cy = random() * h;
    const rx = w * (0.04 + random() * 0.16);
    const ry = rx * (0.5 + random() * 0.8);
    blobs.push(
      `<ellipse cx="${round(cx)}" cy="${round(cy)}" rx="${round(rx)}" ry="${round(ry)}" fill="${shade(color, random() > 0.5 ? -0.1 : 0.1)}" opacity="${round(0.12 + random() * 0.18)}"/>`,
    );
  }

  return `<g>${blobs.join('')}</g>`;
}

/**
 * Interyer sahnasi: perspektivadagi pol, devor va yorugʻlik.
 * Plitka teksturasi sahnaning ichida takrorlanadi — mijoz plitkani
 * "yotqizilgan" holatda koʻradi.
 */
function renderInterior(args: SurfaceArgs): string {
  const { width, height, color, accent, pattern, random, ratio = 1 } = args;
  const horizon = height * 0.46;
  const wall = shade(color, 0.32);
  const floorRows = 6;
  const parts: string[] = [];

  // Devor
  parts.push(`<rect width="${width}" height="${round(horizon)}" fill="${wall}"/>`);
  parts.push(
    `<rect width="${width}" height="${round(horizon)}" fill="url(#light)" opacity="0.7"/>`,
  );

  // Devordagi plitka choklari (vertikal seriya).
  const wallCols = 5;
  for (let c = 1; c < wallCols; c += 1) {
    const x = (width * c) / wallCols;
    parts.push(
      `<line x1="${round(x)}" y1="0" x2="${round(x)}" y2="${round(horizon)}" stroke="${shade(color, -0.12)}" stroke-opacity="0.35"/>`,
    );
  }
  parts.push(
    `<line x1="0" y1="${round(horizon * 0.55)}" x2="${width}" y2="${round(horizon * 0.55)}" stroke="${shade(color, -0.12)}" stroke-opacity="0.3"/>`,
  );

  // Pol — perspektivada torayadigan qatorlar.
  parts.push(
    `<rect y="${round(horizon)}" width="${width}" height="${round(height - horizon)}" fill="${shade(color, -0.05)}"/>`,
  );

  let y = horizon;
  for (let r = 0; r < floorRows; r += 1) {
    const rowHeight = (height - horizon) * (0.06 + r * 0.055);
    const nextY = Math.min(height, y + rowHeight);
    const inset = (1 - r / floorRows) * width * 0.14;
    const cols = Math.max(2, Math.round(4 / Math.max(ratio, 0.5)) + r);

    // Avval qatorning oʻz foni, keyin choklar — aks holda chiziqlar berkilib qoladi.
    parts.push(
      `<rect x="0" y="${round(y)}" width="${width}" height="${round(nextY - y)}" fill="${shade(color, r % 2 === 0 ? 0.04 : -0.03)}" opacity="0.55"/>`,
    );

    for (let c = 0; c <= cols; c += 1) {
      const x1 = inset + ((width - inset * 2) * c) / cols;
      const x2 = (width * c) / cols;
      parts.push(
        `<line x1="${round(x1)}" y1="${round(y)}" x2="${round(x2)}" y2="${round(nextY)}" stroke="${shade(color, -0.22)}" stroke-opacity="0.4"/>`,
      );
    }

    parts.push(
      `<line x1="0" y1="${round(nextY)}" x2="${width}" y2="${round(nextY)}" stroke="${shade(color, -0.2)}" stroke-opacity="0.3"/>`,
    );
    y = nextY;
    if (y >= height) break;
  }

  // Devorga tushgan naqsh namunasi — mahsulotning oʻz teksturasi.
  const sampleW = width * 0.34;
  const sampleH = sampleW / Math.max(ratio, 0.4);
  const sampleX = width * 0.08;
  const sampleY = horizon - sampleH - height * 0.06;
  parts.push(
    `<g transform="translate(${round(sampleX)} ${round(Math.max(sampleY, height * 0.04))})">`,
    `<rect width="${round(sampleW)}" height="${round(Math.min(sampleH, horizon * 0.7))}" fill="url(#lg)"/>`,
    patternLayer(pattern, sampleW, Math.min(sampleH, horizon * 0.7), color, accent, random),
    `<rect width="${round(sampleW)}" height="${round(Math.min(sampleH, horizon * 0.7))}" fill="none" stroke="${shade(color, -0.3)}" stroke-opacity="0.4"/>`,
    '</g>',
  );

  // Yorugʻlik dogʻi va vinyetka.
  parts.push(`<rect width="${width}" height="${height}" fill="url(#light)" opacity="0.45"/>`);
  if (args.withGrain) {
    parts.push(
      `<rect width="${width}" height="${height}" filter="url(#grain)" opacity="0.05"/>`,
    );
  }

  // Gorizontal ajratuvchi — devor va pol chegarasi.
  parts.push(
    `<rect y="${round(horizon - 2)}" width="${width}" height="3" fill="${shade(color, luminance(color) > 0.6 ? -0.35 : 0.25)}" opacity="0.5"/>`,
  );

  return parts.join('');
}
