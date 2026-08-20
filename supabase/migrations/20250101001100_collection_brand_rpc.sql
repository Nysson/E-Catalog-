-- ─────────────────────────────────────────────────────────────────────────────
-- Kolleksiya va brend sahifalari
-- ─────────────────────────────────────────────────────────────────────────────

/** Kolleksiyalar roʻyxati: har birida nechta faol mahsulot borligi bilan. */
create or replace function public.collections_list()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(item order by is_featured desc, sort_order), '[]'::jsonb)
  from (
    select
      c.is_featured, c.sort_order,
      jsonb_build_object(
        'slug', c.slug,
        'name', c.name,
        'description', c.description,
        'cover_image', c.cover_image,
        'country', c.country,
        'style', to_jsonb(c.style),
        'is_featured', c.is_featured,
        'brand_name', b.name,
        'brand_slug', b.slug,
        'product_count', count(p.id),
        'palette', coalesce(
          (select jsonb_agg(distinct p2.color_hex)
           from public.products p2
           where p2.collection_id = c.id and p2.is_active and p2.color_hex is not null),
          '[]'::jsonb
        ),
        'min_price', min(case when p.price_visible then p.price_per_sqm end)
      ) as item
    from public.collections c
    left join public.brands b on b.id = c.brand_id
    left join public.products p on p.collection_id = c.id and p.is_active
    where c.is_active
    group by c.id, b.name, b.slug
    having count(p.id) > 0
  ) t
$$;

/** Bitta kolleksiya: tavsif, ranglar palitrasi va barcha pozitsiyalari. */
create or replace function public.collection_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_collection public.collections%rowtype;
begin
  select * into v_collection from public.collections where slug = p_slug and is_active;
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'collection', jsonb_build_object(
      'slug', v_collection.slug,
      'name', v_collection.name,
      'description', v_collection.description,
      'cover_image', v_collection.cover_image,
      'country', v_collection.country,
      'style', to_jsonb(v_collection.style)
    ),
    'brand', (
      select jsonb_build_object('slug', b.slug, 'name', b.name, 'country', b.country)
      from public.brands b where b.id = v_collection.brand_id and b.is_active
    ),
    'palette', coalesce((
      select jsonb_agg(distinct p.color_hex)
      from public.products p
      where p.collection_id = v_collection.id and p.is_active and p.color_hex is not null
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(public.product_card_json(p.id) order by p.category, p.width_cm desc)
      from public.products p
      where p.collection_id = v_collection.id and p.is_active
    ), '[]'::jsonb)
  );
end;
$$;

/** Brendlar roʻyxati: mahsulot va kolleksiya sonlari bilan. */
create or replace function public.brands_list()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(item order by sort_order), '[]'::jsonb)
  from (
    select
      b.sort_order,
      jsonb_build_object(
        'slug', b.slug,
        'name', b.name,
        'country', b.country,
        'logo_url', b.logo_url,
        'description', b.description,
        'product_count', count(distinct p.id),
        'collection_count', count(distinct c.id)
      ) as item
    from public.brands b
    left join public.products p on p.brand_id = b.id and p.is_active
    left join public.collections c on c.brand_id = b.id and c.is_active
    where b.is_active
    group by b.id
  ) t
$$;

/** Bitta brend: tavsif, kolleksiyalari va ommabop pozitsiyalari. */
create or replace function public.brand_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_brand public.brands%rowtype;
begin
  select * into v_brand from public.brands where slug = p_slug and is_active;
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'brand', jsonb_build_object(
      'slug', v_brand.slug,
      'name', v_brand.name,
      'country', v_brand.country,
      'logo_url', v_brand.logo_url,
      'description', v_brand.description
    ),
    'collections', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', c.slug, 'name', c.name, 'cover_image', c.cover_image,
        'product_count', (select count(*) from public.products p
                          where p.collection_id = c.id and p.is_active)
      ) order by c.sort_order)
      from public.collections c
      where c.brand_id = v_brand.id and c.is_active
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(card)
      from (
        select public.product_card_json(p.id) as card
        from public.products p
        where p.brand_id = v_brand.id and p.is_active
        order by p.view_count desc, p.sku
        limit 8
      ) t
    ), '[]'::jsonb),
    'product_count', (select count(*) from public.products p
                      where p.brand_id = v_brand.id and p.is_active)
  );
end;
$$;

/** Statik generatsiya uchun slug roʻyxatlari. */
create or replace function public.all_collection_slugs()
returns table (slug text)
language sql stable security definer set search_path = public
as $$ select c.slug from public.collections c where c.is_active order by c.sort_order $$;

create or replace function public.all_brand_slugs()
returns table (slug text)
language sql stable security definer set search_path = public
as $$ select b.slug from public.brands b where b.is_active order by b.sort_order $$;

revoke execute on function public.collections_list() from public;
revoke execute on function public.collection_detail(text) from public;
revoke execute on function public.brands_list() from public;
revoke execute on function public.brand_detail(text) from public;
revoke execute on function public.all_collection_slugs() from public;
revoke execute on function public.all_brand_slugs() from public;

grant execute on function public.collections_list() to anon, authenticated, service_role;
grant execute on function public.collection_detail(text) to anon, authenticated, service_role;
grant execute on function public.brands_list() to anon, authenticated, service_role;
grant execute on function public.brand_detail(text) to anon, authenticated, service_role;
grant execute on function public.all_collection_slugs() to anon, authenticated, service_role;
grant execute on function public.all_brand_slugs() to anon, authenticated, service_role;
