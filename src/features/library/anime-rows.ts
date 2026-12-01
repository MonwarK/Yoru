import type { AnimeDetail, AnimeSummary } from "@/lib/anilist/types";
import type { Tables, TablesInsert } from "@/lib/supabase/database.types";

const HEX = /^#[0-9a-fA-F]{6}$/;

/** AniList detail → row for the `anime` metadata cache. */
export function toAnimeRow(anime: AnimeDetail): TablesInsert<"anime"> {
  const year = Number.parseInt(anime.year, 10);
  return {
    id: anime.id,
    title: anime.title,
    title_romaji: anime.romaji,
    title_native: anime.native,
    cover_image: anime.image,
    banner_image: anime.bannerImage,
    color: HEX.test(anime.color) ? anime.color : null,
    genres: anime.genres,
    format: anime.format,
    status: anime.status,
    episodes: anime.hasEpisodeTotal && anime.episodes > 0 ? anime.episodes : null,
    season_year: Number.isFinite(year) ? year : null,
    average_score: anime.averageScore,
    synced_at: new Date().toISOString(),
  };
}

/** Cached `anime` row → the summary shape the catalog components render. */
export function fromAnimeRow(row: Tables<"anime">): AnimeSummary {
  return {
    id: row.id,
    title: row.title,
    romaji: row.title_romaji,
    native: row.title_native,
    genre: row.genres[0] || "Anime",
    genres: row.genres,
    rating: row.average_score ? (row.average_score / 10).toFixed(1) : "—",
    year: row.season_year?.toString() || "TBA",
    episodes: row.episodes ?? 0,
    image: row.cover_image,
    color: row.color || "#36202b",
    tag: row.status === "RELEASING" ? "AIRING" : "",
    format: row.format,
    status: row.status,
  };
}
