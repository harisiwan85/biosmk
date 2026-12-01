import "server-only";

import { cache } from "react";
import { getSupabasePublic } from "./supabase";
import { explainSupabaseError } from "./supabase-errors";
import {
  DEFAULT_SETTINGS,
  ITEM_SELECT,
  type LinkItem,
  type SiteSettings,
} from "./types";

// Membaca memakai publishable key. Policy RLS hanya mengizinkan SELECT,
// sehingga key ini aman meski bocor ke browser.
export const getLinkItems = cache(async (): Promise<LinkItem[]> => {
  const { data, error } = await getSupabasePublic()
    .from("link_items")
    .select(ITEM_SELECT)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw explainSupabaseError("Gagal memuat item", error);
  }

  return (data ?? []) as LinkItem[];
});

/** Hanya item yang tidak disembunyikan, untuk halaman publik. */
export const getVisibleLinkItems = cache(async (): Promise<LinkItem[]> => {
  const { data, error } = await getSupabasePublic()
    .from("link_items")
    .select(ITEM_SELECT)
    .eq("is_hidden", false)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw explainSupabaseError("Gagal memuat item", error);
  }

  return (data ?? []) as LinkItem[];
});

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const { data, error } = await getSupabasePublic()
    .from("site_settings")
    .select("name, bio, avatar_url")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    throw explainSupabaseError("Gagal memuat pengaturan", error);
  }

  if (!data) return DEFAULT_SETTINGS;

  return {
    avatar_url: data.avatar_url ?? null,
    bio: data.bio ?? null,
    name: data.name || DEFAULT_SETTINGS.name,
  };
});
