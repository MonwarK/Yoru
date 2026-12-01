"use client";

import { useIsClient } from "@/hooks/use-is-client";

/**
 * Formats a timestamp in the viewer's timezone. The server can't know it,
 * so the server render shows UTC and the browser swaps in local time.
 */
export function LocalTime({ timestamp }: { timestamp: number }) {
  const isClient = useIsClient();
  const date = new Date(timestamp);
  return (
    <time dateTime={date.toISOString()}>
      {isClient ? date.toLocaleString() : `${date.toUTCString().replace("GMT", "UTC")}`}
    </time>
  );
}
