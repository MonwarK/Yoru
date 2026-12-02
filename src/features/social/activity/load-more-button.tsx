"use client";

import { buttonStyles } from "@/components/ui/button-styles";

/** "Load more" under a paginated list, with its loading and error state. */
export function LoadMoreButton({
  hasMore,
  pending,
  error,
  onClick,
}: {
  hasMore: boolean;
  pending: boolean;
  error: string;
  onClick: () => void;
}) {
  if (!hasMore && !error) return null;
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      {hasMore && (
        <button type="button" onClick={onClick} disabled={pending} aria-busy={pending || undefined} className={`${buttonStyles.outline} disabled:opacity-70`}>
          {pending ? "Loading…" : "Load more"}
        </button>
      )}
      <p role="status" className="min-h-5 text-sm text-red-300">
        {error}
      </p>
    </div>
  );
}
