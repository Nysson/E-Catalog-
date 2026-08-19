-- ─────────────────────────────────────────────────────────────────────────────
-- Enum tiplari
-- ─────────────────────────────────────────────────────────────────────────────

-- Mahsulot kategoriyasi. `pol_devor` — universal plitka (pol ham, devor ham).
create type public.product_category as enum (
  'pol',
  'devor',
  'pol_devor',
  'dekor',
  'bordyur',
  'stupeni',
  'kerakli_mahsulot'
);

-- Sirt turi.
create type public.surface_type as enum (
  'mat',
  'glyans',
  'satin',
  'strukturali',
  'lappato',
  'antislip'
);

-- Rasm turi. `tekstura` — yaqindan olingan sirt, `interyer` — yotqizilgan holat.
create type public.image_type as enum (
  'studiya',
  'interyer',
  'tekstura',
  'video'
);

-- Qoldiq holati — `stock.qty_sqm` va `low_threshold` asosida avtomatik hisoblanadi.
create type public.stock_status as enum (
  'bor',
  'kam',
  'yoq',
  'buyurtmaga'
);

create type public.lead_source as enum (
  'web',
  'telegram',
  'calculator'
);

create type public.lead_status as enum (
  'yangi',
  'aloqada',
  'yopilgan'
);

create type public.user_role as enum (
  'admin',
  'manager',
  'viewer'
);
