"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
/** Parsed-value cache keyed by the raw string, so snapshots stay referentially stable. */
const parsed = new Map<string, { raw: string; value: unknown }>();
/** Used when localStorage is unavailable (private mode, blocked storage). */
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function readValue<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  if (raw === null) return fallback;
  const hit = parsed.get(key);
  if (hit?.raw === raw) return hit.value as T;
  try {
    const value = JSON.parse(raw) as T;
    parsed.set(key, { raw, value });
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function subscribe(key: string, listener: Listener) {
  const set = listeners.get(key) ?? new Set();
  set.add(listener);
  listeners.set(key, set);
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Persist a JSON value in localStorage and share it across every
 * component using the same key (and across tabs).
 *
 * The server render and hydration use `fallback`; the stored value is
 * applied right after hydration, so markup never mismatches.
 */
export function useLocalStore<T>(key: string, fallback: T) {
  const [stableFallback] = useState(fallback);

  const value = useSyncExternalStore(
    useCallback((listener: Listener) => subscribe(key, listener), [key]),
    () => readValue(key, stableFallback),
    () => stableFallback,
  );

  const setValue = useCallback(
    (update: T | ((previous: T) => T)) => {
      const previous = readValue(key, stableFallback);
      const next = typeof update === "function" ? (update as (previous: T) => T)(previous) : update;
      const raw = JSON.stringify(next);
      parsed.set(key, { raw, value: next });
      try {
        localStorage.setItem(key, raw);
        memory.delete(key);
      } catch {
        memory.set(key, raw);
      }
      notify(key);
    },
    [key, stableFallback],
  );

  return [value, setValue] as const;
}
