"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Re-renders the current route on the server. Failed AniList calls are never cached. */
export function RetryButton({ label = "Retry AniList", onRetry }: { label?: string; onRetry?: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(() => {
          onRetry?.();
          router.refresh();
        })
      }
      className="focus-ring min-h-11 rounded-md border border-white/20 px-4 text-sm disabled:opacity-60"
    >
      {pending ? "Retrying…" : label}
    </button>
  );
}
