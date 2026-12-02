"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/icon";
import { useSignInDialog } from "@/features/authentication/sign-in/sign-in-dialog";
import { setEpisodeWatched } from "../library-actions";

/**
 * Toggle "watched" for the current episode. Progress is sequential: marking
 * episode 5 means episodes 1–5 are watched; unmarking it steps back to 4.
 */
export function MarkWatchedButton({
  animeId,
  episode,
  initialProgress,
  signedIn,
}: {
  animeId: number;
  episode: number;
  initialProgress: number;
  signedIn: boolean;
}) {
  const [progress, setProgress] = useState(initialProgress);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const openSignIn = useSignInDialog();
  const router = useRouter();
  const watched = progress >= episode;

  const toggle = () => {
    if (!signedIn) {
      openSignIn();
      return;
    }
    const previous = progress;
    const next = watched ? episode - 1 : Math.max(progress, episode);
    setProgress(next);
    setError("");
    startTransition(async () => {
      const result = await setEpisodeWatched(animeId, episode, !watched);
      if (result.ok) {
        setProgress(result.value.progress);
        // Re-render server components so the episode list's watched marks update.
        router.refresh();
      } else {
        setProgress(previous);
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={signedIn ? watched : undefined}
        className={`focus-ring flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium disabled:opacity-70 ${
          watched ? "border-sage/50 bg-sage/10 text-sage" : "border-white/25 hover:bg-white/10"
        }`}
      >
        <Icon name={watched ? "check" : "plus"} className="h-4 w-4" />
        {watched ? "Watched" : "Mark as watched"}
      </button>
      <p role="status" className="min-h-5 text-xs text-zinc-400">
        {error ? <span className="text-red-300">{error}</span> : signedIn && progress > 0 ? `${progress} episode${progress === 1 ? "" : "s"} watched` : ""}
      </p>
    </div>
  );
}
