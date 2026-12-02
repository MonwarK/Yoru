import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, Rating } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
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
          <Badge variant={show.tag === "NEW SEASON" ? "fresh" : "accent"} className="absolute left-3 top-3">
            {show.tag}
          </Badge>
        )}
        {action && <div className="absolute bottom-2 right-2">{action}</div>}
        <Rating value={show.rating} className="pointer-events-none absolute bottom-4 left-3" />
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
        <Badge size="sm" className="ml-auto">
          {show.format || "TV"}
        </Badge>
      </div>
    </article>
  );
}

/** Round save/unsave control used on top of a card. */
export function CardSaveButton({ title, saved, onToggle }: { title: string; saved: boolean; onToggle: () => void }) {
  return (
    <IconButton
      variant="overlay"
      icon={saved ? "check" : "plus"}
      label={saved ? `Remove ${title} from watchlist` : `Save ${title}`}
      aria-pressed={saved}
      onClick={onToggle}
    />
  );
}
