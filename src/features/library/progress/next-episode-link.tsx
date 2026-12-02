"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { useAdvanceEpisode } from "./use-advance-episode";

/**
 * "Next episode" link that marks the current episode watched on the way.
 * Modified clicks (new tab, etc.) behave like a normal link and don't mark.
 */
export function NextEpisodeLink({
  animeId,
  episode,
  className,
}: {
  animeId: number;
  /** The episode being watched now; links to the one after it. */
  episode: number;
  className: string;
}) {
  const advance = useAdvanceEpisode();
  const [pending, setPending] = useState(false);
  const href = `/watch/${animeId}/${episode + 1}`;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (pending) return;
    setPending(true);
    void advance(animeId, episode, href).finally(() => setPending(false));
  };

  return (
    <Link href={href} onClick={onClick} aria-busy={pending || undefined} className={className}>
      {pending ? "Saving…" : "Next episode →"}
    </Link>
  );
}
