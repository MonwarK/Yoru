import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { AnimeSummary } from "@/lib/anilist/types";
import { Poster } from "./poster";

const cardSizes = "(min-width: 1280px) 220px, (min-width: 768px) 30vw, 45vw";

/**
 * Catalog card. Server-renderable; interactive controls (e.g. the
 * watchlist toggle) are passed in through `action`.
 */
export function AnimeCard({ show, action, preload }: { show: AnimeSummary; action?: ReactNode; preload?: boolean }) {
  const href = `/anime/${show.id}`;
  return (
    <article className="group min-w-0">
      <div className="relative aspect-[0.71] overflow-hidden rounded-lg bg-zinc-800">
        <Link href={href} className="focus-ring absolute inset-0" aria-label={`View ${show.title}`}>
          <Poster
            show={show}
            sizes={cardSizes}
            preload={preload}
            className="h-full w-full"
            imageClassName="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
        </Link>
        {show.tag && (
          <span
            className={`absolute left-3 top-3 rounded px-2 py-1 text-xs font-bold tracking-wide ${
              show.tag === "NEW SEASON" ? "bg-sage text-sage-ink" : "bg-[#e74047] text-white"
            }`}
          >
            {show.tag}
          </span>
        )}
        {action && <div className="absolute bottom-2 right-2">{action}</div>}
        <span className="pointer-events-none absolute bottom-4 left-3 text-sm font-semibold">
          <span className="mr-1 text-gold">★</span>
          {show.rating}
        </span>
      </div>
      <Link
        href={href}
        className="focus-ring mt-2 flex min-h-11 w-full items-center text-left text-[15px] font-semibold leading-snug transition hover:text-red-400"
      >
        {show.title}
      </Link>
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
        <span>{show.year}</span>
        <span aria-hidden="true">·</span>
        <span>{show.genre}</span>
        <span className="ml-auto rounded border border-white/20 px-1 text-xs">{show.format || "TV"}</span>
      </div>
    </article>
  );
}

/** Round save/unsave control used on top of a card. */
export function CardSaveButton({ title, saved, onToggle }: { title: string; saved: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${title} from watchlist` : `Save ${title}`}
      aria-pressed={saved}
      onClick={onToggle}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-red-600 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
    >
      <Icon name={saved ? "check" : "plus"} />
    </button>
  );
}
