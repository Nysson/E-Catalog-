# Stroy Dom — keramik plitka elektron katalogi

Toshkentdagi "Stroy Dom" plitka savdo markazi uchun namoyish (showcase) katalogi.
Onlayn toʻlov va savat **yoʻq**: maqsad — mijoz doʻkonga kelishdan oldin assortimentni
koʻrsin, kerakli miqdorni hisoblasin va aniq artikul (SKU) bilan kelsin yoki ariza qoldirsin.

## Texnologiyalar

| Qatlam                | Yechim                                                     |
| --------------------- | ---------------------------------------------------------- |
| Framework             | Next.js 15 (App Router, Server Components)                 |
| Til                   | TypeScript (`strict`, `noUncheckedIndexedAccess`)          |
| Styling               | Tailwind CSS v4 + CSS oʻzgaruvchilaridagi dizayn tokenlari |
| Koʻp tillilik         | next-intl — `/uz`, `/ru`, `/en`                            |
| Baza / Auth / Storage | Supabase (PostgreSQL + RLS)                                |
| Qidiruv               | PostgreSQL FTS (`tsvector` + `pg_trgm`)                    |
| Validatsiya           | Zod (server tarafda ham)                                   |
| Test                  | Vitest (unit) + Playwright (e2e)                           |
| Deploy                | Vercel + Supabase Cloud                                    |

Qabul qilingan qarorlar va sabablari — [`DECISIONS.md`](./DECISIONS.md).

## Ishga tushirish

```bash
pnpm install
cp .env.example .env.local   # qiymatlarni toʻldiring
pnpm dev                     # http://localhost:3000/uz
```

## Buyruqlar

```bash
pnpm dev         # dev server
pnpm build       # prod build
pnpm start       # prod serverni ishga tushirish
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint
pnpm test        # vitest (unit)
```

## Struktura

```
app/[locale]/     ommaviy sayt (uz | ru | en)
app/admin/        admin panel (til prefiksisiz, auth bilan himoyalangan)
app/api/          route handlerlar (qidiruv, telegram webhook, og-rasm)
components/       ui | layout | catalog | product | calculator | admin
lib/              supabase, stock, import, calc, search, seo, telegram
messages/         uz.json | ru.json | en.json
supabase/         migratsiyalar va seed
tests/            unit (vitest) va e2e (playwright)
```

## Muhit oʻzgaruvchilari

Toʻliq roʻyxat va izohlar — [`.env.example`](./.env.example).
`SUPABASE_SERVICE_ROLE_KEY` faqat server tarafda ishlatiladi va hech qachon
`NEXT_PUBLIC_` prefiksi bilan yozilmaydi.
