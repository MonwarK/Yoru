import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Tables } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { suggestHandle, validateProfile, type ProfileErrors, type ProfileInput } from "./profile-fields";

export type Profile = Tables<"profiles">;

/** The signed-in user's Yoru profile, or null (signed out, or not created yet). Once per request. */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const { userId } = await auth();
  if (!userId) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw new Error(`Could not load your profile: ${error.message}`);
  return data;
});

/**
 * Gate for pages that need an account. Signed-out visitors go to sign-in
 * (and come back afterwards); signed-in users without a profile finish
 * setting one up first.
 */
export async function requireProfile(returnTo: string): Promise<Profile> {
  await auth.protect();
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/welcome?next=${encodeURIComponent(returnTo)}`);
  return profile;
}

/** Insert the signed-in user's profile. Returns field errors instead of throwing for expected failures. */
export async function insertProfile(input: ProfileInput): Promise<{ ok: true } | { ok: false; errors: ProfileErrors }> {
  const { userId } = await auth();
  if (!userId) return { ok: false, errors: { displayName: "Your session has ended. Sign in again." } };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").insert({
    handle: input.handle,
    display_name: input.displayName,
    favorite_genre: input.favoriteGenre,
  });
  if (!error) return { ok: true };
  if (error.code === "23505") {
    // Unique violation: either the handle is taken or the profile already exists.
    if (await getCurrentProfileUncached(userId)) return { ok: true };
    return { ok: false, errors: { handle: "That username is taken. Try another." } };
  }
  console.error("insertProfile failed", error.code, error.message);
  return { ok: false, errors: { displayName: "We couldn’t save your profile. Please try again." } };
}

async function getCurrentProfileUncached(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  return data;
}

/**
 * Details collected at sign-up travel in Clerk's unsafeMetadata, so the
 * profile can be created right after the session starts. Returns prefill
 * values for the welcome form when they are missing or invalid.
 */
export async function profileDraftFromClerk() {
  const user = await currentUser();
  if (!user) return null;
  const meta = user.unsafeMetadata as { handle?: unknown; displayName?: unknown; favoriteGenre?: unknown };
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const draft = {
    handle: typeof meta.handle === "string" ? meta.handle : suggestHandle(fullName || email),
    displayName: typeof meta.displayName === "string" ? meta.displayName : fullName,
    favoriteGenre: typeof meta.favoriteGenre === "string" ? meta.favoriteGenre : null,
  };
  return { draft, complete: typeof meta.handle === "string" && validateProfile(draft).ok };
}
