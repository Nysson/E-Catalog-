import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WASTE,
  calculateTiles,
  lShapeArea,
  multiRectArea,
  perimeter,
  rectangleArea,
  wallArea,
} from '@/lib/calc/tile-calculator';

describe('maydon hisoblash', () => {
  it('toʻgʻri toʻrtburchak', () => {
    expect(rectangleArea(5, 4)).toBe(20);
    expect(rectangleArea(3.5, 2.4)).toBe(8.4);
  });

  it('manfiy va notoʻgʻri qiymatlarni 0 deb qabul qiladi', () => {
    expect(rectangleArea(-5, 4)).toBe(0);
    expect(rectangleArea(Number.NaN, 4)).toBe(0);
  });

  it('L-shakl: kesilgan burchak chegiriladi', () => {
    expect(lShapeArea(6, 5, 2, 2)).toBe(26);
  });

  it('L-shaklda kesim butun xonadan katta boʻlsa, 0 dan pastga tushmaydi', () => {
    expect(lShapeArea(3, 3, 10, 10)).toBe(0);
  });

  it('bir nechta toʻrtburchakdan iborat tarh', () => {
    expect(
      multiRectArea([
        { length: 4, width: 3 },
        { length: 2, width: 1.5 },
      ]),
    ).toBe(15);
  });

  it('perimetr', () => {
    expect(perimeter(5, 4)).toBe(18);
  });

  it('devor maydoni: eshik va deraza chegiriladi', () => {
    // 18 m perimetr × 2.7 m = 48.6; eshik 0.9×2.1 = 1.89; 2 ta deraza 1.4×1.5 = 4.2
    expect(
      wallArea(18, 2.7, [
        { width: 0.9, height: 2.1 },
        { width: 1.4, height: 1.5, count: 2 },
      ]),
    ).toBe(42.51);
  });

  it('ochiqlik soni 0 boʻlsa, hech narsa chegirilmaydi', () => {
    // Kalkulyatorda eshik/deraza soni 0 boʻlganda ham bittadan chegirilib
    // ketgan edi — devor maydoni haqiqiydan kam chiqardi.
    expect(
      wallArea(14, 2.7, [
        { width: 0.9, height: 2.1, count: 0 },
        { width: 1.4, height: 1.5, count: 0 },
      ]),
    ).toBe(37.8);
  });

  it('count koʻrsatilmasa bitta deb hisoblanadi', () => {
    expect(wallArea(10, 3, [{ width: 1, height: 2 }])).toBe(28);
  });

  it('ochiqliklar devordan katta boʻlsa, natija 0', () => {
    expect(wallArea(4, 2, [{ width: 10, height: 10 }])).toBe(0);
  });
});

describe('plitka miqdorini hisoblash', () => {
  it('zaxira bilan kerakli maydon va quti sonini beradi', () => {
    const result = calculateTiles({ areaSqm: 20, sqmPerBox: 1.44, wastePercent: 10 });

    expect(result.areaWithWaste).toBe(22);
    expect(result.wasteSqm).toBe(2);
    // 22 / 1.44 = 15.28 → 16 quti
    expect(result.boxes).toBe(16);
    expect(result.coveredSqm).toBe(23.04);
    expect(result.leftoverSqm).toBe(3.04);
  });

  it('quti sonini har doim yuqoriga yaxlitlaydi', () => {
    // 1.45 m² 1.44 m² lik bitta qutiga sigʻmaydi — 2 ta kerak.
    expect(calculateTiles({ areaSqm: 1.45, sqmPerBox: 1.44, wastePercent: 0 }).boxes).toBe(2);
  });

  it('aniq boʻlinganda ortiqcha quti qoʻshmaydi', () => {
    const result = calculateTiles({ areaSqm: 14.4, sqmPerBox: 1.44, wastePercent: 0 });
    expect(result.boxes).toBe(10);
    expect(result.leftoverSqm).toBe(0);
  });

  it('zaxira 5% va 15% variantlari', () => {
    expect(
      calculateTiles({ areaSqm: 40, sqmPerBox: 1.44, wastePercent: 5 }).areaWithWaste,
    ).toBe(42);
    expect(
      calculateTiles({ areaSqm: 40, sqmPerBox: 1.44, wastePercent: 15 }).areaWithWaste,
    ).toBe(46);
  });

  it('standart zaxira 10%', () => {
    expect(DEFAULT_WASTE).toBe(10);
  });

  it('ogʻirlikni quti soniga koʻpaytiradi', () => {
    const result = calculateTiles({
      areaSqm: 20,
      sqmPerBox: 1.44,
      wastePercent: 10,
      weightPerBoxKg: 32,
    });
    expect(result.totalWeightKg).toBe(512);
  });

  it('narxni quti narxidan hisoblaydi (doʻkon qutilab sotadi)', () => {
    const result = calculateTiles({
      areaSqm: 20,
      sqmPerBox: 1.44,
      wastePercent: 10,
      pricePerSqm: 430000,
      pricePerBox: 619200,
    });
    expect(result.boxes).toBe(16);
    expect(result.totalPrice).toBe(16 * 619200);
  });

  it('quti narxi boʻlmasa, qoplanadigan maydondan hisoblaydi', () => {
    const result = calculateTiles({
      areaSqm: 20,
      sqmPerBox: 1.44,
      wastePercent: 10,
      pricePerSqm: 100000,
    });
    expect(result.totalPrice).toBe(Math.round(23.04 * 100000));
  });

  it('narx yopiq boʻlsa, summa null qaytadi', () => {
    const result = calculateTiles({ areaSqm: 20, sqmPerBox: 1.44, wastePercent: 10 });
    expect(result.totalPrice).toBeNull();
    expect(result.totalWeightKg).toBeNull();
  });

  it('qutidagi m² nomaʼlum boʻlsa, quti soni 0, ammo taxminiy narx bor', () => {
    const result = calculateTiles({
      areaSqm: 20,
      sqmPerBox: null,
      wastePercent: 10,
      pricePerSqm: 200000,
    });
    expect(result.boxes).toBe(0);
    expect(result.totalPrice).toBe(Math.round(22 * 200000));
  });

  it('maydon 0 boʻlsa hammasi 0', () => {
    const result = calculateTiles({ areaSqm: 0, sqmPerBox: 1.44, wastePercent: 10 });
    expect(result.boxes).toBe(0);
    expect(result.areaWithWaste).toBe(0);
    expect(result.leftoverSqm).toBe(0);
  });

  it('kasrli maydonlarda suzuvchi nuqta xatosi yigʻilmaydi', () => {
    const result = calculateTiles({ areaSqm: 12.96, sqmPerBox: 1.44, wastePercent: 0 });
    expect(result.boxes).toBe(9);
    expect(result.coveredSqm).toBe(12.96);
  });
});

describe('kalkulyator URL parametrlari', () => {
  it('standart qiymatlar URL ga tushmaydi', async () => {
    const { DEFAULT_CALC_PARAMS, buildCalcQuery } = await import('@/lib/calc/params');
    expect(buildCalcQuery(DEFAULT_CALC_PARAMS)).toBe('');
  });

  it('oʻzgargan qiymatlarni yozadi va qaytadan oʻqiydi', async () => {
    const { DEFAULT_CALC_PARAMS, buildCalcQuery, parseCalcParams } =
      await import('@/lib/calc/params');

    const query = buildCalcQuery({
      ...DEFAULT_CALC_PARAMS,
      u: 6,
      k: 5,
      devor: true,
      eshik: 1,
      deraza: 2,
      zaxira: 15,
      plitka: 'carrara-white-60x120-mat',
    });

    const restored = parseCalcParams(Object.fromEntries(new URLSearchParams(query.slice(1))));

    expect(restored.u).toBe(6);
    expect(restored.k).toBe(5);
    expect(restored.devor).toBe(true);
    expect(restored.eshik).toBe(1);
    expect(restored.deraza).toBe(2);
    expect(restored.zaxira).toBe(15);
    expect(restored.plitka).toBe('carrara-white-60x120-mat');
  });

  it('notoʻgʻri qiymatlarda standartga qaytadi', async () => {
    const { parseCalcParams } = await import('@/lib/calc/params');
    const params = parseCalcParams({
      u: 'salom',
      zaxira: '99',
      shakl: 'aylana',
      plitka: 'X X',
    });

    expect(params.u).toBe(0);
    expect(params.zaxira).toBe(10);
    expect(params.shakl).toBe('tugri');
    expect(params.plitka).toBeUndefined();
  });

  it('qismlarni oʻqiydi va qaytadan yozadi', async () => {
    const { parseParts, serializeParts } = await import('@/lib/calc/params');
    const parts = parseParts('4x3;2x1.5;xx');

    expect(parts).toEqual([
      { length: 4, width: 3 },
      { length: 2, width: 1.5 },
    ]);
    expect(serializeParts(parts)).toBe('4x3;2x1.5');
  });
});
