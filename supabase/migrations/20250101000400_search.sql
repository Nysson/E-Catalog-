-- ─────────────────────────────────────────────────────────────────────────────
-- Qidiruv: denormallashtirilgan matn, triggerlar va indekslar
-- ─────────────────────────────────────────────────────────────────────────────

-- Mahsulot uchun qidiruv matnini yigʻadi. Uch tildagi nomlar, artikul,
-- kategoriya/sirt/rang/naqsh sinonimlari, oʻlcham variantlari va translit.
create or replace function public.build_product_search_text(
  p_name          jsonb,
  p_sku           text,
  p_category      text,
  p_surface       text,
  p_room_types    text[],
  p_color_group   text[],
  p_pattern       text,
  p_width_cm      numeric,
  p_height_cm     numeric,
  p_brand         text,
  p_collection    jsonb
)
returns text
language sql
immutable
parallel safe
as $$
  with parts as (
    select concat_ws(' ',
      public.jsonb_all_text(p_name),
      p_sku,
      replace(coalesce(p_sku, ''), '-', ' '),
      coalesce(p_brand, ''),
      public.jsonb_all_text(p_collection),
      public.category_terms(p_category),
      public.surface_terms(p_surface),
      public.pattern_terms(p_pattern),
      (select string_agg(public.color_terms(c), ' ') from unnest(coalesce(p_color_group, '{}')) as c),
      (select string_agg(public.room_terms(r), ' ') from unnest(coalesce(p_room_types, '{}')) as r),
      -- Oʻlchamni odamlar har xil yozadi: 60x120, 60х120 (kirill x), 60*120.
      concat(trim(trailing '.' from trim(trailing '0' from p_width_cm::text)), 'x',
             trim(trailing '.' from trim(trailing '0' from p_height_cm::text))),
      concat(trim(trailing '.' from trim(trailing '0' from p_width_cm::text)), 'х',
             trim(trailing '.' from trim(trailing '0' from p_height_cm::text))),
      concat(trim(trailing '.' from trim(trailing '0' from p_width_cm::text)), ' ',
             trim(trailing '.' from trim(trailing '0' from p_height_cm::text)))
    ) as raw
  )
  -- Asl matn ham, translit ham indeksga tushadi: "белый" va "beliy" bir xil topadi.
  select lower(raw) || ' ' || public.translit(raw) from parts
$$;

create or replace function public.products_refresh_search_text()
returns trigger
language plpgsql
as $$
declare
  v_brand      text;
  v_collection jsonb;
begin
  select b.name into v_brand from public.brands b where b.id = new.brand_id;
  select c.name into v_collection from public.collections c where c.id = new.collection_id;

  new.search_text := public.build_product_search_text(
    new.name, new.sku, new.category::text, new.surface::text,
    new.room_types, new.color_group, new.pattern,
    new.width_cm, new.height_cm, v_brand, v_collection
  );
  return new;
end;
$$;

create trigger products_search_text
  before insert or update on public.products
  for each row execute function public.products_refresh_search_text();

-- Brend yoki kolleksiya nomi oʻzgarsa, bogʻliq mahsulotlarning qidiruv matni
-- eskirib qoladi — ularni qayta hisoblashga majburlaymiz.
create or replace function public.refresh_dependent_products()
returns trigger
language plpgsql
as $$
begin
  if tg_table_name = 'brands' then
    update public.products set updated_at = now() where brand_id = new.id;
  elsif tg_table_name = 'collections' then
    update public.products set updated_at = now() where collection_id = new.id;
  end if;
  return new;
end;
$$;

create trigger brands_refresh_products
  after update of name on public.brands
  for each row execute function public.refresh_dependent_products();

create trigger collections_refresh_products
  after update of name on public.collections
  for each row execute function public.refresh_dependent_products();

-- `updated_at` avtomatik yangilanishi.
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger collections_set_updated_at before update on public.collections
  for each row execute function public.set_updated_at();
create trigger brands_set_updated_at before update on public.brands
  for each row execute function public.set_updated_at();
create trigger stores_set_updated_at before update on public.stores
  for each row execute function public.set_updated_at();
create trigger stock_set_updated_at before update on public.stock
  for each row execute function public.set_updated_at();
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ── Indekslar ───────────────────────────────────────────────────────────────
-- Full-text qidiruv.
create index products_search_vector_idx on public.products using gin (search_vector);
-- Xato yozilgan soʻrovlar uchun trigram ("karara" → "carrara").
create index products_search_trgm_idx
  on public.products using gin (search_text extensions.gin_trgm_ops);
create index products_sku_trgm_idx
  on public.products using gin (sku extensions.gin_trgm_ops);

-- Katalog filtrlari.
create index products_room_types_idx on public.products using gin (room_types);
create index products_color_group_idx on public.products using gin (color_group);
create index products_active_category_idx on public.products (category) where is_active;
create index products_active_surface_idx on public.products (surface) where is_active;
create index products_brand_idx on public.products (brand_id) where is_active;
create index products_collection_idx on public.products (collection_id) where is_active;
create index products_size_idx on public.products (width_cm, height_cm) where is_active;
create index products_price_idx on public.products (price_per_sqm)
  where is_active and price_visible;

-- Saralash.
create index products_created_at_idx on public.products (created_at desc) where is_active;
create index products_views_idx on public.products (view_count desc) where is_active;
create index products_new_idx on public.products (created_at desc) where is_active and is_new;

create index collections_featured_idx on public.collections (sort_order) where is_active;
create index collections_style_idx on public.collections using gin (style);
create index collections_brand_idx on public.collections (brand_id);

create index product_images_product_idx on public.product_images (product_id, sort_order);

create index stock_product_idx on public.stock (product_id);
create index stock_store_idx on public.stock (store_id);
create index stock_status_idx on public.stock (status);

create index leads_created_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status, created_at desc);
create index leads_ip_recent_idx on public.leads (ip_hash, created_at desc);

create index import_logs_created_idx on public.import_logs (created_at desc);
