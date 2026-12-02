import "server-only";

import type { Profile } from "@/features/authentication/profile/profile";
import { fromAnimeRow } from "@/features/library/anime-rows";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActivityItem, Page } from "../activity/activity";
import { fetchProfileActivity } from "../activity/activity-data";
import { safeAvatarUrl } from "../avatar/avatar";
import type { LibraryItem } from "./profile-stats";

export type AchievementItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
  current: number;
  goal: number;
  unlockedAt: string | null;
};

export type ProfileView = {
  profile: Pick<Profile, "id" | "handle" | "display_name" | "bio" | "status" | "avatar_color" | "avatar_url" | "favorite_genre" | "activity_visibility">;
  library: LibraryItem[];
  /** First page of activity; later pages load with `loadProfileActivityPage`. */
  activity: Page<ActivityItem>;
  achievements: AchievementItem[];
};

/** Find a profile by username. Row Level Security decides whether the viewer may see it. */
export async function findProfileByHandle(handle: string): Promise<Profile | null> {
  if (!/^[a-z0-9._]{3,30}$/.test(handle)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("handle", handle).maybeSingle();
  if (error) throw new Error(`Could not load the profile: ${error.message}`);
  return data;
}

/**
 * Everything the profile page shows, read as the signed-in viewer. For other
 * people, RLS returns only what their activity visibility allows (it may be
 * empty even when they have a library).
 */
export async function loadProfileView(profile: Profile): Promise<ProfileView> {
  const supabase = await createSupabaseServerClient();
  const [libraryResult, activityResult, achievementResult] = await Promise.all([
    supabase
      .from("library_entries")
      .select("status, progress, is_favorite, updated_at, completed_at, anime(*)")
      .eq("user_id", profile.id)
      .order("updated_at", { ascending: false }),
    fetchProfileActivity(supabase, profile.id, null),
    supabase.rpc("achievement_progress", { target: profile.id }),
  ]);

  if (libraryResult.error) throw new Error(`Could not load the library: ${libraryResult.error.message}`);
  if (achievementResult.error) throw new Error(`Could not load achievements: ${achievementResult.error.message}`);

  return {
    profile: {
      id: profile.id,
      handle: profile.handle,
      display_name: profile.display_name,
      bio: profile.bio,
      status: profile.status,
      avatar_color: profile.avatar_color,
      avatar_url: safeAvatarUrl(profile.avatar_url),
      favorite_genre: profile.favorite_genre,
      activity_visibility: profile.activity_visibility,
    },
    library: libraryResult.data.flatMap((row) =>
      row.anime
        ? [
            {
              anime: fromAnimeRow(row.anime),
              status: row.status,
              progress: row.progress,
              isFavorite: row.is_favorite,
              updatedAt: row.updated_at,
              completedAt: row.completed_at,
            },
          ]
        : [],
    ),
    activity: activityResult,
    achievements: achievementResult.data.map((row) => ({
      id: row.achievement_id,
      name: row.name,
      description: row.description,
      icon: row.icon,
      current: row.current,
      goal: row.goal,
      unlockedAt: row.unlocked_at,
    })),
  };
}
