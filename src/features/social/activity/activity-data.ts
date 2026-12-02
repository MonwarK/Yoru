import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { fromAnimeRow } from "@/features/library/anime-rows";
import type { Database } from "@/lib/supabase/database.types";
import type { PersonCard } from "../person";
import {
  ACTIVITY_PAGE_SIZE,
  afterCursorFilter,
  parseCursor,
  toPage,
  type ActivityItem,
  type ActivityKind,
  type FeedItem,
  type Page,
} from "./activity";

type Db = SupabaseClient<Database>;
type ActivityRow = Pick<Database["public"]["Tables"]["activities"]["Row"], "id" | "kind" | "episode" | "note" | "like_count" | "created_at"> & {
  anime: Database["public"]["Tables"]["anime"]["Row"] | null;
};

const ACTIVITY_FIELDS = "id, kind, episode, note, like_count, created_at, anime(*)";

/** Map a row to an item, or `null` when its title is missing. */
function toActivityItem(row: ActivityRow): ActivityItem | null {
  if (!row.anime) return null;
  return {
    id: row.id,
    kind: row.kind,
    episode: row.episode,
    note: row.note,
    likeCount: row.like_count,
    createdAt: row.created_at,
    anime: fromAnimeRow(row.anime),
  };
}

/** Parse a client cursor, throwing on a malformed one (actions validate first). */
function cursorFilter(cursor: string): string {
  const after = parseCursor(cursor);
  if (!after) throw new Error("Invalid activity cursor.");
  return afterCursorFilter(after);
}

/**
 * One page of a person's activity, newest first, read as the viewer (RLS
 * applies their activity visibility). `cursor` is the previous page's
 * `nextCursor`, or `null` for the first page.
 */
export async function fetchProfileActivity(supabase: Db, profileId: string, cursor: string | null): Promise<Page<ActivityItem>> {
  let query = supabase.from("activities").select(ACTIVITY_FIELDS).eq("user_id", profileId);
  if (cursor !== null) query = query.or(cursorFilter(cursor));
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(ACTIVITY_PAGE_SIZE + 1);
  if (error) throw new Error(`Could not load activity: ${error.message}`);
  return toPage(data, (rows) => rows.flatMap((row) => toActivityItem(row) ?? []));
}

export type FeedOptions = {
  /** The previous page's `nextCursor`, or `null` for the first page. */
  cursor: string | null;
  /** Only this friend's activity (ignored unless they're in `friends`). */
  friendId?: string | null;
  kind?: ActivityKind | null;
  /** Also count all matching activity (first page only). */
  withTotal?: boolean;
};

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
    .select(`user_id, ${ACTIVITY_FIELDS}`, withTotal ? { count: "exact" } : undefined)
    .in("user_id", authorIds);
  if (kind) query = query.eq("kind", kind);
  if (cursor !== null) query = query.or(cursorFilter(cursor));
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
      const item = toActivityItem(row);
      const person = friends.get(row.user_id);
      return item && person ? [{ ...item, person, liked: liked.has(row.id) }] : [];
    }),
  );
  return { ...page, total: count ?? 0 };
}
