-- ─────────────────────────────────────────────────────────────────────────────
-- Ommaviy view'lar
--
-- Nega view? `price_visible = false` boʻlgan mahsulotning narxi hech qanday
-- yoʻl bilan tashqariga chiqmasligi kerak. Buni ilova qatlamida emas, bazada
-- hal qilamiz: anon roliga `products` jadvalining narx ustunlariga umuman
-- ruxsat berilmaydi, u faqat shu view orqali oʻqiydi.
-- ─────────────────────────────────────────────────────────────────────────────

create view public.products_public
with (security_barrier = true) as
select
  p.id,
  p.sku,
  p.slug,
  p.collection_id,
  p.brand_id,
  p.name,
  p.description,
  p.category,
  p.room_types,
  p.width_cm,
  p.height_cm,
  p.thickness_mm,
  p.surface,
  p.color_group,
  p.color_hex,
  p.pattern,
  p.pei_class,
  p.frost_resistant,
  p.rectified,
  p.antislip_class,
  p.pcs_per_box,
  p.sqm_per_box,
  p.weight_per_box_kg,
  case when p.price_visible then p.price_per_sqm end          as price_per_sqm,
  case when p.price_visible then p.price_per_box end          as price_per_box,
  case when p.price_visible and p.is_sale then p.old_price_per_sqm end as old_price_per_sqm,
  p.price_visible,
  p.is_new,
  p.is_sale,
  p.view_count,
  p.created_at,
  b.slug    as brand_slug,
  b.name    as brand_name,
  b.country as brand_country,
  c.slug    as collection_slug,
  c.name    as collection_name
from public.products p
left join public.brands b on b.id = p.brand_id
left join public.collections c on c.id = p.collection_id
where p.is_active;

comment on view public.products_public is
  'Anon rol uchun yagona mahsulot manbasi. price_visible = false boʻlsa narxlar null.';

-- Mahsulot rasmlari — faqat faol mahsulotlar uchun.
create view public.product_images_public
with (security_barrier = true) as
select i.id, i.product_id, i.url, i.alt, i.type, i.width, i.height, i.blur_data, i.sort_order
from public.product_images i
join public.products p on p.id = i.product_id and p.is_active;

-- Doʻkonlar boʻyicha qoldiq — mahsulot sahifasidagi "qaysi filialda bor" bloki.
create view public.stock_public
with (security_barrier = true) as
select
  s.product_id,
  s.store_id,
  st.slug as store_slug,
  st.name as store_name,
  s.qty_sqm,
  s.status
from public.stock s
join public.stores st on st.id = s.store_id and st.is_active
join public.products p on p.id = s.product_id and p.is_active;

-- Katalog kartochkasidagi yagona badge uchun jamlangan qoldiq.
create view public.product_stock_summary
with (security_barrier = true) as
select
  s.product_id,
  sum(s.qty_sqm)::numeric(12, 2) as total_qty_sqm,
  (case
     when bool_or(s.status = 'bor') then 'bor'
     when bool_or(s.status = 'kam') then 'kam'
     when bool_or(s.status = 'buyurtmaga') then 'buyurtmaga'
     else 'yoq'
   end)::public.stock_status as status
from public.stock s
join public.stores st on st.id = s.store_id and st.is_active
join public.products p on p.id = s.product_id and p.is_active
group by s.product_id;
