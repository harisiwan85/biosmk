"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assertAdminAction,
  clearSessionCookie,
  passwordMatches,
  setSessionCookie,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { explainSupabaseError } from "@/lib/supabase-errors";
import {
  copyImageByUrl,
  deleteImageByUrl,
  uploadImage,
} from "@/lib/images";
import { cleanText, normalizeUrl } from "@/lib/validation";
import type { FormState } from "@/lib/types";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan.";
}

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const password = formData.get("password");

  if (!process.env.ADMIN_PASSWORD) {
    return {
      status: "error",
      message:
        "ADMIN_PASSWORD belum diatur di environment. Tambahkan lalu restart server.",
    };
  }

  if (typeof password !== "string" || !password) {
    return { status: "error", message: "Password wajib diisi." };
  }

  if (!passwordMatches(password)) {
    return { status: "error", message: "Password salah." };
  }

  await setSessionCookie();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function createItemAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await assertAdminAction();

    const text = cleanText(formData.get("text"), 200);
    const rawUrl = formData.get("url");
    const url = typeof rawUrl === "string" ? normalizeUrl(rawUrl) : null;

    if (typeof rawUrl === "string" && rawUrl.trim() && !url) {
      return {
        status: "error",
        message: "URL tidak valid. Contoh: https://example.com",
      };
    }

    const image = formData.get("image");
    const imageUrl =
      image instanceof File ? await uploadImage(image, "items") : null;

    if (!text && !url && !imageUrl) {
      return {
        status: "error",
        message: "Isi minimal satu: teks, URL, atau gambar.",
      };
    }

    const supabase = getSupabaseAdmin();
    const { data: last } = await supabase
      .from("link_items")
      .select("position")
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("link_items").insert({
      image_url: imageUrl,
      position: (last?.position ?? 0) + 1,
      text,
      url,
    });

    if (error) {
      await deleteImageByUrl(imageUrl);
      return {
        status: "error",
        message: explainSupabaseError("Gagal menyimpan", error).message,
      };
    }

    revalidateAll();
    return { status: "success", message: "Item berhasil ditambahkan." };
  } catch (error) {
    return { status: "error", message: toMessage(error) };
  }
}

export async function updateItemAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await assertAdminAction();

    const id = formData.get("id");
    if (typeof id !== "string" || !id) {
      return { status: "error", message: "Item tidak ditemukan." };
    }

    const supabase = getSupabaseAdmin();
    const { data: current, error: fetchError } = await supabase
      .from("link_items")
      .select("id, image_url")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      return {
        status: "error",
        message: explainSupabaseError("Gagal memuat", fetchError).message,
      };
    }
    if (!current) {
      return { status: "error", message: "Item sudah tidak ada." };
    }

    const text = cleanText(formData.get("text"), 200);
    const rawUrl = formData.get("url");
    const url = typeof rawUrl === "string" ? normalizeUrl(rawUrl) : null;

    if (typeof rawUrl === "string" && rawUrl.trim() && !url) {
      return {
        status: "error",
        message: "URL tidak valid. Contoh: https://example.com",
      };
    }

    const image = formData.get("image");
    const newImageUrl =
      image instanceof File && image.size > 0
        ? await uploadImage(image, "items")
        : null;

    const removeImage = formData.get("remove_image") === "on";
    const finalImageUrl = newImageUrl ?? (removeImage ? null : current.image_url);

    if (!text && !url && !finalImageUrl) {
      await deleteImageByUrl(newImageUrl);
      return {
        status: "error",
        message: "Isi minimal satu: teks, URL, atau gambar.",
      };
    }

    const { error } = await supabase
      .from("link_items")
      .update({ image_url: finalImageUrl, text, url })
      .eq("id", id);

    if (error) {
      await deleteImageByUrl(newImageUrl);
      return {
        status: "error",
        message: explainSupabaseError("Gagal menyimpan", error).message,
      };
    }

    if (current.image_url !== finalImageUrl) {
      await deleteImageByUrl(current.image_url);
    }

    revalidateAll();
    return { status: "success", message: "Item berhasil diperbarui." };
  } catch (error) {
    return { status: "error", message: toMessage(error) };
  }
}

export async function deleteItemAction(formData: FormData): Promise<void> {
  await assertAdminAction();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const supabase = getSupabaseAdmin();
  const { data: current } = await supabase
    .from("link_items")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("link_items").delete().eq("id", id);
  if (error) {
    throw explainSupabaseError("Gagal menghapus", error);
  }

  await deleteImageByUrl(current?.image_url);
  revalidateAll();
}

export async function duplicateItemAction(formData: FormData): Promise<void> {
  await assertAdminAction();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const supabase = getSupabaseAdmin();
  const { data: source, error: fetchError } = await supabase
    .from("link_items")
    .select("text, url, image_url, position")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw explainSupabaseError("Gagal memuat item", fetchError);
  }
  if (!source) {
    throw new Error("Item tidak ditemukan.");
  }

  // Salinan disisipkan tepat setelah item aslinya, jadi geser semua item
  // di bawahnya satu langkah.
  const { data: below, error: belowError } = await supabase
    .from("link_items")
    .select("id, position")
    .gt("position", source.position)
    .order("position", { ascending: false });

  if (belowError) {
    throw explainSupabaseError("Gagal menyiapkan urutan", belowError);
  }

  for (const item of below ?? []) {
    const { error: shiftError } = await supabase
      .from("link_items")
      .update({ position: item.position + 1 })
      .eq("id", item.id);

    if (shiftError) {
      throw explainSupabaseError("Gagal menyiapkan urutan", shiftError);
    }
  }

  // Gambar disalin agar kedua item punya file sendiri.
  const copiedImageUrl = await copyImageByUrl(source.image_url, "items");

  const { error } = await supabase.from("link_items").insert({
    image_url: copiedImageUrl,
    is_hidden: false,
    position: source.position + 1,
    text: source.text,
    url: source.url,
  });

  if (error) {
    await deleteImageByUrl(copiedImageUrl);
    throw explainSupabaseError("Gagal menyalin item", error);
  }

  revalidateAll();
}

export async function reorderItemsAction(orderedIds: string[]): Promise<void> {
  await assertAdminAction();

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) return;
  if (orderedIds.some((id) => typeof id !== "string" || !id)) return;
  if (new Set(orderedIds).size !== orderedIds.length) {
    throw new Error("Daftar urutan berisi id ganda.");
  }

  const supabase = getSupabaseAdmin();
  const { data: items, error } = await supabase
    .from("link_items")
    .select("id, position")
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !items) {
    throw explainSupabaseError("Gagal memuat urutan", error);
  }

  // Hanya terima susunan yang memuat tepat semua item yang ada, supaya data
  // tidak rusak kalau ada perubahan bersamaan.
  const existingIds = items.map((item) => item.id);
  if (existingIds.length !== orderedIds.length) {
    throw new Error("Daftar item berubah. Muat ulang halaman lalu coba lagi.");
  }
  if (orderedIds.some((id) => !existingIds.includes(id))) {
    throw new Error("Daftar item berubah. Muat ulang halaman lalu coba lagi.");
  }

  for (let i = 0; i < orderedIds.length; i += 1) {
    const desiredPosition = i + 1;
    const { error: updateError } = await supabase
      .from("link_items")
      .update({ position: desiredPosition })
      .eq("id", orderedIds[i]);

    if (updateError) {
      throw explainSupabaseError("Gagal mengubah urutan", updateError);
    }
  }

  revalidateAll();
}

export async function toggleItemVisibilityAction(
  formData: FormData,
): Promise<void> {
  await assertAdminAction();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;

  const supabase = getSupabaseAdmin();
  const { data: current, error: fetchError } = await supabase
    .from("link_items")
    .select("id, is_hidden")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw explainSupabaseError("Gagal memuat item", fetchError);
  }
  if (!current) return;

  const { error } = await supabase
    .from("link_items")
    .update({ is_hidden: !current.is_hidden })
    .eq("id", id);

  if (error) {
    throw explainSupabaseError("Gagal mengubah visibilitas", error);
  }

  revalidateAll();
}

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    await assertAdminAction();

    const name = cleanText(formData.get("name"), 80) ?? "Biolink Saya";
    const bio = cleanText(formData.get("bio"), 300);

    const supabase = getSupabaseAdmin();
    const { data: current } = await supabase
      .from("site_settings")
      .select("avatar_url")
      .eq("id", 1)
      .maybeSingle();

    const avatar = formData.get("avatar");
    const newAvatarUrl =
      avatar instanceof File && avatar.size > 0
        ? await uploadImage(avatar, "profile")
        : null;

    const removeAvatar = formData.get("remove_avatar") === "on";
    const finalAvatarUrl =
      newAvatarUrl ?? (removeAvatar ? null : (current?.avatar_url ?? null));

    const { error } = await supabase.from("site_settings").upsert({
      avatar_url: finalAvatarUrl,
      bio,
      id: 1,
      name,
    });

    if (error) {
      await deleteImageByUrl(newAvatarUrl);
      return {
        status: "error",
        message: explainSupabaseError("Gagal menyimpan", error).message,
      };
    }

    if (current?.avatar_url && current.avatar_url !== finalAvatarUrl) {
      await deleteImageByUrl(current.avatar_url);
    }

    revalidateAll();
    return { status: "success", message: "Profil berhasil diperbarui." };
  } catch (error) {
    return { status: "error", message: toMessage(error) };
  }
}
