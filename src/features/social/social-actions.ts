"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isActivityKind, parseCursor, type ActivityKind, type Page } from "./activity-page";
import { fetchFriendFeed, loadFriendPeople, PERSON_FIELDS, type FeedItem } from "./friends-data";
import { toPersonCard, type PersonCard } from "./person";
import { fetchProfileActivity, type ActivityItem } from "./profile-data";

type Result<T = null> = { ok: true; value: T } | { ok: false; error: string };

const USER_ID = /^[A-Za-z0-9_]{1,100}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function signedIn() {
  const { userId } = await auth();
  return userId;
}

function fail(step: string, error: { code?: string; message: string }, message: string): { ok: false; error: string } {
  console.error(`social ${step} failed`, error.code, error.message);
  return { ok: false, error: message };
}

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

/** Like or unlike an activity you can see. */
export async function setActivityLike(activityId: string, like: boolean): Promise<Result> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in first." };
  if (!UUID.test(activityId)) return { ok: false, error: "Unknown activity." };
  const supabase = await createSupabaseServerClient();
  const { error } = like
    ? await supabase.from("activity_likes").insert({ activity_id: activityId })
    : await supabase.from("activity_likes").delete().eq("activity_id", activityId).eq("user_id", userId);
  if (error && error.code !== "23505") return fail("like", error, "We couldn’t save that like.");
  return { ok: true, value: null };
}

/**
 * The next page of someone's activity on their profile. RLS decides what the
 * viewer may see, exactly as on the first page.
 */
export async function loadProfileActivityPage(profileId: string, cursor: string): Promise<Result<Page<ActivityItem>>> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in first." };
  if (!USER_ID.test(profileId) || !parseCursor(cursor)) return { ok: false, error: "Unknown activity." };
  try {
    const supabase = await createSupabaseServerClient();
    return { ok: true, value: await fetchProfileActivity(supabase, profileId, cursor) };
  } catch (error) {
    console.error("social profile activity page failed", error);
    return { ok: false, error: "We couldn’t load more activity." };
  }
}

/**
 * A page of the friends feed, optionally for one friend and one kind of
 * update. Friends are read from the database, never taken from the client.
 */
export async function loadFriendFeedPage(options: {
  cursor: string | null;
  friendId: string | null;
  kind: ActivityKind | null;
}): Promise<Result<Page<FeedItem>>> {
  const userId = await signedIn();
  if (!userId) return { ok: false, error: "Sign in first." };
  const { cursor, friendId, kind } = options;
  if (cursor !== null && !parseCursor(cursor)) return { ok: false, error: "Unknown activity." };
  if (friendId !== null && !USER_ID.test(friendId)) return { ok: false, error: "Unknown friend." };
  if (kind !== null && !isActivityKind(kind)) return { ok: false, error: "Unknown activity type." };
  try {
    const supabase = await createSupabaseServerClient();
    const friends = await loadFriendPeople(supabase, userId);
    const { items, nextCursor } = await fetchFriendFeed(supabase, userId, friends, { cursor, friendId, kind });
    return { ok: true, value: { items, nextCursor } };
  } catch (error) {
    console.error("social feed page failed", error);
    return { ok: false, error: "We couldn’t load activity." };
  }
}
