import Link from "next/link";
import type { ReactNode } from "react";
import { WatchlistCardToggle } from "@/features/library/watchlist-toggle";
import type { AnimeSummary } from "@/lib/anilist/types";
import { AnimeCard } from "./anime-card";

/** Responsive 2 / 3 / 6 column catalog grid with watchlist toggles. */
export function AnimeGrid({ shows, empty }: { shows: AnimeSummary[]; empty?: ReactNode }) {
  if (!shows.length) return empty ?? <EmptyCatalog />;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-5 xl:grid-cols-6">
      {shows.map((show, index) => (
        <AnimeCard key={show.id} show={show} preload={index < 6} action={<WatchlistCardToggle show={show} />} />
      ))}
    </div>
  );
}

export function EmptyCatalog({
  title = "No titles found.",
  description = "Try another title or explore a different genre.",
  cta = "Explore anime",
}: {
  title?: string;
  description?: string;
  cta?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-white/20 px-6 py-16 text-center">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-3 text-sm text-zinc-300">{description}</p>
      <Link href="/" className="focus-ring mt-6 inline-flex min-h-11 items-center rounded-md bg-red-500 px-5 text-sm font-semibold">
        {cta}
      </Link>
    </div>
  );
}
