import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/features/anime/breadcrumbs";
import { DetailSkeleton } from "@/features/anime/detail-skeleton";
import { TrackedEpisodeList } from "@/features/anime/tracked-episode-list";
import { loadAnimeOr404 } from "@/features/anime/load-anime";
import { getProgress } from "@/features/library/library-server";
import { MarkWatchedButton } from "@/features/library/progress/mark-watched-button";
import { NextEpisodeLink } from "@/features/library/progress/next-episode-link";
import { getEmbedSources } from "@/config/embeds";
import { EmbedPlayer } from "@/features/playback/embed-player";
import { SignInToWatch } from "@/features/playback/sign-in-to-watch";
import { getAnimeDetail } from "@/lib/anilist/service";
import { padEpisode } from "@/lib/utils/format";

type Props = PageProps<"/watch/[id]/[episode]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, episode } = await params;
  const anime = await getAnimeDetail(Number(id)).catch(() => null);
  return { title: anime ? `${anime.title} · Episode ${episode}` : "Player" };
}

export default function WatchPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton label="Preparing the player template…" />}>
      <WatchView params={params} />
    </Suspense>
  );
}

const navLink = "focus-ring flex min-h-11 items-center rounded-md border border-white/20 px-4 text-sm";
const navDisabled =
  "flex min-h-11 cursor-not-allowed items-center rounded-md border border-white/20 px-4 text-sm text-zinc-500";

async function WatchView({ params }: Pick<Props, "params">) {
  const { id, episode: rawEpisode } = await params;
  const anime = await loadAnimeOr404(id);
  const episode = Math.max(1, Math.floor(Number(rawEpisode)) || 1);
  const count = anime.availableEpisodes;

  return (
    <main className="mx-auto max-w-[1400px] px-5 pb-16 pt-6 md:px-10">
      <Breadcrumbs id={anime.id} title={anime.title} episode={episode} />
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
          <Suspense fallback={<div aria-hidden="true" className="aspect-video rounded-xl border border-white/15 bg-[#08090d]" />}>
            <PlayerGate
              animeId={anime.id}
              episode={episode}
              title={`${anime.title} · Episode ${episode}`}
              runtimeMinutes={anime.duration}
            />
          </Suspense>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-widest text-crimson-soft">EPISODE {padEpisode(episode)}</p>
              <h1 className="text-2xl font-bold md:text-3xl">{anime.title}</h1>
              <p className="mt-2 text-sm text-zinc-300">
                {anime.format || "Anime"} · {anime.year}
                {anime.duration ? ` · ${anime.duration} min per episode` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-3">
              <Suspense fallback={<span aria-hidden="true" className="block min-h-11 w-40" />}>
                <WatchedControl animeId={anime.id} episode={episode} />
              </Suspense>
              <Link href={`/anime/${anime.id}`} className="focus-ring flex min-h-11 items-center rounded-md border border-white/25 px-4 text-sm">
                Show details
              </Link>
            </div>
          </div>
          <nav aria-label="Episode navigation" className="mt-6 flex justify-between gap-4 border-y border-white/10 py-4">
            {episode > 1 ? (
              <Link href={`/watch/${anime.id}/${episode - 1}`} className={navLink}>
                ← Previous
              </Link>
            ) : (
              <span aria-disabled="true" className={navDisabled}>
                ← Previous
              </span>
            )}
            {count > 0 && episode < count ? (
              <NextEpisodeLink animeId={anime.id} episode={episode} className={navLink} />
            ) : (
              <span aria-disabled="true" className={navDisabled}>
                Next episode →
              </span>
            )}
          </nav>
          <p className="mt-5 text-sm leading-7 text-zinc-300">
            Metadata by AniList. AniList does not provide video streams, subtitles, audio tracks, or playback rights.
          </p>
        </section>
        <aside className="min-w-0 rounded-xl border border-white/10 bg-surface p-5">
          <TrackedEpisodeList
            key={episode}
            animeId={anime.id}
            count={count}
            hasTotal={anime.hasEpisodeTotal}
            isMovie={anime.format === "MOVIE"}
            activeEpisode={episode}
          />
        </aside>
      </div>
    </main>
  );
}

/** "Mark as watched" with the signed-in user's saved progress (read per request). */
async function WatchedControl({ animeId, episode }: { animeId: number; episode: number }) {
  const { userId } = await auth();
  const progress = userId ? await getProgress(userId, animeId).catch(() => 0) : 0;
  return <MarkWatchedButton key={`${animeId}-${episode}-${progress}`} animeId={animeId} episode={episode} initialProgress={progress} signedIn={Boolean(userId)} />;
}

/** The player for signed-in users; a sign-in message otherwise (embed links aren't sent to signed-out visitors). */
async function PlayerGate({
  animeId,
  episode,
  title,
  runtimeMinutes,
}: {
  animeId: number;
  episode: number;
  title: string;
  runtimeMinutes: number | null;
}) {
  const { userId } = await auth();
  if (!userId) return <SignInToWatch />;
  return (
    <EmbedPlayer
      key={`${animeId}-${episode}`}
      animeId={animeId}
      episode={episode}
      sources={getEmbedSources(animeId, episode)}
      title={title}
      runtimeMinutes={runtimeMinutes}
    />
  );
}
