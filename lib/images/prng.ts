/** Deterministik PRNG (mulberry32) — bir xil urugʻ har doim bir xil rasm beradi. */
export function createRandom(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }

  let state = h || 1;
  return function random(): number {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hex rangni yorugʻlik boʻyicha siljitadi: amount > 0 — yoritadi, < 0 — qoraytiradi. */
export function shade(hex: string, amount: number): string {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;

  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return hex;

  const channels = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((channel) => {
    const target = amount >= 0 ? 255 : 0;
    const value = Math.round(channel + (target - channel) * Math.abs(amount));
    return Math.min(255, Math.max(0, value));
  });

  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Rang yorqinligi (0–1) — matn kontrastini tanlash uchun. */
export function luminance(hex: string): number {
  const normalized = hex.replace('#', '');
  const num = Number.parseInt(normalized.length === 3 ? normalized.repeat(2) : normalized, 16);
  if (!Number.isFinite(num)) return 0.5;
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
