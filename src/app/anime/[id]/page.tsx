import type { Metadata } from "next";
import { Suspense } from "react";
import { AnimeHero } from "@/features/anime/anime-hero";
import { AnimeInfo, CharactersPanel, OverviewPanel } from "@/features/anime/anime-panels";
import { Breadcrumbs } from "@/features/anime/breadcrumbs";
import { DetailSkeleton } from "@/features/anime/detail-skeleton";
import { TrackedEpisodeList } from "@/features/anime/tracked-episode-list";
import { loadAnimeOr404 } from "@/features/anime/load-anime";
import { TitleTabs } from "@/features/anime/title-tabs";
import { getAnimeDetail } from "@/lib/anilist/service";

type Props = PageProps<"/anime/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const anime = await getAnimeDetail(Number(id)).catch(() => null);
  if (!anime) return { title: "Anime" };
  return { title: anime.title, description: anime.description.slice(0, 160) };
}

export default function AnimePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <AnimeDetailView params={params} />
    </Suspense>
  );
}

async function AnimeDetailView({ params }: Pick<Props, "params">) {
  const anime = await loadAnimeOr404((await params).id);

  return (
    <main className="mx-auto max-w-[1400px] px-5 pb-16 pt-6 md:px-10">
      <Breadcrumbs id={anime.id} title={anime.title} />
      <AnimeHero anime={anime} />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <TitleTabs
          panels={{
            Overview: <OverviewPanel anime={anime} />,
            Episodes: (
              <TrackedEpisodeList
                animeId={anime.id}
                count={anime.availableEpisodes}
                hasTotal={anime.hasEpisodeTotal}
                isMovie={anime.format === "MOVIE"}
              />
            ),
            Characters: <CharactersPanel anime={anime} />,
          }}
        />
        <AnimeInfo anime={anime} />
      </div>
    </main>
  );
}
