import type { AnimeSummary } from "@/lib/anilist/types";

export type LibraryStatus = "watching" | "completed" | "planned" | "paused" | "dropped";

export type LibraryItem = {
  anime: AnimeSummary;
  status: LibraryStatus;
  progress: number;
  isFavorite: boolean;
  updatedAt: string;
  completedAt: string | null;
};

/**
 * Profile stats from library entries. Same rules as the database's
 * achievement metrics: episodes count non-movies only, movies count when
 * completed, genres count titles that have been started or completed.
 */
export function computeProfileStats(library: LibraryItem[]) {
  const isMovie = (item: LibraryItem) => item.anime.format === "MOVIE";
  const started = library.filter((item) => item.progress > 0 || item.status === "completed");
  return {
    episodes: library.filter((item) => !isMovie(item)).reduce((sum, item) => sum + item.progress, 0),
    movies: library.filter((item) => isMovie(item) && item.status === "completed").length,
    series: library.filter((item) => !isMovie(item) && item.status === "completed").length,
    genres: new Set(started.flatMap((item) => item.anime.genres)).size,
  };
}

/** Titles in progress, most recently updated first, with the next episode to watch. */
export function keepWatching(library: LibraryItem[], limit = 4) {
  return library
    .filter((item) => item.status === "watching" && (item.anime.episodes === 0 || item.progress < item.anime.episodes))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map((item) => ({ ...item, nextEpisode: item.progress + 1 }));
}

export function recentlyCompleted(library: LibraryItem[], limit = 4) {
  return library
    .filter((item) => item.status === "completed")
    .sort((a, b) => (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt))
    .slice(0, limit);
}
