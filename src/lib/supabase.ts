import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const STORAGE_BUCKET = "biolink";

let cachedPublicClient: SupabaseClient | null = null;
let cachedAdminClient: SupabaseClient | null = null;

function getUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

/**
 * Dashboard Supabase terbaru memakai "Publishable key" (sb_publishable_...).
 * Nama lama "anon key" tetap didukung sebagai fallback.
 */
function getPublishableKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * "Secret key" (sb_secret_...) menggantikan "service_role key". Nama lama
 * tetap didukung agar project yang belum dimigrasi tidak rusak.
 */
export function getSecretKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

/** Cukup untuk membaca data publik halaman biolink. */
export function isSupabaseConfigured(): boolean {
  return Boolean(getUrl() && (getPublishableKey() ?? getSecretKey()));
}

/** Diperlukan untuk menulis data, upload, dan hapus gambar. */
export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getUrl() && getSecretKey());
}

function createSupabaseClient(key: string): SupabaseClient {
  return createClient(getUrl()!, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

/**
 * Klien baca publik. Memakai publishable key sehingga hanya bisa SELECT
 * sesuai policy RLS. Jika publishable key belum diisi, fallback ke secret
 * key (aman karena kode ini server-only).
 */
export function getSupabasePublic(): SupabaseClient {
  if (cachedPublicClient) return cachedPublicClient;

  const key = getPublishableKey() ?? getSecretKey();
  if (!getUrl() || !key) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di environment.",
    );
  }

  cachedPublicClient = createSupabaseClient(key);
  return cachedPublicClient;
}

/**
 * Klien tulis khusus server. Memakai secret key yang tidak pernah dikirim ke
 * browser, sehingga insert/update/delete dan upload storage aman.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const key = getSecretKey();
  if (!getUrl() || !key) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY di environment.",
    );
  }

  cachedAdminClient = createSupabaseClient(key);
  return cachedAdminClient;
}
