/**
 * Plitka hisob-kitobining sof funksiyalari.
 *
 * Bu yerda React ham, tarjima ham, formatlash ham yoʻq — faqat matematika.
 * Shu sabab har bir qoida unit test bilan qotirib qoʻyilgan: kalkulyator
 * xato hisoblasa, mijoz doʻkonga notoʻgʻri miqdor bilan keladi.
 */

/** Zaxira foizi: toʻgʻri yotqizish 5%, standart 10%, diagonal/murakkab tarh 15%. */
export const WASTE_OPTIONS = [5, 10, 15] as const;
export type WastePercent = (typeof WASTE_OPTIONS)[number];

export const DEFAULT_WASTE: WastePercent = 10;

export type Opening = {
  /** Eshik yoki deraza kengligi, metrda. */
  width: number;
  /** Balandligi, metrda. */
  height: number;
  count?: number;
};

const EPSILON = 1e-9;

function positive(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** Toʻgʻri toʻrtburchak xona poli, m². */
export function rectangleArea(lengthM: number, widthM: number): number {
  return round2(positive(lengthM) * positive(widthM));
}

/**
 * L-shaklidagi xona: katta toʻrtburchakdan kesib olingan burchak.
 * `cutLength` × `cutWidth` — yetishmayotgan burchak oʻlchamlari.
 */
export function lShapeArea(
  lengthM: number,
  widthM: number,
  cutLengthM: number,
  cutWidthM: number,
): number {
  const full = positive(lengthM) * positive(widthM);
  const cut = Math.min(positive(cutLengthM) * positive(cutWidthM), full);
  return round2(full - cut);
}

/** Bir nechta toʻgʻri toʻrtburchakdan iborat tarh (oʻzbek uyi tarhi uchun). */
export function multiRectArea(parts: ReadonlyArray<{ length: number; width: number }>): number {
  return round2(
    parts.reduce((sum, part) => sum + positive(part.length) * positive(part.width), 0),
  );
}

export function perimeter(lengthM: number, widthM: number): number {
  return round2(2 * (positive(lengthM) + positive(widthM)));
}

/**
 * Devor maydoni: perimetr × balandlik, eshik va derazalar chegirilgan.
 * Ochiqliklar umumiy maydondan katta boʻlsa, natija 0 ga tushadi (manfiy emas).
 */
export function wallArea(
  perimeterM: number,
  heightM: number,
  openings: ReadonlyArray<Opening> = [],
): number {
  const gross = positive(perimeterM) * positive(heightM);
  const cut = openings.reduce((sum, opening) => {
    // `count` koʻrsatilmagan boʻlsa bitta deb hisoblanadi, ammo aniq 0 berilgan
    // boʻlsa hech narsa chegirilmaydi.
    const count = opening.count === undefined ? 1 : Math.max(0, Math.floor(opening.count));
    return sum + positive(opening.width) * positive(opening.height) * count;
  }, 0);

  return round2(Math.max(0, gross - cut));
}

export type TileCalcInput = {
  /** Qoplanishi kerak boʻlgan toza maydon, m². */
  areaSqm: number;
  /** Qutidagi m². Bu qiymatsiz quti soni hisoblanmaydi. */
  sqmPerBox: number | null | undefined;
  wastePercent: number;
  pricePerSqm?: number | null;
  pricePerBox?: number | null;
  weightPerBoxKg?: number | null;
};

export type TileCalcResult = {
  /** Toza maydon. */
  areaSqm: number;
  /** Zaxira bilan kerakli maydon. */
  areaWithWaste: number;
  /** Zaxiraning oʻzi, m². */
  wasteSqm: number;
  /** Yuqoriga yaxlitlangan quti soni. Quti buzib sotilmaydi. */
  boxes: number;
  /** Qutilar bilan qoplanadigan maydon. */
  coveredSqm: number;
  /** Ortib qoladigan maydon. */
  leftoverSqm: number;
  /** Umumiy ogʻirlik, kg — yuk mashinasini tanlash uchun. */
  totalWeightKg: number | null;
  /** Taxminiy narx. Narx yopiq boʻlsa — null. */
  totalPrice: number | null;
};

/**
 * Asosiy hisob. Quti soni har doim yuqoriga yaxlitlanadi: 0.2 quti sotib
 * boʻlmaydi. Narx quti narxidan hisoblanadi (mavjud boʻlsa), chunki doʻkon
 * ham aynan qutilab sotadi — m² narxidan hisoblash yakuniy summani pasaytirib
 * koʻrsatardi.
 */
export function calculateTiles(input: TileCalcInput): TileCalcResult {
  const areaSqm = round2(positive(input.areaSqm));
  const waste = Number.isFinite(input.wastePercent) ? Math.max(0, input.wastePercent) : 0;
  const areaWithWaste = round2(areaSqm * (1 + waste / 100));
  const wasteSqm = round2(areaWithWaste - areaSqm);

  const sqmPerBox = positive(input.sqmPerBox ?? 0);
  // `Math.max(0, …)` -0 natijasini ham yoʻqotadi: aks holda UI da "-0" chiqadi.
  const boxes =
    sqmPerBox > EPSILON ? Math.max(0, Math.ceil(areaWithWaste / sqmPerBox - EPSILON)) : 0;
  const coveredSqm = round2(boxes * sqmPerBox);
  const leftoverSqm = round2(Math.max(0, coveredSqm - areaSqm));

  const weightPerBox = positive(input.weightPerBoxKg ?? 0);
  const totalWeightKg = weightPerBox > 0 ? round2(boxes * weightPerBox) : null;

  const pricePerBox = positive(input.pricePerBox ?? 0);
  const pricePerSqm = positive(input.pricePerSqm ?? 0);

  let totalPrice: number | null = null;
  if (pricePerBox > 0 && boxes > 0) {
    totalPrice = Math.round(boxes * pricePerBox);
  } else if (pricePerSqm > 0 && coveredSqm > 0) {
    totalPrice = Math.round(coveredSqm * pricePerSqm);
  } else if (pricePerSqm > 0 && areaWithWaste > 0) {
    // Qutidagi m² nomaʼlum boʻlsa ham, taxminiy summani koʻrsatamiz.
    totalPrice = Math.round(areaWithWaste * pricePerSqm);
  }

  return {
    areaSqm,
    areaWithWaste,
    wasteSqm,
    boxes,
    coveredSqm,
    leftoverSqm,
    totalWeightKg,
    totalPrice,
  };
}

function round2(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}
