import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { isAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Login Admin" };

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAuthenticated()) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-lg font-bold text-slate-900">Admin Biolink</h1>
        <p className="mb-6 text-sm text-slate-500">
          Masuk untuk mengelola tautan dan gambar.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
