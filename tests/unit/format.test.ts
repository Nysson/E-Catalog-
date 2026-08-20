import { describe, expect, it } from 'vitest';
import {
  formatArea,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPrice,
} from '@/lib/utils/format';

describe('narx formatlash', () => {
  it('razryadlarni uzilmaydigan probel bilan ajratadi (uz, ru)', () => {
    expect(formatPrice(245000, 'uz')).toBe('245 000');
    expect(formatPrice(1234567, 'ru')).toBe('1 234 567');
  });

  it('ingliz tilida vergul ishlatadi', () => {
    expect(formatPrice(1234567, 'en')).toBe('1,234,567');
  });

  it('kasr qismini yaxlitlaydi', () => {
    expect(formatPrice(114499.6, 'uz')).toBe('114 500');
  });

  it('kichik sonlarni ajratmaydi', () => {
    expect(formatPrice(999, 'uz')).toBe('999');
    expect(formatPrice(1000, 'uz')).toBe('1 000');
  });

  it('manfiy qiymatni saqlaydi', () => {
    expect(formatPrice(-1500, 'uz')).toBe('-1 500');
  });

  it('server va mijoz uchun bir xil natija beradi (ICU ga bogʻliq emas)', () => {
    // Aynan shu farq gidratatsiya xatosiga olib kelgan edi.
    expect(formatPrice(114500, 'uz')).not.toContain(',');
  });
});

describe('maydon formatlash', () => {
  it('kasr ajratgichi tilga mos', () => {
    expect(formatArea(12.456, 'uz')).toBe('12,46');
    expect(formatArea(12.456, 'en')).toBe('12.46');
  });

  it('ortiqcha nollarni olib tashlaydi', () => {
    expect(formatArea(12.5, 'uz')).toBe('12,5');
    expect(formatArea(12, 'uz')).toBe('12');
    expect(formatArea(1440.0, 'ru')).toBe('1 440');
  });

  it('formatNumber butun songa yaxlitlaydi', () => {
    expect(formatNumber(1234.7, 'uz')).toBe('1 235');
  });
});

describe('sana formatlash', () => {
  it('Toshkent vaqtiga oʻgiradi (UTC+5)', () => {
    expect(formatDateTime('2026-08-20T09:30:00Z', 'uz')).toBe('20 avg 2026, 14:30');
    expect(formatDateTime('2026-08-20T09:30:00Z', 'ru')).toBe('20 авг 2026, 14:30');
    expect(formatDateTime('2026-08-20T09:30:00Z', 'en')).toBe('20 Aug 2026, 14:30');
  });

  it('kun chegarasidan oʻtishni toʻgʻri hisoblaydi', () => {
    expect(formatDateTime('2026-08-20T20:00:00Z', 'uz')).toBe('21 avg 2026, 01:00');
  });

  it('faqat sanani qaytaradi', () => {
    expect(formatDate('2026-01-05T09:30:00Z', 'uz')).toBe('5 yan 2026');
  });

  it('notoʻgʻri sanada boʻsh satr', () => {
    expect(formatDateTime('salom', 'uz')).toBe('');
  });
});
