import { favoriteGenres } from "@/config/site";

/**
 * Validation for the Yoru profile fields collected at sign-up and on the
 * welcome page. Shared by the forms and the server actions; the database
 * enforces the same rules with CHECK constraints.
 */

export const HANDLE_PATTERN = /^[a-z0-9._]{3,30}$/;

export type ProfileInput = { handle: string; displayName: string; favoriteGenre: string | null };
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export function normalizeHandle(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export function validateProfile(raw: { handle?: unknown; displayName?: unknown; favoriteGenre?: unknown }) {
  const handle = normalizeHandle(typeof raw.handle === "string" ? raw.handle : "");
  const displayName = (typeof raw.displayName === "string" ? raw.displayName : "").trim();
  const genre = typeof raw.favoriteGenre === "string" ? raw.favoriteGenre : "";
  const favoriteGenre = (favoriteGenres as readonly string[]).includes(genre) ? genre : null;

  const errors: ProfileErrors = {};
  if (!HANDLE_PATTERN.test(handle)) {
    errors.handle = "Use 3–30 lowercase letters, numbers, dots or underscores.";
  }
  if (displayName.length < 1 || displayName.length > 60) {
    errors.displayName = "Enter a name between 1 and 60 characters.";
  }

  const value: ProfileInput = { handle, displayName, favoriteGenre };
  return Object.keys(errors).length ? { ok: false as const, errors, value } : { ok: true as const, value };
}

/** Suggest a handle from a name or email, e.g. "Aki Tanaka" → "aki.tanaka". */
export function suggestHandle(source: string) {
  const base = source
    .split("@")[0]
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9._]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 24);
  return base.length >= 3 ? base : "";
}

/**
 * Only allow same-site destinations after auth. Returns a path. `origin` is
 * the current site's origin; Clerk passes absolute `redirect_url`s on it.
 */
export function safeRedirect(value: string | null | undefined, fallback = "/", origin = "http://yoru.local") {
  if (!value) return fallback;
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path.startsWith("/") && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}
