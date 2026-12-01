-- Skema Biolink untuk Supabase.
-- Jalankan di Supabase Dashboard → SQL Editor → New query.
--
-- Model key yang dipakai:
--   • Publishable key (sb_publishable_...) → hanya membaca (SELECT) via RLS.
--   • Secret key (sb_secret_...)           → menulis data & upload gambar di server.
--
-- Jika tabel sudah terlanjur dibuat dan muncul "permission denied for table",
-- jalankan juga supabase/fix-permissions.sql.

create extension if not exists "pgcrypto";

-- Konten halaman: teks, tautan, dan/atau gambar dalam satu baris.
create table if not exists public.link_items (
  id uuid primary key default gen_random_uuid(),
  text text,
  url text,
  image_url text,
  position integer not null default 1,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- Untuk database yang dibuat sebelum kolom is_hidden ada.
alter table public.link_items
  add column if not exists is_hidden boolean not null default false;

create index if not exists link_items_position_idx
  on public.link_items (position, created_at);

-- Profil halaman (satu baris, id = 1).
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  name text not null default 'Biolink Saya',
  bio text,
  avatar_url text,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, name)
values (1, 'Biolink Saya')
on conflict (id) do nothing;

-- Izin akses. Project Supabase baru tidak otomatis memberi GRANT ke tabel
-- yang dibuat lewat SQL Editor, jadi bagian ini wajib ada.
grant usage on schema public to anon, authenticated, service_role;

grant select on public.link_items to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

grant all privileges on public.link_items to service_role;
grant all privileges on public.site_settings to service_role;

alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant all on tables to service_role;

-- RLS aktif: publishable key hanya boleh SELECT. Insert/update/delete hanya
-- lewat secret key di server (secret key melewati RLS).
alter table public.link_items enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "link_items_public_read" on public.link_items;
create policy "link_items_public_read"
  on public.link_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

-- Storage bucket untuk gambar. Public agar gambar bisa tampil di halaman.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'biolink',
  'biolink',
  true,
  4194304,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
