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
