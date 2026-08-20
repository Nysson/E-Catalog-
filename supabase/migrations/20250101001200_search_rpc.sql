-- ─────────────────────────────────────────────────────────────────────────────
-- Tezkor qidiruv (autocomplete): mahsulot, kolleksiya va brendlar birgalikda
-- ─────────────────────────────────────────────────────────────────────────────

-- Kolleksiya va brend nomlari boʻyicha trigram indekslari.
create index if not exists collections_name_trgm_idx
  on public.collections using gin ((public.translit(public.jsonb_all_text(name))) extensions.gin_trgm_ops);

create index if not exists brands_name_trgm_idx
  on public.brands using gin ((public.translit(name)) extensions.gin_trgm_ops);

create or replace function public.search_all(
  p_query text,
  p_limit int default 6
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_query    text := nullif(btrim(coalesce(p_query, '')), '');
  v_translit text;
  v_tsquery  tsquery;
  v_limit    int := least(greatest(coalesce(p_limit, 6), 1), 20);
begin
  if v_query is null then
    return jsonb_build_object(
      'query', '', 'products', '[]'::jsonb, 'collections', '[]'::jsonb,
      'brands', '[]'::jsonb, 'total', 0
    );
  end if;

  v_translit := public.translit(v_query);
  v_tsquery := websearch_to_tsquery('simple', v_translit);
  if v_tsquery::text = '' then
    v_tsquery := null;
  end if;

  return jsonb_build_object(
    'query', v_query,
    'products', coalesce((
      select jsonb_agg(card order by rank desc, sku)
      from (
        select
          jsonb_build_object(
            'sku', p.sku, 'slug', p.slug, 'name', p.name,
            'size', public.size_label(p.width_cm, p.height_cm),
            'price_per_sqm', case when p.price_visible then p.price_per_sqm end,
            'price_visible', p.price_visible,
            'stock_status', coalesce(s.status, 'yoq'::public.stock_status),
            'image', (
              select i.url from public.product_images i
              where i.product_id = p.id and i.type <> 'video'
              order by i.sort_order limit 1
            )
          ) as card,
          p.sku,
          (case
             when lower(p.sku) = lower(v_query) then 1000
             when p.sku ilike v_query || '%' then 500
             else 0
           end
           + case when v_tsquery is null then 0 else ts_rank(p.search_vector, v_tsquery) * 20 end
           + word_similarity(v_translit, p.search_text) * 10) as rank
        from public.products p
        left join public.product_stock_summary s on s.product_id = p.id
        where p.is_active
          and (
            (v_tsquery is not null and p.search_vector @@ v_tsquery)
            or p.search_text %> v_translit
            or p.sku ilike '%' || v_query || '%'
          )
        order by rank desc, p.view_count desc
        limit v_limit
      ) t
    ), '[]'::jsonb),
    'collections', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', c.slug, 'name', c.name, 'cover_image', c.cover_image,
        'product_count', (select count(*) from public.products p
                          where p.collection_id = c.id and p.is_active)
      ))
      from public.collections c
      where c.is_active
        -- Standart chegara (0.6) xato yozilgan nomlarni oʻtkazib yuboradi:
        -- "мараци" → "maratsi" va "marazzi" oʻrtasida oʻxshashlik 0.5.
        -- Kolleksiya va brendlar soni kam, shuning uchun aniq chegara qoʻyamiz.
        and word_similarity(v_translit, public.translit(public.jsonb_all_text(c.name))) > 0.42
      limit 4
    ), '[]'::jsonb),
    'brands', coalesce((
      select jsonb_agg(jsonb_build_object(
        'slug', b.slug, 'name', b.name, 'country', b.country,
        'product_count', (select count(*) from public.products p
                          where p.brand_id = b.id and p.is_active)
      ))
      from public.brands b
      where b.is_active
        and word_similarity(v_translit, public.translit(b.name)) > 0.42
      limit 4
    ), '[]'::jsonb),
    'total', (
      select count(*)
      from public.products p
      where p.is_active
        and (
          (v_tsquery is not null and p.search_vector @@ v_tsquery)
          or p.search_text %> v_translit
          or p.sku ilike '%' || v_query || '%'
        )
    )
  );
end;
$$;

comment on function public.search_all is
  'Tezkor qidiruv: mahsulot, kolleksiya va brendlar guruhlangan holda.';

revoke execute on function public.search_all(text, int) from public;
grant execute on function public.search_all(text, int) to anon, authenticated, service_role;
