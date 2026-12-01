import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { AddItemForm } from "@/components/add-item-form";
import { AdminItemList } from "@/components/admin-item-list";
import { ProfileForm } from "@/components/profile-form";
import { requireAdmin } from "@/lib/auth";
import { getLinkItems, getSiteSettings } from "@/lib/data";
import { isSupabaseAdminConfigured } from "@/lib/supabase";

export const metadata: Metadata = { title: "Admin" };

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();

  if (!isSupabaseAdminConfigured()) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <h1 className="mb-2 text-base font-semibold">
            Supabase belum terhubung
          </h1>
          <p>
            Isi <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>,{" "}
            <code>SUPABASE_SECRET_KEY</code>, dan <code>ADMIN_PASSWORD</code> di
            environment, lalu jalankan <code>supabase/schema.sql</code>.
          </p>
        </div>
      </main>
    );
  }

  let items;
  let settings;
  try {
    [items, settings] = await Promise.all([getLinkItems(), getSiteSettings()]);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Kesalahan tak dikenal.";
    const permissionIssue = /permission denied|izin database ditolak/i.test(
      message,
    );

    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <h1 className="mb-2 text-base font-semibold">Gagal memuat data</h1>
          <p>{message}</p>

          {permissionIssue ? (
            <div className="mt-4 space-y-2 rounded-xl bg-white/70 p-4">
              <p className="font-semibold">Cara memperbaiki</p>
              <p className="text-red-700/90">
                Tabel belum diberi izin akses. Buka SQL Editor Supabase, lalu
                jalankan file <code>supabase/fix-permissions.sql</code>, kemudian
                muat ulang halaman ini.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-red-700/80">
              Pastikan <code>supabase/schema.sql</code> sudah dijalankan dan
              environment Supabase benar.
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Biolink</h1>
          <p className="text-sm text-slate-500">
            Atur profil dan urutan konten halaman.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Lihat halaman
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>

      <div className="space-y-8">
        <ProfileForm settings={settings} />

        <AddItemForm />

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Urutan konten
            </h2>
            <span className="text-xs text-slate-400">
              {items.length} item · gunakan ↑↓ untuk mengubah urutan
            </span>
          </div>
          <AdminItemList items={items} />
        </section>
      </div>
    </main>
  );
}
