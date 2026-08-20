import { describe, expect, it } from 'vitest';
import { parseBoolean, parseList, parseNumber, validateRows } from '@/lib/import/validate';
import { PRODUCT_COLUMNS, STOCK_COLUMNS } from '@/lib/import/columns';

const validProductRow = {
  'Artikul (SKU)': 'TEST-001',
  'Nomi (uz)': 'Sinov plitka',
  'Nomi (ru)': 'Тестовая плитка',
  Kategoriya: 'pol',
  'Eni, sm': 60,
  'Boʻyi, sm': 120,
  Sirt: 'mat',
  'Qutidagi m²': 1.44,
  'Narx, m² (soʻm)': 430000,
  Xonalar: 'zal, hammom',
  Ranglar: 'oq, kulrang',
  'Rang kodi': '#F2F0EC',
  Naqsh: 'marmar',
  'PEI klass': 4,
  Faol: 'ha',
  'Narx koʻrinsin': 'ha',
};

describe('qiymatlarni oʻqish', () => {
  it('mantiqiy qiymatlarni uch tilda tushunadi', () => {
    expect(parseBoolean('ha')).toBe(true);
    expect(parseBoolean('да')).toBe(true);
    expect(parseBoolean('TRUE')).toBe(true);
    expect(parseBoolean('1')).toBe(true);
    expect(parseBoolean('yoq')).toBe(false);
    expect(parseBoolean('нет')).toBe(false);
    expect(parseBoolean('')).toBeUndefined();
    expect(parseBoolean('balki')).toBeUndefined();
  });

  it('sonlarni probel va vergul bilan ham oʻqiydi', () => {
    expect(parseNumber('1 234,5')).toBe(1234.5);
    expect(parseNumber('430000')).toBe(430000);
    expect(parseNumber(1.44)).toBe(1.44);
    expect(parseNumber('')).toBeUndefined();
    expect(parseNumber('abc')).toBeUndefined();
  });

  it('roʻyxatni vergul yoki nuqtali vergul bilan ajratadi', () => {
    expect(parseList('oq, kulrang')).toEqual(['oq', 'kulrang']);
    expect(parseList('OQ; Bej')).toEqual(['oq', 'bej']);
    expect(parseList('')).toEqual([]);
  });
});

describe('mahsulot qatorlarini tekshirish', () => {
  it('toʻgʻri qatorni bazaga tayyor koʻrinishga oʻgiradi', () => {
    const result = validateRows('products', [validProductRow]);

    expect(result.errors).toEqual([]);
    expect(result.rows).toHaveLength(1);

    const row = result.rows[0] as Record<string, unknown>;
    expect(row.sku).toBe('TEST-001');
    expect(row.name).toEqual({ uz: 'Sinov plitka', ru: 'Тестовая плитка' });
    expect(row.room_types).toEqual(['zal', 'hammom']);
    expect(row.color_group).toEqual(['oq', 'kulrang']);
    // Quti narxi m² narxidan hisoblanadi: 430000 × 1.44
    expect(row.price_per_box).toBe(619200);
  });

  it('majburiy maydonlar boʻsh boʻlsa xato beradi va qatorni tashlab ketadi', () => {
    const result = validateRows('products', [
      { ...validProductRow, 'Artikul (SKU)': '', 'Qutidagi m²': '' },
    ]);

    expect(result.rows).toHaveLength(0);
    expect(result.errors.map((error) => error.column)).toContain('Artikul (SKU)');
    expect(result.errors.map((error) => error.column)).toContain('Qutidagi m²');
    expect(result.errors[0]?.row).toBe(2);
  });

  it('takrorlangan artikulni topadi', () => {
    const result = validateRows('products', [validProductRow, validProductRow]);

    expect(result.rows).toHaveLength(1);
    expect(result.errors.some((error) => error.message.includes('takrorlangan'))).toBe(true);
  });

  it('notoʻgʻri kategoriya, sirt va rang kodini rad etadi', () => {
    const result = validateRows('products', [
      { ...validProductRow, Kategoriya: 'shift', Sirt: 'yaltiroq', 'Rang kodi': 'oq' },
    ]);

    expect(result.rows).toHaveLength(0);
    const columns = result.errors.map((error) => error.column);
    expect(columns).toContain('Kategoriya');
    expect(columns).toContain('Sirt');
    expect(columns).toContain('Rang kodi');
  });

  it('chegirma uchun eski narx talab qiladi', () => {
    const result = validateRows('products', [{ ...validProductRow, Chegirmada: 'ha' }]);
    expect(result.errors.some((error) => error.column === 'Eski narx, m²')).toBe(true);
  });

  it('notoʻgʻri xona turini tashlab, qolganini saqlaydi', () => {
    const result = validateRows('products', [{ ...validProductRow, Xonalar: 'zal, balkon' }]);

    expect(result.rows).toHaveLength(0);
    expect(result.errors.some((error) => error.value === 'balkon')).toBe(true);
  });

  it('xato qator boshqa qatorlarni toʻxtatmaydi', () => {
    const result = validateRows('products', [
      { ...validProductRow, 'Artikul (SKU)': 'A-1' },
      { ...validProductRow, 'Artikul (SKU)': '', 'Nomi (uz)': '' },
      { ...validProductRow, 'Artikul (SKU)': 'A-2' },
    ]);

    expect(result.skus).toEqual(['A-1', 'A-2']);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe('qoldiq qatorlarini tekshirish', () => {
  it('toʻgʻri qatorni qabul qiladi', () => {
    const result = validateRows('stock', [
      {
        'Artikul (SKU)': 'TEST-001',
        'Doʻkon kodi': 'Chilonzor',
        'Qoldiq, m²': '240',
        'Kam qolgan chegara': 20,
        Buyurtmaga: 'yoq',
      },
    ]);

    expect(result.errors).toEqual([]);
    expect(result.rows[0]).toEqual({
      sku: 'TEST-001',
      store_slug: 'chilonzor',
      qty_sqm: 240,
      low_threshold: 20,
      is_order_only: false,
    });
  });

  it('boʻsh qoldiqni xato deb hisoblaydi', () => {
    const result = validateRows('stock', [
      { 'Artikul (SKU)': 'A', 'Doʻkon kodi': 'chilonzor', 'Qoldiq, m²': '' },
    ]);

    expect(result.rows).toHaveLength(0);
    expect(result.errors[0]?.column).toBe('Qoldiq, m²');
  });
});

describe('ustunlar taʼrifi', () => {
  it('majburiy ustunlar belgilangan', () => {
    const required = PRODUCT_COLUMNS.filter((column) => column.required).map((c) => c.key);
    expect(required).toEqual([
      'sku',
      'name_uz',
      'category',
      'width_cm',
      'height_cm',
      'surface',
      'sqm_per_box',
    ]);
  });

  it('sarlavhalar takrorlanmaydi', () => {
    for (const columns of [PRODUCT_COLUMNS, STOCK_COLUMNS]) {
      const headers = columns.map((column) => column.header);
      expect(new Set(headers).size).toBe(headers.length);
    }
  });
});
