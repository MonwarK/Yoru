import { plainDescription } from "@/lib/utils/format";
import type { AniListMedia, AnimeDetail, AnimeSummary } from "./types";

export function toSummary(media: AniListMedia): AnimeSummary {
  return {
    id: media.id,
    title: media.title.english || media.title.romaji,
    romaji: media.title.romaji,
    native: media.title.native,
    genre: media.genres[0] || "Anime",
    genres: media.genres,
    rating: media.averageScore ? (media.averageScore / 10).toFixed(1) : "—",
    year: media.seasonYear?.toString() || "TBA",
    episodes: media.episodes || 0,
    image: media.coverImage.extraLarge,
    color: media.coverImage.color || "#36202b",
    tag: media.status === "RELEASING" ? "AIRING" : "",
    format: media.format,
    status: media.status,
  };
}

export function toDetail(media: AniListMedia): AnimeDetail {
  const next = media.nextAiringEpisode ?? null;
  return {
    ...toSummary(media),
    bannerImage: media.bannerImage,
    description: plainDescription(media.description),
    averageScore: media.averageScore,
    season: media.season,
    duration: media.duration,
    source: media.source,
    popularity: media.popularity,
    favourites: media.favourites,
    siteUrl: media.siteUrl,
    availableEpisodes: media.episodes ?? (next ? next.episode - 1 : 0),
    hasEpisodeTotal: media.episodes != null,
    studios: media.studios?.nodes.map((studio) => studio.name) ?? [],
    characters:
      media.characters?.edges.map(({ node, role }) => ({
        id: node.id,
        name: node.name.full,
        image: node.image.large,
        role,
      })) ?? [],
    tags: (media.tags ?? [])
      .filter((tag) => !tag.isMediaSpoiler)
      .slice(0, 12)
      .map(({ name, rank }) => ({ name, rank })),
    nextAiringEpisode: next,
    trailerUrl:
      media.trailer?.site === "youtube"
        ? `https://www.youtube.com/watch?v=${encodeURIComponent(media.trailer.id)}`
        : null,
  };
}

/** Narrow a detail (or any superset) back to a compact, storable summary. */
export function summarize(anime: AnimeSummary): AnimeSummary {
  const { id, title, romaji, native, genre, genres, rating, year, episodes, image, color, tag, format, status } = anime;
  return { id, title, romaji, native, genre, genres, rating, year, episodes, image, color, tag, format, status };
}
