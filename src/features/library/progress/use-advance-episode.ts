"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { setEpisodeWatched } from "../library-actions";

/**
 * Move on from an episode: mark it watched (signed-in users only), then go to
 * `href`. The save finishes before navigating so the next page's episode list
 * and "Mark as watched" already show it. A failed save doesn't block moving on.
 */
export function useAdvanceEpisode() {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  return useCallback(
    async (animeId: number, episode: number, href: string) => {
      if (isSignedIn) {
        const result = await setEpisodeWatched(animeId, episode, true).catch(() => null);
        if (result && !result.ok) console.warn("Couldn’t mark the episode watched:", result.error);
      }
      router.push(href);
    },
    [isSignedIn, router],
  );
}
