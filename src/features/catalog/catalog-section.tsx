import { AnimeGrid } from "@/components/anime/anime-grid";
import { RetryButton } from "@/components/ui/retry-button";
import { parseGenre, type Genre } from "@/config/site";
import { previewCatalog } from "@/lib/anilist/preview-catalog";
import { getCatalog } from "@/lib/anilist/service";
import type { AnimeSummary, CatalogFilter } from "@/lib/anilist/types";
import { GenreFilter } from "./genre-filter";
import { SectionHeading } from "./section-heading";

export type CatalogVariant = "discover" | "series" | "movies" | "search";
type SearchParams = Record<string, string | string[] | undefined>;

const basePaths: Record<CatalogVariant, string> = {
  discover: "/",
  series: "/series",
  movies: "/movies",
  search: "/search",
};

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function toFilter(variant: CatalogVariant, genre: Genre, search: string): CatalogFilter {
  const wantsMovies = variant === "movies" || genre === "Movies";
  return {
    search: search || undefined,
    genre: genre === "All anime" || genre === "Movies" ? undefined : genre,
    format: wantsMovies ? "MOVIE" : undefined,
    excludeMovies: variant === "series" && !wantsMovies,
  };
}

/** Offline filtering of the preview titles, mirroring the AniList filter. */
function filterPreview(filter: CatalogFilter): AnimeSummary[] {
  const term = filter.search?.toLowerCase() ?? "";
  return previewCatalog.filter(
    (show) =>
      (!filter.genre || show.genres.includes(filter.genre)) &&
      (filter.format !== "MOVIE" || show.format === "MOVIE") &&
      (!filter.excludeMovies || show.format !== "MOVIE") &&
      (!term || show.title.toLowerCase().includes(term)),
  );
}

function headingFor(variant: CatalogVariant, search: string) {
  if (search) return `Results for “${search}”`;
  if (variant === "discover") return "Trending right now";
  if (variant === "search") return "Search anime";
  return `Explore ${variant}`;
}

/**
 * Status line, genre filter, heading and grid for a catalog route.
 * Reads search params, so render it inside <Suspense>.
 */
export async function CatalogSection({
  variant,
  searchParams,
}: {
  variant: CatalogVariant;
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const genre = parseGenre(params.genre);
  const search = variant === "search" ? first(params.q) : "";
  const filter = toFilter(variant, genre, search);

  let shows: AnimeSummary[];
  let error = "";
  try {
    shows = await getCatalog(filter);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "AniList could not be reached.";
    shows = filterPreview(filter);
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-300">
        <p role="status">{error ? `Preview data · ${error}` : `${shows.length} titles · Metadata by AniList`}</p>
        {error && <RetryButton />}
      </div>
      <GenreFilter active={genre} basePath={basePaths[variant]} query={{ q: search || undefined }} />
      <SectionHeading
        title={headingFor(variant, search)}
        description="The stories everyone’s talking about. Get in on it."
        trending={variant === "discover"}
        viewAllHref={variant === "discover" ? "/search" : undefined}
      />
      <AnimeGrid shows={shows} />
    </>
  );
}

export function CatalogSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="mb-5 min-h-11 text-sm leading-[44px] text-zinc-300">
        Loading anime from AniList…
      </p>
      <div className="mb-8 flex gap-2 border-b border-white/10 pb-6">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className="h-11 w-24 shrink-0 animate-pulse rounded-full bg-elevated motion-reduce:animate-none" />
        ))}
      </div>
      <div className="mb-6 h-14 w-72 animate-pulse rounded bg-elevated motion-reduce:animate-none" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-5 xl:grid-cols-6">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[0.71] animate-pulse rounded-lg bg-zinc-800 motion-reduce:animate-none" />
            <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-zinc-800 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
