import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { AnimeDetail } from "@/lib/anilist/types";
import { getProgress } from "../library-server";
import { resumeTarget, type ResumeTarget } from "./resume";

type Show = Pick<AnimeDetail, "id" | "availableEpisodes" | "episodes" | "hasEpisodeTotal">;

/** The hero's primary action: resumes from the signed-in user's saved progress. */
export async function ResumeButton({ anime }: { anime: Show }) {
  const { userId } = await auth();
  const progress = userId ? await getProgress(userId, anime.id).catch(() => 0) : 0;
  const total = anime.hasEpisodeTotal && anime.episodes > 0 ? anime.episodes : null;
  return <ResumeLink animeId={anime.id} target={resumeTarget(progress, anime.availableEpisodes, total)} />;
}

/** Shown while progress loads, and to signed-out visitors. */
export function ResumeButtonFallback({ animeId }: { animeId: number }) {
  return <ResumeLink animeId={animeId} target={resumeTarget(0, 0, null)} />;
}

function ResumeLink({ animeId, target }: { animeId: number; target: ResumeTarget }) {
  return (
    <Link
      href={`/watch/${animeId}/${target.episode}`}
      className="focus-ring flex min-h-12 items-center gap-3 rounded-md bg-crimson-deep px-5 text-sm font-semibold hover:bg-crimson-deeper"
    >
      <Icon name="play" />
      <span className="flex flex-col leading-tight">
        {target.label}
        {target.detail && <span className="text-xs font-normal text-white/75">{target.detail}</span>}
      </span>
    </Link>
  );
}
