import type { Metadata } from "next";
import { Suspense } from "react";
import { parseGenre } from "@/config/site";
import { requireProfile } from "@/features/authentication/profile/profile";
import { GenreFilter } from "@/features/catalog/genre-filter";
import { SectionHeading } from "@/features/catalog/section-heading";
import { getWatchlist } from "@/features/library/library-server";
import { WatchlistView } from "@/features/library/watchlist/watchlist-view";

export const metadata: Metadata = { title: "My watchlist" };

export default function WatchlistPage({ searchParams }: PageProps<"/watchlist">) {
  return (
    <main className="mx-auto max-w-[1512px] px-5 pb-16 pt-12 md:px-10 lg:px-14">
      <Suspense fallback={<WatchlistSkeleton />}>
        <Watchlist searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Watchlist({ searchParams }: Pick<PageProps<"/watchlist">, "searchParams">) {
  const profile = await requireProfile("/watchlist");
  const genre = parseGenre((await searchParams).genre);
  const items = await getWatchlist(profile.id);
  return (
    <>
      <GenreFilter active={genre} basePath="/watchlist" />
      <SectionHeading title="Your watchlist" description="All your next adventures, in one place." />
      <WatchlistView items={items} genre={genre} />
    </>
  );
}

function WatchlistSkeleton() {
  return (
    <p role="status" className="min-h-11 text-sm leading-[44px] text-zinc-300">
      Loading your watchlist…
    </p>
  );
}
