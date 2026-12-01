"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { getAnimeDetail } from "@/lib/anilist/service";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toAnimeRow } from "./anime-rows";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** IDs of the titles on the signed-in user's watchlist. Empty when signed out. */
export async function listSavedIds(): Promise<Result<number[]>> {
  const { userId } = await auth();
  if (!userId) return { ok: true, value: [] };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("library_entries").select("anime_id").eq("user_id", userId);
  if (error) {
    console.error("listSavedIds failed", error.code, error.message);
    return { ok: false, error: "We couldn’t load your watchlist." };
  }
  return { ok: true, value: data.map((row) => row.anime_id) };
}

/**
 * Add a title to, or remove it from, the signed-in user's watchlist.
 * The title's metadata is fetched from AniList here, never taken from the
 * client, and cached in `anime` with the service role.
 */
export async function toggleWatchlist(animeId: number): Promise<Result<{ saved: boolean }>> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "Sign in to save titles." };
  if (!Number.isInteger(animeId) || animeId <= 0) return { ok: false, error: "Unknown title." };

  const supabase = await createSupabaseServerClient();
  const { data: existing, error: readError } = await supabase
    .from("library_entries")
    .select("anime_id")
    .eq("user_id", userId)
    .eq("anime_id", animeId)
    .maybeSingle();
  if (readError) return failure("read", readError);

  if (existing) {
    const { error } = await supabase.from("library_entries").delete().eq("user_id", userId).eq("anime_id", animeId);
    if (error) return failure("delete", error);
    revalidatePath("/watchlist");
    return { ok: true, value: { saved: false } };
  }

  const anime = await getAnimeDetail(animeId).catch(() => null);
  if (!anime) return { ok: false, error: "We couldn’t find that title on AniList. Try again later." };

  const { error: cacheError } = await createSupabaseAdminClient().from("anime").upsert(toAnimeRow(anime));
  if (cacheError) return failure("cache", cacheError);

  const { error } = await supabase.from("library_entries").insert({ anime_id: animeId });
  if (error?.code === "23503") return { ok: false, error: "Finish setting up your profile first (open your account page)." };
  if (error && error.code !== "23505") return failure("insert", error);
  revalidatePath("/watchlist");
  return { ok: true, value: { saved: true } };
}

function failure(step: string, error: { code?: string; message: string }): { ok: false; error: string } {
  console.error(`toggleWatchlist ${step} failed`, error.code, error.message);
  return { ok: false, error: "We couldn’t update your watchlist. Please try again." };
}

/**
 * Mark an episode watched (progress becomes at least `episode`) or unwatched
 * (progress steps back to `episode - 1`). Creates the library entry when
 * needed. Reaching the last episode marks the title completed; the database
 * records activity and recalculates achievements from these changes.
 */
export async function setEpisodeWatched(animeId: number, episode: number, watched: boolean): Promise<Result<{ progress: number }>> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: "Sign in to track what you watch." };
  if (!Number.isInteger(animeId) || animeId <= 0 || !Number.isInteger(episode) || episode <= 0) {
    return { ok: false, error: "Unknown episode." };
  }

  const anime = await getAnimeDetail(animeId).catch(() => null);
  if (!anime) return { ok: false, error: "We couldn’t find that title on AniList. Try again later." };
  const total = anime.hasEpisodeTotal && anime.episodes > 0 ? anime.episodes : null;
  if (total !== null && episode > total) return { ok: false, error: `This title has ${total} episodes.` };

  const supabase = await createSupabaseServerClient();
  const { data: existing, error: readError } = await supabase
    .from("library_entries")
    .select("progress, status")
    .eq("user_id", userId)
    .eq("anime_id", animeId)
    .maybeSingle();
  if (readError) return progressFailure("read", readError);

  const current = existing?.progress ?? 0;
  const progress = watched ? Math.max(current, episode) : current >= episode ? episode - 1 : current;
  const status = total !== null && progress >= total ? "completed" : progress > 0 ? "watching" : "planned";

  if (existing) {
    if (progress === current && status === existing.status) return { ok: true, value: { progress } };
    const { error } = await supabase.from("library_entries").update({ progress, status }).eq("user_id", userId).eq("anime_id", animeId);
    if (error) return progressFailure("update", error);
  } else {
    if (!watched) return { ok: true, value: { progress: 0 } };
    const { error: cacheError } = await createSupabaseAdminClient().from("anime").upsert(toAnimeRow(anime));
    if (cacheError) return progressFailure("cache", cacheError);
    const { error } = await supabase.from("library_entries").insert({ anime_id: animeId, progress, status });
    if (error?.code === "23503") return { ok: false, error: "Finish setting up your profile first (open your account page)." };
    if (error) return progressFailure("insert", error);
  }

  revalidatePath("/watchlist");
  revalidatePath("/profile/me");
  return { ok: true, value: { progress } };
}

function progressFailure(step: string, error: { code?: string; message: string }): { ok: false; error: string } {
  console.error(`setEpisodeWatched ${step} failed`, error.code, error.message);
  return { ok: false, error: "We couldn’t save your progress. Please try again." };
}
