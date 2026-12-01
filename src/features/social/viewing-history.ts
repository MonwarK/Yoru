import type { IconName } from "@/components/ui/icon";
import { previewCatalog } from "@/lib/anilist/preview-catalog";
import { initialViewingCounts, MOVIE_INDEX } from "./mock-data";

export type ViewingRecord = { show: number; watched: number };
export type ProfileEvent = { id: string; show: number; text: string; at: number };
export type ViewingData = { entries: ViewingRecord[]; status: string; events: ProfileEvent[] };

const DAY = 86_400_000;
const total = (show: number) => previewCatalog[show].episodes;

export function seedViewingData(profileId: string, status: string, now: number): ViewingData {
  const entries = (initialViewingCounts[profileId] ?? initialViewingCounts.me).map((watched, show) => ({ show, watched }));
  return {
    entries,
    status,
    events: entries
      .filter((entry) => entry.watched > 0)
      .map((entry, index) => ({
        id: `seed-${entry.show}`,
        show: entry.show,
        text: entry.watched >= total(entry.show) ? "Completed" : `Watched episode ${entry.watched} of`,
        at: now - (index + 1) * DAY,
      })),
  };
}

export function computeStats(entries: ViewingRecord[]) {
  const watchedEntries = entries.filter((entry) => entry.watched > 0);
  const episodes = entries.filter((entry) => entry.show !== MOVIE_INDEX).reduce((sum, entry) => sum + entry.watched, 0);
  const movies = entries.filter((entry) => entry.show === MOVIE_INDEX && entry.watched > 0).length;
  const completed = entries.filter((entry) => entry.watched >= total(entry.show));
  const series = completed.filter((entry) => entry.show !== MOVIE_INDEX).length;
  const genresWatched = new Set(watchedEntries.map((entry) => previewCatalog[entry.show].genre)).size;

  const achievements: { name: string; detail: string; current: number; goal: number; icon: IconName }[] = [
    { name: "The first chapter", detail: "Watch your first episode.", current: episodes, goal: 1, icon: "play" },
    { name: "Roll the credits", detail: "Finish your first movie.", current: movies, goal: 1, icon: "check" },
    { name: "Story collector", detail: "Complete 3 anime series.", current: series, goal: 3, icon: "bookmark" },
    { name: "Century club", detail: "Watch 100 series episodes.", current: episodes, goal: 100, icon: "volume" },
    { name: "World wanderer", detail: "Explore 4 different genres.", current: genresWatched, goal: 4, icon: "arrow" },
    { name: "All caught up", detail: "Complete all 6 demo titles.", current: completed.length, goal: 6, icon: "user" },
  ];

  return {
    episodes,
    movies,
    series,
    genresWatched,
    completed,
    achievements,
    unlocked: achievements.filter((item) => item.current >= item.goal).length,
  };
}

/** Log one more episode (or complete the title). Returns `null` when nothing changes. */
export function logProgress(data: ViewingData, show: number, finish: boolean, at: number): ViewingData | null {
  const existing = data.entries.find((entry) => entry.show === show);
  if (!existing) return null;
  const next = finish ? total(show) : Math.min(existing.watched + 1, total(show));
  if (next === existing.watched) return null;
  return {
    ...data,
    entries: data.entries.map((entry) => (entry.show === show ? { ...entry, watched: next } : entry)),
    events: [
      { id: `log-${at}-${show}`, show, text: next === total(show) ? "Completed" : `Watched episode ${next} of`, at },
      ...data.events,
    ],
  };
}

/**
 * Remove the last logged episode. Drops activity that no longer holds
 * (a "Completed" entry, or episodes past the new count) and records a correction.
 */
export function removeLastEpisode(data: ViewingData, show: number, at: number): ViewingData | null {
  const existing = data.entries.find((entry) => entry.show === show);
  if (!existing || existing.watched <= 0) return null;
  const next = existing.watched - 1;
  return {
    ...data,
    entries: data.entries.map((entry) => (entry.show === show ? { ...entry, watched: next } : entry)),
    events: [
      {
        id: `correction-${at}-${show}`,
        show,
        text:
          show === MOVIE_INDEX
            ? "Removed movie from watched history:"
            : `Corrected progress from ${existing.watched} to ${next} episodes for`,
        at,
      },
      ...data.events.filter((event) => {
        if (event.show !== show) return true;
        if (event.text === "Completed") return false;
        const watched = event.text.match(/^Watched episode (\d+) of$/);
        return !watched || Number(watched[1]) <= next;
      }),
    ],
  };
}
