/**
 * Excel ustunlari — namuna fayl, tekshiruv va bazaga yozish uchun yagona manba.
 * Sarlavhalar oʻzbekcha: admin faylni Excel'da ochganda tushunarli boʻlishi kerak.
 */
export type ColumnKind = 'text' | 'number' | 'boolean' | 'list' | 'json';

export type ColumnSpec = {
  /** Bazadagi maydon nomi. */
  key: string;
  /** Excel'dagi sarlavha. */
  header: string;
  kind: ColumnKind;
  required?: boolean;
  /** Sarlavha ostidagi izoh (namunada koʻrsatiladi). */
  hint: string;
  example: string | number | boolean;
};

export const PRODUCT_COLUMNS: readonly ColumnSpec[] = [
  {
    key: 'sku',
    header: 'Artikul (SKU)',
    kind: 'text',
    required: true,
    hint: 'Doʻkon ichki kodi. Takrorlanmasligi shart.',
    example: 'CRW-60120-MAT',
  },
  {
    key: 'name_uz',
    header: 'Nomi (uz)',
    kind: 'text',
    required: true,
    hint: 'Oʻzbekcha nom.',
    example: 'Carrara Oq 60×120 pol',
  },
  {
    key: 'name_ru',
    header: 'Nomi (ru)',
    kind: 'text',
    hint: 'Ruscha nom. Boʻsh boʻlsa oʻzbekchasi ishlatiladi.',
    example: 'Каррара Белый 60×120 напольная',
  },
  {
    key: 'name_en',
    header: 'Nomi (en)',
    kind: 'text',
    hint: 'Inglizcha nom (ixtiyoriy).',
    example: 'Carrara White 60×120 floor',
  },
  {
    key: 'category',
    header: 'Kategoriya',
    kind: 'text',
    required: true,
    hint: 'pol | devor | pol_devor | dekor | bordyur | stupeni | kerakli_mahsulot',
    example: 'pol',
  },
  {
    key: 'width_cm',
    header: 'Eni, sm',
    kind: 'number',
    required: true,
    hint: 'Masalan: 60',
    example: 60,
  },
  {
    key: 'height_cm',
    header: 'Boʻyi, sm',
    kind: 'number',
    required: true,
    hint: 'Masalan: 120',
    example: 120,
  },
  {
    key: 'surface',
    header: 'Sirt',
    kind: 'text',
    required: true,
    hint: 'mat | glyans | satin | strukturali | lappato | antislip',
    example: 'mat',
  },
  {
    key: 'sqm_per_box',
    header: 'Qutidagi m²',
    kind: 'number',
    required: true,
    hint: 'Kalkulyator uchun kritik. Masalan: 1.44',
    example: 1.44,
  },
  {
    key: 'collection_slug',
    header: 'Kolleksiya kodi',
    kind: 'text',
    hint: 'Kolleksiya kodi, masalan: carrara-white',
    example: 'carrara-white',
  },
  {
    key: 'brand_slug',
    header: 'Brend kodi',
    kind: 'text',
    hint: 'Brend kodi, masalan: porcelanosa',
    example: 'porcelanosa',
  },
  {
    key: 'room_types',
    header: 'Xonalar',
    kind: 'list',
    hint: 'Vergul bilan: hammom, oshxona, zal, yotoqxona, tashqi, fasad',
    example: 'zal, hammom',
  },
  {
    key: 'color_group',
    header: 'Ranglar',
    kind: 'list',
    hint: 'Vergul bilan: oq, sut, bej, kulrang, qora, jigarrang, terrakota, kok, yashil',
    example: 'oq, kulrang',
  },
  {
    key: 'color_hex',
    header: 'Rang kodi',
    kind: 'text',
    hint: '#RRGGBB koʻrinishida, filtr doirasi uchun.',
    example: '#F2F0EC',
  },
  {
    key: 'pattern',
    header: 'Naqsh',
    kind: 'text',
    hint: 'marmar | beton | yogoch | gisht | geometrik | tosh | gazlama | bir_rangli',
    example: 'marmar',
  },
  {
    key: 'thickness_mm',
    header: 'Qalinligi, mm',
    kind: 'number',
    hint: 'Masalan: 9',
    example: 9,
  },
  { key: 'pei_class', header: 'PEI klass', kind: 'number', hint: '1 dan 5 gacha.', example: 4 },
  {
    key: 'frost_resistant',
    header: 'Sovuqqa chidamli',
    kind: 'boolean',
    hint: 'ha / yoʻq',
    example: 'yoq',
  },
  {
    key: 'rectified',
    header: 'Rektifikatsiya',
    kind: 'boolean',
    hint: 'ha / yoʻq',
    example: 'ha',
  },
  {
    key: 'antislip_class',
    header: 'Antislip klass',
    kind: 'text',
    hint: 'R9–R13, boʻsh qoldirilishi mumkin.',
    example: '',
  },
  {
    key: 'pcs_per_box',
    header: 'Qutidagi dona',
    kind: 'number',
    hint: 'Masalan: 2',
    example: 2,
  },
  {
    key: 'weight_per_box_kg',
    header: 'Quti ogʻirligi, kg',
    kind: 'number',
    hint: 'Yetkazib berishni hisoblash uchun.',
    example: 32,
  },
  {
    key: 'price_per_sqm',
    header: 'Narx, m² (soʻm)',
    kind: 'number',
    hint: 'Faqat raqam, probelsiz.',
    example: 430000,
  },
  {
    key: 'price_per_box',
    header: 'Narx, quti (soʻm)',
    kind: 'number',
    hint: 'Boʻsh boʻlsa m² narxidan hisoblanadi.',
    example: 619200,
  },
  {
    key: 'old_price_per_sqm',
    header: 'Eski narx, m²',
    kind: 'number',
    hint: 'Chegirma koʻrsatish uchun.',
    example: '',
  },
  {
    key: 'price_visible',
    header: 'Narx koʻrinsin',
    kind: 'boolean',
    hint: 'ha / yoʻq. "yoʻq" boʻlsa saytda "Narxni soʻrang" chiqadi.',
    example: 'ha',
  },
  {
    key: 'is_active',
    header: 'Faol',
    kind: 'boolean',
    hint: 'ha / yoʻq. "yoʻq" boʻlsa saytda koʻrinmaydi.',
    example: 'ha',
  },
  { key: 'is_new', header: 'Yangi', kind: 'boolean', hint: 'ha / yoʻq', example: 'yoq' },
  {
    key: 'is_sale',
    header: 'Chegirmada',
    kind: 'boolean',
    hint: 'ha / yoʻq. Eski narx toʻldirilgan boʻlishi shart.',
    example: 'yoq',
  },
  {
    key: 'description_uz',
    header: 'Tavsif (uz)',
    kind: 'text',
    hint: 'Mahsulot sahifasidagi matn.',
    example: '',
  },
  { key: 'description_ru', header: 'Tavsif (ru)', kind: 'text', hint: '', example: '' },
  { key: 'description_en', header: 'Tavsif (en)', kind: 'text', hint: '', example: '' },
];

export const STOCK_COLUMNS: readonly ColumnSpec[] = [
  {
    key: 'sku',
    header: 'Artikul (SKU)',
    kind: 'text',
    required: true,
    hint: 'Mavjud mahsulot kodi.',
    example: 'CRW-60120-MAT',
  },
  {
    key: 'store_slug',
    header: 'Doʻkon kodi',
    kind: 'text',
    required: true,
    hint: 'Masalan: chilonzor yoki sergeli',
    example: 'chilonzor',
  },
  {
    key: 'qty_sqm',
    header: 'Qoldiq, m²',
    kind: 'number',
    required: true,
    hint: 'Omborda mavjud maydon.',
    example: 240,
  },
  {
    key: 'low_threshold',
    header: 'Kam qolgan chegara',
    kind: 'number',
    hint: 'Shu qiymatdan pastda "kam qoldi" koʻrinadi. Standart: 20',
    example: 20,
  },
  {
    key: 'is_order_only',
    header: 'Buyurtmaga',
    kind: 'boolean',
    hint: 'ha / yoʻq. "ha" boʻlsa qoldiqdan qatʼi nazar "buyurtmaga" koʻrinadi.',
    example: 'yoq',
  },
];

export type ImportKind = 'products' | 'stock';

export function columnsFor(kind: ImportKind): readonly ColumnSpec[] {
  return kind === 'products' ? PRODUCT_COLUMNS : STOCK_COLUMNS;
}
