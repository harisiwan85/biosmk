/* eslint-disable @next/next/no-img-element */
"use client";

import { useActionState, useRef, useState } from "react";
import { updateProfileAction } from "@/app/actions";
import { initialFormState, type SiteSettings } from "@/lib/types";
import { SubmitButton } from "./submit-button";

function IconChevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function ProfileForm({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(updateProfileAction, initialFormState);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);

  function handleFileChange() {
    const file = fileRef.current?.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  const currentAvatar = removeAvatar ? null : settings.avatar_url;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="profile-form-body"
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
      >
        {settings.avatar_url ? (
          <img
            src={settings.avatar_url}
            alt=""
            className="size-10 shrink-0 rounded-full bg-slate-100 object-cover ring-1 ring-slate-200"
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {settings.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-slate-900">
            Profil halaman
          </h2>
          <p className="truncate text-xs text-slate-500">
            {settings.name}
            {settings.bio ? ` · ${settings.bio}` : ""}
          </p>
        </div>

        <span className="shrink-0 text-slate-400">
          <IconChevron open={open} />
        </span>
      </button>

      {open ? (
        <form
          id="profile-form-body"
          action={action}
          className="space-y-4 border-t border-slate-100 p-5"
        >
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nama
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              maxLength={80}
              defaultValue={settings.name}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Nama tampilan"
            />
          </div>

          <div>
            <label
              htmlFor="profile-bio"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Bio singkat
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={2}
              maxLength={300}
              defaultValue={settings.bio ?? ""}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Deskripsi singkat (opsional)"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="profile-avatar"
              className="block text-sm font-medium text-slate-700"
            >
              Foto profil{" "}
              <span className="font-normal text-slate-400">(maks. 4 MB)</span>
            </label>
            <input
              ref={fileRef}
              id="profile-avatar"
              name="avatar"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              onChange={handleFileChange}
              className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
            />

            {currentAvatar && !preview ? (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name="remove_avatar"
                  checked={removeAvatar}
                  onChange={(event) => setRemoveAvatar(event.target.checked)}
                  className="size-4 rounded border-slate-300 text-blue-600"
                />
                Hapus foto profil saat ini
              </label>
            ) : null}

            {preview || currentAvatar ? (
              <div className="inline-block overflow-hidden rounded-full ring-1 ring-slate-200">
                <img
                  src={preview ?? currentAvatar!}
                  alt="Pratinjau foto profil"
                  className="size-20 object-cover"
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

          {state.status === "success" ? (
            <p
              role="status"
              className="rounded-xl bg-green-50 px-4 py-2.5 text-sm text-green-700"
            >
              {state.message}
            </p>
          ) : null}

          <SubmitButton pendingLabel="Menyimpan…">Simpan profil</SubmitButton>
        </form>
      ) : null}
    </section>
  );
}
