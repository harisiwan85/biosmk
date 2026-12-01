/* eslint-disable @next/next/no-img-element */
"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, useTransition } from "react";
import {
  deleteItemAction,
  duplicateItemAction,
  reorderItemsAction,
  toggleItemVisibilityAction,
} from "@/app/actions";
import type { LinkItem } from "@/lib/types";
import { ItemEditorForm } from "./item-editor-form";

function IconGrip() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <circle cx="7" cy="5" r="1.4" />
      <circle cx="13" cy="5" r="1.4" />
      <circle cx="7" cy="10" r="1.4" />
      <circle cx="13" cy="10" r="1.4" />
      <circle cx="7" cy="15" r="1.4" />
      <circle cx="13" cy="15" r="1.4" />
    </svg>
  );
}

function IconEyeOff() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M2 2l20 20" />
      <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c5.5 0 9 5 9 7a11 11 0 0 1-2.2 2.9" />
      <path d="M6.2 6.2C3.7 7.7 2 10.2 2 12c0 2 3.5 7 10 7a10.7 10.7 0 0 0 4.2-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconPencil() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

const iconButton =
  "flex size-8 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-40";

function SortableItem({
  item,
  isEditing,
  onToggleEdit,
}: {
  item: LinkItem;
  isEditing: boolean;
  onToggleEdit: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  // @dnd-kit menghasilkan aria-describedby dari counter modul yang berbeda
  // antara server dan client, sehingga memicu hydration mismatch. Nilai itu
  // dibuang; sisanya tetap dipakai agar keyboard sorting berfungsi.
  const { "aria-describedby": _unstableDescribedBy, ...stableAttributes } =
    attributes;
  void _unstableDescribedBy;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border bg-white ${
        isDragging
          ? "border-blue-300 shadow-lg ring-2 ring-blue-100"
          : "border-slate-200"
      } ${item.is_hidden ? "opacity-60" : ""}`}
    >
      <div className="flex items-center gap-1.5 px-1.5 py-1.5">
        <button
          type="button"
          {...stableAttributes}
          {...listeners}
          aria-label="Geser untuk mengubah urutan"
          title="Geser untuk mengubah urutan"
          className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing touch-none"
        >
          <IconGrip />
        </button>

        {item.image_url ? (
          <img
            src={item.image_url}
            alt=""
            className="size-9 shrink-0 rounded-lg bg-slate-100 object-cover ring-1 ring-slate-200"
          />
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-semibold text-slate-400 ring-1 ring-slate-200">
            {item.url ? "URL" : "TXT"}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-900">
            {item.text || (
              <span className="font-normal italic text-slate-400">
                Tanpa teks
              </span>
            )}
          </p>
          <p className="truncate text-xs text-slate-400">
            {item.url ?? "Tanpa URL"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <form action={toggleItemVisibilityAction}>
            <input type="hidden" name="id" value={item.id} />
            <button
              type="submit"
              aria-label={item.is_hidden ? "Tampilkan" : "Sembunyikan"}
              title={item.is_hidden ? "Tampilkan" : "Sembunyikan"}
              className={`${iconButton} ${
                item.is_hidden
                  ? "border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item.is_hidden ? <IconEye /> : <IconEyeOff />}
            </button>
          </form>

          <button
            type="button"
            onClick={onToggleEdit}
            aria-label={isEditing ? "Tutup editor" : "Edit item"}
            title={isEditing ? "Tutup editor" : "Edit item"}
            className={`${iconButton} border-slate-200 bg-white text-slate-500 hover:bg-slate-50`}
          >
            <IconPencil />
          </button>

          <form action={duplicateItemAction}>
            <input type="hidden" name="id" value={item.id} />
            <button
              type="submit"
              aria-label="Duplikat item"
              title="Duplikat item"
              className={`${iconButton} border-slate-200 bg-white text-slate-500 hover:bg-slate-50`}
            >
              <IconCopy />
            </button>
          </form>

          <form
            action={deleteItemAction}
            onSubmit={(event) => {
              if (!window.confirm("Hapus item ini?")) {
                event.preventDefault();
              }
            }}
          >
            <input type="hidden" name="id" value={item.id} />
            <button
              type="submit"
              aria-label="Hapus item"
              title="Hapus item"
              className={`${iconButton} border-red-200 bg-white text-red-600 hover:bg-red-50`}
            >
              <IconTrash />
            </button>
          </form>
        </div>
      </div>

      {isEditing ? (
        <div className="border-t border-slate-100 p-3">
          <ItemEditorForm item={item} onDone={onToggleEdit} />
        </div>
      ) : null}
    </li>
  );
}

export function AdminItemList({ items }: { items: LinkItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [order, setOrder] = useState(items);
  const [syncedItems, setSyncedItems] = useState(items);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Server mengirim daftar baru setelah revalidate. Pola "adjust state saat
  // render" ini yang direkomendasikan React untuk menyinkronkan props.
  if (items !== syncedItems) {
    setSyncedItems(items);
    setOrder(items);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = order.findIndex((item) => item.id === active.id);
    const newIndex = order.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const previous = order;
    const next = arrayMove(order, oldIndex, newIndex);
    setOrder(next);
    setError(null);

    startTransition(async () => {
      try {
        await reorderItemsAction(next.map((item) => item.id));
      } catch (err) {
        setOrder(previous);
        setError(
          err instanceof Error ? err.message : "Gagal menyimpan urutan.",
        );
      }
    });
  }

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center text-sm text-slate-500">
        Belum ada item. Klik tombol + di pojok kiri bawah untuk menambah.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </p>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={order.map((item) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className={`flex flex-col gap-1.5 ${pending ? "opacity-70" : ""}`}>
            {order.map((item) => (
              <SortableItem
                key={item.id}
                item={item}
                isEditing={editingId === item.id}
                onToggleEdit={() =>
                  setEditingId((current) =>
                    current === item.id ? null : item.id,
                  )
                }
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}
