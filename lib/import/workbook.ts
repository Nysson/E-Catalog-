import 'server-only';
import ExcelJS from 'exceljs';
import { columnsFor, type ImportKind } from './columns';
import type { RawRow, RowError } from './validate';

/** Yuklanadigan faylning maksimal hajmi. */
export const MAX_FILE_SIZE = 20 * 1024 * 1024;

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/**
 * Excel faylini oʻqiydi: birinchi varaqning birinchi qatori — sarlavhalar.
 * Sarlavhalar tartibi muhim emas, nomi boʻyicha moslanadi — admin ustunlarni
 * joyini almashtirsa ham import ishlaydi.
 */
export async function parseWorkbook(
  buffer: ArrayBuffer,
  kind: ImportKind,
): Promise<{ rows: RawRow[]; unknownHeaders: string[] }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) return { rows: [], unknownHeaders: [] };

  const known = new Set(columnsFor(kind).map((column) => column.header));
  const headers: string[] = [];
  const unknownHeaders: string[] = [];

  const headerRow = sheet.getRow(1);
  headerRow.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
    const header = String(cellText(cell)).trim();
    headers[columnNumber] = header;
    if (header.length > 0 && !known.has(header)) unknownHeaders.push(header);
  });

  const rows: RawRow[] = [];

  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    // 1-qator sarlavha, 2-qator namunadagi izoh boʻlishi mumkin emas —
    // namunada izohlar alohida varaqda.
    if (rowNumber === 1) return;

    const record: RawRow = {};
    let hasValue = false;

    row.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
      const header = headers[columnNumber];
      if (!header) return;

      const value = cellValue(cell);
      record[header] = value;
      if (value !== null && String(value).trim() !== '') hasValue = true;
    });

    if (hasValue) rows.push(record);
  });

  return { rows, unknownHeaders };
}

function cellText(cell: ExcelJS.Cell): string {
  const value = cell.value;
  if (value === null || value === undefined) return '';
  if (typeof value === 'object' && 'richText' in value) {
    return value.richText.map((part) => part.text).join('');
  }
  return String(value);
}

function cellValue(cell: ExcelJS.Cell): string | number | boolean | null {
  const value = cell.value;

  if (value === null || value === undefined) return null;
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.trim();

  if (typeof value === 'object') {
    if ('richText' in value)
      return value.richText
        .map((part) => part.text)
        .join('')
        .trim();
    if ('text' in value && typeof value.text === 'string') return value.text.trim();
    if ('result' in value) {
      const result = (value as { result?: unknown }).result;
      return typeof result === 'number' || typeof result === 'string' ? result : null;
    }
    if (value instanceof Date) return value.toISOString();
  }

  return String(value).trim();
}

/**
 * Namuna fayl: sarlavhalar, misol qator va har bir ustun izohi.
 * Admin uchun bu yagona "hujjat" — shuning uchun izohlar toʻliq yozilgan.
 */
export async function buildTemplate(kind: ImportKind): Promise<Buffer> {
  const columns = columnsFor(kind);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Stroy Dom';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(kind === 'products' ? 'Mahsulotlar' : 'Qoldiq');

  sheet.columns = columns.map((column) => ({
    header: column.header,
    key: column.key,
    width: Math.max(14, Math.min(34, column.header.length + 6)),
  }));

  const header = sheet.getRow(1);
  header.font = { bold: true, size: 11 };
  header.height = 24;
  header.alignment = { vertical: 'middle', wrapText: true };
  header.eachCell((cell, index) => {
    const column = columns[index - 1];
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: column?.required ? 'FFF6ECE3' : 'FFF4F2EE' },
    };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFD6D2CA' } } };

    if (column) {
      // Izoh Excel'da katakcha ustiga olib borilganda chiqadi.
      cell.note = `${column.hint}${column.required ? '\n\nMajburiy maydon.' : ''}`;
    }
  });

  sheet.addRow(Object.fromEntries(columns.map((column) => [column.key, column.example])));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  const help = workbook.addWorksheet('Izohlar');
  help.columns = [
    { header: 'Ustun', key: 'header', width: 28 },
    { header: 'Majburiy', key: 'required', width: 12 },
    { header: 'Izoh', key: 'hint', width: 80 },
  ];
  help.getRow(1).font = { bold: true };

  for (const column of columns) {
    help.addRow({
      header: column.header,
      required: column.required ? 'ha' : 'yoʻq',
      hint: column.hint,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

/** Xato qatorlarni alohida fayl qilib qaytaradi — tuzatib qayta yuborish uchun. */
export async function buildErrorsWorkbook(errors: RowError[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Xatolar');

  sheet.columns = [
    { header: 'Qator', key: 'row', width: 10 },
    { header: 'Ustun', key: 'column', width: 26 },
    { header: 'Qiymat', key: 'value', width: 26 },
    { header: 'Xato', key: 'message', width: 52 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const error of errors) {
    sheet.addRow(error);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
