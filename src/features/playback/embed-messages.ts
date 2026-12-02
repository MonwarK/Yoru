/** The title and episode an embedded player says it is showing. */
export type EmbedEpisode = { animeId: number; episode: number };

/** A player event: what it's showing, plus position and length when sent. */
export type EmbedPlayback = EmbedEpisode & {
  /** Event name without the provider prefix, e.g. "paused", "ended". */
  event: string;
  /** Position in seconds, or `null` when not sent. */
  currentTime: number | null;
  /** Length in seconds, or `null` when not sent. */
  duration: number | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function seconds(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * Read a player's `postMessage`, or `null` when it isn't a playback event we
 * understand. The data is untrusted: callers must also check the message came
 * from the embed's origin.
 *
 * Known formats:
 * - VidRift: `{ type: "vidrift:<event>", anilist: { id, episode }, currentTime, … }`,
 *   sent on player events (play, pause, time updates).
 */
export function parseEmbedPlayback(data: unknown): EmbedPlayback | null {
  if (!isRecord(data) || typeof data.type !== "string") return null;

  if (data.type.startsWith("vidrift:")) {
    const anilist = data.anilist;
    if (!isRecord(anilist) || !isPositiveInteger(anilist.id) || !isPositiveInteger(anilist.episode)) return null;
    return {
      animeId: anilist.id,
      episode: anilist.episode,
      event: data.type.slice("vidrift:".length),
      currentTime: seconds(data.currentTime),
      duration: seconds(data.duration),
    };
  }

  return null;
}

/**
 * Share of a film that counts as "watched". End credits usually take the
 * last 5–10% of an anime film; the extra margin covers a copy that runs a bit
 * shorter than the runtime AniList lists.
 */
export const WATCHED_FRACTION = 0.85;

/**
 * Whether playback has reached the point where the title counts as watched:
 * the player reported it ended, or the position passed {@link WATCHED_FRACTION}
 * of the length. Uses the player's own length when it sends one, otherwise
 * `fallbackSeconds` (AniList's runtime). Without either, only "ended" counts.
 */
export function hasWatchedMost(playback: EmbedPlayback, fallbackSeconds: number | null): boolean {
  if (playback.event === "ended" || playback.event === "complete") return true;
  const length = playback.duration || fallbackSeconds;
  if (!length || playback.currentTime === null) return false;
  return playback.currentTime >= length * WATCHED_FRACTION;
}
