import { describe, expect, it } from "vitest";
import type { AnimeSummary } from "@/lib/anilist/types";
import { computeProfileStats, keepWatching, recentlyCompleted, type LibraryItem } from "./profile-stats";

const anime = (id: number, overrides: Partial<AnimeSummary> = {}): AnimeSummary => ({
  id,
  title: `Show ${id}`,
  romaji: `Show ${id}`,
  native: null,
  genre: "Action",
  genres: ["Action"],
  rating: "8.0",
  year: "2024",
  episodes: 12,
  image: "https://example.com/a.jpg",
  color: "#000000",
  tag: "",
  format: "TV",
  status: "FINISHED",
  ...overrides,
});

const item = (overrides: Partial<LibraryItem> & { anime: AnimeSummary }): LibraryItem => ({
  status: "watching",
  progress: 0,
  isFavorite: false,
  updatedAt: "2026-12-01T10:00:00Z",
  completedAt: null,
  ...overrides,
});

const library: LibraryItem[] = [
  item({ anime: anime(1, { genres: ["Action", "Fantasy"] }), status: "completed", progress: 12, completedAt: "2026-11-01T00:00:00Z" }),
  item({ anime: anime(2, { genres: ["Drama"] }), progress: 5, updatedAt: "2026-12-01T12:00:00Z" }),
  item({ anime: anime(3, { format: "MOVIE", episodes: 1, genres: ["Romance"] }), status: "completed", progress: 1, completedAt: "2026-11-20T00:00:00Z" }),
  item({ anime: anime(4, { genres: ["Horror"] }), status: "planned" }),
  item({ anime: anime(5, { episodes: 0, genres: ["Comedy"] }), progress: 30, updatedAt: "2026-12-01T09:00:00Z" }),
];

describe("computeProfileStats", () => {
  it("matches the database's achievement rules", () => {
    expect(computeProfileStats(library)).toEqual({ episodes: 47, movies: 1, series: 1, genres: 5 });
  });

  it("is all zeros for an empty library", () => {
    expect(computeProfileStats([])).toEqual({ episodes: 0, movies: 0, series: 0, genres: 0 });
  });
});

describe("keepWatching", () => {
  it("lists in-progress titles, newest first, with the next episode (unknown totals included)", () => {
    expect(keepWatching(library).map((entry) => [entry.anime.id, entry.nextEpisode])).toEqual([
      [2, 6],
      [5, 31],
    ]);
  });
});

describe("recentlyCompleted", () => {
  it("orders by completion date", () => {
    expect(recentlyCompleted(library).map((entry) => entry.anime.id)).toEqual([3, 1]);
  });
});
