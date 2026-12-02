/** Profile picture rules shared by the upload action and the UI (no server or client APIs). */

export const AVATAR_BUCKET = "avatars";
/** Matches the bucket's file_size_limit (migration 20261201201451_avatar_storage). */
export const MAX_AVATAR_BYTES = 1_572_864;
/** Uploads are cropped and resized in the browser to this square size first. */
export const AVATAR_SIZE = 512;

export type AvatarType = "image/png" | "image/jpeg" | "image/webp";
export const AVATAR_EXTENSIONS: Record<AvatarType, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

/** Identify an image by its first bytes. The declared MIME type isn't trusted. */
export function detectAvatarType(bytes: Uint8Array): AvatarType | null {
  const starts = (offset: number, signature: number[]) => signature.every((byte, i) => bytes[offset + i] === byte);
  if (starts(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts(0, [0x52, 0x49, 0x46, 0x46]) && starts(8, [0x57, 0x45, 0x42, 0x50])) return "image/webp";
  return null;
}

/**
 * The avatar URL to render, or null. Only public files in this project's
 * avatars bucket are shown, so a hand-edited `avatar_url` can't point the
 * page at another host.
 */
export function safeAvatarUrl(url: string | null | undefined, supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL): string | null {
  if (!url || !supabaseUrl) return null;
  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${AVATAR_BUCKET}/`;
  return url.startsWith(prefix) && !url.includes("..") ? url : null;
}
