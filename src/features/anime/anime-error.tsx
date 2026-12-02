"use client";

import { Button, ButtonLink } from "@/components/ui/button";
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
        <Button onClick={retry}>Retry AniList</Button>
        <ButtonLink href="/" variant="quiet">
          Back to Discover
        </ButtonLink>
      </div>
    </main>
  );
}
