"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fail, signedIn, USER_ID, UUID, type Result } from "../action-helpers";
import { loadFriendPeople } from "../friends/friends-data";
import { isActivityKind, parseCursor, type ActivityItem, type ActivityKind, type FeedItem, type Page } from "./activity";
import { fetchFriendFeed, fetchProfileActivity } from "./activity-data";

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
