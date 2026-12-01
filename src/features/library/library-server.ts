import "server-only";

import type { AnimeSummary } from "@/lib/anilist/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fromAnimeRow } from "./anime-rows";

/** The signed-in user's watchlist (every library entry), newest first. */
export async function getWatchlist(userId: string): Promise<AnimeSummary[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("library_entries")
    .select("anime(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load your watchlist: ${error.message}`);
  return data.flatMap((entry) => (entry.anime ? [fromAnimeRow(entry.anime)] : []));
}

export async function countWatchlist(userId: string): Promise<number> {
  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("library_entries")
    .select("anime_id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw new Error(`Could not count your watchlist: ${error.message}`);
  return count ?? 0;
}
