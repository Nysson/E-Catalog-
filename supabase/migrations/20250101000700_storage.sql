-- ─────────────────────────────────────────────────────────────────────────────
-- Storage: mahsulot rasmlari uchun bucket va uning siyosatlari
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'products',
  'products',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Rasmlar ommaviy oʻqiladi (katalog ochiq), yozish faqat adminda.
drop policy if exists "products_bucket_public_read" on storage.objects;
create policy "products_bucket_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'products');

drop policy if exists "products_bucket_admin_write" on storage.objects;
create policy "products_bucket_admin_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'products' and public.is_admin())
  with check (bucket_id = 'products' and public.is_admin());
