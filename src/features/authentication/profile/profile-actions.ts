"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { insertProfile } from "./profile";
import { HANDLE_PATTERN, normalizeHandle, safeRedirect, validateProfile, type ProfileErrors } from "./profile-fields";

/**
 * Is this username free? Used by the sign-up form before the Clerk account
 * is created. Profiles are private to signed-in users, so the lookup uses
 * the service role and returns only a boolean.
 */
export async function checkHandleAvailable(raw: string): Promise<{ available: boolean; error?: string }> {
  const handle = normalizeHandle(raw);
  if (!HANDLE_PATTERN.test(handle)) {
    return { available: false, error: "Use 3–30 lowercase letters, numbers, dots or underscores." };
  }
  const { count, error } = await createSupabaseAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("handle", handle);
  if (error) return { available: false, error: "We couldn’t check that username. Try again." };
  return count ? { available: false, error: "That username is taken. Try another." } : { available: true };
}

export type WelcomeState = { errors: ProfileErrors; values: { handle: string; displayName: string; favoriteGenre: string } };

/** Welcome form: create the profile, then continue to where the user was going. */
export async function createProfileAction(_previous: WelcomeState, formData: FormData): Promise<WelcomeState> {
  await auth.protect();
  const result = validateProfile({
    handle: formData.get("handle"),
    displayName: formData.get("displayName"),
    favoriteGenre: formData.get("favoriteGenre"),
  });
  const values = {
    handle: result.value.handle,
    displayName: result.value.displayName,
    favoriteGenre: result.value.favoriteGenre ?? "",
  };
  if (!result.ok) return { errors: result.errors, values };

  const saved = await insertProfile(result.value);
  if (!saved.ok) return { errors: saved.errors, values };

  revalidatePath("/", "layout");
  redirect(safeRedirect(String(formData.get("next") ?? "/")));
}

/** Save the "current status" line on your own profile. */
export async function updateStatusAction(status: string): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await auth.protect();
  const value = status.trim();
  if (value.length > 180) return { ok: false, error: "Keep your status under 180 characters." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({ status: value }).eq("id", userId);
  if (error) return { ok: false, error: "We couldn’t save your status. Try again." };
  revalidatePath("/profile/me");
  return { ok: true };
}
