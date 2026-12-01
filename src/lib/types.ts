export type LinkItem = {
  id: string;
  text: string | null;
  url: string | null;
  image_url: string | null;
  position: number;
  is_hidden: boolean;
  created_at: string;
};

export type SiteSettings = {
  name: string;
  bio: string | null;
  avatar_url: string | null;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  name: "Biolink Saya",
  bio: null,
  avatar_url: null,
};

export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export const initialFormState: FormState = { status: "idle" };

export const ITEM_SELECT =
  "id, text, url, image_url, position, is_hidden, created_at";
