-- ─────────────────────────────────────────────────────────────────────────────
-- Excel import: atomar yozish va qaytarish (rollback)
--
-- Supabase JS klientida tranzaksiya yoʻq: 500 qatorni bitta-bitta yozish
-- yarim yoʻlda uzilib qolishi mumkin. Shuning uchun butun import bitta
-- plpgsql funksiyasida bajariladi — yoki hammasi yoziladi, yoki hech nima.
-- Import oldidagi holat `import_logs.snapshot` ga yoziladi va uni bitta
-- amal bilan qaytarish mumkin.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.import_products(
  p_rows      jsonb,
  p_file_name text,
  p_errors    jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row       jsonb;
  v_sku       text;
  v_existing  public.products%rowtype;
  v_created   int := 0;
  v_updated   int := 0;
  v_snapshot  jsonb := '[]'::jsonb;
  v_log_id    uuid;
  v_slug      text;
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yoʻq' using errcode = '42501';
  end if;

  for v_row in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb))
  loop
    v_sku := btrim(v_row ->> 'sku');
    select * into v_existing from public.products where sku = v_sku;

    if found then
      -- Qaytarish uchun eski holatni saqlaymiz.
      v_snapshot := v_snapshot || jsonb_build_object(
        'action', 'update',
        'sku', v_sku,
        'before', to_jsonb(v_existing)
      );

      update public.products p set
        name              = coalesce(v_row -> 'name', p.name),
        description       = coalesce(v_row -> 'description', p.description),
        collection_id     = coalesce(
                              (select c.id from public.collections c
                               where c.slug = v_row ->> 'collection_slug'),
                              p.collection_id),
        brand_id          = coalesce(
                              (select b.id from public.brands b
                               where b.slug = v_row ->> 'brand_slug'),
                              p.brand_id),
        category          = coalesce((v_row ->> 'category')::public.product_category, p.category),
        room_types        = coalesce(
                              (select array_agg(value) from jsonb_array_elements_text(v_row -> 'room_types')),
                              p.room_types),
        width_cm          = coalesce((v_row ->> 'width_cm')::numeric, p.width_cm),
        height_cm         = coalesce((v_row ->> 'height_cm')::numeric, p.height_cm),
        thickness_mm      = coalesce((v_row ->> 'thickness_mm')::numeric, p.thickness_mm),
        surface           = coalesce((v_row ->> 'surface')::public.surface_type, p.surface),
        color_group       = coalesce(
                              (select array_agg(value) from jsonb_array_elements_text(v_row -> 'color_group')),
                              p.color_group),
        color_hex         = coalesce(v_row ->> 'color_hex', p.color_hex),
        pattern           = coalesce(v_row ->> 'pattern', p.pattern),
        pei_class         = coalesce((v_row ->> 'pei_class')::int, p.pei_class),
        frost_resistant   = coalesce((v_row ->> 'frost_resistant')::boolean, p.frost_resistant),
        rectified         = coalesce((v_row ->> 'rectified')::boolean, p.rectified),
        antislip_class    = coalesce(v_row ->> 'antislip_class', p.antislip_class),
        pcs_per_box       = coalesce((v_row ->> 'pcs_per_box')::numeric, p.pcs_per_box),
        sqm_per_box       = coalesce((v_row ->> 'sqm_per_box')::numeric, p.sqm_per_box),
        weight_per_box_kg = coalesce((v_row ->> 'weight_per_box_kg')::numeric, p.weight_per_box_kg),
        price_per_sqm     = coalesce((v_row ->> 'price_per_sqm')::numeric, p.price_per_sqm),
        price_per_box     = coalesce((v_row ->> 'price_per_box')::numeric, p.price_per_box),
        old_price_per_sqm = coalesce((v_row ->> 'old_price_per_sqm')::numeric, p.old_price_per_sqm),
        price_visible     = coalesce((v_row ->> 'price_visible')::boolean, p.price_visible),
        is_active         = coalesce((v_row ->> 'is_active')::boolean, p.is_active),
        is_new            = coalesce((v_row ->> 'is_new')::boolean, p.is_new),
        is_sale           = coalesce((v_row ->> 'is_sale')::boolean, p.is_sale)
      where p.sku = v_sku;

      v_updated := v_updated + 1;
    else
      -- Slug koʻrsatilmagan boʻlsa, artikuldan hosil qilamiz.
      v_slug := coalesce(
        nullif(btrim(coalesce(v_row ->> 'slug', '')), ''),
        lower(regexp_replace(v_sku, '[^a-zA-Z0-9]+', '-', 'g'))
      );

      insert into public.products (
        sku, slug, name, description, collection_id, brand_id, category, room_types,
        width_cm, height_cm, thickness_mm, surface, color_group, color_hex, pattern,
        pei_class, frost_resistant, rectified, antislip_class,
        pcs_per_box, sqm_per_box, weight_per_box_kg,
        price_per_sqm, price_per_box, old_price_per_sqm, price_visible,
        is_active, is_new, is_sale
      )
      values (
        v_sku,
        v_slug,
        v_row -> 'name',
        coalesce(v_row -> 'description', '{}'::jsonb),
        (select c.id from public.collections c where c.slug = v_row ->> 'collection_slug'),
        (select b.id from public.brands b where b.slug = v_row ->> 'brand_slug'),
        (v_row ->> 'category')::public.product_category,
        coalesce((select array_agg(value) from jsonb_array_elements_text(v_row -> 'room_types')), '{}'),
        (v_row ->> 'width_cm')::numeric,
        (v_row ->> 'height_cm')::numeric,
        (v_row ->> 'thickness_mm')::numeric,
        (v_row ->> 'surface')::public.surface_type,
        coalesce((select array_agg(value) from jsonb_array_elements_text(v_row -> 'color_group')), '{}'),
        v_row ->> 'color_hex',
        v_row ->> 'pattern',
        (v_row ->> 'pei_class')::int,
        coalesce((v_row ->> 'frost_resistant')::boolean, false),
        coalesce((v_row ->> 'rectified')::boolean, false),
        v_row ->> 'antislip_class',
        (v_row ->> 'pcs_per_box')::numeric,
        (v_row ->> 'sqm_per_box')::numeric,
        (v_row ->> 'weight_per_box_kg')::numeric,
        (v_row ->> 'price_per_sqm')::numeric,
        (v_row ->> 'price_per_box')::numeric,
        (v_row ->> 'old_price_per_sqm')::numeric,
        coalesce((v_row ->> 'price_visible')::boolean, true),
        coalesce((v_row ->> 'is_active')::boolean, true),
        coalesce((v_row ->> 'is_new')::boolean, false),
        coalesce((v_row ->> 'is_sale')::boolean, false)
      );

      v_snapshot := v_snapshot || jsonb_build_object('action', 'insert', 'sku', v_sku);
      v_created := v_created + 1;
    end if;
  end loop;

  insert into public.import_logs (
    file_name, kind, imported_by, rows_total, rows_ok, rows_failed, errors, snapshot
  )
  values (
    p_file_name, 'products', auth.uid(),
    jsonb_array_length(coalesce(p_rows, '[]'::jsonb)) + jsonb_array_length(coalesce(p_errors, '[]'::jsonb)),
    v_created + v_updated,
    jsonb_array_length(coalesce(p_errors, '[]'::jsonb)),
    coalesce(p_errors, '[]'::jsonb),
    v_snapshot
  )
  returning id into v_log_id;

  return jsonb_build_object('ok', true, 'created', v_created, 'updated', v_updated, 'log_id', v_log_id);
end;
$$;

create or replace function public.import_stock(
  p_rows      jsonb,
  p_file_name text,
  p_errors    jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row      jsonb;
  v_product  uuid;
  v_store    uuid;
  v_existing public.stock%rowtype;
  v_created  int := 0;
  v_updated  int := 0;
  v_snapshot jsonb := '[]'::jsonb;
  v_log_id   uuid;
begin
  if not public.is_staff() then
    raise exception 'Ruxsat yoʻq' using errcode = '42501';
  end if;

  for v_row in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb))
  loop
    select id into v_product from public.products where sku = btrim(v_row ->> 'sku');
    select id into v_store from public.stores where slug = btrim(v_row ->> 'store_slug');

    if v_product is null or v_store is null then
      continue;
    end if;

    select * into v_existing from public.stock
    where product_id = v_product and store_id = v_store;

    if found then
      v_snapshot := v_snapshot || jsonb_build_object(
        'action', 'update', 'product_id', v_product, 'store_id', v_store,
        'before', jsonb_build_object(
          'qty_sqm', v_existing.qty_sqm,
          'low_threshold', v_existing.low_threshold,
          'is_order_only', v_existing.is_order_only
        )
      );
      v_updated := v_updated + 1;
    else
      v_snapshot := v_snapshot || jsonb_build_object(
        'action', 'insert', 'product_id', v_product, 'store_id', v_store
      );
      v_created := v_created + 1;
    end if;

    insert into public.stock (product_id, store_id, qty_sqm, low_threshold, is_order_only)
    values (
      v_product, v_store,
      coalesce((v_row ->> 'qty_sqm')::numeric, 0),
      coalesce((v_row ->> 'low_threshold')::numeric, 20),
      coalesce((v_row ->> 'is_order_only')::boolean, false)
    )
    on conflict (product_id, store_id) do update set
      qty_sqm       = excluded.qty_sqm,
      low_threshold = excluded.low_threshold,
      is_order_only = excluded.is_order_only,
      updated_at    = now();
  end loop;

  insert into public.import_logs (
    file_name, kind, imported_by, rows_total, rows_ok, rows_failed, errors, snapshot
  )
  values (
    p_file_name, 'stock', auth.uid(),
    jsonb_array_length(coalesce(p_rows, '[]'::jsonb)) + jsonb_array_length(coalesce(p_errors, '[]'::jsonb)),
    v_created + v_updated,
    jsonb_array_length(coalesce(p_errors, '[]'::jsonb)),
    coalesce(p_errors, '[]'::jsonb),
    v_snapshot
  )
  returning id into v_log_id;

  return jsonb_build_object('ok', true, 'created', v_created, 'updated', v_updated, 'log_id', v_log_id);
end;
$$;

/** Importni qaytarish: yangi qoʻshilganlar oʻchiriladi, yangilanganlar tiklanadi. */
create or replace function public.rollback_import(p_log_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_log      public.import_logs%rowtype;
  v_entry    jsonb;
  v_before   jsonb;
  v_restored int := 0;
  v_deleted  int := 0;
begin
  if not public.is_admin() then
    raise exception 'Ruxsat yoʻq' using errcode = '42501';
  end if;

  select * into v_log from public.import_logs where id = p_log_id;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_log.rolled_back then
    return jsonb_build_object('ok', false, 'reason', 'already_rolled_back');
  end if;

  for v_entry in select * from jsonb_array_elements(v_log.snapshot)
  loop
    if v_log.kind = 'products' then
      if v_entry ->> 'action' = 'insert' then
        delete from public.products where sku = v_entry ->> 'sku';
        v_deleted := v_deleted + 1;
      else
        v_before := v_entry -> 'before';
        update public.products p set
          name              = v_before -> 'name',
          description       = v_before -> 'description',
          collection_id     = nullif(v_before ->> 'collection_id', '')::uuid,
          brand_id          = nullif(v_before ->> 'brand_id', '')::uuid,
          category          = (v_before ->> 'category')::public.product_category,
          room_types        = coalesce(
                                (select array_agg(value) from jsonb_array_elements_text(v_before -> 'room_types')),
                                '{}'),
          width_cm          = (v_before ->> 'width_cm')::numeric,
          height_cm         = (v_before ->> 'height_cm')::numeric,
          thickness_mm      = nullif(v_before ->> 'thickness_mm', '')::numeric,
          surface           = (v_before ->> 'surface')::public.surface_type,
          color_group       = coalesce(
                                (select array_agg(value) from jsonb_array_elements_text(v_before -> 'color_group')),
                                '{}'),
          color_hex         = nullif(v_before ->> 'color_hex', ''),
          pattern           = nullif(v_before ->> 'pattern', ''),
          pei_class         = nullif(v_before ->> 'pei_class', '')::int,
          frost_resistant   = (v_before ->> 'frost_resistant')::boolean,
          rectified         = (v_before ->> 'rectified')::boolean,
          antislip_class    = nullif(v_before ->> 'antislip_class', ''),
          pcs_per_box       = nullif(v_before ->> 'pcs_per_box', '')::numeric,
          sqm_per_box       = nullif(v_before ->> 'sqm_per_box', '')::numeric,
          weight_per_box_kg = nullif(v_before ->> 'weight_per_box_kg', '')::numeric,
          price_per_sqm     = nullif(v_before ->> 'price_per_sqm', '')::numeric,
          price_per_box     = nullif(v_before ->> 'price_per_box', '')::numeric,
          old_price_per_sqm = nullif(v_before ->> 'old_price_per_sqm', '')::numeric,
          price_visible     = (v_before ->> 'price_visible')::boolean,
          is_active         = (v_before ->> 'is_active')::boolean,
          is_new            = (v_before ->> 'is_new')::boolean,
          is_sale           = (v_before ->> 'is_sale')::boolean
        where p.sku = v_entry ->> 'sku';
        v_restored := v_restored + 1;
      end if;

    elsif v_log.kind = 'stock' then
      if v_entry ->> 'action' = 'insert' then
        delete from public.stock
        where product_id = (v_entry ->> 'product_id')::uuid
          and store_id = (v_entry ->> 'store_id')::uuid;
        v_deleted := v_deleted + 1;
      else
        v_before := v_entry -> 'before';
        update public.stock s set
          qty_sqm       = (v_before ->> 'qty_sqm')::numeric,
          low_threshold = (v_before ->> 'low_threshold')::numeric,
          is_order_only = (v_before ->> 'is_order_only')::boolean
        where s.product_id = (v_entry ->> 'product_id')::uuid
          and s.store_id = (v_entry ->> 'store_id')::uuid;
        v_restored := v_restored + 1;
      end if;
    end if;
  end loop;

  update public.import_logs set rolled_back = true where id = p_log_id;

  return jsonb_build_object('ok', true, 'restored', v_restored, 'deleted', v_deleted);
end;
$$;

revoke execute on function public.import_products(jsonb, text, jsonb) from public;
revoke execute on function public.import_stock(jsonb, text, jsonb) from public;
revoke execute on function public.rollback_import(uuid) from public;
grant execute on function public.import_products(jsonb, text, jsonb) to authenticated, service_role;
grant execute on function public.import_stock(jsonb, text, jsonb) to authenticated, service_role;
grant execute on function public.rollback_import(uuid) to authenticated, service_role;
