import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { WatchlistCardToggle } from "@/features/library/watchlist/watchlist-toggle";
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
    <EmptyState
      size="lg"
      title={title}
      description={description}
      action={
        <ButtonLink href="/" variant="primary">
          {cta}
        </ButtonLink>
      }
    />
  );
}
