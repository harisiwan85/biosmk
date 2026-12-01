# Biolink

Aplikasi biolink sederhana: satu halaman publik berisi profil, teks, gambar, dan tombol tautan berwarna biru — semuanya diatur urutannya dari halaman admin.

- **Next.js 16** (App Router, Server Actions)
- **Supabase** untuk database Postgres dan penyimpanan gambar
- **Vercel** siap deploy

## Fitur

- Admin login dengan password (cookie sesi HttpOnly bertanda tangan HMAC).
- Tambah item berisi teks, URL, dan/atau gambar (PNG, JPG, WEBP, GIF, AVIF, maks. 4 MB).
- Ubah dan hapus item.
- Atur urutan item dengan tombol ↑ / ↓.
- Atur nama, bio, dan foto profil halaman.
- Halaman publik: tombol URL berwarna biru, gambar dan teks tampil sesuai urutan admin.

## 1. Siapkan Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor → New query**, salin seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu **Run**.
   Script ini membuat tabel `link_items`, `site_settings`, bucket storage `biolink` (public), mengaktifkan RLS, dan menambahkan policy **SELECT** untuk publishable key.
3. Buka **Project Settings → API Keys**, lalu catat:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `Publishable key` (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `Secret key` (`sb_secret_...`) → `SUPABASE_SECRET_KEY` (rahasia, hanya dipakai di server)

> Supabase versi lama memakai nama `anon key` dan `service_role key`. Keduanya masih didukung sebagai fallback (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`), jadi project lama tidak perlu diubah.

> Jangan pernah memakai **Secret key** di kode client. Aplikasi ini hanya memakainya di Server Component dan Server Action.

### Peran masing-masing key

| Key | Dipakai untuk | Aman di browser? |
| --- | --- | --- |
| Publishable key | Membaca item dan profil (SELECT sesuai RLS) | Ya |
| Secret key | Tambah/ubah/hapus item, upload & hapus gambar | Tidak, server saja |

## 2. Jalankan lokal

```bash
cp .env.example .env.local
# isi nilai di .env.local
npm install
npm run dev
```

Buka:

- Halaman publik: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> (diarahkan ke `/admin/login`)

Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
ADMIN_PASSWORD=password-pilihan-anda
AUTH_SECRET=string-acak-panjang
```

`AUTH_SECRET` dipakai untuk menandatangani cookie sesi. Jika kosong, aplikasi memakai `ADMIN_PASSWORD` sebagai fallback.

## 3. Deploy ke Vercel

1. Push folder ini ke repository GitHub.
2. Di [vercel.com/new](https://vercel.com/new), import repository tersebut.
3. Tambahkan environment variables yang sama seperti `.env.local` (Production, Preview, dan Development).
4. Deploy. Framework terdeteksi otomatis sebagai Next.js.

Setelah deploy, buka `https://nama-project.vercel.app/admin` untuk mulai mengisi konten.

## Struktur

```
src/
  app/
    page.tsx              # Halaman publik biolink
    actions.ts            # Server Actions (login, CRUD, urutan, profil)
    admin/
      page.tsx            # Dashboard admin
      login/page.tsx      # Login admin
  components/             # Form dan daftar item (client components)
  lib/
    auth.ts               # Sesi cookie admin
    data.ts               # Query baca via publishable key
    images.ts             # Upload/hapus gambar + validasi magic bytes
    supabase.ts           # Klien publik + klien secret (server-only)
    validation.ts         # Normalisasi URL dan teks
supabase/schema.sql       # Skema database, RLS policy, bucket storage
```

## Catatan keamanan

- Semua Server Action memeriksa sesi admin sebelum menulis data.
- RLS aktif pada kedua tabel. Policy hanya mengizinkan `SELECT` untuk publishable key; `INSERT`, `UPDATE`, dan `DELETE` hanya bisa lewat secret key di server.
- Bucket storage bersifat public hanya untuk membaca gambar; upload dan hapus dilakukan lewat secret key di server.
- Password admin dibandingkan dengan `timingSafeEqual`.
