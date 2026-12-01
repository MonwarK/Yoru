"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { EmbedSource } from "@/config/embeds";
import { PlayerTemplate } from "./player-template";

/** Accept only well-formed https URLs without credentials. */
function isSafeEmbedUrl(raw: string) {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/**
 * Embedded video player with a server switcher. Falls back to the design's
 * player template when no valid source exists.
 *
 * Note: the iframe has no `sandbox` attribute, so embedded pages can open
 * popups and navigate the tab. Adding
 * sandbox="allow-scripts allow-same-origin allow-presentation" blocks that.
 */
export function EmbedPlayer({
  sources,
  title,
}: {
  sources: EmbedSource[];
  title: string;
}) {
  const valid = sources.filter((source) => isSafeEmbedUrl(source.url));
  const [selectedId, setSelectedId] = useState(valid[0]?.id ?? null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const current = valid.find((source) => source.id === selectedId) ?? valid[0];

  if (!current) return <PlayerTemplate />;

  return (
    <>
      <div className="relative aspect-video overflow-hidden rounded-xl border border-white/15 bg-black">
        {loadedUrl !== current.url && (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-crimson motion-reduce:animate-none" />
            <span className="sr-only">Loading player…</span>
          </div>
        )}
        <EmbedFrame
          key={current.url}
          url={current.url}
          title={`${title} · ${current.label}`}
          onLoaded={setLoadedUrl}
        />
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Servers"
      >
        <span className="mr-1 flex items-center gap-2 text-xs font-semibold tracking-widest text-zinc-400">
          <Icon name="play" className="h-4 w-4" />
          SERVERS
        </span>
        {valid.map((source) => {
          const active = source.id === current.id;
          return (
            <button
              key={source.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedId(source.id)}
              className={`focus-ring min-h-11 rounded-md border px-4 text-sm font-medium ${
                active
                  ? "border-crimson bg-crimson/15 text-white"
                  : "border-white/15 bg-white/5 text-zinc-300 hover:border-red-400"
              }`}
            >
              {source.label}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Every embed frame currently mounted (including ones on hidden, cached pages). */
const liveFrames = new Set<HTMLIFrameElement>();

/**
 * The iframe, loaded only while it's the active player. Next.js keeps pages
 * you navigate away from (e.g. the previous episode) alive but hidden, which
 * would leave their video playing. Two safeguards:
 *
 * 1. Only one embed plays at a time: a frame that loads blanks every other one.
 * 2. When a frame's page is hidden or unmounted, React cleans up its effect,
 *    which blanks it too. Returning to the page reloads it.
 *
 * The address is set here, not as a `src` prop, so the frame loads once.
 */
function EmbedFrame({
  url,
  title,
  onLoaded,
}: {
  url: string;
  title: string;
  onLoaded: (url: string) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    for (const other of liveFrames) {
      if (other !== element) other.src = "about:blank";
    }
    liveFrames.add(element);
    element.src = url;
    return () => {
      liveFrames.delete(element);
      element.src = "about:blank";
    };
  }, [url]);

  return frame.current?.sandbox ? (
    <iframe
      ref={frame}
      title={title}
      className="absolute inset-0 h-full w-full"
      sandbox="allow-scripts allow-same-origin allow-forms"
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={(event) => {
        if (event.currentTarget.src !== "about:blank") onLoaded(url);
      }}
    />
  ) : (
    <iframe
      ref={frame}
      title={title}
      className="absolute inset-0 h-full w-full"
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={(event) => {
        if (event.currentTarget.src !== "about:blank") onLoaded(url);
      }}
    />
  );
}
