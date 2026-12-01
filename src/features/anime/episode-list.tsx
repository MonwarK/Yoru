"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { padEpisode } from "@/lib/utils/format";

const PAGE = 24;

export type EpisodeListProps = {
  animeId: number;
  count: number;
  hasTotal: boolean;
  isMovie: boolean;
  /** Highlighted episode when rendered beside the player. */
  activeEpisode?: number;
  /** The signed-in user's progress: episodes 1 to this number are watched. */
  watchedThrough?: number;
};

/**
 * Episode labels in pages of 24. AniList provides counts, not an episode
 * catalog, so these are labels linking to the player template.
 */
export function EpisodeList({ animeId, count, hasTotal, isMovie, activeEpisode, watchedThrough = 0 }: EpisodeListProps) {
  const [range, setRange] = useState(() => (activeEpisode ? Math.floor((activeEpisode - 1) / PAGE) : 0));
  const inPlayer = activeEpisode !== undefined;
  const start = range * PAGE;
  const numbers = Array.from({ length: Math.min(PAGE, Math.max(0, count - start)) }, (_, index) => start + index + 1);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{isMovie ? "Feature film" : "Episodes"}</h2>
          <p className="mt-2 text-sm text-zinc-300">
            {count
              ? `${count} ${hasTotal ? "total" : "aired"} · Episode labels only; AniList does not supply a complete episode catalog.`
              : "Episode count has not been announced."}
          </p>
          {watchedThrough > 0 && (
            <p className="mt-1 text-sm text-sage">
              {count ? `${Math.min(watchedThrough, count)} of ${count}` : watchedThrough} watched
            </p>
          )}
        </div>
        {count > PAGE && (
          <label className="text-sm text-zinc-300">
            Range
            <select
              aria-label="Episode range"
              value={range}
              onChange={(event) => setRange(Number(event.target.value))}
              className="focus-ring ml-3 min-h-11 rounded-md border border-white/20 bg-elevated px-3 text-white"
            >
              {Array.from({ length: Math.ceil(count / PAGE) }, (_, index) => (
                <option key={index} value={index}>
                  {index * PAGE + 1}–{Math.min(count, (index + 1) * PAGE)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {count > 0 ? (
        <div
          className={`grid gap-2 ${inPlayer ? "grid-cols-3 sm:grid-cols-4 lg:grid-cols-3" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"}`}
        >
          {numbers.map((number) => {
            const active = activeEpisode === number;
            const watched = number <= watchedThrough;
            return (
              <Link
                key={number}
                href={`/watch/${animeId}/${number}`}
                aria-current={active ? "page" : undefined}
                className={`focus-ring flex min-h-12 items-center justify-center gap-1.5 rounded-md border px-2 text-sm font-medium ${
                  active
                    ? "border-crimson bg-crimson"
                    : watched
                      ? "border-sage/40 bg-sage/10 text-sage hover:border-sage"
                      : "border-white/15 bg-white/5 hover:border-red-400"
                }`}
              >
                {watched && <Icon name="check" className="h-3.5 w-3.5 shrink-0" />}
                EP {padEpisode(number)}
                {watched && <span className="sr-only">, watched</span>}
              </Link>
            );
          })}
        </div>
      ) : (
        <Link
          href={`/watch/${animeId}/1`}
          className="focus-ring inline-flex min-h-11 items-center rounded-md border border-white/25 px-4 text-sm"
        >
          Open player template
        </Link>
      )}
    </div>
  );
}
