"use client";

import Link from "next/link";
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
        <button onClick={retry} className="focus-ring min-h-11 rounded-md border border-white/25 px-5 text-sm">
          Try again
        </button>
        <Link href="/" className="focus-ring flex min-h-11 items-center rounded-md px-5 text-sm text-zinc-300 hover:bg-white/10">
          Back to Discover
        </Link>
      </div>
    </main>
  );
}
