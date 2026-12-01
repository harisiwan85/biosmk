/* eslint-disable @next/next/no-img-element */
"use client";

import { useActionState, useRef, useState } from "react";
import { createItemAction } from "@/app/actions";
import { initialFormState, type FormState } from "@/lib/types";
import { SubmitButton } from "./submit-button";

export function AddItemForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [state, action] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await createItemAction(prev, formData);
      if (result.status === "success") {
        formRef.current?.reset();
        setPreview(null);
      }
      return result;
    },
    initialFormState,
  );

  function handleFileChange() {
    const file = fileRef.current?.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  return (
    <form
      ref={formRef}
      action={action}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-base font-semibold text-slate-900">Tambah item</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="new-text"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Teks <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="new-text"
            name="text"
            type="text"
            maxLength={200}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Contoh: Instagram saya"
          />
        </div>

        <div>
          <label
            htmlFor="new-url"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            URL <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="new-url"
            name="url"
            type="text"
            inputMode="url"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="https://instagram.com/username"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="new-image"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Gambar{" "}
          <span className="font-normal text-slate-400">
            (opsional, maks. 4 MB)
          </span>
        </label>
        <input
          ref={fileRef}
          id="new-image"
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          onChange={handleFileChange}
          className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
        />
      </div>

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img
            src={preview}
            alt="Pratinjau gambar"
            width={640}
            height={320}
            className="max-h-48 w-full object-contain"
          />
        </div>
      ) : null}

      {state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      {state.status === "success" ? (
        <p
          role="status"
          className="rounded-xl bg-green-50 px-4 py-2.5 text-sm text-green-700"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton pendingLabel="Menyimpan…">Tambah item</SubmitButton>
    </form>
  );
}
