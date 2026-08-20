import { describe, expect, it } from 'vitest';
import { buildErrorsWorkbook, buildTemplate, parseWorkbook } from '@/lib/import/workbook';
import { validateRows } from '@/lib/import/validate';
import { PRODUCT_COLUMNS } from '@/lib/import/columns';

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

describe('Excel namunasi va oʻqish', () => {
  it('namuna faylni oʻqib, misol qatori tekshiruvdan oʻtadi', async () => {
    const template = await buildTemplate('products');
    const { rows, unknownHeaders } = await parseWorkbook(toArrayBuffer(template), 'products');

    expect(unknownHeaders).toEqual([]);
    expect(rows).toHaveLength(1);

    const validated = validateRows('products', rows);
    expect(validated.errors).toEqual([]);
    expect(validated.rows[0]).toMatchObject({
      sku: 'CRW-60120-MAT',
      category: 'pol',
      surface: 'mat',
      width_cm: 60,
      height_cm: 120,
      sqm_per_box: 1.44,
    });
  });

  it('qoldiq namunasi ham toʻgʻri oʻqiladi', async () => {
    const template = await buildTemplate('stock');
    const { rows } = await parseWorkbook(toArrayBuffer(template), 'stock');
    const validated = validateRows('stock', rows);

    expect(validated.errors).toEqual([]);
    expect(validated.rows[0]).toMatchObject({ store_slug: 'chilonzor', qty_sqm: 240 });
  });

  it('namunada barcha ustunlar bor', async () => {
    const template = await buildTemplate('products');
    const { rows } = await parseWorkbook(toArrayBuffer(template), 'products');
    const headers = Object.keys(rows[0] ?? {});

    // Boʻsh misol qiymatli ustunlar oʻqilmaydi — sarlavhalar soni bilan solishtiramiz.
    for (const column of PRODUCT_COLUMNS.filter((item) => item.example !== '')) {
      expect(headers).toContain(column.header);
    }
  });

  it('notanish ustunlarni xabar qiladi', async () => {
    const ExcelJS = (await import('exceljs')).default;
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('S');
    sheet.addRow(['Artikul (SKU)', 'Notanish ustun']);
    sheet.addRow(['A-1', 'x']);

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const { unknownHeaders } = await parseWorkbook(toArrayBuffer(buffer), 'products');

    expect(unknownHeaders).toEqual(['Notanish ustun']);
  });

  it('xatolar fayli yaratiladi', async () => {
    const buffer = await buildErrorsWorkbook([
      { row: 24, column: 'Qutidagi m²', message: 'Boʻsh', value: '' },
    ]);

    expect(buffer.byteLength).toBeGreaterThan(0);

    const ExcelJS = (await import('exceljs')).default;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(toArrayBuffer(buffer));

    const sheet = workbook.worksheets[0];
    expect(sheet?.getRow(2).getCell(1).value).toBe(24);
    expect(sheet?.getRow(2).getCell(2).value).toBe('Qutidagi m²');
  });
});
