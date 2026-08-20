-- ─────────────────────────────────────────────────────────────────────────────
-- Katalog qidiruvi: mahsulotlar + jami soni + fasetlar (filtr variantlari soni)
--
-- Nega bitta funksiya? Katalog sahifasiga har bir filtr uchun alohida COUNT
-- soʻrovi yuborish 10+ ta borish-kelish demak. Bu yerda bitta skanerdan
-- barcha hisob-kitob olinadi: har bir qator uchun har bir oʻlchov boʻyicha
-- moslik bayrogʻi hisoblanadi, fasetlar esa "oʻz oʻlchovidan tashqari barcha
-- filtrlar mos kelgan" qatorlar boʻyicha sanaladi — bu klassik faceted search
-- semantikasi (tanlangan filtr oʻz roʻyxatidagi variantlarni yoʻqotmaydi).
-- ─────────────────────────────────────────────────────────────────────────────

-- Oʻlcham yorligʻi: 60 va 120 → "60x120". Filtrda ham, qidiruvda ham kerak.
create or replace function public.size_label(p_width numeric, p_height numeric)
returns text
language sql
immutable
strict
parallel safe
as $$
  select concat(
    trim(trailing '.' from trim(trailing '0' from p_width::text)),
    'x',
    trim(trailing '.' from trim(trailing '0' from p_height::text))
  )
$$;

create or replace function public.catalog_search(
  p_query        text    default null,
  p_rooms        text[]  default null,
  p_categories   text[]  default null,
  p_sizes        text[]  default null,
  p_colors       text[]  default null,
  p_surfaces     text[]  default null,
  p_patterns     text[]  default null,
  p_brands       text[]  default null,
  p_countries    text[]  default null,
  p_collections  text[]  default null,
  p_price_min    numeric default null,
  p_price_max    numeric default null,
  p_frost        boolean default null,
  p_rectified    boolean default null,
  p_antislip     boolean default null,
  p_pei_min      int     default null,
  p_in_stock     boolean default false,
  p_sort         text    default 'ommabop',
  p_limit        int     default 24,
  p_offset       int     default 0
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_limit      int := least(greatest(coalesce(p_limit, 24), 1), 96);
  v_offset     int := greatest(coalesce(p_offset, 0), 0);
  v_query      text := nullif(btrim(coalesce(p_query, '')), '');
  v_translit   text;
  v_tsquery    tsquery;
  v_result     jsonb;
begin
  if v_query is not null then
    v_translit := public.translit(v_query);
    -- `websearch_to_tsquery` foydalanuvchi yozgan matnni xavfsiz talqin qiladi.
    v_tsquery := websearch_to_tsquery('simple', v_translit);
    if v_tsquery::text = '' then
      v_tsquery := null;
    end if;
  end if;

  with base as (
    select
      p.id, p.sku, p.slug, p.name, p.category, p.room_types, p.color_group,
      p.color_hex, p.pattern, p.surface, p.width_cm, p.height_cm,
      p.pei_class, p.frost_resistant, p.rectified, p.antislip_class,
      p.sqm_per_box, p.pcs_per_box, p.weight_per_box_kg, p.is_new, p.is_sale, p.price_visible,
      p.view_count, p.created_at,
      case when p.price_visible then p.price_per_sqm end as price_per_sqm,
      case when p.price_visible then p.price_per_box end as price_per_box,
      case when p.price_visible and p.is_sale then p.old_price_per_sqm end as old_price_per_sqm,
      b.slug as brand_slug, b.name as brand_name, b.country as brand_country,
      c.slug as collection_slug, c.name as collection_name,
      public.size_label(p.width_cm, p.height_cm) as size,
      coalesce(s.status, 'yoq'::public.stock_status) as stock_status,
      coalesce(s.total_qty_sqm, 0) as stock_qty,
      -- Har bir oʻlchov boʻyicha moslik bayrogʻi.
      (p_rooms       is null or p.room_types && p_rooms)                      as m_room,
      (p_categories  is null or p.category::text = any (p_categories))        as m_category,
      (p_sizes       is null or public.size_label(p.width_cm, p.height_cm) = any (p_sizes)) as m_size,
      (p_colors      is null or p.color_group && p_colors)                    as m_color,
      (p_surfaces    is null or p.surface::text = any (p_surfaces))           as m_surface,
      (p_patterns    is null or p.pattern = any (p_patterns))                 as m_pattern,
      (p_brands      is null or b.slug = any (p_brands))                      as m_brand,
      (p_countries   is null or b.country = any (p_countries))                as m_country,
      (p_collections is null or c.slug = any (p_collections))                 as m_collection,
      (
        (p_frost     is null or p.frost_resistant = p_frost) and
        (p_rectified is null or p.rectified = p_rectified) and
        (p_antislip  is null or (p.antislip_class is not null) = p_antislip) and
        (p_pei_min   is null or coalesce(p.pei_class, 0) >= p_pei_min)
      )                                                                       as m_flags,
      (
        -- Narx faqat koʻrinadigan mahsulotlar uchun filtrlanadi: narxi yopiq
        -- pozitsiya narx oraligʻi tanlanganda roʻyxatdan tushib qolmasligi kerak.
        (p_price_min is null or not p.price_visible or p.price_per_sqm >= p_price_min) and
        (p_price_max is null or not p.price_visible or p.price_per_sqm <= p_price_max)
      )                                                                       as m_price,
      -- Relevantlik: sotuvchi kod kiritganda aynan oʻsha mahsulot birinchi chiqishi shart.
      (
        case
          when v_query is null then 0
          when lower(p.sku) = lower(v_query) then 1000
          when p.sku ilike v_query || '%' then 500
          when p.sku ilike '%' || v_query || '%' then 250
          else 0
        end
        + case when v_tsquery is null then 0 else ts_rank(p.search_vector, v_tsquery) * 20 end
        + case when v_translit is null then 0 else word_similarity(v_translit, p.search_text) * 10 end
      )::numeric                                                              as rank
    from public.products p
    left join public.brands b on b.id = p.brand_id
    left join public.collections c on c.id = p.collection_id
    left join public.product_stock_summary s on s.product_id = p.id
    where p.is_active
      and (v_tsquery is null or p.search_vector @@ v_tsquery
           or p.search_text %> public.translit(v_query)
           or p.sku ilike '%' || v_query || '%')
      and (not coalesce(p_in_stock, false) or coalesce(s.status, 'yoq') in ('bor', 'kam'))
  ),
  matched as (
    select * from base
    where m_room and m_category and m_size and m_color and m_surface
      and m_pattern and m_brand and m_country and m_collection and m_flags and m_price
  ),
  page as (
    select m.*,
      (
        select coalesce(
          jsonb_agg(jsonb_build_object('url', i.url, 'alt', i.alt, 'type', i.type, 'blur', i.blur_data)
                    order by i.sort_order),
          '[]'::jsonb)
        from (
          select * from public.product_images pi
          where pi.product_id = m.id and pi.type <> 'video'
          order by pi.sort_order
          limit 2
        ) i
      ) as images
    from matched m
    order by
      -- Qidiruv soʻrovi boʻlsa, avval relevantlik, keyin tanlangan saralash.
      case when v_query is null then null else m.rank end desc nulls last,
      case when p_sort = 'arzon'  then m.price_per_sqm end asc nulls last,
      case when p_sort = 'qimmat' then m.price_per_sqm end desc nulls last,
      case when p_sort = 'yangi'  then m.created_at end desc nulls last,
      case when p_sort not in ('arzon', 'qimmat', 'yangi') then m.view_count end desc nulls last,
      m.sku asc
    limit v_limit offset v_offset
  ),
  page_ranked as (
    -- Saralash tartibi jsonb_agg da yoʻqolmasligi uchun raqamlab qoʻyamiz.
    select page.*, row_number() over () as rn from page
  )
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'limit', v_limit,
    'offset', v_offset,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', id, 'sku', sku, 'slug', slug, 'name', name,
        'category', category, 'size', size,
        'width_cm', width_cm, 'height_cm', height_cm,
        'surface', surface, 'color_hex', color_hex, 'pattern', pattern,
        'price_per_sqm', price_per_sqm, 'price_per_box', price_per_box,
        'old_price_per_sqm', old_price_per_sqm, 'price_visible', price_visible,
        'is_new', is_new, 'is_sale', is_sale,
        'brand_slug', brand_slug, 'brand_name', brand_name,
        'collection_slug', collection_slug, 'collection_name', collection_name,
        'stock_status', stock_status, 'stock_qty', stock_qty,
        'sqm_per_box', sqm_per_box,
        'weight_per_box_kg', weight_per_box_kg,
        'images', images
      ) order by rn)
      from page_ranked
    ), '[]'::jsonb),
    'facets', jsonb_build_object(
      'rooms', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select r as v, count(*) as n
          from base, unnest(base.room_types) as r
          where m_category and m_size and m_color and m_surface and m_pattern
            and m_brand and m_country and m_collection and m_flags and m_price
          group by r
        ) t
      ),
      'categories', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select category::text as v, count(*) as n from base
          where m_room and m_size and m_color and m_surface and m_pattern
            and m_brand and m_country and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'sizes', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select size as v, count(*) as n from base
          where m_room and m_category and m_color and m_surface and m_pattern
            and m_brand and m_country and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'colors', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select cg as v, count(*) as n
          from base, unnest(base.color_group) as cg
          where m_room and m_category and m_size and m_surface and m_pattern
            and m_brand and m_country and m_collection and m_flags and m_price
          group by cg
        ) t
      ),
      'surfaces', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select surface::text as v, count(*) as n from base
          where m_room and m_category and m_size and m_color and m_pattern
            and m_brand and m_country and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'patterns', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select pattern as v, count(*) as n from base
          where pattern is not null
            and m_room and m_category and m_size and m_color and m_surface
            and m_brand and m_country and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'brands', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'label', l, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select brand_slug as v, max(brand_name) as l, count(*) as n from base
          where brand_slug is not null
            and m_room and m_category and m_size and m_color and m_surface
            and m_pattern and m_country and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'countries', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select brand_country as v, count(*) as n from base
          where brand_country is not null
            and m_room and m_category and m_size and m_color and m_surface
            and m_pattern and m_brand and m_collection and m_flags and m_price
          group by 1
        ) t
      ),
      'collections', (
        select coalesce(jsonb_agg(jsonb_build_object('value', v, 'label', l, 'count', n) order by n desc, v), '[]'::jsonb)
        from (
          select collection_slug as v, (array_agg(collection_name))[1] as l, count(*) as n from base
          where collection_slug is not null
            and m_room and m_category and m_size and m_color and m_surface
            and m_pattern and m_brand and m_country and m_flags and m_price
          group by 1
        ) t
      ),
      'flags', (
        select jsonb_build_object(
          'frost',     count(*) filter (where frost_resistant),
          'rectified', count(*) filter (where rectified),
          'antislip',  count(*) filter (where antislip_class is not null),
          'in_stock',  count(*) filter (where stock_status in ('bor', 'kam'))
        )
        from base
        where m_room and m_category and m_size and m_color and m_surface
          and m_pattern and m_brand and m_country and m_collection and m_price
      ),
      'price', (
        select jsonb_build_object(
          'min', coalesce(min(price_per_sqm), 0),
          'max', coalesce(max(price_per_sqm), 0)
        )
        from base
        where price_visible
          and m_room and m_category and m_size and m_color and m_surface
          and m_pattern and m_brand and m_country and m_collection and m_flags
      )
    )
  ) into v_result;

  return v_result;
end;
$$;

comment on function public.catalog_search is
  'Katalog uchun yagona soʻrov: sahifalangan mahsulotlar, jami soni va fasetlar.';

revoke execute on function public.catalog_search from public;
grant execute on function public.catalog_search to anon, authenticated, service_role;
