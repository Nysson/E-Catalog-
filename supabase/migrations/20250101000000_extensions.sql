-- ─────────────────────────────────────────────────────────────────────────────
-- Kengaytmalar
-- ─────────────────────────────────────────────────────────────────────────────
-- Supabase da kengaytmalar odatda `extensions` sxemasida turadi, lokal
-- muhitda esa bu sxema boʻlmasligi mumkin — shuning uchun `if not exists`.
create schema if not exists extensions;

create extension if not exists "pgcrypto" with schema extensions;   -- gen_random_uuid()
create extension if not exists "pg_trgm" with schema extensions;    -- xato yozilgan soʻrovlar
create extension if not exists "btree_gin" with schema extensions;  -- aralash GIN indekslar

-- Kengaytma funksiyalari (similarity, gen_random_uuid) har qanday sxemadan
-- topilishi uchun search_path ni kengaytiramiz.
grant usage on schema extensions to public;
