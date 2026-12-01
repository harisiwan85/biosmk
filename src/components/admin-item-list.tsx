/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { deleteItemAction, moveItemAction } from "@/app/actions";
import type { LinkItem } from "@/lib/types";
import { ItemEditorForm } from "./item-editor-form";

function MoveButton({
  id,
  direction,
  disabled,
  label,
}: {
  id: string;
  direction: "up" | "down";
  disabled: boolean;
  label: string;
}) {
  return (
    <form action={moveItemAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button
        type="submit"
        disabled={disabled}
        aria-label={label}
        title={label}
        className="flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {direction === "up" ? "↑" : "↓"}
      </button>
    </form>
  );
}

function DeleteButton({ id }: { id: string }) {
  return (
    <form
      action={deleteItemAction}
      onSubmit={(event) => {
        if (!window.confirm("Hapus item ini?")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="flex h-8 items-center rounded-lg border border-red-200 bg-white px-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
      >
        Hapus
      </button>
    </form>
  );
}

export function AdminItemList({ items }: { items: LinkItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center text-sm text-slate-500">
        Belum ada item. Tambahkan item pertama di atas.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, index) => {
        const isEditing = editingId === item.id;

        return (
          <li
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="flex flex-col gap-1">
                <MoveButton
                  id={item.id}
                  direction="up"
                  disabled={index === 0}
                  label="Naikkan"
                />
                <MoveButton
                  id={item.id}
                  direction="down"
                  disabled={index === items.length - 1}
                  label="Turunkan"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-3">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt=""
                      className="size-14 shrink-0 rounded-lg bg-slate-100 object-cover ring-1 ring-slate-200"
                    />
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.text || (
                        <span className="font-normal italic text-slate-400">
                          Tanpa teks
                        </span>
                      )}
                    </p>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block truncate text-xs text-blue-600 hover:underline"
                      >
                        {item.url}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-xs text-slate-400">Tanpa URL</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : item.id)}
                      className="flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      {isEditing ? "Tutup" : "Edit"}
                    </button>
                    <DeleteButton id={item.id} />
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <ItemEditorForm
                      item={item}
                      onDone={() => setEditingId(null)}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
