"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { EmbedSource } from "@/config/embeds";
import { setEpisodeWatched } from "@/features/library/library-actions";
import { useAdvanceEpisode } from "@/features/library/progress/use-advance-episode";
import { hasWatchedMost, parseEmbedPlayback, type EmbedPlayback } from "./embed-messages";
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
 * Sandbox for servers marked `sandbox: true`: no pop-ups, no redirecting the
 * tab, no alert spam. `allow-same-origin` is safe because embeds are on other
 * origins; it lets the player use its own cookies and storage.
 */
const SANDBOX = "allow-scripts allow-same-origin allow-forms";

/**
 * The server picked last, kept across episodes so following the player to the
 * next episode (or using the page's episode links) doesn't reset it.
 * Module state: lasts until a full page reload.
 */
const serverMemory = new Map<"preferred", string>();

/**
 * Embedded video player with a server switcher. Falls back to the design's
 * player template when no valid source exists.
 *
 * When the player reports (via `postMessage`) a different episode than the
 * page shows, e.g. after its own "Next episode" button, the page navigates to
 * that episode so the title, episode list and "Mark as watched" stay in step.
 *
 * The episode (or film) is marked watched once playback passes most of its
 * length; see `hasWatchedMost`.
 */
export function EmbedPlayer({
  animeId,
  episode,
  sources,
  title,
  runtimeMinutes = null,
}: {
  animeId: number;
  episode: number;
  sources: EmbedSource[];
  title: string;
  /** AniList runtime per episode (or of the film), used when the player doesn't send a duration. */
  runtimeMinutes?: number | null;
}) {
  const router = useRouter();
  const advance = useAdvanceEpisode();
  const valid = sources.filter((source) => isSafeEmbedUrl(source.url));
  const [selectedId, setSelectedId] = useState(
    () => valid.find((source) => source.id === serverMemory.get("preferred"))?.id ?? valid[0]?.id ?? null,
  );
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const navigatingTo = useRef<string | null>(null);
  const markedWatched = useRef(false);
  const current = valid.find((source) => source.id === selectedId) ?? valid[0];

  if (!current) return <PlayerTemplate />;

  const selectServer = (id: string) => {
    serverMemory.set("preferred", id);
    setSelectedId(id);
  };

  const onPlayback = (playback: EmbedPlayback) => {
    const samePage = playback.animeId === animeId && playback.episode === episode;
    if (!samePage) followPlayer(playback);
    else if (!markedWatched.current && hasWatchedMost(playback, runtimeMinutes ? runtimeMinutes * 60 : null)) {
      markedWatched.current = true;
      void setEpisodeWatched(animeId, episode, true)
        .then((result) => {
          // Show it in "Mark as watched" and the episode list.
          if (result.ok) router.refresh();
          else markedWatched.current = false;
        })
        .catch(() => {
          markedWatched.current = false;
        });
    }
  };

  const followPlayer = (target: EmbedPlayback) => {
    const href = `/watch/${target.animeId}/${target.episode}`;
    // Players report several times a second; navigate once.
    if (navigatingTo.current === href) return;
    navigatingTo.current = href;
    // The player's own "Next episode": count the episode just left as watched.
    const isNext = target.animeId === animeId && target.episode === episode + 1;
    if (isNext) void advance(animeId, episode, href);
    else router.push(href);
  };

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
          sandboxed={current.sandbox === true}
          title={`${title} · ${current.label}`}
          onLoaded={setLoadedUrl}
          onPlayback={onPlayback}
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
              onClick={() => selectServer(source.id)}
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

/**
 * Whether a message came from the frame or a frame nested inside it (players
 * often wrap the video in another iframe). Cross-origin windows still expose
 * `length` and indexed child frames, so this walk is allowed.
 */
function isFromFrame(source: MessageEventSource, frame: Window, depth = 2): boolean {
  if (source === frame) return true;
  if (depth === 0) return false;
  try {
    for (let index = 0; index < frame.length; index++) {
      if (isFromFrame(source, frame[index], depth - 1)) return true;
    }
  } catch {
    // A frame went away mid-walk; treat as not matched.
  }
  return false;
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
 * It also reports the player's playback events, accepting messages
 * only from the embed's own origin and from this frame (or frames inside it).
 */
function EmbedFrame({
  url,
  sandboxed,
  title,
  onLoaded,
  onPlayback,
}: {
  url: string;
  sandboxed: boolean;
  title: string;
  onLoaded: (url: string) => void;
  onPlayback: (playback: EmbedPlayback) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const reportPlayback = useEffectEvent(onPlayback);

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

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const origin = new URL(url).origin;
    const onMessage = (event: MessageEvent) => {
      const contentWindow = element.contentWindow;
      if (event.origin !== origin || !event.source || !contentWindow) return;
      if (!isFromFrame(event.source, contentWindow)) return;
      const playback = parseEmbedPlayback(event.data);
      if (playback) reportPlayback(playback);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [url]);

  // TEMPORARY (development only): log what the embed tells this page, to find
  // out whether other servers' in-player "Next episode" sends a usable message.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const element = frame.current;
    if (!element) return;
    let loads = 0;
    const onMessage = (event: MessageEvent) => {
      if (event.source === window) return;
      const fromFrame = event.source === element.contentWindow;
      console.log(`[embed message] ${fromFrame ? "frame" : "nested/other"} ${event.origin}`, event.data);
    };
    const onLoad = () => {
      if (element.src !== "about:blank") console.log(`[embed load #${++loads}]`, url);
    };
    window.addEventListener("message", onMessage);
    element.addEventListener("load", onLoad);
    return () => {
      window.removeEventListener("message", onMessage);
      element.removeEventListener("load", onLoad);
    };
  }, [url]);

  return (
    <iframe
      ref={frame}
      title={title}
      sandbox={sandboxed ? SANDBOX : undefined}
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
