/* eslint-disable @next/next/no-img-element */
"use client";

import { useActionState, useRef, useState } from "react";
import { updateItemAction } from "@/app/actions";
import {
  initialFormState,
  type FormState,
  type LinkItem,
} from "@/lib/types";
import { SubmitButton } from "./submit-button";

type Props = {
  item: LinkItem;
  onDone?: () => void;
};

export function ItemEditorForm({ item, onDone }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const [state, action] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await updateItemAction(prev, formData);
      if (result.status === "success") {
        setPreview(null);
        setRemoveImage(false);
        onDone?.();
      }
      return result;
    },
    initialFormState,
  );

  function handleFileChange() {
    const file = fileRef.current?.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  const currentImage = removeImage ? null : item.image_url;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={item.id} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`text-${item.id}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Teks
          </label>
          <input
            id={`text-${item.id}`}
            name="text"
            type="text"
            maxLength={200}
            defaultValue={item.text ?? ""}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor={`url-${item.id}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            URL
          </label>
          <input
            id={`url-${item.id}`}
            name="url"
            type="text"
            inputMode="url"
            defaultValue={item.url ?? ""}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`image-${item.id}`}
          className="block text-sm font-medium text-slate-700"
        >
          Ganti gambar{" "}
          <span className="font-normal text-slate-400">(maks. 4 MB)</span>
        </label>
        <input
          ref={fileRef}
          id={`image-${item.id}`}
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          onChange={handleFileChange}
          className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
        />

        {currentImage && !preview ? (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              name="remove_image"
              checked={removeImage}
              onChange={(event) => setRemoveImage(event.target.checked)}
              className="size-4 rounded border-slate-300 text-blue-600"
            />
            Hapus gambar saat ini
          </label>
        ) : null}

        {preview || currentImage ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={preview ?? currentImage!}
              alt="Pratinjau gambar"
              width={640}
              height={320}
              className="max-h-40 w-full object-contain"
            />
          </div>
        ) : null}
      </div>

      {state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex gap-2">
        <SubmitButton pendingLabel="Menyimpan…">Simpan perubahan</SubmitButton>
        {onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Batal
          </button>
        ) : null}
      </div>
    </form>
  );
}
