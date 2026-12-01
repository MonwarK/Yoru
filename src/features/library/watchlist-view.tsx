"use client";

import { use } from "react";
import { browser } from "react-dom";
import { AnimeGrid, EmptyCatalog } from "@/components/anime/anime-grid";
import type { Genre } from "@/config/site";
import { useWatchlist } from "./use-watchlist";

/** Saved titles filtered by genre. Browser-only: the list lives in localStorage. */
export function WatchlistView({ genre }: { genre: Genre }) {
  use(browser("The watchlist is stored in this browser's localStorage."));
  const { items } = useWatchlist();

  const shows = items.filter((show) =>
    genre === "All anime" ? true : genre === "Movies" ? show.format === "MOVIE" : show.genres.includes(genre),
  );

  return (
    <>
      <p role="status" className="mb-5 flex min-h-11 items-center text-sm text-zinc-300">
        {items.length} {items.length === 1 ? "title" : "titles"} saved · Stored in this browser
      </p>
      <AnimeGrid
        shows={shows}
        empty={
          <EmptyCatalog
            title={items.length ? "No saved titles in this genre." : "Your next obsession belongs here."}
            description={items.length ? "Try another genre." : "Tap the + on any anime to save it for later."}
          />
        }
      />
    </>
  );
}
