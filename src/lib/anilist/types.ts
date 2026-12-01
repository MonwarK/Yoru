/** Raw AniList `Media` shape for the fields Yoru requests. */
export type AniListMedia = {
  id: number;
  title: { english: string | null; romaji: string; native: string | null };
  coverImage: { extraLarge: string; color: string | null };
  bannerImage: string | null;
  description: string | null;
  genres: string[];
  averageScore: number | null;
  season: string | null;
  seasonYear: number | null;
  format: string | null;
  status: string;
  episodes: number | null;
  duration: number | null;
  source: string | null;
  popularity: number;
  favourites: number;
  siteUrl: string;
  studios?: { nodes: { name: string }[] };
  characters?: {
    edges: {
      role: string;
      node: { id: number; name: { full: string }; image: { large: string } };
    }[];
  };
  tags?: { name: string; rank: number; isMediaSpoiler: boolean }[];
  nextAiringEpisode?: { episode: number; airingAt: number } | null;
  trailer?: { id: string; site: string } | null;
};

/**
 * App-level summary of a title. Serializable, so it can cross the
 * server/client boundary and be stored in localStorage.
 */
export type AnimeSummary = {
  id: number;
  title: string;
  romaji: string;
  native: string | null;
  genre: string;
  genres: string[];
  /** Score out of 10, formatted (e.g. "8.7"), or "—" when unscored. */
  rating: string;
  year: string;
  episodes: number;
  image: string;
  color: string;
  tag: string;
  format: string | null;
  status: string | null;
};

export type AnimeDetail = AnimeSummary & {
  bannerImage: string | null;
  description: string;
  averageScore: number | null;
  season: string | null;
  duration: number | null;
  source: string | null;
  popularity: number;
  favourites: number;
  siteUrl: string;
  /** Episodes released so far (total for finished shows). */
  availableEpisodes: number;
  hasEpisodeTotal: boolean;
  studios: string[];
  characters: { id: number; name: string; image: string; role: string }[];
  tags: { name: string; rank: number }[];
  nextAiringEpisode: { episode: number; airingAt: number } | null;
  trailerUrl: string | null;
};

export type CatalogFilter = {
  search?: string;
  genre?: string;
  format?: "MOVIE";
  excludeMovies?: boolean;
};
