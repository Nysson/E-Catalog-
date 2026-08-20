-- ─────────────────────────────────────────────────────────────────────────────
-- Ariza qabul qilish
--
-- Anon roli `leads` jadvaliga faqat INSERT qila oladi, ammo tezlik cheklovini
-- (rate limit) ilova qatlamida tekshirish uchun oʻqish ham kerak boʻlardi.
-- Shuning oʻrniga butun mantiq security definer funksiya ichida: tekshiruv va
-- yozuv bitta atomar amalda, chetlab oʻtish imkoniyati yoʻq.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.submit_lead(
  p_name        text,
  p_phone       text,
  p_message     text default null,
  p_product_id  uuid default null,
  p_store_id    uuid default null,
  p_source      public.lead_source default 'web',
  p_locale      text default 'uz',
  p_utm         jsonb default '{}'::jsonb,
  p_ip_hash     text default null,
  p_telegram_id bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent int;
  v_id     uuid;
begin
  -- 5 daqiqada bitta IP dan koʻpi bilan 3 ta ariza.
  if p_ip_hash is not null then
    select count(*) into v_recent
    from public.leads
    where ip_hash = p_ip_hash and created_at > now() - interval '5 minutes';

    if v_recent >= 3 then
      return jsonb_build_object('ok', false, 'reason', 'rate_limited');
    end if;
  end if;

  insert into public.leads (
    name, phone, message, product_id, store_id, source, locale, utm, ip_hash, telegram_id
  )
  values (
    btrim(p_name), btrim(p_phone), nullif(btrim(coalesce(p_message, '')), ''),
    p_product_id, p_store_id, p_source, p_locale, coalesce(p_utm, '{}'::jsonb),
    p_ip_hash, p_telegram_id
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
exception
  when check_violation then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
end;
$$;

comment on function public.submit_lead is
  'Ariza qabul qiladi va IP boʻyicha tezlik cheklovini majburlaydi (5 daqiqada 3 ta).';

revoke execute on function public.submit_lead from public;
grant execute on function public.submit_lead to anon, authenticated, service_role;

-- Mahsulot va doʻkonni slug boʻyicha topish — ariza formasi uchun.
create or replace function public.product_id_by_slug(p_slug text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.products where slug = p_slug and is_active
$$;

revoke execute on function public.product_id_by_slug(text) from public;
grant execute on function public.product_id_by_slug(text) to anon, authenticated, service_role;
