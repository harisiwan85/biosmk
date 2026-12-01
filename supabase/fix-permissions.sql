-- PERBAIKAN IZIN AKSES — jalankan sekali di Supabase SQL Editor.
--
-- Gejala: "permission denied for table site_settings" / "link_items"
-- Penyebab: tabel dibuat tanpa GRANT, sehingga publishable key (anon) dan
-- secret key (service_role) sama-sama tidak punya hak akses.
--
-- Script ini aman dijalankan berulang kali.

-- 0) Pastikan kolom is_hidden tersedia (untuk database versi lama).
alter table public.link_items
  add column if not exists is_hidden boolean not null default false;

-- 1) Akses ke schema public.
grant usage on schema public to anon, authenticated, service_role;

-- 2) Publishable key hanya boleh membaca.
grant select on public.link_items to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

-- 3) Secret key (server) boleh menulis.
grant all privileges on public.link_items to service_role;
grant all privileges on public.site_settings to service_role;

-- 4) Pastikan tabel baru berikutnya otomatis mendapat izin yang sama.
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant all on tables to service_role;

-- 5) RLS + policy baca publik (idempotent).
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
