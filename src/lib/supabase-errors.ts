import "server-only";

/** Deteksi error izin Supabase agar pesannya bisa menuntun ke solusi. */
export function isPermissionError(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) return false;
  return (
    error.code === "42501" ||
    error.code === "PGRST301" ||
    /permission denied|row-level security|not authorized/i.test(
      error.message ?? "",
    )
  );
}

export function explainSupabaseError(
  action: string,
  error: { code?: string; message?: string } | null,
): Error {
  const message = error?.message ?? "Kesalahan tidak dikenal";

  if (isPermissionError(error)) {
    return new Error(
      `${action}: izin database ditolak (${message}). Jalankan supabase/fix-permissions.sql di Supabase SQL Editor, lalu muat ulang halaman.`,
    );
  }

  return new Error(`${action}: ${message}`);
}
