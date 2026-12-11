-- =====================================================================
-- VYCTORY CMS — Supabase kurulum betiği
-- Supabase panelinde: SQL Editor → New query → bu dosyanın TAMAMINI
-- yapıştırın → RUN. Betik tekrar çalıştırılabilir (veri silmez).
-- =====================================================================

-- ---------- 1. Yönetici listesi ----------
-- Yönetici yetkisi bu tablodan gelir. Kullanıcı kendi metadata'sını
-- değiştirse bile buraya kendini ekleyemez (yazma politikası yok).
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "admins_read_self" on public.admins;
create policy "admins_read_self" on public.admins
  for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 2. Kategoriler ----------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,40}$'),
  name        text not null check (char_length(name) between 1 and 60),
  name_tr     text check (char_length(name_tr) <= 60),
  archive_col text check (archive_col in ('bilim','muhendislik','tarih','sanat','felsefe','cografya','makale','zaman')),
  art         text not null default 'book' check (art ~ '^[a-z]{2,20}$'),
  sort        int  not null default 100,
  created_at  timestamptz not null default now()
);

create table if not exists public.subcategories (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete cascade,
  slug        text not null check (slug ~ '^[a-z0-9][a-z0-9-]{0,40}$'),
  name        text not null check (char_length(name) between 1 and 60),
  sort        int  not null default 100,
  created_at  timestamptz not null default now(),
  unique (category_id, slug)
);

-- ---------- 3. İçerikler ----------
create table if not exists public.contents (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,80}$'),
  title          text not null check (char_length(title) between 1 and 200),
  summary        text check (char_length(summary) <= 500),
  body           text check (char_length(body) <= 30000),
  category_id    uuid not null references public.categories (id) on delete restrict,
  subcategory_id uuid references public.subcategories (id) on delete set null,
  content_type   text not null default 'Fotoğraf' check (char_length(content_type) between 1 and 40),
  date_label     text check (char_length(date_label) <= 60),
  year           int  check (year between -10000 and 2200),
  day            date,
  cover_path     text check (char_length(cover_path) <= 300),
  files          jsonb not null default '[]'::jsonb check (jsonb_typeof(files) = 'array' and jsonb_array_length(files) <= 20),
  source_url     text check (source_url is null or source_url ~* '^https?://[^\s<>"]+$'),
  rights         text check (char_length(rights) <= 1000),
  tags           text[] not null default '{}' check (cardinality(tags) <= 30),
  status         text not null default 'draft' check (status in ('draft','published')),
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists contents_status_idx on public.contents (status, published_at desc);
create index if not exists contents_category_idx on public.contents (category_id);

create or replace function public.contents_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.status = 'published' and ((tg_op = 'INSERT' and new.published_at is null)
                                  or (tg_op = 'UPDATE' and old.status is distinct from 'published')) then
    new.published_at := now();
  end if;
  return new;
end $$;
drop trigger if exists contents_touch on public.contents;
create trigger contents_touch before insert or update on public.contents
  for each row execute function public.contents_touch();

-- ---------- 4. Satır güvenliği (RLS) ----------
alter table public.categories    enable row level security;
alter table public.subcategories enable row level security;
alter table public.contents      enable row level security;

-- herkes kategorileri okuyabilir; yalnızca yönetici değiştirebilir
drop policy if exists "cat_read"  on public.categories;
drop policy if exists "cat_admin" on public.categories;
create policy "cat_read"  on public.categories for select to anon, authenticated using (true);
create policy "cat_admin" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "sub_read"  on public.subcategories;
drop policy if exists "sub_admin" on public.subcategories;
create policy "sub_read"  on public.subcategories for select to anon, authenticated using (true);
create policy "sub_admin" on public.subcategories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ziyaretçi yalnızca yayınlanmış içeriği görür; yönetici hepsini görür ve yönetir
drop policy if exists "content_read_published" on public.contents;
drop policy if exists "content_admin"          on public.contents;
create policy "content_read_published" on public.contents for select to anon, authenticated
  using (status = 'published' or public.is_admin());
create policy "content_admin" on public.contents for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ek koruma: ziyaretçi rolünün yazma yetkisi hiç yok
revoke insert, update, delete, truncate on public.categories, public.subcategories, public.contents from anon;

-- ---------- 5. Dosya deposu (Storage) ----------
-- Gizli alan: dosyalar herkese açık değildir. Ziyaretçi yalnızca
-- YAYINLANMIŞ bir içeriğe bağlı dosyanın geçici bağlantısını alabilir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vyctory', 'vyctory', false, 52428800, array[
  'image/jpeg','image/png','image/webp',
  'application/pdf',
  'video/mp4','video/webm',
  'model/gltf-binary','model/gltf+json','model/stl','model/obj'
])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.is_published_file(p_path text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.contents c
    where c.status = 'published'
      and (c.cover_path = p_path
           or c.files @> jsonb_build_array(jsonb_build_object('path', p_path)))
  );
$$;
revoke all on function public.is_published_file(text) from public;
grant execute on function public.is_published_file(text) to anon, authenticated;

drop policy if exists "vy_files_read_published" on storage.objects;
drop policy if exists "vy_files_admin"          on storage.objects;
create policy "vy_files_read_published" on storage.objects for select to anon, authenticated
  using (bucket_id = 'vyctory' and public.is_published_file(name));
create policy "vy_files_admin" on storage.objects for all to authenticated
  using (bucket_id = 'vyctory' and public.is_admin())
  with check (bucket_id = 'vyctory' and public.is_admin());

-- ---------- 5b. Yönetici araçları: kullanım takibi ve sahipsiz dosyalar ----------
create or replace function public.admin_usage()
returns json
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Yetkisiz' using errcode = '42501';
  end if;
  return json_build_object(
    'db_bytes',          pg_database_size(current_database()),
    'storage_bytes',     (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o),
    'storage_files',     (select count(*) from storage.objects o where o.bucket_id = 'vyctory'),
    'largest_file',      (select coalesce(max((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = 'vyctory'),
    'contents',          (select count(*) from public.contents),
    'published',         (select count(*) from public.contents where status = 'published')
  );
end $$;
revoke all on function public.admin_usage() from public, anon;
grant execute on function public.admin_usage() to authenticated;

-- Hiçbir içeriğe bağlı olmayan dosyalar (ör. yarıda kesilen bir yüklemeden kalan)
create or replace function public.admin_orphan_files()
returns table (name text, size bigint)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Yetkisiz' using errcode = '42501';
  end if;
  return query
    select o.name, coalesce((o.metadata->>'size')::bigint, 0)
    from storage.objects o
    where o.bucket_id = 'vyctory'
      and o.created_at < now() - interval '1 hour'
      and not exists (
        select 1 from public.contents c
        where c.cover_path = o.name
           or c.files @> jsonb_build_array(jsonb_build_object('path', o.name)));
end $$;
revoke all on function public.admin_orphan_files() from public, anon;
grant execute on function public.admin_orphan_files() to authenticated;

-- ---------- 6. İlk kategoriler ----------
insert into public.categories (slug, name, name_tr, archive_col, art, sort) values
  ('history',         'HISTORY',           'Tarih',              'tarih',       'column',    10),
  ('inventions',      'INVENTIONS',        'İcatlar',            null,          'bulb',      20),
  ('engineering',     'ENGINEERING',       'Mühendislik',        'muhendislik', 'blueprint', 30),
  ('science',         'SCIENCE',           'Bilim',              'bilim',       'telescope', 40),
  ('art-design',      'ART & DESIGN',      'Sanat ve Tasarım',   'sanat',       'screen',    50),
  ('books-pdf',       'BOOKS & PDF',       'Kitaplar ve PDF',    null,          'book',      60),
  ('3d-models',       '3D MODELS',         '3D Modeller',        null,          'printer',   70),
  ('video-animation', 'VIDEO & ANIMATION', 'Video ve Animasyon', null,          'reel',      80)
on conflict (slug) do nothing;

insert into public.subcategories (category_id, slug, name, sort)
select c.id, s.slug, s.name, s.sort
from public.categories c
join (values
  ('ataturk',        'Atatürk',            10),
  ('osmanli',        'Osmanlı',            20),
  ('antik-cag',      'Antik Çağ',          30),
  ('orta-cag',       'Orta Çağ',           40),
  ('modern-tarih',   'Modern Tarih',       50),
  ('belgeler-arsiv', 'Belgeler ve Arşiv',  60)
) as s (slug, name, sort) on true
where c.slug = 'history'
on conflict (category_id, slug) do nothing;

-- ---------- 7. İlk içerik (TASLAK) ----------
-- Fotoğrafı panelden yükleyip YAYINLA'ya basınca sitede görünür.
insert into public.contents (slug, title, summary, category_id, subcategory_id, content_type, status, tags)
select 'mustafa-kemal-ataturk', 'Mustafa Kemal Atatürk',
       'Türkiye Cumhuriyeti''nin kurucusu Mustafa Kemal Atatürk.',
       c.id, s.id, 'Fotoğraf', 'draft', array['Atatürk','Cumhuriyet']
from public.categories c
join public.subcategories s on s.category_id = c.id and s.slug = 'ataturk'
where c.slug = 'history'
on conflict (slug) do nothing;
