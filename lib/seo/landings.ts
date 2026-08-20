import { ROOM_TYPES, type RoomType } from '@/lib/catalog/rooms';
import { POPULAR_SIZES } from '@/lib/catalog/filters';
import type { CatalogParams } from '@/lib/catalog/filters';
import type { Pattern, ProductCategory } from '@/lib/catalog/schema';
import { locales, type Locale } from '@/i18n/routing';

/**
 * SEO landing sahifalari.
 *
 * Har biri katalogning maʼlum bir kesimi: "hammom uchun plitka",
 * "60×120 plitka", "Ispaniya plitkasi". Odamlar Google'da aynan shunday
 * qidiradi, katalogning filtrli URL'i esa (`?xona=hammom`) indeksatsiya
 * uchun zaif. Bu sahifalarning har birida oʻz H1 i, oʻz matni va oʻz
 * savol-javoblari bor — ular bir-birining nusxasi emas.
 */
export type LandingKind = 'room' | 'size' | 'country' | 'pattern' | 'category';

export type Landing = {
  kind: LandingKind;
  /** Har bir til uchun oʻz slug'i — ruscha soʻrovlar ruscha manzilga tushadi. */
  slug: Record<Locale, string>;
  filters: CatalogParams;
  title: Record<Locale, string>;
  h1: Record<Locale, string>;
  intro: Record<Locale, string>;
  faq: Record<Locale, Array<{ question: string; answer: string }>>;
};

const ROOM_LABEL: Record<RoomType, Record<Locale, string>> = {
  hammom: { uz: 'hammom', ru: 'ванной', en: 'bathroom' },
  oshxona: { uz: 'oshxona', ru: 'кухни', en: 'kitchen' },
  zal: { uz: 'zal', ru: 'гостиной', en: 'living room' },
  yotoqxona: { uz: 'yotoqxona', ru: 'спальни', en: 'bedroom' },
  tashqi: { uz: 'tashqi maydon', ru: 'улицы', en: 'outdoor areas' },
  fasad: { uz: 'fasad', ru: 'фасада', en: 'facades' },
};

const ROOM_SLUG: Record<RoomType, Record<Locale, string>> = {
  hammom: { uz: 'hammom-uchun-plitka', ru: 'plitka-dlya-vannoy', en: 'tiles-for-bathroom' },
  oshxona: { uz: 'oshxona-uchun-plitka', ru: 'plitka-dlya-kuhni', en: 'tiles-for-kitchen' },
  zal: { uz: 'zal-uchun-plitka', ru: 'plitka-dlya-gostinoy', en: 'tiles-for-living-room' },
  yotoqxona: {
    uz: 'yotoqxona-uchun-plitka',
    ru: 'plitka-dlya-spalni',
    en: 'tiles-for-bedroom',
  },
  tashqi: { uz: 'tashqi-maydon-uchun-plitka', ru: 'plitka-dlya-ulicy', en: 'outdoor-tiles' },
  fasad: { uz: 'fasad-plitkasi', ru: 'fasadnaya-plitka', en: 'facade-tiles' },
};

const ROOM_ADVICE: Record<RoomType, Record<Locale, string>> = {
  hammom: {
    uz: 'Hammomda sirpanmaslik va suv shimmaslik hal qiluvchi: polga R10 dan yuqori antislip, devorga esa glyans yoki satin plitka tanlanadi.',
    ru: 'В ванной решают противоскольжение и водопоглощение: на пол берут антислип от R10, на стены — глянец или сатин.',
    en: 'In a bathroom, slip resistance and water absorption decide: use R10+ anti-slip on the floor and gloss or satin on the walls.',
  },
  oshxona: {
    uz: 'Oshxona uchun yeyilishga chidamli (PEI 4) va yogʻ dogʻi qolmaydigan sirt kerak. Fartukka koʻpincha metro yoki mayda format olinadi.',
    ru: 'Для кухни нужна стойкость к истиранию (PEI 4) и поверхность, на которой не остаются жирные пятна. На фартук чаще берут «метро» или мелкий формат.',
    en: 'A kitchen needs abrasion resistance (PEI 4) and a surface that does not hold grease. Splashbacks usually take metro or small formats.',
  },
  zal: {
    uz: 'Zalda format hal qiladi: 60×120 va undan yirik plitka choklarni kamaytiradi va xonani kengroq koʻrsatadi.',
    ru: 'В гостиной решает формат: плитка 60×120 и крупнее уменьшает количество швов и визуально расширяет комнату.',
    en: 'In a living room the format decides: 60×120 and larger cuts down the number of joints and makes the room read wider.',
  },
  yotoqxona: {
    uz: 'Yotoqxonaga issiq tuslar va mat sirt mos keladi — yaltiroq sirt yorugʻlikni qaytarib, xonani "sovuq" koʻrsatadi.',
    ru: 'Для спальни подходят тёплые тона и матовая поверхность — глянец отражает свет и делает комнату «холодной».',
    en: 'Bedrooms suit warm tones and matt surfaces — gloss bounces light and makes the room feel cold.',
  },
  tashqi: {
    uz: 'Tashqi maydonga faqat sovuqqa chidamli va antislip plitka yaroqli: qishda suv shimgan plitka yorilib ketadi.',
    ru: 'Для улицы годится только морозостойкая и противоскользящая плитка: впитавшая воду плитка зимой трескается.',
    en: 'Outdoors only frost-resistant, anti-slip tiles work: a tile that absorbs water will crack in winter.',
  },
  fasad: {
    uz: 'Fasad plitkasi sovuqqa chidamli va yengil boʻlishi kerak — yupqa keramogranit devorga kam yuk beradi.',
    ru: 'Фасадная плитка должна быть морозостойкой и лёгкой — тонкий керамогранит даёт меньшую нагрузку на стену.',
    en: 'Facade tiles must be frost resistant and light — thin porcelain puts less load on the wall.',
  },
};

const COUNTRIES: Array<{
  value: string;
  slug: Record<Locale, string>;
  label: Record<Locale, string>;
}> = [
  {
    value: 'Ispaniya',
    slug: { uz: 'ispaniya-plitkasi', ru: 'ispanskaya-plitka', en: 'spanish-tiles' },
    label: { uz: 'Ispaniya', ru: 'Испании', en: 'Spain' },
  },
  {
    value: 'Italiya',
    slug: { uz: 'italiya-plitkasi', ru: 'italyanskaya-plitka', en: 'italian-tiles' },
    label: { uz: 'Italiya', ru: 'Италии', en: 'Italy' },
  },
  {
    value: 'Xitoy',
    slug: { uz: 'xitoy-plitkasi', ru: 'kitayskaya-plitka', en: 'chinese-tiles' },
    label: { uz: 'Xitoy', ru: 'Китая', en: 'China' },
  },
  {
    value: 'Oʻzbekiston',
    slug: { uz: 'ozbekiston-plitkasi', ru: 'uzbekskaya-plitka', en: 'uzbek-tiles' },
    label: { uz: 'Oʻzbekiston', ru: 'Узбекистана', en: 'Uzbekistan' },
  },
];

const PATTERNS: Array<{
  value: Pattern;
  slug: Record<Locale, string>;
  label: Record<Locale, string>;
}> = [
  {
    value: 'marmar',
    slug: { uz: 'marmar-plitka', ru: 'plitka-pod-mramor', en: 'marble-look-tiles' },
    label: { uz: 'marmar naqshli', ru: 'под мрамор', en: 'marble-look' },
  },
  {
    value: 'yogoch',
    slug: { uz: 'yogoch-plitka', ru: 'plitka-pod-derevo', en: 'wood-look-tiles' },
    label: { uz: 'yogʻoch naqshli', ru: 'под дерево', en: 'wood-look' },
  },
  {
    value: 'beton',
    slug: { uz: 'beton-plitka', ru: 'plitka-pod-beton', en: 'concrete-look-tiles' },
    label: { uz: 'beton naqshli', ru: 'под бетон', en: 'concrete-look' },
  },
];

const CATEGORIES: Array<{
  value: ProductCategory;
  slug: Record<Locale, string>;
  label: Record<Locale, string>;
}> = [
  {
    value: 'pol',
    slug: { uz: 'pol-plitkasi', ru: 'napolnaya-plitka', en: 'floor-tiles' },
    label: { uz: 'pol', ru: 'напольная', en: 'floor' },
  },
  {
    value: 'devor',
    slug: { uz: 'devor-plitkasi', ru: 'nastennaya-plitka', en: 'wall-tiles' },
    label: { uz: 'devor', ru: 'настенная', en: 'wall' },
  },
];

function sizeSlug(size: string): Record<Locale, string> {
  return {
    uz: `${size}-plitka`,
    ru: `plitka-${size}`,
    en: `${size}-tiles`,
  };
}

function buildRoomLanding(room: RoomType): Landing {
  const label = ROOM_LABEL[room];
  const advice = ROOM_ADVICE[room];

  return {
    kind: 'room',
    slug: ROOM_SLUG[room],
    filters: { xona: [room] },
    title: {
      uz: `${capitalize(label.uz)} uchun plitka — Toshkentda narxlari`,
      ru: `Плитка для ${label.ru} — цены в Ташкенте`,
      en: `Tiles for the ${label.en} — prices in Tashkent`,
    },
    h1: {
      uz: `${capitalize(label.uz)} uchun plitka`,
      ru: `Плитка для ${label.ru}`,
      en: `Tiles for the ${label.en}`,
    },
    intro: {
      uz: `${capitalize(label.uz)} uchun mos keladigan barcha pozitsiyalar bir joyda: oʻlcham, rang va sirt boʻyicha filtrlang, qoldiqni koʻring va kerakli miqdorni hisoblang. ${advice.uz}`,
      ru: `Все подходящие позиции для ${label.ru} в одном месте: фильтруйте по размеру, цвету и поверхности, смотрите остаток и считайте нужное количество. ${advice.ru}`,
      en: `Every suitable item for the ${label.en} in one place: filter by size, colour and finish, check stock and work out how much you need. ${advice.en}`,
    },
    faq: {
      uz: [
        {
          question: `${capitalize(label.uz)} uchun qaysi plitka toʻgʻri keladi?`,
          answer: advice.uz,
        },
        {
          question: 'Qancha plitka kerakligini qanday hisoblayman?',
          answer:
            'Saytdagi m² kalkulyatoriga xona oʻlchamini kiriting — kerakli maydon, quti soni, zaxira va taxminiy summa darhol chiqadi.',
        },
      ],
      ru: [
        { question: `Какая плитка подходит для ${label.ru}?`, answer: advice.ru },
        {
          question: 'Как посчитать нужное количество?',
          answer:
            'Введите размеры помещения в калькулятор м² на сайте — сразу получите площадь, количество коробок, запас и примерную сумму.',
        },
      ],
      en: [
        { question: `Which tile suits the ${label.en}?`, answer: advice.en },
        {
          question: 'How do I work out the quantity?',
          answer:
            'Enter the room size in the m² calculator on this site and you get the area, box count, waste allowance and an estimated cost.',
        },
      ],
    },
  };
}

function buildSizeLanding(size: string): Landing {
  const pretty = size.replace('x', '×');

  return {
    kind: 'size',
    slug: sizeSlug(size),
    filters: { olcham: [size] },
    title: {
      uz: `${pretty} plitka — Toshkentda narxi va qoldigʻi`,
      ru: `Плитка ${pretty} — цена и наличие в Ташкенте`,
      en: `${pretty} tiles — price and stock in Tashkent`,
    },
    h1: {
      uz: `${pretty} sm plitka`,
      ru: `Плитка ${pretty} см`,
      en: `${pretty} cm tiles`,
    },
    intro: {
      uz: `${pretty} sm formatidagi barcha pozitsiyalar: pol va devor uchun, turli rang va sirtda. Har bir kartochkada qutidagi m², narx va doʻkonlardagi qoldiq koʻrsatilgan.`,
      ru: `Все позиции формата ${pretty} см: для пола и стен, в разных цветах и фактурах. В каждой карточке — площадь коробки, цена и остаток по магазинам.`,
      en: `Every item in the ${pretty} cm format: floor and wall, in a range of colours and finishes. Each card shows the area per box, the price and stock by store.`,
    },
    faq: {
      uz: [
        {
          question: `${pretty} plitka qutida nechta m² boʻladi?`,
          answer:
            'Har bir pozitsiyada qutidagi m² alohida koʻrsatilgan — kartochkani ochsangiz, xarakteristikalar jadvalida koʻrasiz. Kalkulyator ham shu qiymatdan hisoblaydi.',
        },
        {
          question: 'Yirik format kichik xonaga toʻgʻri keladimi?',
          answer:
            'Ha. Yirik format choklarni kamaytiradi va kichik xonani kengroq koʻrsatadi. Faqat kesim koʻpayadi, shuning uchun zaxirani 10–15% qilib oling.',
        },
      ],
      ru: [
        {
          question: `Сколько м² в коробке плитки ${pretty}?`,
          answer:
            'У каждой позиции площадь коробки указана отдельно — откройте карточку и посмотрите таблицу характеристик. Калькулятор считает по этому же значению.',
        },
        {
          question: 'Подходит ли крупный формат для маленькой комнаты?',
          answer:
            'Да. Крупный формат уменьшает количество швов и визуально расширяет помещение. Подрезки будет больше, поэтому берите запас 10–15%.',
        },
      ],
      en: [
        {
          question: `How many m² are in a box of ${pretty} tiles?`,
          answer:
            'Each item lists its area per box — open the card and check the specification table. The calculator uses the same value.',
        },
        {
          question: 'Does a large format work in a small room?',
          answer:
            'Yes. A large format means fewer joints and a room that reads wider. There is more cutting, so allow 10–15% waste.',
        },
      ],
    },
  };
}

function buildCountryLanding(country: (typeof COUNTRIES)[number]): Landing {
  return {
    kind: 'country',
    slug: country.slug,
    filters: { davlat: [country.value] },
    title: {
      uz: `${country.label.uz} plitkasi — Toshkentda katalog va narxlar`,
      ru: `Плитка из ${country.label.ru} — каталог и цены в Ташкенте`,
      en: `Tiles from ${country.label.en} — catalogue and prices in Tashkent`,
    },
    h1: {
      uz: `${country.label.uz} plitkasi`,
      ru: `Плитка из ${country.label.ru}`,
      en: `Tiles from ${country.label.en}`,
    },
    intro: {
      uz: `${country.label.uz} zavodlarining bizdagi barcha kolleksiyalari. Narx, qoldiq va texnik xususiyatlar har bir pozitsiyada koʻrsatilgan.`,
      ru: `Все коллекции заводов ${country.label.ru}, которые есть у нас. Цена, остаток и технические характеристики указаны у каждой позиции.`,
      en: `Every collection we carry from ${country.label.en}. Price, stock and technical data are listed for each item.`,
    },
    faq: {
      uz: [
        {
          question: `${country.label.uz} plitkasi nimasi bilan ajralib turadi?`,
          answer:
            'Har bir davlatning oʻz kuchli tomoni bor: Yevropa zavodlari naqsh aniqligi va rektifikatsiya boʻyicha, Xitoy narx boʻyicha, mahalliy zavodlar esa yetkazib berish muddati boʻyicha ustun.',
        },
        {
          question: 'Buyurtma qancha vaqtda yetib keladi?',
          answer:
            'Omborda bor pozitsiyalarni oʻsha kuni olib ketishingiz mumkin. Buyurtmaga olinadiganlar odatda 2–4 hafta ichida keladi — aniq muddatni menejer aytadi.',
        },
      ],
      ru: [
        {
          question: `Чем отличается плитка из ${country.label.ru}?`,
          answer:
            'У каждой страны своя сильная сторона: европейские заводы выигрывают в точности рисунка и ректификации, Китай — в цене, местные заводы — в сроках поставки.',
        },
        {
          question: 'Сколько ждать заказ?',
          answer:
            'Позиции в наличии можно забрать в тот же день. Товар под заказ обычно приходит за 2–4 недели — точный срок назовёт менеджер.',
        },
      ],
      en: [
        {
          question: `What sets tiles from ${country.label.en} apart?`,
          answer:
            'Each origin has its strength: European factories lead on pattern accuracy and rectification, China on price, local factories on lead time.',
        },
        {
          question: 'How long does an order take?',
          answer:
            'In-stock items can be collected the same day. Made-to-order items usually arrive within 2–4 weeks; the manager confirms the exact date.',
        },
      ],
    },
  };
}

function buildPatternLanding(pattern: (typeof PATTERNS)[number]): Landing {
  return {
    kind: 'pattern',
    slug: pattern.slug,
    filters: { naqsh: [pattern.value] },
    title: {
      uz: `${capitalize(pattern.label.uz)} plitka — Toshkentda narxlari`,
      ru: `Плитка ${pattern.label.ru} — цены в Ташкенте`,
      en: `${capitalize(pattern.label.en)} tiles — prices in Tashkent`,
    },
    h1: {
      uz: `${capitalize(pattern.label.uz)} plitka`,
      ru: `Плитка ${pattern.label.ru}`,
      en: `${capitalize(pattern.label.en)} tiles`,
    },
    intro: {
      uz: `${capitalize(pattern.label.uz)} plitkaning barcha variantlari: turli oʻlcham, rang va sirtda. Kolleksiya ichida pol, devor va dekor bir-biriga mos keladi.`,
      ru: `Все варианты плитки ${pattern.label.ru}: в разных размерах, цветах и фактурах. Внутри коллекции пол, стена и декор сочетаются между собой.`,
      en: `Every ${pattern.label.en} option: across sizes, colours and finishes. Within a collection the floor, wall and decor pieces match.`,
    },
    faq: {
      uz: [
        {
          question: 'Naqsh takrorlanib qolmaydimi?',
          answer:
            'Zamonaviy raqamli bosma har bir plitkaga bir necha oʻnlab turli naqsh beradi, shuning uchun yotqizilgan yuzada takror deyarli sezilmaydi.',
        },
        {
          question: 'Qaysi xonaga mos keladi?',
          answer:
            'Kartochkadagi "Tavsiya etiladigan xonalar" qatoriga qarang — u yerda ishlab chiqaruvchi tavsiyasi va PEI klass koʻrsatilgan.',
        },
      ],
      ru: [
        {
          question: 'Не будет ли рисунок повторяться?',
          answer:
            'Современная цифровая печать даёт несколько десятков вариантов рисунка на одну серию, поэтому на уложенной поверхности повтор почти не заметен.',
        },
        {
          question: 'Для какого помещения подходит?',
          answer:
            'Смотрите строку «Рекомендуемые помещения» в карточке — там указаны рекомендация завода и класс PEI.',
        },
      ],
      en: [
        {
          question: 'Will the pattern repeat visibly?',
          answer:
            'Modern digital printing gives dozens of pattern variants per series, so repetition is hard to spot once the floor is laid.',
        },
        {
          question: 'Which rooms is it for?',
          answer:
            'Check the “Recommended rooms” row on the product card — it lists the factory recommendation and the PEI class.',
        },
      ],
    },
  };
}

function buildCategoryLanding(category: (typeof CATEGORIES)[number]): Landing {
  return {
    kind: 'category',
    slug: category.slug,
    filters: { kategoriya: [category.value] },
    title: {
      uz: `${capitalize(category.label.uz)} plitkasi — Toshkentda katalog`,
      ru: `${capitalize(category.label.ru)} плитка — каталог в Ташкенте`,
      en: `${capitalize(category.label.en)} tiles — catalogue in Tashkent`,
    },
    h1: {
      uz: `${capitalize(category.label.uz)} plitkasi`,
      ru: `${capitalize(category.label.ru)} плитка`,
      en: `${capitalize(category.label.en)} tiles`,
    },
    intro: {
      uz:
        category.value === 'pol'
          ? 'Pol uchun keramogranit va plitka: yeyilishga chidamli, PEI klassi koʻrsatilgan pozitsiyalar. Har birida qutidagi m² va doʻkonlardagi qoldiq bor.'
          : 'Devor uchun plitka: hammom va oshxona uchun glyans, satin va strukturali variantlar. Kolleksiya ichidagi pol plitkasi bilan mos keladi.',
      ru:
        category.value === 'pol'
          ? 'Керамогранит и плитка для пола: позиции с указанным классом PEI и стойкостью к истиранию. У каждой — площадь коробки и остаток по магазинам.'
          : 'Плитка для стен: глянцевые, сатиновые и структурные варианты для ванной и кухни. Сочетается с напольной плиткой из той же коллекции.',
      en:
        category.value === 'pol'
          ? 'Porcelain and floor tiles with a stated PEI class and abrasion resistance. Each lists the area per box and stock by store.'
          : 'Wall tiles: gloss, satin and structured options for bathrooms and kitchens, matching the floor tiles of the same collection.',
    },
    faq: {
      uz: [
        {
          question:
            category.value === 'pol'
              ? 'Pol uchun qaysi PEI klass yetarli?'
              : 'Devor plitkasini polga yotqizsa boʻladimi?',
          answer:
            category.value === 'pol'
              ? 'Uy sharoitida PEI 3–4 yetarli. PEI 5 — savdo markazi va yuqori yuklamali joylar uchun.'
              : 'Yoʻq. Devor plitkasi yupqaroq va yeyilishga hisoblanmagan — polda tez ishdan chiqadi. Universal pozitsiyalar alohida belgilangan.',
        },
        {
          question: 'Chok kengligi qanday boʻlishi kerak?',
          answer:
            'Rektifikatsiyalangan plitkada 1,5–2 mm yetadi. Oddiy qirrali plitkada 3 mm dan kam qilmang — aks holda oʻlcham farqi bilinib qoladi.',
        },
      ],
      ru: [
        {
          question:
            category.value === 'pol'
              ? 'Какого класса PEI достаточно для пола?'
              : 'Можно ли класть настенную плитку на пол?',
          answer:
            category.value === 'pol'
              ? 'Для дома достаточно PEI 3–4. PEI 5 нужен для торговых центров и мест с высокой нагрузкой.'
              : 'Нет. Настенная плитка тоньше и не рассчитана на истирание — на полу быстро выйдет из строя. Универсальные позиции отмечены отдельно.',
        },
        {
          question: 'Какой шов делать?',
          answer:
            'Для ректифицированной плитки хватает 1,5–2 мм. Для обычной кромки не делайте меньше 3 мм — иначе будет заметна разница в размерах.',
        },
      ],
      en: [
        {
          question:
            category.value === 'pol'
              ? 'Which PEI class is enough for a floor?'
              : 'Can wall tiles be laid on the floor?',
          answer:
            category.value === 'pol'
              ? 'PEI 3–4 is enough at home. PEI 5 is for shopping centres and other high-traffic spaces.'
              : 'No. Wall tiles are thinner and not rated for abrasion, so they fail quickly underfoot. Dual-purpose items are marked separately.',
        },
        {
          question: 'How wide should the joint be?',
          answer:
            'Rectified tiles are fine at 1.5–2 mm. With a standard edge do not go below 3 mm, or size differences start to show.',
        },
      ],
    },
  };
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Barcha landing sahifalari. */
export const LANDINGS: Landing[] = [
  ...ROOM_TYPES.map(buildRoomLanding),
  ...POPULAR_SIZES.map(buildSizeLanding),
  ...COUNTRIES.map(buildCountryLanding),
  ...PATTERNS.map(buildPatternLanding),
  ...CATEGORIES.map(buildCategoryLanding),
];

/** slug (istalgan tildagi) → landing. */
export function findLanding(locale: Locale, slug: string): Landing | null {
  return LANDINGS.find((landing) => landing.slug[locale] === slug) ?? null;
}

export function landingParams(): Array<{ locale: Locale; landing: string }> {
  return locales.flatMap((locale) =>
    LANDINGS.map((landing) => ({ locale, landing: landing.slug[locale] })),
  );
}
