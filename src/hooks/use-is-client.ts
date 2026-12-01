"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** `true` in the browser after hydration, `false` during server render and hydration. */
export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
