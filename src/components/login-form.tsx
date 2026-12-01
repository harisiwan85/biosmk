"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import { initialFormState } from "@/lib/types";
import { SubmitButton } from "./submit-button";

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialFormState);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Password admin
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          placeholder="Masukkan password"
        />
      </div>

      {state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton className="w-full" pendingLabel="Memeriksa…">
        Masuk
      </SubmitButton>
    </form>
  );
}
