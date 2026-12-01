import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { isAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Login Admin" };

export const dynamic = "force-dynamic";

// Nilai yang sering dipakai saat contoh; kalau masih dipakai, tampilkan
// peringatan agar segera diganti.
const WEAK_PASSWORDS = new Set([
  "password",
  "password123",
  "admin",
  "admin123",
  "123456",
  "ganti-password-ini",
]);

export default async function LoginPage() {
  if (await isAuthenticated()) {
    redirect("/admin");
  }

  const password = process.env.ADMIN_PASSWORD;
  const passwordIsWeak =
    !password || WEAK_PASSWORDS.has(password.toLowerCase());

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-3">
        {passwordIsWeak ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <p className="font-semibold">Password admin belum aman</p>
            <p className="mt-1">
              {password
                ? "Password yang dipakai masih mudah ditebak."
                : "ADMIN_PASSWORD belum diatur."}{" "}
              Ganti lewat environment variable, lalu redeploy.
            </p>
          </div>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="mb-1 text-lg font-bold text-slate-900">
            Admin Biolink
          </h1>
          <p className="mb-6 text-sm text-slate-500">
            Masuk untuk mengelola tautan dan gambar.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
