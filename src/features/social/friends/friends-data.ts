import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/features/authentication/profile";
import { fromAnimeRow } from "@/features/library/anime-rows";
import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ACTIVITY_PAGE_SIZE, afterCursorFilter, parseCursor, toPage, type ActivityKind, type Page } from "./activity-page";
import { toPersonCard, type PersonCard } from "./person";
import type { ActivityItem } from "./profile-data";

export const PERSON_FIELDS = "id, handle, display_name, bio, status, avatar_color, avatar_url, favorite_genre";

export type Relation = { friendshipId: string; person: PersonCard; since: string };
type FriendshipRow = { id: string; requester_id: string; addressee_id: string; status: "pending" | "accepted"; created_at: string; responded_at: string | null };
export type FeedItem = ActivityItem & { person: PersonCard; liked: boolean };

export type FriendsPageData = {
  viewerId: string;
  friends: Relation[];
  incoming: Relation[];
  outgoing: Relation[];
  /** First page of friends' activity, unfiltered; `total` counts all of it. */
  feed: Page<FeedItem> & { total: number };
  suggestions: PersonCard[];
};

/**
 * Everything the friends page needs, read as the signed-in user. Row Level
 * Security limits friendships to the user's own, and profiles/activity to
 * what each person shares.
 */
export async function loadFriendsPage(viewer: Profile): Promise<FriendsPageData> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("friendships")
    .select("id, requester_id, addressee_id, status, created_at, responded_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load your friends: ${error.message}`);
  const rows: FriendshipRow[] = data ?? [];

  const otherId = (row: { requester_id: string; addressee_id: string }) => (row.requester_id === viewer.id ? row.addressee_id : row.requester_id);
  const relatedIds = [...new Set(rows.map(otherId))];

  const { data: profiles, error: profileError } = relatedIds.length
    ? await supabase.from("profiles").select(PERSON_FIELDS).in("id", relatedIds)
    : { data: [], error: null };
  if (profileError) throw new Error(`Could not load profiles: ${profileError.message}`);
  const people = new Map(profiles.map((row) => [row.id, toPersonCard(row)]));

  const relations = (filter: (row: FriendshipRow) => boolean): Relation[] =>
    rows.filter(filter).flatMap((row) => {
      const person = people.get(otherId(row));
      return person ? [{ friendshipId: row.id, person, since: row.responded_at ?? row.created_at }] : [];
    });

  const friends = relations((row) => row.status === "accepted");
  const incoming = relations((row) => row.status === "pending" && row.addressee_id === viewer.id);
  const outgoing = relations((row) => row.status === "pending" && row.requester_id === viewer.id);

  const friendPeople = new Map(friends.map((relation) => [relation.person.id, relation.person]));
  const feed = await fetchFriendFeed(supabase, viewer.id, friendPeople, { cursor: null, withTotal: true });

  const { data: recent } = await supabase
    .from("profiles")
    .select(PERSON_FIELDS)
    .neq("id", viewer.id)
    .order("created_at", { ascending: false })
    .limit(24);
  const related = new Set(relatedIds);
  const suggestions = (recent ?? []).filter((row) => !related.has(row.id)).slice(0, 12).map(toPersonCard);

  return { viewerId: viewer.id, friends, incoming, outgoing, feed, suggestions };
}

type Db = SupabaseClient<Database>;

export type FeedOptions = {
  /** The previous page's `nextCursor`, or `null` for the first page. A malformed one throws. */
  cursor: string | null;
  /** Only this friend's activity (ignored unless they're in `friends`). */
  friendId?: string | null;
  kind?: ActivityKind | null;
  /** Also count all matching activity (first page only). */
  withTotal?: boolean;
};

/** The viewer's accepted friends as person cards, keyed by user ID. */
export async function loadFriendPeople(supabase: Db, viewerId: string): Promise<Map<string, PersonCard>> {
  const { data, error } = await supabase.from("friendships").select("requester_id, addressee_id").eq("status", "accepted");
  if (error) throw new Error(`Could not load your friends: ${error.message}`);
  const ids = [...new Set(data.map((row) => (row.requester_id === viewerId ? row.addressee_id : row.requester_id)))];
  if (!ids.length) return new Map();
  const { data: profiles, error: profileError } = await supabase.from("profiles").select(PERSON_FIELDS).in("id", ids);
  if (profileError) throw new Error(`Could not load profiles: ${profileError.message}`);
  return new Map(profiles.map((row) => [row.id, toPersonCard(row)]));
}

/**
 * One page of friends' activity, newest first, with whether the viewer liked
 * each item. Only activity by people in `friends` is read; RLS still applies
 * each friend's activity visibility.
 */
export async function fetchFriendFeed(
  supabase: Db,
  viewerId: string,
  friends: Map<string, PersonCard>,
  { cursor, friendId = null, kind = null, withTotal = false }: FeedOptions,
): Promise<Page<FeedItem> & { total: number }> {
  const authorIds = friendId ? (friends.has(friendId) ? [friendId] : []) : [...friends.keys()];
  if (!authorIds.length) return { items: [], nextCursor: null, total: 0 };

  let query = supabase
    .from("activities")
    .select("id, user_id, kind, episode, note, like_count, created_at, anime(*)", withTotal ? { count: "exact" } : undefined)
    .in("user_id", authorIds);
  if (kind) query = query.eq("kind", kind);
  if (cursor !== null) {
    const after = parseCursor(cursor);
    if (!after) throw new Error("Invalid activity cursor.");
    query = query.or(afterCursorFilter(after));
  }
  const { data: activities, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(ACTIVITY_PAGE_SIZE + 1);
  if (error) throw new Error(`Could not load activity: ${error.message}`);

  const ids = activities.map((row) => row.id);
  const { data: likes } = ids.length
    ? await supabase.from("activity_likes").select("activity_id").eq("user_id", viewerId).in("activity_id", ids)
    : { data: [] };
  const liked = new Set((likes ?? []).map((row) => row.activity_id));

  const page = toPage(activities, (rows) =>
    rows.flatMap((row) => {
      const person = friends.get(row.user_id);
      return row.anime && person
        ? [
            {
              id: row.id,
              kind: row.kind,
              episode: row.episode,
              note: row.note,
              likeCount: row.like_count,
              createdAt: row.created_at,
              anime: fromAnimeRow(row.anime),
              person,
              liked: liked.has(row.id),
            },
          ]
        : [];
    }),
  );
  return { ...page, total: count ?? 0 };
}
