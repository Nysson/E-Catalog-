-- ─────────────────────────────────────────────────────────────────────────────
-- Xavfsizlik: RLS, rollar va imtiyozlar
--
-- Prinsip: anon rol hech bir jadvalga yozolmaydi, narx ustunlarini umuman
-- koʻrmaydi va faqat ommaviy view'lardan oʻqiydi. Yozish — faqat admin.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Rol tekshiruvchi funksiyalar ────────────────────────────────────────────
-- SECURITY DEFINER: profiles jadvalidagi RLS siyosati oʻzini oʻzi chaqirib
-- rekursiyaga tushmasligi uchun.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'manager')
  )
$$;

revoke execute on function public.is_admin() from public;
revoke execute on function public.is_staff() from public;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.is_staff() to authenticated, service_role;

-- ── RLS yoqish (istisnosiz barcha jadvallarda) ──────────────────────────────
alter table public.profiles       enable row level security;
alter table public.brands         enable row level security;
alter table public.collections    enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.stores         enable row level security;
alter table public.stock          enable row level security;
alter table public.leads          enable row level security;
alter table public.import_logs    enable row level security;

-- ── Imtiyozlarni nolga qaytarish ────────────────────────────────────────────
-- Supabase yangi jadvallarga anon/authenticated uchun standart imtiyoz beradi,
-- shuning uchun avval hammasini olib tashlaymiz va faqat kerakligini qaytaramiz.
revoke all on all tables in schema public from anon, authenticated;

-- ── Anon (saytga kirgan mijoz) ──────────────────────────────────────────────
-- Faqat ommaviy view'lardan oʻqish.
grant select on public.products_public       to anon, authenticated;
grant select on public.product_images_public to anon, authenticated;
grant select on public.stock_public          to anon, authenticated;
grant select on public.product_stock_summary to anon, authenticated;

-- Brend, kolleksiya va doʻkon jadvallarida maxfiy ustun yoʻq — toʻgʻridan-toʻgʻri
-- oʻqiladi, faol qatorlar RLS bilan cheklanadi.
grant select on public.brands      to anon, authenticated;
grant select on public.collections to anon, authenticated;
grant select on public.stores      to anon, authenticated;

-- Ariza qoldirish — yagona anonim yozish amali.
grant insert on public.leads to anon, authenticated;

-- ⚠️ `products` jadvalining oʻzi anon uchun butunlay yopiq: narx ustunlari
-- shu tufayli PostgREST orqali ham chiqib keta olmaydi.

-- ── Xodimlar uchun toʻliq oʻqish ────────────────────────────────────────────
grant select on public.products       to authenticated;
grant select on public.product_images to authenticated;
grant select on public.stock          to authenticated;
grant select on public.leads          to authenticated;
grant select on public.import_logs    to authenticated;
grant select on public.profiles       to authenticated;

grant insert, update, delete on
  public.products, public.product_images, public.collections, public.brands,
  public.stores, public.stock, public.leads, public.import_logs
  to authenticated;
grant update on public.profiles to authenticated;

-- service_role RLS ni chetlab oʻtadi (server tarafdagi import va webhook).
grant all on all tables in schema public to service_role;
grant usage on schema public to anon, authenticated, service_role;

-- ── Siyosatlar: katalog jadvallarini oʻqish ─────────────────────────────────
-- Anon view orqali oʻqigani uchun bu siyosatlar xodimlar sessiyasiga tegishli.
-- Anon uchun alohida siyosat: `is_staff()` ni chaqirmaydi, chunki anon roliga
-- bu funksiyaga EXECUTE berilmagan — aks holda har bir soʻrov xatoga uchraydi.
create policy brands_select_anon on public.brands
  for select to anon using (is_active);

create policy brands_select_auth on public.brands
  for select to authenticated using (is_active or public.is_staff());

create policy collections_select_anon on public.collections
  for select to anon using (is_active);

create policy collections_select_auth on public.collections
  for select to authenticated using (is_active or public.is_staff());

create policy stores_select_anon on public.stores
  for select to anon using (is_active);

create policy stores_select_auth on public.stores
  for select to authenticated using (is_active or public.is_staff());

create policy products_select_staff on public.products
  for select to authenticated
  using (public.is_staff());

create policy product_images_select_staff on public.product_images
  for select to authenticated
  using (public.is_staff());

create policy stock_select_staff on public.stock
  for select to authenticated
  using (public.is_staff());

-- ── Siyosatlar: yozish faqat admin uchun ────────────────────────────────────
create policy products_write_admin on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy product_images_write_admin on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy collections_write_admin on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy brands_write_admin on public.brands
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy stores_write_admin on public.stores
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Qoldiqni menejer ham yangilaydi (haftalik Excel yuklash).
create policy stock_write_staff on public.stock
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy import_logs_staff on public.import_logs
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ── Arizalar ────────────────────────────────────────────────────────────────
-- Anon faqat qoʻsha oladi; oʻqish, oʻzgartirish va oʻchirish — xodimlarda.
create policy leads_insert_anon on public.leads
  for insert to anon, authenticated with check (true);

create policy leads_select_staff on public.leads
  for select to authenticated using (public.is_staff());

create policy leads_update_staff on public.leads
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy leads_delete_admin on public.leads
  for delete to authenticated using (public.is_admin());

-- ── Profillar ───────────────────────────────────────────────────────────────
create policy profiles_select_self_or_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy profiles_update_admin on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Yangi roʻyxatdan oʻtgan foydalanuvchi uchun profil avtomatik yaratiladi.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
