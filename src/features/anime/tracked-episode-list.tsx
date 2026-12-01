import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { getProgress } from "@/features/library/library-server";
import { EpisodeList, type EpisodeListProps } from "./episode-list";

type TrackedEpisodeListProps = Omit<EpisodeListProps, "watchedThrough">;

/**
 * Episode list with the signed-in user's watched episodes marked. The plain
 * list renders immediately; the marks appear once progress has loaded.
 * Signed-out visitors (or a failed lookup) see the plain list.
 */
export function TrackedEpisodeList(props: TrackedEpisodeListProps) {
  return (
    <Suspense fallback={<EpisodeList {...props} />}>
      <EpisodeListWithProgress {...props} />
    </Suspense>
  );
}

async function EpisodeListWithProgress(props: TrackedEpisodeListProps) {
  const { userId } = await auth();
  const watchedThrough = userId ? await getProgress(userId, props.animeId).catch(() => 0) : 0;
  return <EpisodeList {...props} watchedThrough={watchedThrough} />;
}
