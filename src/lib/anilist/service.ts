import { cacheLife, cacheTag } from "next/cache";
import { anilistRequest } from "./client";
import { toDetail, toSummary } from "./mappers";
import type { AniListMedia, AnimeDetail, AnimeSummary, CatalogFilter } from "./types";

const mediaFields = `id title { english romaji native } coverImage { extraLarge color }
  bannerImage description(asHtml:false) genres averageScore season seasonYear format status
  episodes duration source popularity favourites siteUrl`;

const detailFields = `${mediaFields} studios(isMain:true) { nodes { name } }
  characters(perPage:6,sort:[ROLE,RELEVANCE]) { edges { role node { id name { full } image { large } } } }
  tags { name rank isMediaSpoiler } nextAiringEpisode { episode airingAt } trailer { id site }`;

const catalogQuery = `query($search:String,$genre:String,$format:MediaFormat,$formatNot:MediaFormat){
  Page(page:1,perPage:24){
    media(type:ANIME,isAdult:false,sort:TRENDING_DESC,search:$search,genre:$genre,format:$format,format_not:$formatNot){${mediaFields}}
  }
}`;

const detailQuery = `query($id:Int!){Media(id:$id,type:ANIME){${detailFields}}}`;

/** Trending titles matching the filter. Cached; AniList trending shifts through the day. */
export async function getCatalog(filter: CatalogFilter): Promise<AnimeSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("anilist-catalog");

  const data = await anilistRequest<{ Page: { media: AniListMedia[] } }>(catalogQuery, {
    search: filter.search?.trim() || undefined,
    genre: filter.genre,
    format: filter.format,
    formatNot: filter.excludeMovies ? "MOVIE" : undefined,
  });
  if (!Array.isArray(data?.Page?.media)) return [];
  return data.Page.media.map(toSummary);
}

/** Full detail for one title, or `null` when AniList has no such anime. */
export async function getAnimeDetail(id: number): Promise<AnimeDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(`anilist-anime-${id}`);

  const data = await anilistRequest<{ Media: AniListMedia | null }>(detailQuery, { id });
  return data?.Media ? toDetail(data.Media) : null;
}
