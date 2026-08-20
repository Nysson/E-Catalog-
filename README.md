# Stroy Dom — keramik plitka elektron katalogi

Toshkentdagi "Stroy Dom" plitka savdo markazi uchun namoyish (showcase) katalogi.
Onlayn toʻlov va savat **yoʻq**: maqsad — mijoz doʻkonga kelishdan oldin butun
assortimentni koʻrsin, kerakli miqdorni hisoblasin va aniq artikul (SKU) bilan
kelsin yoki ariza qoldirsin.

---

## Nima qiladi

| Boʻlim            | Manzil                                      | Qisqacha                                                    |
| ----------------- | ------------------------------------------- | ----------------------------------------------------------- |
| Bosh sahifa       | `/uz`                                       | Xona boʻyicha kirish, kalkulyatorga chaqiruv                |
| Katalog           | `/uz/katalog`                               | 11 ta filtr guruhi, har bir variant yonida mahsulotlar soni |
| Mahsulot          | `/uz/mahsulot/[slug]`                       | Galereya, qoldiq, ichki kalkulyator, kolleksiya bloki       |
| Kolleksiya        | `/uz/kolleksiya/[slug]`                     | Seriya sahifasi: pol + devor + dekor birga                  |
| Kalkulyator       | `/uz/kalkulyator`                           | Pol va devor maydoni, quti soni, ogʻirlik, summa            |
| Qidiruv           | `/uz/qidiruv`                               | Uch tilda, translit va xato yozilgan soʻrovlar bilan        |
| Doʻkonlar         | `/uz/dokonlar`                              | Xarita, ish vaqti, yoʻnalish                                |
| SEO landinglar    | `/uz/hammom-uchun-plitka` va 20 ta boshqasi | Har birida oʻz H1, matni va FAQ                             |
| Telegram Mini App | `/uz/tg`                                    | Telegram ichidagi soddalashtirilgan katalog                 |
| Boshqaruv paneli  | `/admin`                                    | Excel import, qoldiq, arizalar, rasm yuklash                |

---

## Texnologiyalar

| Qatlam                | Yechim                                                  |
| --------------------- | ------------------------------------------------------- |
| Framework             | Next.js 15 (App Router, Server Components)              |
| Til                   | TypeScript (`strict`, `noUncheckedIndexedAccess`)       |
| Styling               | Tailwind CSS v4, dizayn tokenlari CSS oʻzgaruvchilarida |
| Koʻp tillilik         | next-intl — `/uz`, `/ru`, `/en`                         |
| Baza / Auth / Storage | Supabase (PostgreSQL + RLS)                             |
| Qidiruv               | PostgreSQL FTS (`tsvector`) + `pg_trgm`                 |
| Excel                 | ExcelJS (oʻqish, namuna fayl, eksport)                  |
| Telegram              | grammY (bot) + Telegram Web App SDK                     |
| Test                  | Vitest (68 unit) + Playwright (47 e2e)                  |
| Deploy                | Vercel + Supabase Cloud                                 |

Har bir texnik qaror va uning sababi — [`DECISIONS.md`](./DECISIONS.md) da (31 ta yozuv).

---

## Ishga tushirish

### 1. Kodni tayyorlash

```bash
pnpm install
cp .env.example .env.local
```

### 2. Supabase loyihasini yaratish

1. [supabase.com](https://supabase.com) da yangi loyiha oching (bepul tarif yetadi).
2. **Project Settings → API** boʻlimidan quyidagilarni `.env.local` ga koʻchiring:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (⚠️ faqat server uchun, `NEXT_PUBLIC_` prefiksisiz)

### 3. Bazani yaratish

Supabase CLI bilan:

```bash
npx supabase link --project-ref <loyiha-ref>
npx supabase db push        # migratsiyalar
npx supabase db seed        # namuna maʼlumot (60 mahsulot)
```

Yoki Supabase Studio → SQL Editor da `supabase/migrations/` fayllarini tartib
boʻyicha, soʻng `supabase/seed.sql` ni ishga tushiring.

### 4. Birinchi adminni yaratish

Supabase Studio → **Authentication → Users → Add user** (email + parol).
Soʻng SQL Editor da:

```sql
update public.profiles set role = 'admin' where email = 'siz@example.com';
```

Endi `/admin/kirish` orqali kirishingiz mumkin.

### 5. Ishga tushirish

```bash
pnpm dev      # http://localhost:3000/uz
```

---

## Telegram (ixtiyoriy)

1. [@BotFather](https://t.me/BotFather) dan bot yarating va tokenni oling.
2. `.env.local` ga yozing:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_WEBHOOK_SECRET` — oʻzingiz oʻylab topgan 32+ belgili satr
   - `TELEGRAM_ADMIN_CHAT_ID` — yangi arizalar tushadigan chat/guruh
3. Saytni deploy qilgach:

```bash
pnpm telegram:set     # webhookni oʻrnatadi
pnpm telegram:info    # holatini tekshiradi
```

Webhook `TELEGRAM_WEBHOOK_SECRET` boʻlmasa umuman ishlamaydi (503) — bu ataylab
shunday: himoyasiz ishlagandan koʻra ishlamagani xavfsizroq.

---

## Deploy (Vercel)

1. Repositoriyani Vercel ga ulang (**Add New → Project → Import**).
2. **Framework Preset** albatta `Next.js` boʻlsin. Vercel uni baʼzida `Other`
   deb aniqlaydi — u holda build oʻtsa ham oxirida
   `No Output Directory named "public" found` xatosi chiqadi. Repodagi
   `vercel.json` buni oldini oladi, ammo loyiha undan oldin yaratilgan boʻlsa,
   **Settings → Build & Deployment → Framework Preset** dan qoʻlda toʻgʻrilang
   va qayta deploy qiling.
3. Build va Output sozlamalari standart holicha qoladi: `pnpm build`, chiqish
   papkasi `.next`. Loyihada `public/` papkasi yoʻq va kerak ham emas —
   favicon `app/icon.svg`, `robots.txt` esa `app/robots.ts` orqali beriladi.
4. **Environment Variables** boʻlimiga `.env.example` dagi barcha qiymatlarni
   koʻchiring. Eng kami — saytning ishga tushishi uchun shu uchtasi shart:

   | Oʻzgaruvchi                     | Izoh                                                   |
   | ------------------------------- | ------------------------------------------------------ |
   | `NEXT_PUBLIC_SITE_URL`          | Ommaviy domen, oxirida `/` siz (`https://stroydom.uz`) |
   | `NEXT_PUBLIC_SUPABASE_URL`      | Supabase → Project Settings → API                      |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Oʻsha yerdan                                           |
   | `SUPABASE_SERVICE_ROLE_KEY`     | Admin panel va Excel import uchun shart                |

   Telegram va Yandex kalitlari boʻsh qolsa, sayt ishlaydi — faqat oʻsha
   funksiyalar oʻchiq boʻladi.

5. `NEXT_PUBLIC_SUPABASE_URL` ni qoʻshgandan **keyin** qayta deploy qiling:
   `next.config.ts` rasm hostini shu qiymatdan build vaqtida oʻqiydi, shu sabab
   keyin qoʻshilgan qiymat eski buildga taʼsir qilmaydi.

Mahsulot va kolleksiya sahifalari ISR bilan ishlaydi (`revalidate: 3600`) —
narx yoki qoldiq oʻzgarganda sahifa bir soat ichida yangilanadi.

---

## Buyruqlar

```bash
pnpm dev            # dev server
pnpm build          # prod build
pnpm start          # prod serverni ishga tushirish
pnpm typecheck      # tsc --noEmit
pnpm lint           # eslint
pnpm format         # prettier --write
pnpm test           # vitest (unit)
pnpm test:e2e       # playwright (e2e)
pnpm test:all       # ikkalasi
pnpm db:types       # Supabase tiplarini yangilash (Docker talab qiladi)
pnpm telegram:set   # Telegram webhookni oʻrnatish
```

Docker boʻlmasa, tiplarni faqat `psql` bilan ham yangilash mumkin:

```bash
DB_NAME=<baza> node scripts/gen-db-types.mjs
```

Migratsiyalarni lokal PostgreSQL da tekshirish:

```bash
PGHOST=/tmp PGPORT=5433 PGUSER=postgres ./scripts/db-local.sh
```

---

## Struktura

```
app/
  [locale]/
    layout.tsx           html qobigʻi, shriftlar, providerlar
    (site)/              ommaviy sayt (sarlavha, futer, mobil menyu)
      page.tsx           bosh sahifa
      katalog/ mahsulot/ kolleksiya/ brend/ kalkulyator/ dokonlar/ aloqa/ qidiruv/
      (seo)/[landing]/   SEO landing sahifalari
    tg/                  Telegram Mini App (sayt navigatsiyasisiz)
  admin/                 boshqaruv paneli (til prefiksisiz, auth bilan)
  api/                   katalog, qidiruv, og-rasm, tile-image, telegram webhook
  actions/               server action'lar (ariza, katalog)
components/              ui | layout | catalog | product | calculator | search | admin | telegram
lib/
  catalog/               filtrlar, soʻrovlar, sxemalar
  calc/                  kalkulyatorning sof funksiyalari
  import/                Excel ustunlari, validatsiya, workbook
  images/                plitka rasm generatori
  seo/                   JSON-LD, landinglar, OG havolalar
  supabase/              klientlar, tiplar, middleware
  telegram/              bot va bildirishnomalar
messages/                uz.json | ru.json | en.json
supabase/migrations/     14 ta migratsiya + seed.sql
tests/unit/ tests/e2e/
```

---

## Sifat nazorati

Har bir bosqichdan keyin `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm test`
toza oʻtishi tekshirilgan.

**Lighthouse (desktop, prod build):**

| Sahifa      | Performance | A11y | SEO | Best practices |
| ----------- | ----------- | ---- | --- | -------------- |
| Bosh sahifa | 99          | 100  | 100 | 100            |
| Katalog     | 99          | 100  | 100 | 100            |
| Mahsulot    | 99          | 100  | 100 | 100            |
| Kalkulyator | 99          | 100  | 100 | 100            |
| Landing     | 99          | 100  | 100 | 100            |

Mobil profilda (sekin 4G + 4× protsessor sekinlashuvi) natija 83–92 oraligʻida;
oʻlchov CDN'siz lokal serverda olingan, prod da Vercel edge keshi bilan bu
koʻrsatkich yaxshiroq boʻladi.

**Testlar:** 68 unit (kalkulyator, formatlash, import validatsiyasi, Excel
round-trip, rasm generatori, tarjima kalitlari) va 47 e2e (katalog filtrlari,
mahsulot sahifasi, kalkulyator, qidiruv, ariza, admin himoyasi) — desktop va
mobil profillarda.

---

## Real maʼlumotga oʻtish

Loyiha namuna maʼlumot bilan keladi (6 brend, 12 kolleksiya, 60 mahsulot).
Real assortimentga oʻtish tartibi:

1. `/admin/import` → **Namunani yuklab olish** → Excel'ni toʻldirish.
2. Faylni yuklash → oldindan koʻrishda nechta yangi/yangilanadi/xato ekanini koʻrish.
3. Tasdiqlash. Xato boʻlsa — bitta tugma bilan qaytarish mumkin.
4. `/admin/rasmlar` → rasmlarni tashlash. Fayl nomi artikulga teng boʻlsa
   (`CW-60120-MAT1.jpg`), rasm avtomatik biriktiriladi.
5. `/admin/qoldiq` → qoldiqni Excel bilan yoki qoʻlda yangilash.

**Rasmlar haqida.** Rasm yuklanmagan pozitsiyalarda plitkaning rangi va naqshi
asosida generatsiya qilingan tasvir koʻrsatiladi — katalog hech qachon "singan
rasm" bilan turmaydi. Ammo plitka savdosida sifat 70% rasmga bogʻliq: zavodning
oq fondagi suratidan koʻra oʻz zalingizda yotqizilgan plitkaning interyer
surati ancha yaxshi sotadi.
