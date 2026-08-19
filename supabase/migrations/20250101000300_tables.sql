-- ─────────────────────────────────────────────────────────────────────────────
-- Jadvallar
-- Barcha koʻp tilli matnlar `jsonb`: {"uz": "...", "ru": "...", "en": "..."}
-- ─────────────────────────────────────────────────────────────────────────────

-- Slug uchun umumiy tekshiruv: faqat kichik harf, raqam va defis.
create domain public.slug as text
  check (value ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$');

-- ── Foydalanuvchi profillari ────────────────────────────────────────────────
-- Supabase `auth.users` bilan 1:1. Rol shu yerda saqlanadi — RLS shunga tayanadi.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        public.user_role not null default 'viewer',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Brendlar ────────────────────────────────────────────────────────────────
create table public.brands (
  id          uuid primary key default extensions.gen_random_uuid(),
  slug        public.slug not null unique,
  name        text not null,
  logo_url    text,
  country     text not null,
  description jsonb not null default '{}'::jsonb,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Kolleksiyalar (seriyalar) ───────────────────────────────────────────────
-- Plitka biznesida markaziy tushuncha: bitta seriya ichida pol, devor va dekor
-- bir-biriga rang va oʻlcham boʻyicha mos keladi.
create table public.collections (
  id          uuid primary key default extensions.gen_random_uuid(),
  slug        public.slug not null unique,
  name        jsonb not null,
  description jsonb not null default '{}'::jsonb,
  brand_id    uuid references public.brands (id) on delete set null,
  country     text,
  style       text[] not null default '{}',
  cover_image text,
  is_featured boolean not null default false,
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint collections_name_has_uz check (name ? 'uz')
);

-- ── Mahsulotlar (SKU) ───────────────────────────────────────────────────────
create table public.products (
  id                uuid primary key default extensions.gen_random_uuid(),
  sku               text not null unique,
  slug              public.slug not null unique,
  collection_id     uuid references public.collections (id) on delete set null,
  brand_id          uuid references public.brands (id) on delete set null,
  name              jsonb not null,
  description       jsonb not null default '{}'::jsonb,
  category          public.product_category not null,
  room_types        text[] not null default '{}',

  width_cm          numeric(6, 1) not null check (width_cm > 0),
  height_cm         numeric(6, 1) not null check (height_cm > 0),
  thickness_mm      numeric(5, 1) check (thickness_mm > 0),

  surface           public.surface_type not null,
  color_group       text[] not null default '{}',
  color_hex         text check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  pattern           text,

  pei_class         int check (pei_class between 1 and 5),
  frost_resistant   boolean not null default false,
  rectified         boolean not null default false,
  antislip_class    text,

  pcs_per_box       numeric(6, 2) check (pcs_per_box > 0),
  sqm_per_box       numeric(8, 4) check (sqm_per_box > 0),
  weight_per_box_kg numeric(7, 2) check (weight_per_box_kg > 0),

  price_per_sqm     numeric(12, 2) check (price_per_sqm >= 0),
  price_per_box     numeric(12, 2) check (price_per_box >= 0),
  old_price_per_sqm numeric(12, 2) check (old_price_per_sqm >= 0),
  -- ⚠️ Admin har bir mahsulot uchun narxni yoqadi/oʻchiradi.
  -- `false` boʻlsa narx hech qayerda, API javobida ham koʻrinmasligi shart.
  price_visible     boolean not null default true,

  is_active         boolean not null default true,
  is_new            boolean not null default false,
  is_sale           boolean not null default false,

  -- Qidiruv uchun denormallashtirilgan matn: mahsulotning oʻz maydonlari +
  -- brend va kolleksiya nomlari. Trigger orqali toʻldiriladi.
  search_text       text not null default '',
  search_vector     tsvector generated always as (
    to_tsvector('simple', coalesce(search_text, ''))
  ) stored,

  view_count        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint products_name_has_uz check (name ? 'uz'),
  constraint products_sale_needs_old_price
    check (not is_sale or old_price_per_sqm is not null)
);

comment on column public.products.price_visible is
  'false boʻlsa narx ommaviy view va API javoblarida null qaytadi.';
comment on column public.products.sqm_per_box is
  'Qutidagi m² — m² kalkulyatori uchun kritik maydon, boʻsh qoldirilmasin.';

-- ── Mahsulot rasmlari ───────────────────────────────────────────────────────
-- Har bir mahsulotda kamida ikki xil rasm boʻlishi kerak: toza tekstura va
-- interyerdagi koʻrinish (interyer rasmi sotadi).
create table public.product_images (
  id         uuid primary key default extensions.gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url        text not null,
  alt        jsonb not null default '{}'::jsonb,
  type       public.image_type not null default 'studiya',
  width      int,
  height     int,
  blur_data  text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ── Doʻkonlar ───────────────────────────────────────────────────────────────
create table public.stores (
  id             uuid primary key default extensions.gen_random_uuid(),
  slug           public.slug not null unique,
  name           jsonb not null,
  address        jsonb not null default '{}'::jsonb,
  phone          text[] not null default '{}',
  lat            numeric(9, 6),
  lng            numeric(9, 6),
  work_hours     jsonb not null default '{}'::jsonb,
  telegram_url   text,
  instagram_url  text,
  yandex_map_url text,
  cover_image    text,
  is_active      boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint stores_name_has_uz check (name ? 'uz')
);

-- ── Qoldiq ──────────────────────────────────────────────────────────────────
create table public.stock (
  id            uuid primary key default extensions.gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  store_id      uuid not null references public.stores (id) on delete cascade,
  qty_sqm       numeric(10, 2) not null default 0 check (qty_sqm >= 0),
  low_threshold numeric(10, 2) not null default 20 check (low_threshold >= 0),
  is_order_only boolean not null default false,
  -- Holat qoʻlda kiritilmaydi — miqdordan avtomatik kelib chiqadi.
  status        public.stock_status generated always as (
    case
      when is_order_only then 'buyurtmaga'::public.stock_status
      when qty_sqm <= 0 then 'yoq'::public.stock_status
      when qty_sqm <= low_threshold then 'kam'::public.stock_status
      else 'bor'::public.stock_status
    end
  ) stored,
  updated_at    timestamptz not null default now(),
  unique (product_id, store_id)
);

-- ── Arizalar ────────────────────────────────────────────────────────────────
create table public.leads (
  id           uuid primary key default extensions.gen_random_uuid(),
  name         text not null check (length(btrim(name)) between 2 and 100),
  phone        text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  message      text check (length(message) <= 1000),
  product_id   uuid references public.products (id) on delete set null,
  store_id     uuid references public.stores (id) on delete set null,
  source       public.lead_source not null default 'web',
  locale       text not null default 'uz' check (locale in ('uz', 'ru', 'en')),
  utm          jsonb not null default '{}'::jsonb,
  -- IP oʻzi saqlanmaydi: rate limiting uchun faqat xesh yetarli.
  ip_hash      text,
  telegram_id  bigint,
  status       public.lead_status not null default 'yangi',
  admin_note   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── Import jurnali ──────────────────────────────────────────────────────────
create table public.import_logs (
  id          uuid primary key default extensions.gen_random_uuid(),
  file_name   text not null,
  kind        text not null default 'products' check (kind in ('products', 'stock')),
  imported_by uuid references public.profiles (id) on delete set null,
  rows_total  int not null default 0,
  rows_ok     int not null default 0,
  rows_failed int not null default 0,
  errors      jsonb not null default '[]'::jsonb,
  -- Rollback uchun: import oldidagi qatorlar holati.
  snapshot    jsonb not null default '[]'::jsonb,
  rolled_back boolean not null default false,
  created_at  timestamptz not null default now()
);
