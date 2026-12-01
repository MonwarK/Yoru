"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shared error UI for routes that depend on AniList detail data. */
export function AnimeError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-5xl px-6 py-20">
      <h1 className="text-3xl font-bold">Unable to load this title</h1>
      <p role="alert" className="mt-5 text-sm text-zinc-300">
        AniList could not be reached or is rate limiting requests. Please wait a moment and try again.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={retry} className="focus-ring min-h-11 rounded-md border border-white/25 px-5 text-sm">
          Retry AniList
        </button>
        <Link href="/" className="focus-ring flex min-h-11 items-center rounded-md px-5 text-sm text-zinc-300 hover:bg-white/10">
          Back to Discover
        </Link>
      </div>
    </main>
  );
}
