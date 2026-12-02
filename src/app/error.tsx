"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { useEffect } from "react";

/** Fallback for unexpected failures, e.g. Supabase unreachable while loading your account data. */
export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-5xl px-6 py-20">
      <p className="mb-3 text-xs font-bold tracking-[0.22em] text-crimson-soft">SOMETHING WENT WRONG</p>
      <h1 className="text-3xl font-bold">We couldn’t load this page.</h1>
      <p role="alert" className="mt-5 text-sm text-zinc-300">
        Your account data couldn’t be reached just now. Please try again in a moment.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={retry}>Try again</Button>
        <ButtonLink href="/" variant="quiet">
          Back to Discover
        </ButtonLink>
      </div>
    </main>
  );
}
