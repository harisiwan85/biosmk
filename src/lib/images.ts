import "server-only";

import { getSupabaseAdmin, STORAGE_BUCKET } from "./supabase";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

type DetectedImage = { mime: string; extension: string };

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

/** Mengenali format gambar dari magic bytes, bukan dari MIME yang dikirim browser. */
function detectImage(bytes: Uint8Array): DetectedImage | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { extension: "png", mime: "image/png" };
  }

  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { extension: "jpg", mime: "image/jpeg" };
  }

  const header = ascii(bytes, 0, 6);
  if (header === "GIF87a" || header === "GIF89a") {
    return { extension: "gif", mime: "image/gif" };
  }

  if (
    ascii(bytes, 0, 4) === "RIFF" &&
    ascii(bytes, 8, 4) === "WEBP"
  ) {
    return { extension: "webp", mime: "image/webp" };
  }

  if (ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    if (brand === "avif" || brand === "avis") {
      return { extension: "avif", mime: "image/avif" };
    }
  }

  return null;
}

export async function uploadImage(
  file: File,
  folder: "items" | "profile",
): Promise<string | null> {
  if (file.size === 0) return null;

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Ukuran gambar maksimal 4 MB.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImage(bytes);

  if (!detected) {
    throw new Error("Format gambar harus PNG, JPG, WEBP, GIF, atau AVIF.");
  }

  const path = `${folder}/${crypto.randomUUID()}.${detected.extension}`;
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, bytes, {
      cacheControl: "31536000",
      contentType: detected.mime,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data
    .publicUrl;
}

/** Menghapus file storage berdasarkan public URL. Best effort. */
export async function deleteImageByUrl(
  imageUrl: string | null | undefined,
): Promise<void> {
  if (!imageUrl) return;

  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const index = url.pathname.indexOf(marker);
    if (index === -1) return;

    const path = decodeURIComponent(url.pathname.slice(index + marker.length));
    if (!path) return;

    await getSupabaseAdmin().storage.from(STORAGE_BUCKET).remove([path]);
  } catch {
    // Penghapusan gambar lama tidak boleh menggagalkan operasi utama.
  }
}

/**
 * Menyalin file gambar yang sudah ada ke path baru, sehingga item hasil copy
 * punya file sendiri. Tanpa ini, menghapus salah satu item akan ikut
 * menghapus gambar milik item lainnya.
 */
export async function copyImageByUrl(
  imageUrl: string | null | undefined,
  folder: "items" | "profile",
): Promise<string | null> {
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const index = url.pathname.indexOf(marker);
    if (index === -1) return imageUrl;

    const sourcePath = decodeURIComponent(
      url.pathname.slice(index + marker.length),
    );
    if (!sourcePath) return imageUrl;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(sourcePath);

    if (error || !data) {
      // Gagal menyalin: tetap pakai URL lama supaya item tidak kosong.
      return imageUrl;
    }

    const extension = sourcePath.split(".").pop()?.toLowerCase() ?? "png";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const bytes = new Uint8Array(await data.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, bytes, {
        cacheControl: "31536000",
        contentType: data.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadError) return imageUrl;

    return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data
      .publicUrl;
  } catch {
    return imageUrl;
  }
}
