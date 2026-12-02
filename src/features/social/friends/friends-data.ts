import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "@/features/authentication/profile/profile";
import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FeedItem, Page } from "../activity/activity";
import { fetchFriendFeed } from "../activity/activity-data";
import { PERSON_FIELDS, toPersonCard, type PersonCard } from "../person";

type Db = SupabaseClient<Database>;

export type Relation = { friendshipId: string; person: PersonCard; since: string };
type FriendshipRow = { id: string; requester_id: string; addressee_id: string; status: "pending" | "accepted"; created_at: string; responded_at: string | null };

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
