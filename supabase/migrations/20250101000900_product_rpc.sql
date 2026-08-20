-- ─────────────────────────────────────────────────────────────────────────────
-- Mahsulot sahifasi uchun yagona soʻrov
--
-- Sahifada beshta blok bor: mahsulotning oʻzi, rasmlar, doʻkonlar boʻyicha
-- qoldiq, kolleksiyaning qolgan pozitsiyalari va oʻxshash mahsulotlar.
-- Bularni alohida soʻrovlar bilan olish 5 ta borish-kelish demak; bitta
-- funksiya esa hammasini bitta tranzaksiyada yigʻadi.
-- ─────────────────────────────────────────────────────────────────────────────

-- Kartochka uchun umumiy jsonb koʻrinish (katalog kartochkasi bilan bir xil shakl).
create or replace function public.product_card_json(p_id uuid)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'id', p.id, 'sku', p.sku, 'slug', p.slug, 'name', p.name,
    'category', p.category, 'size', public.size_label(p.width_cm, p.height_cm),
    'width_cm', p.width_cm, 'height_cm', p.height_cm,
    'surface', p.surface, 'color_hex', p.color_hex, 'pattern', p.pattern,
    'price_per_sqm', case when p.price_visible then p.price_per_sqm end,
    'price_per_box', case when p.price_visible then p.price_per_box end,
    'old_price_per_sqm', case when p.price_visible and p.is_sale then p.old_price_per_sqm end,
    'price_visible', p.price_visible,
    'is_new', p.is_new, 'is_sale', p.is_sale,
    'brand_slug', b.slug, 'brand_name', b.name,
    'collection_slug', c.slug, 'collection_name', c.name,
    'stock_status', coalesce(s.status, 'yoq'::public.stock_status),
    'stock_qty', coalesce(s.total_qty_sqm, 0),
    'sqm_per_box', p.sqm_per_box,
    'weight_per_box_kg', p.weight_per_box_kg,
    'images', coalesce((
      select jsonb_agg(jsonb_build_object('url', i.url, 'alt', i.alt, 'type', i.type, 'blur', i.blur_data)
             order by i.sort_order)
      from (
        select * from public.product_images pi
        where pi.product_id = p.id and pi.type <> 'video'
        order by pi.sort_order limit 2
      ) i
    ), '[]'::jsonb)
  )
  from public.products p
  left join public.brands b on b.id = p.brand_id
  left join public.collections c on c.id = p.collection_id
  left join public.product_stock_summary s on s.product_id = p.id
  where p.id = p_id and p.is_active
$$;

create or replace function public.product_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_product public.products%rowtype;
  v_result  jsonb;
begin
  select * into v_product from public.products where slug = p_slug and is_active;

  if not found then
    return null;
  end if;

  select jsonb_build_object(
    'product', jsonb_build_object(
      'id', v_product.id,
      'sku', v_product.sku,
      'slug', v_product.slug,
      'name', v_product.name,
      'description', v_product.description,
      'category', v_product.category,
      'room_types', to_jsonb(v_product.room_types),
      'size', public.size_label(v_product.width_cm, v_product.height_cm),
      'width_cm', v_product.width_cm,
      'height_cm', v_product.height_cm,
      'thickness_mm', v_product.thickness_mm,
      'surface', v_product.surface,
      'color_group', to_jsonb(v_product.color_group),
      'color_hex', v_product.color_hex,
      'pattern', v_product.pattern,
      'pei_class', v_product.pei_class,
      'frost_resistant', v_product.frost_resistant,
      'rectified', v_product.rectified,
      'antislip_class', v_product.antislip_class,
      'pcs_per_box', v_product.pcs_per_box,
      'sqm_per_box', v_product.sqm_per_box,
      'weight_per_box_kg', v_product.weight_per_box_kg,
      -- Narx yopiq boʻlsa, hech qanday holatda qaytmaydi.
      'price_per_sqm', case when v_product.price_visible then v_product.price_per_sqm end,
      'price_per_box', case when v_product.price_visible then v_product.price_per_box end,
      'old_price_per_sqm',
        case when v_product.price_visible and v_product.is_sale then v_product.old_price_per_sqm end,
      'price_visible', v_product.price_visible,
      'is_new', v_product.is_new,
      'is_sale', v_product.is_sale,
      'created_at', v_product.created_at,
      'updated_at', v_product.updated_at
    ),
    'brand', (
      select jsonb_build_object('slug', b.slug, 'name', b.name, 'country', b.country,
                                'logo_url', b.logo_url, 'description', b.description)
      from public.brands b where b.id = v_product.brand_id and b.is_active
    ),
    'collection', (
      select jsonb_build_object('slug', c.slug, 'name', c.name, 'description', c.description,
                                'cover_image', c.cover_image, 'style', to_jsonb(c.style),
                                'country', c.country)
      from public.collections c where c.id = v_product.collection_id and c.is_active
    ),
    'images', coalesce((
      select jsonb_agg(jsonb_build_object(
        'url', i.url, 'alt', i.alt, 'type', i.type,
        'width', i.width, 'height', i.height, 'blur', i.blur_data
      ) order by i.sort_order)
      from public.product_images i where i.product_id = v_product.id
    ), '[]'::jsonb),
    -- Qaysi filialda nechta — mijozning eng koʻp beriladigan savoli.
    'stock', coalesce((
      select jsonb_agg(jsonb_build_object(
        'store_slug', st.slug, 'store_name', st.name,
        'address', st.address, 'phone', to_jsonb(st.phone),
        'qty_sqm', s.qty_sqm, 'status', s.status
      ) order by st.sort_order)
      from public.stock s
      join public.stores st on st.id = s.store_id and st.is_active
      where s.product_id = v_product.id
    ), '[]'::jsonb),
    -- Shu seriyaga mos keladigan qolgan pozitsiyalar: pol + devor + dekor.
    'collection_items', coalesce((
      select jsonb_agg(public.product_card_json(p.id) order by p.category, p.width_cm desc)
      from public.products p
      where p.collection_id = v_product.collection_id
        and p.id <> v_product.id
        and p.is_active
    ), '[]'::jsonb),
    -- Oʻxshashlar: bir xil oʻlcham yoki rang/naqsh, boshqa kolleksiyadan.
    'similar', coalesce((
      select jsonb_agg(card order by score desc, sku)
      from (
        select public.product_card_json(p.id) as card, p.sku,
          (case when p.width_cm = v_product.width_cm and p.height_cm = v_product.height_cm then 3 else 0 end
           + case when p.color_group && v_product.color_group then 2 else 0 end
           + case when p.pattern is not distinct from v_product.pattern then 2 else 0 end
           + case when p.category = v_product.category then 1 else 0 end) as score
        from public.products p
        where p.is_active
          and p.id <> v_product.id
          and coalesce(p.collection_id::text, '') <> coalesce(v_product.collection_id::text, '')
          and (
            (p.width_cm = v_product.width_cm and p.height_cm = v_product.height_cm)
            or p.color_group && v_product.color_group
            or p.pattern is not distinct from v_product.pattern
          )
        order by score desc, p.view_count desc
        limit 8
      ) t
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

comment on function public.product_detail is
  'Mahsulot sahifasi uchun toʻliq maʼlumot: mahsulot, rasmlar, qoldiq, kolleksiya va oʻxshashlar.';

-- Koʻrishlar hisoblagichi. Ommaboplik boʻyicha saralash shunga tayanadi.
create or replace function public.increment_product_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products set view_count = view_count + 1
  where slug = p_slug and is_active;
$$;

revoke execute on function public.product_detail(text) from public;
revoke execute on function public.increment_product_view(text) from public;
revoke execute on function public.product_card_json(uuid) from public;
grant execute on function public.product_detail(text) to anon, authenticated, service_role;
grant execute on function public.increment_product_view(text) to anon, authenticated, service_role;

-- Barcha mahsulot slug'lari — statik generatsiya (generateStaticParams) uchun.
create or replace function public.all_product_slugs()
returns table (slug text, updated_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select p.slug, p.updated_at from public.products p where p.is_active order by p.sku
$$;

revoke execute on function public.all_product_slugs() from public;
grant execute on function public.all_product_slugs() to anon, authenticated, service_role;
