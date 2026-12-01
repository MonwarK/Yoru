import Link from "next/link";
import { Poster } from "@/components/anime/poster";
import { FallbackImage } from "@/components/ui/fallback-image";
import { Icon } from "@/components/ui/icon";
import { WatchlistHeroButton } from "@/features/library/watchlist-toggle";
import { summarize } from "@/lib/anilist/mappers";
import type { AnimeDetail } from "@/lib/anilist/types";
import { readable } from "@/lib/utils/format";

export function AnimeHero({ anime }: { anime: AnimeDetail }) {
  const altTitle = anime.romaji !== anime.title ? anime.romaji : anime.native;

  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-elevated">
      {anime.bannerImage && (
        <div className="absolute inset-0 -z-20">
          <FallbackImage
            src={anime.bannerImage}
            alt=""
            fill
            preload
            sizes="(min-width: 1400px) 1320px, 100vw"
            className="object-cover"
            fallback={null}
          />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#111218] via-[#111218]/90 to-[#111218]/50" />
      <div className="flex flex-col gap-7 p-6 sm:flex-row md:p-10">
        <Poster
          show={anime}
          sizes="(min-width: 768px) 192px, 144px"
          preload
          className="aspect-[0.7] w-36 shrink-0 rounded-lg shadow-2xl md:w-48"
        />
        <div className="flex min-w-0 flex-col justify-center py-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-crimson-soft">
            {readable(anime.status)} · {anime.format || "ANIME"}
          </p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
            {anime.title}
          </h1>
          {altTitle && <p className="mt-3 text-sm text-zinc-300">{altTitle}</p>}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-300">
            <span className="font-semibold text-gold">
              ★{" "}
              {anime.averageScore
                ? `${anime.averageScore}% AniList score`
                : "Not yet scored"}
            </span>
            <span>
              {readable(anime.season)} {anime.year}
            </span>
            <span>
              {anime.episodes ? `${anime.episodes} episodes` : "Episodes TBA"}
            </span>
            {anime.duration && <span>{anime.duration} min</span>}
          </div>
          <ul className="mt-5 flex flex-wrap gap-2">
            {anime.genres.map((genre) => (
              <li
                key={genre}
                className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs"
              >
                {genre}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/watch/${anime.id}/1`}
              className="focus-ring flex min-h-12 items-center gap-3 rounded-md bg-crimson-deep px-5 text-sm font-semibold hover:bg-crimson-deeper"
            >
              <Icon name="play" />
              Watch Now
            </Link>
            <WatchlistHeroButton show={summarize(anime)} />
          </div>
        </div>
      </div>
    </section>
  );
}
