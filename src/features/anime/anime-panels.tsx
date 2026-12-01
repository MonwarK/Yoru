import { FallbackImage } from "@/components/ui/fallback-image";
import { Icon } from "@/components/ui/icon";
import { LocalTime } from "@/components/ui/local-time";
import type { AnimeDetail } from "@/lib/anilist/types";
import { readable } from "@/lib/utils/format";

export function OverviewPanel({ anime }: { anime: AnimeDetail }) {
  return (
    <>
      <h2 className="text-xl font-bold">The story</h2>
      <p className="mt-4 whitespace-pre-line text-sm leading-7 text-zinc-300">{anime.description}</p>
      {anime.nextAiringEpisode && (
        <div className="mt-6 rounded-lg border border-sage/25 bg-sage/5 p-5">
          <p className="text-sm font-semibold text-sage">Next up: Episode {anime.nextAiringEpisode.episode}</p>
          <p className="mt-2 text-sm text-zinc-300">
            <LocalTime timestamp={anime.nextAiringEpisode.airingAt * 1000} /> · Your local time
          </p>
        </div>
      )}
      <h3 className="mt-8 text-lg font-semibold">Story tags</h3>
      {anime.tags.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {anime.tags.map((tag) => (
            <li key={tag.name} className="rounded-md border border-white/15 bg-elevated px-3 py-2 text-xs text-zinc-300">
              {tag.name} <span className="ml-2 text-white">{tag.rank}%</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-zinc-300">No story tags listed on AniList.</p>
      )}
    </>
  );
}

export function CharactersPanel({ anime }: { anime: AnimeDetail }) {
  return (
    <>
      <h2 className="mb-5 text-xl font-bold">Meet the characters</h2>
      {anime.characters.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {anime.characters.map((character) => (
            <article key={character.id} className="flex min-w-0 items-center gap-4 overflow-hidden rounded-lg border border-white/10 bg-surface">
              <div className="relative h-28 w-20 shrink-0 bg-zinc-800">
                <FallbackImage
                  src={character.image}
                  alt={character.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <Icon name="user" />
                    </div>
                  }
                />
              </div>
              <div className="min-w-0 py-3 pr-3">
                <h3 className="text-sm font-semibold">{character.name}</h3>
                <p className="mt-2 text-xs text-zinc-300">{readable(character.role)}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-300">No character information available.</p>
      )}
    </>
  );
}

export function AnimeInfo({ anime }: { anime: AnimeDetail }) {
  const rows: [string, string][] = [
    ["Format", readable(anime.format)],
    ["Status", readable(anime.status)],
    ["Season", anime.season ? `${readable(anime.season)} ${anime.year}` : "Not announced"],
    ["Episodes", anime.episodes ? anime.episodes.toString() : "Not announced"],
    ["Duration", anime.duration ? `${anime.duration} minutes` : "Not announced"],
    ["Studios", anime.studios.join(", ") || "Not announced"],
    ["Source", readable(anime.source)],
    ["Popularity", anime.popularity.toLocaleString("en-US")],
    ["Favorites", anime.favourites.toLocaleString("en-US")],
    ["Romaji", anime.romaji],
    ["Native", anime.native || "—"],
  ];
  return (
    <aside className="min-w-0 rounded-xl border border-white/10 bg-surface p-6">
      <h2 className="mb-5 text-lg font-bold">Anime information</h2>
      <dl className="space-y-5">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-zinc-300">{label}</dt>
            <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <a href={anime.siteUrl} target="_blank" rel="noreferrer" className="focus-ring mt-6 flex min-h-11 items-center gap-2 text-sm text-crimson-soft">
        View on AniList
        <Icon name="arrow" className="h-4 w-4" />
      </a>
      {anime.trailerUrl && (
        <a href={anime.trailerUrl} target="_blank" rel="noreferrer" className="focus-ring flex min-h-11 items-center gap-2 text-sm text-zinc-300">
          Official trailer
          <Icon name="arrow" className="h-4 w-4" />
        </a>
      )}
    </aside>
  );
}
