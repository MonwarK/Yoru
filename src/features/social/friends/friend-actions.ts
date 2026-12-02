"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fail, signedIn, USER_ID, UUID, type Result } from "../action-helpers";
import { PERSON_FIELDS, toPersonCard, type PersonCard } from "../person";

/** Search people by name or username (only profiles the viewer may see). */
export async function searchPeople(query: string): Promise<Result<PersonCard[]>> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in to find friends." };
  // Strip characters with meaning in a PostgREST or() filter (commas, parentheses,
  // quotes, backslash, colon) and the % / * wildcards. Dots and underscores stay:
  // usernames use them.
  const term = query.replace(/[%,()*\\:"']/g, " ").trim().slice(0, 60);
  if (term.length < 2) return { ok: true, value: [] };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PERSON_FIELDS)
    .neq("id", userId)
    .or(`display_name.ilike.%${term}%,handle.ilike.%${term}%`)
    .limit(20);
  if (error) return fail("search", error, "Search isn’t available right now.");
  return { ok: true, value: data.map(toPersonCard) };
}

/** Send a friend request. If they already asked you, this accepts theirs instead. */
export async function sendFriendRequest(targetId: string): Promise<Result<{ state: "sent" | "accepted" }>> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in to add friends." };
  if (!USER_ID.test(targetId) || targetId === userId) return { ok: false, error: "You can’t add this person." };

  const supabase = await createSupabaseServerClient();
  const { data: existing, error: readError } = await supabase
    .from("friendships")
    .select("id, requester_id, status")
    .or(`and(requester_id.eq.${userId},addressee_id.eq.${targetId}),and(requester_id.eq.${targetId},addressee_id.eq.${userId})`)
    .maybeSingle();
  if (readError) return fail("read", readError, "We couldn’t send that request.");

  if (existing) {
    if (existing.status === "accepted") return { ok: true, value: { state: "accepted" } };
    if (existing.requester_id === userId) return { ok: true, value: { state: "sent" } };
    const { error } = await supabase.from("friendships").update({ status: "accepted" }).eq("id", existing.id);
    if (error) return fail("accept", error, "We couldn’t accept their request.");
    revalidatePath("/friends");
    return { ok: true, value: { state: "accepted" } };
  }

  const { error } = await supabase.from("friendships").insert({ addressee_id: targetId });
  if (error) {
    // RLS refuses requests to hidden or blocking profiles; the FK refuses unknown users.
    if (error.code === "42501" || error.code === "23503") return { ok: false, error: "You can’t send a request to this person." };
    return fail("send", error, "We couldn’t send that request.");
  }
  revalidatePath("/friends");
  return { ok: true, value: { state: "sent" } };
}

/** Accept an incoming request (only the recipient can, enforced by RLS). */
export async function acceptFriendRequest(friendshipId: string): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in first." };
  if (!UUID.test(friendshipId)) return { ok: false, error: "Unknown request." };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("id", friendshipId)
    .eq("addressee_id", userId)
    .select("id");
  if (error) return fail("accept", error, "We couldn’t accept that request.");
  if (!data.length) return { ok: false, error: "That request is no longer available." };
  revalidatePath("/friends");
  return { ok: true, value: null };
}

/** Decline, cancel or unfriend: either side may remove the row (RLS). */
export async function removeFriendship(friendshipId: string): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in first." };
  if (!UUID.test(friendshipId)) return { ok: false, error: "Unknown friendship." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("friendships").delete().eq("id", friendshipId);
  if (error) return fail("remove", error, "We couldn’t update that friendship.");
  revalidatePath("/friends");
  return { ok: true, value: null };
}
