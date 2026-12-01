/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { getSiteSettings, getVisibleLinkItems } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { LinkItem, SiteSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

function descriptionFromSettings(settings: SiteSettings): string {
  const bio = settings.bio?.replace(/\s+/g, " ").trim();
  if (bio) {
    return bio.length > 160 ? `${bio.slice(0, 157)}…` : bio;
  }
  return `Kumpulan tautan dari ${settings.name}.`;
}

export async function generateMetadata(): Promise<Metadata> {
  // Metadata tetap tampil walau database bermasalah; pakai nilai default.
  if (!isSupabaseConfigured()) return {};

  let settings: SiteSettings;
  try {
    settings = await getSiteSettings();
  } catch {
    return {};
  }

  const title = settings.name;
  const description = descriptionFromSettings(settings);

  return {
    // absolute agar tidak ditambah suffix "· Biolink" dari template layout.
    title: { absolute: title },
    description,
    openGraph: {
      description,
      title,
      type: "profile",
      ...(settings.avatar_url
        ? { images: [{ alt: title, url: settings.avatar_url }] }
        : {}),
    },
    twitter: {
      card: "summary",
      description,
      title,
      ...(settings.avatar_url ? { images: [settings.avatar_url] } : {}),
    },
  };
}

function SetupNotice() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
      <h2 className="mb-2 text-base font-semibold">Supabase belum terhubung</h2>
      <p className="mb-3">
        Isi variabel environment berikut di <code>.env.local</code> lalu
        restart server:
      </p>
      <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs leading-relaxed text-slate-700">
        {`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
ADMIN_PASSWORD=...`}
      </pre>
      <p className="mt-3">
        Jalankan juga <code>supabase/schema.sql</code> di SQL Editor Supabase.
      </p>
    </div>
  );
}

function ItemCard({ item }: { item: LinkItem }) {
  const hasLink = Boolean(item.url);
  // Tombol URL tanpa teks tetap butuh label yang terbaca.
  const label = item.text ?? (hasLink ? "Buka tautan" : null);

  const content = (
    <>
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={label ?? "Gambar"}
          loading="lazy"
          className="max-h-72 w-full bg-slate-50 object-cover"
        />
      ) : null}

      {label ? (
        <p
          className={`px-4 py-3 text-center text-sm font-medium ${
            hasLink ? "text-white" : "text-slate-700"
          }`}
        >
          {label}
        </p>
      ) : null}
    </>
  );

  if (hasLink) {
    return (
      <a
        href={item.url!}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-2xl bg-blue-600 shadow-sm ring-1 ring-blue-700/10 transition hover:bg-blue-700 hover:shadow-md"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      {content}
    </div>
  );
}

export default async function HomePage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <SetupNotice />
      </main>
    );
  }

  let settings;
  let items;
  try {
    [settings, items] = await Promise.all([
      getSiteSettings(),
      getVisibleLinkItems(),
    ]);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Kesalahan tak dikenal.";
    const permissionIssue = /permission denied|izin database ditolak/i.test(
      message,
    );

    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <h2 className="mb-2 text-base font-semibold">Gagal memuat data</h2>
          <p>{message}</p>

          {permissionIssue ? (
            <div className="mt-4 space-y-2 rounded-xl bg-white/70 p-4">
              <p className="font-semibold">Cara memperbaiki</p>
              <p className="text-red-700/90">
                Tabel belum diberi izin akses. Buka SQL Editor Supabase, lalu
                jalankan file <code>supabase/fix-permissions.sql</code>.
              </p>
              <p className="text-red-700/90">
                Setelah itu muat ulang halaman ini.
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

  // Latar abu-abu berasal dari body global; kartu utama biolink diberi
  // latar putih sendiri agar terlihat terpisah.
  return (
    <main className="flex min-h-screen justify-center px-3 py-6 sm:px-4 sm:py-10">
      <div className="h-fit w-full max-w-lg rounded-3xl bg-white px-4 py-10 shadow-sm ring-1 ring-slate-200/70 sm:px-8">
        <header className="mb-8 flex flex-col items-center text-center">
          {settings.avatar_url ? (
            <img
              src={settings.avatar_url}
              alt={settings.name}
              className="mb-4 size-24 rounded-full bg-slate-100 object-cover shadow ring-4 ring-white"
            />
          ) : (
            <div className="mb-4 flex size-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white shadow ring-4 ring-white">
              {settings.name.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-xl font-bold text-slate-900">{settings.name}</h1>
          {settings.bio ? (
            <p className="mt-2 max-w-sm whitespace-pre-line text-sm text-slate-600">
              {settings.bio}
            </p>
          ) : null}
        </header>

        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
            Belum ada konten.
          </p>
        ) : (
          <div className="flex w-full flex-col gap-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
