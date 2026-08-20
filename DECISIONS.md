# Texnik qarorlar (ADR)

Bu faylda loyihada qabul qilingan qarorlar va ularning sabablari yozib boriladi.
Har bir yozuv: **qaror → sabab → muqobil variant nega rad etilgani**.

---

## 1. Framework: Next.js 15.5.23 (App Router)

**Qaror.** `next@15.5.23` — 15.x liniyasidagi oxirgi barqaror versiya, aniq pin qilingan.

**Sabab.** Texnik shartnomada Next.js 15 qatʼiy belgilangan. 16.x chiqqan boʻlsa-da,
`next-intl@4` va `eslint-config-next@15` bilan sinovdan oʻtgan kombinatsiya aynan 15.x.
Katalog uchun hal qiluvchi narsa — SSG/ISR: har bir mahsulot sahifasi statik generatsiya
qilinadi va SEO hamda LCP boʻyicha eng yaxshi natijani beradi.

---

## 2. Backend: Supabase (alohida backend yozilmaydi)

**Qaror.** PostgreSQL + Auth + Storage + RLS — hammasi Supabase ichida.

**Sabab.** Loyiha hajmi ~500 pozitsiya, 1–2 doʻkon, 1 admin. Alohida API servis yozish
(NestJS/Express + alohida auth + alohida fayl saqlash) 2–3 hafta qoʻshimcha ish va doimiy
DevOps yuki demak. Supabase da RLS orqali xavfsizlik bazaning oʻzida — API qatlamida
huquq tekshiruvini unutib qoʻyish xavfi yoʻqoladi.

**Rad etilgan.** Oʻz backend'i — ortiqcha; Firebase — relatsion filtrlash va full-text
search plitka katalogi uchun juda noqulay.

---

## 3. Qidiruv: PostgreSQL FTS (`tsvector` + `pg_trgm`), Algolia emas

**Qaror.** Qidiruv bazaning oʻzida: `search_vector` generated ustuni + trigram indeks.

**Sabab.** 500 pozitsiya uchun Algolia oyiga qoʻshimcha xarajat va yana bitta
sinxronizatsiya nuqtasi (baza ↔ indeks) demak. Postgres FTS bu hajmda millisekundlarda
ishlaydi. `pg_trgm` xato yozilgan soʻrovni ham topadi ("karara" → "Carrara").

**Rad etilgan.** Algolia/Meilisearch/Elasticsearch — bu hajmda haqli emas.

---

## 4. Qoldiq (stock) strategiyasi: Excel yuklash, ammo interfeys ortida

**Qaror.** Qoldiq admin panel orqali Excel/CSV yuklash bilan yangilanadi.
Ammo logika `lib/stock/sync-provider.ts` dagi `StockSyncProvider` interfeysi ortiga
yashiriladi; hozircha yagona implementatsiya — `ExcelStockProvider`.

**Sabab.** 1C bilan realtime integratsiya bu bosqichda ortiqcha murakkablik: 1C tomonida
ishlov, doimiy xizmat koʻrsatish va qoʻshimcha xarajat. Admin haftada 1–2 marta fayl
yuklaydi — biznes uchun yetarli aniqlik. Interfeys esa kelajakni ochiq qoldiradi:
1C qoʻshilganda faqat `OneCStockProvider` yoziladi, qolgan kodga tegilmaydi.

---

## 5. Koʻp tillilik: URL prefiksi doim, matnlar `messages/*.json`, DB da `jsonb`

**Qaror.**

- Marshrutlar: `/uz`, `/ru`, `/en` — `localePrefix: 'always'`.
- Interfeys matnlari: `messages/{uz,ru,en}.json` (next-intl).
- Bazadagi kontent: `_uz`/`_ru`/`_en` ustunlari emas, bitta `jsonb` ustun
  (`{"uz": "...", "ru": "...", "en": "..."}`).

**Sabab.** Prefiks doim boʻlgani uchun har bir tilning kanonik URL'i bor — hreflang va
indeksatsiya toza ishlaydi. `jsonb` esa yangi til qoʻshilganda migratsiya talab qilmaydi:
ustunlar soni oʻzgarmaydi, faqat obyektga kalit qoʻshiladi.

**Rad etilgan.** Til boʻyicha alohida ustunlar (`name_uz`, `name_ru`, …) — har bir yangi
til uchun barcha jadvallarga `ALTER TABLE`.

---

## 6. Marshrut nomlari barcha tillarda oʻzbekcha

**Qaror.** `/uz/katalog`, `/ru/katalog`, `/en/katalog` — yoʻl nomlari tarjima qilinmaydi.

**Sabab.** Tarjima qilingan yoʻllar (`pathnames`) har bir yangi sahifada uch marta
sozlashni va ichki havolalarda xatolar xavfini keltiradi. Rus tilidagi kalit soʻzlar
boʻyicha SEO alohida landing sahifalari orqali qoplanadi (10-bosqich) — bu aniqroq
qurol, chunki har bir landing oʻz H1 va matniga ega boʻladi.

---

## 7. Dizayn tokenlari: CSS oʻzgaruvchilari + Tailwind v4 `@theme inline`

**Qaror.** Barcha ranglar `:root` da CSS oʻzgaruvchisi sifatida, Tailwind ularga
`@theme inline` orqali bogʻlanadi. Dark mode `[data-theme='dark']` da faqat qiymatlarni
almashtiradi.

**Sabab.** Dark mode talab qilinmagan, lekin "tayyor turishi" kerak. Bu yondashuvda
dark mode ni yoqish uchun bitta atribut yetadi — komponentlarda birorta `dark:` sinfi
yozilmaydi.

---

## 8. Bir nechta root layout: `app/[locale]` va `app/admin`

**Qaror.** `app/layout.tsx` yaratilmaydi. `app/[locale]/layout.tsx` — ommaviy sayt uchun,
`app/admin/layout.tsx` — admin panel uchun mustaqil root layout.

**Sabab.** Admin panel butunlay boshqa qatlam: til prefiksi kerak emas, ommaviy header/
footer kerak emas, auth guard kerak. Middleware `matcher` da `/admin` chetlab oʻtiladi —
shu tufayli admin panelga til prefiksi yopishmaydi.

---

## 9. `cn()` — `clsx` + `tailwind-merge`

**Qaror.** shadcn/ui konvensiyasi saqlanadi.

**Sabab.** Dastlab oʻz implementatsiyam yozilgandi, lekin Tailwind ning konflikt
qoidalari (arbitrary qiymatlar, variantlar, `p-`/`px-`/`pt-` ierarxiyasi) qoʻlda
yozilganda ishonchsiz boʻladi. `tailwind-merge@3` Tailwind v4 ni toʻliq qoʻllab-quvvatlaydi.

---

## 10. Narxni yashirish bazada hal qilinadi, ilovada emas

**Qaror.** `price_visible = false` boʻlgan mahsulotning narxi:

1. `anon` roliga `products` jadvali umuman berilmaydi (`revoke all`);
2. anon faqat `products_public` view'idan oʻqiydi, u yerda narx
   `case when price_visible then price_per_sqm end` orqali `null` ga aylanadi.

**Sabab.** Ilova qatlamidagi `if (product.price_visible)` tekshiruvi bitta unutilgan
joyda buziladi — masalan API javobida yoki JSON-LD da. Baza darajasida esa narx
jismonan mavjud emas: PostgREST orqali toʻgʻridan-toʻgʻri soʻrov ham hech narsa bermaydi.
Bu lokal PostgreSQL da `set role anon` bilan sinovdan oʻtkazildi.

---

## 11. Anon uchun alohida RLS siyosatlari

**Qaror.** `brands`, `collections`, `stores` uchun ikkita siyosat: anon uchun
`using (is_active)`, authenticated uchun `using (is_active or public.is_staff())`.

**Sabab.** Dastlab bitta umumiy siyosat yozilgandi, lekin `is_staff()` funksiyasiga
anon roliga EXECUTE berilmagani uchun har bir anonim soʻrov
`permission denied for function is_staff` xatosi bilan tugadi. Funksiyani anon'ga
ochish oʻrniga siyosatlar ajratildi — anon rolining hujum yuzasi kengaymaydi.

---

## 12. Mahsulot rasmlari: deterministik SVG generatori

**Qaror.** Seed'dagi barcha rasmlar `/api/tile-image` marshruti orqali generatsiya
qilinadi: naqsh (marmar/beton/yogʻoch/gʻisht/…), rang, variant (tekstura, studiya,
interyer) va urugʻ parametrlariga qarab deterministik SVG chiziladi.

**Sabab.** Tashqi foto-xostinglarga (Unsplash va sh.k.) bogʻlanish ikki muammo
tugʻdiradi: havolalar vaqt oʻtib buziladi va ishlab chiqish muhitida tarmoq siyosati
ularni bloklashi mumkin — natijada katalog "singan rasm" bilan toʻlib qoladi.
Generator esa: 0 ta tashqi soʻrov, har bir mahsulot oʻz rangi/naqshi bilan koʻrinadi,
fayl hajmi bir necha KB va abadiy keshlanadi.

**Muhim.** Bu — vaqtinchalik emas, balki _zaxira_ qatlam. Admin panel orqali zavod
va oʻz suratlaringiz yuklangach, `product_images.url` shunchaki Storage havolasiga
almashadi; ilova kodiga tegilmaydi (`isGeneratedImage()` faqat optimizatsiya rejimini
tanlash uchun ishlatiladi).

---

## 13. TypeScript tiplari: Supabase CLI + `psql` zaxira generatori

**Qaror.** `pnpm db:types` rasmiy yoʻl boʻlib qoladi, ammo qoʻshimcha ravishda
`scripts/gen-db-types.mjs` yozildi — u faqat `psql` ga tayanadi.

**Sabab.** Supabase CLI ning typegen buyrugʻi Docker konteynerini ishga tushiradi.
Docker mavjud boʻlmagan muhitda (CI runner, cheklangan sandbox) tiplarni yangilash
imkonsiz boʻlib qolardi. Zaxira generator bir xil formatdagi natija beradi.

---

## 14. Qidiruvda `word_similarity`, oddiy `similarity` emas

**Qaror.** Trigram boʻyicha yaqinlikni oʻlchashda `word_similarity(query, search_text)`
ishlatiladi.

**Sabab.** `search_text` uzun hujjat (nom + brend + kolleksiya + sinonimlar + translit).
Oddiy `similarity()` uzunlikka boʻlinib ketadi: "karara" uchun 0.03 chiqdi va saralash
maʼnosini yoʻqotdi. `word_similarity()` esa hujjatning eng mos qismini oʻlchaydi va
oʻsha soʻrov uchun 0.75 beradi. Lokal bazada oʻlchab tekshirildi.

---

## 15. Katalog: bitta RPC — mahsulotlar, jami soni va fasetlar

**Qaror.** `public.catalog_search(...)` funksiyasi bitta chaqiruvda sahifalangan
mahsulotlar roʻyxatini, jami sonini va har bir filtr varianti boʻyicha sonlarni
(fasetlarni) qaytaradi.

**Sabab.** Texnik shartda "har bir filtr varianti yonida nechta mahsulot borligi"
talab qilingan. PostgREST orqali buni bajarish 10+ alohida COUNT soʻrovi demak edi.
Funksiya ichida har bir qator uchun har bir oʻlchov boʻyicha moslik bayrogʻi
hisoblanadi, faset esa "oʻz oʻlchovidan tashqari barcha filtrlar mos kelgan"
qatorlar boʻyicha sanaladi — klassik faceted search semantikasi: tanlangan filtr
oʻz roʻyxatidagi boshqa variantlarni yoʻqotmaydi.

Funksiya `security definer` — anon roli `products` jadvaliga kira olmaydi, lekin
funksiya narxni `price_visible` boʻyicha maskalab qaytaradi.

---

## 16. Sonlarni formatlashda `Intl.NumberFormat` ishlatilmaydi

**Qaror.** `formatPrice`/`formatArea`/`formatDateTime` — loyihaning oʻz
implementatsiyasi, aniq belgilangan ajratgichlar bilan.

**Sabab.** Katalog sahifasida React #418 (gidratatsiya) xatosi chiqdi. Sababi:
Node ning ICU maʼlumotlari `uz-UZ` uchun `114 500` (U+00A0), Chromium esa
`114,500` beradi. Server va mijoz turli matn chiqargani uchun narx sahifa
yuklangandan keyin "sakrab" oʻzgarardi. Oʻz formatterimiz ikkala muhitda ham
bir xil natija beradi va uni test bilan qotirib qoʻydik.

---

## 17. "Yana yuklash" va raqamli sahifalash — ikkalasi ham

**Qaror.** Mahsulot toʻri ostida "Yana yuklash" tugmasi (mijoz uchun) va raqamli
sahifalash havolalari (qidiruv tizimlari uchun) birga turadi. Tugma
`/api/katalog` marshrutidan keyingi partiyani olib, roʻyxatga qoʻshadi.

**Sabab.** Cheksiz skroll SEO uchun yomon: robot ikkinchi sahifadagi mahsulotlarni
umuman koʻrmaydi. Faqat raqamli sahifalash esa mobil foydalanuvchi uchun noqulay.
Ikkalasi birga — mijoz uchun qulaylik, robot uchun toʻliq indeksatsiya.

---

## 18. PDF: brauzerning "Save as PDF" imkoniyati, alohida kutubxona emas

**Qaror.** Kalkulyator natijasi `window.print()` va chop etish uslublari (`@media print`)
orqali PDF ga saqlanadi.

**Sabab.** `jsPDF`/`pdfmake` bundle'ga ~350 KB qoʻshadi va — eng muhimi — ularning
standart shriftlari kirill va oʻzbek lotin belgilarini (ʻ, ʼ, ч, ш) qoʻllab-quvvatlamaydi;
buning uchun alohida shrift faylini base64 qilib yuklash kerak boʻlardi, bu esa yana
~300 KB. Brauzerning chop etish oynasi esa sahifadagi shriftni oʻzi ishlatadi: matn
uch tilda ham toʻgʻri chiqadi, mobil qurilmalarda ham "PDF ga saqlash" mavjud.

---

## 19. Yandex xaritasi: vidjet iframe, JS API emas

**Qaror.** Doʻkonlar sahifasida `yandex.uz/map-widget/v1/` iframe ishlatiladi.

**Sabab.** JS API uchun API kalit kerak (va u domenga bogʻlanadi). Vidjet esa kalitsiz
ishlaydi, `loading="lazy"` bilan sahifa tezligiga taʼsir qilmaydi va marker hamda
"yoʻnalish qurish" tugmasini oʻzi beradi. Kalit talab qiladigan funksiyalar (geokodlash,
klasterlash) bu loyihada kerak emas. `NEXT_PUBLIC_YANDEX_MAPS_API_KEY` kelajak uchun
`.env.example` da qoldirildi.

---

## 20. Kalkulyator holati URL da, server holatida emas

**Qaror.** Barcha kiritmalar (xona shakli, oʻlchamlar, devor, eshik/deraza soni, zaxira,
tanlangan plitka) query-paramlarga yoziladi; sahifa server tarafda oʻsha paramlardan
qayta tiklanadi.

**Sabab.** Mijoz hisobni sotuvchiga yoki ustaga yuborishi kerak. Havola oʻzi hisobni
saqlagani uchun hech qanday baza yozuvi, sessiya yoki qisqartirilgan havola xizmati
kerak emas. Ulashilgan havolani ochgan odam aynan oʻsha hisobni koʻradi.

---

## 21. Admin panel — faqat oʻzbek tilida

**Qaror.** Ommaviy sayt uch tilda, boshqaruv paneli esa bitta tilda. Matnlar
`lib/admin/strings.ts` da — bitta obyektda, tarjima kerak boʻlsa shu fayl koʻchiriladi.

**Sabab.** Admin panelni 1–2 kishi ishlatadi. Uch tilga tarjima qilish ish hajmini
uch baravar oshiradi va har bir yangi tugma uchun uchta matn yozishni talab qiladi —
bu esa panelning rivojlanishini sekinlashtiradi. Ommaviy sayt boshqa masala: u yerda
til tanlovi biznes talabi.

---

## 22. Excel: `exceljs`, `xlsx` (SheetJS) emas

**Qaror.** `exceljs@4.4.0`.

**Sabab.** SheetJS npm registrida 0.18.5 da toʻxtab qolgan (loyiha oʻz CDN'iga
koʻchgan) va oʻsha versiyada ochiq zaifliklar bor — prototype pollution (CVE-2023-30533)
va ReDoS (CVE-2024-22363). Import faylini admin yuklaydi, ammo baribir tashqi fayl
parser'iga zaif kutubxona qoʻyish notoʻgʻri. `exceljs` faol qoʻllab-quvvatlanadi,
oʻqish va yozishni ham beradi (namuna fayl va xatolar eksporti uchun kerak).

---

## 23. Import atomar: butun mantiq bitta SQL funksiyasida

**Qaror.** `import_products` / `import_stock` — plpgsql funksiyalari; ilova faqat
tekshirilgan qatorlarni jsonb sifatida uzatadi.

**Sabab.** Supabase JS klientida tranzaksiya yoʻq. 500 qatorni bitta-bitta yozishda
tarmoq uzilsa, katalog yarim yangilangan holatda qoladi — narxlarning bir qismi eski,
bir qismi yangi. Funksiya ichida esa PostgreSQL tranzaksiyasi avtomatik: yoki hammasi,
yoki hech nima. Import oldidagi holat `import_logs.snapshot` ga yoziladi va bitta
tugma bilan qaytariladi.

**Tekshirildi.** Lokal PostgreSQL + PostgREST muhitida brauzer orqali: 3 qatorli fayl
(1 yangi, 1 yangilash, 1 xato) yuklandi, oldindan koʻrish toʻgʻri sonlarni koʻrsatdi,
yozildi va qaytarildi — mahsulot oʻchdi, oʻzgartirilgan narx tiklandi.

---

## 24. Telegram Mini App — alohida marshrut guruhida

**Qaror.** Ommaviy sahifalar `app/[locale]/(site)/` guruhiga koʻchirildi;
`/tg` esa guruhdan tashqarida qoldi.

**Sabab.** Mini App Telegram ilovasining ichida ochiladi va u yerda oʻz
navigatsiyasi bor. Sayt sarlavhasi, pastki menyusi va futeri kichik ekranda
faqat joy egallaydi va ikki xil navigatsiya chalkashlik tugʻdiradi. Marshrut
guruhi bu muammoni URL ni oʻzgartirmasdan hal qiladi: `[locale]/layout.tsx`
da faqat html qobigʻi va providerlar, sayt bezaklari esa `(site)/layout.tsx` da.

---

## 25. Webhook: sekret boʻlmasa — 503, ochiq ishlamaydi

**Qaror.** `TELEGRAM_WEBHOOK_SECRET` sozlanmagan boʻlsa, webhook marshruti
xizmatni umuman koʻrsatmaydi (503). Sekret notoʻgʻri boʻlsa — 401.

**Sabab.** Webhook manzili internetda ochiq turadi. Sekretsiz ishlatish
har kimga bot nomidan soxta xabar yuborish imkonini berardi. "Sozlanmagan
boʻlsa ishlamaydi" — "sozlanmagan boʻlsa hammaga ochiq" dan xavfsizroq
standart holat. Tekshirildi: sekretsiz va notoʻgʻri sekret bilan 401.

---

## 26. Metadata barcha soʻrovlarda bloklab yuboriladi (`htmlLimitedBots: /.*/`)

**Qaror.** Next 15 standart holatda metadata'ni oqim bilan yuboradi va u brauzerda
gidratatsiyadan keyin `<head>` ga koʻchadi. Biz uni barcha soʻrovlar uchun
bloklovchi rejimga qaytardik.

**Sabab.** Oqim rejimida `<meta name="description">` va `og:image` HTML ning
`<body>` qismida keladi. JavaScript ishlatmaydigan kraulerlar va ijtimoiy tarmoq
skraperlari (Telegram, Facebook) ularni umuman koʻrmaydi — havola ulashilganda
tavsif va rasm chiqmaydi. Tekshirildi: oʻzgarishdan oldin Googlebot va oddiy
brauzer uchun `head` da yoʻq edi, keyin — barchasi uchun bor. Qoʻshimcha kechikish
sezilarsiz, chunki metadata sahifaning oʻz maʼlumotlaridan tashqari soʻrov qilmaydi.

---

## 27. Rasmlar koʻrsatiladigan hajmga moslanadi

**Qaror.** `withGeneratedSize(url, maxWidth)` — bazadagi toʻliq oʻlchamli
havolani (1200×2400) katalog kartochkasi uchun 640 px ga, qidiruv roʻyxati
uchun 128 px ga qisqartiradi.

**Sabab.** SVG vektor boʻlgani uchun fayl hajmi deyarli oʻzgarmaydi, ammo
brauzer uni koʻrsatilgan oʻlchamda emas, `viewBox` boʻyicha rasterizatsiya
qiladi. 2400 px balandlikdagi rasmni 180 px joyga chizish sekin protsessorda
bekorga sarflangan vaqt.

Shu bilan birga: donadorlik filtri (`feTurbulence`) faqat 900 px gacha boʻlgan
rasmlarda qoʻllanadi va hover rasmi sensorli qurilmalarda umuman yuklanmaydi
(`can-hover` varianti) — katalogda rasm soʻrovlari 24 tadan 12 taga tushdi.

---

## 28. Mahsulot kartochkasi — server komponenti, "Yana yuklash" server action orqali

**Qaror.** `ProductCardView` dan `'use client'` olib tashlandi. Roʻyxat
`ProductGrid` (mijoz) ga `children` sifatida uzatiladi; keyingi partiya esa
`loadMoreProducts` server action'idan tayyor JSX koʻrinishida qaytadi.

**Sabab.** 24 ta kartochka mijoz komponenti boʻlganda ularning hammasi
gidratatsiya qilinardi. Endi sahifada faqat "Yana yuklash" tugmasi va filtrlar
tirik kod. Kartochka mantigʻi bitta joyda qoladi — birinchi sahifa va keyingi
partiyalar bir xil komponentdan render qilinadi.

---

## 29. Shriftlar — oʻzgaruvchan (variable), faqat `latin` va `cyrillic`

**Qaror.** `Inter` va `Manrope` ogʻirliklar roʻyxatisiz (variable) yuklanadi,
subsetlar `latin` + `cyrillic`, sarlavha shrifti `preload: false`.

**Sabab.** Alohida ogʻirliklar har biri uchun alohida fayl edi: bosh sahifada
5 ta shrift fayli ~200 KB. Oʻzgaruvchan variantda 3 ta fayl ~90 KB. Oʻzbek
lotinidagi `ʻ` va `ʼ` belgilari `latin` subsetida — `latin-ext` kerak emas.

---

## 30. E2E testlar prod build ustida, ikkita profilda

**Qaror.** Playwright `pnpm build && pnpm start` ustida ishlaydi va har bir
kritik oqim ikki profilda tekshiriladi: `Desktop Chrome` va `Pixel 7`.

**Sabab.** Dev serverdagi birinchi soʻrovdagi kompilyatsiya kechikishi testlarni
beqaror qiladi. Mobil profil esa shart: mijozlarning ~80% telefondan kiradi va
filtr u yerda butunlay boshqa komponentda (pastdan chiqadigan oyna) ochiladi —
desktopda oʻtgan test mobilda oʻtishini kafolatlamaydi.

**Ariza testidagi nuans.** Bazadagi himoya bitta IP dan 5 daqiqada 3 ta arizaga
ruxsat beradi. Testlar bir manzildan ishlagani uchun ketma-ket yuborishda
chegaraga tushish — toʻgʻri xatti-harakat, xato emas. Shuning uchun oqim testi
ikkala yakunni ham qabul qiladi, chegaraning oʻzi esa alohida test bilan
tasdiqlanadi (toʻrtinchi urinish albatta rad etilishi kerak).

---

## 31. Vercel freymvorki `vercel.json` da qotirilgan, region `fra1`

**Qaror.** Repo ildizida `vercel.json` bor va unda `"framework": "nextjs"`
hamda `"regions": ["fra1"]` yozilgan.

**Sabab.** Vercel loyihani import qilishda freymvorkni notoʻgʻri — `other` deb
belgilashi mumkin. U holda build muvaffaqiyatli tugasa ham, Vercel oxirida
statik natija kutib `public/` papkasini qidiradi va "No Output Directory named
public" xatosi bilan toʻxtaydi. Next.js natijani `.next/` ga yozadi, shu sabab
loyihada `public/` umuman yoʻq: favicon va `robots.txt` `app/icon.svg`,
`app/robots.ts` orqali beriladi. `vercel.json` panel sozlamasidan ustun
turadi — endi kim import qilsa ham preset toʻgʻri boʻladi.

**Region haqida.** Standart region `iad1` (Vashington) — Toshkentdan ~250 ms
RTT. `fra1` (Frankfurt) esa ~90 ms. Sahifalar server tarafda Supabase'dan
maʼlumot oladi, shu sabab bu farq har bir dinamik sahifada bevosita seziladi.
Supabase loyihasi ham Yevropa regionida tanlansa, ikkovi bir joyda boʻladi.
