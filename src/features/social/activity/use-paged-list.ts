"use client";

import { useRef, useState, useTransition } from "react";
import type { Page } from "./activity-page";

type PageResult<T> = { ok: true; value: Page<T> } | { ok: false; error: string };

/**
 * A newest-first list that grows a page at a time. Starts from the
 * server-rendered first page, and starts over whenever the server sends a new
 * one (for example after `router.refresh()`).
 *
 * - `loadMore(fetch)`: append the page after `nextCursor`.
 * - `reload(fetch)`: replace the list (e.g. a filter changed).
 *
 * A request started later wins; earlier responses are dropped.
 */
export function usePagedList<T extends { id: string }>(initial: Page<T>) {
  const [source, setSource] = useState(initial);
  const [page, setPage] = useState(initial);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const latest = useRef(0);

  if (source !== initial) {
    setSource(initial);
    setPage(initial);
    setError("");
  }

  const run = (fetchPage: () => Promise<PageResult<T>>, mode: "append" | "replace") => {
    const request = ++latest.current;
    setError("");
    startTransition(async () => {
      const result = await fetchPage().catch((): PageResult<T> => ({ ok: false, error: "We couldn’t load activity." }));
      if (request !== latest.current) return;
      startTransition(() => {
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setPage((previous) => {
          if (mode === "replace") return result.value;
          const seen = new Set(previous.items.map((item) => item.id));
          return { items: [...previous.items, ...result.value.items.filter((item) => !seen.has(item.id))], nextCursor: result.value.nextCursor };
        });
      });
    });
  };

  return {
    items: page.items,
    nextCursor: page.nextCursor,
    pending,
    error,
    loadMore: (fetchPage: (cursor: string) => Promise<PageResult<T>>) => {
      const cursor = page.nextCursor;
      if (cursor) run(() => fetchPage(cursor), "append");
    },
    reload: (fetchPage: () => Promise<PageResult<T>>) => run(fetchPage, "replace"),
  };
}
