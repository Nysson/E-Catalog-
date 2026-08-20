#!/usr/bin/env bash
# Migratsiyalarni lokal PostgreSQL da toza bazada tekshiradi.
#
# Talab: ishlab turgan PostgreSQL 16+ va `psql`. Supabase ning `auth` sxemasi
# taqlid qilinadi (faqat tekshiruv uchun — prod da uni Supabase oʻzi yaratadi).
#
#   PGHOST=/tmp PGPORT=5433 PGUSER=postgres ./scripts/db-local.sh
set -euo pipefail

DB_NAME="${DB_NAME:-stroydom_local}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

psql -v ON_ERROR_STOP=1 -q -d postgres -c "drop database if exists ${DB_NAME};"
psql -v ON_ERROR_STOP=1 -q -d postgres -c "create database ${DB_NAME};"

# Supabase muhitini taqlid qilish: auth sxemasi va standart rollar.
psql -v ON_ERROR_STOP=1 -q -d "${DB_NAME}" <<'SQL'
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
-- Supabase dagi haqiqiy taʼrif bilan bir xil: PostgREST 12 talablarni
-- `request.jwt.claims` (JSON) ichida beradi, eski versiyalar esa alohida GUC da.
create or replace function auth.uid() returns uuid language sql stable as
  $$ select coalesce(
       nullif(current_setting('request.jwt.claim.sub', true), ''),
       (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
     )::uuid $$;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
grant usage on schema public to anon, authenticated, service_role;

-- Storage sxemasi ham taqlid qilinadi: storage migratsiyasi tekshirilsin.
create schema if not exists storage;
create table if not exists storage.buckets (
  id text primary key, name text, public boolean,
  file_size_limit bigint, allowed_mime_types text[]
);
create table if not exists storage.objects (
  id uuid primary key, bucket_id text references storage.buckets (id), name text
);
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated, service_role;
SQL

for file in "${ROOT_DIR}"/supabase/migrations/*.sql; do
  echo "→ $(basename "${file}")"
  psql -v ON_ERROR_STOP=1 -q -d "${DB_NAME}" -f "${file}"
done

echo "→ seed.sql"
psql -v ON_ERROR_STOP=1 -q -d "${DB_NAME}" -f "${ROOT_DIR}/supabase/seed.sql"

echo "✓ Migratsiyalar va seed toza oʻtdi (${DB_NAME})"
