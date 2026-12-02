"use client";

import { CardSaveButton } from "@/components/anime/anime-card";
import { Icon } from "@/components/ui/icon";
import type { AnimeSummary } from "@/lib/anilist/types";
import { useWatchlist } from "./use-watchlist";

/** Round + / ✓ control shown on catalog cards. */
export function WatchlistCardToggle({ show }: { show: AnimeSummary }) {
  const { isSaved, toggle } = useWatchlist();
  return <CardSaveButton title={show.title} saved={isSaved(show.id)} onToggle={() => toggle(show)} />;
}

/** Full-width "Add to watchlist" button on the detail page hero. */
export function WatchlistHeroButton({ show }: { show: AnimeSummary }) {
  const { isSaved, toggle } = useWatchlist();
  const saved = isSaved(show.id);
  return (
    <button
      type="button"
      onClick={() => toggle(show)}
      aria-pressed={saved}
      className="focus-ring flex min-h-12 items-center gap-2 rounded-md border border-white/30 bg-black/20 px-5 text-sm"
    >
      <Icon name={saved ? "check" : "plus"} />
      {saved ? "In your watchlist" : "Add to watchlist"}
    </button>
  );
}
