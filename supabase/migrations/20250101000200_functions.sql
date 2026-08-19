-- ─────────────────────────────────────────────────────────────────────────────
-- Yordamchi funksiyalar
-- Barchasi IMMUTABLE: generated ustunlar va indekslarda ishlatiladi.
-- ─────────────────────────────────────────────────────────────────────────────

-- Kirill va oʻzbek lotin belgilarini sodda lotin koʻrinishiga keltiradi.
-- Maqsad: "белый", "belyy", "oʻzbek", "o'zbek" — barchasi bir xil normallashsin.
create or replace function public.translit(input text)
returns text
language sql
immutable
strict
parallel safe
as $$
  -- Har bir almashtirish ikkala registrni ham aniq sanab oʻtadi: bazaning
  -- lokaliga (C yoki en_US.UTF-8) bogʻliq boʻlmasligi uchun `lower()` ga
  -- kirill belgilarida tayanilmaydi.
  select lower(
    translate(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(
      regexp_replace(input,
        '[жЖ]', 'j', 'g'),
        '[чЧ]', 'ch', 'g'),
        '[шШщЩ]', 'sh', 'g'),
        '[юЮ]', 'yu', 'g'),
        '[яЯ]', 'ya', 'g'),
        '[ёЁ]', 'yo', 'g'),
        '[цЦ]', 'ts', 'g'),
        '[хХ]', 'x', 'g'),
        '[ыЫ]', 'i', 'g'),
        '[эЭ]', 'e', 'g'),
        '[ъЪьЬ]', '', 'g'),
        '[ʻʼʹ‘’`]', '', 'g'),
        '''', '', 'g'),
        '\s+', ' ', 'g'),
      'абвгдезийклмнопрстуфгАБВГДЕЗИЙКЛМНОПРСТУФГ',
      'abvgdeziyklmnoprstufgabvgdeziyklmnoprstufg'
    )
  )
$$;

comment on function public.translit(text) is
  'Kirill/oʻzbek lotin matnini qidiruv uchun sodda lotin koʻrinishiga keltiradi.';

-- jsonb koʻp tilli qiymatdagi barcha tarjimalarni bitta matnga yigʻadi.
create or replace function public.jsonb_all_text(value jsonb)
returns text
language sql
immutable
parallel safe
as $$
  select coalesce(
    (select string_agg(t.value, ' ') from jsonb_each_text(coalesce(value, '{}'::jsonb)) as t),
    ''
  )
$$;

-- Rang kodining uch tildagi sinonimlari — qidiruvda "oq" = "белый" = "white".
create or replace function public.color_terms(code text)
returns text
language sql
immutable
strict
parallel safe
as $$
  select case code
    when 'oq'         then 'oq белый white oq-rang'
    when 'sut'        then 'sut молочный milk krem cream slonovaya'
    when 'bej'        then 'bej бежевый beige'
    when 'kulrang'    then 'kulrang серый grey gray seriy'
    when 'qora'       then 'qora чёрный черный black'
    when 'jigarrang'  then 'jigarrang коричневый brown korichneviy'
    when 'terrakota'  then 'terrakota терракотовый terracotta gishtrang'
    when 'kok'        then 'kok синий голубой blue siniy'
    when 'yashil'     then 'yashil зелёный зеленый green zeleniy'
    else coalesce(code, '')
  end
$$;

-- Naqsh kodining uch tildagi sinonimlari.
create or replace function public.pattern_terms(code text)
returns text
language sql
immutable
strict
parallel safe
as $$
  select case code
    when 'marmar'     then 'marmar мрамор marble mramor'
    when 'beton'      then 'beton бетон concrete cement'
    when 'yogoch'     then 'yogoch дерево wood derevo parket'
    when 'bir_rangli' then 'bir rangli однотонный solid odnotonniy'
    when 'geometrik'  then 'geometrik геометрия geometric geometriya'
    when 'tosh'       then 'tosh камень stone kamen travertin'
    when 'gisht'      then 'gisht кирпич brick kirpich metro'
    when 'gazlama'    then 'gazlama ткань fabric tkan'
    else coalesce(code, '')
  end
$$;

-- Xona turining uch tildagi sinonimlari.
create or replace function public.room_terms(code text)
returns text
language sql
immutable
strict
parallel safe
as $$
  select case code
    when 'hammom'    then 'hammom vannaxona ванная ванной bathroom sanuzel'
    when 'oshxona'   then 'oshxona кухня кухни kitchen fartuk'
    when 'zal'       then 'zal mehmonxona гостиная зал living room'
    when 'yotoqxona' then 'yotoqxona спальня bedroom'
    when 'tashqi'    then 'tashqi hovli улица терраса outdoor terrace ulitsa'
    when 'fasad'     then 'fasad фасад facade'
    else coalesce(code, '')
  end
$$;

-- Kategoriya sinonimlari (enum qiymati matn sifatida uzatiladi).
create or replace function public.category_terms(code text)
returns text
language sql
immutable
strict
parallel safe
as $$
  select case code
    when 'pol'              then 'pol напольная пол floor keramogranit'
    when 'devor'            then 'devor настенная стена wall'
    when 'pol_devor'        then 'pol devor универсальная universal'
    when 'dekor'            then 'dekor декор decor vstavka'
    when 'bordyur'          then 'bordyur бордюр border friz'
    when 'stupeni'          then 'stupeni ступени zinapoya step'
    when 'kerakli_mahsulot' then 'kerakli mahsulot сопутствующие zatirka kley'
    else coalesce(code, '')
  end
$$;

-- Sirt sinonimlari.
create or replace function public.surface_terms(code text)
returns text
language sql
immutable
strict
parallel safe
as $$
  select case code
    when 'mat'          then 'mat матовая matte'
    when 'glyans'       then 'glyans глянцевая glossy yaltiroq'
    when 'satin'        then 'satin сатинированная satin'
    when 'strukturali'  then 'strukturali структурная structured relyef'
    when 'lappato'      then 'lappato лаппато polirovannaya'
    when 'antislip'     then 'antislip антискользящая anti-slip protivoskolzyashchaya'
    else coalesce(code, '')
  end
$$;

-- `updated_at` ni avtomatik yangilash uchun umumiy trigger funksiyasi.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
