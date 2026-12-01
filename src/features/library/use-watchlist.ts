"use client";

import { useCallback } from "react";
import type { AnimeSummary } from "@/lib/anilist/types";
import { useLocalStore } from "@/lib/storage/use-local-store";

const EMPTY: AnimeSummary[] = [];

/**
 * The demo watchlist, stored in this browser. Each entry keeps a snapshot
 * of the title so the watchlist renders without another AniList request.
 * Replace with a Supabase-backed library when authentication lands.
 */
export function useWatchlist() {
  const [items, setItems] = useLocalStore<AnimeSummary[]>("yoru:watchlist", EMPTY);

  const isSaved = useCallback((id: number) => items.some((item) => item.id === id), [items]);

  const toggle = useCallback(
    (show: AnimeSummary) =>
      setItems((previous) =>
        previous.some((item) => item.id === show.id)
          ? previous.filter((item) => item.id !== show.id)
          : [...previous, show],
      ),
    [setItems],
  );

  return { items, isSaved, toggle };
}
