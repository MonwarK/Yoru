"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AVATAR_BUCKET, AVATAR_EXTENSIONS, MAX_AVATAR_BYTES, detectAvatarType } from "./avatar";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };
type Supabase = Awaited<ReturnType<typeof createSupabaseServerClient>>;

/**
 * Replace the signed-in user's profile picture. Runs as the user, so Storage
 * RLS limits writes to their own `<user id>/` folder. The file type is taken
 * from the file's bytes, not from what the browser declared.
 */
export async function uploadAvatarAction(formData: FormData): Promise<Result<{ avatarUrl: string }>> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "Sign in to change your picture." };

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image to upload." };
  if (file.size > MAX_AVATAR_BYTES) return { ok: false, error: "That image is too large. Try a smaller one." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectAvatarType(bytes);
  if (!type) return { ok: false, error: "Use a PNG, JPEG or WebP image." };

  const supabase = await createSupabaseServerClient();
  const bucket = supabase.storage.from(AVATAR_BUCKET);
  // A new name each time, so browsers and the CDN never show a stale picture.
  const path = `${userId}/${crypto.randomUUID()}.${AVATAR_EXTENSIONS[type]}`;

  const { error: uploadError } = await bucket.upload(path, bytes, { contentType: type, cacheControl: "31536000", upsert: false });
  if (uploadError) return failure("upload", uploadError);

  const avatarUrl = bucket.getPublicUrl(path).data.publicUrl;
  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", userId)
    .select("id");
  if (updateError || !updated.length) {
    await bucket.remove([path]);
    if (updateError) return failure("update", updateError);
    return { ok: false, error: "Finish setting up your profile first (open your account page)." };
  }

  await removeOldAvatars(supabase, userId, path);
  revalidateProfiles();
  return { ok: true, value: { avatarUrl } };
}

/** Go back to the coloured initials and delete the stored pictures. */
export async function removeAvatarAction(): Promise<Result<null>> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "Sign in to change your picture." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({ avatar_url: null }).eq("id", userId);
  if (error) return failure("clear", error);

  await removeOldAvatars(supabase, userId, null);
  revalidateProfiles();
  return { ok: true, value: null };
}

/** Best-effort cleanup of the user's other files; a leftover file is harmless. */
async function removeOldAvatars(supabase: Supabase, userId: string, keep: string | null) {
  const bucket = supabase.storage.from(AVATAR_BUCKET);
  const { data, error } = await bucket.list(userId, { limit: 100 });
  if (error) {
    console.error("avatar cleanup list failed", error.message);
    return;
  }
  const stale = data.map((item) => `${userId}/${item.name}`).filter((path) => path !== keep);
  if (!stale.length) return;
  const { error: removeError } = await bucket.remove(stale);
  if (removeError) console.error("avatar cleanup remove failed", removeError.message);
}

function revalidateProfiles() {
  revalidatePath("/profile/[id]", "page");
  revalidatePath("/friends");
}

function failure(step: string, error: { code?: string; message: string }): { ok: false; error: string } {
  console.error(`avatar ${step} failed`, error.code, error.message);
  return { ok: false, error: "We couldn’t update your picture. Please try again." };
}
