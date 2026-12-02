"use client";

import { useAuth } from "@clerk/nextjs";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useSignInDialog } from "@/features/authentication/sign-in/sign-in-dialog";
import type { AnimeSummary } from "@/lib/anilist/types";
import { listSavedIds, toggleWatchlist } from "../library-actions";

type WatchlistContextValue = {
  isSaved: (id: number) => boolean;
  toggle: (show: AnimeSummary) => void;
};

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

/**
 * Which titles the signed-in user has saved, shared by every card and
 * button. Loads once per session from Supabase and updates optimistically;
 * a failed save rolls back and shows a message.
 */
export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const openSignIn = useSignInDialog();
  const [saved, setSaved] = useState<{ owner: string | null; ids: Set<number> }>({ owner: null, ids: new Set() });
  const [message, setMessage] = useState("");
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!isLoaded || !userId) return;
    let cancelled = false;
    listSavedIds().then((result) => {
      if (cancelled) return;
      if (result.ok) setSaved({ owner: userId, ids: new Set(result.value) });
      else setMessage(result.error);
    });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 6000);
    return () => window.clearTimeout(timer);
  }, [message]);

  // Never show one user's saved titles to another after switching accounts.
  const ids = useMemo(() => (saved.owner === userId ? saved.ids : new Set<number>()), [saved, userId]);

  const isSaved = useCallback((id: number) => ids.has(id), [ids]);

  const toggle = useCallback(
    (show: AnimeSummary) => {
      if (!userId) {
        openSignIn();
        return;
      }
      const flip = (current: Set<number>) => {
        const next = new Set(current);
        if (next.has(show.id)) next.delete(show.id);
        else next.add(show.id);
        return next;
      };
      setSaved((previous) => ({ owner: userId, ids: flip(previous.owner === userId ? previous.ids : new Set()) }));
      setMessage("");
      startTransition(async () => {
        const result = await toggleWatchlist(show.id);
        if (!result.ok) {
          setSaved((previous) => ({ owner: userId, ids: flip(previous.ids) }));
          setMessage(`${result.error} (${show.title})`);
        }
      });
    },
    [userId, openSignIn],
  );

  const value = useMemo(() => ({ isSaved, toggle }), [isSaved, toggle]);

  return (
    <WatchlistContext value={value}>
      {children}
      <p
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 z-40 w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-lg border border-red-400/40 bg-surface px-4 py-3 text-sm text-red-200 shadow-lg ${message ? "" : "sr-only"}`}
      >
        {message}
      </p>
    </WatchlistContext>
  );
}

export function useWatchlist() {
  const value = useContext(WatchlistContext);
  if (!value) throw new Error("useWatchlist must be used inside <WatchlistProvider>.");
  return value;
}
