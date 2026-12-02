"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "./button";

/** Re-renders the current route on the server. Failed AniList calls are never cached. */
export function RetryButton({ label = "Retry AniList", onRetry }: { label?: string; onRetry?: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      disabled={pending}
      onClick={() =>
        startTransition(() => {
          onRetry?.();
          router.refresh();
        })
      }
    >
      {pending ? "Retrying…" : label}
    </Button>
  );
}
